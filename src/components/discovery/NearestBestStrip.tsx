import { Link } from "react-router-dom";
import { Clock3, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ClubWithMeta } from "@/components/discovery/types";
import type { BookingProvider } from "@/domain/booking-provider";
import { cn } from "@/lib/utils";

type Props = {
  clubs: ClubWithMeta[];
  className?: string;
};

type Card = {
  key: "open" | "closest" | "bookable";
  // Human-friendly reason shown on the chip
  reason: string;
  icon: typeof Clock3;
  item: ClubWithMeta;
};

// Human-readable booking hint — same helper as in ClubList, kept local to avoid coupling.
function getBookingHint(provider: BookingProvider): string {
  if (provider.type === "app") return `מזמינים דרך ${provider.name}`;
  if (provider.type === "website") return "הזמנה באתר חיצוני";
  if (provider.type === "phone") return "אפשר להתקשר למועדון";
  return "";
}

function pickCards(clubs: ClubWithMeta[]): Card[] {
  if (clubs.length === 0) return [];

  // `clubs` is already sorted by distance ascending; scan once.
  const closestOpen = clubs.find((item) => item.openNow);
  const closestOverall = clubs[0];
  const closestBookable = clubs.find((item) => item.hasBookableLink);

  const cards: Card[] = [];

  if (closestOpen) {
    cards.push({
      key: "open",
      reason: "פתוח עכשיו",
      icon: Clock3,
      item: closestOpen,
    });
  }

  if (
    closestOverall &&
    (!closestOpen || closestOverall.club.id !== closestOpen.club.id)
  ) {
    cards.push({
      key: "closest",
      reason: "הכי קרוב אליך",
      icon: MapPin,
      item: closestOverall,
    });
  }

  if (
    closestBookable &&
    !cards.some((card) => card.item.club.id === closestBookable.club.id)
  ) {
    cards.push({
      key: "bookable",
      reason: "יש דרך להזמין",
      icon: Star,
      item: closestBookable,
    });
  }

  return cards.slice(0, 3);
}

export default function NearestBestStrip({ clubs, className }: Props) {
  const cards = pickCards(clubs);
  if (cards.length === 0) return null;

  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-baseline justify-between gap-3 px-1">
        <div>
          <h3 className="font-rubik text-lg font-semibold">הצעות קרובות אליך</h3>
          <p className="text-xs text-muted-foreground">לפי מיקומך הנוכחי</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ key, reason, icon: Icon, item }) => {
          const { club, distanceKm, openNow, provider, bookingCta } = item;
          const distanceText = Number.isFinite(distanceKm)
            ? `${distanceKm.toFixed(1)} ק״מ`
            : "מרחק לא זמין";
          const hint = getBookingHint(provider);

          return (
            <article
              key={key}
              className="glass-panel flex flex-col gap-3 rounded-2xl p-4"
            >
              {/* Reason chip + distance */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <Icon className="h-3 w-3" />
                  {reason}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {distanceText}
                </span>
              </div>

              {/* Club name */}
              <div className="space-y-0.5">
                <Link
                  to={`/clubs/${club.id}`}
                  className="block font-rubik text-sm font-semibold leading-snug hover:text-primary"
                >
                  {club.name}
                </Link>
                <p className="text-[11px] text-muted-foreground">{club.city}</p>
              </div>

              {/* Status + booking hint */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-medium",
                    openNow
                      ? "bg-primary/10 text-primary"
                      : "bg-muted/50 text-muted-foreground",
                  )}
                >
                  {openNow ? "פתוח עכשיו" : "סגור כעת"}
                </span>
                {hint && (
                  <span className="text-[11px] text-muted-foreground">{hint}</span>
                )}
              </div>

              {/* Action */}
              <div className="pt-0.5">
                <Button
                  asChild
                  size="sm"
                  className="h-8 w-full rounded-full text-xs font-medium"
                >
                  <Link to={`/clubs/${club.id}`}>לפרטים והזמנה</Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
