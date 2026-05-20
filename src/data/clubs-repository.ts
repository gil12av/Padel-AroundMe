// ClubsRepository — the formal seam between the UI/data hooks and any
// concrete data source.
//
// The UI goes through `useClubs` / `useClub` / `useAddAdminClub`, which call
// the repository singleton exported here. Supabase is now the production
// source of truth; mock data lives only in dev-only seed fixtures.

import type { NewPadelClub, PadelClub } from "@/domain/club";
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
    return getClubs();
  }

  async getClubById(id: string): Promise<PadelClub | undefined> {
    return getClubById(id);
  }

  async getClubBySlug(slug: string): Promise<PadelClub | undefined> {
    return getClubBySlug(slug);
  }

  async addClub(club: NewPadelClub): Promise<PadelClub> {
    return createClub(club);
  }
}

export const clubsRepository: ClubsRepository = new SupabaseClubsRepository();
