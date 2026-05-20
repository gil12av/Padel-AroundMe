import type { PadelClub, WeekdayKey } from "@/domain/club";

export type Coordinates = {
  lat: number;
  lng: number;
};

const EARTH_RADIUS_KM = 6371;

export function getDistanceKm(from: Coordinates, to: Coordinates): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

function getWeekdayKey(date: Date): WeekdayKey {
  const index = date.getDay();
  const map: WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return map[index];
}

function toMinutes(time: string): number {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

export function isClubOpenNow(club: PadelClub, date = new Date()): boolean {
  const day = getWeekdayKey(date);
  const hours = club.openingHours[day];
  if (!hours || hours.isClosed) return false;
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  if (close < open) {
    // Overnight window (e.g., 22:00 → 02:00).
    return nowMinutes >= open || nowMinutes <= close;
  }
  return nowMinutes >= open && nowMinutes <= close;
}
