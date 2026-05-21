// Canonical domain types for the Padel Around Me product.
//
// These live in `domain/` (not `data/`) on purpose: the UI, hooks,
// repositories, services, and tests should all depend on this file.
// Supabase is the source of truth for club data. The repository/service layer
// maps database rows into this UI-friendly shape.

import type { BookingConfidence } from "@/domain/booking-provider";

export type WeekdayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export type DayHours = {
  isClosed?: boolean;
  open: string;
  close: string;
};

export type ClubOpeningHours = Record<WeekdayKey, DayHours>;

export type PadelClub = {
  id: string;
  slug?: string | null;
  name: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  operator: string;
  images: string[];
  openingHours: ClubOpeningHours;
  phone: string;
  bookingUrl: string;
  websiteUrl?: string | null;
  courtCount: number;
  shortDescription: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;

  // Booking provider linkage. The provider itself lives in a reusable
  // catalog (see `src/data/booking-providers.ts`); a club references it
  // by id and may also store a club-specific deep link.
  bookingProviderId?: string | null;
  bookingDeepLinkUrl?: string | null;
  bookingConfidence?: BookingConfidence;
  bookingLastVerifiedAt?: string | null;
  bookingSourceUrl?: string | null;
};

export type NewPadelClub = Omit<PadelClub, "id"> & { id?: string };
