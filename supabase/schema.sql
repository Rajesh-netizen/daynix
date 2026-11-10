-- =========================================================
-- DAYMARK — Database Schema
-- Run in Supabase SQL Editor (Project → SQL Editor → New query)
-- =========================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------
-- 1) profiles: one row per auth user
-- ---------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null unique,
  email       text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint profiles_username_len check (char_length(username) between 3 and 32),
  constraint profiles_username_format check (username ~ '^[a-zA-Z0-9_]+$')
);

-- ---------------------------------------------------------
-- 2) trackers
-- ---------------------------------------------------------
create table if not exists public.trackers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  description text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint trackers_title_len check (char_length(title) between 1 and 80),
  constraint trackers_desc_len  check (description is null or char_length(description) <= 500)
);

create index if not exists trackers_user_id_idx on public.trackers (user_id);
create index if not exists trackers_user_created_idx on public.trackers (user_id, created_at desc);

-- Prevent duplicate titles per user (case-insensitive)
create unique index if not exists trackers_user_title_unique
  on public.trackers (user_id, lower(title));

-- ---------------------------------------------------------
-- 3) completions
-- ---------------------------------------------------------
create table if not exists public.completions (
  id              uuid primary key default gen_random_uuid(),
  tracker_id      uuid not null references public.trackers(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  completion_date date not null,
  created_at      timestamptz not null default now(),

  -- one completion per tracker per calendar day
  constraint completions_unique_per_day unique (tracker_id, completion_date),

  -- no future dates
  constraint completions_no_future check (completion_date <= current_date)
);

create index if not exists completions_tracker_idx on public.completions (tracker_id);
create index if not exists completions_tracker_date_idx on public.completions (tracker_id, completion_date);
create index if not exists completions_user_idx on public.completions (user_id);

-- ---------------------------------------------------------
-- 4) updated_at trigger
-- ---------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_trackers_touch on public.trackers;
create trigger trg_trackers_touch
  before update on public.trackers
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------
-- 5) Auto-create profile row when a user signs up
-- ---------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
  candidate text;
  suffix int := 0;
begin
  -- Derive a default username from email if none is provided in metadata
  base_username := coalesce(
    new.raw_user_meta_data->>'username',
    split_part(new.email, '@', 1)
  );

  -- sanitize: keep letters, digits, underscore
  base_username := regexp_replace(base_username, '[^a-zA-Z0-9_]', '', 'g');

  if char_length(base_username) < 3 then
    base_username := 'user_' || substr(new.id::text, 1, 8);
  end if;

  candidate := base_username;

  -- ensure uniqueness
  while exists (select 1 from public.profiles where username = candidate) loop
    suffix := suffix + 1;
    candidate := base_username || suffix::text;
  end loop;

  insert into public.profiles (id, username, email)
  values (new.id, candidate, new.email)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();