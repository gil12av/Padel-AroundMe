import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, Clock3, ExternalLink, MapPin, Phone } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useClub } from "@/hooks/use-clubs";
import type { WeekdayKey } from "@/domain/club";

const WEEKDAY_LABELS: Record<WeekdayKey, string> = {
  sun: "ראשון",
  mon: "שני",
  tue: "שלישי",
  wed: "רביעי",
  thu: "חמישי",
  fri: "שישי",
  sat: "שבת",
};

const WEEKDAY_ORDER: WeekdayKey[] = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

export default function ClubDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: club, isLoading, isError, error, refetch } = useClub(id);
  const errorMessage = error instanceof Error ? error.message : undefined;

  if (isLoading) {
    return (
      <div className="p-6 md:p-8">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-muted/40" />
          <div className="glass-panel h-64 animate-pulse rounded-lg bg-muted/30" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <AlertTriangle className="h-6 w-6 text-destructive" />
        <p className="text-sm text-muted-foreground">טעינת המועדון נכשלה.</p>
        {errorMessage && (
          <code dir="ltr" className="max-w-xl rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
            {errorMessage}
          </code>
        )}
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            נסיון נוסף
          </Button>
          <Button variant="ghost" asChild>
            <Link to="/clubs">חזרה לרשימה</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center p-8 text-center">
        <p className="text-muted-foreground">המועדון לא נמצא.</p>
        <Button className="mt-4" variant="outline" asChild>
          <Link to="/clubs">חזרה לרשימה</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 ps-0 text-muted-foreground hover:text-foreground"
          asChild
        >
          <Link to="/clubs">
            <ArrowRight className="h-4 w-4" />
            כל המועדונים
          </Link>
        </Button>

        <Card className="glass-panel overflow-hidden">
          <CardHeader className="border-b border-border bg-muted/20">
            <CardTitle className="text-2xl">{club.name}</CardTitle>
            <CardDescription className="flex items-center gap-1 text-base">
              <MapPin className="h-4 w-4 shrink-0" />
              {club.city} · {club.address}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {club.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {club.images.map((src, idx) => (
                  <button
                    key={`${club.id}-img-${idx}`}
                    type="button"
                    className="overflow-hidden rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => window.open(src, "_blank", "noopener,noreferrer")}
                  >
                    <img src={src} alt="" className="aspect-video w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            <p className="text-foreground/90">{club.shortDescription}</p>
            <dl className="grid gap-3 rounded-md border border-border bg-card/50 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">מספר מגרשים</dt>
                <dd className="font-medium">{club.courtCount}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">מפעיל</dt>
                <dd className="font-medium">{club.operator}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">קואורדינטות</dt>
                <dd className="font-mono text-xs text-muted-foreground">
                  {club.lat.toFixed(4)}, {club.lng.toFixed(4)}
                </dd>
              </div>
            </dl>
            <div className="rounded-md border border-border bg-muted/10 p-4 text-sm">
              <p className="mb-2 flex items-center gap-1 font-medium text-foreground">
                <Clock3 className="h-4 w-4" />
                שעות פעילות
              </p>
              <div className="grid grid-cols-2 gap-1 text-muted-foreground">
                {WEEKDAY_ORDER.map((day) => {
                  const hours = club.openingHours[day];
                  return (
                    <p key={day}>
                      <span className="font-medium text-foreground/80">
                        {WEEKDAY_LABELS[day]}:
                      </span>{" "}
                      {hours.isClosed ? "סגור" : `${hours.open} - ${hours.close}`}
                    </p>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <a href={`tel:${club.phone}`} className="inline-flex items-center gap-1 hover:text-foreground">
                <Phone className="h-4 w-4" />
                {club.phone}
              </a>
              <a
                href={club.bookingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-foreground"
              >
                <ExternalLink className="h-4 w-4" />
                מעבר להזמנה
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
