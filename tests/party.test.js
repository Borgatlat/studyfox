// Study Party: every Deep Dig prompt's checker (right and wrong answers), scoring, turns and saved answers.
import assert from 'node:assert/strict';
import { checkDig, distance, factAnswers, norm, validPrompt } from '../js/dig-check.js';
import { DIG_PROMPTS, digPrompts } from '../js/content/dig-prompts.js';
import { applySettings } from '../js/content/settings.js';
import * as P from '../js/party.js';

const fails = [];
async function test(name, fn) { try { await fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
const by = Object.fromEntries(DIG_PROMPTS.map((p) => [p.id, p])), ok = (id, t) => assert.ok(checkDig(by[id], t), `${id}: "${t}" should count`), no = (id, t) => assert.equal(checkDig(by[id], t), null, `${id}: "${t}" shouldn't count`);

console.log('Prompts');
await test('60 of them, 20 of each kind, unique ids, all usable', () => {
  assert.equal(DIG_PROMPTS.length, 60); assert.equal(new Set(DIG_PROMPTS.map((p) => p.id)).size, 60);
  for (const c of ['physics', 'math', 'vocab']) assert.equal(DIG_PROMPTS.filter((p) => p.cat === c).length, 20);
  for (const p of DIG_PROMPTS) assert.ok(validPrompt(p), p.id);
});
await test('every fact: each answer and spelling finds its own answer, near misses never count', () => {
  for (const p of DIG_PROMPTS.filter((x) => x.kind === 'fact')) {
    const seen = new Map();
    for (const [d, s] of Object.entries(p.answers)) for (const a of s.split('|')) for (const f of a.split('=')) {
      const r = checkDig(p, f); assert.equal(r?.name, a.split('=')[0], `${p.id}: "${f}" found ${r?.name}`); assert.equal(r.depth, +d);
      assert.ok(!seen.has(f) , `${p.id}: "${f}" is listed twice`); seen.set(f, a);
      assert.ok(checkDig(p, `  The ${f.toUpperCase()}! `), `${p.id}: shouting "${f}"`);
    }
    for (const w of [...p.no.split('|').filter(Boolean), 'asdfgh', '', '   ', 'banana', '42', '<script>']) assert.equal(checkDig(p, w), null, `${p.id}: "${w}" counted`);
  }
});
await test('every math prompt: its example counts, and junk doesn’t', () => { for (const p of DIG_PROMPTS.filter((x) => x.kind === 'math')) { assert.ok(checkDig(p, p.example), p.id); for (const w of ['', ' ', 'banana', '-999999.5', '0.123, 0.456, 0.789, 1', 'process.exit()', '1;2;3;4', '('.repeat(90), '1/0', '1/0, 1/0']) assert.equal(checkDig(p, w), null, `${p.id}: "${w}"`); } });
const CASES = {
  p13: [['1, 24', '0.5, 48', '2 and 12', '48, 1/2'], ['2, 11', '-2, -12', '24', '0, 0']], p14: [['2, 10', '8, 5', '1, 14.14', '1, sqrt(200)'], ['10, 10', '2, 9', '2, -10']], p15: [['45, 3', '1500, 100'], ['3, 45', '15']],
  p16: [['1, 36', '6, 6'], ['6, 7']], p17: [['1, 12', '0.5, 24'], ['12', '3, 3']], p18: [['10, 15', '7, 42', '42, 7'], ['3, 3', '6, 6']], p19: [['8, 8', '20, 50'], ['8, 1', '2, 4']], p20: [['60, 1', '10, 6'], ['10, 5']],
  m1: [['60', '96'], ['48', '102', '55', '-60', '54.5']], m2: [['31', '79'], ['29', '83', '51', '57', '49']], m3: [['1', '72', '9'], ['5', '-8', '144', '0']], m4: [['2/5', '0.49', '3/7'], ['1/3', '1/2', '0.6']], m5: [['0, 3', '(-2, -1)', '0.5, 4'], ['5, 1', '1, 4']],
  m6: [['12, 0', '-3, 10'], ['1, 22/3', '2, 6']], m7: [['4', '900', '324'], ['9', '1', '1024', '8']], m8: [['12+6x', '3(2x+4)', '2(3x+6)', 'x+5x+12'], ['6x+12', '6 x + 12', '6x+11', '72', '6x + 12 + y']],
  m9: [['y=2x+1', 'y = 5', '3x-1', 'f(x) = -x+7'], ['x^2+1', 'y=2x', 'x=2']], m10: [['x^2-9', '(x-3)^2', '2x²-6x', 'x^2-9=0', '(x-3)(x+1)'], ['x-3', 'x^2+9', 'x^3-27', '0']], m11: [['2(x-1)^2+4', 'x^2-2x+5', '-(x-1)²+4'], ['(x+1)^2+4', '(x-1)^2-4', '4']],
  m12: [['5, 0', '-3, 4', 'sqrt(5), 2sqrt(5)'], ['5, 5', '3, 5']], m13: [['5, 12, 13', '13 12 5'.replaceAll(' ', ', '), '6, 8, 10'], ['1, 2, 3', '0, 5, 5', '-3, 4, 5', '1.5, 2, 2.5']], m14: [['-2x', 'y=5-2x'], ['2x', 'x=-2', '-2']],
  m15: [['-5, 0', '1, 4'], ['0, 1', '0, 7', '5, 5']], m16: [['10, 10', '-5, 25'], ['10, 12']], m17: [['6, 6, 12', '13, 5, 6', '0, 6, 18'], ['6, 8, 10', '7, 8, 9']], m18: [['150', '390', '-210'], ['60', '0.5', '210']], m19: [['0', '-5.9'], ['6', '-6', '7']], m20: [['26', '49.9'], ['25', '50', '20']],
};
await test('math prompts: several right and wrong answers each', () => { for (const p of DIG_PROMPTS.filter((x) => x.kind === 'math')) { assert.ok(CASES[p.id], `${p.id} has no cases`); CASES[p.id][0].forEach((t) => ok(p.id, t)); CASES[p.id][1].forEach((t) => no(p.id, t)); } });
await test('spelling: one slip is fine, a different word isn’t', () => {
  ok('v1', 'mitocondria'); ok('v1', 'Golgi body'); ok('v7', 'onomatopoea'); ok('v6', 'Brown vs. Board of Education'); ok('v4', 'Department of the Interior'); ok('p11', 'Schrödinger'); ok('v15', 'Broca’s area'); ok('p8', 'X-rays'); ok('v1', 'cell walls');
  for (const [id, w] of [['v2', 'mitosis'], ['v2', 'interphase'], ['p1', 'newton'], ['v16', 'price'], ['v16', 'the price'], ['v11', 'exaggerate'], ['p7', 'pluto'], ['v14', 'Johnson'], ['v8', 'unhappy'], ['p10', 'kinetic energy'], ['v3', 'nitrogen'], ['v9', 'verbose']]) no(id, w);
  assert.equal(distance('abcd', 'abdc'), 1); assert.equal(norm('The  Café!'), 'cafe');
});
await test('same answer in another form is the same answer', () => { const k = (id, t) => checkDig(by[id], t).key; assert.equal(k('m9', 'y=2x+1'), k('m9', '1+2x')); assert.equal(k('m16', '8, 12'), k('m16', '12, 8')); assert.equal(k('m4', '2/5'), k('m4', '0.4')); assert.equal(k('v1', 'mitochondrion'), k('v1', 'Mitochondria')); assert.notEqual(k('m5', '1, 5'), k('m5', '2, 7')); });
await test('Supabase can add, replace and hide prompts, and broken ones are skipped', () => {
  const good = { id: 'x1', cat: 'physics', level: 1, kind: 'fact', text: 'Hi', answers: { 1: 'a|bb' } };
  applySettings([{ key: 'dig_prompts', value: { hide: ['p1', 'nope'], add: [good, { ...good, id: 'p2', text: 'New' }, { id: 'bad' }, null, { ...good, id: 'x2', kind: 'math', type: 'number', rules: ['x > 5'], example: '3' }, { ...good, id: 'x3', answers: null }] } }]);
  const l = digPrompts(), g = (id) => l.find((p) => p.id === id); assert.equal(l.length, 60); assert.ok(!g('p1') && g('x1') && !g('x2') && !g('x3')); assert.equal(g('p2').text, 'New'); applySettings([]); assert.equal(digPrompts().length, 60);
});

console.log('Game');
await test('rarer facts dig deeper, harder prompts are worth more, wrong and blank dig nothing', () => {
  assert.deepEqual(P.scoreDig(by.p1, ['kg', 'candela', 'newton', '']).map((r) => r.m), [4, 20, 0, 0]); assert.ok(P.scoreDig(by.p10, ['lepton number'])[0].m > P.scoreDig(by.p1, ['candela'])[0].m);
});
await test('math: alone in your answer is deepest, shared is shallow, solo is in between', () => { assert.deepEqual(P.scoreDig(by.m16, ['8, 12', '12, 8', '0, 20', '1, 1']).map((r) => [r.depth, r.only]), [[2, false], [2, false], [5, true], [0, false]]); assert.equal(P.scoreDig(by.m16, ['8, 12'])[0].depth, 3); });
await test('deeper answers are real, and deeper than the best one given', () => { const d = P.deeper(by.p1, 3); assert.equal(d.length, 2); d.forEach((x) => assert.ok(checkDig(by.p1, x).depth > 3)); assert.deepEqual(P.deeper(by.p1, 5), []); assert.deepEqual(P.deeper(by.m1, 2), ['54']); });
await test('deals 6 different prompts, easy first, fresh ones first, two of each in a mix', () => {
  for (const c of Object.keys(P.DIG_CATS)) for (let i = 0; i < 30; i++) { const d = P.dealDig(DIG_PROMPTS, c); assert.equal(new Set(d.map((p) => p.id)).size, 6); assert.ok(d.every((p, k) => !k || p.level >= d[k - 1].level)); if (c === 'mix') assert.equal(d.filter((p) => p.cat === 'math').length, 2); else assert.ok(d.every((p) => p.cat === c)); }
  const seen = DIG_PROMPTS.filter((p) => p.cat === 'math').slice(0, 14).map((p) => p.id); assert.ok(P.dealDig(DIG_PROMPTS, 'math', seen).every((p) => !seen.includes(p.id))); assert.equal(P.dealDig(DIG_PROMPTS, 'math', DIG_PROMPTS.map((p) => p.id)).length, 6);
});
await test('everyone plays every round, and the first player changes', () => { assert.deepEqual(P.turnOrder(3, 0), [0, 1, 2]); assert.deepEqual(P.turnOrder(3, 4), [1, 2, 0]); });
await test('names and places', () => { assert.deepEqual(P.cleanNames(['  Ana ', 'ana', '', 'x'.repeat(40)]), ['Ana', 'ana 2', 'Player 3', 'x'.repeat(14)]); assert.equal(P.cleanNames(Array(9).fill('')).length, 6); assert.deepEqual(P.standings(['A', 'B', 'C'], [5, 9, 9]).map((r) => [r.name, r.place]), [['B', 1], ['C', 1], ['A', 3]]); });
await test('quiz points follow difficulty', () => { assert.equal(P.quizPoints({ difficulty: 3 }, true), 3); assert.equal(P.quizPoints({ difficulty: 3 }, false), 0); });
await test('“should count” answers merge from two devices without copies', () => { const a = [{ pid: 'p1', answer: 'Foo', ts: 1 }], b = [{ pid: 'p1', answer: 'foo', ts: 5 }, { pid: 'p2', answer: 'x', ts: 3 }]; const m = P.mergeDigReview(a, b); assert.deepEqual(m.map((r) => r.ts), [5, 3]); assert.deepEqual(P.mergeDigReview(m, undefined), m); assert.deepEqual(P.mergeDigReview(undefined, m), m); assert.equal(P.mergeDigReview(Array.from({ length: 150 }, (_, i) => ({ pid: 'p', answer: `a${i}`, ts: i })), []).length, 100); });

if (fails.length) { console.log(`${fails.length} Study Party test(s) failed.`); process.exit(1); }
console.log('Study Party OK.');
