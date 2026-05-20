import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clubsRepository } from "@/data/clubs-repository";
import type { NewPadelClub, PadelClub } from "@/domain/club";

const clubsKey = ["clubs"] as const;

export function useClubs() {
  return useQuery({
    queryKey: clubsKey,
    queryFn: () => clubsRepository.listClubs(),
  });
}

export function useClub(id: string | undefined) {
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
