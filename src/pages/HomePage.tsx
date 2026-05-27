import { useState } from "react";
import {
  AlertTriangle,
  List,
  Loader2,
  LocateFixed,
  MapPinned,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDiscoveryClubs } from "@/hooks/use-discovery-clubs";
import { useUserLocation } from "@/hooks/use-user-location";
import type { Coordinates } from "@/lib/geo";
import DiscoveryFilters from "@/components/discovery/DiscoveryFilters";
import DiscoveryMap from "@/components/discovery/DiscoveryMap";
import ClubList from "@/components/discovery/ClubList";
import NearestBestStrip from "@/components/discovery/NearestBestStrip";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  DEFAULT_FILTERS,
  DEFAULT_REFERENCE_COORDS,
} from "@/components/discovery/types";
import { cn } from "@/lib/utils";

type MobileView = "list" | "map";

export default function HomePage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedClubId, setSelectedClubId] = useState<string | undefined>();
  const [mobileView, setMobileView] = useState<MobileView>("list");

  const geo = useUserLocation();
  const usingUserCoords = geo.status === "granted" && geo.coords !== null;
  const referenceCoords: Coordinates = usingUserCoords
    ? (geo.coords as Coordinates)
    : DEFAULT_REFERENCE_COORDS;

  const {
    items: processedClubs,
    cities,
    operators,
    providers,
    isLoading,
    isError,
    refetch,
  } = useDiscoveryClubs({ filters, origin: referenceCoords });
  const resultCount = processedClubs.length;

  const geoIsLoading = geo.status === "requesting";

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.14),transparent_30rem)] p-3 md:p-5">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-4">

        {/* ── Hidden h1 for accessibility / SEO ───────────────────── */}
        <h1 className="sr-only">פאדל Around Me — מצא מגרשי פאדל קרובים אליך</h1>

        {/* ── Location context strip ───────────────────────────────── */}
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-4 py-3">
          {/* Location pill — takes available space, truncates on tiny screens */}
          <LocationStatusPill
            geo={geo}
            usingUserCoords={usingUserCoords}
            geoIsLoading={geoIsLoading}
          />

          {/* Right-side controls: result count + theme toggle */}
          <div className="ms-auto flex shrink-0 items-center gap-2.5">
            <span className="text-xs text-muted-foreground">
              {isLoading ? "טוען..." : `${resultCount} מועדונים`}
            </span>
            <ThemeToggle />
          </div>
        </div>

        {/* ── Error banner ────────────────────────────────────────── */}
        {isError && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 px-4 py-3 text-sm text-destructive">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              אירעה שגיאה בטעינת המועדונים. אנא נסו שוב.
            </span>
            <Button variant="outline" size="sm" onClick={refetch}>
              נסיון נוסף
            </Button>
          </div>
        )}

        {/* ── Filters ─────────────────────────────────────────────── */}
        <DiscoveryFilters
          filters={filters}
          onChange={setFilters}
          cities={cities}
          operators={operators}
          providers={providers}
          resultCount={resultCount}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          onRequestLocation={geo.request}
          usingUserCoords={usingUserCoords}
          geoIsLoading={geoIsLoading}
        />

        {/* ── Nearest / Best strip ────────────────────────────────── */}
        {usingUserCoords && processedClubs.length > 0 && (
          <NearestBestStrip clubs={processedClubs} />
        )}

        {/* ── Mobile view toggle ──────────────────────────────────── */}
        <div className="glass-panel sticky top-3 z-20 flex rounded-2xl p-1 md:top-5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={cn(
              "flex-1 rounded-xl px-3 py-2 text-sm font-medium transition",
              mobileView === "list"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            <List className="ms-1 inline h-4 w-4" />
            רשימה
          </button>
          <button
            type="button"
            onClick={() => setMobileView("map")}
            className={cn(
              "flex-1 rounded-xl px-3 py-2 text-sm font-medium transition",
              mobileView === "map"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            <MapPinned className="ms-1 inline h-4 w-4" />
            מפה
          </button>
        </div>

        {/* ── List + Map ──────────────────────────────────────────── */}
        <section className="grid gap-4 lg:h-[calc(100vh-12rem)] lg:min-h-[560px] lg:grid-cols-[minmax(340px,0.45fr)_minmax(0,0.55fr)]">
          <aside
            className={cn(
              "min-h-0 lg:block lg:overflow-hidden",
              mobileView === "list" ? "block" : "hidden",
            )}
          >
            <div className="mb-3 flex items-end justify-between gap-3 px-1">
              <h2 className="font-rubik text-xl font-semibold">
                {usingUserCoords ? "קרוב אליך" : "מועדוני פאדל"}
              </h2>
              <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                {resultCount} תוצאות
              </span>
            </div>
            <div className="lg:h-[calc(100%-3.25rem)] lg:overflow-y-auto lg:pe-1">
              <ClubList
                clubs={processedClubs}
                loading={isLoading}
                selectedClubId={selectedClubId}
                onSelect={setSelectedClubId}
                onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                onUseLocation={geo.request}
                activeFilters={filters}
                usingUserCoords={usingUserCoords}
              />
            </div>
          </aside>

          <div
            className={cn(
              "min-h-[380px] lg:block",
              mobileView === "map" ? "block" : "hidden",
            )}
          >
            <DiscoveryMap
              clubs={processedClubs}
              selectedClubId={selectedClubId}
              referenceCoords={referenceCoords}
              activeCity={filters.city}
              usingGeo={usingUserCoords}
              onSelectClub={setSelectedClubId}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

// ── Location status pill ───────────────────────────────────────────────────────
// Larger, single-line button showing the active geo context.
// The strip uses flex with ms-auto on the right group, so this pill naturally
// gets as much space as available — on very small screens the text truncates
// rather than wrapping to a second line.

function LocationStatusPill({
  geo,
  usingUserCoords,
  geoIsLoading,
}: {
  geo: ReturnType<typeof useUserLocation>;
  usingUserCoords: boolean;
  geoIsLoading: boolean;
}) {
  const isClickable = !geoIsLoading && geo.status !== "unsupported";

  let label: string;
  let isActive = false;

  if (geoIsLoading) {
    label = "מאתרים מיקום...";
  } else if (usingUserCoords) {
    label = "מיקום שלך פעיל";
    isActive = true;
  } else if (geo.status === "denied") {
    label = "מיקום חסום · לחץ לנסות שוב";
  } else if (geo.status === "error") {
    label = "שגיאת מיקום · לחץ לנסות שוב";
  } else if (geo.status === "unsupported") {
    label = "מיקום לא נתמך בדפדפן";
  } else {
    label = "הפעל מיקום · מציג כעת לפי תל אביב";
  }

  return (
    <button
      type="button"
      onClick={isClickable ? geo.request : undefined}
      disabled={!isClickable}
      className={cn(
        // Larger pill — comfortable touch target, stays on one line
        "flex min-w-0 items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium",
        "whitespace-nowrap transition-colors",
        isActive
          ? "bg-primary/10 text-primary hover:bg-primary/15"
          : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
        !isClickable && "cursor-default opacity-60",
      )}
    >
      {geoIsLoading ? (
        <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
      ) : (
        <LocateFixed className="h-5 w-5 shrink-0" />
      )}
      <span>{label}</span>
    </button>
  );
}
