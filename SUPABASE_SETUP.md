# Supabase Setup

The app now treats Supabase as the source of truth for club data. UI pages call React Query hooks, hooks call `src/data/clubs-repository.ts`, and the repository delegates to `src/services/clubsService.ts`.

## 1. Environment Variables

Copy the example env file:

```bash
cp .env.example .env.local
```

In Supabase, open **Project Settings > API** and copy:

- `Project URL` into `VITE_SUPABASE_URL`
- `anon public` key into `VITE_SUPABASE_ANON_KEY`

Paste them in `.env.local`:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Do not paste the service role key into this frontend app.

If either variable is missing, club loading fails gracefully through the existing error states and the console error says to set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## 2. Database Schema

Run this file in the Supabase SQL editor:

```text
supabase/schema.sql
```

It creates:

- `public.clubs`
- useful indexes on `slug`, `city`, and `is_active`
- an `updated_at` trigger
- RLS enabled on the table
- public read access for active clubs only

No public write policy is created. Inserts, updates, and deletes should be handled through the Supabase dashboard, a trusted backend using the service role key, or a future authenticated admin policy.

## 3. Seed Data

After the schema, run:

```text
supabase/seed.sql
```

This inserts 3 sample active clubs so the home page, club list, and cards can be tested quickly.

## 4. Local Test

Install dependencies and start the app:

```bash
npm install
npm run dev
```

Then open the Vite URL and verify:

- `/` loads clubs on the map and discovery cards
- `/clubs` loads the full club grid
- a club card opens `/clubs/:id`
- removing or blanking the Supabase env vars shows an error state instead of falling back to mock data

## 5. How Club Data Is Fetched

- `src/integrations/supabase/client.ts` creates the Supabase client from Vite env vars.
- `src/services/clubsService.ts` implements `getClubs()`, `getClubById(id)`, `getClubBySlug(slug)`, and `createClub(club)`.
- `src/data/clubs-repository.ts` exposes the repository interface used by hooks.
- `src/hooks/use-clubs.ts` exposes React Query hooks for pages/components.

The old browser `localStorage` club persistence has been removed from the production flow. The old mock club list has been isolated as a dev-only reference fixture in `src/dev-only/mock-clubs.ts`.
