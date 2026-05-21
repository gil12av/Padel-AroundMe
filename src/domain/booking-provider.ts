// Booking provider model — a reusable entity that decouples the
// "how do I book a court?" concept from individual clubs.
//
// Several clubs share the same provider (e.g. Playtomic, Padel Time Club),
// so duplicating App Store / Play Store / website URLs inside each club
// row leads to drift the moment a provider rebrands or migrates platforms.
//
// Instead, clubs reference a provider by id. The catalog lives in
// `src/data/booking-providers.ts` so it can be extended without code
// changes elsewhere.

export type BookingProviderType = "app" | "website" | "phone" | "unknown";

export type BookingProvider = {
  id: string;
  name: string;
  type: BookingProviderType;
  logoUrl?: string | null;
  appStoreUrl?: string | null;
  playStoreUrl?: string | null;
  websiteUrl?: string | null;
  notes?: string | null;
};

// Confidence level for the provider link on a specific club:
//   - "verified": confirmed (e.g. tested booking link, or first-party source)
//   - "manual":   inferred or hand-entered, not yet verified
//   - "unknown":  no provider mapping exists for this club yet
export type BookingConfidence = "verified" | "manual" | "unknown";

export const UNKNOWN_PROVIDER_ID = "unknown" as const;
export const PHONE_ONLY_PROVIDER_ID = "phone-only" as const;
