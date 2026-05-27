/**
 * Region classification for Israeli padel clubs.
 *
 * We use a two-pass strategy:
 *   1. City-name lookup (fast, covers all known cities)
 *   2. Coordinate fallback (catches unlisted / future cities)
 *
 * Geographic bands (approximate):
 *   North      lat > 32.40
 *   Center     31.80 ≤ lat ≤ 32.40
 *   Jerusalem  31.70 ≤ lat < 31.85  AND  lng > 35.05
 *   South      lat < 31.80  (excluding Jerusalem area)
 */

export type IsraelRegion = "north" | "center" | "jerusalem" | "south";

export const REGION_LABEL: Record<IsraelRegion, string> = {
  north:     "צפון",
  center:    "מרכז",
  jerusalem: "ירושלים והסביבה",
  south:     "דרום",
};

export const REGION_ORDER: IsraelRegion[] = ["center", "north", "jerusalem", "south"];

// ── City → region lookup ──────────────────────────────────────────────────────

const NORTH_CITIES = new Set([
  "חיפה", "נשר", "קריית ביאליק", "קריית ים", "קריית אתא", "קריות",
  "עכו", "נהריה", "כרמיאל", "עפולה", "נצרת", "טבריה", "גינוסר",
  "מגדל העמק", "קיסריה", "הדרה", "כוכב יאיר", "בניה", "זיכרון יעקב",
  "פרדס חנה", "קיסריה", "ביתנייה",
]);

const JERUSALEM_CITIES = new Set([
  "ירושלים", "מודיעין", "מודיעין-מכבים-רעות", "מכבים רעות",
  "בית שמש", "מעלה אדומים", "גבעת זאב",
]);

const SOUTH_CITIES = new Set([
  "אשדוד", "אשקלון", "שדרות", "ניצנים", "קריית גת",
  "באר שבע", "רהט", "ערד", "דימונה", "נתיבות", "אופקים",
  "אילת", "מצפה רמון", "יהודים", "גדרה", "קדרון",
]);

export function getRegion(city: string, lat?: number, lng?: number): IsraelRegion {
  // 1. City-name lookup (Hebrew names)
  if (NORTH_CITIES.has(city)) return "north";
  if (JERUSALEM_CITIES.has(city)) return "jerusalem";
  if (SOUTH_CITIES.has(city)) return "south";

  // 2. Coordinate fallback
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    const la = lat as number;
    const lo = lng as number;
    if (la > 32.4) return "north";
    if (la >= 31.7 && la < 31.85 && lo > 35.05) return "jerusalem";
    if (la < 31.8) return "south";
    return "center";
  }

  return "center"; // safe default
}
