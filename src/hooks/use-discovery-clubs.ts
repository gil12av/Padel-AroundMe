import { useMemo } from "react";
import { useClubs } from "@/hooks/use-clubs";
import { getDistanceKm, isClubOpenNow, type Coordinates } from "@/lib/geo";
import { buildBookingCta, resolveBookingProvider } from "@/lib/booking";
import type { BookingProvider } from "@/domain/booking-provider";
import type {
  ClubWithMeta,
  DiscoveryFilters,
} from "@/components/discovery/types";

type UseDiscoveryClubsArgs = {
  filters: DiscoveryFilters;
  origin: Coordinates;
};

type UseDiscoveryClubsResult = {
  items: ClubWithMeta[];
  cities: string[];
  operators: string[];
  providers: BookingProvider[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
};

// Centralizes the discovery pipeline so HomePage stays declarative and the
// derivation logic can be unit-tested in isolation. Decoration (distance +
// openNow + provider/cta), filtering, and sorting all happen here;
// consumers only pass in the active filters and the user's reference
// coordinate.
export function useDiscoveryClubs({
  filters,
  origin,
}: UseDiscoveryClubsArgs): UseDiscoveryClubsResult {
  const { data: clubs = [], isLoading, isError, error, refetch } = useClubs();

  const cities = useMemo(
    () => [...new Set(clubs.map((club) => club.city))].sort(),
    [clubs],
  );
  const operators = useMemo(
    () => [...new Set(clubs.map((club) => club.operator))].sort(),
    [clubs],
  );

  // Build full decorated rows once. Filtering then only narrows what is
  // rendered; the decorated copy is reused for the "nearest best" strip
  // so we don't recompute provider lookups per-row twice.
  const decorated = useMemo<ClubWithMeta[]>(() => {
    return clubs.map((club) => {
      const resolved = resolveBookingProvider(club);
      const bookingCta = buildBookingCta(club, resolved);
      return {
        club,
        distanceKm: getDistanceKm(origin, { lat: club.lat, lng: club.lng }),
        openNow: isClubOpenNow(club),
        provider: resolved.provider,
        bookingCta,
        hasBookableLink:
          (bookingCta.intent === "app" || bookingCta.intent === "website") &&
          Boolean(bookingCta.href),
      };
    });
  }, [clubs, origin]);

  // Providers actually present in the data, deduped and sorted by name.
  // Drives the dynamic provider filter dropdown instead of hardcoding it
  // in the UI.
  const providers = useMemo<BookingProvider[]>(() => {
    const byId = new Map<string, BookingProvider>();
    for (const { provider } of decorated) {
      if (!byId.has(provider.id)) byId.set(provider.id, provider);
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, "he"));
  }, [decorated]);

  const items = useMemo<ClubWithMeta[]>(() => {
    return decorated
      .filter(({ club, provider, openNow, distanceKm, hasBookableLink }) => {
        if (filters.city !== "all" && club.city !== filters.city) return false;
        if (filters.operator !== "all" && club.operator !== filters.operator)
          return false;
        if (
          filters.bookingProviderId !== "all" &&
          provider.id !== filters.bookingProviderId
        ) {
          return false;
        }
        if (filters.openNowOnly && !openNow) return false;
        if (filters.bookableOnly && !hasBookableLink) return false;
        // When the user has pinned a specific city, distance is irrelevant —
        // they want to see every club in that city regardless of how far it is
        // from the current (or default) reference point.
        const cityPinned = filters.city !== "all";
        return (
          cityPinned ||
          !Number.isFinite(distanceKm) ||
          distanceKm <= filters.maxDistanceKm
        );
      })
      .sort((a, b) => {
        const aDistance = Number.isFinite(a.distanceKm) ? a.distanceKm : Number.POSITIVE_INFINITY;
        const bDistance = Number.isFinite(b.distanceKm) ? b.distanceKm : Number.POSITIVE_INFINITY;
        return aDistance - bDistance;
      });
  }, [decorated, filters]);

  return {
    items,
    cities,
    operators,
    providers,
    isLoading,
    isError,
    error,
    refetch: () => {
      void refetch();
    },
  };
}
