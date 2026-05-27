import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  ExternalLink,
  Globe,
  Info,
  Navigation,
  PencilLine,
  Phone,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useClub } from "@/hooks/use-clubs";
import type { PadelClub, WeekdayKey } from "@/domain/club";
import BookingCta from "@/components/booking/BookingCta";
import AppStoreButtons from "@/components/booking/AppStoreButtons";
import ClubEditDialog from "@/components/clubs/ClubEditDialog";
import { buildBookingCta, resolveBookingProvider } from "@/lib/booking";
import type { BookingProvider } from "@/domain/booking-provider";
import { isClubOpenNow } from "@/lib/geo";
import { isOverlayEditorEnabled } from "@/data/club-overlay";
import padelFallbackImage from "@/assets/padel_fallback.jpg";
import { cn } from "@/lib/utils";

// ── Constants ──────────────────────────────────────────────────────────────────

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
  "sun", "mon", "tue", "wed", "thu", "fri", "sat",
];

// Maps JS getDay() (0=Sunday) to WeekdayKey
const JS_DAY_TO_KEY: WeekdayKey[] = [
  "sun", "mon", "tue", "wed", "thu", "fri", "sat",
];

// ── URL helpers ────────────────────────────────────────────────────────────────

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
  return date.toLocaleDateString("he-IL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ClubDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: club, isLoading, isError, error, refetch } = useClub(id);
  const errorMessage = error instanceof Error ? error.message : undefined;
  const [editorOpen, setEditorOpen] = useState(false);
  const overlayEditorEnabled = useMemo(() => isOverlayEditorEnabled(), []);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="p-6 md:p-8">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-muted/40" />
          <div className="glass-panel h-64 animate-pulse rounded-3xl bg-muted/30" />
          <div className="glass-panel h-40 animate-pulse rounded-3xl bg-muted/20" />
        </div>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <AlertTriangle className="h-6 w-6 text-destructive" />
        <p className="text-sm text-muted-foreground">טעינת המועדון נכשלה.</p>
        {errorMessage && (
          <code
            dir="ltr"
            className="max-w-xl rounded bg-muted px-2 py-1 text-xs text-muted-foreground"
          >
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

  // ── Not found ────────────────────────────────────────────────────────────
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

  // ── Derived values ───────────────────────────────────────────────────────
  const resolvedProvider = resolveBookingProvider(club);
  const bookingCta = buildBookingCta(club, resolvedProvider);
  const openNow = isClubOpenNow(club);
  const phoneHref = getPhoneHref(club);
  const verifiedAt = formatVerifiedAt(club.bookingLastVerifiedAt);
  const embedMapUrl = getEmbedMapUrl(club);
  const heroImage =
    club.images.find((src) => src.trim().length > 0) ?? padelFallbackImage;

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.12),transparent_28rem)] p-4 md:p-8">
      {/*
        pb-24 on mobile reserves space above the sticky action bar.
        lg:pb-0 removes it on desktop where no sticky bar is shown.
      */}
      <div className="mx-auto max-w-4xl space-y-5 pb-24 lg:pb-0">

        {/* ── Back nav ──────────────────────────────────────────────────── */}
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

        {/* ── ① Hero ────────────────────────────────────────────────────── */}
        <section className="glass-panel overflow-hidden rounded-3xl">
          <div className="relative h-52 w-full md:h-64">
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
            {/* Open / closed badge */}
            <span
              className={cn(
                "absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-xs font-medium shadow-lg backdrop-blur",
                openNow
                  ? "bg-primary text-primary-foreground"
                  : "bg-background/80 text-muted-foreground",
              )}
            >
              {openNow ? "פתוח עכשיו" : "סגור כעת"}
            </span>
          </div>

          <div className="space-y-2 p-5">
            <h1 className="font-rubik text-2xl font-bold leading-tight md:text-3xl">
              {club.name}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Navigation className="h-4 w-4 shrink-0 text-primary" />
              {club.city}
              {club.address ? ` · ${club.address}` : ""}
            </p>
            {club.shortDescription && (
              <p className="pt-1 text-sm leading-relaxed text-foreground/80">
                {club.shortDescription}
              </p>
            )}
          </div>
        </section>

        {/* ── ② Practical action block ──────────────────────────────────── */}
        <PracticalActionBlock
          club={club}
          bookingCta={bookingCta}
          provider={resolvedProvider.provider}
          confidence={resolvedProvider.confidence}
          phoneHref={phoneHref}
          verifiedAt={verifiedAt}
        />

        {/* ── ③ What to know ────────────────────────────────────────────── */}
        <WhatToKnow club={club} />

        {/* ── ④ Opening hours ───────────────────────────────────────────── */}
        <OpeningHoursCard club={club} openNow={openNow} />

        {/* ── ⑤ Map ─────────────────────────────────────────────────────── */}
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

        {/* ── ⑥ Image gallery ───────────────────────────────────────────── */}
        {club.images.length > 1 && (
          <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {club.images.map((src, idx) => (
              <button
                key={`${club.id}-img-${idx}`}
                type="button"
                className="overflow-hidden rounded-xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() =>
                  window.open(src, "_blank", "noopener,noreferrer")
                }
              >
                <img
                  src={src}
                  alt=""
                  className="aspect-video w-full object-cover"
                />
              </button>
            ))}
          </section>
        )}

        {/* ── ⑦ Trust / report ──────────────────────────────────────────── */}
        <div className="space-y-1 rounded-2xl border border-border/50 bg-muted/10 p-4 text-center text-xs text-muted-foreground">
          <p>המידע נבדק לאחרונה ומתעדכן מעת לעת.</p>
          <p>מומלץ לוודא זמינות לפני הגעה למועדון.</p>
          <p>
            מצאת טעות?{" "}
            <a
              className="text-primary hover:underline"
              href={`mailto:hello@padel-aroundme.example?subject=${encodeURIComponent(
                `עדכון מידע · ${club.name}`,
              )}`}
            >
              עדכן אותנו
            </a>
          </p>
        </div>
      </div>

      {/* ── Mobile sticky action bar ──────────────────────────────────────── */}
      <MobileStickyBar
        club={club}
        bookingCta={bookingCta}
        phoneHref={phoneHref}
      />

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

// ── PracticalActionBlock ──────────────────────────────────────────────────────
// Merges the old BookingProviderCard + QuickActions into one clear section.
// The user sees: how to book → how to navigate → how to call, all in one place.

function PracticalActionBlock({
  club,
  bookingCta,
  provider,
  confidence,
  phoneHref,
  verifiedAt,
}: {
  club: PadelClub;
  bookingCta: ReturnType<typeof buildBookingCta>;
  provider: BookingProvider;
  confidence: "verified" | "manual" | "unknown";
  phoneHref: string | null;
  verifiedAt: string | null;
}) {
  const isUnknown = confidence === "unknown";
  const hasStoreLinks = Boolean(provider.appStoreUrl || provider.playStoreUrl);
  const showExternalDisclaimer =
    bookingCta.intent === "app" || bookingCta.intent === "website";

  return (
    <section className="glass-panel space-y-5 rounded-3xl p-5">
      {/* Provider label + CTA ─────────────────────────────────────────── */}
      <div className="space-y-3">
        <div>
          <p className="text-xs text-muted-foreground">
            {isUnknown ? "אופן ההזמנה" : "מזמינים דרך"}
          </p>
          <h2 className="mt-0.5 font-rubik text-xl font-semibold">
            {isUnknown ? "אופן ההזמנה לא נבדק עדיין" : provider.name}
          </h2>
          {provider.notes && !isUnknown && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {provider.notes}
            </p>
          )}
        </div>

        {/* Main booking CTA */}
        <BookingCta
          club={club}
          cta={bookingCta}
          size="lg"
          className="h-12 w-full rounded-full px-6 sm:w-auto"
        />

        {/* App store links */}
        {hasStoreLinks && <AppStoreButtons provider={provider} />}

        {/* External booking disclaimer */}
        {showExternalDisclaimer && (
          <p className="text-xs text-muted-foreground">
            ההזמנה מתבצעת באתר או באפליקציה חיצונית — לאחר לחיצה תועברו לדף
            ההזמנה.
          </p>
        )}
        {isUnknown && (
          <p className="text-xs text-muted-foreground">
            לא מצאנו מידע על אופן ההזמנה. מומלץ להתקשר למועדון ישירות.
          </p>
        )}
      </div>

      <hr className="border-border/40" />

      {/* Navigation + phone grid ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <NavButton
          href={getWazeUrl(club)}
          icon={Navigation}
          label="Waze"
          external
        />
        <NavButton
          href={getMapsUrl(club)}
          icon={Navigation}
          label="Google Maps"
          external
        />
        {phoneHref ? (
          <NavButton href={phoneHref} icon={Phone} label={club.phone} />
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="justify-start rounded-full"
            disabled
          >
            <Phone className="h-3.5 w-3.5" />
            אין טלפון
          </Button>
        )}
        {club.websiteUrl ? (
          <NavButton
            href={club.websiteUrl}
            icon={Globe}
            label="אתר המועדון"
            external
          />
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="justify-start rounded-full"
            disabled
          >
            <Globe className="h-3.5 w-3.5" />
            אין אתר
          </Button>
        )}
      </div>

      {/* Verified date ───────────────────────────────────────────────── */}
      {verifiedAt && (
        <p className="text-[11px] text-muted-foreground">
          המידע נבדק לאחרונה: {verifiedAt}
        </p>
      )}
    </section>
  );
}

// ── WhatToKnow ────────────────────────────────────────────────────────────────

function WhatToKnow({ club }: { club: PadelClub }) {
  return (
    <Card className="glass-panel">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Info className="h-4 w-4 text-primary" />
          כל מה שצריך לדעת
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <DetailRow label="מספר מגרשים">{club.courtCount}</DetailRow>
        {club.operator && (
          <DetailRow label="מפעיל">{club.operator}</DetailRow>
        )}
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
      </CardContent>
    </Card>
  );
}

// ── OpeningHoursCard ──────────────────────────────────────────────────────────
// Highlights today's row so the user instantly sees whether the club is
// open/closed and what time it closes.

function OpeningHoursCard({
  club,
  openNow,
}: {
  club: PadelClub;
  openNow: boolean;
}) {
  const todayKey = JS_DAY_TO_KEY[new Date().getDay()];

  return (
    <Card className="glass-panel">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock3 className="h-4 w-4 text-primary" />
          שעות פעילות
          <span
            className={cn(
              "ms-auto rounded-full px-2 py-0.5 text-xs font-medium",
              openNow
                ? "bg-primary/10 text-primary"
                : "bg-muted/50 text-muted-foreground",
            )}
          >
            {openNow ? "פתוח עכשיו" : "סגור כעת"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm">
        <div className="grid grid-cols-2 gap-1">
          {WEEKDAY_ORDER.map((day) => {
            const hours = club.openingHours[day];
            const isToday = day === todayKey;
            return (
              <p
                key={day}
                className={cn(
                  "flex justify-between gap-2 rounded-lg px-2 py-1",
                  isToday
                    ? "bg-primary/10 font-semibold text-foreground"
                    : "text-muted-foreground",
                )}
              >
                <span className={isToday ? "text-primary" : "text-foreground/80"}>
                  {WEEKDAY_LABELS[day]}
                  {isToday && " ·"}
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
  );
}

// ── MobileStickyBar ───────────────────────────────────────────────────────────
// Shown only on mobile (lg:hidden). Provides instant access to the three
// most important actions without scrolling. The page wrapper adds pb-24
// to ensure content is not hidden behind this bar.

function MobileStickyBar({
  club,
  bookingCta,
  phoneHref,
}: {
  club: PadelClub;
  bookingCta: ReturnType<typeof buildBookingCta>;
  phoneHref: string | null;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-card/95 px-4 py-3 backdrop-blur-sm lg:hidden">
      <div className="mx-auto flex max-w-md gap-2">
        {/* Primary: booking */}
        <BookingCta
          club={club}
          cta={bookingCta}
          className="h-11 flex-1 rounded-full font-medium"
        />

        {/* Navigate — always works (Waze, fallback to name+city) */}
        <Button asChild variant="outline" className="h-11 rounded-full px-4">
          <a href={getWazeUrl(club)} target="_blank" rel="noreferrer">
            <Navigation className="h-4 w-4" />
            <span className="sr-only">נווט ב-Waze</span>
            נווט
          </a>
        </Button>

        {/* Call — only shown when phone is available */}
        {phoneHref && (
          <Button asChild variant="outline" className="h-11 rounded-full px-4">
            <a href={phoneHref}>
              <Phone className="h-4 w-4" />
              <span className="sr-only">התקשר למועדון</span>
              התקשר
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Shared helpers ────────────────────────────────────────────────────────────

function NavButton({
  href,
  icon: Icon,
  label,
  external,
}: {
  href: string;
  icon: typeof Navigation;
  label: string;
  external?: boolean;
}) {
  return (
    <Button asChild variant="outline" size="sm" className="justify-start rounded-full">
      <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{label}</span>
        {external && <ExternalLink className="ms-auto h-3 w-3 shrink-0 opacity-50" />}
      </a>
    </Button>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground">{children}</span>
    </div>
  );
}
