// E&M questions: the figure kit, bank questions with and without `extra`, remixes, the mistake record,
// and the rich lesson check fields. Run with `node tests/em.test.js` (part of `npm test`).
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.window ??= globalThis;
const { figure, FIGURE_KINDS } = await import('../js/content/em/figures.js');
const { GOLD, TEMPLATES } = await import('../js/content/em/all.js');
const { MISTAKES } = await import('../js/content/em/mistakes.js');
const { EM_LOCAL, EM_COURSE, remixOf, practiceFor, withLocal, toBank } = await import('../js/content/em/bank.js');
const { noteMistake, noteRight, openMistakes, mergeMisconceptions } = await import('../js/misconceptions.js');
const { shuffled } = await import('../js/content/ap-bank.js');
const { validateBlock } = await import('../js/content/blocks.js');
const qx = await import('../js/qextra.js');

const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
const plain = (s) => String(s ?? '');

console.log('E&M questions');
test('every figure kind draws an SVG with alt text and no NaN', () => {
  for (const kind of FIGURE_KINDS) {
    const svg = figure({ kind, params: {}, alt: 'Alt for ' + kind });
    assert.match(svg, /^<svg[^>]*role="img"[^>]*aria-label="Alt for /, kind);
    assert.ok(svg.includes('<title>Alt for ' + kind + '</title>'), kind);
    assert.ok(!/NaN|undefined/.test(svg), `${kind} has NaN or undefined`);
  }
  assert.equal(figure({ kind: 'nope' }), '');
});
test('every figure used by a gold question, its steps and the mistakes renders', () => {
  const specs = [...GOLD.flatMap((g) => [g.figure, ...g.steps.map((s) => s.figure)]), ...Object.values(MISTAKES).map((m) => m.figure)].filter(Boolean);
  for (const f of specs) { assert.ok(FIGURE_KINDS.includes(f.kind), f.kind); assert.ok(!/NaN|undefined/.test(figure(f)), f.kind); }
});
test('every template gold question is in the E&M bank, and server copies with the same id win', () => {
  assert.equal(EM_LOCAL.length, TEMPLATES.length);
  assert.ok(EM_LOCAL.length >= 14);
  assert.equal(new Set(EM_LOCAL.map((q) => q.id)).size, EM_LOCAL.length);
  const server = [{ ...EM_LOCAL[0], stem: 'server copy' }, { id: 99, unit: 'x', stem: 's', choices: ['a', 'b'], answer: 0 }];
  const all = withLocal(EM_COURSE, server);
  assert.equal(all.length, EM_LOCAL.length + 1);
  assert.equal(all.filter((q) => q.id === EM_LOCAL[0].id).length, 1);
  assert.equal(all.find((q) => q.id === EM_LOCAL[0].id).stem, 'server copy');
  assert.equal(withLocal('ap-physics-1', server), server);
  // Once the questions are in Supabase they have number ids: no duplicates, and the built-in ids stay.
  const pushed = withLocal(EM_COURSE, EM_LOCAL.map((q, i) => ({ ...q, id: 5000 + i })));
  assert.deepEqual(pushed.map((q) => q.id), EM_LOCAL.map((q) => q.id));
});
test('a bank question lines up its extra parts with its choices and steps', () => {
  for (const q of EM_LOCAL) {
    assert.equal(q.extra.choices.length, q.choices.length);
    assert.equal(q.extra.steps.length, q.steps.length);
    assert.equal(q.choiceExpl.length, q.choices.length);
  }
});
test('shuffling moves extra choices with their choices; ordered choices stay put', () => {
  const q = EM_LOCAL.find((x) => !x.extra.ordered);
  for (let k = 0; k < 20; k++) {
    const s = shuffled(q);
    s.choices.forEach((c, i) => { const j = q.choices.indexOf(c); assert.equal(s.extra.choices[i], q.extra.choices[j]); assert.equal(s.choiceExpl[i], q.choiceExpl[j]); });
    assert.equal(s.choices[s.answer], q.choices[q.answer]);
  }
  const o = EM_LOCAL.find((x) => x.extra.ordered);
  assert.ok(o, 'a number question keeps its order');
  assert.deepEqual(shuffled(o).choices, o.choices);
});
test('old questions without extra render nothing new', () => {
  const old = { id: 1, stem: 'S', choices: ['a', 'b'], answer: 0, choiceExpl: ['x', 'y'], steps: ['one'] };
  for (const f of ['stemFigureHTML', 'mistakesHTML', 'moreHTML']) assert.equal(qx[f](old, plain), '', f);
  assert.equal(qx.ideaHTML(old, plain), '');
  assert.equal(qx.choicesXHTML(old, null, plain), '');
  assert.equal(qx.stepsXHTML(old, plain), null);
  assert.deepEqual(qx.mistakeIds(old), []);
  assert.equal(shuffled(old).extra, undefined);
});
test('rich questions render the figure, idea, kid version, titled steps, mistakes and ideas', () => {
  const q = EM_LOCAL[1];
  assert.match(qx.stemFigureHTML(q), /<svg/);
  assert.match(qx.ideaHTML(q, plain), /Explain it like I'm 10/);
  const steps = qx.stepsXHTML(q, plain);
  assert.equal((steps.match(/<li>/g) || []).length, q.steps.length);
  assert.match(steps, /<svg/);
  const wrong = q.choices.findIndex((_, i) => i !== q.answer);
  const ch = qx.choicesXHTML(q, wrong, plain);
  assert.match(ch, /You picked/); assert.match(ch, /Explain more/); assert.match(ch, /Mistake: /);
  const made = qx.mistakeAt(q, wrong);
  assert.ok(made && MISTAKES[made]);
  assert.match(qx.mistakesHTML(q, plain, made), /You made this one/);
  assert.match(qx.moreHTML(q, plain), /The ideas behind this/);
  assert.equal(qx.mistakeAt(q, q.answer), null);
});
test('remixes are deterministic, differ by seed, and keep the template', () => {
  for (const q of EM_LOCAL) {
    const a = remixOf(q, 42), b = remixOf(q, 42);
    assert.deepEqual(a, b);
    assert.equal(a.extra.template, q.extra.template);
    assert.equal(a.extra.seed, 42);
  }
  const t = EM_LOCAL.find((q) => q.extra.template === 'em-gold-4');
  assert.notDeepEqual(remixOf(t, 1).stem + remixOf(t, 1).choices, remixOf(t, 2).stem + remixOf(t, 2).choices);
  assert.equal(remixOf({ id: 1, choices: [] }, 1), null);
});
test('"Practice this" makes questions that test that mistake', () => {
  const qs = practiceFor('ground-neutral', 4, 5);
  assert.equal(qs.length, 4);
  for (const q of qs) assert.ok(q.extra.choices.some((c, i) => i !== q.answer && c.mistake === 'ground-neutral'));
  assert.deepEqual(practiceFor('not-a-mistake'), []);
});
test('mistake record: counts, keeps the last 10 questions, fixed after 3 right in a row', () => {
  const d = {};
  noteMistake(d, 'r-not-r2', 'q1', 10); noteMistake(d, 'r-not-r2', 'q2', 20); noteMistake(d, 'scalar-add', 'q1', 15);
  assert.equal(d.misconceptions['r-not-r2'].n, 2);
  assert.deepEqual(d.misconceptions['r-not-r2'].qids, ['q2', 'q1']);
  for (let i = 0; i < 15; i++) noteMistake(d, 'scalar-add', 'x' + i, 30 + i);
  assert.equal(d.misconceptions['scalar-add'].qids.length, 10);
  assert.equal(openMistakes(d)[0].id, 'scalar-add');
  noteRight(d, ['r-not-r2', 'r-not-r2', 'not-recorded'], 50); noteRight(d, ['r-not-r2'], 51);
  assert.equal(d.misconceptions['r-not-r2'].fixed, false);
  assert.equal(d.misconceptions['not-recorded'], undefined);
  noteRight(d, ['r-not-r2'], 52);
  assert.equal(d.misconceptions['r-not-r2'].fixed, true);
  assert.ok(!openMistakes(d).some((m) => m.id === 'r-not-r2'));
  noteMistake(d, 'r-not-r2', 'q9', 60);
  assert.equal(d.misconceptions['r-not-r2'].fixed, false);
  assert.equal(d.misconceptions['r-not-r2'].streak, 0);
  noteMistake(d, null, 'q'); assert.equal(Object.keys(d.misconceptions).length, 2);
});
test('mistake records merge: newest copy wins, count never drops', () => {
  const a = { x: { n: 2, last: 50, qids: ['a'], fixed: true, streak: 3 }, y: { n: 1, last: 5, qids: [], fixed: false, streak: 0 } };
  const b = { x: { n: 5, last: 10, qids: ['b'], fixed: false, streak: 0 }, z: { n: 1, last: 1, qids: [], fixed: false, streak: 0 } };
  const m = mergeMisconceptions(a, b);
  assert.deepEqual(Object.keys(m).sort(), ['x', 'y', 'z']);
  assert.equal(m.x.fixed, true); assert.equal(m.x.n, 5); assert.deepEqual(m.x.qids, ['a']);
  assert.deepEqual(mergeMisconceptions(undefined, b), b);
});
test('lesson checks accept the rich fields and catch bad ones', () => {
  const g = GOLD[0];
  const b = { type: 'mcq', q: g.stem, answer: g.answer, figure: g.figure, idea: g.idea, simple: g.simple, more: g.more, concepts: g.concepts, mistakes: g.mistakes,
    steps: g.steps.map((s) => ({ title: s.title, text: s.text, figure: s.figure })), choices: g.choices.map((c) => ({ text: c.text, why: c.why, short: c.short, more: c.more, mistake: c.mistake })) };
  assert.deepEqual(validateBlock(b), []);
  assert.deepEqual(validateBlock({ type: 'mcq', q: 'Q', answer: 0, choices: [{ text: 'a' }, { text: 'b' }] }), []);
  assert.ok(validateBlock({ ...b, figure: { kind: 'nope' } }).length);
  assert.ok(validateBlock({ ...b, steps: [{ title: 'x' }] }).length);
  assert.ok(validateBlock({ ...b, mistakes: [{ id: 'x' }] }).length);
});
test('toBank keeps remix seeds and every template has gold', () => {
  assert.equal(TEMPLATES.length, GOLD.length);
  assert.equal(toBank(GOLD[0], 7).extra.seed, 7);
  assert.equal(toBank(GOLD[0]).extra.seed, null);
});

test('potential from a field graph, added up in small steps along the drawn line', () => {
  const t = TEMPLATES.find((q) => q.id === 'em-l6-field-area');
  for (let k = 0; k < 8; k++) {
    if (!t.valid({ k })) continue;
    const q = t.make({ k }), [[, E], [d]] = q.figure.params.curves[0].pts; let V = +q.stem.match(/is \$(\d+)\$ V/)[1];
    for (let i = 0; i < 1000; i++) V -= E * (1 - (i + 0.5) / 1000) * (d / 1000);
    assert.ok(Math.abs(V - t.solve({ k })) < 1e-6); assert.equal(q.choices[q.answer].text, `$${+V.toFixed(6)}$ V`);
  }
});
const { readFileSync } = await import('node:fs');
const { lessonsSql } = await import('../tools/gen-em-sql.mjs');
test('the Supabase file for Units 8-10 matches the lessons here', () => {
  const sql = readFileSync(new URL('../supabase/em_units_8_10_lessons.sql', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(sql === lessonsSql, 'run: node tools/gen-em-sql.mjs');
});
const { applyContent } = await import('../js/content/live.js');
const { getCourse } = await import('../js/content/courses.js');
test('blocks_v2 wins over blocks and the quick check; a lesson without it is unchanged', () => {
  const check = { q: 'q', choices: ['a', 'b'], answer: 0, why: '' }, one = [{ type: 'text', html: '1' }], two = [{ type: 'text', html: '2' }];
  const row = (id, x) => ({ course_id: 'c', id, sort: 0, title: id, mins: 1, body: '', check, ...x });
  applyContent({ courses: [{ id: 'c', sort: 0, title: 'C' }], lessons: [row('new', { blocks: one, blocks_v2: two }), row('old', { blocks: one }), row('short', { blocks_v2: null })] });
  const [a, b, c] = getCourse('c').lessons;
  assert.deepEqual(a.blocks, two); assert.equal(a.check, undefined);
  assert.deepEqual(b.blocks, one); assert.deepEqual(b.check, check);
  assert.equal(c.blocks, undefined); assert.deepEqual(c.check, check);
});

if (fails.length) { console.log(`\n${fails.length} failed.`); process.exit(1); }
console.log('All good.');
