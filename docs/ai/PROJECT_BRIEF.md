# Project Brief — Padel Around Me

Public-facing **RTL Hebrew-first** web app for discovering padel courts in Israel.

This is **not** a booking platform in V1. Users find nearby clubs, see who operates them, review basic details (hours, phone, images), and can follow an external booking link when available.

---

## Product goal (V1)

Help players answer: *where can I play padel near me, who runs it, and is it likely open now?*

---

## Shipped in current MVP

| Area | Status |
|------|--------|
| Israel-focused interactive map (homepage) | Done |
| Club markers + popups | Done |
| List + map discovery layout | Done |
| Filters: city, operator, max distance, open now | Done |
| Club detail page | Done |
| Supabase-backed club catalog | Done |
| RTL, dark theme, green accent, glass panels | Done |
| Loading / empty / error states on discovery | Done |
| Geolocation as distance origin (optional) | Done |

### Routes

| Path | Purpose |
|------|---------|
| `/` | Map-first discovery (primary entry) |
| `/map` | Alias of homepage discovery |
| `/clubs` | Full grid list of all clubs |
| `/clubs/:id` | Club details |
| `/admin/add-club` | Supabase write form (requires restricted write policy/admin setup) |
| `*` | 404 |

### Club data model (`PadelClub`)

Each club has: `id`, `slug`, `name`, `city`, `address`, `lat`, `lng`, `operator`, `images[]`, `openingHours`, `phone`, `bookingUrl`, `websiteUrl`, `courtCount`, `shortDescription`.

Supabase table setup lives in `supabase/schema.sql`; quick test data lives in `supabase/seed.sql`.

---

## Explicitly out of scope (do not add without request)

- User authentication / roles
- Real-time court availability or provider sync
- In-app booking or payments
- Full admin authentication / role management
- SEO polish, analytics, monitoring (planned next)

---

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn-style UI primitives
- React Router, React Query
- React Leaflet (map isolated behind `MapAdapterProps`)
- Vitest for unit tests (`geo`, `clubs-repository`)

Dev server: port **8091** (use `--host 127.0.0.1` if `host: "::"` fails locally).

---

## Next phase (product + engineering)

1. **Admin** — real dashboard with auth and restricted write policies.
2. **Geocoding** — admin add-club should set `lat`/`lng` from address (today defaults to Tel Aviv center).
3. **Supabase hardening** — generated types, migrations workflow, and server-side pagination when needed.
4. **Provider layer** — availability sync, booking deep links (WePlay / ClubLab / etc.) — separate from discovery UI.
5. **Launch hygiene** — SEO metadata, error monitoring wired to `ErrorBoundary`, server-side filters when catalog grows.

---

## Reference docs in repo

- `README.md` — setup and scripts
- `PROJECT_STATUS.md` — living checklist of done / next
- `docs/ai/ARCHITECTURE_PRINCIPLES.md` — layer boundaries and import rules
- `docs/ai/CLAUDE_WORKFLOW.md` — how agents should work in this repo
