// Finals: what each class needs on its final, and how to split the study days between them. No DOM, no clock of its own:
// the same inputs always give the same plan. The page is js/views/finals.js.
//
// data.finals = { ts, list: [{ id, name, cid, grade, weight, goal, date, topics: [text] }], days: ['MO', …], mins, by: 'plain' | 'fox',
//   built: time or 0, sessions: [{ id, f, date, min, kind: 'learn' | 'practice' | 'test' | 'review', topics, text, lid, tick }], tip, left: [final ids] }
// tick is a time: above 0 done, below 0 not done anymore. The dates, minutes and math always come from here, even when the
// fox writes what to do in each session.
import { addDays, daysBetween, validDate, weekdayOf } from './plan.js';

export const FINAL_MINS = [20, 30, 45, 60, 90, 120];
export const ALL_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
export const MAX_AHEAD = 120, MAX_FINALS = 10;

/** The score needed on the final to end with the goal: goal = grade × (1 − w) + final × w. */
export function needed({ grade, weight, goal }) {
  const w = weight / 100;
  return (goal - grade * (1 - w)) / w;
}
/** The class grade after scoring `score` on the final. */
export const endGrade = ({ grade, weight }, score) => grade * (1 - weight / 100) + score * (weight / 100);

/** In plain words. level: 'safe' | 'ok' | 'hard' | 'out'. `need` is rounded up, so the number shown is always enough. */
export function outlook(f) {
  const raw = needed(f), need = Math.ceil(raw * 10 - 1e-6) / 10;
  if (raw <= 0) return { need: 0, level: 'safe', text: `You already have ${f.goal}%, whatever you get on the final.` };
  if (raw > 100) return { need, level: 'out', text: `${f.goal}% would take ${need}% on the final. With 100% you’d end at ${Math.floor(endGrade(f, 100) * 10) / 10}%.` };
  return { need, level: raw > 85 ? 'hard' : raw > 65 ? 'ok' : 'safe', text: `You need ${need}% on the final to end with ${f.goal}%.` };
}

/** What's wrong with a final's details, as { field: message }. Empty when it's fine. */
export function problems(f, today) {
  const p = {}, n = (x, lo, hi) => Number.isFinite(x) && x >= lo && x <= hi;
  if (!f.name?.trim()) p.name = 'Type the class name.';
  if (!n(f.grade, 0, 120)) p.grade = 'A number from 0 to 120.';
  if (!n(f.weight, 1, 100)) p.weight = 'A number from 1 to 100.';
  if (!n(f.goal, 1, 120)) p.goal = 'A number from 1 to 120.';
  if (!validDate(f.date)) p.date = 'Pick the date.';
  else if (f.date <= today) p.date = 'Pick a date after today.';
  else if (daysBetween(today, f.date) > MAX_AHEAD) p.date = `Pick a date in the next ${MAX_AHEAD} days.`;
  return p;
}

/** How much study a class gets next to the others: a higher score to reach, and a final that counts for more, mean more time. */
export function effort(f) {
  const need = Math.max(0, Math.min(100, needed(f)));
  return (1 + Math.max(0, need - 55) / 22.5) * Math.max(0.75, Math.min(1.5, 0.5 + f.weight / 40));
}

const blocksIn = (mins) => (mins < 45 ? 1 : mins < 90 ? 2 : 3);
/** mins cut into n parts, in steps of 5 minutes. */
function split(mins, n) {
  const each = Math.floor(mins / n / 5) * 5, out = Array(n).fill(each);
  for (let rest = mins - each * n, i = 0; rest > 0; i = (i + 1) % n) { const add = Math.min(5, rest); out[i] += add; rest -= add; }
  return out;
}

/**
 * The study sessions from today on. Finished ones (keep) stay, and count toward today's minutes and toward their topics.
 * Returns { sessions, left: ids of finals with no study day before them }.
 */
export function buildFinals({ list, days, mins }, today, keep = []) {
  const open = list.filter((f) => f.date > today).sort((a, b) => a.date.localeCompare(b.date));
  const until = open.length ? open[open.length - 1].date : today, study = [];
  for (let k = today; k < until; k = addDays(k, 1)) if (days.includes(weekdayOf(k))) study.push(k);
  const usedToday = keep.filter((s) => s.date === today).reduce((n, s) => n + s.min, 0);
  const room = (k) => (k === today ? mins - usedToday : mins), usable = study.filter((k) => room(k) >= 10);
  const lastDay = new Map(open.map((f) => [f.id, usable.filter((k) => k < f.date).pop()]));
  const credit = Object.fromEntries(open.map((f) => [f.id, 0])), out = [];
  for (const k of usable) {
    const on = open.filter((f) => f.date > k), must = on.filter((f) => lastDay.get(f.id) === k);
    const most = Math.floor(room(k) / 10), n = Math.min(most, Math.max(blocksIn(room(k)), must.length));
    const pull = (f) => effort(f) * (1 + 4 / daysBetween(k, f.date)), sum = on.reduce((t, f) => t + pull(f), 0);
    for (const f of on) credit[f.id] += (n * pull(f)) / sum;
    // The last day before a final always goes to it. Then whoever is owed the most, a different class each time if there is one.
    const picks = must.slice(0, n);
    while (picks.length < n) {
      const free = on.filter((f) => !picks.includes(f)), from = free.length ? free : on;
      picks.push(from.reduce((a, b) => (credit[b.id] - picks.filter((x) => x === b).length > credit[a.id] - picks.filter((x) => x === a).length ? b : a)));
    }
    const order = [...new Set(picks)], parts = split(room(k), n), left = [...parts];
    // Two parts for the same class on one day are one longer session.
    for (const f of order) { const c = picks.filter((x) => x === f).length; credit[f.id] -= c; out.push({ f: f.id, date: k, min: left.splice(0, c).reduce((a, b) => a + b, 0) }); }
  }
  for (const f of open) fillIn(f, out.filter((s) => s.f === f.id), keep.filter((s) => s.f === f.id));
  return { sessions: [...keep, ...out].sort((a, b) => a.date.localeCompare(b.date)).map((s) => ({ ...s, id: s.id || `${s.f}|${s.date}` + (keep.some((x) => x.id === `${s.f}|${s.date}`) ? '|2' : '') })), left: open.filter((f) => !lastDay.get(f.id) && !keep.some((s) => s.f === f.id)).map((f) => f.id) };
}

const PLAIN = [
  ['learn', 'List every unit on the final. Mark the ones you couldn’t explain to a friend.'],
  ['learn', 'Take the hardest unit you marked. Read your notes, then write the main ideas from memory.'],
  ['practice', 'Redo homework or quiz questions from that unit without looking at the answers.'],
  ['learn', 'Take the next unit you marked. Read your notes, then write the main ideas from memory.'],
  ['practice', 'Redo every question you missed on past tests. Say out loud why the right answer is right.'],
];
const names = (l) => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);

// What to do in each of one class's sessions: its topics in order, then practice, a timed test, and a light review last.
function fillIn(f, list, kept) {
  const seen = new Set(kept.filter((s) => s.kind === 'learn').flatMap((s) => s.topics || [])), all = f.topics || [];
  const todo = all.filter((t) => !seen.has(t)), n = list.length;
  const body = list.slice(0, n >= 4 ? n - 2 : n >= 2 ? n - 1 : n);
  const set = (s, kind, topics, text) => Object.assign(s, { kind, topics, text });
  body.forEach((s, i) => {
    if (!all.length) { const [kind, text] = n === 1 ? ['review', 'Redo the questions you missed this term, then read your formulas or key words once.'] : PLAIN[(i + kept.length) % PLAIN.length]; return set(s, kind, [], text); }
    if (n === 1) return set(s, 'review', todo.slice(0, 3), todo.length ? `Go over ${names(todo.slice(0, 3))}. Do a few questions on each, then read your notes once.` : 'Redo the questions you missed, then read your notes once.');
    if (i < todo.length) {
      const per = Math.max(1, Math.ceil(todo.length / body.length)), mine = per > 1 ? todo.slice(Math.floor((i * todo.length) / body.length), Math.floor(((i + 1) * todo.length) / body.length)) : [todo[i]];
      return set(s, 'learn', mine, `Learn ${names(mine)}. Cover your notes and explain ${mine.length > 1 ? 'each one' : 'it'} out loud, then do 3 to 5 questions${mine.length > 1 ? ' on each' : ''}.`);
    }
    const t = all[(i - todo.length + kept.length) % all.length];
    return set(s, 'practice', [t], `Practice ${t}. Do 8 to 10 questions without notes, and write down why you missed any.`);
  });
  if (n >= 4) set(list[n - 2], 'test', [], 'Take a practice test: mixed questions, a timer, no notes. Then fix every one you missed.');
  if (n >= 2) set(list[n - 1], 'review', [], 'Light review. Redo your misses and read your formulas or key words once. Then stop and sleep well.');
}

export const isDone = (s) => s.tick > 0;
/** Open sessions from days that have passed. */
export const missed = (plan, today) => (plan.sessions || []).filter((s) => s.date < today && !isDone(s) && (plan.list.find((f) => f.id === s.f)?.date || '') > today);

/** Two devices: the newest change wins, and for the same built plan the newest tap on each checkbox. */
export function mergeFinals(a, b) {
  if (!a || !b) return a || b || null;
  const w = (a.ts || 0) >= (b.ts || 0) ? a : b, l = w === a ? b : a;
  if (!w.built || w.built !== l.built) return w;
  const old = new Map((l.sessions || []).map((s) => [s.id, s.tick || 0]));
  return { ...w, sessions: w.sessions.map((s) => { const t = old.get(s.id) || 0; return Math.abs(t) > Math.abs(s.tick || 0) ? { ...s, tick: t } : s; }) };
}

const PT = ['ap-physics-c-mech', 'ap-physics-c-em']; // the classes with build-your-own practice tests (js/content/practice-test.js)
/** Which AP Physics C courses a class on the finals plan is, from its course id or the name the student typed. */
export function ptCoursesOf({ cid = '', name = '' }) {
  if (PT.includes(cid)) return [cid];
  if (cid || !/physics\s*c\b/i.test(name)) return [];
  const mech = /mech/i.test(name), em = /e\s*(&|and|\/|\+)\s*m\b|electr|magnet/i.test(name);
  return mech === em ? [...PT] : [mech ? PT[0] : PT[1]];
}
