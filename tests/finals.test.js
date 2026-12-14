// The finals plan: the score needed, how days are shared out, missed and finished sessions, two devices, and the AI part.
import assert from 'node:assert/strict';
import { ALL_DAYS, buildFinals, effort, endGrade, isDone, mergeFinals, missed, needed, outlook, problems } from '../js/finals.js';
import { addDays, weekdayOf } from '../js/plan.js';
import { MAX_SESSIONS, cleanFinals, finalsInput } from '../netlify/lib/finals.mjs';
const fails = [];
async function test(name, fn) { try { await fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
console.log('Finals plan');
const T = '2026-12-13'; // a Sunday
const F = (o = {}) => ({ id: 'a', name: 'Biology', cid: '', grade: 85, weight: 20, goal: 88, date: '2026-12-21', topics: [], ...o });

await test('the score needed: 85% now, a 20% final, 88% goal needs 100%', () => {
  assert.equal(Math.round(needed(F()) * 1e6) / 1e6, 100);
  assert.equal(outlook(F({ goal: 86 })).need, 90);
  assert.equal(outlook(F({ goal: 60 })).level, 'safe');
  const o = outlook(F({ goal: 95 })); assert.equal(o.level, 'out'); assert.match(o.text, /end at 88%/);
});
await test('the number shown is always enough to reach the goal, and 100% is never called out of reach', () => {
  for (let g = 50; g <= 100; g += 0.7) for (const w of [5, 12.5, 20, 33, 100]) for (const goal of [70, 80, 89.5, 90]) {
    const f = F({ grade: g, weight: w, goal }), o = outlook(f);
    if (o.level !== 'out' && o.need) assert.ok(endGrade(f, o.need) >= goal - 1e-6, JSON.stringify(f)); if (o.level === 'out') assert.ok(endGrade(f, 100) < goal);
  }
});
await test('bad details are named', () => {
  assert.deepEqual(problems(F(), T), {});
  assert.deepEqual(Object.keys(problems({ name: ' ', grade: NaN, weight: 0, goal: 500, date: T }, T)), ['name', 'grade', 'weight', 'goal', 'date']);
  assert.ok(problems(F({ date: '2028-01-01' }), T).date); assert.ok(problems(F({ date: '2026-02-31' }), T).date);
});
let seed = 7; const rnd = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
await test('400 random plans: right days, never over the minutes, the day before goes to that final, every topic covered', () => {
  for (let i = 0; i < 400; i++) {
    const list = Array.from({ length: 1 + rnd(7) }, (_, k) => F({ id: `f${k}`, grade: 55 + rnd(45), weight: 5 + rnd(40), goal: 70 + rnd(30), date: addDays(T, 1 + rnd(40)), topics: Array.from({ length: rnd(12) }, (_, t) => `T${t}`) }));
    const days = ALL_DAYS.filter(() => rnd(3)), mins = [20, 30, 45, 60, 90, 120][rnd(6)], { sessions, left } = buildFinals({ list, days, mins }, T);
    const by = {}; for (const s of sessions) (by[s.date] ||= []).push(s);
    assert.equal(new Set(sessions.map((s) => s.id)).size, sessions.length);
    for (const [k, l] of Object.entries(by)) { assert.ok(days.includes(weekdayOf(k)) && k >= T); assert.equal(l.reduce((n, s) => n + s.min, 0), mins); assert.ok(l.every((s) => s.min >= 10 || s.min >= 5 && l.length > 2), JSON.stringify(l)); assert.equal(new Set(l.map((s) => s.f)).size, l.length); }
    for (const f of list) {
      const mine = sessions.filter((s) => s.f === f.id), had = Array.from({ length: 40 }, (_, d) => addDays(T, d)).filter((k) => k < f.date && days.includes(weekdayOf(k)));
      assert.ok(mine.every((s) => s.date < f.date && s.text && s.kind && !/undefined/.test(s.text)));
      if (had.length) { const last = had.pop(), clash = list.filter((x) => x.date > last && !Array.from({ length: 40 }, (_, d) => addDays(last, d + 1)).some((k) => k < x.date && days.includes(weekdayOf(k)))).length; if (clash <= Math.floor(mins / 10)) assert.ok(mine.some((s) => s.date === last), `${f.date} ${last}`); } else assert.ok(left.includes(f.id));
      if (mine.length >= 2) { assert.equal(mine.at(-1).kind, 'review'); assert.deepEqual([...new Set(mine.filter((s) => s.kind === 'learn').flatMap((s) => s.topics))].sort(), [...f.topics].sort()); }
    }
  }
});
await test('a harder goal and a bigger final get more time', () => {
  assert.ok(effort(F({ goal: 88 })) > effort(F({ goal: 80 }))); assert.ok(effort(F({ weight: 30, goal: 85 })) > effort(F({ weight: 10, goal: 85 })));
  const { sessions } = buildFinals({ list: [F({ goal: 88 }), F({ id: 'b', goal: 70 })], days: ALL_DAYS, mins: 60 }, T), sum = (id) => sessions.filter((s) => s.f === id).length;
  assert.ok(sum('a') >= sum('b'));
  const one = buildFinals({ list: [F({ goal: 88 }), F({ id: 'b', goal: 70 })], days: ALL_DAYS, mins: 30 }, T).sessions; assert.ok(one.filter((s) => s.f === 'a').length > one.filter((s) => s.f === 'b').length);
});
await test('making it again keeps finished sessions, drops their topics, and stays in today’s minutes', () => {
  const p = { list: [F({ topics: ['Cells', 'Genes', 'Ecology'] })], days: ALL_DAYS, mins: 45 }, a = buildFinals(p, T).sessions;
  a[0].tick = 5; const b = buildFinals(p, T, a.filter(isDone)).sessions;
  assert.equal(b.filter((s) => s.date === T).length, 1); assert.deepEqual(b.filter((s) => s.kind === 'learn' && !isDone(s)).flatMap((s) => s.topics), ['Genes', 'Ecology']);
  assert.equal(missed({ ...p, sessions: a }, addDays(T, 2)).length, 1); assert.equal(missed({ ...p, sessions: a }, '2026-12-22').length, 0);
});
await test('two devices: newest settings, and both devices’ checkmarks', () => {
  const s = (t) => [{ id: 'x', tick: t[0] }, { id: 'y', tick: t[1] }], a = { ts: 10, built: 3, list: [], sessions: s([8, 0]) }, b = { ts: 12, built: 3, list: [], sessions: s([0, 12]) };
  assert.deepEqual(mergeFinals(a, b).sessions.map((x) => x.tick), [8, 12]); assert.deepEqual(mergeFinals(a, b), mergeFinals(b, a));
  assert.equal(mergeFinals({ ...a, built: 2 }, b), b); assert.equal(mergeFinals(null, b), b);
});
await test('the AI gets no grades, only so many sessions, and can’t answer ones it wasn’t asked about', () => {
  const r = finalsInput({ classes: [{ name: 'Bio', date: '2026-12-21', grade: 71, level: 'hard' }], sessions: Array.from({ length: 99 }, () => ({ name: 'Bio', date: T, min: 30, kind: 'learn', topics: ['Cells'] })) });
  assert.equal(r.n, MAX_SESSIONS); assert.ok(!JSON.stringify(r.input).includes('71')); assert.equal(finalsInput({}), null); assert.equal(finalsInput({ sessions: 'x' }), null);
  assert.deepEqual(cleanFinals({ items: [{ n: 0, todo: 'a' }, { n: 0, todo: 'b' }, { n: 9, todo: 'c' }, { n: 1, todo: ' ' }], tip: 't' }, 2), { items: { 0: 'a' }, tip: 't' });
});
if (fails.length) { console.log(`${fails.length} failed`); process.exit(1); }
