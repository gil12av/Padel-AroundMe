// Dev-only edit dialog for tweaking a club's booking-related fields and
// a few basic details locally, through the overlay layer.
//
// IMPORTANT: This is intentionally NOT a real admin form. It writes only
// to localStorage via `useClubOverlayEditor`, never to Supabase. The
// trigger is hidden behind `isOverlayEditorEnabled()` so production
// builds do not expose it unless a deliberate localStorage flag is set.

import { useEffect, useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { listBookingProviders } from "@/data/booking-providers";
import { useClubOverlayEditor } from "@/hooks/use-clubs";
import { getClubPatch } from "@/data/club-overlay";
import type {
  ClubOpeningHours,
  PadelClub,
  WeekdayKey,
} from "@/domain/club";
import type { BookingConfidence } from "@/domain/booking-provider";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  club: PadelClub;
  onClose: () => void;
};

const WEEKDAYS: WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const WEEKDAY_LABELS: Record<WeekdayKey, string> = {
  sun: "ראשון",
  mon: "שני",
  tue: "שלישי",
  wed: "רביעי",
  thu: "חמישי",
  fri: "שישי",
  sat: "שבת",
};

const CONFIDENCES: BookingConfidence[] = ["verified", "manual", "unknown"];
const CONFIDENCE_LABELS: Record<BookingConfidence, string> = {
  verified: "מאומת",
  manual: "ידני / לא מאומת",
  unknown: "לא ידוע",
};

type FormState = {
  bookingProviderId: string;
  bookingUrl: string;
  bookingDeepLinkUrl: string;
  phone: string;
  courtCount: string;
  bookingConfidence: BookingConfidence;
  openingHours: ClubOpeningHours;
};

function toForm(club: PadelClub): FormState {
  return {
    bookingProviderId: club.bookingProviderId ?? "",
    bookingUrl: club.bookingUrl === "https://example.com" ? "" : club.bookingUrl,
    bookingDeepLinkUrl: club.bookingDeepLinkUrl ?? "",
    phone: club.phone === "לא זמין" ? "" : club.phone,
    courtCount: String(club.courtCount ?? 0),
    bookingConfidence: club.bookingConfidence ?? "manual",
    openingHours: club.openingHours,
  };
}

export default function ClubEditDialog({ open, club, onClose }: Props) {
  const { patchClub, revertClub } = useClubOverlayEditor();
  const [form, setForm] = useState<FormState>(() => toForm(club));
  const [submitting, setSubmitting] = useState(false);

  // Re-sync the form whenever the dialog is reopened against a club that
  // may have changed underneath (e.g. another overlay write happened).
  useEffect(() => {
    if (open) setForm(toForm(club));
  }, [open, club]);

  // Recompute whenever the dialog opens (caller controls `open`) so we
  // pick up overlay edits made elsewhere. The lint rule is happy as long
  // as `open` is part of the dependency list it can see.
  const hasPatch = useMemo(() => {
    if (!open) return false;
    return Boolean(getClubPatch(club.id));
  }, [club.id, open]);

  if (!open) return null;

  const setOpeningHours = (day: WeekdayKey, partial: Partial<ClubOpeningHours[WeekdayKey]>) => {
    setForm((prev) => ({
      ...prev,
      openingHours: {
        ...prev.openingHours,
        [day]: { ...prev.openingHours[day], ...partial },
      },
    }));
  };

  const handleSave = () => {
    setSubmitting(true);
    try {
      const courtNum = Number.parseInt(form.courtCount, 10);
      patchClub(club.id, {
        bookingProviderId: form.bookingProviderId || null,
        bookingUrl: form.bookingUrl.trim() || undefined,
        bookingDeepLinkUrl: form.bookingDeepLinkUrl.trim() || null,
        phone: form.phone.trim() || undefined,
        courtCount: Number.isFinite(courtNum) && courtNum >= 0 ? courtNum : club.courtCount,
        bookingConfidence: form.bookingConfidence,
        bookingLastVerifiedAt:
          form.bookingConfidence === "verified" ? new Date().toISOString() : null,
        openingHours: form.openingHours,
      });
      toast.success("השינויים נשמרו מקומית (Overlay)");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevert = () => {
    revertClub(club.id);
    toast.success("השינויים המקומיים בוטלו");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="עריכת מידע על המועדון"
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-background/70 backdrop-blur-sm md:items-center"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-2xl md:rounded-3xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
              דמו · מצב פיתוח
            </p>
            <h2 className="font-rubik text-xl font-semibold">עריכת מידע על המועדון</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              השינויים נשמרים בדפדפן בלבד (Overlay מקומי). אינם נכתבים ל-Supabase.
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="סגירה">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ספק הזמנות">
            <select
              value={form.bookingProviderId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, bookingProviderId: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            >
              <option value="">לא הוגדר</option>
              {listBookingProviders().map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="רמת ביטחון בספק">
            <select
              value={form.bookingConfidence}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  bookingConfidence: e.target.value as BookingConfidence,
                }))
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            >
              {CONFIDENCES.map((value) => (
                <option key={value} value={value}>
                  {CONFIDENCE_LABELS[value]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="קישור להזמנה">
            <Input
              value={form.bookingUrl}
              dir="ltr"
              placeholder="https://..."
              onChange={(e) =>
                setForm((prev) => ({ ...prev, bookingUrl: e.target.value }))
              }
            />
          </Field>

          <Field label="Deep link / קישור באפליקציה">
            <Input
              value={form.bookingDeepLinkUrl}
              dir="ltr"
              placeholder="https://..."
              onChange={(e) =>
                setForm((prev) => ({ ...prev, bookingDeepLinkUrl: e.target.value }))
              }
            />
          </Field>

          <Field label="טלפון">
            <Input
              value={form.phone}
              dir="ltr"
              placeholder="03-0000000"
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          </Field>

          <Field label="מספר מגרשים">
            <Input
              type="number"
              min={0}
              step={1}
              value={form.courtCount}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, courtCount: e.target.value }))
              }
            />
          </Field>
        </div>

        <div className="mt-5 space-y-2">
          <p className="text-sm font-medium">שעות פעילות</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {WEEKDAYS.map((day) => {
              const hours = form.openingHours[day];
              return (
                <div
                  key={day}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg border border-border bg-background/45 px-3 py-2 text-sm",
                    hours.isClosed && "opacity-60",
                  )}
                >
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={hours.isClosed === true}
                      onChange={(e) => setOpeningHours(day, { isClosed: e.target.checked })}
                      className="h-3.5 w-3.5"
                    />
                    <span className="text-xs">סגור</span>
                  </label>
                  <span className="text-xs font-medium">{WEEKDAY_LABELS[day]}</span>
                  <div className="flex items-center gap-1">
                    <Input
                      type="time"
                      value={hours.open}
                      onChange={(e) => setOpeningHours(day, { open: e.target.value })}
                      disabled={hours.isClosed}
                      className="h-8 w-[88px] text-xs"
                    />
                    <span className="text-muted-foreground">–</span>
                    <Input
                      type="time"
                      value={hours.close}
                      onChange={(e) => setOpeningHours(day, { close: e.target.value })}
                      disabled={hours.isClosed}
                      className="h-8 w-[88px] text-xs"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <Textarea
          className="mt-5 hidden"
          aria-hidden
          tabIndex={-1}
          value=""
          onChange={() => undefined}
        />

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {hasPatch && (
            <Button variant="ghost" size="sm" onClick={handleRevert} disabled={submitting}>
              איפוס שינויים מקומיים
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
            ביטול
          </Button>
          <Button size="sm" onClick={handleSave} disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            שמירה מקומית
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
