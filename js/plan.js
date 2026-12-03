// The study plan: a test date, study days and minutes a day in; a task list for each day out. No DOM, no clock of its own:
// the same inputs always give the same plan. js/plan-data.js collects the inputs from the student's saved work.
//
// data.plan = { ts, test: 'SAT' | 'ACT' | <AP course id>, date: 'YYYY-MM-DD', days: ['MO', …], mins, ticks: { taskId: time }, snaps: { day: { ts, tasks, moved } } }
// A day's list is saved the first time it's opened (a "snap"), so it can't change while the student works through it. Later
// days are worked out fresh each time, from the latest answers.
import { dayKey } from './days.js';

export const PLAN_MINS = [10, 20, 30, 45];
const WD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const PER_Q = 1.5, PER_CARD = 1 / 3, MIN_Q = 3, KEEP_DAYS = 14;

// Days are counted at noon, so clock changes never add or lose one.
const noon = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (key, n) => { const d = noon(key); return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12)); };
export const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
export const weekdayOf = (key) => WD[noon(key).getDay()];
export const validDate = (key) => /^\d{4}-\d{2}-\d{2}$/.test(key || '') && !Number.isNaN(+noon(key)) && dayKey(noon(key)) === key;

/** Study days from today up to the day before the test. */
export function studyDays(plan, today) {
  const out = [];
  for (let k = today, i = 0; k < plan.date && i < 400; k = addDays(k, 1), i++) if (plan.days.includes(weekdayOf(k))) out.push(k);
  return out;
}
const qs = (min) => Math.floor(min / PER_Q);
const qMin = (n) => Math.ceil(n * PER_Q);
const sum = (l) => l.reduce((n, t) => n + t.min, 0);

/** Was this task done? From real work since it was planned, or ticked by hand. Returns 'work', 'tick' or ''. */
export function taskDone(d, plan, t) {
  const n = (list) => list.length >= t.n;
  const real = {
    practice: () => n((d.skillLog?.[t.key] || []).filter((x) => x.ts >= t.since)),
    check: () => n(Object.entries(d.skillLog || {}).filter(([k]) => k.startsWith(`${t.test}|`)).flatMap(([, l]) => l.filter((x) => x.ts >= t.since))),
    review: () => t.ids.every((id) => (t.cid ? (d.ap?.[id]?.ts || 0) >= t.since : !d.mistakes?.[id] || d.mistakes[id].ts >= t.since)),
    lesson: () => !!d.learned?.[`${t.course}/${t.lid}`],
    cards: () => (d.setProgress?.[t.set]?.studied || 0) - t.base >= t.n,
    mock: () => (t.cid ? n(Object.values(d.ap || {}).filter((x) => x.cid === t.cid && x.ts >= t.since)) : (d.attempts || []).some((a) => a.test === t.test && a.date >= t.since && (a.kind === 'exam' || a.title === MOCK))),
  }[t.kind]?.();
  return real ? 'work' : plan.ticks?.[t.id] > 0 ? 'tick' : '';
}
export const MOCK = 'Mini mock';

/**
 * Work out the days. input: { now, today, skills: [{ key, skill, sec, level, c, t }] (lowest first), lessons: { skillKey: { course, lid, title, min } },
 * misses: [ids, oldest first], deck: { id, title, base } | null, cid (AP class id or null), undone: [tasks left from earlier days],
 * done: [today's finished tasks, kept when the settings change], fixed: [today's saved list, if there is one] }
 * Returns { days: [{ key, kind: 'study' | 'test' | 'rest', tasks }], dropped: [text], total }.
 */
export function buildPlan(plan, input) {
  const { now, today, skills, lessons, misses, deck, cid } = input;
  const study = studyDays(plan, today), last = study[study.length - 1];
  const rank = { weak: 0, shaky: 1, none: 2, good: 3 };
  // Each skill gets a turn, weakest first. One that was planned lately waits for the others.
  const turns = { ...(input.turns || {}) };
  const some = skills.some((s) => s.level !== 'good');
  const targets = skills.filter((s) => s.level !== 'good' || !some);
  const usedLesson = new Set(), usedMiss = new Set(), reached = new Set();
  const pick = (not) => targets.filter((s) => !not.has(s.key)).sort((a, b) => (turns[a.key] || 0) - (turns[b.key] || 0) || rank[a.level] - rank[b.level] || targets.indexOf(a) - targets.indexOf(b))[0];
  const task = (key, t) => ({ ...t, id: `${key}|${t.kind}|${t.key || t.lid || t.set || (t.ids ? t.ids[0] : '')}`, since: now });
  const knows = skills.some((s) => s.level !== 'none');
  const same = (t) => `${t.kind}|${t.key || t.lid || t.set || ''}`, inToday = new Set([...(input.fixed || []), ...(input.done || [])].map(same));
  let carry = (input.undone || []).filter((t) => ['practice', 'lesson', 'review', 'check'].includes(t.kind) && !inToday.has(same(t)));
  const off = input.fixed ? [] : (input.undone || []).filter((t) => t.kind === 'cards');
  let checked = knows || carry.some((t) => t.kind === 'check');

  const practice = (key, s, min) => { const n = Math.min(10, qs(min)); return n < MIN_Q ? null : task(key, { kind: 'practice', key: s.key, skill: s.skill, sec: s.sec, test: cid ? 'AP' : plan.test, cid, n, min: qMin(n), title: `${s.skill}: ${n} questions`, why: s.level === 'none' ? 'Not enough answers yet to rate this one.' : `${s.label}: ${s.c} of ${s.t} right.` }); };
  const review = (key, min, max = 5) => {
    const ids = misses.filter((id) => !usedMiss.has(String(id))).slice(0, Math.min(max, qs(min)));
    if (!ids.length) return null;
    ids.forEach((id) => usedMiss.add(String(id)));
    return task(key, { kind: 'review', ids, n: ids.length, cid, test: cid ? 'AP' : plan.test, min: qMin(ids.length), title: ids.length === 1 ? 'Retry 1 old miss' : `Retry ${ids.length} old misses`, why: 'Your oldest misses first.' });
  };
  const cards = (key, min) => { const n = Math.floor(min / PER_CARD + 1e-9); return deck && n >= 6 ? task(key, { kind: 'cards', set: deck.id, base: deck.base, n, min, title: `Flashcards: ${deck.title}`, why: `${n} cards.` }) : null; };

  function fill(key) {
    if (key === today && input.fixed) {
      for (const t of input.fixed) { if (t.kind === 'lesson') usedLesson.add(`${t.course}/${t.lid}`); if (t.kind === 'check') checked = true; t.ids?.forEach((id) => usedMiss.add(String(id))); if (t.key) reached.add(t.key); if (t.kind === 'practice') turns[t.key] = (turns[t.key] || 0) + 1; }
      return input.fixed;
    }
    const tasks = key === today ? [...(input.done || [])] : [];
    let left = plan.mins - sum(tasks);
    const add = (t) => { if (t && t.min <= left) { tasks.push(t); left -= t.min; return true; } return false; };
    if (key === last) {
      const n = Math.min(24, qs(left));
      if (n >= MIN_Q) add(task(key, { kind: 'mock', n, cid, test: cid ? 'AP' : plan.test, min: qMin(n), title: `${cid ? 'Mixed check' : 'Mini mock'}: ${n} questions`, why: cid ? 'A mix of units, so nothing surprises you.' : 'Timed, mixed, and no answers until the end.' }));
      add(review(key, left));
      return tasks;
    }
    const today2 = new Set(tasks.filter((t) => t.key).map((t) => t.key));
    // What was left from a missed day comes first, as long as it fits. The rest waits for the next day.
    const wait = [];
    for (const t of carry) {
      const ids = t.ids?.filter((id) => misses.map(String).includes(String(id)) && !usedMiss.has(String(id)));
      if (t.ids && !ids.length) continue;
      const moved = task(key, { ...t, ...(ids ? { ids, n: ids.length, min: qMin(ids.length), title: ids.length === 1 ? 'Retry 1 old miss' : `Retry ${ids.length} old misses` } : {}), moved: true });
      if (moved.min > plan.mins && moved.kind === 'practice') { const n = qs(plan.mins); Object.assign(moved, { n, min: qMin(n), title: `${t.skill}: ${n} questions` }); }
      if (!add(moved)) { wait.push(t); continue; }
      ids?.forEach((id) => usedMiss.add(String(id)));
      if (t.kind === 'lesson') usedLesson.add(`${t.course}/${t.lid}`);
      if (t.key) { today2.add(t.key); reached.add(t.key); turns[t.key] = (turns[t.key] || 0) + (t.kind === 'practice' ? 1 : 0); }
    }
    carry = wait;
    if (!checked) {
      const n = Math.min(12, qs(left));
      if (n >= MIN_Q) add(task(key, { kind: 'check', n, cid, test: cid ? `AP|${cid}` : plan.test, min: qMin(n), title: `Quick check: ${n} mixed questions`, why: 'This finds your weak spots. The plan adjusts after it.' }));
      checked = true;
    }
    // The main skill of the day: its lesson once, then practice. Half the day goes to retries, cards or a second skill.
    for (let round = 0; round < 2; round++) {
      const s = pick(today2);
      if (!s) break;
      const l = lessons[s.key], lk = l && `${l.course}/${l.lid}`;
      let got = false;
      if (l && !usedLesson.has(lk) && round === 0 && add(task(key, { kind: 'lesson', key: s.key, skill: s.skill, course: l.course, lid: l.lid, min: l.min, title: `Lesson: ${l.title}`, why: `Learn the idea, then practice ${s.skill}.` }))) { usedLesson.add(lk); got = true; }
      const room = round === 0 && left > 12 && (misses.length > usedMiss.size || deck) ? left - 6 : left;
      if (add(practice(key, s, room))) got = true;
      if (!got) break;
      today2.add(s.key); reached.add(s.key); turns[s.key] = (turns[s.key] || 0) + 1;
      if (round === 0) { add(review(key, left > 10 ? left - 4 : left, 4)); if (left >= 2) add(cards(key, Math.min(5, left))); }
    }
    if (left >= MIN_Q * PER_Q) add(review(key, left));
    return tasks;
  }

  const days = [];
  const end = plan.date < today ? -1 : daysBetween(today, plan.date);
  for (let i = 0; i <= end && i < 400; i++) {
    const key = addDays(today, i);
    if (key === plan.date) { const w = cards(key, 5); days.push({ key, kind: 'test', tasks: key === today && input.fixed ? input.fixed : w ? [w] : [] }); } else if (study.includes(key)) days.push({ key, kind: 'study', tasks: fill(key) });
    else days.push({ key, kind: 'rest', tasks: [] });
  }
  const short = targets.filter((s) => (s.level === 'weak' || s.level === 'shaky') && !reached.has(s.key));
  return { days, total: days.reduce((n, x) => n + sum(x.tasks), 0), dropped: [...carry.map((t) => t.title), ...off.map((t) => t.title)], unreached: short.map((s) => s.skill) };
}

/** What's true today: which earlier days were missed, and which of their tasks are still open. */
export function lookBack(d, plan, today) {
  const snaps = Object.entries(plan.snaps || {}).filter(([k, s]) => k < today && s.tasks.length).sort(([a], [b]) => a.localeCompare(b));
  const prev = snaps[snaps.length - 1];
  const undone = prev ? prev[1].tasks.filter((t) => !taskDone(d, plan, t)) : [];
  const missed = [];
  const from = plan.ts ? dayKey(new Date(plan.ts)) : today;
  for (let k = addDays(today, -1), i = 0; i < 7 && k >= from; k = addDays(k, -1), i++) {
    if (!plan.days.includes(weekdayOf(k))) continue;
    const s = plan.snaps?.[k];
    if (s?.tasks.length && s.tasks.some((t) => taskDone(d, plan, t))) break; // only the days since they last studied
    missed.unshift(k);
  }
  const turns = {};
  for (const [k, s] of snaps) if (daysBetween(k, today) <= KEEP_DAYS) for (const t of s.tasks) if (t.kind === 'practice' && taskDone(d, plan, t)) turns[t.key] = (turns[t.key] || 0) + 1;
  return { undone, missed, turns };
}

/** Save today's list the first time it's seen. Returns true when something changed and needs saving. */
export function saveToday(plan, built, today, now, moved) {
  if (plan.snaps?.[today]) return false;
  const day = built.days.find((x) => x.key === today);
  if (!day?.tasks.length) return false; // rest days aren't saved
  plan.snaps = Object.fromEntries(Object.entries(plan.snaps || {}).sort(([a], [b]) => a.localeCompare(b)).slice(-(KEEP_DAYS - 1)));
  plan.snaps[today] = { ts: now, tasks: day.tasks, ...(moved ? { moved } : {}) };
  return true;
}

/**
 * Two devices. The newest settings win (a removed plan is { ts, off: true }). Day lists from both are kept: for the same day, the one
 * made first, unless it's from before today's settings change. Ticks: the newest tap on each task.
 */
export function mergePlan(a, b) {
  if (!a || !b) return a || b || null;
  const w = (a.ts || 0) >= (b.ts || 0) ? a : b, l = w === a ? b : a;
  if (w.off) return w;
  if (l.off) return w;
  const out = { ...w, snaps: {}, ticks: { ...l.ticks } };
  const since = dayKey(new Date(w.ts || 0));
  const ok = ([k, s]) => k < since || s.ts >= (w.ts || 0);
  for (const [k, s] of [...Object.entries(l.snaps || {}), ...Object.entries(w.snaps || {})].filter(ok)) if (!out.snaps[k] || s.ts < out.snaps[k].ts) out.snaps[k] = s;
  for (const [k, t] of Object.entries(w.ticks || {})) if (Math.abs(t) >= Math.abs(out.ticks[k] || 0)) out.ticks[k] = t;
  return out;
}
