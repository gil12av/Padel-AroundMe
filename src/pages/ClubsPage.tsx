import { Link } from "react-router-dom";
import { AlertTriangle, CirclePlus, ExternalLink, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PadelClub } from "@/domain/club";
import { useClubs } from "@/hooks/use-clubs";
import { getRegion, REGION_LABEL, REGION_ORDER, type IsraelRegion } from "@/lib/region";
import padelFallbackImage from "@/assets/padel_fallback.jpg";

const PADEL_FALLBACK_URL =
  "https://images.unsplash.com/photo-1622279480071-5d14fd3558db?auto=format&fit=crop&w=1200&q=80";

function getClubImage(club: PadelClub): string {
  return club.images.find((img) => img.trim().length > 0) ?? PADEL_FALLBACK_URL;
}

function handleImageError(event: React.SyntheticEvent<HTMLImageElement>) {
  if (event.currentTarget.src !== padelFallbackImage) {
    event.currentTarget.src = padelFallbackImage;
  }
}

export default function ClubsPage() {
  const { data: clubs = [], isLoading, isError, error, refetch } = useClubs();
  const errorMessage = error instanceof Error ? error.message : undefined;

  // Group clubs by region (preserving the array order within each group)
  const byRegion = new Map<IsraelRegion, PadelClub[]>();
  for (const club of clubs) {
    const region = getRegion(club.city, club.lat, club.lng);
    if (!byRegion.has(region)) byRegion.set(region, []);
    byRegion.get(region)!.push(club);
  }

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-8">

        <header className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">כל המועדונים</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading ? "טוען..." : `${clubs.length} מועדונים פעילים`}
            </p>
          </div>
          <Button asChild variant="outline" className="gap-2">
            <Link to="/admin/add-club">
              <CirclePlus className="h-4 w-4" />
              הוספת מועדון
            </Link>
          </Button>
        </header>

        {/* ── Error banner ────────────────────────────────────────── */}
        {isError && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              טעינת המועדונים מ-Supabase נכשלה.
              {errorMessage && (
                <code dir="ltr" className="text-xs">{errorMessage}</code>
              )}
            </span>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              נסיון נוסף
            </Button>
          </div>
        )}

        {/* ── Empty state ─────────────────────────────────────────── */}
        {!isLoading && !isError && clubs.length === 0 && (
          <div className="glass-panel rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            לא נמצאו מועדונים פעילים. ודאו שהרצתם את קובץ ה-seed או שהוספתם נתונים ב-Supabase.
          </div>
        )}

        {/* ── Loading skeletons ────────────────────────────────────── */}
        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="glass-panel h-40 animate-pulse rounded-2xl bg-muted/20" />
            ))}
          </div>
        )}

        {/* ── Clubs grouped by region ──────────────────────────────── */}
        {!isLoading && !isError && clubs.length > 0 &&
          REGION_ORDER.filter((r) => byRegion.has(r)).map((region) => (
            <section key={region} className="space-y-4">

              {/* Region divider header */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <h2 className="font-rubik text-lg font-semibold text-foreground">
                  {REGION_LABEL[region]}
                </h2>
                <span className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs text-muted-foreground">
                  {byRegion.get(region)!.length} מועדונים
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {byRegion.get(region)!.map((club) => (
                  <ClubCard key={club.id} club={club} />
                ))}
              </div>
            </section>
          ))
        }
      </div>
    </div>
  );
}

// ── Club card ─────────────────────────────────────────────────────────────────

function ClubCard({ club }: { club: PadelClub }) {
  return (
    <Card className="glass-panel group overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_35px_-20px_hsl(var(--primary))]">
      <div className="aspect-[16/8] w-full overflow-hidden border-b border-border bg-muted/20">
        <img
          src={getClubImage(club)}
          alt={club.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
          onError={handleImageError}
        />
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="font-rubik text-base leading-snug">{club.name}</CardTitle>
        <CardDescription className="flex items-center gap-1 text-xs">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {club.city}
            {club.address ? ` · ${club.address}` : ""}
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3 text-sm">
        <p className="line-clamp-2 text-xs text-muted-foreground">{club.shortDescription}</p>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{club.operator}</span>
          <span>{club.courtCount} מגרשים</span>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          {club.phone && club.phone !== "לא זמין" && (
            <a
              href={`tel:${club.phone}`}
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <Phone className="h-3.5 w-3.5" />
              {club.phone}
            </a>
          )}
          <a
            href={club.bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            הזמנה
          </a>
          <Link to={`/clubs/${club.id}`} className="text-primary hover:underline">
            פרטים
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
