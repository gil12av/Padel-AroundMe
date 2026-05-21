// ClubsRepository — the formal seam between the UI/data hooks and any
// concrete data source.
//
// The UI goes through `useClubs` / `useClub` / `useAddAdminClub`, which call
// the repository singleton exported here. Supabase is now the production
// source of truth; mock data lives only in dev-only seed fixtures.
//
// Reads also pass through the local overlay (`src/data/club-overlay.ts`)
// so dev/demo edits and staged enrichment patches show up immediately in
// the UI without touching Supabase.

import type { NewPadelClub, PadelClub } from "@/domain/club";
import {
  applyOverlayToClub,
  applyOverlayToClubs,
} from "@/data/club-overlay";
import {
  createClub,
  getClubById,
  getClubBySlug,
  getClubs,
} from "@/services/clubsService";

export interface ClubsRepository {
  listClubs(): Promise<PadelClub[]>;
  getClubById(id: string): Promise<PadelClub | undefined>;
  getClubBySlug(slug: string): Promise<PadelClub | undefined>;
  addClub(club: NewPadelClub): Promise<PadelClub>;
}

class SupabaseClubsRepository implements ClubsRepository {
  async listClubs(): Promise<PadelClub[]> {
    const clubs = await getClubs();
    return applyOverlayToClubs(clubs);
  }

  async getClubById(id: string): Promise<PadelClub | undefined> {
    const club = await getClubById(id);
    return club ? applyOverlayToClub(club) : undefined;
  }

  async getClubBySlug(slug: string): Promise<PadelClub | undefined> {
    const club = await getClubBySlug(slug);
    return club ? applyOverlayToClub(club) : undefined;
  }

  async addClub(club: NewPadelClub): Promise<PadelClub> {
    return createClub(club);
  }
}

export const clubsRepository: ClubsRepository = new SupabaseClubsRepository();
