-- 0001_booking_provider_columns.sql
--
-- Adds first-class booking-provider fields to the public.clubs table.
-- All additions are nullable and idempotent so this is safe to apply
-- against existing data multiple times. No existing columns are
-- renamed or dropped.
--
-- Run this in the Supabase SQL editor before relying on provider
-- discovery features in production. Until then, the app degrades
-- gracefully because the service layer treats these columns as
-- optional.

alter table public.clubs
  add column if not exists booking_provider_id text,
  add column if not exists booking_deep_link_url text,
  add column if not exists booking_confidence text,
  add column if not exists booking_last_verified_at timestamptz,
  add column if not exists booking_source_url text;

-- Restrict the confidence column to known values without breaking
-- existing rows (NULL stays valid).
do $$
begin
  if not exists (
    select 1
    from   pg_constraint
    where  conname = 'clubs_booking_confidence_check'
  ) then
    alter table public.clubs
      add constraint clubs_booking_confidence_check
      check (
        booking_confidence is null
        or booking_confidence in ('verified', 'manual', 'unknown')
      );
  end if;
end
$$;

create index if not exists clubs_booking_provider_id_idx
  on public.clubs (booking_provider_id);
