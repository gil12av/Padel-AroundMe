import { useEffect, useMemo } from "react";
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

// Marker icons are imported from the leaflet package itself (Vite resolves
// each PNG to a final asset URL) instead of being fetched from unpkg.com.
// This removes a runtime CDN dependency and keeps the markers visible
// under strict CSP.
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

// Pans the underlying Leaflet map whenever the reference coordinate
// changes. `MapContainer` only consumes its `center` prop on mount, so
// without this the "use my location" button would update state but the
// map view would stay anchored to wherever it was first rendered.
function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom(), { duration: 0.6 });
  }, [center, map]);
  return null;
}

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
    if (!selected || !hasValidCoordinates(selected)) return;

    map.flyTo([selected.club.lat, selected.club.lng], Math.max(map.getZoom(), 12), {
      duration: 0.55,
    });
  }, [clubs, map, selectedClubId]);

  return null;
}

function hasValidCoordinates({ club }: ClubWithMeta): boolean {
  return Number.isFinite(club.lat) && Number.isFinite(club.lng);
}

function getDirectionsUrl({ club }: ClubWithMeta): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${club.lat},${club.lng}`)}`;
}

export default function DiscoveryMap({
  clubs,
  selectedClubId,
  referenceCoords,
  onSelectClub,
}: MapAdapterProps) {
  // Guard against NaN coords from geolocation edge-cases.
  // Falls back to central Tel Aviv so the map always renders.
  const TEL_AVIV: [number, number] = [32.0853, 34.7818];
  const center = useMemo<[number, number]>(() => {
    const { lat, lng } = referenceCoords;
    return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : TEL_AVIV;
  }, [referenceCoords]);
  const mappableClubs = useMemo(() => clubs.filter(hasValidCoordinates), [clubs]);

  return (
    <div className="glass-panel map-shell relative h-full overflow-hidden rounded-2xl">
      <div className="absolute right-3 top-3 z-[450] rounded-full border border-border/80 bg-background/85 px-3 py-1.5 text-xs text-muted-foreground shadow-lg backdrop-blur">
        {mappableClubs.length} מועדונים על המפה
      </div>
      <MapContainer center={center} zoom={8} scrollWheelZoom className="map-canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={center} />
        <SelectedClubController clubs={mappableClubs} selectedClubId={selectedClubId} />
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
                  <Link to={`/clubs/${item.club.id}`} className="inline-flex items-center gap-1 text-primary hover:underline">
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
