// Produces an enrichment "plan" from the Padel Zone snapshot vs. the
// current clubs list. The output is intentionally side-effect-free so
// the UI can render it as a preview before anything is applied.
//
// "Applying" the plan in this iteration only touches the local overlay
// store — no Supabase writes. That keeps the demo flow safe to share
// without granting RLS-bypassing credentials to the client.

import type { PadelClub } from "@/domain/club";
import type {
  ClubOverlayPatch,
} from "@/data/club-overlay";
import {
  PADEL_ZONE_CLUBS,
  PADEL_ZONE_SNAPSHOT_AT,
  type PadelZoneSourceClub,
} from "@/data/padel-zone-snapshot";
import {
  extractCity,
  inferProviderIdFromName,
  matchClub,
  type MatchResult,
} from "@/lib/club-matching";
import { getBookingProviderById } from "@/data/booking-providers";

export type FieldDiff = {
  field: keyof ClubOverlayPatch | "city";
  before: string | number | null | undefined;
  after: string | number | null | undefined;
};

export type EnrichmentRow = {
  source: PadelZoneSourceClub;
  matchedClub: PadelClub | null;
  confidence: MatchResult["confidence"];
  inferredProviderId: string | null;
  inferredProviderName: string | null;
  fieldDiffs: FieldDiff[];
  patch: ClubOverlayPatch | null;
  alternatives: Array<{ id: string; name: string; score: number }>;
};

export type EnrichmentPlan = {
  generatedAt: string;
  snapshotAt: string;
  totals: {
    sources: number;
    confident: number;
    ambiguous: number;
    unmatched: number;
  };
  rows: EnrichmentRow[];
};

function diffsForPatch(
  club: PadelClub | null,
  patch: ClubOverlayPatch,
): FieldDiff[] {
  if (!club) return [];
  const diffs: FieldDiff[] = [];
  for (const key of Object.keys(patch) as Array<keyof ClubOverlayPatch>) {
    const before = club[key as keyof PadelClub] as
      | string
      | number
      | null
      | undefined;
    const after = patch[key] as string | number | null | undefined;
    if (before === after) continue;
    diffs.push({ field: key, before, after });
  }
  return diffs;
}

function buildPatch(
  source: PadelZoneSourceClub,
  match: MatchResult,
): ClubOverlayPatch | null {
  if (!match.match) return null;

  const providerId = inferProviderIdFromName(source.name);
  const patch: ClubOverlayPatch = {
    bookingSourceUrl: source.sourceUrl,
    bookingLastVerifiedAt: new Date().toISOString(),
  };

  // For confident matches we are willing to suggest a provider id and
  // mark it as "manual" — the operator confirms before the patch is
  // applied.
  if (match.confidence === "confident") {
    if (providerId && !match.match.bookingProviderId) {
      patch.bookingProviderId = providerId;
      patch.bookingConfidence = "manual";
    } else if (!match.match.bookingConfidence) {
      patch.bookingConfidence = "manual";
    }
  } else {
    // Ambiguous: still record the source URL so future runs can show
    // where the candidate came from, but never set the provider id.
    patch.bookingConfidence = "unknown";
  }

  return patch;
}

export function buildEnrichmentPlan(clubs: PadelClub[]): EnrichmentPlan {
  const rows: EnrichmentRow[] = PADEL_ZONE_CLUBS.map((source) => {
    const match = matchClub(source, clubs);
    const patch = buildPatch(source, match);
    const fieldDiffs = patch ? diffsForPatch(match.match, patch) : [];
    const providerId = inferProviderIdFromName(source.name);
    const providerName = providerId
      ? getBookingProviderById(providerId)?.name ?? null
      : null;

    return {
      source,
      matchedClub: match.match,
      confidence: match.confidence,
      inferredProviderId: providerId,
      inferredProviderName: providerName,
      fieldDiffs,
      patch: match.confidence === "confident" ? patch : null,
      alternatives: match.alternatives.map((alt) => ({
        id: alt.club.id,
        name: alt.club.name,
        score: alt.score,
      })),
    };
  });

  const totals = rows.reduce(
    (acc, row) => {
      if (row.confidence === "confident") acc.confident += 1;
      else if (row.confidence === "ambiguous") acc.ambiguous += 1;
      else acc.unmatched += 1;
      return acc;
    },
    { sources: rows.length, confident: 0, ambiguous: 0, unmatched: 0 },
  );

  return {
    generatedAt: new Date().toISOString(),
    snapshotAt: PADEL_ZONE_SNAPSHOT_AT,
    totals,
    rows,
  };
}

// Side helper for the UI: shows source clubs that fall in a city we do
// not yet have any club for, which is a useful signal for "which clubs
// should be created in Supabase".
export function listUnseenCities(
  clubs: PadelClub[],
  rows: EnrichmentRow[],
): string[] {
  const knownCities = new Set(clubs.map((c) => c.city));
  const seen = new Set<string>();
  for (const row of rows) {
    if (row.matchedClub) continue;
    const city = extractCity(row.source.address);
    if (city && !knownCities.has(city)) seen.add(city);
  }
  return [...seen].sort();
}
