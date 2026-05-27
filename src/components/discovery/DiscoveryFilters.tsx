import { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  LocateFixed,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DiscoveryFilters } from "@/components/discovery/types";
import type { BookingProvider } from "@/domain/booking-provider";
import { DEFAULT_FILTERS } from "@/components/discovery/types";
import { cn } from "@/lib/utils";
import {
  getRegion,
  REGION_LABEL,
  REGION_ORDER,
  type IsraelRegion,
} from "@/lib/region";

type Props = {
  filters: DiscoveryFilters;
  cities: string[];
  operators: string[];
  providers: BookingProvider[];
  resultCount: number;
  onChange: (next: DiscoveryFilters) => void;
  onReset: () => void;
  onRequestLocation?: () => void;
  usingUserCoords?: boolean;
  geoIsLoading?: boolean;
};

/** Shared chip style — optimised for the light theme. */
function chipCn(active: boolean, extra?: string) {
  return cn(
    "inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground shadow-sm"
      : "border-border bg-muted/60 text-muted-foreground hover:border-primary/50 hover:bg-muted hover:text-foreground",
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
  const [cityPanelOpen, setCityPanelOpen] = useState(filters.city !== "all");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Group available cities by region, filtered by the search term
  const citiesByRegion = useMemo(() => {
    const q = citySearch.trim();
    const filtered = q
      ? cities.filter((c) => c.includes(q))
      : cities;
    const map = new Map<IsraelRegion, string[]>(
      REGION_ORDER.map((r) => [r, []]),
    );
    for (const city of filtered) {
      map.get(getRegion(city))?.push(city);
    }
    return map;
  }, [cities, citySearch]);

  const hasActiveFilters =
    filters.city !== "all" ||
    filters.operator !== "all" ||
    filters.bookingProviderId !== "all" ||
    filters.maxDistanceKm !== DEFAULT_FILTERS.maxDistanceKm ||
    filters.openNowOnly ||
    filters.bookableOnly;

  const hasAdvancedActive =
    filters.operator !== "all" || filters.bookingProviderId !== "all";

  const distanceIsNonDefault = filters.maxDistanceKm !== DEFAULT_FILTERS.maxDistanceKm;

  function handleCityChipClick() {
    if (filters.city !== "all") {
      onChange({ ...filters, city: "all" });
      setCityPanelOpen(false);
      setCitySearch("");
    } else {
      const opening = !cityPanelOpen;
      setCityPanelOpen(opening);
      if (opening) {
        // focus the search box on next tick once the panel mounts
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else {
        setCitySearch("");
      }
    }
  }

  function selectCity(city: string) {
    onChange({ ...filters, city });
    setCityPanelOpen(false);
    setCitySearch("");
  }

  function handleReset() {
    onReset();
    setCityPanelOpen(false);
    setAdvancedOpen(false);
    setCitySearch("");
  }

  return (
    <div className="glass-panel space-y-3 rounded-2xl p-3 md:p-4">

      {/* ── Intent chips row ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">

        {/* Location */}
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

        {/* Open now */}
        <button
          type="button"
          onClick={() => onChange({ ...filters, openNowOnly: !filters.openNowOnly })}
          className={chipCn(filters.openNowOnly)}
        >
          פתוח עכשיו
        </button>

        {/* Bookable */}
        <button
          type="button"
          onClick={() => onChange({ ...filters, bookableOnly: !filters.bookableOnly })}
          className={chipCn(filters.bookableOnly)}
        >
          אפשר להזמין
        </button>

        {/* City chip */}
        <button
          type="button"
          onClick={handleCityChipClick}
          className={chipCn(filters.city !== "all" || cityPanelOpen)}
        >
          {filters.city !== "all" ? filters.city : "לפי עיר"}
          {filters.city !== "all" && <X className="h-3 w-3 opacity-70" />}
        </button>

        {/* Result count + reset */}
        <div className="ms-auto flex shrink-0 items-center gap-2">
          <span className="text-xs text-muted-foreground">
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

      {/* ── Distance slider — 5 to 100 km ───────────────────────── */}
      {/* Replaces the old preset chips. Inline, always visible, non-default turns green. */}
      <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 px-3 py-2">
        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          מרחק מקסימלי
        </span>
        <input
          type="range"
          min={5}
          max={100}
          step={5}
          dir="ltr"
          value={filters.maxDistanceKm}
          onChange={(e) =>
            onChange({ ...filters, maxDistanceKm: Number(e.target.value) })
          }
          className="h-1.5 flex-1 cursor-pointer accent-primary"
          aria-label="מרחק מקסימלי בקילומטרים"
        />
        <span
          className={cn(
            "w-16 shrink-0 rounded-full px-2.5 py-0.5 text-center text-xs font-semibold transition-colors",
            distanceIsNonDefault
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground",
          )}
        >
          עד {filters.maxDistanceKm} ק״מ
        </span>
      </div>

      {/* ── City panel — grouped by region + live search ─────────── */}
      {cityPanelOpen && (
        <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-3">

          {/* Search input */}
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="search"
              value={citySearch}
              onChange={(e) => setCitySearch(e.target.value)}
              placeholder="חפש עיר..."
              dir="rtl"
              className="h-9 w-full rounded-lg border border-input bg-background ps-9 pe-3 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary"
            />
            {citySearch && (
              <button
                type="button"
                onClick={() => { setCitySearch(""); searchInputRef.current?.focus(); }}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="נקה חיפוש"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Active city label */}
          {filters.city !== "all" && !citySearch && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                מציגים מגרשים ב־<span className="font-medium text-foreground">{filters.city}</span>
              </p>
              <button
                type="button"
                onClick={() => { onChange({ ...filters, city: "all" }); setCityPanelOpen(false); }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
                נקה
              </button>
            </div>
          )}

          {/* Grouped cities */}
          {cities.length === 0 ? (
            <p className="text-xs text-muted-foreground/60">טוען ערים...</p>
          ) : (
            <div className="space-y-3">
              {REGION_ORDER.map((region) => {
                const regionCities = citiesByRegion.get(region) ?? [];
                if (regionCities.length === 0) return null;
                return (
                  <div key={region}>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      {REGION_LABEL[region]}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {regionCities.map((city) => (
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
                  </div>
                );
              })}

              {/* No match */}
              {citySearch && REGION_ORDER.every((r) => (citiesByRegion.get(r)?.length ?? 0) === 0) && (
                <p className="text-xs text-muted-foreground/60">לא נמצאו ערים עבור "{citySearch}"</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Advanced (operator / provider) ──────────────────────── */}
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
          מפעיל / ספק
          {hasAdvancedActive && (
            <span className="ms-1 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary">
              פעיל
            </span>
          )}
        </button>

        {advancedOpen && (
          <div className="mt-2 grid gap-3 rounded-xl border border-border/60 bg-muted/20 p-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground">מפעיל</span>
              <select
                value={filters.operator}
                onChange={(e) => onChange({ ...filters, operator: e.target.value })}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary"
              >
                <option value="all">כל המפעילים</option>
                {operators.map((op) => (
                  <option key={op} value={op}>{op}</option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-[11px] font-medium text-muted-foreground">ספק הזמנות</span>
              <select
                value={filters.bookingProviderId}
                onChange={(e) => onChange({ ...filters, bookingProviderId: e.target.value })}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary"
              >
                <option value="all">כל הספקים</option>
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
