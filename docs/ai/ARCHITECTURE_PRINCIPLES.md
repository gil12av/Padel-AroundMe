# Architecture Principles

Act like a senior engineer: modular, incremental, and backend-agnostic.

---

## Layer model

```text
pages/                    Route-level screens (declarative, minimal logic)
  └── hooks/              React Query + derived state (only data entry for UI)
        └── data/         ClubsRepository implementation(s)
              └── domain/ Canonical types — never import mock JSON from UI

components/
  ├── discovery/          Map + list + filters (feature UI)
  │     └── map/types.ts  MapAdapterProps — contract for any map library
  ├── ui/                 shadcn-style primitives
  └── AppLayout.tsx       Shell (sidebar + outlet)

lib/                      Pure utilities (geo, club-storage, cn)
```

### Import rules (enforce these)

| From | May import |
|------|------------|
| `pages/*`, `components/*` | `@/hooks/*`, `@/domain/club`, `@/lib/*`, `@/components/*` |
| `hooks/*` | `@/data/clubs-repository`, `@/domain/club`, `@/lib/*` |
| `data/clubs-repository.ts` | `@/domain/club`, `@/services/clubsService` |
| `services/clubsService.ts` | `@/integrations/supabase/*`, `@/domain/club` |
| UI components | **Never** import Supabase clients directly; use hooks + repository |

**Single backend swap point:** keep backend calls in `src/services/clubsService.ts` / `src/data/clubs-repository.ts`. Hooks and pages stay the same.

**Single map swap point:** reimplement `MapAdapterProps` in a new file; only `DiscoveryMap.tsx` should import Leaflet today.

---

## Key modules (current)

| Module | Responsibility |
|--------|----------------|
| `src/domain/club.ts` | `PadelClub`, `ClubOpeningHours`, `WeekdayKey` — stable contract |
| `src/data/clubs-repository.ts` | `ClubsRepository` interface + Supabase-backed singleton |
| `src/services/clubsService.ts` | Supabase queries and row-to-domain mapping |
| `src/integrations/supabase/*` | Supabase client and database table types |
| `src/dev-only/mock-clubs.ts` | Static dev-only reference fixture |
| `src/lib/geo.ts` | Haversine distance, `isClubOpenNow()` |
| `src/hooks/use-clubs.ts` | `useClubs`, `useClub`, `useAddAdminClub` → repository |
| `src/hooks/use-discovery-clubs.ts` | Filter/sort/decorate pipeline for homepage |
| `src/components/discovery/*` | Filters, list, map |
| `src/lib/clubs-merge.ts` | **Deprecated** shim — do not use in new code |

---

## Discovery flow

1. `HomePage` holds UI state: filters, selected marker, reference coordinates, geolocation status.
2. `useDiscoveryClubs({ filters, origin })` loads clubs via `useClubs` → repository, then applies distance / open-now / city / operator filters and sorts by distance.
3. `DiscoveryMap` renders markers; `ClubList` renders cards; selection is shared via `selectedClubId`.
4. Default distance origin: Tel Aviv center (`DEFAULT_REFERENCE_COORDS`). Banner shown until user grants geolocation.

---

## App shell

- `App.tsx`: `QueryClientProvider` (staleTime 60s, retry 1, no refetch on focus), `DirectionProvider dir="rtl"`, toasts, `ErrorBoundary`, routes.
- `AppLayout`: collapsible RTL sidebar; logical spacing (`border-e`, `text-start`).
- Design tokens in `src/index.css`; utility `glass-panel`; Leaflet overrides co-located there.

---

## Design constraints

- **RTL-first** — use logical Tailwind (`ms-*`, `me-*`, `border-e`, `text-start`); avoid `ml-*` / `mr-*` / `text-left` for layout.
- **Visual language** — dark background, green `primary`, glass cards; do not hardcode hex outside tokens unless extending the palette intentionally.
- **Responsive** — discovery is map + scrollable list; stack on small viewports (`lg:grid-cols-[…]`).
- **Do not over-engineer V1** — no auth, booking, payments, or live availability until explicitly requested.

---

## Supabase data flow

1. `src/integrations/supabase/client.ts` creates the client from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. `src/services/clubsService.ts` owns `clubs` table queries and mapping to `PadelClub`.
3. `src/data/clubs-repository.ts` adapts the service to hooks.
4. RLS allows public reads of active clubs only; writes require a future admin policy or trusted backend.

UI, `domain/club.ts`, and discovery hooks should require **no** changes if the repository honors the same interface.

---

## Testing

- `src/lib/__tests__/geo.test.ts` — distance + open-now helpers
- `src/data/__tests__/clubs-repository.test.ts` — mock repository behavior
- Run: `npm run test` / `npm run typecheck` / `npm run lint` / `npm run build`

When changing `geo` or repository merge logic, extend tests rather than relying only on manual map checks.
