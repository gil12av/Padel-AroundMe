// Encapsulates the browser geolocation flow as a small state machine so
// HomePage can render every distinct UX state without juggling timers
// and permission callbacks inline.
//
//   idle        → user hasn't asked yet; default fallback coords in use
//   requesting  → geolocation API call in flight
//   granted     → got fresh coordinates; UI shows "based on your location"
//   denied      → user blocked permission; UI offers retry + clear fallback label
//   error       → other failure (timeout, position unavailable); retry available
//   unsupported → browser does not implement navigator.geolocation
//
// The hook never throws; the caller renders different UI per status.

import { useCallback, useState } from "react";
import type { Coordinates } from "@/lib/geo";

export type GeoStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "error"
  | "unsupported";

type UseUserLocationResult = {
  status: GeoStatus;
  coords: Coordinates | null;
  errorMessage: string | null;
  request: () => void;
};

export function useUserLocation(): UseUserLocationResult {
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unsupported");
      setErrorMessage("הדפדפן הזה לא תומך באיתור מיקום אוטומטי.");
      return;
    }

    setStatus("requesting");
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setStatus("granted");
        setErrorMessage(null);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setStatus("denied");
          setErrorMessage(
            "לא קיבלנו הרשאה לאתר את המיקום שלך. אפשרו גישה למיקום בדפדפן ונסו שוב.",
          );
          return;
        }
        setStatus("error");
        setErrorMessage(
          error.code === error.TIMEOUT
            ? "פג הזמן לקבלת מיקום. נסו שוב בעוד רגע."
            : "לא הצלחנו לקבל את המיקום שלך. נסו שוב.",
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }, []);

  return { status, coords, errorMessage, request };
}
