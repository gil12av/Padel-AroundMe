import type { Coordinates } from "@/lib/geo";
import type { PadelClub } from "@/domain/club";
import type { BookingProvider } from "@/domain/booking-provider";
import type { BookingCta } from "@/lib/booking";

export type DiscoveryFilters = {
  city: string;
  operator: string;
  bookingProviderId: string;
  maxDistanceKm: number;
  openNowOnly: boolean;
  /** "אפשר להזמין" chip — only show clubs that have a confirmed booking link */
  bookableOnly: boolean;
};

// Distance can be NaN when a club is missing coordinates. Those clubs remain
// visible in the list but are excluded from map marker rendering.
export type ClubWithMeta = {
  club: PadelClub;
  distanceKm: number;
  openNow: boolean;
  provider: BookingProvider;
  bookingCta: BookingCta;
  hasBookableLink: boolean;
};

export const DEFAULT_REFERENCE_COORDS: Coordinates = {
  lat: 32.0853,
  lng: 34.7818,
};

export const DEFAULT_FILTERS: DiscoveryFilters = {
  city: "all",
  operator: "all",
  bookingProviderId: "all",
  maxDistanceKm: 40,
  openNowOnly: false,
  bookableOnly: false,
};
