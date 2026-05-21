// Static catalog of booking providers used by padel clubs in Israel.
//
// Goals:
// - Single place to update App Store / Play Store / website URLs.
// - Keep this list conservative: only stable, public entries.
// - Easy to extend — adding a provider here makes it available in
//   filters, badges, and the smart CTA across the whole app.
//
// We intentionally do not pre-fill `appStoreUrl` / `playStoreUrl` for
// every provider — wrong store links are worse than missing ones. The
// dev edit dialog can populate them later as they get verified.

import type { BookingProvider } from "@/domain/booking-provider";
import {
  PHONE_ONLY_PROVIDER_ID,
  UNKNOWN_PROVIDER_ID,
} from "@/domain/booking-provider";

export const BOOKING_PROVIDERS: BookingProvider[] = [
  {
    id: "playtomic",
    name: "Playtomic",
    type: "app",
    websiteUrl: "https://playtomic.io",
    appStoreUrl: "https://apps.apple.com/app/playtomic/id1316339598",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.playtomic.web",
    notes:
      "אפליקציה בינלאומית להזמנת מגרשי פאדל, נפוצה במגוון מועדונים בישראל.",
  },
  {
    id: "padelnet",
    name: "PadelNet",
    type: "app",
    websiteUrl: "https://padelnet.co.il",
    appStoreUrl: "https://apps.apple.com/app/id6742323649",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=il.co.padelnet",
    notes: "פלטפורמת הזמנות ישראלית לפאדל (פתח תקווה, נשר, גינוסר ועוד).",
  },
  {
    id: "lazuz",
    name: "LAZUZ",
    type: "app",
    websiteUrl: "https://lazuz.co.il",
    appStoreUrl: "https://apps.apple.com/il/app/id1486762245",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.lazuz.clientapp",
    notes:
      "אפליקציה להזמנת מגרשי פאדל, טניס וסקוואש במגוון מועדונים בישראל.",
  },
  {
    id: "goplay",
    name: "GoPlay",
    type: "app",
    websiteUrl: "https://get.goplay.co.il/store",
    appStoreUrl: "https://apps.apple.com/il/app/goplay/id6753894433",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.goplay.application",
    notes: "אפליקציית הזמנות GoPlay לפאדל בישראל.",
  },
  {
    id: "weplay",
    name: "WePlay",
    type: "app",
    websiteUrl: "https://apps.apple.com/app/weplay/id6743112758",
    appStoreUrl: "https://apps.apple.com/app/weplay/id6743112758",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=co.il.move_club.weplay",
    notes: "אפליקציית הזמנות WePlay של Movement Wellness.",
  },
  {
    id: "migrashim",
    name: "Migrashim+",
    type: "app",
    websiteUrl: "https://migrashim.org.il",
    appStoreUrl: "https://apps.apple.com/app/id6476106964",
    notes: "אפליקציית Migrashim+ להזמנת מגרשי פאדל במועדונים נבחרים בישראל.",
  },
  {
    id: "padelz",
    name: "PadelZ Club",
    type: "app",
    notes:
      "אפליקציית הזמנות פנימית של PadelZ Club, באר שבע. ראו את עמוד המועדון לפרטים.",
  },
  {
    id: "padel-time-club",
    name: "Padel Time Club",
    type: "website",
    websiteUrl: "https://www.padeltimeclub.co.il",
    notes: "רשת מועדוני פאדל טיים קלאב.",
  },
  {
    id: "top-padel",
    name: "Top Padel",
    type: "website",
    notes: "רשת טופ פאדל.",
  },
  {
    id: "tero",
    name: "TERO Padel",
    type: "website",
    notes: "מרכזי ספורט TERO ומועדוני פאדל בשיתוף Wilson.",
  },
  {
    id: "padel-center",
    name: "Padel Center",
    type: "website",
    notes: "פאדל סנטר.",
  },
  {
    id: "padel-israel",
    name: "Padel Israel",
    type: "website",
    websiteUrl: "https://padelisrael.co.il",
    notes: "פאדל ישראל — רשת מועדונים בארץ.",
  },
  {
    id: "a-padel",
    name: "A Padel",
    type: "website",
    notes: "A Padel — סביון.",
  },
  {
    id: "easy",
    name: "Easy",
    type: "app",
    notes: "אפליקציית הזמנות Easy.",
  },
  {
    id: PHONE_ONLY_PROVIDER_ID,
    name: "טלפון בלבד",
    type: "phone",
    notes: "המועדון מקבל הזמנות בטלפון בלבד.",
  },
  {
    id: UNKNOWN_PROVIDER_ID,
    name: "ספק לא ידוע",
    type: "unknown",
    notes: "אופן ההזמנה במועדון זה לא נבדק עדיין.",
  },
];

const PROVIDERS_BY_ID = new Map<string, BookingProvider>(
  BOOKING_PROVIDERS.map((provider) => [provider.id, provider]),
);

export function getBookingProviderById(
  id: string | null | undefined,
): BookingProvider | undefined {
  if (!id) return undefined;
  return PROVIDERS_BY_ID.get(id);
}

export function listBookingProviders(): BookingProvider[] {
  return BOOKING_PROVIDERS;
}

// Convenience: providers excluding the synthetic "phone only" / "unknown"
// rows. Useful for places that want to render a true provider list.
export function listConcreteBookingProviders(): BookingProvider[] {
  return BOOKING_PROVIDERS.filter(
    (provider) =>
      provider.id !== UNKNOWN_PROVIDER_ID &&
      provider.id !== PHONE_ONLY_PROVIDER_ID,
  );
}
