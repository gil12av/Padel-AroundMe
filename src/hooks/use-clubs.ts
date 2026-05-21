import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clubsRepository } from "@/data/clubs-repository";
import type { NewPadelClub, PadelClub } from "@/domain/club";
import {
  type ClubOverlayPatch,
  clearClubPatch,
  setClubPatch,
  subscribeToOverlay,
} from "@/data/club-overlay";

const clubsKey = ["clubs"] as const;

// React Query treats data as cached server state; when the local overlay
// changes we want the next read to be re-derived from cache + overlay.
// Marking the query as stale on overlay change does exactly that without
// hitting the network again.
function useOverlayInvalidation(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    return subscribeToOverlay(() => {
      queryClient.invalidateQueries({ queryKey: clubsKey });
    });
  }, [queryClient]);
}

export function useClubs() {
  useOverlayInvalidation();
  return useQuery({
    queryKey: clubsKey,
    queryFn: () => clubsRepository.listClubs(),
  });
}

export function useClub(id: string | undefined) {
  useOverlayInvalidation();
  return useQuery({
    queryKey: [...clubsKey, id],
    queryFn: async (): Promise<PadelClub | undefined> => {
      if (!id) return undefined;
      return clubsRepository.getClubById(id);
    },
    enabled: Boolean(id),
  });
}

export function useClubBySlug(slug: string | undefined) {
  useOverlayInvalidation();
  return useQuery({
    queryKey: [...clubsKey, "slug", slug],
    queryFn: async (): Promise<PadelClub | undefined> => {
      if (!slug) return undefined;
      return clubsRepository.getClubBySlug(slug);
    },
    enabled: Boolean(slug),
  });
}

export function useAddAdminClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (club: NewPadelClub) => {
      const saved = await clubsRepository.addClub(club);
      return saved.id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clubsKey });
    },
  });
}

// Dev/demo-only entry point for writing to the local overlay. Returns a
// pair of helpers so callers can apply or revert a patch from a UI form.
export function useClubOverlayEditor() {
  return {
    patchClub(clubId: string, patch: ClubOverlayPatch) {
      setClubPatch(clubId, patch);
    },
    revertClub(clubId: string) {
      clearClubPatch(clubId);
    },
  };
}
