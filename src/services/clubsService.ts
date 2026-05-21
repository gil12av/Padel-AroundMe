import {
  getSupabaseClient,
  MissingSupabaseConfigError,
} from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import type {
  ClubOpeningHours,
  NewPadelClub,
  PadelClub,
  WeekdayKey,
} from "@/domain/club";
import type { BookingConfidence } from "@/domain/booking-provider";

const VALID_CONFIDENCES: BookingConfidence[] = ["verified", "manual", "unknown"];

function parseBookingConfidence(value: unknown): BookingConfidence | undefined {
  return typeof value === "string" && VALID_CONFIDENCES.includes(value as BookingConfidence)
    ? (value as BookingConfidence)
    : undefined;
}

type ClubRow = Database["public"]["Tables"]["clubs"]["Row"];
type ClubInsert = Database["public"]["Tables"]["clubs"]["Insert"];

const DEFAULT_OPENING_HOURS: ClubOpeningHours = {
  sun: { open: "08:00", close: "22:00" },
  mon: { open: "08:00", close: "22:00" },
  tue: { open: "08:00", close: "22:00" },
  wed: { open: "08:00", close: "22:00" },
  thu: { open: "08:00", close: "22:00" },
  fri: { open: "08:00", close: "16:00" },
  sat: { open: "09:00", close: "22:00" },
};

const WEEKDAYS: WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export class ClubsServiceError extends Error {
  cause?: unknown;

  constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = "ClubsServiceError";
    this.cause = options?.cause;
  }
}

export async function getClubs(): Promise<PadelClub[]> {
  const { data, error } = await getSupabaseClient()
    .from("clubs")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) throw toClubsServiceError("Failed to load clubs from Supabase.", error);
  return (data ?? []).map(mapClubRow);
}

export async function getClubById(id: string): Promise<PadelClub | undefined> {
  const { data, error } = await getSupabaseClient()
    .from("clubs")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw toClubsServiceError("Failed to load club from Supabase.", error);
  return data ? mapClubRow(data) : undefined;
}

export async function getClubBySlug(slug: string): Promise<PadelClub | undefined> {
  const { data, error } = await getSupabaseClient()
    .from("clubs")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw toClubsServiceError("Failed to load club from Supabase.", error);
  return data ? mapClubRow(data) : undefined;
}

export async function createClub(club: NewPadelClub): Promise<PadelClub> {
  const { data, error } = await getSupabaseClient()
    .from("clubs")
    .insert(toClubInsert(club))
    .select("*")
    .single();

  if (error) {
    throw toClubsServiceError(
      isRlsOrPermissionError(error)
        ? "Club creation is blocked by Supabase RLS. This demo form is visible, but production writes must be enabled only for authorized admins from the main app."
        : "Failed to create club in Supabase.",
      error,
    );
  }
  return mapClubRow(data);
}

function mapClubRow(row: ClubRow): PadelClub {
  const imageUrl = row.image_url?.trim();

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city ?? "",
    address: row.address ?? "",
    lat: row.lat ?? Number.NaN,
    lng: row.lng ?? Number.NaN,
    operator: row.operator ?? "לא הוגדר",
    images: imageUrl ? [imageUrl] : [],
    openingHours: parseOpeningHours(row.opening_hours),
    phone: row.phone ?? "לא זמין",
    bookingUrl: row.booking_url ?? row.website_url ?? "https://example.com",
    websiteUrl: row.website_url,
    courtCount: row.court_count ?? 0,
    shortDescription: row.description ?? "פרטי מועדון יתווספו בהמשך.",
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    bookingProviderId: row.booking_provider_id ?? null,
    bookingDeepLinkUrl: row.booking_deep_link_url ?? null,
    bookingConfidence: parseBookingConfidence(row.booking_confidence),
    bookingLastVerifiedAt: row.booking_last_verified_at ?? null,
    bookingSourceUrl: row.booking_source_url ?? null,
  };
}

function toClubInsert(club: NewPadelClub): ClubInsert {
  return {
    ...(club.id ? { id: club.id } : {}),
    name: club.name,
    slug: club.slug ?? null,
    description: club.shortDescription,
    city: club.city,
    address: club.address,
    phone: club.phone,
    website_url: club.websiteUrl ?? null,
    booking_url: club.bookingUrl,
    image_url: club.images[0] ?? null,
    lat: club.lat,
    lng: club.lng,
    operator: club.operator,
    court_count: club.courtCount,
    opening_hours: club.openingHours as unknown as Json,
    is_active: club.isActive ?? true,
    booking_provider_id: club.bookingProviderId ?? null,
    booking_deep_link_url: club.bookingDeepLinkUrl ?? null,
    booking_confidence: club.bookingConfidence ?? null,
    booking_last_verified_at: club.bookingLastVerifiedAt ?? null,
    booking_source_url: club.bookingSourceUrl ?? null,
  };
}

function parseOpeningHours(value: Json | null): ClubOpeningHours {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return DEFAULT_OPENING_HOURS;
  }

  const candidate = value as Record<string, unknown>;
  const parsed = { ...DEFAULT_OPENING_HOURS };

  for (const day of WEEKDAYS) {
    const hours = candidate[day];
    if (!hours || typeof hours !== "object" || Array.isArray(hours)) continue;

    const record = hours as Record<string, unknown>;
    const open = typeof record.open === "string" ? record.open : parsed[day].open;
    const close =
      typeof record.close === "string" ? record.close : parsed[day].close;

    parsed[day] = {
      open,
      close,
      isClosed: record.isClosed === true,
    };
  }

  return parsed;
}

function toClubsServiceError(message: string, cause: unknown): ClubsServiceError {
  if (cause instanceof MissingSupabaseConfigError) {
    return new ClubsServiceError(cause.message, { cause });
  }

  return new ClubsServiceError(message, { cause });
}

function isRlsOrPermissionError(error: unknown): boolean {
  const candidate = error as { code?: string; message?: string } | null;
  const message = candidate?.message?.toLowerCase() ?? "";

  return (
    candidate?.code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  );
}
