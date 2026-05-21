import { AppWindow, BadgeCheck, Globe, HelpCircle, Phone } from "lucide-react";
import type { BookingProvider } from "@/domain/booking-provider";
import type { BookingConfidence } from "@/domain/booking-provider";
import { cn } from "@/lib/utils";

type Props = {
  provider: BookingProvider;
  confidence?: BookingConfidence;
  size?: "sm" | "md";
  withLabel?: boolean;
  className?: string;
};

function getIcon(provider: BookingProvider) {
  switch (provider.type) {
    case "app":
      return AppWindow;
    case "website":
      return Globe;
    case "phone":
      return Phone;
    default:
      return HelpCircle;
  }
}

export default function ProviderBadge({
  provider,
  confidence,
  size = "sm",
  withLabel = true,
  className,
}: Props) {
  const Icon = getIcon(provider);
  const isUnknown = provider.type === "unknown";

  return (
    <span
      title={provider.notes ?? provider.name}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        isUnknown
          ? "border-border/70 bg-muted/40 text-muted-foreground"
          : "border-primary/30 bg-primary/10 text-primary",
        className,
      )}
    >
      {provider.logoUrl ? (
        <img
          src={provider.logoUrl}
          alt=""
          className={cn(
            "rounded-sm object-cover",
            size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
          )}
          loading="lazy"
        />
      ) : (
        <Icon className={cn(size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5")} />
      )}
      {withLabel && <span>{provider.name}</span>}
      {confidence === "verified" && (
        <BadgeCheck
          aria-label="מאומת"
          className={cn(
            "text-primary",
            size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5",
          )}
        />
      )}
    </span>
  );
}
