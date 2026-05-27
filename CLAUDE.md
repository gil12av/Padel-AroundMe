# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev                          # start dev server on port 8091
npm run dev -- --host 127.0.0.1 --port 8091  # if default host "::" fails locally
npm run lint                         # ESLint
npm run typecheck                    # tsc --noEmit (tsconfig.app.json)
npm run test                         # Vitest (run once)
npm run test:watch                   # Vitest (watch mode)
npm run build                        # production build
```

Run all checks before pushing: `npm run lint && npm run typecheck && npm run test && npm run build`

## Architecture

**Padel Around Me** is an RTL Hebrew-first web app for discovering padel courts in Israel. Not a booking platform — V1 is discovery only.

### Layer model (import rules are strict)

```
pages/                 Route-level screens — minimal logic
  └── hooks/           React Query + derived state
        └── data/      ClubsRepository (backend seam)
              └── domain/  Canonical types (PadelClub, etc.)

components/
  ├── discovery/       Map + list + filters (feature UI)
  │     └── map/types.ts  MapAdapterProps contract
  ├── booking/         CTA + provider badge
  ├── clubs/           Admin dialogs
  └── ui/              shadcn-style primitives

lib/                   Pure utilities: geo, booking, club-matching
services/              Supabase queries only (clubsService.ts)
integrations/supabase/ Generated client + DB types
```

**Never** import Supabase clients from pages or components — always go through hooks → repository → service.

**Only** `DiscoveryMap.tsx` (and `components/discovery/map/`) may import Leaflet.

### Key files for orientation

| File | Role |
|------|------|
| `src/domain/club.ts` | `PadelClub` type — stable contract for all layers |
| `src/data/clubs-repository.ts` | Backend seam; swap Supabase here without touching hooks |
| `src/services/clubsService.ts` | All Supabase queries + row → domain mapping |
| `src/hooks/use-clubs.ts` | `useClubs`, `useClub`, `useAddAdminClub` |
| `src/hooks/use-discovery-clubs.ts` | Filter/sort pipeline (distance, open-now, city, operator) |
| `src/pages/HomePage.tsx` | Primary UX — filter state, map + list layout |
| `src/components/discovery/DiscoveryMap.tsx` | Only Leaflet touchpoint |
| `src/integrations/supabase/` | Supabase client + generated DB types |

### Discovery flow

1. `HomePage` holds UI state: filters, selected marker, reference coords, geolocation status.
2. `useDiscoveryClubs({ filters, origin })` → `useClubs` → repository → applies distance/open-now/city/operator filters, sorted by distance.
3. `DiscoveryMap` renders markers; `ClubList` renders cards; `selectedClubId` is shared between both.
4. Default origin: Tel Aviv center (`DEFAULT_REFERENCE_COORDS`); a banner shows until the user grants geolocation.

### Adding new club fields

`domain/club.ts` → `clubsService.ts` (mapClubRow + toClubInsert) → `supabase/schema.sql` + `seed.sql` → detail/list UI.

### Supabase setup

Credentials come from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. RLS allows public reads of active clubs only; writes are blocked without an admin policy. Schema and seed data: `supabase/schema.sql`, `supabase/seed.sql`.

## Design constraints

- **RTL-first** — use Tailwind logical properties (`ms-*`, `me-*`, `border-e`, `text-start`). Avoid `ml-*`/`mr-*`/`text-left` for layout.
- **Theme** — dark background, green `primary`, glass-panel cards. Extend tokens in `src/index.css`; avoid raw hex outside the palette.
- **Do not add** auth, booking, payments, real-time availability, or provider sync unless explicitly requested.
- `src/lib/clubs-merge.ts` is deprecated — do not build on it.

## Tests

Tests live in `src/lib/__tests__/` (geo, booking, club-matching) and `src/data/__tests__/` (clubs-repository). Run `npm run test` after touching `geo`, `booking`, or repository merge logic.

## After meaningful changes

Update `PROJECT_STATUS.md` (done/next/risks) and the relevant doc in `docs/ai/` if layers, routes, or product scope change. Skip doc updates for small bugfixes.
