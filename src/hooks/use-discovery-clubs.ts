import { useMemo } from "react";
import { useClubs } from "@/hooks/use-clubs";
import { getDistanceKm, isClubOpenNow, type Coordinates } from "@/lib/geo";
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
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
};

// Centralizes the discovery pipeline so HomePage stays declarative and the
// derivation logic can be unit-tested in isolation. Decoration (distance +
// openNow), filtering, and sorting all happen here; consumers only pass in
// the active filters and the user's reference coordinate.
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

  const items = useMemo<ClubWithMeta[]>(() => {
    return clubs
      .map((club) => ({
        club,
        distanceKm: getDistanceKm(origin, { lat: club.lat, lng: club.lng }),
        openNow: isClubOpenNow(club),
      }))
      .filter(({ club, openNow, distanceKm }) => {
        if (filters.city !== "all" && club.city !== filters.city) return false;
        if (filters.operator !== "all" && club.operator !== filters.operator)
          return false;
        if (filters.openNowOnly && !openNow) return false;
        return !Number.isFinite(distanceKm) || distanceKm <= filters.maxDistanceKm;
      })
      .sort((a, b) => {
        const aDistance = Number.isFinite(a.distanceKm) ? a.distanceKm : Number.POSITIVE_INFINITY;
        const bDistance = Number.isFinite(b.distanceKm) ? b.distanceKm : Number.POSITIVE_INFINITY;
        return aDistance - bDistance;
      });
  }, [clubs, origin, filters]);

  return {
    items,
    cities,
    operators,
    isLoading,
    isError,
    error,
    refetch: () => {
      void refetch();
    },
  };
}
