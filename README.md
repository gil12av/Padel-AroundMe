# Padel Around Me

## Discover Padel Clubs Around You

**Padel Around Me** is a Hebrew-first web application built to help players find padel clubs in Israel quickly, clearly, and comfortably.

The app brings together club discovery, location-based search, maps, filters, and booking links into one simple experience. Instead of searching across different websites, users can open one app, see what is nearby, compare clubs, and move straight to the next step.

## What The App Does

- Shows padel clubs on an interactive map
- Lets users browse clubs in a clean list view
- Filters clubs by city, distance, operator, booking provider, and open-now status
- Displays club details such as address, phone, courts, opening hours, and booking links
- Surfaces "nearest best options" (closest open / closest overall / closest bookable) when the user enables location
- Shows a provider badge and a smart, provider-aware booking CTA on every club
- Supports a right-to-left Hebrew user experience
- Includes a basic admin flow for adding new clubs

## Technology

The project is built with a modern frontend stack:

- **React** for the user interface
- **TypeScript** for safer and clearer code
- **Vite** for fast development and builds
- **Tailwind CSS** for styling
- **React Router** for page navigation
- **TanStack React Query** for data fetching and caching
- **React Leaflet** for the interactive map experience
- **Supabase** for storing and loading club data

## The Goal

The ultimate goal of **Padel Around Me** is to become the go-to discovery platform for padel players in Israel.

The vision is simple: make it easy for anyone to find where to play, compare nearby clubs, check useful details, and reach booking options without friction.

Future versions can grow toward real-time availability, user accounts, smarter recommendations, verified club profiles, and deeper booking integrations.

## Why It Matters

Padel is growing fast, but finding the right place to play can still feel scattered. This app is designed to make that experience smoother, faster, and more enjoyable for players, while giving clubs a clean way to be discovered.

## Getting Started

Install dependencies:

```bash
npm install
```

Create `.env.local` with your Supabase values:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Run the app:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Supabase Setup

Run the SQL files in this order:

1. `supabase/schema.sql`
2. `supabase/migrations/0001_booking_provider_columns.sql` (adds optional booking-provider columns; safe to run multiple times)
3. `supabase/seed.sql`

The schema enables public read access for active clubs only. Do not expose a Supabase service role key in this frontend app.

The provider columns added by `0001_booking_provider_columns.sql` are all nullable. Until that migration is applied the app still works — the service layer treats those columns as optional, and a local "Overlay" layer in the browser stores any dev-time edits or staged enrichment patches.

## Booking Providers (V1 of the provider-first UX)

Booking providers (Playtomic, Padel Time Club, Top Padel, TERO, Padel Net, etc.) are a first-class entity:

- Catalog: `src/data/booking-providers.ts` — single place to update names / store URLs.
- Smart CTA: `src/lib/booking.ts` — every CTA in the app passes through here ("הזמן דרך X", "פתח הזמנה באתר", "התקשר להזמנה", "צור קשר עם המועדון").
- Filter: `DiscoveryFilters` exposes a provider dropdown that is built dynamically from the providers actually present in the data.

## Dev-only Enrichment from Padel Zone

The dev workbench at `/dev/enrich` (visible only in dev builds, or when `localStorage["padel-aroundme:enable-overlay-editor"] === "1"`) diffs the `src/data/padel-zone-snapshot.ts` snapshot against the current Supabase data and produces a dry-run report: matched / unmatched / ambiguous, per-field before/after diff, inferred provider, confidence score, JSON export, and a "apply confident matches to local Overlay" action. No automatic writes to Supabase are performed — production writes belong in an admin-side script with the service role key.

## Scripts

- `npm run dev` - start local development
- `npm run build` - create a production build
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint
- `npm run typecheck` - run TypeScript checks
- `npm run test` - run tests once

## Status

This is an early MVP focused on club discovery. Authentication, live availability and booking integrations are not part of the app yet.
