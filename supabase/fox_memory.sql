-- What "Ask your fox" remembers about a student, kept with their account so it follows them to every device.
-- The test version keeps this on the device only (js/fox/memory.js, localStorage "sf_fox_mem"). Nothing reads these
-- tables yet: once you have run this, the app can be switched to save here too (docs/TUTOR_RESEARCH_PLAN.md, part 4).
-- Run once in the Supabase SQL editor. Safe to run again. Each student can see and change only their own rows.

-- 1. One row per skill: how it's going, evidence in the student's own words, and when it comes back for review.
create table if not exists public.fox_skill (
  user_id uuid not null references auth.users (id) on delete cascade,
  skill text not null check (char_length(skill) between 1 and 60),
  status text not null default '' check (status in ('', 'learning', 'got it', 'struggling')),
  what text not null default '' check (char_length(what) <= 120),           -- "mixes up percent of and percent off"
  quotes jsonb not null default '[]'::jsonb check (jsonb_typeof(quotes) = 'array' and jsonb_array_length(quotes) <= 3), -- [{ "q": "ends at 96", "ts": 1765900000000 }]
  streak smallint not null default 0 check (streak between 0 and 5),        -- "got it" in a row; picks the next gap: 1, 3, 7, 21, 60 days
  last_at timestamptz not null default now(),
  due_at timestamptz,                                                         -- when it comes back for review
  rating real not null default 0 check (rating between -6 and 6),            -- skill rating (Elo-style, js/skills.js rate())
  answers int not null default 0 check (answers >= 0),
  primary key (user_id, skill)
);
create index if not exists fox_skill_due on public.fox_skill (user_id, due_at);

-- 2. Short notes on how the student likes to learn ("likes Desmos"). At most 5 per student, kept by the app.
create table if not exists public.fox_note (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  note text not null check (char_length(note) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (user_id, note)
);

-- 3. Row level security: a signed-in student reads and writes only their own rows. Nobody else can.
alter table public.fox_skill enable row level security;
alter table public.fox_note enable row level security;
revoke all on public.fox_skill from anon;
revoke all on public.fox_note from anon;
grant select, insert, update, delete on public.fox_skill to authenticated;
grant select, insert, delete on public.fox_note to authenticated;

drop policy if exists "own fox skills" on public.fox_skill;
create policy "own fox skills" on public.fox_skill for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "own fox notes" on public.fox_note;
create policy "own fox notes" on public.fox_note for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 4. Keep at most 5 notes per student: adding a 6th removes the oldest.
create or replace function public.fox_note_trim() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.fox_note where user_id = new.user_id and id not in (
    select id from public.fox_note where user_id = new.user_id order by created_at desc, id desc limit 5);
  return null;
end $$;
drop trigger if exists fox_note_trim on public.fox_note;
create trigger fox_note_trim after insert on public.fox_note for each row execute function public.fox_note_trim();
