import { AppWindow, ExternalLink, HelpCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ButtonProps } from "@/components/ui/button";
import {
  type BookingCta as BookingCtaShape,
  buildBookingCta,
  resolveBookingProvider,
} from "@/lib/booking";
import type { PadelClub } from "@/domain/club";
import { cn } from "@/lib/utils";

type Props = Omit<ButtonProps, "asChild" | "children"> & {
  club: PadelClub;
  cta?: BookingCtaShape;
  hideDisabledFallback?: boolean;
};

function getIcon(intent: BookingCtaShape["intent"]) {
  switch (intent) {
    case "app":
      return AppWindow;
    case "phone":
      return Phone;
    case "website":
      return ExternalLink;
    default:
      return HelpCircle;
  }
}

export default function BookingCta({
  club,
  cta,
  className,
  size = "sm",
  variant,
  hideDisabledFallback = false,
  ...rest
}: Props) {
  const resolvedCta = cta ?? buildBookingCta(club, resolveBookingProvider(club));
  const Icon = getIcon(resolvedCta.intent);

  const resolvedVariant: ButtonProps["variant"] =
    variant ??
    (resolvedCta.intent === "app" || resolvedCta.intent === "website"
      ? "default"
      : resolvedCta.intent === "phone"
        ? "secondary"
        : "outline");

  if (!resolvedCta.href) {
    if (hideDisabledFallback) return null;
    return (
      <Button
        type="button"
        size={size}
        variant="outline"
        disabled
        className={cn("h-8 rounded-full px-3", className)}
        title="אין מידע זמין על אופן ההזמנה במועדון זה"
      >
        <Icon className="h-3.5 w-3.5" />
        {resolvedCta.label}
      </Button>
    );
  }

  return (
    <Button
      asChild
      size={size}
      variant={resolvedVariant}
      className={cn("h-8 rounded-full px-3", className)}
      {...rest}
    >
      <a
        href={resolvedCta.href}
        {...(resolvedCta.external
          ? { target: "_blank", rel: "noreferrer" }
          : {})}
        onClick={(event) => event.stopPropagation()}
      >
        <Icon className="h-3.5 w-3.5" />
        {resolvedCta.label}
      </a>
    </Button>
  );
}
