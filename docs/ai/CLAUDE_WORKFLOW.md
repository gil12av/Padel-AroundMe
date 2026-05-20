# Claude / Agent Workflow Rules

How to work safely and consistently in **padel-aroundMe**.

---

## Before coding

1. Read `docs/ai/PROJECT_BRIEF.md` (what the product is and what is out of scope).
2. Read `docs/ai/ARCHITECTURE_PRINCIPLES.md` (layers and import rules).
3. Skim `PROJECT_STATUS.md` for the latest done / next items.
4. Inspect only the files relevant to the task — do not rewrite unrelated surfaces.

**Quick orientation files:**

| File | Why |
|------|-----|
| `src/App.tsx` | Routes + global providers |
| `src/domain/club.ts` | Domain types |
| `src/data/clubs-repository.ts` | Data seam |
| `src/hooks/use-clubs.ts` | Query hooks |
| `src/hooks/use-discovery-clubs.ts` | Homepage filter pipeline |
| `src/pages/HomePage.tsx` | Primary UX |
| `src/components/discovery/DiscoveryMap.tsx` | Only Leaflet touchpoint |

5. For non-trivial or architectural changes: give a **short file plan** before editing many files.
6. Ask for approval only when the change is large, breaks boundaries, or adds auth/booking/sync.

---

## When coding

- Work in **small steps**; match existing naming and patterns.
- **Do not** import Supabase clients from pages/components — use hooks + repository.
- **Do not** add Leaflet imports outside `DiscoveryMap.tsx` (and its `map/` helpers).
- **Do not** add dependencies unless justified; prefer extending existing utilities.
- Preserve **RTL**, **dark/green** theme, **glass-panel** cards, and mobile-friendly discovery layout.
- **Do not** implement auth, provider sync, real availability, or booking unless the user explicitly asks.

Deprecated: `src/lib/clubs-merge.ts` — migrate callers to `clubsRepository` / hooks, do not build on the shim.

---

## After meaningful changes

Update when behavior or boundaries shift:

- `PROJECT_STATUS.md` — done / next / risks
- `README.md` — if setup, scripts, or capabilities change
- `docs/ai/PROJECT_BRIEF.md` — if product scope or routes change
- `docs/ai/ARCHITECTURE_PRINCIPLES.md` — if layers or import rules change

Skip doc churn for tiny bugfixes that do not affect structure or scope.

---

## Quality checklist

```bash
npm run lint
npm run typecheck
npm run test      # when touching geo or repository
npm run build
```

Local dev (if default host fails):

```bash
npm run dev -- --host 127.0.0.1 --port 8091
```

---

## Document shortcuts

| If the user wants… | Start with… |
|--------------------|-------------|
| New discovery UI / filters | `use-discovery-clubs.ts`, `components/discovery/` |
| New club fields | `domain/club.ts` → `clubsService.ts` → SQL schema/seed → detail/list UI |
| Backend / Supabase | `clubsService.ts`, `integrations/supabase/`, `.env.example`, `supabase/*.sql` |
| Map behavior / library swap | `components/discovery/map/types.ts`, `DiscoveryMap.tsx` |
| Admin add club | `AddClubPage.tsx`, `clubsService.ts`, Supabase RLS policies |

---

## Risks to call out

- **Supabase write access** — no open public write policy; admin writes require explicit RLS/auth or trusted backend.
- **Default lat/lng** on admin submit — clubs appear in wrong map position until geocoding exists.
- **Open-now filter** — uses client clock + static `openingHours`; not provider availability.
- **Chunk size** — Leaflet inflates bundle; consider lazy `import()` on map route if perf becomes an issue.

If you take a shortcut, note it in `PROJECT_STATUS.md` or the PR description.
