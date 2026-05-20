# Integration TODO

This module is currently standalone. It is expected to be embedded or merged into the existing main app later. The main app already owns users and admin classification, so this module should not create a separate user/auth system unless that becomes an explicit product decision.

## Current Standalone Behavior

- Public users can browse active clubs from Supabase.
- `AddClubPage` remains visible in the route/navigation as a product demo of the future admin flow.
- The add-club form attempts to insert into Supabase, but production RLS intentionally blocks writes unless an admin-protected path is added.
- If insert is blocked by RLS, the page shows a clear inline error and keeps the form usable.

## What Is Already Implemented

- Supabase client setup using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- `clubs` table schema in `supabase/schema.sql`.
- Seed data in `supabase/seed.sql`.
- Public read policy for active clubs only.
- Club data access layer in `src/services/clubsService.ts`.
- Repository/hooks boundary through `src/data/clubs-repository.ts` and `src/hooks/use-clubs.ts`.
- UI loading, empty, and error states for club reads.
- Demo add-club route at `/admin/add-club`.

## What Is Intentionally Not Implemented Yet

- No standalone Supabase Auth layer.
- No separate user database or admin role system inside this module.
- No public insert/update/delete RLS policies.
- No service role key in the frontend.
- No production-ready club image upload/storage flow.
- No geocoding for address to lat/lng.
- No edit/delete club UI.

## Required Integration With The Main App

- Mount or merge this module under the main app routing structure.
- Replace or wrap the standalone app shell/navigation if the main app already provides layout and navigation.
- Connect the add/edit club flow to the main app's existing authenticated user session.
- Pass admin authorization context from the main app into this module or expose admin-only routes from the main app.
- Decide whether writes go directly from the frontend with authenticated Supabase JWTs or through a trusted backend/API controlled by the main app.

## Admin Authorization Strategy

- The main app remains the source of truth for users and admin classification.
- Only users classified as admins in the main app should be allowed to add, update, or deactivate clubs.
- Public users should only be able to read active clubs.
- Avoid duplicating users or roles in this module unless the main app team explicitly chooses that architecture.
- Prefer one of these production paths:
  - Main app issues/forwards an authenticated Supabase-compatible JWT with admin claims.
  - Main app exposes admin-protected backend endpoints that use a service role key server-side.

## Supabase RLS Changes Needed For Production

- Keep the existing public read policy:
  - `select` allowed only when `is_active = true`.
- Add admin-only write policies only after the main app auth/admin strategy is finalized.
- Do not add anonymous insert/update/delete policies.
- If using JWT claims, write RLS policies should check the trusted admin claim.
- If using backend endpoints, keep write access out of the frontend and use the service role key only on the server.
- Consider soft delete via `is_active = false` instead of physical deletes.

## AddClubPage Production Requirements

- Protect route access so only admins can open the page in production.
- Replace demo copy with production admin copy once authorization is connected.
- Add robust runtime validation for form inputs before insert.
- Add image upload support through approved storage rules or backend upload endpoints.
- Add geocoding or coordinate input so map markers are accurate.
- Add success/failure telemetry or logging through the main app's monitoring stack.
- Consider replacing `bookingUrl`/`websiteUrl` defaults with required or optional validated fields.

## Environment Variables And Secrets

- Frontend may use:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Never expose Supabase service role keys in this frontend module.
- If server-side writes are used, store service role keys only in the main app backend/runtime secret manager.
- Confirm production, staging, and local Supabase projects use separate env values.

## Testing Checklist Before Production

- Public users can list active clubs.
- Public users cannot insert clubs.
- Public users cannot update clubs.
- Public users cannot delete or deactivate clubs.
- Non-admin authenticated users cannot add/edit clubs.
- Admin users can add clubs through the approved production path.
- Admin users can update/deactivate clubs if those features are enabled.
- Missing Supabase env vars show a clear error state.
- Bad Supabase data does not crash the UI.
- Club cards render name, description, image, city, and address when available.
- Map markers render only for rows with usable coordinates or documented fallbacks.

## Security Checklist

- No service role key is shipped to the browser.
- No anonymous write policies exist on `public.clubs`.
- RLS is enabled on `public.clubs`.
- Admin authorization is enforced server-side or through trusted Supabase JWT claims.
- Public read policy only returns active clubs.
- Insert/update payloads are validated at runtime.
- Uploaded images are validated and stored under restricted storage policies.
- Production logs do not leak secrets or sensitive user data.
