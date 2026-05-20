# Padel Around Me

Public-facing RTL-first MVP foundation for discovering padel courts in Israel.

## Stack

- React + TypeScript + Vite
- Tailwind CSS design tokens
- React Router + React Query
- React Leaflet map experience
- Vitest for unit tests

## Run

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 8091
```

Then open `http://127.0.0.1:8091`.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript no-emit check (excludes test files)
- `npm run test` — run unit tests once
- `npm run test:watch` — vitest in watch mode

## MVP Capabilities

- Homepage opens with an Israel-focused interactive map
- Club markers + popups
- Discovery flow with list + map layout
- Filters: city, distance, operator, open now
- Club detail page with metadata, Hebrew weekday labels and links
- Supabase-backed club data behind a `ClubsRepository` interface
- Admin add-club form wired through Supabase (write access must be restricted with RLS)

## Architecture seams

- `src/domain/club.ts` — canonical domain types. Everything imports from here.
- `src/data/clubs-repository.ts` — `ClubsRepository` interface + Supabase-backed module singleton.
- `src/services/clubsService.ts` — Supabase queries and row-to-domain mapping.
- `src/hooks/use-clubs.ts` / `src/hooks/use-discovery-clubs.ts` — only data entry points the UI uses.
- `src/components/discovery/map/types.ts` + `DiscoveryMap.tsx` — the only file that touches Leaflet. Implements `MapAdapterProps`; swap the implementation to change map libraries.

## Not in scope yet

- Authentication
- Provider sync / polling
- Real-time availability
- Booking integrations
