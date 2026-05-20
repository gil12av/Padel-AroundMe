import { describe, it, expect } from "vitest";
import { getDistanceKm, isClubOpenNow } from "@/lib/geo";
import type { PadelClub } from "@/domain/club";

const TEL_AVIV = { lat: 32.0853, lng: 34.7818 };
const HAIFA = { lat: 32.7940, lng: 34.9896 };

function makeClub(overrides: Partial<PadelClub> = {}): PadelClub {
  return {
    id: "test",
    name: "Test",
    city: "Test",
    address: "",
    lat: 0,
    lng: 0,
    operator: "",
    images: [],
    openingHours: {
      sun: { open: "08:00", close: "22:00" },
      mon: { open: "08:00", close: "22:00" },
      tue: { open: "08:00", close: "22:00" },
      wed: { open: "08:00", close: "22:00" },
      thu: { open: "08:00", close: "22:00" },
      fri: { open: "08:00", close: "22:00" },
      sat: { open: "08:00", close: "22:00" },
    },
    phone: "",
    bookingUrl: "",
    courtCount: 1,
    shortDescription: "",
    ...overrides,
  };
}

describe("getDistanceKm", () => {
  it("returns 0 for the same point", () => {
    expect(getDistanceKm(TEL_AVIV, TEL_AVIV)).toBe(0);
  });

  it("returns roughly the right distance Tel Aviv → Haifa (~80km)", () => {
    const km = getDistanceKm(TEL_AVIV, HAIFA);
    expect(km).toBeGreaterThan(75);
    expect(km).toBeLessThan(95);
  });

  it("is symmetric", () => {
    const a = getDistanceKm(TEL_AVIV, HAIFA);
    const b = getDistanceKm(HAIFA, TEL_AVIV);
    expect(Math.abs(a - b)).toBeLessThan(1e-9);
  });
});

describe("isClubOpenNow", () => {
  // Wed 2024-01-03 is a Wednesday in UTC and locally in most of the world.
  const wednesday10am = new Date(2024, 0, 3, 10, 0, 0);
  const wednesday23 = new Date(2024, 0, 3, 23, 0, 0);

  it("returns true inside the open window", () => {
    expect(isClubOpenNow(makeClub(), wednesday10am)).toBe(true);
  });

  it("returns false past closing time", () => {
    expect(isClubOpenNow(makeClub(), wednesday23)).toBe(false);
  });

  it("respects the explicit isClosed flag", () => {
    const club = makeClub({
      openingHours: {
        ...makeClub().openingHours,
        wed: { open: "08:00", close: "22:00", isClosed: true },
      },
    });
    expect(isClubOpenNow(club, wednesday10am)).toBe(false);
  });

  it("handles overnight hours that wrap past midnight", () => {
    const club = makeClub({
      openingHours: {
        ...makeClub().openingHours,
        wed: { open: "22:00", close: "02:00" },
      },
    });
    // 23:00 on Wednesday → inside the overnight window.
    expect(isClubOpenNow(club, wednesday23)).toBe(true);
    // 10:00 on Wednesday → outside the overnight window.
    expect(isClubOpenNow(club, wednesday10am)).toBe(false);
  });
});
