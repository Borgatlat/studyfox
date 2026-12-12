-- Applied to the live project as migration "studied_activity". Safe to re-run.
-- user_activity rows are written when a signed-in student opens StudyFox. In late Nov 2026 tens of thousands of
-- accounts signed up and left without answering a question, so "active" alone overstated real use.
-- studied = the student answered a question, finished a lesson, or studied flashcards that day.
alter table public.user_activity add column if not exists studied boolean not null default false;

-- Clients call this once a day after the first study action. Only touches the caller's own row for today.
create or replace function public.mark_studied(p text default 'web')
returns void language sql security definer set search_path = '' as $$
  insert into public.user_activity (user_id, platform, studied)
  values (auth.uid(), coalesce(nullif(p, ''), 'web'), true)
  on conflict (user_id, day) do update set studied = true;
$$;
revoke all on function public.mark_studied(text) from public;
grant execute on function public.mark_studied(text) to authenticated;
