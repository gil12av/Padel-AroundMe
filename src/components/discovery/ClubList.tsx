import { Link } from "react-router-dom";
import { MapPin, Navigation } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ClubWithMeta, DiscoveryFilters } from "@/components/discovery/types";
import type { BookingProvider } from "@/domain/booking-provider";
import { DEFAULT_FILTERS } from "@/components/discovery/types";
import { cn } from "@/lib/utils";
import { getRegion, REGION_LABEL, REGION_ORDER, type IsraelRegion } from "@/lib/region";
import padelIconImage from "@/assets/padel_icon.jpg";
import padelFallbackImage from "@/assets/padel_fallback.jpg";

type Props = {
  clubs: ClubWithMeta[];
  loading?: boolean;
  selectedClubId?: string;
  onSelect: (id: string) => void;
  onResetFilters?: () => void;
  onUseLocation?: () => void;
  /** Active filters — used to show a contextual empty-state message. */
  activeFilters?: DiscoveryFilters;
  usingUserCoords?: boolean;
};

// Primary fallback: nice Unsplash padel court photo.
// Secondary fallback (onError): local bundled image — always available offline.
const PADEL_FALLBACK_URL =
  "https://images.unsplash.com/photo-1622279480071-5d14fd3558db?auto=format&fit=crop&w=1200&q=80";

function getClubImage(club: ClubWithMeta["club"]): string {
  return club.images.find((img) => img.trim().length > 0) ?? PADEL_FALLBACK_URL;
}

function handleImageError(event: React.SyntheticEvent<HTMLImageElement>) {
  // Two-tier fallback: Unsplash URL (already tried) → local bundled file
  if (event.currentTarget.src !== padelFallbackImage) {
    event.currentTarget.src = padelFallbackImage;
  }
}

function getDirectionsUrl(club: ClubWithMeta["club"]): string {
  const hasCoordinates = Number.isFinite(club.lat) && Number.isFinite(club.lng);
  const destination = hasCoordinates
    ? `${club.lat},${club.lng}`
    : `${club.name} ${club.city} ${club.address}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

// Human-readable booking hint — shown only when meaningful (not "unknown").
function getBookingHint(provider: BookingProvider): { text: string; unknown: boolean } {
  if (provider.type === "app")
    return { text: `מזמינים דרך ${provider.name}`, unknown: false };
  if (provider.type === "website")
    return { text: "הזמנה באתר חיצוני", unknown: false };
  if (provider.type === "phone")
    return { text: "אפשר להתקשר למועדון", unknown: false };
  return { text: "לא מצאנו דרך הזמנה ברורה", unknown: true };
}

export default function ClubList({
  clubs,
  loading,
  selectedClubId,
  onSelect,
  onResetFilters,
  onUseLocation,
  activeFilters,
  usingUserCoords = false,
}: Props) {
  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="glass-panel overflow-hidden rounded-2xl">
            <div className="h-36 animate-pulse bg-muted/30" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted/40" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted/30" />
              <div className="h-9 animate-pulse rounded bg-muted/20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ── Empty state ────────────────────────────────────────────────────────────
  if (clubs.length === 0) {
    const hasOpenFilter = activeFilters?.openNowOnly === true;
    const hasDistanceFilter =
      activeFilters != null &&
      activeFilters.maxDistanceKm < DEFAULT_FILTERS.maxDistanceKm;
    const hasCityFilter = activeFilters != null && activeFilters.city !== "all";
    const hasBookableFilter = activeFilters?.bookableOnly === true;

    let emptyTitle = "לא נמצאו מועדונים";
    let emptyBody = "נסו להרחיב את המרחק, לאפס פילטרים או להשתמש במיקום הנוכחי.";
    let suggestAction: string | null = null;

    if (hasOpenFilter) {
      emptyTitle = "אין מועדונים פתוחים כרגע";
      emptyBody = "כל המועדונים שמצאנו סגורים כרגע. נסו להסיר את הסינון כדי לראות את כולם.";
      suggestAction = "הצג גם מועדונים סגורים";
    } else if (hasBookableFilter) {
      emptyTitle = "לא מצאנו מועדונים עם הזמנה מקוונת";
      emptyBody = "לא נמצאו מועדונים עם אפשרות הזמנה ברורה בטווח זה. נסו להרחיב את החיפוש.";
      suggestAction = "הצג הכל";
    } else if (hasDistanceFilter) {
      emptyTitle = `אין מועדונים בטווח של ${activeFilters!.maxDistanceKm} ק״מ`;
      emptyBody = "לא נמצאו מועדונים קרובים כל כך. נסו להרחיב את טווח החיפוש.";
      suggestAction = "הרחב מרחק";
    } else if (hasCityFilter) {
      emptyTitle = `לא נמצאו מועדונים ב${activeFilters!.city}`;
      emptyBody = "נסו לחפש בעיר אחרת או לאפס את הסינון.";
      suggestAction = "חפש בכל הערים";
    } else if (!usingUserCoords) {
      emptyBody = "נסו לאפס את הפילטרים, להשתמש במיקום הנוכחי, או לחפש לפי עיר.";
    }

    return (
      <div className="glass-panel rounded-2xl border border-dashed border-primary/25 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
          <img
            src={padelIconImage}
            alt=""
            className="h-8 w-8 rounded-full bg-white object-contain"
          />
        </div>
        <h3 className="font-rubik text-lg font-semibold">{emptyTitle}</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{emptyBody}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {onResetFilters && (
            <Button size="sm" onClick={onResetFilters}>
              {suggestAction ?? "נקה סינונים"}
            </Button>
          )}
          {onUseLocation && !usingUserCoords && (
            <Button variant="outline" size="sm" onClick={onUseLocation}>
              שמוש במיקום שלי
            </Button>
          )}
        </div>
      </div>
    );
  }

  // ── Club cards ─────────────────────────────────────────────────────────────
  // When using geo coords: show distance-sorted flat list (region badges only).
  // When no geo:           group by region with section headers for easy browsing.
  if (usingUserCoords) {
    return (
      <div className="space-y-3">
        {clubs.map((item) => (
          <ClubCard
            key={item.club.id}
            item={item}
            isSelected={selectedClubId === item.club.id}
            onSelect={onSelect}
            showRegionBadge
          />
        ))}
      </div>
    );
  }

  // Group by region
  const byRegion = new Map<IsraelRegion, ClubWithMeta[]>();
  for (const item of clubs) {
    const region = getRegion(item.club.city, item.club.lat, item.club.lng);
    if (!byRegion.has(region)) byRegion.set(region, []);
    byRegion.get(region)!.push(item);
  }

  return (
    <div className="space-y-6">
      {REGION_ORDER.filter((r) => byRegion.has(r)).map((region) => (
        <section key={region}>
          {/* Region header */}
          <div className="mb-3 flex items-center gap-2">
            <div className="h-px flex-1 bg-border" />
            <span className="rounded-full border border-border bg-card px-3 py-0.5 text-xs font-semibold text-muted-foreground">
              {REGION_LABEL[region]}
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-3">
            {byRegion.get(region)!.map((item) => (
              <ClubCard
                key={item.club.id}
                item={item}
                isSelected={selectedClubId === item.club.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// ── Shared club card ───────────────────────────────────────────────────────────

function ClubCard({
  item,
  isSelected,
  onSelect,
  showRegionBadge = false,
}: {
  item: ClubWithMeta;
  isSelected: boolean;
  onSelect: (id: string) => void;
  showRegionBadge?: boolean;
}) {
  const { club, distanceKm, openNow, provider } = item;
  const hint = getBookingHint(provider);

  return (
    <Card
      onClick={() => onSelect(club.id)}
      className={cn(
        "glass-panel group cursor-pointer overflow-hidden rounded-2xl transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-[0_18px_45px_-30px_hsl(var(--primary))]",
        isSelected && "border-primary/70 ring-2 ring-primary/25",
      )}
    >
      {/* Image */}
      <div className="relative aspect-[16/8.5] w-full overflow-hidden border-b border-border/70 bg-muted/20">
        <img
          src={getClubImage(club)}
          alt={club.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
          onError={handleImageError}
        />
        {/* Region badge — small overlay on the image corner (geo-mode only) */}
        {showRegionBadge && (
          <span className="absolute end-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {REGION_LABEL[getRegion(club.city, club.lat, club.lng)]}
          </span>
        )}
      </div>

      {/* Name + distance */}
      <CardHeader className="space-y-1.5 p-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="font-rubik text-lg leading-snug">
            {club.name}
          </CardTitle>
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {Number.isFinite(distanceKm)
              ? `${distanceKm.toFixed(1)} ק״מ`
              : "מרחק לא זמין"}
          </span>
        </div>

        {/* Status pill + address */}
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
              openNow
                ? "bg-primary/10 text-primary"
                : "bg-muted/40 text-muted-foreground",
            )}
          >
            {openNow ? "פתוח עכשיו" : "סגור כעת"}
          </span>
          <p className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/80" />
            <span className="truncate">
              {club.city}
              {club.address ? ` · ${club.address}` : ""}
            </span>
          </p>
        </div>

        {/* Booking hint — only when the provider type is known */}
        {!hint.unknown && (
          <p className="text-xs text-muted-foreground">{hint.text}</p>
        )}
      </CardHeader>

      {/* Actions */}
      <CardContent className="p-4 pt-2">
        <div
          className="flex flex-wrap gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          <Button asChild size="sm" className="h-9 rounded-full px-4 font-medium">
            <Link to={`/clubs/${club.id}`}>לפרטים</Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-full px-3"
          >
            <a
              href={getDirectionsUrl(club)}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => event.stopPropagation()}
            >
              <Navigation className="h-3.5 w-3.5" />
              נווט
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
