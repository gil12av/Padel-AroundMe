import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Info,
  List,
  Loader2,
  LocateFixed,
  MapPinned,
  Navigation,
  RefreshCcw,
  ShieldAlert,
  Sparkles,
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
  const geoIsRetryable =
    geo.status === "denied" || geo.status === "error" || geo.status === "idle";

  const locationButtonLabel = useMemo(() => {
    if (geoIsLoading) return "מאתרים את המיקום שלך...";
    if (usingUserCoords) return "רענן מיקום";
    if (geo.status === "denied") return "נסה שוב לאתר אותי";
    if (geo.status === "error") return "נסה שוב";
    return "מצא מועדונים קרובים אליי";
  }, [geo.status, geoIsLoading, usingUserCoords]);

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
                  מצאו מועדונים קרובים, ראו דרך איזו אפליקציה או ספק אפשר להזמין מגרש, ועברו לפרטים או לניווט בלחיצה אחת.
                </p>
              </div>
              <LocationContextNote
                status={geo.status}
                errorMessage={geo.errorMessage}
              />
            </div>

            <div className="glass-panel flex min-w-full flex-col gap-3 rounded-2xl p-3 sm:min-w-80">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Navigation className="h-4 w-4 text-primary" />
                {usingUserCoords
                  ? "מבוסס על המיקום הנוכחי שלך"
                  : "אתרו אותי לתוצאות מדויקות יותר"}
              </div>
              <Button
                size="lg"
                className="h-12 rounded-2xl text-base font-semibold"
                onClick={geo.request}
                disabled={geoIsLoading || geo.status === "unsupported"}
              >
                {geoIsLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <LocateFixed className="h-5 w-5" />
                )}
                {locationButtonLabel}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                נמצאו {resultCount} מועדונים לפי הסינון הנוכחי
                {!usingUserCoords && " · ברירת מחדל: סביב תל אביב"}
              </p>
              {geoIsRetryable && geo.status !== "idle" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-full"
                  onClick={geo.request}
                  disabled={geoIsLoading}
                >
                  <RefreshCcw className="h-3.5 w-3.5" />
                  נסה שוב
                </Button>
              )}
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
          providers={providers}
          resultCount={resultCount}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        {usingUserCoords && processedClubs.length > 0 && (
          <NearestBestStrip clubs={processedClubs} />
        )}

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
                onUseLocation={geo.request}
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

function LocationContextNote({
  status,
  errorMessage,
}: {
  status: ReturnType<typeof useUserLocation>["status"];
  errorMessage: string | null;
}) {
  if (status === "granted") {
    return (
      <div className="flex items-start gap-2 rounded-2xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary">
        <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>תוצאות מבוססות על המיקום הנוכחי שלך — המועדונים הקרובים יופיעו ראשונים.</span>
      </div>
    );
  }

  if (status === "denied" || status === "error" || status === "unsupported") {
    return (
      <div className="flex items-start gap-2 rounded-2xl border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-foreground">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
        <span>
          {errorMessage ?? "לא הצלחנו לאתר אותך."}
          {" "}כרגע מוצגות תוצאות סביב תל אביב כברירת מחדל.
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 rounded-2xl border border-border/70 bg-background/45 px-3 py-2 text-xs text-muted-foreground">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
      <span>
        כרגע מוצגות תוצאות סביב תל אביב כברירת מחדל. לחיצה על "מצא מועדונים קרובים אליי" תציג מועדונים רלוונטיים יותר.
      </span>
    </div>
  );
}
