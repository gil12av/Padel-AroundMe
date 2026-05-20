// Dev-only sample clubs kept as a reference fixture.
// Production club data comes from Supabase via `src/services/clubsService.ts`.

import type {
  ClubOpeningHours,
  DayHours,
  PadelClub,
  WeekdayKey,
} from "@/domain/club";

export type { ClubOpeningHours, DayHours, PadelClub, WeekdayKey };

const REGULAR_HOURS: ClubOpeningHours = {
  sun: { open: "07:00", close: "23:00" },
  mon: { open: "07:00", close: "23:00" },
  tue: { open: "07:00", close: "23:00" },
  wed: { open: "07:00", close: "23:00" },
  thu: { open: "07:00", close: "23:59" },
  fri: { open: "08:00", close: "18:00" },
  sat: { open: "08:30", close: "23:30" },
};

export const DEV_MOCK_CLUBS: PadelClub[] = [
  {
    id: "tel-aviv-north-padel",
    slug: "tel-aviv-north-padel",
    name: "צפון תל אביב פאדל",
    city: "תל אביב",
    address: "דרך נמיר 147, תל אביב-יפו",
    lat: 32.1093,
    lng: 34.804,
    operator: "Padel TLV",
    images: [
      "https://images.unsplash.com/photo-1622279480071-5d14fd3558db?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80",
    ],
    openingHours: REGULAR_HOURS,
    phone: "03-5557788",
    bookingUrl: "https://example.com/tlv-north-booking",
    websiteUrl: "https://example.com/tlv-north",
    courtCount: 6,
    shortDescription: "מתחם אורבני איכותי עם מגרשי חוץ ותאורת ערב מלאה.",
  },
  {
    id: "herzliya-bay",
    slug: "herzliya-bay",
    name: "פאדל הרצליה מפרץ",
    city: "הרצליה",
    address: "רחוב אבא אבן 12, הרצליה",
    lat: 32.1624,
    lng: 34.8447,
    operator: "Arena Sports",
    images: [
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80",
    ],
    openingHours: {
      ...REGULAR_HOURS,
      fri: { open: "08:00", close: "16:00" },
    },
    phone: "09-7441122",
    bookingUrl: "https://example.com/herzliya-bay-booking",
    websiteUrl: "https://example.com/herzliya-bay",
    courtCount: 8,
    shortDescription: "מתחם משפחתי עם חניה נוחה וגישה מהירה מאיילון.",
  },
  {
    id: "haifa-carmel-padel",
    slug: "haifa-carmel-padel",
    name: "כרמל פאדל חיפה",
    city: "חיפה",
    address: "שדרות הנשיא 101, חיפה",
    lat: 32.8014,
    lng: 34.9854,
    operator: "Padel IL",
    images: [
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80",
    ],
    openingHours: {
      ...REGULAR_HOURS,
      sat: { open: "09:00", close: "22:00" },
    },
    phone: "04-6248833",
    bookingUrl: "https://example.com/haifa-carmel-booking",
    websiteUrl: "https://example.com/haifa-carmel",
    courtCount: 5,
    shortDescription: "מיקום מרכזי בכרמל עם נוף פתוח ורוח צפונית בערב.",
  },
];
