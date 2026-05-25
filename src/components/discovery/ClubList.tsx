import { Link } from "react-router-dom";
import { MapPin, Navigation } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ClubWithMeta, DiscoveryFilters } from "@/components/discovery/types";
import type { BookingProvider } from "@/domain/booking-provider";
import { DEFAULT_FILTERS } from "@/components/discovery/types";
import { cn } from "@/lib/utils";
import padelFallbackImage from "@/assets/padel_fallback.jpg";
import padelIconImage from "@/assets/padel_icon.jpg";
import BookingCta from "@/components/booking/BookingCta";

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

function getClubImage(club: ClubWithMeta["club"]): string {
  return club.images.find((image) => image.trim().length > 0) ?? padelFallbackImage;
}

function getDirectionsUrl(club: ClubWithMeta["club"]): string {
  const hasCoordinates = Number.isFinite(club.lat) && Number.isFinite(club.lng);
  const destination = hasCoordinates
    ? `${club.lat},${club.lng}`
    : `${club.name} ${club.city} ${club.address}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

// Human-readable booking hint — replaces the technical ProviderBadge in card view.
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

  if (clubs.length === 0) {
    // Derive a contextual message from whichever filter is most likely the cause.
    const hasOpenFilter = activeFilters?.openNowOnly === true;
    const hasDistanceFilter =
      activeFilters != null &&
      activeFilters.maxDistanceKm < DEFAULT_FILTERS.maxDistanceKm;
    const hasCityFilter =
      activeFilters != null && activeFilters.city !== "all";
    const hasBookableFilter = activeFilters?.bookableOnly === true;

    let emptyTitle = "לא נמצאו מועדונים";
    let emptyBody =
      "נסו להרחיב את המרחק, לאפס פילטרים או להשתמש במיקום הנוכחי.";
    let suggestAction: string | null = null;

    if (hasOpenFilter) {
      emptyTitle = "אין מועדונים פתוחים כרגע";
      emptyBody =
        "כל המועדונים שמצאנו סגורים כרגע. נסו להסיר את הסינון כדי לראות את כולם.";
      suggestAction = "הצג גם מועדונים סגורים";
    } else if (hasBookableFilter) {
      emptyTitle = "לא מצאנו מועדונים עם הזמנה מקוונת";
      emptyBody =
        "לא נמצאו מועדונים עם אפשרות הזמנה ברורה בטווח זה. נסו להרחיב את החיפוש.";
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
      emptyBody =
        "נסו לאפס את הפילטרים, להשתמש במיקום הנוכחי, או לחפש לפי עיר.";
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
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          {emptyBody}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {/* Contextual primary action */}
          {suggestAction && onResetFilters && (
            <Button size="sm" onClick={onResetFilters}>
              {suggestAction}
            </Button>
          )}
          {/* Generic reset — always available if filters are active */}
          {onResetFilters && suggestAction && (
            <Button variant="outline" size="sm" onClick={onResetFilters}>
              נקה סינונים
            </Button>
          )}
          {!suggestAction && onResetFilters && (
            <Button variant="outline" size="sm" onClick={onResetFilters}>
              נקה סינונים
            </Button>
          )}
          {/* Location prompt — only when not already using coords */}
          {onUseLocation && !usingUserCoords && (
            <Button
              variant="outline"
              size="sm"
              onClick={onUseLocation}
            >
              שמוש במיקום שלי
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {clubs.map(({ club, distanceKm, openNow, provider, bookingCta }) => {
        const hint = getBookingHint(provider);

        return (
          <Card
            key={club.id}
            onClick={() => onSelect(club.id)}
            className={cn(
              "glass-panel group cursor-pointer overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-[0_18px_45px_-30px_hsl(var(--primary))]",
              selectedClubId === club.id && "border-primary/70 ring-2 ring-primary/25",
            )}
          >
            {/* Image */}
            <div className="relative aspect-[16/8.5] w-full overflow-hidden border-b border-border/70 bg-muted/20">
              <img
                src={getClubImage(club)}
                alt={club.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = padelFallbackImage;
                }}
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/80 to-transparent" />
              <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-background/75 shadow-lg backdrop-blur">
                <img
                  src={padelIconImage}
                  alt=""
                  className="h-6 w-6 rounded-full bg-white object-contain"
                />
              </div>
              {/* Open/closed badge */}
              <Badge
                variant={openNow ? "default" : "secondary"}
                className={cn(
                  "absolute left-3 top-3 border border-white/10 shadow-lg",
                  openNow
                    ? "bg-primary text-primary-foreground"
                    : "bg-background/80 text-muted-foreground",
                )}
              >
                {openNow ? "פתוח עכשיו" : "סגור כעת"}
              </Badge>
            </div>

            {/* Club name + distance */}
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

              {/* City / address */}
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/80" />
                <span>
                  {club.city}
                  {club.address ? ` · ${club.address}` : ""}
                </span>
              </p>

              {/* Soft booking hint — human-readable, replaces ProviderBadge */}
              <p
                className={cn(
                  "text-xs",
                  hint.unknown ? "text-muted-foreground/60" : "text-muted-foreground",
                )}
              >
                {hint.text}
              </p>
            </CardHeader>

            {/* Actions */}
            <CardContent className="p-4 pt-2">
              <div
                className="flex flex-wrap gap-2"
                onClick={(event) => event.stopPropagation()}
              >
                {/* Primary CTA */}
                <Button
                  asChild
                  size="sm"
                  className="h-9 rounded-full px-4 font-medium"
                >
                  <Link to={`/clubs/${club.id}`}>לפרטים והזמנה</Link>
                </Button>

                {/* Navigate */}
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

                {/* Direct booking link if available */}
                <BookingCta club={club} cta={bookingCta} hideDisabledFallback />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
