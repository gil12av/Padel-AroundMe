// @deprecated — use `clubsRepository` from `@/data/clubs-repository`.
//
// This file used to be the informal repository for the discovery flow.
// It is kept only as a thin compatibility shim that delegates to the
// real repository, so that any straggling imports keep working until
// they are migrated.

import { clubsRepository } from "@/data/clubs-repository";
import type { PadelClub } from "@/domain/club";

export async function getMergedClubs(): Promise<PadelClub[]> {
  return clubsRepository.listClubs();
}

export async function findClubById(id: string): Promise<PadelClub | undefined> {
  return clubsRepository.getClubById(id);
}
