import { useState } from "react";
import { AlertTriangle, Info, List, LocateFixed, MapPinned, Navigation, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDiscoveryClubs } from "@/hooks/use-discovery-clubs";
import type { Coordinates } from "@/lib/geo";
import DiscoveryFilters from "@/components/discovery/DiscoveryFilters";
import DiscoveryMap from "@/components/discovery/DiscoveryMap";
import ClubList from "@/components/discovery/ClubList";
import {
  DEFAULT_FILTERS,
  DEFAULT_REFERENCE_COORDS,
} from "@/components/discovery/types";
import { cn } from "@/lib/utils";

type GeoStatus = "default" | "granted";
type MobileView = "list" | "map";

export default function HomePage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [referenceCoords, setReferenceCoords] = useState<Coordinates>(
    DEFAULT_REFERENCE_COORDS,
  );
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("default");
  const [selectedClubId, setSelectedClubId] = useState<string | undefined>();
  const [mobileView, setMobileView] = useState<MobileView>("list");

  const {
    items: processedClubs,
    cities,
    operators,
    isLoading,
    isError,
    error,
    refetch,
  } = useDiscoveryClubs({ filters, origin: referenceCoords });
  const errorMessage = error instanceof Error ? error.message : undefined;
  const resultCount = processedClubs.length;

  const onUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setReferenceCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGeoStatus("granted");
      },
      () => undefined,
      { enableHighAccuracy: true, timeout: 7000 },
    );
  };

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.14),transparent_30rem)] p-3 md:p-5">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-4">
        <header className="overflow-hidden rounded-3xl border border-border/80 bg-card/80 p-4 shadow-2xl shadow-black/20 md:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                חווית גילוי חכמה למגרשי פאדל
              </div>
              <div>
                <h1 className="font-rubik text-3xl font-bold tracking-tight md:text-5xl">
                  גילוי מגרשי פאדל בישראל
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                  מצאו מועדונים קרובים, בדקו מי פתוח עכשיו, השוו מרחקים וקפצו לפרטים, ניווט או הזמנה.
                </p>
              </div>
              {geoStatus === "default" && (
                <div className="flex items-start gap-2 rounded-2xl border border-border/70 bg-background/45 px-3 py-2 text-xs text-muted-foreground">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>
                    כרגע מוצגות תוצאות סביב תל אביב כברירת מחדל. שימוש במיקום שלך יציג מועדונים רלוונטיים יותר.
                  </span>
                </div>
              )}
            </div>

            <div className="glass-panel flex min-w-full flex-col gap-3 rounded-2xl p-3 sm:min-w-80">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Navigation className="h-4 w-4 text-primary" />
                {geoStatus === "granted" ? "המיקום שלך פעיל" : "התחילו מהמיקום הנוכחי"}
              </div>
              <Button size="lg" className="h-12 rounded-2xl text-base font-semibold" onClick={onUseMyLocation}>
                <LocateFixed className="h-5 w-5" />
                שימוש במיקום שלי
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                נמצאו {resultCount} מועדונים לפי הסינון הנוכחי
              </p>
            </div>
          </div>
        </header>

        {isError && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 px-4 py-3 text-sm text-destructive">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              טעינת המועדונים נכשלה.
              {errorMessage && <code dir="ltr" className="text-xs">{errorMessage}</code>}
            </span>
            <Button variant="outline" size="sm" onClick={refetch}>
              נסיון נוסף
            </Button>
          </div>
        )}

        <DiscoveryFilters
          filters={filters}
          onChange={setFilters}
          cities={cities}
          operators={operators}
          resultCount={resultCount}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        <div className="glass-panel flex rounded-2xl p-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={cn(
              "flex-1 rounded-xl px-3 py-2 text-sm font-medium transition",
              mobileView === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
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
              mobileView === "map" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            <MapPinned className="ms-1 inline h-4 w-4" />
            מפה
          </button>
        </div>

        <section className="grid gap-4 lg:h-[calc(100vh-21rem)] lg:min-h-[560px] lg:grid-cols-[minmax(340px,0.45fr)_minmax(0,0.55fr)]">
          <aside
            className={cn(
              "min-h-0 lg:block lg:overflow-hidden",
              mobileView === "list" ? "block" : "hidden",
            )}
          >
            <div className="mb-3 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="text-xs font-medium text-primary">מועדונים קרובים</p>
                <h2 className="font-rubik text-xl font-semibold">בחרו מועדון להמשך</h2>
              </div>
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
                onUseLocation={onUseMyLocation}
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
