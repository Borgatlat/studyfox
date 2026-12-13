// Rules for the names students pick. Names show on public boards (Top sharers, the daily race,
// Match leaderboards, classes), so they must be short, plain, and clean.
// The same rules run in the database (supabase/name_filter.sql), so a modified client can't get around them.

export const NAME_MIN = 2;
export const NAME_MAX = 20;

// Letters (any language), spaces, hyphens, apostrophes and periods. No digits, symbols, emoji or links.
const ALLOWED = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;

// Checked against the name with spaces, punctuation and look-alike numbers removed ("f.u.c.k", "sh1t").
const ANYWHERE = [
  'fuck', 'fuk', 'fck', 'phuck', 'shit', 'bitch', 'biatch', 'cunt', 'nigg', 'nigga', 'niga', 'negro', 'fagg', 'faggot',
  'tranny', 'retard', 'whore', 'slut', 'pussy', 'penis', 'vagina', 'dick', 'cock', 'boob', 'tits', 'titty',
  'porn', 'sex', 'horny', 'nude', 'naked', 'dildo', 'cum', 'jizz', 'blowjob', 'handjob',
  'rape', 'rapist', 'molest', 'pedo', 'nazi', 'hitler', 'kkk', 'jihad', 'terrorist',
  'killyourself', 'suicide', 'bastard', 'asshole', 'wank', 'twat', 'bollock', 'goddamn',
  'chink', 'wetback', 'beaner', 'jigaboo', 'raghead', 'towelhead', 'cocaine', 'heroin',
  'studyfox', 'admin', 'moderator',
];
// Short words that are only a problem on their own, so real names like Phoebe, Ashton, Janus or Stafford stay allowed.
const WHOLE = ['ass', 'arse', 'anal', 'anus', 'fag', 'hoe', 'hoes', 'tit', 'poop', 'pee', 'butt', 'gay', 'homo', 'lesbo', 'nig',
  'dyke', 'kill', 'die', 'god', 'damn', 'prick', 'spic', 'coon', 'kike', 'gook', 'heil', 'isis', 'kys', 'meth', 'weed', 'crack',
  'cracker', 'stoner', 'drunk', 'sexy', 'staff', 'support', 'official', 'owner', 'mod'];
// Real names and words that contain a blocked piece but are fine.
const OK = ['dickens', 'dickson', 'dickinson', 'hancock', 'babcock', 'peacock', 'woodcock', 'cockburn', 'hitchcock', 'sexton',
  'essex', 'sussex', 'middlesex', 'cumming', 'cummings', 'scunthorpe', 'shitake', 'therapist', 'grape', 'drape', 'crackers',
  'hoerner', 'whoever', 'shoe', 'shoes', 'hoey', 'hoek', 'dicke', 'arsenio', 'cumberbatch', 'crackel', 'nigel', 'damnation'];

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i', '|': 'l' };

const squash = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[0-9@$!|]/g, (c) => LEET[c] || c).replace(/[^a-z]/g, '');

// True if the text has a bad word, a slur, or tries to pass as staff.
export function isBadName(text) {
  const raw = String(text || '');
  const words = raw.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^a-z0-9@$!|]+/).map(squash).filter(Boolean);
  if (words.some((w) => WHOLE.includes(w) || WHOLE.includes(w.replace(/(.)\1+/g, '$1')))) return true;
  let all = squash(raw);
  for (const ok of OK) all = all.split(ok).join('_');
  const once = all.replace(/(.)\1+/g, '$1'); // "fuuuck" -> "fuck"
  return ANYWHERE.some((b) => all.includes(b) || once.includes(b));
}

// { ok, name, error }: name is the tidied version to save.
export function checkName(input) {
  const name = String(input || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (name.length < NAME_MIN) return { ok: false, name, error: `Your name needs at least ${NAME_MIN} letters.` };
  if (name.length > NAME_MAX) return { ok: false, name, error: `Keep your name to ${NAME_MAX} characters or fewer.` };
  if (!ALLOWED.test(name)) return { ok: false, name, error: 'Use letters only. Spaces, hyphens and apostrophes are fine; numbers, symbols and emoji are not.' };
  if ((name.match(/ /g) || []).length > 2) return { ok: false, name, error: 'Use three words at most.' };
  if (/(.)\1\1/iu.test(name)) return { ok: false, name, error: "Don't repeat the same letter three times in a row." };
  if (isBadName(name)) return { ok: false, name, error: "That name isn't allowed. Please use your real first name." };
  return { ok: true, name, error: '' };
}

// How a name appears on public boards: "Daniel J." for "Daniel Johnson", or "Student" if it breaks the rules.
export function publicName(input) {
  const c = checkName(input);
  const [a, b] = (c.ok ? c.name : 'Student').split(' ');
  return b ? `${a} ${b[0]}.` : a;
}
