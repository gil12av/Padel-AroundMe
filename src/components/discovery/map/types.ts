// Shape that any discovery-map implementation must accept.
//
// Today there is one implementation (`DiscoveryMap.tsx`, Leaflet-based).
// Swapping to MapLibre / Google Maps later is a 1-file rewrite that
// implements this contract — pages do not change.

import type { ClubWithMeta } from "@/components/discovery/types";
import type { Coordinates } from "@/lib/geo";

export type MapAdapterProps = {
  clubs: ClubWithMeta[];
  selectedClubId?: string;
  referenceCoords: Coordinates;
  /** The city currently selected in the filters ("all" means no city filter). */
  activeCity: string;
  /** True once the user has granted geo permission and real coords are active. */
  usingGeo: boolean;
  onSelectClub: (id: string) => void;
};
