# Padel Around Me — project structure

Public-facing **Padel court discovery** starter, aligned with the Padel Index stack (Vite, React, TypeScript, Tailwind, shadcn-style UI, React Query, React Router, Radix Direction for RTL). Club data is loaded from Supabase; auth, provider sync, and booking integrations are not implemented yet.

## Root files

| File | Responsibility |
|------|----------------|
| `package.json` | Dependencies and scripts (`dev`, `build`, `lint`, `preview`). |
| `vite.config.ts` | Vite + React SWC, `@` → `src` alias, dev server on port **8091** (avoids clashing with Padel Index on 8090). |
| `tailwind.config.ts` | Theme extension: same semantic colors as Padel Index (`background`, `card`, `primary`, `sidebar`, etc.). |
| `postcss.config.js` | Tailwind + Autoprefixer. |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` | TypeScript project split for app vs Vite config. |
| `eslint.config.js` | ESLint flat config for TS/TSX. |
| `components.json` | shadcn-style aliases (`@/components`, `@/lib/utils`, …). |
| `index.html` | Document shell: `lang="he"`, `dir="rtl"`. |

## `src/`

### Entry

| File | Responsibility |
|------|----------------|
| `main.tsx` | Mounts React root, imports global CSS. |
| `App.tsx` | `QueryClientProvider`, `DirectionProvider dir="rtl"`, tooltip + toast providers, `BrowserRouter`, route tree (layout + wildcard `NotFound`). |
| `index.css` | Design tokens (CSS variables), Inter/Rubik imports, scrollbar, **`glass-panel`** utility, status helpers. |

### `src/components/`

| Path | Responsibility |
|------|----------------|
| `AppLayout.tsx` | Sidebar + main `Outlet`: Hebrew labels, collapse control, logical borders (`border-e`). |
| `ui/*` | Minimal primitives copied from Padel Index patterns: `Button`, `Card`, `Badge`, `Tooltip`, Radix `Toast` + `Toaster`, Sonner (`theme="dark"` without `next-themes`). |

### `src/pages/`

Route-level screens only (no heavy feature modules yet).

| Page | Route | Responsibility |
|------|-------|----------------|
| `HomePage.tsx` | `/` | Map-first discovery using Supabase club data. |
| `MapPage.tsx` | `/map` | Alias to the discovery homepage. |
| `ClubsPage.tsx` | `/clubs` | Grid of active clubs from Supabase. |
| `ClubDetailsPage.tsx` | `/clubs/:id` | Detail card; empty state if id is missing from Supabase. |
| `NotFound.tsx` | `*` | 404 (outside layout so full-screen). |

### `src/data/`

| File | Responsibility |
|------|----------------|
| `clubs-repository.ts` | `ClubsRepository` interface and Supabase-backed singleton used by hooks. |
| `__tests__/clubs-repository.test.ts` | Repository delegation tests. |

### `src/hooks/`

| File | Responsibility |
|------|----------------|
| `use-clubs.ts` | React Query hooks `useClubs`, `useClub`, `useClubBySlug`, and `useAddAdminClub`. |
| `use-discovery-clubs.ts` | Filtering, sorting, distance decoration, and open-now decoration. |

### `src/services/`

| File | Responsibility |
|------|----------------|
| `clubsService.ts` | Supabase `clubs` queries and database row mapping. |

### `src/integrations/supabase/`

| File | Responsibility |
|------|----------------|
| `client.ts` | Lazy Supabase client creation from Vite env vars. |
| `types.ts` | Typed `clubs` table shape. |

### `src/lib/`

| File | Responsibility |
|------|----------------|
| `utils.ts` | `cn()` via `clsx` + `tailwind-merge` (shadcn convention). |

## Intentionally omitted (vs Padel Index)

- **Admin / internal**: login, `ProtectedRoute`, analytics, settings, proposal generator.
- **Admin auth / roles**: write access needs a future authenticated admin policy or trusted backend.
- **Heavy domain UI**: occupancy views, provider-specific map analytics, proposal editors.
- **Provider sync**: availability polling and booking integrations.

## Commands

```bash
npm install
npm run dev
```

Dev server: **http://localhost:8091**
