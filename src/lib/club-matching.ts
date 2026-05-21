// Lightweight matcher for joining external club records (e.g. the
// Padel Zone snapshot) against the canonical clubs we already have in
// Supabase.
//
// Constraints:
//   * Pure functions only — no I/O. Easy to unit-test and to run from a
//     dev UI.
//   * Conservative confidence buckets: "confident" / "ambiguous" /
//     "unmatched". Anything that is not "confident" should require
//     human review before getting written back.
//   * Operates on normalized text. Hebrew / English / punctuation
//     differences in the Padel Zone listing should not block valid
//     matches.

import type { PadelClub } from "@/domain/club";
import type { PadelZoneSourceClub } from "@/data/padel-zone-snapshot";

const HEBREW_DEFINITE_ARTICLE = /^ה/; // strips leading ה when comparing words
const STOP_WORDS = new Set([
  "פאדל",
  "padel",
  "club",
  "קלאב",
  "מועדון",
  "מגרש",
  "מגרשי",
  "מרכז",
  "ספורט",
  "טניס",
  "country",
  "קאנטרי",
  "the",
]);

const KNOWN_CITIES: string[] = [
  "תל אביב",
  "תל אביב-יפו",
  "רמת גן",
  "רמת השרון",
  "הרצליה",
  "הרצליה פיתוח",
  "פתח תקווה",
  "ראשון לציון",
  "רחובות",
  "נס ציונה",
  "חולון",
  "יבנה",
  "גבעת שמואל",
  "סביון",
  "רעננה",
  "כפר סבא",
  "כוכב יאיר",
  "בני ציון",
  "נתניה",
  "בית ברל",
  "ירושלים",
  "מודיעין",
  "נשר",
  "חיפה",
  "קיסריה",
  "חדרה",
  "טבריה",
  "מגדל העמק",
  "באר שבע",
  "אילת",
  "שדרות",
  "אשדוד",
  "גינוסר",
];

export function normalizeText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/[\u0591-\u05C7]/g, "") // strip Hebrew niqqud
    .replace(/["'״׳`]/g, "")
    .replace(/[.,/()[\]:|!?–—-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(" ")
    .map((token) => token.replace(HEBREW_DEFINITE_ARTICLE, ""))
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

export function jaccardSimilarity(a: string, b: string): number {
  const tokensA = new Set(tokenize(a));
  const tokensB = new Set(tokenize(b));
  if (tokensA.size === 0 && tokensB.size === 0) return 0;

  let intersection = 0;
  for (const token of tokensA) if (tokensB.has(token)) intersection += 1;
  const union = tokensA.size + tokensB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function extractCity(address: string | null | undefined): string | null {
  if (!address) return null;
  const normalized = normalizeText(address);
  for (const city of KNOWN_CITIES) {
    if (normalized.includes(normalizeText(city))) return city;
  }
  return null;
}

// Removes city tokens from a name so that "פאדל סנטר, ראשון לציון" and
// "פאדל סנטר" tokenize to the same shape. Without this the matcher
// penalizes our shorter canonical names just for omitting the city
// that they're already filed under via `club.city`.
function stripCity(text: string | null | undefined, city: string | null): string {
  if (!text) return "";
  if (!city) return text;
  const cityTokens = new Set(tokenize(city));
  return tokenize(text)
    .filter((token) => !cityTokens.has(token))
    .join(" ");
}

export function nameSimilarity(
  sourceName: string,
  sourceCity: string | null,
  club: { name: string; city: string },
): number {
  const sourceWithoutCity = stripCity(sourceName, sourceCity);
  const clubWithoutCity = stripCity(club.name, club.city);
  return jaccardSimilarity(sourceWithoutCity, clubWithoutCity);
}

export type MatchConfidence = "confident" | "ambiguous" | "unmatched";

export type MatchResult = {
  source: PadelZoneSourceClub;
  match: PadelClub | null;
  confidence: MatchConfidence;
  nameScore: number;
  cityMatches: boolean;
  alternatives: Array<{ club: PadelClub; score: number }>;
};

const CONFIDENT_THRESHOLD = 0.6;
const AMBIGUOUS_THRESHOLD = 0.35;

export function matchClub(
  source: PadelZoneSourceClub,
  clubs: PadelClub[],
): MatchResult {
  const sourceCity = extractCity(source.address);

  const scored = clubs
    .map((club) => {
      const nameScore = nameSimilarity(source.name, sourceCity, club);
      const cityScore = sourceCity
        ? jaccardSimilarity(club.city, sourceCity)
        : 0;
      const addressScore = jaccardSimilarity(club.address, source.address);
      const combined = nameScore * 0.55 + cityScore * 0.3 + addressScore * 0.15;
      return { club, score: combined, nameScore, cityScore };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  if (!top || top.score < AMBIGUOUS_THRESHOLD) {
    return {
      source,
      match: null,
      confidence: "unmatched",
      nameScore: top?.nameScore ?? 0,
      cityMatches: false,
      alternatives: scored.slice(0, 3),
    };
  }

  // Confident if the top score is clearly above threshold AND clearly
  // ahead of the runner-up, AND city matches.
  const runnerUp = scored[1]?.score ?? 0;
  const cityMatches = top.cityScore > 0.5;
  const isConfident =
    top.score >= CONFIDENT_THRESHOLD && top.score - runnerUp >= 0.1 && cityMatches;

  return {
    source,
    match: top.club,
    confidence: isConfident ? "confident" : "ambiguous",
    nameScore: top.nameScore,
    cityMatches,
    alternatives: scored.slice(0, 3),
  };
}

// Infer a provider id from a source club name (uses the same matching
// logic but against a list of known provider name fragments). The
// caller is expected to interpret null as "no clear provider".
export function inferProviderIdFromName(name: string): string | null {
  const haystack = normalizeText(name);
  // Order matters: more specific patterns first so e.g. "פאדל טיים קלאב"
  // wins over the looser "פאדל" matches.
  const candidates: Array<{ id: string; needles: string[] }> = [
    { id: "padel-time-club", needles: ["פאדל טיים קלאב", "פאדל טיים", "ווילסון קלאב"] },
    { id: "tero", needles: ["tero", "wilson", "וילסון", "טרו"] },
    { id: "top-padel", needles: ["טופ פאדל"] },
    { id: "padelnet", needles: ["פאדל נט", "פאדלנט", "padelnet"] },
    { id: "padelz", needles: ["padelz", "פאדלז"] },
    { id: "a-padel", needles: ["a padel", "אאיי פאדל"] },
    { id: "padel-center", needles: ["פאדל סנטר"] },
    { id: "padel-israel", needles: ["פאדל ישראל"] },
    { id: "migrashim", needles: ["migrashim", "מגרשים"] },
    { id: "lazuz", needles: ["lazuz", "לזוז"] },
    { id: "weplay", needles: ["weplay"] },
    { id: "goplay", needles: ["goplay"] },
    { id: "playtomic", needles: ["playtomic"] },
  ];

  for (const candidate of candidates) {
    if (candidate.needles.some((needle) => haystack.includes(normalizeText(needle)))) {
      return candidate.id;
    }
  }
  return null;
}
