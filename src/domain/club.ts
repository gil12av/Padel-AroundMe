// Canonical domain types for the Padel Around Me product.
//
// These live in `domain/` (not `data/`) on purpose: the UI, hooks,
// repositories, services, and tests should all depend on this file.
// Supabase is the source of truth for club data. The repository/service layer
// maps database rows into this UI-friendly shape.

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
};

export type NewPadelClub = Omit<PadelClub, "id"> & { id?: string };
