import { describe, it, expect } from "vitest";
import { buildBookingCta, resolveBookingProvider } from "@/lib/booking";
import type { PadelClub } from "@/domain/club";
import {
  PHONE_ONLY_PROVIDER_ID,
  UNKNOWN_PROVIDER_ID,
} from "@/domain/booking-provider";

function makeClub(overrides: Partial<PadelClub> = {}): PadelClub {
  return {
    id: "test-club",
    name: "Test Club",
    city: "תל אביב",
    address: "רחוב הבדיקה 1",
    lat: 32.07,
    lng: 34.78,
    operator: "Test",
    images: [],
    openingHours: {
      sun: { open: "08:00", close: "22:00" },
      mon: { open: "08:00", close: "22:00" },
      tue: { open: "08:00", close: "22:00" },
      wed: { open: "08:00", close: "22:00" },
      thu: { open: "08:00", close: "22:00" },
      fri: { open: "08:00", close: "16:00" },
      sat: { open: "09:00", close: "22:00" },
    },
    phone: "03-1234567",
    bookingUrl: "",
    websiteUrl: null,
    courtCount: 4,
    shortDescription: "",
    ...overrides,
  };
}

describe("resolveBookingProvider", () => {
  it("returns the catalog entry when bookingProviderId is set", () => {
    const club = makeClub({
      bookingProviderId: "playtomic",
      bookingConfidence: "verified",
    });
    const resolved = resolveBookingProvider(club);
    expect(resolved.provider.id).toBe("playtomic");
    expect(resolved.confidence).toBe("verified");
  });

  it("falls back to phone-only when only a phone is available", () => {
    const club = makeClub({ bookingUrl: "", websiteUrl: null });
    const resolved = resolveBookingProvider(club);
    expect(resolved.provider.id).toBe(PHONE_ONLY_PROVIDER_ID);
  });

  it("returns unknown when no usable contact info exists", () => {
    const club = makeClub({ bookingUrl: "", websiteUrl: null, phone: "" });
    const resolved = resolveBookingProvider(club);
    expect(resolved.provider.id).toBe(UNKNOWN_PROVIDER_ID);
  });

  it("infers a provider from a booking URL", () => {
    const club = makeClub({ bookingUrl: "https://playtomic.io/clubs/123" });
    const resolved = resolveBookingProvider(club);
    expect(resolved.provider.id).toBe("playtomic");
    expect(resolved.confidence).toBe("manual");
  });
});

describe("buildBookingCta", () => {
  it("renders an app-style CTA for app providers with a verified link", () => {
    const club = makeClub({
      bookingProviderId: "playtomic",
      bookingConfidence: "verified",
      bookingUrl: "https://playtomic.io/clubs/123",
    });
    const cta = buildBookingCta(club);
    expect(cta.intent).toBe("app");
    expect(cta.label).toMatch(/Playtomic/);
    expect(cta.href).toBe("https://playtomic.io/clubs/123");
    expect(cta.external).toBe(true);
  });

  it("uses 'בדוק זמינות ב־' wording when confidence is not verified", () => {
    const club = makeClub({
      bookingProviderId: "playtomic",
      bookingConfidence: "manual",
      bookingUrl: "https://playtomic.io/clubs/123",
    });
    const cta = buildBookingCta(club);
    expect(cta.label).toMatch(/בדוק זמינות/);
  });

  it("offers a phone CTA for phone-only providers", () => {
    const club = makeClub({ bookingProviderId: PHONE_ONLY_PROVIDER_ID });
    const cta = buildBookingCta(club);
    expect(cta.intent).toBe("phone");
    expect(cta.href).toBe("tel:03-1234567");
  });

  it("offers a contact CTA when nothing is known", () => {
    const club = makeClub({
      bookingUrl: "",
      websiteUrl: null,
      phone: "",
    });
    const cta = buildBookingCta(club);
    expect(cta.intent).toBe("unknown");
    expect(cta.href).toBeNull();
  });

  it("ignores padel-zone.co.il in bookingUrl and falls back to the provider website", () => {
    // Real-world bug: 'PadelNet Nesher' was seeded with a padel-zone
    // source URL in booking_url. The CTA should NOT route users there;
    // it should fall back to the GoPlay provider website.
    const club = makeClub({
      bookingProviderId: "goplay",
      bookingConfidence: "verified",
      bookingUrl: "https://padel-zone.co.il/padelnet-nesher/",
    });
    const cta = buildBookingCta(club);
    expect(cta.intent).toBe("app");
    expect(cta.href).toBe("https://get.goplay.co.il/store");
    expect(cta.label).toMatch(/GoPlay/);
  });

  it("ignores source-only domains in websiteUrl too", () => {
    // Maccabiah Village (Migrashim+) — only the Migrashim+ catalog
    // website is a valid click target; padel-zone is informational.
    const club = makeClub({
      bookingProviderId: "migrashim",
      bookingConfidence: "verified",
      bookingUrl: null,
      websiteUrl: "https://padel-zone.co.il/maccabiah-village/",
    });
    const cta = buildBookingCta(club);
    expect(cta.href).toBe("https://migrashim.org.il");
  });
});
