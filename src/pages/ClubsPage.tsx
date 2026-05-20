import { Link } from "react-router-dom";
import { AlertTriangle, CirclePlus, ExternalLink, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PadelClub } from "@/domain/club";
import { useClubs } from "@/hooks/use-clubs";
import padelFallbackImage from "@/assets/padel_fallback.jpg";

function getClubImage(club: PadelClub): string {
  return club.images.find((image) => image.trim().length > 0) ?? padelFallbackImage;
}

export default function ClubsPage() {
  const { data: clubs = [], isLoading, isError, error, refetch } = useClubs();
  const errorMessage = error instanceof Error ? error.message : undefined;

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">כל המועדונים</h1>
            <p className="text-sm text-muted-foreground">תצוגת רשימה מלאה לפי הדאטה הנוכחי.</p>
          </div>
          <Button asChild variant="outline" className="gap-2">
            <Link to="/admin/add-club">
              <CirclePlus className="h-4 w-4" />
              הוספת מועדון
            </Link>
          </Button>
        </header>

        {isError && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              טעינת המועדונים מ-Supabase נכשלה.
              {errorMessage && <code dir="ltr" className="text-xs">{errorMessage}</code>}
            </span>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              נסיון נוסף
            </Button>
          </div>
        )}

        {!isLoading && !isError && clubs.length === 0 && (
          <div className="glass-panel rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            לא נמצאו מועדונים פעילים. ודאו שהרצתם את קובץ ה-seed או שהוספתם נתונים ב-Supabase.
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="glass-panel h-40 animate-pulse rounded-lg bg-muted/20" />
            ))}
          {!isLoading &&
            !isError &&
            clubs.map((club) => (
              <Card key={club.id} className="glass-panel overflow-hidden">
                <div className="h-32 w-full border-b border-border bg-muted/20">
                  <img
                    src={getClubImage(club)}
                    alt={club.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = padelFallbackImage;
                    }}
                  />
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{club.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {club.city} · {club.address}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-muted-foreground">{club.shortDescription}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{club.operator}</span>
                    <span>{club.courtCount} מגרשים</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    <a href={`tel:${club.phone}`} className="inline-flex items-center gap-1 hover:text-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      {club.phone}
                    </a>
                    <a href={club.bookingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
                      <ExternalLink className="h-3.5 w-3.5" />
                      הזמנה
                    </a>
                    <Link to={`/clubs/${club.id}`} className="text-primary hover:underline">
                      פרטים
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
}

