import { describe, it, expect } from "vitest";
import {
  extractCity,
  inferProviderIdFromName,
  matchClub,
  normalizeText,
} from "@/lib/club-matching";
import type { PadelClub } from "@/domain/club";

function makeClub(overrides: Partial<PadelClub> = {}): PadelClub {
  return {
    id: "club",
    name: "פאדל סנטר",
    city: "ראשון לציון",
    address: "דוד רמז 96, ראשון לציון",
    lat: 32,
    lng: 34,
    operator: "Padel Center",
    images: [],
    openingHours: {} as PadelClub["openingHours"],
    phone: "03-0000000",
    bookingUrl: "",
    courtCount: 4,
    shortDescription: "",
    ...overrides,
  };
}

describe("normalizeText", () => {
  it("strips punctuation and lowercases", () => {
    expect(normalizeText('A "Padel" Club, רמת-גן!')).toBe("a padel club רמת גן");
  });
});

describe("extractCity", () => {
  it("finds a known Hebrew city inside an address", () => {
    expect(extractCity("דוד רמז 96, ראשון לציון")).toBe("ראשון לציון");
    expect(extractCity("רחוב הזיתים 92, גבעת שמואל (הולמס פלייס)")).toBe(
      "גבעת שמואל",
    );
  });

  it("returns null when no city matches", () => {
    expect(extractCity("Mars Colony 1")).toBeNull();
  });
});

describe("inferProviderIdFromName", () => {
  it("recognizes Padel Time Club", () => {
    expect(inferProviderIdFromName("פאדל טיים קלאב, חולון")).toBe("padel-time-club");
  });
  it("recognizes Top Padel", () => {
    expect(inferProviderIdFromName("טופ פאדל עיר ימים, נתניה")).toBe("top-padel");
  });
  it("returns null for unfamiliar names", () => {
    expect(inferProviderIdFromName("מועדון אקראי 42")).toBeNull();
  });
});

describe("matchClub", () => {
  it("returns a confident match when name and city align", () => {
    const result = matchClub(
      {
        name: "פאדל סנטר, ראשון לציון",
        address: "דוד רמז 96, ראשון לציון",
        sourceUrl: "https://example.com",
      },
      [makeClub()],
    );
    expect(result.confidence).toBe("confident");
    expect(result.match?.id).toBe("club");
  });

  it("returns unmatched when no candidate is even close", () => {
    const result = matchClub(
      {
        name: "Random Mars Club",
        address: "Mars 1",
        sourceUrl: "https://example.com",
      },
      [makeClub()],
    );
    expect(result.confidence).toBe("unmatched");
    expect(result.match).toBeNull();
  });

  it("downgrades to ambiguous when city info is missing", () => {
    const result = matchClub(
      {
        name: "פאדל סנטר",
        address: "כתובת לא מזוהה",
        sourceUrl: "https://example.com",
      },
      [makeClub()],
    );
    expect(result.confidence).not.toBe("confident");
    expect(result.match?.id).toBe("club");
  });
});
