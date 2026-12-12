// E&M free-response questions (js/content/em/frq.js): shape, diagrams, lesson placement, and every number recomputed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRQ_ON, FRQS, FRQ_TYPES, frqPoints, frqMinutes, getFrq } from '../js/content/em/frq.js';
import { figure } from '../js/content/em/figures.js';
import { validateBlock, isQuestion } from '../js/content/blocks.js';
import { getCourse } from '../js/content/courses.js';

const has = (id, ...xs) => { const t = JSON.stringify(getFrq(id)); for (const x of xs) assert.ok(t.includes(x), `${id}: ${x}`); };
const near = (a, b, tol = 0.02) => assert.ok(Math.abs(a - b) <= tol * Math.abs(b), `${a} vs ${b}`);
const fit = (x, y) => { const m = (v) => v.reduce((s, q) => s + q) / v.length, a = m(x), b = m(y); const k = x.reduce((s, v, i) => s + (v - a) * (y[i] - b), 0) / x.reduce((s, v) => s + (v - a) ** 2, 0); return [k, b - k * a]; };
const k = 8.99e9, e0 = 8.85e-12;

test('every question has a type, parts, points with a model line, and diagrams that draw', () => {
  assert.equal(new Set(FRQS.map((f) => f.id)).size, FRQS.length);
  const points = { mr: 10, tbr: 12, eda: 10, qqt: 8 }; // the exam's points for each type
  for (const f of FRQS) {
    assert.ok(FRQ_TYPES[f.type], f.id);
    assert.equal(frqPoints(f), points[f.type], f.id);
    assert.ok(frqMinutes(f) >= 20 && frqMinutes(f) <= 30, f.id);
    assert.ok(f.parts.length >= 3 && f.parts.length <= 4, f.id);
    for (const p of f.parts) { assert.ok(p.q && p.slip, f.id); for (const x of p.pts) assert.ok(x.a && x.t, f.id); }
    for (const g of [f.figure, ...f.parts.map((p) => p.figure)].filter(Boolean)) { assert.ok(figure(g).startsWith('<svg'), f.id); assert.ok(g.alt, f.id); }
    for (const s of [f.stem, ...f.parts.flatMap((p) => [p.q, p.slip, ...p.pts.flatMap((x) => [x.a, x.t])])]) {
      assert.equal((s.match(/\$/g) || []).length % 2, 0, `${f.id}: unpaired $ in ${s}`);
      assert.ok(!/undefined|—/.test(s), s);
    }
  }
  assert.equal(new Set(FRQS.map((f) => f.type)).size, 4);
});
test('free response is off: no lesson shows one, and a block would never count in the lesson score', () => {
  assert.equal(FRQ_ON, false);
  const c = getCourse('ap-physics-c-em');
  assert.ok(!c.lessons.some((l) => (l.blocks || []).some((b) => b.type === 'frq')));
  for (const f of FRQS) { assert.ok(c.lessons.some((l) => l.id === f.course), f.id); assert.deepEqual(validateBlock({ type: 'frq', id: f.id }), []); }
  assert.equal(isQuestion({ type: 'frq', id: 'em-frq-rod' }), false);
  assert.ok(validateBlock({ type: 'frq', id: '' }).length);
});
test('numbers', () => {
  // balance point and peak of the bisector field
  near(4 / (2 / 3) ** 2, 1 / (1 / 3) ** 2, 1e-9);
  const E = (y) => y / (1 + y * y) ** 1.5, top = 1 / Math.SQRT2;
  assert.ok(E(top) > E(top * 1.01) && E(top) > E(top * 0.99));
  // rod: integrate a charge density x^2 (beta = L = 1)
  let q = 0, f = 0; for (let i = 0; i < 1e4; i++) { const x = (i + 0.5) / 1e4; q += x * x / 1e4; f += x * x / (x * x) / 1e4; }
  near(q, 1 / 3, 1e-6); near(f, 1, 1e-6);
  // box
  near((110 - 50) * 0.09, 5.4, 1e-9); near(e0 * 5.4, 4.8e-11); has('em-frq-box', '-4.5', '+9.9', '5.4');
  // track
  const kqq = k * 5e-6 * 4e-6;
  near(kqq / 0.2, 0.9); near(kqq / 0.5, 0.36); near(Math.sqrt(2 * (kqq / 0.2 - kqq / 0.5) / 2e-3), 23); near(Math.sqrt(2 * kqq / 0.2 / 2e-3), 30);
  assert.ok(Math.sqrt(2 * (kqq / 0.04 / 2e-3) * 0.3) > 23.3, 'constant acceleration gives too much speed');
  // V graph
  near(40 - 150 * 0.2, 10, 1e-9); near(30 * 1.6e-19, 4.8e-18, 1e-9); near(Math.sqrt(2 * 4.8e-18 / 1.67e-27), 7.6e4);
  // experiments: the table, the line and the answer agree
  for (const [r, inv] of [[0.04, 625], [0.05, 400], [0.06, 278], [0.08, 156], [0.1, 100]]) near(1 / r ** 2, inv, 0.003);
  const [m1] = fit([625, 400, 278, 156, 100], [9.1, 5.7, 4.1, 2.2, 1.5]); near(m1 * 1e-3, 1.4e-5, 0.05); near(Math.sqrt(m1 * 1e-3 / k), 4e-8);
  const [m2, b2] = fit([1000, 667, 500, 333, 250], [359, 241, 182, 123, 94]); near(m2 * 1e-12 / 0.04, 8.8e-12); near(b2, 5, 0.1);
  // circuit
  const ceq = (c2) => 1 / (1 / 6 + 1 / (c2 + 4));
  near(ceq(2), 3, 1e-9); near(ceq(2) * 12 / 6 * 2, 12, 1e-9); near(ceq(6), 3.75, 1e-9); near(ceq(6) * 12 / 10, 4.5, 1e-9); near(0.5 * ceq(2) * 144, 216, 1e-9); near(0.5 * ceq(6) * 144, 270, 1e-9);
});
