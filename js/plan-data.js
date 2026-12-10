// Feeds the study plan (js/plan.js) from the student's saved work: skills, misses, lessons and flashcards. No DOM.
import { openMistakes } from './misconceptions.js';
import { store } from './store.js';
import { dayKey } from './days.js';
import { COURSES } from './content/courses.js';
import { BUILTIN_DECKS } from './content/decks.js';
import { deckCounts } from './cards-data.js';
import { taxonomy } from './gen/index.js';
import { apKey, skillNow } from './skills.js';
import { buildPlan, lookBack, saveToday, taskDone, validDate } from './plan.js';

export const planCourse = (test) => COURSES.find((c) => c.id === test && c.ap) || null;

function skillsFor(d, test, c) {
  const all = c ? [...new Set([...c.lessons.map((l) => l.title), ...Object.keys(d.skillLog || {}).filter((k) => k.startsWith(`AP|${c.id}|`)).map((k) => k.split('|').slice(2).join('|'))])].map((u) => ({ key: apKey(c.id, u), skill: u, sec: '' }))
    : (() => { // take turns between sections, so a new student doesn't get only one
      const secs = Object.entries(taxonomy(test)).map(([sec, doms]) => Object.values(doms).flatMap((sk) => Object.keys(sk)).map((skill) => ({ key: `${test}|${sec}|${skill}`, skill, sec })));
      return Array.from({ length: Math.max(...secs.map((l) => l.length)) }, (_, i) => secs.map((l) => l[i])).flat().filter(Boolean);
    })();
  const rows = all.map((s) => { const n = skillNow(d, s.key); return { ...s, c: n.c, t: n.t, level: n.level.id, label: n.level.label }; });
  return [...rows.filter((s) => s.level !== 'none').sort((a, b) => a.c / a.t - b.c / b.t), ...rows.filter((s) => s.level === 'none')];
}

export function planInputs(d, plan, now = Date.now()) {
  const c = planCourse(plan.test), today = dayKey(new Date(now)), skills = skillsFor(d, plan.test, c);
  // The first lesson not done yet for each skill. AP units share their lesson's title.
  const lessons = {};
  for (const s of skills) {
    const hit = c ? [c, c.lessons.find((l) => l.title === s.skill && !d.learned[`${c.id}/${l.id}`])]
      : COURSES.flatMap((x) => x.lessons.map((l) => [x, l])).find(([x, l]) => l.practice?.test === plan.test && l.practice.skills?.includes(s.skill) && !d.learned[`${x.id}/${l.id}`]);
    if (hit?.[1]) lessons[s.key] = { course: hit[0].id, lid: hit[1].id, title: hit[1].title, min: hit[1].mins || 10 };
  }
  // Oldest misses first, except that questions where the student fell for one of their top open mistakes
  // (js/misconceptions.js) come before the rest, so retries aim at real weak spots.
  const hot = new Set(openMistakes(d, 3).flatMap((m) => m.qids));
  const misses = (c ? Object.entries(d.ap || {}).filter(([, x]) => x.cid === c.id && !x.c) : Object.entries(d.mistakes).filter(([, m]) => m.test === plan.test))
    .sort((a, b) => hot.has(String(b[0])) - hot.has(String(a[0])) || a[1].ts - b[1].ts).map(([id]) => id);
  const seen = (s) => d.setProgress[s.id]?.last || 0, has = (s, x) => `${s.tag || ''} ${s.title || ''}`.includes(x);
  const fits = (s) => (c ? has(s, c.title.replace(/^AP /, '')) : has(s, plan.test));
  const decks = [...d.sets, ...BUILTIN_DECKS].filter((s) => s.cards?.length);
  // A deck for this test with cards due today comes first, then the one studied last (js/srs.js).
  const due = (s) => (d.setProgress[s.id] ? deckCounts(s, now).due : 0), order = (a, b) => due(b) - due(a) || seen(b) - seen(a);
  const deck = decks.filter(fits).sort(order)[0] || (c ? null : decks.filter(seen).sort(order)[0]);
  return { now, today, cid: c?.id || null, skills, lessons, misses, deck: deck ? { id: deck.id, title: deck.title, base: d.setProgress[deck.id]?.studied || 0 } : null };
}

/** The student's plan right now: null when there's none, otherwise { plan, today, over, built, tasks, moved, look }. Saves today's list. */
export function currentPlan(now = Date.now()) {
  const d = store.data(), plan = d.plan;
  if (!plan || plan.off || !validDate(plan.date)) return null;
  const input = planInputs(d, plan, now), { today } = input;
  if (plan.date < today) return { plan, today, over: true, tasks: [] };
  const look = lookBack(d, plan, today), snap = plan.snaps?.[today];
  let built = buildPlan(plan, { ...input, undone: look.undone, turns: look.turns, done: plan.keep || [], fixed: snap?.tasks });
  if (!snap) {
    const day = built.days[0], carried = (day?.tasks || []).filter((t) => t.moved).length;
    const moved = look.missed.length && look.undone.length ? { missed: look.missed, carried, later: built.days.slice(1).flatMap((x) => x.tasks).filter((t) => t.moved).length, off: built.dropped } : null;
    if (saveToday(plan, built, today, now, moved)) { delete plan.keep; store.save(); }
  }
  const s = plan.snaps?.[today];
  return { plan, today, over: false, built, look, moved: s?.moved || null, tasks: (s?.tasks || []).map((t) => ({ ...t, done: taskDone(d, plan, t) })) };
}

/** Make or change the plan. Today's finished tasks stay; the rest of today is planned again. */
export function setPlan({ test, date, days, mins }, now = Date.now()) {
  const d = store.data(), old = d.plan && !d.plan.off && d.plan.test === test ? d.plan : null, today = dayKey(new Date(now));
  const snaps = { ...old?.snaps }, keep = (snaps[today]?.tasks || []).filter((t) => taskDone(d, old, t));
  delete snaps[today];
  d.plan = { ts: now, test, date, days, mins, ticks: { ...old?.ticks }, snaps, ...(keep.length ? { keep } : {}) };
  if (test === (d.settings.focus || 'SAT')) d.settings.testDate = date; // the countdown on Home
  store.save();
}
export function removePlan(now = Date.now()) { store.data().plan = { ts: now, off: true }; store.save(); }
export function tick(id, on, now = Date.now()) { const p = store.data().plan; (p.ticks ||= {})[id] = on ? now : -now; store.save(); }
