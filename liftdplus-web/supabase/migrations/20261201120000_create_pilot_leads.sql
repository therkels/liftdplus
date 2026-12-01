create table public.pilot_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  store text not null,
  location text not null,
  email text not null,
  utm_source text,
  utm_medium text,
  utm_campaign text
);

alter table public.pilot_leads enable row level security;
-- no public policies: inserts happen server-side only
