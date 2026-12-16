// Skill history: the rule, trimming, change over time, test scores, and combining two devices.
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.window ??= globalThis;
const { level, percent, logAnswer, mergeSkillLog, skillNow, skillChange, skillList, weakSkills, testScores, scoreStory } = await import('../js/skills.js');
const { store } = await import('../js/store.js');
const { recordAP } = await import('../js/content/ap-bank.js');

const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
const log = (bits, ts = 1) => [...bits].map((b, i) => ({ ts: ts + i, right: +b }));
console.log('Skill history');

test('the rule, at its edges', () => {
  const l = (c, t) => level(c, t).label;
  assert.equal(l(0, 0), 'Not enough yet'); assert.equal(l(4, 4), 'Not enough yet'); assert.equal(l(undefined, undefined), 'Not enough yet');
  assert.equal(l(2, 5), 'Weak'); assert.equal(l(59, 100), 'Weak'); assert.equal(l(3, 5), 'Shaky'); assert.equal(l(6, 10), 'Shaky');
  assert.equal(l(79, 100), 'Shaky'); assert.equal(l(4, 5), 'Good'); assert.equal(l(10, 10), 'Good');
});
test('the percent shown never disagrees with the label', () => {
  for (let t = 5; t <= 300; t++) for (let c = 0; c <= t; c++) { const p = percent(c, t), id = level(c, t).id; assert.equal(id, p < 60 ? 'weak' : p < 80 ? 'shaky' : 'good', `${c}/${t}`); }
});
test('only the last 10 answers are kept, even when saved at the same moment', () => {
  const d = {};
  for (let i = 0; i < 14; i++) logAnswer(d, 'SAT|math|Circles', i >= 12, 500);
  const l = d.skillLog['SAT|math|Circles'];
  assert.equal(l.length, 10); assert.equal(new Set(l.map((x) => x.ts)).size, 10); assert.deepEqual(l.map((x) => x.right), [0, 0, 0, 0, 0, 0, 0, 0, 1, 1]);
});
test('two devices combine by time, without repeats, newest 10 kept', () => {
  const m = mergeSkillLog({ a: log('1111111', 100), c: log('1') }, { a: log('0000000', 1), b: log('01') });
  assert.equal(m.a.length, 10); assert.deepEqual(m.a.map((x) => x.right), [0, 0, 0, 1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(m.b, log('01')); assert.deepEqual(m.c, log('1'));
  assert.deepEqual(mergeSkillLog({ a: log('101') }, { a: log('101') }).a, log('101'));
  assert.deepEqual(mergeSkillLog(undefined, undefined), {});
});
test('a new device keeps the history in the cloud', () => {
  store.logout(); mem.set('fm_data_guest', JSON.stringify({}));
  store.mergeIn({ skillLog: { 'SAT|math|Circles': log('10110') } });
  assert.deepEqual(store.data().skillLog['SAT|math|Circles'], log('10110'));
  store.mergeIn({ skillLog: {} }); store.mergeIn({});
  assert.equal(store.data().skillLog['SAT|math|Circles'].length, 5);
});
test('answers are logged for SAT, ACT and AP, and the old shapes stay the same', () => {
  store.logout(); mem.set('fm_data_guest', JSON.stringify({}));
  store.recordAnswer({ id: 'x', test: 'ACT', section: 'math', domain: 'D', skill: 'Circles' }, true);
  recordAP('ap-bio', { id: 7, unit: 'Unit 2: Cells' }, false);
  recordAP('hardest', { id: 8, unit: 'SAT Math' }, false);
  const d = store.data();
  assert.deepEqual(Object.keys(d.skillLog), ['ACT|math|Circles', 'AP|ap-bio|Unit 2: Cells']);
  assert.deepEqual(d.stats, { 'ACT|math|D': { c: 1, t: 1 } }); assert.deepEqual(Object.keys(d.ap[7]).sort(), ['c', 'cid', 'ts']);
});
test('older totals are used only until there are 5 recent answers', () => {
  const k = 'SAT|math|Circles', d = { skillStats: { [k]: { c: 9, t: 20 } }, skillLog: { [k]: log('1111') } };
  assert.deepEqual([skillNow(d, k).t, skillNow(d, k).recent, skillNow(d, k).level.id], [20, false, 'weak']);
  d.skillLog[k] = log('11111');
  assert.deepEqual([skillNow(d, k).t, skillNow(d, k).recent, skillNow(d, k).level.id], [5, true, 'good']);
});
test('change over time needs 10 answers', () => {
  assert.equal(skillChange({ skillLog: { k: log('111111111') } }, 'k'), null);
  assert.deepEqual(skillChange({ skillLog: { k: log('0100011101') } }, 'k'), { before: 1, now: 4, diff: 3 });
});
test('lists: lowest first, not enough yet last, only that test or class', () => {
  const d = { skillLog: { 'SAT|math|A': log('11111'), 'SAT|rw|B': log('00011'), 'SAT|rw|C': log('0'), 'ACT|math|A': log('00000'), 'AP|ap-bio|Unit 1': log('11100') } };
  assert.deepEqual(skillList(d, 'SAT').map((s) => s.skill), ['B', 'A', 'C']);
  assert.deepEqual(weakSkills(d, 'SAT').map((s) => s.skill), ['B']);
  assert.deepEqual(skillList(d, 'AP|ap-bio').map((s) => [s.skill, s.level.id]), [['Unit 1', 'shaky']]);
});
test('scores come only from full practice tests, and nothing is estimated', () => {
  const ex = (date, headline, o) => ({ id: date, kind: 'exam', test: 'SAT', date, headline, headlineLabel: 'Total score (400–1600)', title: 'T', ...o });
  const s = testScores({ attempts: [ex(30, 1300), ex(10, 1200), ex(20, 600, { headlineLabel: 'Section score (200–800)' }), ex(25, 30, { test: 'ACT' }), { kind: 'practice', test: 'SAT', date: 5 }] }, 'SAT');
  assert.deepEqual(s.map((x) => x.score), [1200, 1300]);
  const all = scoreStory(s, 0, 1400); assert.deepEqual([all.start.score, all.now.score, all.change, all.left], [1200, 1300, 100, 100]);
  assert.deepEqual([scoreStory(s, 15, 1400).start.score, scoreStory(s, 50, 1400).start.score, scoreStory(s, 50, 1400).change], [1200, 1300, null]);
  assert.equal(scoreStory([], 0, 1400).start, null); assert.equal(scoreStory(s, 0, 1250).left, 0);
});
await test('ratings: hard right moves it a lot, easy right barely; it settles as answers add up', async () => {
  const { rate, ratingText } = await import('../js/skills.js');
  const a = {}, b = {};
  rate(a, 'SAT|math|Percents', true, 4); rate(b, 'SAT|math|Percents', true, 1);
  assert.ok(a.skillElo['SAT|math|Percents'].r > 2 * b.skillElo['SAT|math|Percents'].r);
  const d = {}; for (let i = 0; i < 40; i++) rate(d, 'SAT|math|Slope', i % 2 === 0, 'medium');
  assert.ok(Math.abs(d.skillElo['SAT|math|Slope'].r) < 0.5, 'half right on medium stays near medium');
  assert.match(ratingText(d, 'SAT'), /^Slope: handles .* questions \(40 answers\)$/);
});
if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
console.log('Skill history OK.');
