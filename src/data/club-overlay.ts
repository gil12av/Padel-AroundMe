// Local club overlay.
//
// The overlay is a per-browser layer of edits and enrichments that sit on
// top of the real `clubsRepository` reads. It exists so we can:
//
// 1. Power the dev/demo "edit club info" feature without writing back to
//    Supabase, where production RLS correctly blocks public writes.
// 2. Let the Padel Zone enrichment flow stage changes locally and let
//    the operator review the diff before any real DB write is performed
//    via an admin pipeline.
//
// Everything here is intentionally local-only. The overlay is never the
// source of truth; it is just a patch the UI applies on top of fresh
// reads from the repository.

import type { PadelClub } from "@/domain/club";

const STORAGE_KEY = "padel-aroundme:club-overlay:v1";
const SUBSCRIBERS = new Set<() => void>();

// The subset of PadelClub fields the overlay is allowed to override.
// Intentionally narrow to keep this from drifting into a parallel
// write-path for the whole club model.
export type ClubOverlayPatch = Partial<
  Pick<
    PadelClub,
    | "phone"
    | "bookingUrl"
    | "websiteUrl"
    | "operator"
    | "courtCount"
    | "openingHours"
    | "shortDescription"
    | "bookingProviderId"
    | "bookingDeepLinkUrl"
    | "bookingConfidence"
    | "bookingLastVerifiedAt"
    | "bookingSourceUrl"
  >
>;

export type ClubOverlayMap = Record<string, ClubOverlayPatch>;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readOverlayFromStorage(): ClubOverlayMap {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as ClubOverlayMap;
  } catch {
    return {};
  }
}

function writeOverlayToStorage(overlay: ClubOverlayMap): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
  } catch {
    // Storage may be full / disabled (private mode). Silent — the overlay
    // is a quality-of-life feature, not critical to the read path.
  }
}

function emitChange(): void {
  for (const subscriber of SUBSCRIBERS) {
    try {
      subscriber();
    } catch {
      // Ignore subscriber errors so one bad listener can't break others.
    }
  }
}

export function getOverlay(): ClubOverlayMap {
  return readOverlayFromStorage();
}

export function getClubPatch(clubId: string): ClubOverlayPatch | undefined {
  const overlay = readOverlayFromStorage();
  return overlay[clubId];
}

export function setClubPatch(clubId: string, patch: ClubOverlayPatch): void {
  const overlay = readOverlayFromStorage();
  const next: ClubOverlayMap = {
    ...overlay,
    [clubId]: { ...(overlay[clubId] ?? {}), ...patch },
  };
  writeOverlayToStorage(next);
  emitChange();
}

export function clearClubPatch(clubId: string): void {
  const overlay = readOverlayFromStorage();
  if (!(clubId in overlay)) return;
  const next = { ...overlay };
  delete next[clubId];
  writeOverlayToStorage(next);
  emitChange();
}

export function clearAllPatches(): void {
  writeOverlayToStorage({});
  emitChange();
}

export function applyOverlayToClub(club: PadelClub): PadelClub {
  const patch = getClubPatch(club.id);
  if (!patch) return club;
  return { ...club, ...patch };
}

export function applyOverlayToClubs(clubs: PadelClub[]): PadelClub[] {
  const overlay = readOverlayFromStorage();
  if (Object.keys(overlay).length === 0) return clubs;
  return clubs.map((club) =>
    overlay[club.id] ? { ...club, ...overlay[club.id] } : club,
  );
}

export function subscribeToOverlay(listener: () => void): () => void {
  SUBSCRIBERS.add(listener);
  return () => {
    SUBSCRIBERS.delete(listener);
  };
}

// Lets the editor know whether overlay editing should be exposed in the
// UI. Defaults to dev builds, but can be force-enabled with a
// localStorage flag (helpful when previewing a build).
export function isOverlayEditorEnabled(): boolean {
  if (import.meta.env.DEV) return true;
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem("padel-aroundme:enable-overlay-editor") === "1";
  } catch {
    return false;
  }
}
