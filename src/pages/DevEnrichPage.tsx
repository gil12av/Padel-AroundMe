// Dev-only enrichment workbench.
//
// Goal: let the operator preview a proposed enrichment from the Padel
// Zone snapshot against the current clubs list and stage confident
// updates locally via the overlay store. Real Supabase writes are
// deliberately out of scope here — the production update flow should go
// through an admin-side script with the service role key.

import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  HelpCircle,
  Info,
  Loader2,
  PlayCircle,
  Wand2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { useClubs, useClubOverlayEditor } from "@/hooks/use-clubs";
import {
  buildEnrichmentPlan,
  listUnseenCities,
  type EnrichmentPlan,
  type EnrichmentRow,
} from "@/lib/enrich-from-padel-zone";
import { clearAllPatches, isOverlayEditorEnabled } from "@/data/club-overlay";
import { cn } from "@/lib/utils";

const TONE_BY_CONFIDENCE = {
  confident: "border-primary/40 bg-primary/5 text-primary",
  ambiguous: "border-warning/40 bg-warning/10 text-foreground",
  unmatched: "border-destructive/40 bg-destructive/10 text-destructive",
} as const;

const LABEL_BY_CONFIDENCE = {
  confident: "התאמה בטוחה",
  ambiguous: "התאמה אפשרית",
  unmatched: "לא נמצאה התאמה",
} as const;

const ICON_BY_CONFIDENCE = {
  confident: CheckCircle2,
  ambiguous: HelpCircle,
  unmatched: XCircle,
} as const;

export default function DevEnrichPage() {
  const allowed = isOverlayEditorEnabled();
  const { data: clubs = [], isLoading, isError, refetch } = useClubs();
  const { patchClub } = useClubOverlayEditor();
  const [plan, setPlan] = useState<EnrichmentPlan | null>(null);
  const [running, setRunning] = useState(false);

  const unseenCities = useMemo(
    () => (plan ? listUnseenCities(clubs, plan.rows) : []),
    [clubs, plan],
  );

  if (!allowed) {
    return <Navigate to="/" replace />;
  }

  const handleDryRun = () => {
    setRunning(true);
    try {
      const result = buildEnrichmentPlan(clubs);
      setPlan(result);
      toast.success(
        `הופק דו״ח התאמה: ${result.totals.confident} בטוחות, ${result.totals.ambiguous} מעורפלות, ${result.totals.unmatched} ללא התאמה.`,
      );
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בהפקת דו״ח. בדוק את הקונסול.");
    } finally {
      setRunning(false);
    }
  };

  const handleApplyConfident = () => {
    if (!plan) return;
    const confident = plan.rows.filter((row) => row.confidence === "confident" && row.patch);
    if (confident.length === 0) {
      toast.message("אין התאמות בטוחות להחיל.");
      return;
    }
    for (const row of confident) {
      if (row.matchedClub && row.patch) {
        patchClub(row.matchedClub.id, row.patch);
      }
    }
    toast.success(`הוחלו ${confident.length} עדכונים על ה-Overlay המקומי.`);
  };

  const handleExportJson = () => {
    if (!plan) return;
    const blob = new Blob([JSON.stringify(plan, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `padel-zone-enrichment-${plan.generatedAt.replace(/[:.]/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearOverlay = () => {
    clearAllPatches();
    toast.success("ה-Overlay המקומי נוקה");
  };

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.12),transparent_28rem)] p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 ps-0 text-muted-foreground hover:text-foreground"
          asChild
        >
          <Link to="/">
            <ArrowRight className="h-4 w-4" />
            חזרה לדף הבית
          </Link>
        </Button>

        <header className="glass-panel rounded-3xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
            דמו · מצב פיתוח
          </p>
          <h1 className="font-rubik text-2xl font-semibold">
            העשרת מידע מ-Padel Zone
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            הריצו דו״ח התאמה (Dry-run) בין רשימת המועדונים אצלנו ל-snapshot של עמוד אינדקס המגרשים ב-Padel Zone.
            ההחלה מתבצעת רק על ה-Overlay המקומי בדפדפן — לא נכתב דבר ל-Supabase. כתיבה אמיתית תתבצע בעתיד דרך סקריפט מנהל
            מבוקר.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={handleDryRun} disabled={running || isLoading}>
              {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
              הרצת Dry-run
            </Button>
            <Button
              variant="secondary"
              onClick={handleApplyConfident}
              disabled={!plan || plan.totals.confident === 0}
            >
              <Wand2 className="h-4 w-4" />
              החל התאמות בטוחות ל-Overlay
            </Button>
            <Button variant="outline" onClick={handleExportJson} disabled={!plan}>
              <Download className="h-4 w-4" />
              ייצוא JSON
            </Button>
            <Button variant="ghost" onClick={handleClearOverlay}>
              ניקוי Overlay
            </Button>
            {isError && (
              <Button variant="outline" onClick={() => refetch()}>
                <AlertTriangle className="h-4 w-4" />
                נסיון נוסף לטעון מועדונים
              </Button>
            )}
          </div>
        </header>

        {plan && (
          <section className="grid gap-3 sm:grid-cols-4">
            <Stat label="מקורות ב-snapshot" value={plan.totals.sources} tone="muted" />
            <Stat label="התאמות בטוחות" value={plan.totals.confident} tone="primary" />
            <Stat label="התאמות מעורפלות" value={plan.totals.ambiguous} tone="warning" />
            <Stat label="ללא התאמה" value={plan.totals.unmatched} tone="destructive" />
          </section>
        )}

        {plan && unseenCities.length > 0 && (
          <section className="glass-panel flex flex-wrap items-center gap-2 rounded-2xl border border-border/70 p-3 text-xs text-muted-foreground">
            <Info className="h-4 w-4 text-primary" />
            <span>ערים שמופיעות ב-Padel Zone אך לא ברשימה הנוכחית:</span>
            {unseenCities.map((city) => (
              <span key={city} className="rounded-full bg-muted/40 px-2 py-0.5">
                {city}
              </span>
            ))}
          </section>
        )}

        {!plan && (
          <p className="text-sm text-muted-foreground">
            הריצו את ה-dry-run כדי לראות איזה מועדונים יותאמו, אילו שדות ישתנו ובאיזו רמת ביטחון.
          </p>
        )}

        {plan && (
          <section className="space-y-3">
            {plan.rows.map((row) => (
              <EnrichmentRowCard key={row.source.sourceUrl} row={row} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "muted" | "primary" | "warning" | "destructive";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-3",
        tone === "primary" && "border-primary/30 bg-primary/5",
        tone === "warning" && "border-warning/40 bg-warning/10",
        tone === "destructive" && "border-destructive/40 bg-destructive/10",
        tone === "muted" && "border-border/70 bg-card",
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="font-rubik text-2xl font-semibold">{value}</p>
    </div>
  );
}

function EnrichmentRowCard({ row }: { row: EnrichmentRow }) {
  const tone = TONE_BY_CONFIDENCE[row.confidence];
  const Icon = ICON_BY_CONFIDENCE[row.confidence];

  return (
    <article className={cn("glass-panel rounded-2xl border p-3", tone)}>
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{row.source.name}</p>
          <p className="text-xs text-muted-foreground">{row.source.address}</p>
          <a
            href={row.source.sourceUrl}
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className="text-[11px] text-primary hover:underline"
          >
            {row.source.sourceUrl}
          </a>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-background/80 px-2 py-0.5 text-[11px] font-medium">
          <Icon className="h-3.5 w-3.5" />
          {LABEL_BY_CONFIDENCE[row.confidence]}
        </span>
      </header>

      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border border-border/60 bg-background/40 p-2 text-xs">
          <p className="mb-1 font-medium text-muted-foreground">מועדון מתאים אצלנו</p>
          {row.matchedClub ? (
            <p>
              <Link to={`/clubs/${row.matchedClub.id}`} className="text-primary hover:underline">
                {row.matchedClub.name}
              </Link>
              <span className="text-muted-foreground"> · {row.matchedClub.city}</span>
            </p>
          ) : (
            <p className="text-muted-foreground">לא נמצא.</p>
          )}
          {row.inferredProviderName && (
            <p className="mt-1 text-muted-foreground">
              ספק משוער מהשם: <span className="text-foreground">{row.inferredProviderName}</span>
            </p>
          )}
        </div>

        <div className="rounded-lg border border-border/60 bg-background/40 p-2 text-xs">
          <p className="mb-1 font-medium text-muted-foreground">שינויים מוצעים</p>
          {row.fieldDiffs.length === 0 ? (
            <p className="text-muted-foreground">
              {row.matchedClub ? "אין שינויים נדרשים." : "אין מועדון להחיל עליו."}
            </p>
          ) : (
            <ul className="space-y-1">
              {row.fieldDiffs.map((diff) => (
                <li key={diff.field as string}>
                  <span className="font-medium">{diff.field as string}</span>
                  : <span className="text-muted-foreground">{formatValue(diff.before)}</span>
                  <span className="px-1">→</span>
                  <span dir="ltr">{formatValue(diff.after)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {row.alternatives.length > 0 && row.confidence !== "confident" && (
        <details className="mt-2 rounded-lg border border-border/60 bg-background/30 p-2 text-[11px]">
          <summary className="cursor-pointer text-muted-foreground">
            מועמדים נוספים ({row.alternatives.length})
          </summary>
          <ul className="mt-1 space-y-0.5">
            {row.alternatives.map((alt) => (
              <li key={alt.id} className="flex justify-between gap-2">
                <span>{alt.name}</span>
                <span className="text-muted-foreground">{alt.score.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}

function formatValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}
