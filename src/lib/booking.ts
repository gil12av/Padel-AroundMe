// Booking helpers — the single source of truth for "how do I let the
// user book at this club?".
//
// Two responsibilities:
//   1. resolveBookingProvider: given a club, return the BookingProvider
//      catalog entry the UI should render. This isolates UI components
//      from the provider catalog lookup logic.
//   2. buildBookingCta: derive a label + href + intent for the primary
//      booking CTA. Centralizing this avoids ad-hoc string logic and
//      hardcoded provider URLs spreading across components.

import type {
  BookingConfidence,
  BookingProvider,
} from "@/domain/booking-provider";
import {
  PHONE_ONLY_PROVIDER_ID,
  UNKNOWN_PROVIDER_ID,
} from "@/domain/booking-provider";
import {
  getBookingProviderById,
  listBookingProviders,
} from "@/data/booking-providers";
import type { PadelClub } from "@/domain/club";

const PLACEHOLDER_URLS = new Set([
  "",
  "https://example.com",
  "http://example.com",
]);

// Domains that are informational only — they describe clubs but are NOT
// where a user actually books a court. If one of these slips into a
// `booking_url` / `website_url` column, the smart CTA must ignore it and
// fall through to the provider's real website instead. Those URLs still
// belong in `booking_source_url`, just never as the click target.
const SOURCE_ONLY_DOMAINS = new Set<string>([
  "padel-zone.co.il",
  "www.padel-zone.co.il",
  "padelplace.co.il",
  "www.padelplace.co.il",
  "ipadel.co.il",
  "www.ipadel.co.il",
]);

function getHostname(value: string): string | null {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isSourceOnlyUrl(value: string): boolean {
  const host = getHostname(value);
  return host !== null && SOURCE_ONLY_DOMAINS.has(host);
}

function isMeaningfulUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_URLS.has(trimmed)) return false;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  return true;
}

// A "bookable" URL is a meaningful URL that we are willing to route the
// user to as their booking action. Source-only directories are excluded.
function isBookableUrl(value: string | null | undefined): value is string {
  if (!isMeaningfulUrl(value)) return false;
  if (isSourceOnlyUrl(value)) return false;
  return true;
}

function isMeaningfulPhone(value: string | null | undefined): value is string {
  if (!value) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7;
}

// Lightweight heuristic that picks a likely provider from the club's
// existing booking URL or operator name. Used to backfill UI hints when
// the data layer hasn't been enriched yet.
function inferProviderFromClub(club: PadelClub): BookingProvider | undefined {
  const haystacks = [club.bookingUrl, club.websiteUrl, club.operator, club.name]
    .filter((value): value is string => Boolean(value))
    .map((value) => value.toLowerCase());

  if (haystacks.length === 0) return undefined;

  for (const provider of listBookingProviders()) {
    if (provider.id === UNKNOWN_PROVIDER_ID || provider.id === PHONE_ONLY_PROVIDER_ID) {
      continue;
    }
    const needles = [provider.id, provider.name.toLowerCase()];
    if (haystacks.some((value) => needles.some((needle) => value.includes(needle)))) {
      return provider;
    }
  }
  return undefined;
}

export type ResolvedBookingProvider = {
  provider: BookingProvider;
  confidence: BookingConfidence;
};

export function resolveBookingProvider(club: PadelClub): ResolvedBookingProvider {
  const explicit = getBookingProviderById(club.bookingProviderId);
  if (explicit) {
    return {
      provider: explicit,
      confidence: club.bookingConfidence ?? "manual",
    };
  }

  if (!isMeaningfulUrl(club.bookingUrl) && !isMeaningfulUrl(club.websiteUrl)) {
    if (isMeaningfulPhone(club.phone)) {
      return {
        provider: getBookingProviderById(PHONE_ONLY_PROVIDER_ID)!,
        confidence: "manual",
      };
    }
    return {
      provider: getBookingProviderById(UNKNOWN_PROVIDER_ID)!,
      confidence: "unknown",
    };
  }

  const inferred = inferProviderFromClub(club);
  if (inferred) {
    return { provider: inferred, confidence: "manual" };
  }

  return {
    provider: getBookingProviderById(UNKNOWN_PROVIDER_ID)!,
    confidence: "unknown",
  };
}

export type BookingCtaIntent =
  | "app"
  | "website"
  | "phone"
  | "unknown"
  | "contact";

export type BookingCta = {
  label: string;
  href: string | null;
  intent: BookingCtaIntent;
  external: boolean;
};

export function buildBookingCta(
  club: PadelClub,
  resolved: ResolvedBookingProvider = resolveBookingProvider(club),
): BookingCta {
  const { provider, confidence } = resolved;

  // Click-target URLs: must be bookable (no source-only directories).
  const deepLink = isBookableUrl(club.bookingDeepLinkUrl) ? club.bookingDeepLinkUrl : null;
  const bookingUrl = isBookableUrl(club.bookingUrl) ? club.bookingUrl : null;
  const clubWebsite = isBookableUrl(club.websiteUrl) ? club.websiteUrl : null;
  // Provider website comes from a curated catalog, so a plain meaningful
  // check is enough; we trust it.
  const providerWebsite = isMeaningfulUrl(provider.websiteUrl) ? provider.websiteUrl : null;
  const phoneAvailable = isMeaningfulPhone(club.phone);

  if (provider.id === PHONE_ONLY_PROVIDER_ID) {
    return {
      label: "התקשר להזמנה",
      href: phoneAvailable ? `tel:${club.phone.replace(/\s+/g, "")}` : null,
      intent: "phone",
      external: false,
    };
  }

  if (provider.id === UNKNOWN_PROVIDER_ID) {
    if (phoneAvailable) {
      return {
        label: "צור קשר עם המועדון",
        href: `tel:${club.phone.replace(/\s+/g, "")}`,
        intent: "contact",
        external: false,
      };
    }
    return {
      label: "צור קשר עם המועדון",
      href: null,
      intent: "unknown",
      external: false,
    };
  }

  const href = deepLink ?? bookingUrl ?? clubWebsite ?? providerWebsite;

  if (!href) {
    if (phoneAvailable) {
      return {
        label: "התקשר להזמנה",
        href: `tel:${club.phone.replace(/\s+/g, "")}`,
        intent: "phone",
        external: false,
      };
    }
    return {
      label: "צור קשר עם המועדון",
      href: null,
      intent: "contact",
      external: false,
    };
  }

  if (provider.type === "app") {
    const label =
      confidence === "verified"
        ? `הזמן דרך ${provider.name}`
        : `בדוק זמינות ב־${provider.name}`;
    return { label, href, intent: "app", external: true };
  }

  return {
    label:
      confidence === "verified"
        ? `פתח הזמנה ב־${provider.name}`
        : "פתח הזמנה באתר",
    href,
    intent: "website",
    external: true,
  };
}

// Helpers for downstream UI logic (e.g. nearest-best strip).
export function hasBookableLink(club: PadelClub): boolean {
  const cta = buildBookingCta(club);
  if (!cta.href) return false;
  return cta.intent === "app" || cta.intent === "website";
}
