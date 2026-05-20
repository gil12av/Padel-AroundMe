import { useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAddAdminClub } from "@/hooks/use-clubs";
import type { NewPadelClub } from "@/domain/club";

const MAX_PHOTOS = 6;
const MAX_BYTES_PER_PHOTO = 900_000;
const FALLBACK_LAT = 32.0853;
const FALLBACK_LNG = 34.7818;
const DEMO_BLOCKED_MESSAGE =
  "מצב הדגמה: שמירת מועדון תהיה זמינה לאחר חיבור הרשאות מנהל מהאפליקציה הראשית.";
const DEMO_BLOCKED_TECHNICAL_DETAIL =
  "Supabase RLS blocked insert. Admin write policy is not configured yet.";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

export default function AddClubPage() {
  const nameFieldId = useId();
  const cityFieldId = useId();
  const addressFieldId = useId();
  const operatorFieldId = useId();
  const phoneFieldId = useId();
  const bookingFieldId = useId();
  const locationFieldId = useId();
  const courtsFieldId = useId();
  const availabilityFieldId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const addClub = useAddAdminClub();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [operator, setOperator] = useState("");
  const [phone, setPhone] = useState("");
  const [bookingUrl, setBookingUrl] = useState("");
  const [location, setLocation] = useState("");
  const [courtCount, setCourtCount] = useState("4");
  const [availability, setAvailability] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const onPickFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    const incoming = [...list];
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) {
      toast.error(`עד ${MAX_PHOTOS} תמונות`);
      return;
    }
    const slice = incoming.slice(0, room);
    const nextUrls: string[] = [];
    for (const file of slice) {
      if (!file.type.startsWith("image/")) {
        toast.error("נא להעלות קבצי תמונה בלבד");
        continue;
      }
      if (file.size > MAX_BYTES_PER_PHOTO) {
        toast.error(`הקובץ ${file.name} גדול מדי (מקס׳ ~${Math.round(MAX_BYTES_PER_PHOTO / 1000)}KB)`);
        continue;
      }
      try {
        nextUrls.push(await readFileAsDataUrl(file));
      } catch {
        toast.error("לא ניתן לקרוא את הקובץ");
      }
    }
    if (nextUrls.length) setPhotos((p) => [...p, ...nextUrls]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCity = city.trim();
    const trimmedAddress = address.trim();
    const trimmedOperator = operator.trim();
    const trimmedPhone = phone.trim();
    const trimmedBookingUrl = bookingUrl.trim();
    const trimmedLocation = location.trim();
    const courtsNum = Number.parseInt(courtCount, 10);
    setSubmitError(null);

    if (!trimmedName) {
      toast.error("נא למלא את שם המועדון");
      return;
    }
    if (!trimmedCity) {
      toast.error("נא למלא את העיר");
      return;
    }
    if (!trimmedAddress) {
      toast.error("נא למלא כתובת");
      return;
    }
    if (!trimmedLocation) {
      toast.error("נא למלא את המיקום");
      return;
    }
    if (!Number.isFinite(courtsNum) || courtsNum < 1) {
      toast.error("מספר מגרשים חייב להיות לפחות 1");
      return;
    }

    const trimmedAvailability = availability.trim();
    let shortDescription = `מיקום מדווח: ${trimmedLocation}.`;
    if (trimmedAvailability) shortDescription = trimmedAvailability.slice(0, 200);

    const club: NewPadelClub = {
      name: trimmedName,
      city: trimmedCity,
      address: trimmedAddress,
      courtCount: courtsNum,
      lat: FALLBACK_LAT,
      lng: FALLBACK_LNG,
      operator: trimmedOperator || "נוסף ידנית",
      phone: trimmedPhone || "לא זמין",
      bookingUrl: trimmedBookingUrl || "https://example.com",
      shortDescription,
      images: photos.length ? photos : [],
      openingHours: {
        sun: { open: "08:00", close: "22:00" },
        mon: { open: "08:00", close: "22:00" },
        tue: { open: "08:00", close: "22:00" },
        wed: { open: "08:00", close: "22:00" },
        thu: { open: "08:00", close: "22:00" },
        fri: { open: "08:00", close: "16:00" },
        sat: { open: "09:00", close: "22:00" },
      },
    };

    setBusy(true);
    try {
      const id = await addClub.mutateAsync(club);
      toast.success("המועדון נשמר ב-Supabase");
      navigate(`/clubs/${id}`, { replace: true });
    } catch (err) {
      console.error(err);
      setSubmitError(DEMO_BLOCKED_TECHNICAL_DETAIL);
      toast.error(DEMO_BLOCKED_MESSAGE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-xl space-y-6">
        <Button variant="ghost" size="sm" className="gap-1 ps-0 text-muted-foreground hover:text-foreground" asChild>
          <Link to="/clubs">
            <ArrowRight className="h-4 w-4" />
            חזרה למועדונים
          </Link>
        </Button>

        <div className="glass-panel rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Demo admin flow</p>
          <p>
            In production, only authorized admins from the main app will be allowed to add or edit clubs.
          </p>
        </div>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="text-xl">הוספת מועדון (מנהל)</CardTitle>
            <CardDescription>
              הטופס שומר ל-Supabase. כתיבה צריכה להיות מוגבלת במדיניות RLS לחשבון מנהל.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form id="add-club-form" onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor={nameFieldId} className="text-sm font-medium text-foreground">
                  שם המועדון
                </label>
                <Input
                  id={nameFieldId}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="לדוגמה: פאדל רמת גן"
                  autoComplete="organization"
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor={cityFieldId} className="text-sm font-medium text-foreground">
                  עיר
                </label>
                <Input id={cityFieldId} value={city} onChange={(e) => setCity(e.target.value)} placeholder="תל אביב" dir="rtl" />
              </div>

              <div className="space-y-2">
                <label htmlFor={addressFieldId} className="text-sm font-medium text-foreground">
                  כתובת מלאה
                </label>
                <Input
                  id={addressFieldId}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="רחוב ומספר"
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor={locationFieldId} className="text-sm font-medium text-foreground">
                  מיקום כללי
                </label>
                <Input
                  id={locationFieldId}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="עיר / כתובת / אזור"
                  dir="rtl"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor={operatorFieldId} className="text-sm font-medium text-foreground">
                  מפעיל
                </label>
                <Input
                  id={operatorFieldId}
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  placeholder="שם הרשת / גוף מפעיל"
                  dir="rtl"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor={phoneFieldId} className="text-sm font-medium text-foreground">
                    טלפון
                  </label>
                  <Input
                    id={phoneFieldId}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03-0000000"
                    dir="rtl"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor={bookingFieldId} className="text-sm font-medium text-foreground">
                    קישור הזמנה
                  </label>
                  <Input
                    id={bookingFieldId}
                    value={bookingUrl}
                    onChange={(e) => setBookingUrl(e.target.value)}
                    placeholder="https://..."
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor={courtsFieldId} className="text-sm font-medium text-foreground">
                  מספר מגרשים
                </label>
                <Input
                  id={courtsFieldId}
                  type="number"
                  min={1}
                  step={1}
                  value={courtCount}
                  onChange={(e) => setCourtCount(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor={availabilityFieldId} className="text-sm font-medium text-foreground">
                  זמינות / שעות (אופציונלי)
                </label>
                <Textarea
                  id={availabilityFieldId}
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="לדוגמה: א׳–ה׳ 08:00–23:00, שישי עד הצהריים…"
                  dir="rtl"
                  rows={4}
                />
              </div>

              <div className="space-y-3">
                <span className="text-sm font-medium text-foreground">תמונות</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => void onPickFiles(e.target.files)}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={busy || photos.length >= MAX_PHOTOS}
                  >
                    <ImagePlus className="h-4 w-4" />
                    העלאת תמונות
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    עד {MAX_PHOTOS} תמונות · מקס׳ ~{Math.round(MAX_BYTES_PER_PHOTO / 1000)}KB לכל אחת
                  </span>
                </div>
                {photos.length > 0 && (
                  <ul className="flex flex-wrap gap-3 pt-1">
                    {photos.map((url, i) => (
                      <li key={`${url.slice(0, 48)}-${i}`} className="group relative">
                        <img
                          src={url}
                          alt=""
                          className="h-24 w-24 rounded-md border border-border object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(i)}
                          className="absolute -start-2 -top-2 rounded-full bg-destructive p-1.5 text-destructive-foreground shadow-md opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-100 md:opacity-100"
                          aria-label="מחיקת תמונה"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {submitError && (
                <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm text-foreground">
                  <p className="font-medium">{DEMO_BLOCKED_MESSAGE}</p>
                  <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                    {submitError}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Button type="submit" disabled={busy}>
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      שומרים…
                    </>
                  ) : (
                    "שמירת מועדון"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
