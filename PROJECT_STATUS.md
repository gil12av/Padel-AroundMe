# Project Status

## Current Phase

MVP foundation (public discovery website) — architecture hardening pass complete.

## Completed

- Clean RTL scaffold with reusable UI layer
- Supabase-aligned club domain model
- Map-first homepage with interactive markers
- Discovery filters and responsive list/map UX
- Loading and empty states
- Admin add-club flow wired through Supabase service
- Domain types extracted to `src/domain/club.ts`
- Formal `ClubsRepository` interface with a Supabase implementation in `src/data/clubs-repository.ts`
- `useDiscoveryClubs` hook centralizes the discovery pipeline
- Map re-centers correctly on geolocation change (`MapController`)
- Leaflet marker icons self-hosted (no more unpkg dependency)
- React Query global defaults (staleTime, retry, no refetchOnWindowFocus)
- Top-level `ErrorBoundary`
- Hebrew weekday labels in club detail page
- Geolocation hint on the homepage when origin is the default Tel Aviv center
- `MapAdapterProps` contract co-located with `DiscoveryMap` for future map-library swap
- Supabase schema and seed SQL added under `supabase/`
- Unit tests for `geo` and `clubsRepository` (vitest)
- `typecheck` and `test` npm scripts

## Next Phase

1. Add admin authentication / RLS write policy for trusted club management
2. Add geocoding so admin add-club doesn't need manual lat/lng
3. Refine SEO and social metadata for public launch
4. Add analytics and error monitoring (wire into ErrorBoundary)
5. Server-side filter / pagination once club count grows past a few hundred

## Notes

- Club data is loaded from Supabase using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Distance filtering uses Tel Aviv center as the default reference. Homepage shows a banner when geolocation has not been granted.
- `src/lib/clubs-merge.ts` is now a deprecated compatibility shim that delegates to `clubsRepository`. Remove once no other surface imports from it.
- `tsconfig.app.json` excludes `__tests__` directories so `npm run typecheck` works without vitest installed; vitest provides its own type environment.
