// The study plan: same inputs give the same plan, never over the minutes, missed days, odd dates, and two devices.
import assert from 'node:assert/strict';
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.window ??= globalThis;
const { buildPlan, studyDays, daysBetween, addDays, validDate, taskDone, mergePlan, weekdayOf } = await import('../js/plan.js');
const { currentPlan, setPlan, removePlan, tick, planInputs } = await import('../js/plan-data.js');
const { store } = await import('../js/store.js');
const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
console.log('Study plan');
const ALL = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], WEEK = ALL.slice(0, 5);
const at = (d, h = 17) => new Date(2026, 11, d, h).getTime(); // December 2026; the 2nd is a Wednesday
const log = (bits, ts = 1) => [...bits].map((b, i) => ({ ts: ts + i, right: +b }));
const C = 'SAT|math|Systems of two linear equations in two variables', E = 'SAT|rw|Transitions';
function fresh(data = {}) { store.logout(); mem.clear(); mem.set('fm_data_guest', JSON.stringify(data)); return store.data(); }
const some = () => ({ skillLog: { [C]: log('00100'), [E]: log('11001') }, mistakes: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`alg.linear-eq|SAT|1|${i + 1}`, { ts: i, test: 'SAT', section: 'math', skill: 'x' }])) });
const mins = (day) => day.tasks.reduce((n, t) => n + t.min, 0);
const make = (o, now = at(2)) => { setPlan({ test: 'SAT', date: '2026-12-12', days: ALL, mins: 20, ...o }, now); return currentPlan(now); };

test('the same inputs give the same plan', () => {
  const d = fresh(some()), p = { test: 'SAT', date: '2026-12-20', days: WEEK, mins: 30 }, i = planInputs(d, p, at(2));
  assert.deepEqual(buildPlan(p, i), buildPlan(p, structuredClone(i)));
});
test('no day ever goes over the minutes, for any test, length or amount of data', () => {
  for (const data of [{}, some()]) for (const t of ['SAT', 'ACT', 'ap-bio', 'calculus']) for (const m of [10, 20, 30, 45]) for (const last of [3, 5, 12, 30]) {
    const d = fresh(data), p = { test: t, date: `2026-12-${String(last).padStart(2, '0')}`, days: ALL, mins: m }, b = buildPlan(p, planInputs(d, p, at(2)));
    for (const x of b.days) { assert.ok(mins(x) <= m, `${t} ${m} min: ${x.key} has ${mins(x)}`); assert.equal(new Set(x.tasks.map((q) => q.id)).size, x.tasks.length); if (x.kind === 'study') assert.ok(x.tasks.length, `${t} ${m}: empty ${x.key}`); }
  }
});
test('the weakest skill comes first, with its lesson before its practice', () => {
  fresh(some()); const t = make().tasks;
  assert.deepEqual(t.slice(0, 2).map((x) => [x.kind, x.key]), [['lesson', C], ['practice', C]]);
});
test('a mini mock the last study day before the test, and one short warm-up on test day', () => {
  fresh(some()); const { built } = make({ date: '2026-12-07', days: WEEK }); // a Monday, so the last study day is Friday
  assert.deepEqual(built.days.filter((x) => x.tasks.some((t) => t.kind === 'mock')).map((x) => x.key), ['2026-12-04']);
  const td = built.days.at(-1); assert.equal(td.kind, 'test'); assert.ok(mins(td) <= 5); assert.ok(td.tasks.every((t) => t.kind === 'cards'));
  assert.deepEqual(built.days.filter((x) => x.kind === 'rest').map((x) => weekdayOf(x.key)), ['SA', 'SU']);
});
test('no data: a quick check first, then skills from every section', () => {
  fresh(); const p = make(); assert.equal(p.tasks[0].kind, 'check');
  assert.equal(p.built.days.flatMap((x) => x.tasks).filter((t) => t.kind === 'check').length, 1);
  assert.deepEqual([...new Set(p.built.days.flatMap((x) => x.tasks).filter((t) => t.kind === 'practice').map((t) => t.sec))].sort(), ['math', 'rw']);
});
test('test tomorrow, test today, and a date that passed', () => {
  fresh(some()); let p = make({ date: '2026-12-03' }); assert.equal(p.tasks[0].kind, 'mock'); assert.equal(p.built.days.length, 2);
  fresh(some()); p = make({ date: '2026-12-02' }); assert.equal(p.built.days.length, 1); assert.ok(p.tasks.every((t) => t.kind === 'cards'));
  fresh(some()); make({ date: '2026-12-03' }); assert.equal(currentPlan(at(4)).over, true); assert.equal(currentPlan(at(4)).tasks.length, 0);
});
test('a missed day moves forward, stays inside the minutes, and says what came off', () => {
  fresh(some()); const first = make({ mins: 30 }).tasks, p = currentPlan(at(3));
  assert.deepEqual(p.moved.missed, ['2026-12-02']); assert.ok(p.moved.carried >= 2);
  assert.deepEqual(p.tasks.slice(0, 2).map((t) => t.key), first.slice(0, 2).map((t) => t.key));
  assert.ok(p.tasks.reduce((n, t) => n + t.min, 0) <= 30); assert.equal(p.moved.off.length, first.filter((t) => t.kind === 'cards').length);
});
test('a rest day or several missed days in between doesn’t lose the open tasks', () => {
  fresh(some()); const first = make({ days: WEEK }, at(4)).tasks; // Friday
  currentPlan(at(5)); currentPlan(at(6)); // weekend
  const p = currentPlan(at(8)); // Tuesday, so Friday and Monday were missed
  assert.deepEqual(p.moved.missed, ['2026-12-04', '2026-12-07']); assert.equal(p.tasks[0].key, first[0].key);
});
test('finished work isn’t called missed and doesn’t come back', () => {
  fresh(some()); for (const t of make().tasks) tick(t.id, true, at(2)); const p = currentPlan(at(3));
  assert.equal(p.moved, null); assert.ok(!p.tasks.some((t) => t.moved));
});
test('open tasks that no longer fit before the test are named', () => {
  fresh(some()); make({ date: '2026-12-04' }); const p = currentPlan(at(3)); // only the mini-mock day is left
  assert.ok(p.moved.off.length >= 2); assert.equal(p.tasks[0].kind, 'mock');
});
test('today’s list stays put while the student works, and ticks off from real work', () => {
  const d = fresh(some()), before = make().tasks, pr = before.find((t) => t.kind === 'practice'), le = before.find((t) => t.kind === 'lesson');
  const now = Date.now; let clock = at(2) + 1000; Date.now = () => clock++;
  try { for (let i = 0; i < pr.n; i++) store.recordAnswer({ id: `q${i}`, test: 'SAT', section: 'math', domain: 'D', skill: pr.skill }, true); } finally { Date.now = now; }
  d.learned[`${le.course}/${le.lid}`] = at(2);
  const after = currentPlan(at(2) + 60000).tasks;
  assert.deepEqual(after.map((t) => t.id), before.map((t) => t.id));
  assert.equal(after.find((t) => t.id === pr.id).done, 'work'); assert.equal(after.find((t) => t.id === le.id).done, 'work');
});
test('retries, cards and the mini mock tick off from real work too', () => {
  const plan = { ticks: {} }, d = { mistakes: { a: { ts: 5 } }, setProgress: { s: { studied: 12 } }, attempts: [{ test: 'SAT', date: 50, kind: 'practice', title: 'Mini mock' }], ap: { 7: { ts: 60, cid: 'x', c: 1 } } };
  const t = (o) => taskDone(d, plan, { since: 10, id: 'i', ...o });
  assert.equal(t({ kind: 'review', ids: ['a'] }), ''); assert.equal(t({ kind: 'review', ids: ['gone'] }), 'work'); assert.equal(t({ kind: 'review', cid: 'x', ids: ['7'] }), 'work');
  assert.equal(t({ kind: 'cards', set: 's', base: 0, n: 12 }), 'work'); assert.equal(t({ kind: 'cards', set: 's', base: 5, n: 12 }), '');
  assert.equal(t({ kind: 'mock', test: 'SAT' }), 'work'); assert.equal(t({ kind: 'mock', test: 'ACT' }), '');
});
test('changing the minutes keeps what’s done today and stays inside the new minutes', () => {
  fresh(some()); const t = make({ mins: 30 }).tasks; tick(t[0].id, true, at(2));
  const p = make({ mins: 20 }, at(2, 18)); assert.equal(p.tasks[0].id, t[0].id); assert.ok(p.tasks[0].done); assert.ok(p.tasks.reduce((n, x) => n + x.min, 0) <= 20);
});
test('clock changes don’t add, skip or repeat a day', () => {
  assert.equal(daysBetween('2027-03-10', '2027-03-20'), 10); assert.equal(daysBetween('2026-10-20', '2026-11-05'), 16); assert.equal(addDays('2027-03-13', 1), '2027-03-14'); assert.equal(addDays('2026-10-31', 2), '2026-11-02');
  const l = studyDays({ date: '2027-04-01', days: ALL }, '2027-03-01'); assert.equal(l.length, 31); assert.equal(new Set(l).size, 31);
  assert.ok(validDate('2027-02-28')); for (const x of ['2027-02-30', '', 'x', null]) assert.ok(!validDate(x));
});
test('two devices: newest settings win, first list of the day stays, newest tick wins', () => {
  const S = (ts, id) => ({ ts, tasks: [{ id }] }), k = '2026-12-03';
  const a = { ts: at(2), mins: 20, date: 'a', ticks: { x: 5, y: -9 }, snaps: { [k]: S(at(3, 8), 'A') } }, b = { ts: at(2) - 5, mins: 30, date: 'b', ticks: { x: -3, y: 4, z: 1 }, snaps: { [k]: S(at(3, 7), 'B'), '2026-12-01': S(at(1), 'old') } };
  for (const m of [mergePlan(a, b), mergePlan(b, a)]) { assert.equal(m.mins, 20); assert.equal(m.snaps[k].tasks[0].id, 'B'); assert.ok(m.snaps['2026-12-01']); assert.deepEqual(m.ticks, { x: 5, y: -9, z: 1 }); }
  const changed = { ...a, ts: at(3, 9), snaps: {} }; assert.equal(mergePlan(changed, b).snaps[k], undefined);
  assert.equal(mergePlan(null, a), a); assert.equal(mergePlan({ ts: at(9), off: true }, a).off, true); assert.equal(mergePlan({ ts: 1, off: true }, a), a);
});
test('a new device gets the plan from the cloud, and a removed plan stays removed', () => {
  fresh(); store.mergeIn({ plan: { ts: 5, test: 'SAT', date: '2026-12-12', days: ALL, mins: 20 } }); assert.equal(store.data().plan.mins, 20);
  removePlan(at(2)); store.mergeIn({ plan: { ts: 5, test: 'SAT', date: '2026-12-12', days: ALL, mins: 20 } }); assert.equal(currentPlan(at(2)), null);
});
if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
console.log('Study plan OK.');
