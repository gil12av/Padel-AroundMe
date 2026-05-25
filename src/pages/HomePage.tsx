import { useMemo, useState } from "react";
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
    error,
    refetch,
  } = useDiscoveryClubs({ filters, origin: referenceCoords });
  const errorMessage = error instanceof Error ? error.message : undefined;
  const resultCount = processedClubs.length;

  const geoIsLoading = geo.status === "requesting";

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.14),transparent_30rem)] p-3 md:p-5">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-4">

        {/* ── Hero ────────────────────────────────────────────────── */}
        <header className="overflow-hidden rounded-3xl border border-border/60 bg-card/80 px-6 py-10 text-center shadow-xl md:px-10 md:py-14">
          <h1 className="font-rubik text-4xl font-bold tracking-tight md:text-5xl">
            איפה משחקים פאדל היום?
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
            נמצא לך מועדונים קרובים, פתוחים, ואיך הכי נוח להזמין.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3">
            <Button
              size="lg"
              className="h-14 rounded-full px-10 text-base font-semibold shadow-lg shadow-primary/20 transition-transform active:scale-[0.97]"
              onClick={geo.request}
              disabled={geoIsLoading || geo.status === "unsupported"}
            >
              {geoIsLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  מחפשים מגרשים קרובים אליך...
                </>
              ) : usingUserCoords ? (
                <>
                  <LocateFixed className="h-5 w-5" />
                  רענן מיקום
                </>
              ) : (
                <>
                  <LocateFixed className="h-5 w-5" />
                  מצא את המיקום שלי
                </>
              )}
            </Button>

            <GeoFeedback geo={geo} usingUserCoords={usingUserCoords} />

            <p className="text-xs text-muted-foreground/70">
              {resultCount} מועדונים נמצאו
              {!usingUserCoords && " · תוצאות כרגע לפי אזור תל אביב"}
            </p>
          </div>
        </header>

        {/* ── Error banner ────────────────────────────────────────── */}
        {isError && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 px-4 py-3 text-sm text-destructive">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              טעינת המועדונים נכשלה.
              {errorMessage && (
                <code dir="ltr" className="text-xs">
                  {errorMessage}
                </code>
              )}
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
        <div className="glass-panel flex rounded-2xl p-1 lg:hidden">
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
        <section className="grid gap-4 lg:h-[calc(100vh-21rem)] lg:min-h-[560px] lg:grid-cols-[minmax(340px,0.45fr)_minmax(0,0.55fr)]">
          <aside
            className={cn(
              "min-h-0 lg:block lg:overflow-hidden",
              mobileView === "list" ? "block" : "hidden",
            )}
          >
            <div className="mb-3 flex items-end justify-between gap-3 px-1">
              <h2 className="font-rubik text-xl font-semibold">
                מועדוני פאדל באזורך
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
              onSelectClub={setSelectedClubId}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

// ── Geo feedback ──────────────────────────────────────────────────────────────
// Replaces the old LocationContextNote. Simpler, inline, friendly Hebrew.

function GeoFeedback({
  geo,
  usingUserCoords,
}: {
  geo: ReturnType<typeof useUserLocation>;
  usingUserCoords: boolean;
}) {
  if (usingUserCoords) {
    return (
      <p className="text-xs text-primary/80">
        המיקום שלך זוהה — מציגים מועדונים קרובים
      </p>
    );
  }

  if (geo.status === "denied") {
    return (
      <p className="text-xs text-muted-foreground">
        לא הצלחנו לקבל מיקום.{" "}
        <button
          type="button"
          className="text-primary underline underline-offset-2"
          onClick={geo.request}
        >
          נסה שוב
        </button>{" "}
        או חפש לפי עיר בסינון למטה.
      </p>
    );
  }

  if (geo.status === "error") {
    return (
      <p className="text-xs text-muted-foreground">
        {geo.errorMessage ?? "אירעה שגיאה."}{" "}
        <button
          type="button"
          className="text-primary underline underline-offset-2"
          onClick={geo.request}
        >
          נסה שוב
        </button>
      </p>
    );
  }

  if (geo.status === "unsupported") {
    return (
      <p className="text-xs text-muted-foreground">
        הדפדפן שלך לא תומך בשירותי מיקום. אפשר לחפש לפי עיר.
      </p>
    );
  }

  return null;
}
