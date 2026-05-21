import { Link } from "react-router-dom";
import { Clock3, Sparkles, Trophy } from "lucide-react";
import type { ClubWithMeta } from "@/components/discovery/types";
import ProviderBadge from "@/components/booking/ProviderBadge";
import BookingCta from "@/components/booking/BookingCta";
import { cn } from "@/lib/utils";

type Props = {
  clubs: ClubWithMeta[];
  className?: string;
};

type Card = {
  key: "open" | "closest" | "bookable";
  title: string;
  icon: typeof Sparkles;
  item: ClubWithMeta;
};

function pickCards(clubs: ClubWithMeta[]): Card[] {
  if (clubs.length === 0) return [];

  // `clubs` is already sorted by distance ascending; we can scan once.
  const closestOpen = clubs.find((item) => item.openNow);
  const closestOverall = clubs[0];
  const closestBookable = clubs.find((item) => item.hasBookableLink);

  const cards: Card[] = [];

  if (closestOpen) {
    cards.push({
      key: "open",
      title: "הקרוב והפתוח עכשיו",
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
      title: "הקרוב ביותר",
      icon: Trophy,
      item: closestOverall,
    });
  }

  if (
    closestBookable &&
    !cards.some((card) => card.item.club.id === closestBookable.club.id)
  ) {
    cards.push({
      key: "bookable",
      title: "הקרוב עם הזמנה",
      icon: Sparkles,
      item: closestBookable,
    });
  }

  return cards.slice(0, 3);
}

export default function NearestBestStrip({ clubs, className }: Props) {
  const cards = pickCards(clubs);
  if (cards.length === 0) return null;

  return (
    <section className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h3 className="font-rubik text-sm font-semibold">המלצות סביבך</h3>
        <p className="text-[11px] text-muted-foreground">
          לפי המיקום הנוכחי שלך
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ key, title, icon: Icon, item }) => {
          const { club, distanceKm, provider, bookingCta } = item;
          const distanceText = Number.isFinite(distanceKm)
            ? `${distanceKm.toFixed(1)} ק״מ`
            : "מרחק לא זמין";

          return (
            <article
              key={key}
              className="glass-panel flex flex-col gap-2 rounded-2xl p-3"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                  <Icon className="h-3 w-3" />
                  {title}
                </span>
                <span className="rounded-full bg-muted/40 px-2 py-0.5">
                  {distanceText}
                </span>
              </div>
              <Link
                to={`/clubs/${club.id}`}
                className="block font-rubik text-sm font-semibold leading-snug hover:text-primary"
              >
                {club.name}
              </Link>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                <ProviderBadge provider={provider} confidence={club.bookingConfidence} />
                <span>{club.city}</span>
              </div>
              <div className="pt-1">
                <BookingCta club={club} cta={bookingCta} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
