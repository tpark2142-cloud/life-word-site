-- LifeMoment menu traffic, separate from existing homepage_visits.
-- Run in the existing Supabase project's SQL Editor (once).
-- This migration does not copy, change, or delete historical homepage data.
begin;

create table if not exists public.lifemoment_menu_visits (
  id uuid primary key default gen_random_uuid(),
  visited_at timestamptz not null default now(),
  menu_key text not null check (menu_key in (
    'home','bible_search','daily_scripture','sanctuary_entry','emotions','situations',
    'topics','topics_overview','twilight_season','gallery','ai_playground','english_and_word',
    'missions','living_word','devotion','prayer','comfort'
  )),
  language text not null check (language in ('en','ko')),
  session_key uuid not null
);
create index if not exists lifemoment_menu_visits_at_idx on public.lifemoment_menu_visits (visited_at);
alter table public.lifemoment_menu_visits enable row level security;

-- No public reads, updates or deletes; callers cannot supply a timestamp or id.
revoke all on table public.lifemoment_menu_visits from public, anon, authenticated;
grant insert (menu_key, language, session_key) on table public.lifemoment_menu_visits to anon, authenticated;
grant select on table public.lifemoment_menu_visits to authenticated;

drop policy if exists lifemoment_menu_insert on public.lifemoment_menu_visits;
create policy lifemoment_menu_insert on public.lifemoment_menu_visits
for insert to anon, authenticated with check (true);

-- Use only the existing Gallery Administration account (email copied from the
-- existing admin page). If the account differs, edit this email before running.
do $$
declare
  admin_id uuid;
begin
  select id into strict admin_id from auth.users where lower(email) = lower('tpark2142@gmail.com');
  execute 'drop policy if exists lifemoment_menu_admin_read on public.lifemoment_menu_visits';
  execute format('create policy lifemoment_menu_admin_read on public.lifemoment_menu_visits for select to authenticated using ((select auth.uid()) = %L::uuid)', admin_id);
end $$;

-- Return aggregates only to the dashboard; RLS still applies to this invoker.
create or replace function public.lifemoment_menu_visit_summary(start_at timestamptz, end_at timestamptz)
returns table(menu_key text, en_visits bigint, ko_visits bigint, total_visits bigint, browser_sessions bigint)
language sql stable security invoker set search_path = ''
as $$
  select v.menu_key,
    count(*) filter (where v.language='en'),
    count(*) filter (where v.language='ko'),
    count(*),
    count(distinct v.session_key)
  from public.lifemoment_menu_visits v
  where v.visited_at >= start_at and v.visited_at < end_at
  group by v.menu_key
  order by count(*) desc, v.menu_key;
$$;
revoke all on function public.lifemoment_menu_visit_summary(timestamptz,timestamptz) from public, anon, authenticated;
grant execute on function public.lifemoment_menu_visit_summary(timestamptz,timestamptz) to authenticated;
commit;
notify pgrst, 'reload schema';
