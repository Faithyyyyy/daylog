-- Run once in the SQL Editor of your existing Supabase project.
-- Tables are namespaced to avoid changing unrelated application tables.
begin;
create table public.daylog_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  mood smallint check (mood between 0 and 4),
  score smallint check (score between 1 and 5),
  built text[] not null default '{}',
  wins text[] not null default '{}',
  losses text[] not null default '{}',
  problem text not null default '',
  note text not null default '',
  primary key (user_id, entry_date)
);
create table public.daylog_weekly_reflections (
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  content text not null default '',
  primary key (user_id, week_start)
);
create table public.daylog_monthly_drafts (
  user_id uuid not null references auth.users(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  content text not null default '',
  primary key (user_id, month)
);
alter table public.daylog_entries enable row level security;
alter table public.daylog_weekly_reflections enable row level security;
alter table public.daylog_monthly_drafts enable row level security;
revoke all on public.daylog_entries, public.daylog_weekly_reflections, public.daylog_monthly_drafts from anon;
grant select, insert, update on public.daylog_entries, public.daylog_weekly_reflections, public.daylog_monthly_drafts to authenticated;
create policy "Read own entries" on public.daylog_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own entries" on public.daylog_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own entries" on public.daylog_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Read own reflections" on public.daylog_weekly_reflections for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own reflections" on public.daylog_weekly_reflections for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own reflections" on public.daylog_weekly_reflections for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Read own drafts" on public.daylog_monthly_drafts for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own drafts" on public.daylog_monthly_drafts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own drafts" on public.daylog_monthly_drafts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
