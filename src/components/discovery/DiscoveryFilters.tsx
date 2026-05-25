import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  LocateFixed,
  RotateCcw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DiscoveryFilters } from "@/components/discovery/types";
import type { BookingProvider } from "@/domain/booking-provider";
import { DEFAULT_FILTERS } from "@/components/discovery/types";
import { cn } from "@/lib/utils";

// Popular cities to show as quick chips in the city panel.
// Only shown when the city exists in the actual data.
const POPULAR_CITIES = [
  "תל אביב",
  "רמת גן",
  "פתח תקווה",
  "הרצליה",
  "ראשון לציון",
  "ירושלים",
  "באר שבע",
  "חיפה",
  "נתניה",
  "אשדוד",
  "חולון",
  "בת ים",
];

// Distance options shown as first-class chips.
const DISTANCE_OPTIONS = [5, 10, 20, 40] as const;

type Props = {
  filters: DiscoveryFilters;
  cities: string[];
  operators: string[];
  providers: BookingProvider[];
  resultCount: number;
  onChange: (next: DiscoveryFilters) => void;
  onReset: () => void;
  // Geo integration — passed from HomePage so "קרוב אליי" chip can trigger location
  onRequestLocation?: () => void;
  usingUserCoords?: boolean;
  geoIsLoading?: boolean;
};

/** Shared chip style — active vs neutral. */
function chipCn(active: boolean, extra?: string) {
  return cn(
    "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border/70 bg-background/40 text-muted-foreground hover:border-primary/40 hover:text-foreground",
    extra,
  );
}

export default function DiscoveryFilters({
  filters,
  cities,
  operators,
  providers,
  resultCount,
  onChange,
  onReset,
  onRequestLocation,
  usingUserCoords = false,
  geoIsLoading = false,
}: Props) {
  // City panel is expanded when the user taps "לפי עיר" or a city is already set.
  const [cityPanelOpen, setCityPanelOpen] = useState(filters.city !== "all");
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const hasActiveFilters =
    filters.city !== "all" ||
    filters.operator !== "all" ||
    filters.bookingProviderId !== "all" ||
    filters.maxDistanceKm !== DEFAULT_FILTERS.maxDistanceKm ||
    filters.openNowOnly ||
    filters.bookableOnly;

  const hasAdvancedActive =
    filters.operator !== "all" || filters.bookingProviderId !== "all";

  // Popular cities filtered to only those present in the data
  const popularCitiesInData = POPULAR_CITIES.filter((c) => cities.includes(c));

  function handleCityChipClick() {
    if (filters.city !== "all") {
      // Clear selected city and close panel
      onChange({ ...filters, city: "all" });
      setCityPanelOpen(false);
    } else {
      setCityPanelOpen((v) => !v);
    }
  }

  function selectCity(city: string) {
    onChange({ ...filters, city });
    setCityPanelOpen(false);
  }

  function handleReset() {
    onReset();
    setCityPanelOpen(false);
    setAdvancedOpen(false);
  }

  return (
    <div className="glass-panel space-y-3 rounded-2xl border-border/80 p-3 md:p-4">

      {/* ── Intent chips row ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">

        {/* Location chip */}
        <button
          type="button"
          onClick={onRequestLocation}
          disabled={geoIsLoading || !onRequestLocation}
          className={chipCn(usingUserCoords, "disabled:cursor-default")}
        >
          {geoIsLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5" />
          )}
          {geoIsLoading ? "מאתרים..." : usingUserCoords ? "קרוב אליך" : "קרוב אליי"}
        </button>

        {/* Open now chip */}
        <button
          type="button"
          onClick={() => onChange({ ...filters, openNowOnly: !filters.openNowOnly })}
          className={chipCn(filters.openNowOnly)}
        >
          פתוח עכשיו
        </button>

        {/* Bookable chip */}
        <button
          type="button"
          onClick={() => onChange({ ...filters, bookableOnly: !filters.bookableOnly })}
          className={chipCn(filters.bookableOnly)}
        >
          אפשר להזמין
        </button>

        {/* Distance chips — one always shows as active (the current maxDistanceKm) */}
        {DISTANCE_OPTIONS.map((km) => {
          const isActive = filters.maxDistanceKm === km;
          return (
            <button
              key={km}
              type="button"
              onClick={() =>
                onChange({
                  ...filters,
                  // Clicking the already-active chip resets to default
                  maxDistanceKm:
                    isActive && km !== DEFAULT_FILTERS.maxDistanceKm
                      ? DEFAULT_FILTERS.maxDistanceKm
                      : km,
                })
              }
              className={chipCn(isActive)}
            >
              עד {km} ק״מ
            </button>
          );
        })}

        {/* City chip — shows city name when active */}
        <button
          type="button"
          onClick={handleCityChipClick}
          className={chipCn(filters.city !== "all" || cityPanelOpen)}
        >
          {filters.city !== "all" ? filters.city : "לפי עיר"}
          {filters.city !== "all" && (
            <X className="h-3 w-3 opacity-70" />
          )}
        </button>

        {/* Result count + reset — pushed to end */}
        <div className="ms-auto flex shrink-0 items-center gap-2">
          <span className="text-xs text-muted-foreground/70">
            {resultCount} מועדונים
          </span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-full text-xs"
              onClick={handleReset}
            >
              <RotateCcw className="h-3 w-3" />
              נקה
            </Button>
          )}
        </div>
      </div>

      {/* ── City panel ───────────────────────────────────────────── */}
      {cityPanelOpen && (
        <div className="space-y-3 rounded-xl border border-border/50 bg-background/30 p-3">
          <p className="text-xs font-medium text-muted-foreground">
            {filters.city !== "all"
              ? <>מציגים מגרשים באזור <span className="text-foreground/80">{filters.city}</span></>
              : "בחר עיר לחיפוש"}
          </p>

          {/* Popular city chips */}
          {popularCitiesInData.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {popularCitiesInData.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => selectCity(city)}
                  className={chipCn(filters.city === city, "text-xs px-2.5 py-1")}
                >
                  {city}
                </button>
              ))}
            </div>
          )}

          {/* Full city dropdown for cities not in the popular list */}
          <div className="flex items-center gap-2">
            <select
              value={filters.city}
              onChange={(e) => {
                if (e.target.value !== "all") selectCity(e.target.value);
                else onChange({ ...filters, city: "all" });
              }}
              className="h-9 w-full max-w-xs rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary"
            >
              <option value="all">כל הערים</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {filters.city !== "all" && (
              <button
                type="button"
                onClick={() => {
                  onChange({ ...filters, city: "all" });
                  setCityPanelOpen(false);
                }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
                נקה עיר
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Advanced filters toggle ──────────────────────────────── */}
      <div>
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
        >
          {advancedOpen ? (
            <ChevronUp className="h-3 w-3" />
          ) : (
            <ChevronDown className="h-3 w-3" />
          )}
          עוד סינונים
          {hasAdvancedActive && (
            <span className="ms-1 rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] text-primary">
              פעיל
            </span>
          )}
        </button>

        {advancedOpen && (
          <div className="mt-2 grid gap-3 rounded-xl border border-border/50 bg-background/30 p-3 sm:grid-cols-3">
            {/* Operator */}
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                מפעיל
              </span>
              <select
                value={filters.operator}
                onChange={(e) => onChange({ ...filters, operator: e.target.value })}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary"
              >
                <option value="all">כל המפעילים</option>
                {operators.map((operator) => (
                  <option key={operator} value={operator}>
                    {operator}
                  </option>
                ))}
              </select>
            </label>

            {/* Provider */}
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground">
                ספק הזמנות
              </span>
              <select
                value={filters.bookingProviderId}
                onChange={(e) =>
                  onChange({ ...filters, bookingProviderId: e.target.value })
                }
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary"
              >
                <option value="all">כל הספקים</option>
                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </select>
            </label>

            {/* Fine-grained distance slider */}
            <label className="space-y-1">
              <span className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                <span>מרחק מקסימלי</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                  {filters.maxDistanceKm} ק״מ
                </span>
              </span>
              <input
                type="range"
                min={5}
                max={150}
                step={5}
                value={filters.maxDistanceKm}
                onChange={(e) =>
                  onChange({ ...filters, maxDistanceKm: Number(e.target.value) })
                }
                className="h-8 w-full accent-primary"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
