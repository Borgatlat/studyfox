// Progress sync: combining this device's progress with the cloud copy must never lose either side's work.
// Uses store.mergeIn(), the call js/cloud.js makes after signing in.
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.window ??= globalThis;
const { store } = await import('../js/store.js');
const { endRun, setAside } = await import('../js/paused.js');

const KEY = 'fm_data_guest';
// Start with `local` saved on this device, pull `remote`, and return the result.
function sync(local, remote) {
  store.logout(); // clears the in-memory copy
  mem.set(KEY, JSON.stringify(local));
  store.mergeIn(JSON.parse(JSON.stringify(remote)));
  return store.data();
}

const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }

console.log('Progress sync');
const ans = (c, ts) => ({ c, ts, cid: 'ap-bio' });
test('a new device keeps the AP history in the cloud', () => {
  assert.deepEqual(sync({}, { ap: { 1: ans(1, 10), 2: ans(0, 20) } }).ap, { 1: ans(1, 10), 2: ans(0, 20) });
});
test('the mistake record syncs: newest copy of each mistake wins, counts never drop', () => {
  const m = (n, last, fixed = false) => ({ n, last, qids: [], fixed, streak: fixed ? 3 : 0 });
  const out = sync({ misconceptions: { 'r-not-r2': m(1, 90, true), 'scalar-add': m(2, 5) } }, { misconceptions: { 'r-not-r2': m(4, 10), 'U-sign': m(1, 1) } }).misconceptions;
  assert.deepEqual(Object.keys(out).sort(), ['U-sign', 'r-not-r2', 'scalar-add']);
  assert.equal(out['r-not-r2'].fixed, true);
  assert.equal(out['r-not-r2'].n, 4);
  assert.equal(sync({}, {}).misconceptions, undefined);
});
test('AP answers from both devices combine, newest result wins', () => {
  assert.deepEqual(sync({ ap: { 1: ans(1, 50), 3: ans(1, 5) } }, { ap: { 1: ans(0, 10), 2: ans(0, 20) } }).ap, { 1: ans(1, 50), 2: ans(0, 20), 3: ans(1, 5) });
  assert.deepEqual(sync({ ap: { 1: ans(0, 10) } }, { ap: { 1: ans(1, 50) } }).ap, { 1: ans(1, 50) });
});
test('focus sessions from both devices combine without repeats, newest 60 kept', () => {
  const log = (a, n) => Array.from({ length: n }, (_, i) => ({ ts: a + i, mins: 10 })).reverse();
  assert.deepEqual(sync({ focusLog: log(3, 2) }, { focusLog: log(1, 3) }).focusLog.map((x) => x.ts), [4, 3, 2, 1]);
  const many = sync({ focusLog: log(1000, 50) }, { focusLog: log(1, 50) }).focusLog;
  assert.equal(many.length, 60); assert.equal(many[0].ts, 1049);
});
test('the best sprint is the lower time; other modes keep the higher score', () => {
  const s = (best) => ({ speed: { best, runs: [] } });
  const b = sync(s({ 'sprint|SAT|math||mixed': 90, 'clock|SAT|math|120|mixed': 5 }), s({ 'sprint|SAT|math||mixed': 70, 'clock|SAT|math|120|mixed': 9, 'sprint|SAT|rw||mixed': 80 })).speed.best;
  assert.deepEqual(b, { 'sprint|SAT|math||mixed': 70, 'clock|SAT|math|120|mixed': 9, 'sprint|SAT|rw||mixed': 80 });
});
test('a new device’s default settings don’t replace saved ones', () => {
  const st = sync({}, { settings: { testDate: '2027-03-13', target: { SAT: 1520, ACT: 33 }, lang: 'es' } }).settings;
  assert.equal(st.testDate, '2027-03-13'); assert.deepEqual(st.target, { SAT: 1520, ACT: 33 }); assert.equal(st.lang, 'es');
});
test('a setting changed on this device wins over an older cloud copy', () => {
  store.logout(); mem.set(KEY, JSON.stringify({}));
  store.data().settings.testDate = '2027-05-01'; store.save();
  store.mergeIn({ settings: { testDate: '2027-03-13' } });
  assert.equal(store.data().settings.testDate, '2027-05-01');
});
test('clearing the test date stays cleared after a sync', () => {
  store.logout(); mem.set(KEY, JSON.stringify({ settings: { testDate: '2027-03-13' } }));
  store.data().settings.testDate = ''; store.save();
  store.mergeIn({ settings: { testDate: '2027-03-13' } });
  assert.equal(store.data().settings.testDate, '');
});
test('a newer change in the cloud wins over an older change here', () => {
  const local = { settings: { testDate: 'A' }, settingsTs: { testDate: 100 } }, remote = { settings: { testDate: 'B' }, settingsTs: { testDate: 200 } };
  assert.equal(sync(local, remote).settings.testDate, 'B');
  assert.equal(sync(remote, local).settings.testDate, 'B');
});
const T = (id, kind = 'exam', n = 2) => ({ id, kind, title: id, modules: [{ qids: Array(n).fill('q') }] });
test('a paused test comes back after quick practice', () => {
  const d = { inProgress: T('exam') };
  setAside(d, 'practice', 'q1'); d.inProgress = T('q1', 'practice', 1);
  setAside(d, 'practice', 'q2'); d.inProgress = T('q2', 'practice', 10); // a second quick one doesn't push it out
  assert.equal(d.pausedTest.id, 'exam'); assert.equal(endRun(d).id, 'exam'); assert.equal(d.pausedTest, null); assert.equal(endRun(d), null);
});
test('paused sets are kept, one-question runs aren’t, and a new full test replaces everything', () => {
  let d = { inProgress: T('set', 'practice', 10) }; setAside(d, 'practice', 'x'); assert.equal(d.pausedTest.id, 'set');
  d.inProgress = T('exam'); setAside(d, 'practice', 'y'); assert.equal(d.pausedTest.id, 'exam');
  d = { inProgress: T('one', 'practice', 1) }; setAside(d, 'practice', 'x'); assert.ok(!d.pausedTest);
  d = { inProgress: T('a'), pausedTest: T('b') }; setAside(d, 'exam', 'c'); assert.equal(d.pausedTest, null);
});
test('tests in progress sync: the latest change wins, and nothing is lost without times', () => {
  let s = sync({ inProgress: null, runTs: 20 }, { inProgress: T('old'), pausedTest: T('p'), runTs: 10 }); assert.equal(s.inProgress, null); assert.equal(s.pausedTest, null);
  s = sync({ inProgress: T('old'), runTs: 10 }, { inProgress: T('q', 'practice'), pausedTest: T('p'), runTs: 20 }); assert.equal(s.inProgress.id, 'q'); assert.equal(s.pausedTest.id, 'p');
  assert.equal(sync({}, { inProgress: T('c'), runTs: 10 }).inProgress.id, 'c'); assert.equal(sync({ runTs: 10 }, { inProgress: T('c') }).inProgress.id, 'c');
});
test('Deep Dig answers saved for review combine', () => {
  const s = sync({}, { digReview: [{ pid: 'p1', answer: 'x', ts: 1 }] }); assert.equal(s.digReview.length, 1);
  assert.equal(sync({ digReview: [{ pid: 'p2', answer: 'y', ts: 2 }] }, { digReview: [{ pid: 'p1', answer: 'x', ts: 1 }] }).digReview.length, 2);
});
test('flashcards: each card keeps its newest rating from either device', () => {
  const s = sync({ setProgress: { d: { edited: 1, studied: 3, cards: { a: { ts: 9, ivl: 4 }, b: { ts: 1, ivl: 1 } } } } }, { setProgress: { d: { edited: 5, studied: 5, cards: { b: { ts: 7, ivl: 8 }, c: { ts: 2 } } } } });
  assert.deepEqual(s.setProgress.d.cards, { a: { ts: 9, ivl: 4 }, b: { ts: 7, ivl: 8 }, c: { ts: 2 } }); assert.equal(s.setProgress.d.studied, 5);
  assert.deepEqual(sync({ setProgress: { d: { edited: 1, mastery: { 0: 2 } } } }, { setProgress: {} }).setProgress.d.mastery, { 0: 2 }); // old progress without cards still syncs
});
test('other progress still combines as before', () => {
  const d = sync({ activity: { '2026-12-01': 2 }, learned: { 'a/1': 5 } }, { activity: { '2026-12-01': 7, '2026-11-30': 1 }, learned: { 'b/1': 6 } });
  assert.deepEqual(d.activity, { '2026-12-01': 7, '2026-11-30': 1 }); assert.deepEqual(d.learned, { 'a/1': 5, 'b/1': 6 });
});

if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
console.log('Progress sync OK.');
