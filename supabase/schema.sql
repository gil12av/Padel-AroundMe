-- Supabase schema for Padel Around Me club discovery.
-- Run this in the Supabase SQL editor before loading seed data.

create extension if not exists pgcrypto;

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text,
  description text,
  city text,
  address text,
  phone text,
  website_url text,
  booking_url text,
  image_url text,
  lat numeric,
  lng numeric,
  operator text,
  court_count integer,
  opening_hours jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists clubs_slug_unique_idx
  on public.clubs (slug);

create index if not exists clubs_city_idx on public.clubs (city);
create index if not exists clubs_is_active_idx on public.clubs (is_active);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_clubs_updated_at on public.clubs;
create trigger set_clubs_updated_at
before update on public.clubs
for each row
execute function public.set_updated_at();

alter table public.clubs enable row level security;

drop policy if exists "Public can read active clubs" on public.clubs;
create policy "Public can read active clubs"
on public.clubs
for select
using (is_active = true);

-- No public insert/update/delete policy is created here.
-- Use the Supabase dashboard, service role in trusted backend code, or a future
-- authenticated admin policy to manage writes. Do not expose the service role
-- key in this Vite frontend.
