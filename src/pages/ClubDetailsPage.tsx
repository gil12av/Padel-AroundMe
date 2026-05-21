import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Clock3,
  ExternalLink,
  Globe,
  Info,
  Navigation,
  PencilLine,
  Phone,
  ShieldQuestion,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useClub } from "@/hooks/use-clubs";
import type { PadelClub, WeekdayKey } from "@/domain/club";
import ProviderBadge from "@/components/booking/ProviderBadge";
import BookingCta from "@/components/booking/BookingCta";
import AppStoreButtons from "@/components/booking/AppStoreButtons";
import ClubEditDialog from "@/components/clubs/ClubEditDialog";
import { buildBookingCta, resolveBookingProvider } from "@/lib/booking";
import type { BookingProvider } from "@/domain/booking-provider";
import { isClubOpenNow } from "@/lib/geo";
import { isOverlayEditorEnabled } from "@/data/club-overlay";
import padelFallbackImage from "@/assets/padel_fallback.jpg";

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

function getWazeUrl(club: PadelClub): string {
  if (Number.isFinite(club.lat) && Number.isFinite(club.lng)) {
    return `https://waze.com/ul?ll=${club.lat},${club.lng}&navigate=yes`;
  }
  const query = encodeURIComponent(`${club.name} ${club.city} ${club.address}`);
  return `https://waze.com/ul?q=${query}&navigate=yes`;
}

function getMapsUrl(club: PadelClub): string {
  const hasCoordinates = Number.isFinite(club.lat) && Number.isFinite(club.lng);
  const destination = hasCoordinates
    ? `${club.lat},${club.lng}`
    : `${club.name} ${club.city} ${club.address}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

function getPhoneHref(club: PadelClub): string | null {
  const digits = club.phone?.replace(/\D/g, "") ?? "";
  return digits.length >= 7 ? `tel:${club.phone.replace(/\s+/g, "")}` : null;
}

function getEmbedMapUrl(club: PadelClub): string | null {
  if (!Number.isFinite(club.lat) || !Number.isFinite(club.lng)) return null;
  const delta = 0.01;
  const bbox = [
    club.lng - delta,
    club.lat - delta,
    club.lng + delta,
    club.lat + delta,
  ].join("%2C");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${club.lat}%2C${club.lng}`;
}

function formatVerifiedAt(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("he-IL", { year: "numeric", month: "long", day: "numeric" });
}

export default function ClubDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: club, isLoading, isError, error, refetch } = useClub(id);
  const errorMessage = error instanceof Error ? error.message : undefined;
  const [editorOpen, setEditorOpen] = useState(false);
  const overlayEditorEnabled = useMemo(() => isOverlayEditorEnabled(), []);

  if (isLoading) {
    return (
      <div className="p-6 md:p-8">
        <div className="mx-auto max-w-3xl space-y-4">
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

  const resolvedProvider = resolveBookingProvider(club);
  const bookingCta = buildBookingCta(club, resolvedProvider);
  const openNow = isClubOpenNow(club);
  const phoneHref = getPhoneHref(club);
  const verifiedAt = formatVerifiedAt(club.bookingLastVerifiedAt);
  const embedMapUrl = getEmbedMapUrl(club);
  const heroImage = club.images.find((src) => src.trim().length > 0) ?? padelFallbackImage;

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.12),transparent_28rem)] p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
          {overlayEditorEnabled && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 rounded-full"
              onClick={() => setEditorOpen(true)}
            >
              <PencilLine className="h-3.5 w-3.5" />
              עריכת מידע
            </Button>
          )}
        </div>

        <section className="glass-panel overflow-hidden rounded-3xl">
          <div className="relative h-44 w-full md:h-56">
            <img
              src={heroImage}
              alt={club.name}
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = padelFallbackImage;
              }}
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background to-transparent" />
            <span
              className={`absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-xs font-medium shadow-lg backdrop-blur ${
                openNow
                  ? "bg-primary text-primary-foreground"
                  : "bg-background/80 text-muted-foreground"
              }`}
            >
              {openNow ? "פתוח עכשיו" : "סגור כעת"}
            </span>
          </div>
          <div className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-rubik text-2xl font-bold leading-tight md:text-3xl">
                  {club.name}
                </h1>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <Navigation className="h-4 w-4 text-primary" />
                  {club.city}
                  {club.address ? ` · ${club.address}` : ""}
                </p>
              </div>
              <ProviderBadge
                provider={resolvedProvider.provider}
                confidence={resolvedProvider.confidence}
                size="md"
              />
            </div>
            <p className="leading-relaxed text-foreground/90">{club.shortDescription}</p>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <BookingProviderCard
            club={club}
            verifiedAt={verifiedAt}
            provider={resolvedProvider.provider}
            confidence={resolvedProvider.confidence}
          />
          <QuickActions
            club={club}
            phoneHref={phoneHref}
            bookingCtaIntent={bookingCta.intent}
          />
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Card className="glass-panel">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock3 className="h-4 w-4 text-primary" />
                שעות פעילות
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <div className="grid grid-cols-2 gap-1">
                {WEEKDAY_ORDER.map((day) => {
                  const hours = club.openingHours[day];
                  return (
                    <p key={day} className="flex justify-between gap-2 text-muted-foreground">
                      <span className="font-medium text-foreground/80">
                        {WEEKDAY_LABELS[day]}
                      </span>
                      <span dir="ltr">
                        {hours.isClosed ? "סגור" : `${hours.open}–${hours.close}`}
                      </span>
                    </p>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-4 w-4 text-primary" />
                פרטי המועדון
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <DetailRow label="מספר מגרשים">{club.courtCount}</DetailRow>
              <DetailRow label="מפעיל">{club.operator}</DetailRow>
              {club.websiteUrl && (
                <DetailRow label="אתר המועדון">
                  <a
                    href={club.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    dir="ltr"
                    className="text-primary hover:underline"
                  >
                    {club.websiteUrl}
                  </a>
                </DetailRow>
              )}
              <DetailRow label="קואורדינטות">
                <code dir="ltr" className="text-xs text-muted-foreground">
                  {Number.isFinite(club.lat) ? club.lat.toFixed(4) : "?"},{" "}
                  {Number.isFinite(club.lng) ? club.lng.toFixed(4) : "?"}
                </code>
              </DetailRow>
            </CardContent>
          </Card>
        </section>

        {embedMapUrl && (
          <section className="glass-panel overflow-hidden rounded-2xl">
            <iframe
              title={`${club.name} על המפה`}
              src={embedMapUrl}
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </section>
        )}

        {club.images.length > 1 && (
          <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {club.images.map((src, idx) => (
              <button
                key={`${club.id}-img-${idx}`}
                type="button"
                className="overflow-hidden rounded-xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => window.open(src, "_blank", "noopener,noreferrer")}
              >
                <img src={src} alt="" className="aspect-video w-full object-cover" />
              </button>
            ))}
          </section>
        )}

        <p className="rounded-2xl border border-border bg-muted/20 p-3 text-center text-xs text-muted-foreground">
          המידע נאסף ממקורות ציבוריים ומתעדכן מעת לעת. מצאת טעות?{" "}
          <a
            className="text-primary hover:underline"
            href={`mailto:hello@padel-aroundme.example?subject=${encodeURIComponent(`עדכון מידע · ${club.name}`)}`}
          >
            דווח לנו
          </a>
          .
        </p>
      </div>

      {overlayEditorEnabled && (
        <ClubEditDialog
          open={editorOpen}
          club={club}
          onClose={() => setEditorOpen(false)}
        />
      )}
    </div>
  );
}

function BookingProviderCard({
  club,
  verifiedAt,
  provider,
  confidence,
}: {
  club: PadelClub;
  verifiedAt: string | null;
  provider: BookingProvider;
  confidence: "verified" | "manual" | "unknown";
}) {
  const cta = buildBookingCta(club);
  const isUnknown = confidence === "unknown";
  const hasStoreLinks = Boolean(provider.appStoreUrl || provider.playStoreUrl);

  return (
    <Card className="glass-panel border-primary/30">
      <CardHeader className="pb-3">
        <CardDescription className="flex items-center gap-1.5 text-xs text-primary">
          {confidence === "verified" ? (
            <BadgeCheck className="h-3.5 w-3.5" />
          ) : (
            <ShieldQuestion className="h-3.5 w-3.5" />
          )}
          {confidence === "verified" && "ספק הזמנות מאומת"}
          {confidence === "manual" && "ספק הזמנות (לא מאומת)"}
          {confidence === "unknown" && "ספק ההזמנה לא ידוע"}
        </CardDescription>
        <CardTitle className="font-rubik text-xl">
          {isUnknown ? "אופן ההזמנה במועדון זה לא נבדק עדיין" : provider.name}
        </CardTitle>
        {provider.notes && !isUnknown && (
          <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
            {provider.notes}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <BookingCta club={club} cta={cta} size="lg" className="h-11 rounded-full px-5" />
        {hasStoreLinks && <AppStoreButtons provider={provider} />}
        {verifiedAt && (
          <p className="text-[11px] text-muted-foreground">
            עודכן לאחרונה: {verifiedAt}
          </p>
        )}
        {club.bookingSourceUrl && (
          <p className="text-[11px] text-muted-foreground">
            מקור:{" "}
            <a
              href={club.bookingSourceUrl}
              target="_blank"
              rel="noreferrer"
              dir="ltr"
              className="hover:underline"
            >
              {club.bookingSourceUrl}
            </a>
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function QuickActions({
  club,
  phoneHref,
  bookingCtaIntent,
}: {
  club: PadelClub;
  phoneHref: string | null;
  bookingCtaIntent: string;
}) {
  return (
    <Card className="glass-panel">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">פעולות מהירות</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2 text-sm">
        <ActionButton href={getWazeUrl(club)} icon={Navigation} label="Waze" external />
        <ActionButton href={getMapsUrl(club)} icon={Navigation} label="Google Maps" external />
        <ActionButton
          href={phoneHref}
          icon={Phone}
          label={phoneHref ? club.phone : "אין טלפון"}
          disabled={!phoneHref}
        />
        <ActionButton
          href={club.websiteUrl ?? null}
          icon={Globe}
          label="אתר המועדון"
          external
          disabled={!club.websiteUrl}
        />
        {bookingCtaIntent === "unknown" && (
          <p className="col-span-2 rounded-lg border border-dashed border-border bg-muted/30 p-2 text-[11px] text-muted-foreground">
            אופן ההזמנה במועדון זה לא נבדק עדיין. אם אתם יודעים — דווחו לנו.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ActionButton({
  href,
  icon: Icon,
  label,
  external,
  disabled,
}: {
  href: string | null;
  icon: typeof Navigation;
  label: string;
  external?: boolean;
  disabled?: boolean;
}) {
  if (!href || disabled) {
    return (
      <Button variant="outline" size="sm" className="justify-start" disabled>
        <Icon className="h-3.5 w-3.5" />
        {label}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" size="sm" className="justify-start">
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        <Icon className="h-3.5 w-3.5" />
        {label}
        {external && <ExternalLink className="ms-auto h-3 w-3 opacity-60" />}
      </a>
    </Button>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground">{children}</span>
    </div>
  );
}
