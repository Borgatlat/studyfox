// What the fox remembers about this student, on this device (docs/TUTOR_RESEARCH_PLAN.md, parts 1 and 4):
// one note per skill with quotes of the student's own words as evidence, how they like to learn, and when each skill
// comes back for review (spacing: Cepeda et al. 2006). The pure functions take and return plain objects, for tests.

export const GAPS = [1, 3, 7, 21, 60]; // days until a skill comes back, after each "got it" in a row
const DAY = 86400000;

export const blankMemory = () => ({ skills: {}, prefs: [] });

/** Add what one fox reply noted: { skill, status, what, quote, preference }. */
export function remember(m, note, now = Date.now()) {
  if (!note) return m;
  const pref = String(note.preference || '').trim().slice(0, 60);
  if (pref && !m.prefs.includes(pref)) m.prefs = [pref, ...m.prefs].slice(0, 5);
  const name = String(note.skill || '').trim().slice(0, 60);
  if (!name || !note.status) return m;
  const s = (m.skills[name] ||= { status: '', what: '', quotes: [], streak: 0, last: 0, due: 0 });
  if (note.what) s.what = String(note.what).slice(0, 120);
  s.last = now;
  if (note.status === 'got it' && note.quote) {
    s.quotes = [{ q: String(note.quote).slice(0, 100), ts: now }, ...s.quotes].slice(0, 3);
    if (s.status !== 'got it' || now >= s.due) { // only a due review moves it on; early repeats leave the date alone
      s.streak = Math.min(s.streak + 1, GAPS.length);
      s.due = now + GAPS[s.streak - 1] * DAY;
    }
  } else if (note.status === 'struggling') { s.streak = 0; s.due = now + DAY; }
  else if (note.status === 'learning' && s.status !== 'got it') s.due = now + DAY;
  s.status = note.status === 'learning' && s.status === 'got it' ? 'got it' : note.status;
  return m;
}

/** A practice or check question answered in the chat: right or wrong, and how sure they were (1 to 3). */
export function checked(m, skill, right, sure = 0, now = Date.now()) {
  const name = String(skill || '').trim().slice(0, 60);
  if (!name) return m;
  const s = (m.skills[name] ||= { status: 'learning', what: '', quotes: [], streak: 0, last: 0, due: 0 });
  s.last = now;
  if (right) { s.streak = Math.min(s.streak + 1, GAPS.length); s.due = now + GAPS[s.streak - 1] * DAY; }
  else { s.streak = 0; s.due = now + DAY; s.status = 'learning'; if (sure >= 3) s.what = `${s.what ? `${s.what.replace(/[.;\s]+$/, '')}; ` : ''}was sure but wrong once`.slice(0, 120); }
  return m;
}

/** Skills due for review now, most overdue first. */
export const dueSkills = (m, now = Date.now()) => Object.entries(m.skills).filter(([, s]) => s.due && s.due <= now).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);

/** A few short lines for the fox: the latest notes and preferences. */
export function memoryText(m, now = Date.now()) {
  const lines = Object.entries(m.skills).sort((a, b) => b[1].last - a[1].last).slice(0, 6)
    .map(([k, s]) => `- ${k}: ${s.status || 'seen'}${s.what ? `, ${s.what}` : ''}${s.quotes[0] ? ` (they said: "${s.quotes[0].q}")` : ''}${s.due && s.due <= now ? ' [due for review]' : ''}`);
  if (m.prefs.length) lines.push(`- Likes: ${m.prefs.join('; ')}`);
  return lines.join('\n');
}
