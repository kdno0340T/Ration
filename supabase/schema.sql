create extension if not exists pgcrypto;

create table if not exists public.enclosures (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  capacity integer not null check (capacity > 0),
  notes text
);

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  grams_per_kg_body_weight numeric(8, 3) not null
    check (grams_per_kg_body_weight > 0),
  meals_per_day integer not null check (meals_per_day > 0),
  ingredients jsonb not null default '[]'::jsonb
    check (jsonb_typeof(ingredients) = 'array')
);

create table if not exists public.animals (
  id uuid primary key default gen_random_uuid(),
  tag text not null unique,
  name text not null,
  species text not null,
  age_months integer not null check (age_months >= 0),
  weight_kg numeric(7, 2) not null check (weight_kg > 0),
  condition text not null
    check (condition in ('healthy', 'recovering', 'post_surgery', 'puppy', 'senior')),
  enclosure_id uuid references public.enclosures(id) on delete set null,
  recipe_id uuid references public.recipes(id) on delete set null,
  portion_override_g integer check (portion_override_g > 0),
  dietary_notes text,
  created_at timestamptz not null default now()
);

alter table public.animals
  add column if not exists recipe_id uuid references public.recipes(id) on delete set null;

alter table public.animals
  add column if not exists portion_override_g integer check (portion_override_g > 0);

create table if not exists public.feeding_logs (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null references public.animals(id),
  session text not null check (session in ('morning', 'afternoon', 'evening')),
  date date not null default current_date,
  status text not null check (status in ('fed', 'skipped')),
  portion_g integer not null check (portion_g >= 0),
  skip_reason text check (skip_reason is null or char_length(skip_reason) <= 200),
  created_at timestamptz not null default now(),
  unique (animal_id, session, date)
);

alter table public.feeding_logs
  add column if not exists skip_reason text
    check (skip_reason is null or char_length(skip_reason) <= 200);

create index if not exists animals_enclosure_id_idx on public.animals(enclosure_id);
create index if not exists animals_recipe_id_idx on public.animals(recipe_id);
create index if not exists feeding_logs_date_session_idx
  on public.feeding_logs(date, session);
create index if not exists feeding_logs_animal_id_idx
  on public.feeding_logs(animal_id);

alter table public.enclosures enable row level security;
alter table public.animals enable row level security;
alter table public.recipes enable row level security;
alter table public.feeding_logs enable row level security;
