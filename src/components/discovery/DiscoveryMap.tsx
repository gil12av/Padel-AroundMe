import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { Link } from "react-router-dom";
import { ExternalLink, MapPin, Navigation } from "lucide-react";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
import type { MapAdapterProps } from "@/components/discovery/map/types";
import type { ClubWithMeta } from "@/components/discovery/types";

const baseIconConfig: L.IconOptions = {
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
};

const defaultIcon = new L.Icon(baseIconConfig);
const selectedIcon = new L.Icon({
  ...baseIconConfig,
  className: "map-marker-selected",
});

// Geographic center of Israel — used as the mount-time center so the map
// renders with the full country in view before any clubs or geo load.
const ISRAEL_CENTER: [number, number] = [31.5, 35.0];

// ── Helpers ───────────────────────────────────────────────────────────────────

function hasValidCoords({ club }: ClubWithMeta): boolean {
  return Number.isFinite(club.lat) && Number.isFinite(club.lng);
}

function toBounds(clubs: ClubWithMeta[]): L.LatLngBounds | null {
  const valid = clubs.filter(hasValidCoords);
  if (valid.length === 0) return null;
  return L.latLngBounds(
    valid.map(({ club }) => [club.lat, club.lng] as [number, number]),
  );
}

/**
 * Instantly fits the map to a set of clubs without animation.
 * Used only for the very first render so there is no jarring fly-in.
 */
function fitToClubs(clubs: ClubWithMeta[], map: L.Map): void {
  const bounds = toBounds(clubs);
  if (!bounds) return;
  if (clubs.filter(hasValidCoords).length === 1) {
    const { lat, lng } = clubs.find(hasValidCoords)!.club;
    map.setView([lat, lng], 14);
  } else {
    map.fitBounds(bounds, { padding: [52, 52], maxZoom: 13 });
  }
}

/**
 * Smoothly flies the map to a set of clubs.
 * Called whenever the city filter changes.
 */
function flyToClubs(clubs: ClubWithMeta[], map: L.Map): void {
  const valid = clubs.filter(hasValidCoords);
  if (valid.length === 0) return;

  if (valid.length === 1) {
    map.flyTo([valid[0].club.lat, valid[0].club.lng], 15, { duration: 0.9 });
    return;
  }

  const bounds = toBounds(valid)!;
  map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 14, duration: 0.9 });
}

// ── MapViewController ─────────────────────────────────────────────────────────
// Single controller that owns all reactive map navigation.
//
// Three independent signals each have their own `useEffect`:
//
//  (A) Initial fit  — runs once when clubs first arrive, no animation.
//                     Shows the full spread of all clubs (typically all Israel).
//
//  (B) City change  — runs when `activeCity` changes.
//                     Flies to the clubs of the selected city, or zooms back
//                     out to all clubs when the city is cleared.
//                     Uses clubsRef so it does NOT re-fire on unrelated club
//                     list changes (e.g. "open now" toggle, distance slider).
//
//  (C) Geo activation — runs when `usingGeo` first becomes true.
//                     Flies to the user's real location at street level.

function MapViewController({
  clubs,
  activeCity,
  geoCenter,
  usingGeo,
}: {
  clubs: ClubWithMeta[];
  activeCity: string;
  geoCenter: [number, number];
  usingGeo: boolean;
}) {
  const map = useMap();

  const initialFitted   = useRef(false);
  const prevCity        = useRef<string>("all");
  const prevUsingGeo    = useRef(false);
  // Stable ref so city effect always sees current clubs without being
  // triggered by club-list changes unrelated to city selection.
  const clubsRef        = useRef<ClubWithMeta[]>(clubs);
  useEffect(() => { clubsRef.current = clubs; });

  // (A) Initial fit — once, no animation
  useEffect(() => {
    if (initialFitted.current || clubs.length === 0) return;
    initialFitted.current = true;

    if (prevCity.current !== "all") {
      // City was set before clubs loaded — let effect (B) handle it
      return;
    }
    fitToClubs(clubs, map);
  }, [clubs, map]);

  // (B) City selection / deselection — animated fly
  useEffect(() => {
    const prev = prevCity.current;
    prevCity.current = activeCity;

    // Don't act before the initial fit has happened
    if (!initialFitted.current) return;

    if (activeCity !== "all") {
      // Fly to the clubs inside the chosen city
      const cityClubs = clubsRef.current.filter(
        ({ club }) => club.city === activeCity,
      );
      flyToClubs(cityClubs, map);
    } else if (prev !== "all") {
      // City was cleared — zoom back out to the full country view
      flyToClubs(clubsRef.current, map);
    }
  }, [activeCity, map]); // intentionally excludes `clubs`

  // (C) Geo first activated — fly to the user's real location
  useEffect(() => {
    const was = prevUsingGeo.current;
    prevUsingGeo.current = usingGeo;

    if (!usingGeo || was) return; // only trigger on the false → true transition
    map.flyTo(geoCenter, 14, { duration: 0.85 });
  }, [usingGeo, geoCenter, map]);

  return null;
}

// ── SelectedClubController ────────────────────────────────────────────────────
// Flies to a club when the user clicks its card in the list.

function SelectedClubController({
  clubs,
  selectedClubId,
}: {
  clubs: ClubWithMeta[];
  selectedClubId?: string;
}) {
  const map = useMap();

  useEffect(() => {
    const selected = clubs.find(({ club }) => club.id === selectedClubId);
    if (!selected || !hasValidCoords(selected)) return;

    map.flyTo(
      [selected.club.lat, selected.club.lng],
      Math.max(map.getZoom(), 13),
      { duration: 0.55 },
    );
  }, [clubs, map, selectedClubId]);

  return null;
}

// ── Map directions helper ─────────────────────────────────────────────────────

function getDirectionsUrl({ club }: ClubWithMeta): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${club.lat},${club.lng}`,
  )}`;
}

// ── DiscoveryMap ──────────────────────────────────────────────────────────────

export default function DiscoveryMap({
  clubs,
  selectedClubId,
  referenceCoords,
  activeCity,
  usingGeo,
  onSelectClub,
}: MapAdapterProps) {
  const geoCenter = useMemo<[number, number]>(() => {
    const { lat, lng } = referenceCoords;
    return Number.isFinite(lat) && Number.isFinite(lng)
      ? [lat, lng]
      : ISRAEL_CENTER;
  }, [referenceCoords]);

  const mappableClubs = useMemo(
    () => clubs.filter(hasValidCoords),
    [clubs],
  );

  return (
    <div className="glass-panel map-shell relative h-full overflow-hidden rounded-2xl">
      <div className="absolute end-3 top-3 z-[450] rounded-full border border-border/80 bg-background/85 px-3 py-1.5 text-xs text-muted-foreground shadow-lg backdrop-blur">
        {mappableClubs.length} מועדונים על המפה
      </div>

      {/* Start at zoom 7 centred on Israel — MapViewController takes over once
          clubs load or the user interacts with the filters.               */}
      <MapContainer
        center={ISRAEL_CENTER}
        zoom={7}
        scrollWheelZoom
        className="map-canvas"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewController
          clubs={mappableClubs}
          activeCity={activeCity}
          geoCenter={geoCenter}
          usingGeo={usingGeo}
        />

        <SelectedClubController
          clubs={mappableClubs}
          selectedClubId={selectedClubId}
        />

        {mappableClubs.map((item) => (
          <Marker
            key={item.club.id}
            position={[item.club.lat, item.club.lng]}
            icon={selectedClubId === item.club.id ? selectedIcon : defaultIcon}
            eventHandlers={{ click: () => onSelectClub(item.club.id) }}
          >
            <Popup>
              <div dir="rtl" className="min-w-48 space-y-2 text-right">
                <div>
                  <p className="font-rubik text-sm font-semibold">{item.club.name}</p>
                  <p className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                    <span>
                      {item.club.city}
                      {item.club.address ? ` · ${item.club.address}` : ""}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                    {Number.isFinite(item.distanceKm)
                      ? `${item.distanceKm.toFixed(1)} ק״מ`
                      : "מרחק לא זמין"}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                    {item.openNow ? "פתוח עכשיו" : "סגור כעת"}
                  </span>
                </div>
                <p className="flex gap-3 pt-1 text-xs">
                  <Link
                    to={`/clubs/${item.club.id}`}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    לפרטים
                  </Link>
                  <a
                    href={getDirectionsUrl(item)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Navigation className="h-3 w-3" />
                    נווט
                  </a>
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
