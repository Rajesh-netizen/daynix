-- =========================================================
-- DAYMARK — Row Level Security
-- Run AFTER schema.sql
-- =========================================================

-- ---------- profiles ----------
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- inserts happen via trigger only; block direct client inserts
drop policy if exists "profiles_no_client_insert" on public.profiles;
create policy "profiles_no_client_insert"
  on public.profiles for insert
  with check (false);

-- ---------- trackers ----------
alter table public.trackers enable row level security;

drop policy if exists "trackers_select_own" on public.trackers;
create policy "trackers_select_own"
  on public.trackers for select
  using (auth.uid() = user_id);

drop policy if exists "trackers_insert_own" on public.trackers;
create policy "trackers_insert_own"
  on public.trackers for insert
  with check (auth.uid() = user_id);

drop policy if exists "trackers_update_own" on public.trackers;
create policy "trackers_update_own"
  on public.trackers for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "trackers_delete_own" on public.trackers;
create policy "trackers_delete_own"
  on public.trackers for delete
  using (auth.uid() = user_id);

-- ---------- completions ----------
alter table public.completions enable row level security;

drop policy if exists "completions_select_own" on public.completions;
create policy "completions_select_own"
  on public.completions for select
  using (auth.uid() = user_id);

drop policy if exists "completions_insert_own" on public.completions;
create policy "completions_insert_own"
  on public.completions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.trackers t
      where t.id = tracker_id and t.user_id = auth.uid()
    )
  );

drop policy if exists "completions_delete_own" on public.completions;
create policy "completions_delete_own"
  on public.completions for delete
  using (auth.uid() = user_id);