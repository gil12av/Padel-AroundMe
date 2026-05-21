// Tiny presentational helper for surfacing the App Store / Google Play
// links that a BookingProvider exposes.
//
// It is rendered only when the resolved provider actually has at least
// one store URL — falling back to nothing (instead of an empty row)
// keeps the booking provider card clean for providers with no public
// store presence yet (e.g. operator-internal apps).

import { Apple, Smartphone } from "lucide-react";
import type { BookingProvider } from "@/domain/booking-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  provider: BookingProvider;
  size?: "sm" | "default";
  className?: string;
};

export default function AppStoreButtons({
  provider,
  size = "sm",
  className,
}: Props) {
  const hasAppStore = Boolean(provider.appStoreUrl);
  const hasPlayStore = Boolean(provider.playStoreUrl);
  if (!hasAppStore && !hasPlayStore) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-[11px] font-medium text-muted-foreground">
        להורדה:
      </span>
      {hasAppStore && (
        <Button
          asChild
          variant="outline"
          size={size}
          className="h-8 gap-1.5 rounded-full px-3"
        >
          <a
            href={provider.appStoreUrl as string}
            target="_blank"
            rel="noreferrer"
            aria-label={`הורד את ${provider.name} מ-App Store`}
          >
            <Apple className="h-3.5 w-3.5" />
            App Store
          </a>
        </Button>
      )}
      {hasPlayStore && (
        <Button
          asChild
          variant="outline"
          size={size}
          className="h-8 gap-1.5 rounded-full px-3"
        >
          <a
            href={provider.playStoreUrl as string}
            target="_blank"
            rel="noreferrer"
            aria-label={`הורד את ${provider.name} מ-Google Play`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Google Play
          </a>
        </Button>
      )}
    </div>
  );
}
