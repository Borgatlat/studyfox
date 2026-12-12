-- Name filter, server side. Mirrors js/name-filter.js so a modified client can't put a bad name on a public board.
-- Any name that breaks the rules is swapped for 'Student' (or blank on members, which already shows as 'Student').
-- Run once in the Supabase SQL editor; safe to re-run.

create or replace function public.is_bad_name(p text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  n text := lower(coalesce(p, ''));
  squashed text;
  once text;
  w text;
  anywhere text[] := array['fuck','fuk','fck','phuck','shit','bitch','biatch','cunt','nigg','nigga','niga','negro','fagg','faggot',
    'tranny','retard','whore','slut','pussy','penis','vagina','dick','cock','boob','tits','titty','porn','sex','horny','nude','naked',
    'dildo','cum','jizz','blowjob','handjob','rape','rapist','molest','pedo','nazi','hitler','kkk','jihad','terrorist','killyourself',
    'suicide','bastard','asshole','wank','twat','bollock','goddamn','chink','wetback','beaner','jigaboo','raghead','towelhead',
    'cocaine','heroin','studyfox','admin','moderator'];
  whole text[] := array['ass','arse','anal','anus','fag','hoe','hoes','tit','poop','pee','butt','gay','homo','lesbo','nig','dyke',
    'kill','die','god','damn','prick','spic','coon','kike','gook','heil','isis','kys','meth','weed','crack','cracker','stoner','drunk',
    'sexy','staff','support','official','owner','mod'];
  ok text[] := array['dickens','dickson','dickinson','hancock','babcock','peacock','woodcock','cockburn','hitchcock','sexton','essex',
    'sussex','middlesex','cumming','cummings','scunthorpe','shitake','therapist','grape','drape','crackers','hoerner','whoever','shoe',
    'shoes','hoey','hoek','dicke','arsenio','cumberbatch','crackel','nigel','damnation'];
begin
  n := translate(n, '0134578@$!|', 'oieastbasil');
  foreach w in array regexp_split_to_array(n, '[^a-z]+') loop
    if w = any(whole) or regexp_replace(w, '(.)\1+', '\1', 'g') = any(whole) then return true; end if;
  end loop;
  squashed := regexp_replace(n, '[^a-z]', '', 'g');
  foreach w in array ok loop squashed := replace(squashed, w, '_'); end loop;
  once := regexp_replace(squashed, '(.)\1+', '\1', 'g');
  foreach w in array anywhere loop
    if position(w in squashed) > 0 or position(w in once) > 0 then return true; end if;
  end loop;
  return false;
end $$;

-- The cleaned name, or null if it breaks a rule: 2-20 characters, letters/spaces/- ' . only, at most 3 words, no bad words.
-- Board names can end in an initial ("Daniel J."), which these rules allow.
create or replace function public.clean_name(p text) returns text
language plpgsql immutable set search_path = '' as $$
declare n text := regexp_replace(trim(coalesce(p, '')), '\s+', ' ', 'g');
begin
  if char_length(n) < 2 or char_length(n) > 20 then return null; end if;
  if n !~ '^[[:alpha:]][[:alpha:] .''’-]*$' then return null; end if;
  if char_length(n) - char_length(replace(n, ' ', '')) > 2 then return null; end if;
  if n ~* '(.)\1\1' then return null; end if;
  if public.is_bad_name(n) then return null; end if;
  return n;
end $$;

create or replace function public.trg_clean_name() returns trigger language plpgsql set search_path = '' as $$
begin
  new.name := coalesce(public.clean_name(new.name), 'Student');
  return new;
end $$;

create or replace function public.trg_clean_display_name() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.display_name <> '' then new.display_name := coalesce(public.clean_name(new.display_name), ''); end if;
  return new;
end $$;

create or replace function public.trg_clean_added_name() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.added_name <> '' then new.added_name := coalesce(public.clean_name(new.added_name), 'Student'); end if;
  return new;
end $$;

drop trigger if exists clean_name on public.members;
create trigger clean_name before insert or update of display_name on public.members
  for each row execute function public.trg_clean_display_name();

drop trigger if exists clean_name on public.qotd_attempts;
create trigger clean_name before insert or update of name on public.qotd_attempts
  for each row execute function public.trg_clean_name();

drop trigger if exists clean_name on public.match_scores;
create trigger clean_name before insert or update of name on public.match_scores
  for each row execute function public.trg_clean_name();

drop trigger if exists clean_name on public.class_members;
create trigger clean_name before insert or update of name on public.class_members
  for each row execute function public.trg_clean_name();

drop trigger if exists clean_name on public.class_sets;
create trigger clean_name before insert or update of added_name on public.class_sets
  for each row execute function public.trg_clean_added_name();

-- Clean up names already on the boards.
update public.members set display_name = coalesce(public.clean_name(display_name), '') where display_name <> '' and public.clean_name(display_name) is distinct from display_name;
update public.qotd_attempts set name = 'Student' where public.clean_name(name) is null;
update public.match_scores set name = 'Student' where public.clean_name(name) is null;
update public.class_members set name = 'Student' where public.clean_name(name) is null;
update public.class_sets set added_name = 'Student' where added_name <> '' and public.clean_name(added_name) is null;
