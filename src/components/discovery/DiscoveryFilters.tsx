import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DiscoveryFilters } from "@/components/discovery/types";
import type { BookingProvider } from "@/domain/booking-provider";
import { DEFAULT_FILTERS } from "@/components/discovery/types";
import { cn } from "@/lib/utils";

type Props = {
  filters: DiscoveryFilters;
  cities: string[];
  operators: string[];
  providers: BookingProvider[];
  resultCount: number;
  onChange: (next: DiscoveryFilters) => void;
  onReset: () => void;
};

export default function DiscoveryFilters({
  filters,
  cities,
  operators,
  providers,
  resultCount,
  onChange,
  onReset,
}: Props) {
  const hasActiveFilters =
    filters.city !== "all" ||
    filters.operator !== "all" ||
    filters.bookingProviderId !== "all" ||
    filters.maxDistanceKm !== DEFAULT_FILTERS.maxDistanceKm ||
    filters.openNowOnly;

  return (
    <div className="glass-panel rounded-2xl border-border/80 p-3 md:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">סינון חכם</p>
            <p className="text-xs text-muted-foreground">נמצאו {resultCount} מועדונים באזור שלך</p>
          </div>
        </div>
        <Button
          variant={hasActiveFilters ? "outline" : "ghost"}
          size="sm"
          className="h-8 gap-2 rounded-full"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          איפוס
        </Button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(140px,1fr)_minmax(140px,1fr)_minmax(160px,1fr)_minmax(200px,1.1fr)_auto]">
        <label className="space-y-1.5 rounded-xl border border-border/70 bg-background/45 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">עיר</span>
          <select
            value={filters.city}
            onChange={(e) => onChange({ ...filters, city: e.target.value })}
            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary"
          >
            <option value="all">כל הערים</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 rounded-xl border border-border/70 bg-background/45 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">מפעיל</span>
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

        <label className="space-y-1.5 rounded-xl border border-border/70 bg-background/45 p-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">ספק הזמנות</span>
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

        <label className="space-y-2 rounded-xl border border-border/70 bg-background/45 p-2.5">
          <span className="flex items-center justify-between gap-3 text-[11px] font-medium text-muted-foreground">
            <span>מרחק מקסימלי</span>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">{filters.maxDistanceKm} ק״מ</span>
          </span>
          <Input
            type="range"
            min={5}
            max={150}
            step={5}
            value={filters.maxDistanceKm}
            onChange={(e) => onChange({ ...filters, maxDistanceKm: Number(e.target.value) })}
            className="h-8 accent-primary"
          />
        </label>

        <label className="flex min-h-[72px] items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/45 p-2.5 xl:min-w-44">
          <span className="text-xs font-medium text-muted-foreground">פתוח עכשיו בלבד</span>
          <button
            type="button"
            onClick={() => onChange({ ...filters, openNowOnly: !filters.openNowOnly })}
            className={cn(
              "h-7 w-12 rounded-full border p-0.5 transition",
              filters.openNowOnly ? "border-primary bg-primary/25" : "border-border bg-muted/40",
            )}
            aria-label="סינון פתוח עכשיו"
            aria-pressed={filters.openNowOnly}
          >
            <span
              className={cn(
                "block h-5 w-5 rounded-full bg-foreground shadow-sm transition",
                filters.openNowOnly ? "-translate-x-[22px] bg-primary" : "translate-x-0",
              )}
            />
          </button>
        </label>
      </div>
    </div>
  );
}

