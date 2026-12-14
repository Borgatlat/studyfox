// AP Physics C: Mechanics: lessons, question templates and free-response questions. Every number is worked out again here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getCourse } from '../js/content/courses.js';
import { validateBlock, gradeInput } from '../js/content/blocks.js';
import { figure } from '../js/content/em/figures.js';
import { remix, rng } from '../js/content/em/templates.js';
import { TEMPLATES, GOLD, MECH_LESSONS } from '../js/content/mech/all.js';
import { MECH_LOCAL, MECH_COURSE, withLocal, practiceFor } from '../js/content/em/bank.js';
import { MISTAKES } from '../js/content/em/mistakes.js';
import { MECH_FRQS, DROP } from '../js/content/mech/frq.js';
import { CART, PULL } from '../js/content/mech/frq-forces.js';
import { WELL, BAND, BAND_X2 } from '../js/content/mech/frq-energy.js';
import { PUSH, CART_V } from '../js/content/mech/frq-momentum.js';
import { FRQ_UNITS, loadFrqs, getFrq, frqPoints, frqMinutes, partName } from '../js/content/frq.js';
import { unitOf, topicOf } from '../js/content/physics-units.js';
import { problems } from '../tools/qcheck/checks.mjs';
import { mechChecksSource } from '../tools/em-lessons/gen-checks.mjs';
import { readFileSync } from 'node:fs';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-9), `${a} vs ${b}`);
const course = getCourse(MECH_COURSE), lesson = (id) => course.lessons.find((l) => l.id === id);
const LESSONS = ['kinematics', 'vectors-projectiles', 'center-of-mass', 'dynamics', 'friction-pulleys', 'drag', 'circular-gravity', 'energy', 'potential-energy', 'energy-conservation', 'momentum', 'collisions', 'rotation', 'torque', 'balance', 'two-step'];
const sum = (f, a, b, n = 20000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h; return s; };
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const walk = (o, fn) => { if (typeof o === 'string') fn(o); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => k !== 'params' && walk(v, fn)); };
const figs = (o, out = []) => { if (o && typeof o === 'object') { if (o.kind && o.alt !== undefined) out.push(o); Object.values(o).forEach((v) => figs(v, out)); } return out; };

// ---- Lessons --------------------------------------------------------------------------------------------------
test('each full lesson has valid blocks, 4 to 13 scored questions, a sim, a recap, and drawings that draw', () => {
  for (const id of LESSONS) {
    const l = lesson(id);
    assert.ok(l?.blocks, id);
    for (const b of l.blocks) assert.deepEqual(validateBlock(b), [], `${id}: ${JSON.stringify(b).slice(0, 120)}`);
    const qs = l.blocks.filter((b) => ['mcq', 'input', 'multi'].includes(b.type));
    assert.ok(qs.length >= 4 && qs.length <= 13, `${id}: ${qs.length} questions`);
    assert.ok(l.blocks.some((b) => b.type === 'sim') && l.blocks.some((b) => b.type === 'steps') && l.blocks.some((b) => b.title === 'Recap'));
    for (const q of qs) for (const c of q.choices || []) assert.ok(c.why, `${id}: choice without a reason`);
    for (const q of qs) for (const t of [q.q, ...(q.choices || []).map((c) => c.text)]) assert.ok(!t.includes('**'), `shows stars: ${t}`);
    for (const g of figs(l.blocks)) { assert.match(figure(g), /^<svg/); assert.ok(!/NaN|undefined/.test(figure(g))); assert.ok(g.alt.length > 10, g.kind); }
    walk(l, (s) => { assert.equal((s.match(/\$/g) || []).length % 2, 0, s); assert.ok(!/undefined|NaN|—|[\x00-\x09\x0b-\x1f]/.test(s), s); });
  }
});
test('the checks file is up to date', () => {
  assert.equal(readFileSync(new URL('../js/content/lessons/mech-checks.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), mechChecksSource());
});
test('lesson 1 numbers', () => {
  const x = (t) => t ** 3 - 6 * t * t + 9 * t;
  near(slope(x, 1), 0, 1); assert.ok(Math.abs(slope(x, 1)) < 1e-6 && Math.abs(slope(x, 3)) < 1e-6);
  assert.deepEqual([x(0), x(1), x(3), x(4)], [0, 4, 0, 4]);
  near(sum((t) => Math.abs(slope(x, t)), 0, 4), 12, 1e-4); near((x(1.001) - 2 * x(1) + x(0.999)) / 1e-6, -6, 1e-3);
  const v = (t) => 3 + sum((u) => 4 - u, 0, t, 400); near(v(4), 11, 1e-6); near(sum(v, 0, 4, 800), 33.3, 0.002);
  const [ball] = lesson('kinematics').blocks.filter((b) => b.type === 'input');
  const h = 14.7 ** 2 / 19.6; assert.ok(gradeInput(ball, String(h)).ok);
  for (const w of [2 * h, 14.7 / 9.8, 3 * h]) assert.ok(gradeInput(ball, w.toFixed(2)).why, w);
});
test('lesson 2 numbers', () => {
  const r = Math.PI / 180;
  near(Math.hypot(200 + 150 * Math.cos(60 * r), 150 * Math.sin(60 * r)), 304, 0.002); near(Math.atan2(130, 275) / r, 25, 0.02);
  near(Math.sqrt(9.8 / 9.8), 1); near(Math.hypot(6, 9.8), 11.5, 0.002);
  const t = (9 + Math.sqrt(81 + 4 * 4.9 * 12)) / 9.8; near(t, 2.73, 0.002); near(12 * t, 33);
  const [plane, robot] = lesson('vectors-projectiles').blocks.filter((b) => b.type === 'input');
  assert.ok(gradeInput(plane, Math.hypot(80, 18).toFixed(1)).ok); assert.ok(gradeInput(robot, String(Math.hypot(4, 3))).ok);
  for (const w of ['98', '62', '80']) assert.ok(gradeInput(plane, w).why);
  for (const w of ['7', '4', '3.6']) assert.ok(gradeInput(robot, w).why);
});

test('numbers in the newer lesson parts', () => {
  near(Math.hypot(6, 8), 10); near(Math.hypot(3, 4), 5); near(Math.atan2(3, 4) * 180 / Math.PI, 37, 0.01);
  // The table in "Reading motion from a table": equal x steps, and y = 5.0 - 4.9 t² to one decimal.
  const { params } = figs(lesson('vectors-projectiles').blocks).find((f) => f.kind === 'data-table' && f.params.rows[0][2] === '5.0');
  params.rows.forEach(([t, x, y], i) => { near(+t, 0.2 * i || 1e-9, i ? 0.001 : 1); near(+x, 0.3 * i || 1e-9, i ? 0.001 : 1); assert.equal((5 - 4.9 * t * t).toFixed(1), y); });
  // Every idea the exam questions need is taught before its question.
  const order = (id, title, check) => { const b = lesson(id).blocks, i = b.findIndex((x) => x.title === title), j = b.findIndex((x) => x.template === check); assert.ok(i >= 0 && j > i, `${check} after "${title}"`); };
  order('kinematics', 'The bend shows the acceleration', 'mech-l1-two-times'); order('kinematics', 'The bend shows the acceleration', 'mech-l1-chute');
  order('kinematics', 'A turn, or only a pause?', 'mech-l1-flatspot'); order('kinematics', 'The gap between two moving things', 'mech-l1-gap');
  order('vectors-projectiles', 'Subtracting arrows', 'mech-l2-minus'); order('vectors-projectiles', 'Reading motion from a table', 'mech-l2-video');
  order('vectors-projectiles', 'Which one lands first?', 'mech-l2-jets'); order('vectors-projectiles', 'When the viewer speeds up', 'mech-l2-ride');
  order('dynamics', 'First law: balanced forces', 'mech-l4-sign'); order('dynamics', 'Third law: pushes come in pairs', 'mech-l4-tug');
  order('friction-pulleys', 'What do you have to measure?', 'mech-l5-tray'); order('friction-pulleys', 'Pulleys', 'mech-l5-buckets');
  order('drag', 'Terminal speed', 'mech-l6-shuttle'); order('circular-gravity', 'Turning needs a force', 'mech-l7-wheel');
  order('energy', 'Energy has no direction', 'mech-l8-total'); order('energy', 'When the force changes', 'mech-l8-integral');
  order('potential-energy', 'Worked example: a stretchy band', 'mech-l9-strap'); order('potential-energy', 'From a force graph to an energy graph', 'mech-l9-pads');
  order('potential-energy', 'Reading an energy graph', 'mech-l9-points'); order('energy-conservation', 'Two questions, two tools', 'mech-l10-throw');
  order('energy-conservation', 'Worked example: average or right now?', 'mech-l10-power'); order('energy-conservation', 'Worked example: the lowest start that works', 'mech-l10-loop');
  order('momentum', 'A push over time', 'mech-l11-triangle'); order('momentum', 'Worked example: a ball off the floor, one small step at a time', 'mech-l11-bounce');
  order('momentum', 'Time or distance? Look at the axis', 'mech-l11-compare'); order('momentum', 'Turned around? Add. Still going the same way? Subtract.', 'mech-l11-slant');
  order('collisions', 'Two directions at once', 'mech-l12-right'); order('collisions', 'Worked example: two that meet at an angle and stick', 'mech-l12-angle'); order('collisions', 'Worked example: two that meet at an angle and stick', 'mech-l12-replace');
  order('collisions', 'Worked example: two carts with magnets', 'mech-l12-carts'); order('collisions', 'Worked example: energy graphs, one small step at a time', 'mech-l12-graphs');
});

const input = (id, n = 0) => lesson(id).blocks.filter((b) => b.type === 'input')[n];
/** The typed answer is right, and each listed wrong number gets its own explanation. */
const typed = (b, right, wrong) => { assert.ok(gradeInput(b, String(right)).ok, `${right}: ${b.q}`); for (const w of wrong) { const g = gradeInput(b, w.toFixed(2)); assert.ok(!g.ok && b.mistakes.some((m) => m.why === g.why), `${w}: ${b.q}`); } };
test('Unit 2 lesson numbers: center of mass and Newton', () => {
  near((3 * 1 + 2 * 6) / 5, 3); near((10 + 30 + 50 * 3) / 5, 38); near((10 + 30 * 3 + 50 + 30 - 30) / 5, 30);
  const lam = (x) => 3 + 2 * x, M = sum(lam, 0, 2), X = sum((x) => x * lam(x), 0, 2); near(M, 10); near(X, 11.3); near(X / M, 1.13);
  typed(input('center-of-mass'), (60 * 3) / 100, [1.5, 3, 180, (40 * 3) / 100]);
  near(100 / (2 * Math.sin(Math.PI / 6)), 100); near((10 * 9.8 - 50 * 0.6), 68); near((50 * 0.8) / 10, 4);
  typed(input('dynamics'), Math.hypot(6, 8) / 2, [14 / 2, 10, 20, (8 - 6) / 2]);
  near(sum((t) => (6 * t * t) / 3, 0, 3), 18, 1e-4);
});
test('Unit 2 lesson numbers: friction, pulleys, springs and drag', () => {
  const N = 5 * 9.8; near(0.6 * N, 29.4); near(0.4 * N, 19.6); near((35 - 19.6) / 5, 3.1);
  near((1 * 9.8) / 9, 1.1, 0.02); near(9.8 / 5, 1.96); near(2 * (9.8 + 1.96), 23.5, 0.002); near(3 * (9.8 - 1.96), 23.5, 0.002);
  typed(input('friction-pulleys'), (0.5 * 9.8) / 0.04, [0.5 / 0.04, (0.5 * 9.8) / 4]); assert.ok(gradeInput(input('friction-pulleys'), '120').ok);
  near(Math.sqrt((80 * 9.8) / 0.25), 56, 1e-3);
  // Step the fall forward in time and compare with the formula in the lesson.
  const [m, b] = [3, 1.5]; let v = 0; for (let t = 0; t < 2 - 1e-9; t += 1e-4) v += (9.8 - (b * v) / m) * 1e-4;
  typed(input('drag'), +v.toFixed(2), [19.6, 19.6 / Math.E, 19.6 * (1 + Math.E) - 19.6]); near(1 - 1 / Math.E, 0.63, 0.005); near(1 / Math.E, 0.37, 0.01);
});
test('Unit 2 lesson numbers: circles and gravity', () => {
  const v = (2 * Math.PI * 2) / 4; typed(input('circular-gravity'), (v * v) / 2, [v, v / 2, v / 4, 0]);
  near(Math.sqrt(9.8 * 10), 9.9, 1e-3); near(Math.sqrt(0.5 * 9.8 * Math.tan(Math.PI / 6)), 1.7, 0.02);
  // Gravity halfway down: add up the mass inside and compare.
  typed(input('circular-gravity', 1), (12 * 0.5 ** 3) / 0.5 ** 2, [12 * 4, 12 / 4, 12 / 8, 12]);
  const GM = 6.67e-11 * 5.97e24, r = 6.8e6, s = Math.sqrt(GM / r); near(s, 7.7e3, 0.01); near((2 * Math.PI * r) / s, 5.6e3, 0.01); near((2 * Math.PI * r) / s / 60, 93, 0.01); near((6.37 / 6.8) ** 2, 0.9, 0.03);
});

test('Unit 3 lesson numbers: work and kinetic energy', () => {
  near(0.5 * 0.15 * 400, 30); near(0.5 * 0.15 * 1600, 120); typed(input('energy'), 6 * 4 - 2 * 3, [30, 24, Math.hypot(6, 2) * Math.hypot(4, 3)]);
  // Push the box forward in small steps and compare with the energy answer.
  let x = 0, v = 0; const dt = 1e-5; while (x < 4) { v += ((30 - 10) / 8) * dt; x += v * dt; } near(v, Math.sqrt(20), 1e-3); near(Math.sqrt(20), 4.5, 0.01);
  const F = (q) => 12 - 3 * q * q; near(sum(F, 0, 2), 16, 1e-6); x = 0; v = 3; while (x < 2) { v += (F(x) / 2) * dt; x += v * dt; } near(v, 5, 1e-3);
  near((20 ** 2 - 10 ** 2) / 10 ** 2, 3);
});
test('Unit 3 lesson numbers: potential energy', () => {
  const U = (x) => 200 * x * x; typed(input('potential-energy'), U(0.2) - U(0.1), [U(0.1), U(0.2), 2 * (U(0.2) - U(0.1))]);
  near(sum((x) => 600 * x * x, 0, 0.1), 0.2, 1e-6); near(0.5 * 0.1 * 600 * 0.01, 0.3); near(sum((x) => x ** 0.25, 0, 2), 0.8 * 2 ** 1.25, 1e-4);
  const W = (x) => 2 * x * x - 8 * x; near(-slope(W, 1), 4, 1e-6); near(-slope(W, 3), -4, 1e-6); assert.ok(Math.abs(slope(W, 2)) < 1e-6);
});
test('Unit 3 lesson numbers: conservation and power', () => {
  near(Math.sqrt(2 * 9.8 * 20), 19.8, 1e-3); near(90 / (0.3 * 5 * 9.8), 6.1, 0.005); near(sum((t) => 8 * t, 0, 3), 36, 1e-6);
  typed(input('energy-conservation'), (60 * 9.8 * 3) / 4, [60 * 9.8 * 3, (60 * 3) / 4, 60 * 9.8 * 3 * 4]);
});
// The answers to the new questions, worked out a second way: by stepping the motion forward in time or by adding up thin slices.
test('Unit 3 question answers, worked out a second way', () => {
  const each = (id, fn) => { const t = TEMPLATES.find((q) => q.id === id); let n = 0; for (let s = 1; s <= 300 && n < 12; s++) { const p = t.params(rng(s)); if (t.valid && !t.valid(p)) continue; n++; fn(p, t.solve(p)); } assert.ok(n >= 3, id); };
  each('mech-l8-integral', ({ b, c, L }, a) => near(sum((x) => b + c * x * x, 0, L), a, 1e-6));
  each('mech-l8-graph', ({ f, a: q, b, m, v }, a) => near(Math.sqrt(v * v + (2 * sum((x) => (x < q ? f : (f * (b - x)) / (b - q)), 0, b)) / m), a, 1e-5));
  each('mech-l9-strap', (p, a) => { const w = [1 / 2, 3 / 2, 5 / 2, 2 / 3, 5 / 3, 1 / 3]; assert.ok(w.some((n) => Math.abs(sum((x) => x ** n, 0, 1.7) - a) < 1e-4)); });
  each('mech-l9-slope', ({ a: q, b, x }, a) => near(-slope((u) => q * u ** 3 - b * u, x), a, 1e-5));
  each('mech-l9-raise', ({ k }, a) => near(sum((r) => 1 / r ** 2, 1, k + 1), a, 1e-5));
  each('mech-l10-power', ({ a: q, b, c, T }, a) => near(slope((t) => q * t ** 3 + b * t + c, T), a, 1e-6));
  each('mech-l10-spring', ({ m, k, x, mu }, a) => near(sum((u) => k * u, 0, x / 100) / (mu * m * 9.8), a, 1e-5));
  each('mech-l10-steady', ({ m, P, t }, a) => { let v = 0.01; for (let q = 0; q < t; q += 1e-4) v += (P / (m * v)) * 1e-4; near(v, a, 0.01); });
  each('mech-l10-loop', ({ k }, a) => { const [R, g] = [2, 9.8], v2 = 2 * g * (k * R - 2 * R); near(v2 / R / g - 1, a, 1e-9); });
  each('mech-l10-cruise', ({ n }, a) => near((n * n) * n, a)); each('mech-l8-more', ({ k }, a) => near(sum((v) => v, 1, k) / 0.5, a, 1e-6));
});

/** Two carts that meet on a line with a stiff spring between them, stepped forward in time with Newton's laws. Returns both velocities. */
const bump = (m1, u1, m2, u2) => { let x1 = -0.01, x2 = 0.01, v1 = u1, v2 = u2; const k = 4e4, dt = 1e-6; for (let i = 0; i < 5e5; i++) { const q = x1 - x2; if (q > 0) { v1 -= ((k * q) / m1) * dt; v2 += ((k * q) / m2) * dt; } else if (v2 >= v1) break; x1 += v1 * dt; x2 += v2 * dt; } return [v1, v2]; };
test('Unit 4 lesson numbers: momentum and impulse', () => {
  near((6 - 3) / (3 + 1), 0.75); const F = (t) => 12 * t - 3 * t * t; near(sum(F, 0, 4), 32, 1e-6); near(F(2), 12); near((8 + 32) / 4, 10);
  near(0.5 * (6 - -8), 7); typed(input('momentum'), 0.4 * (5 + 7), [0.4 * 2, 0.4 * 7, 12]);
});
test('Unit 4 lesson numbers: collisions', () => {
  const [a, b] = bump(2, 3, 1, -3); near(a, -1, 1e-3); near(b, 5, 1e-3); near(0.5 * 2 * 9 + 0.5 * 9, 13.5); near(0.5 * 2 * a * a + 0.5 * b * b, 13.5, 1e-3);
  typed(input('collisions'), bump(4, 5, 1, 0)[1], [5, 20 / 5, 20]); near(bump(4, 5, 1, 0)[0], 3, 1e-3); near(0.5 * 4 * 25, 50); near(0.5 * 20 ** 2, 200);
  near((2 * 12 * 0.8) / 5, 3.84); near(Math.cos((37 * Math.PI) / 180), 0.8, 0.002); near(Math.cos((53 * Math.PI) / 180), 0.6, 0.004);
  const c = bump(1, 3, 1, -1); near(c[0], -1, 1e-3); near(c[1], 3, 1e-3);
});
test('Unit 4 question answers, worked out a second way', () => {
  const each = (id, fn) => { const t = TEMPLATES.find((q) => q.id === id); let n = 0; for (let s = 1; s <= 300 && n < 12; s++) { const p = t.params(rng(s)); if (t.valid && !t.valid(p)) continue; n++; fn(p, t.solve(p), t.make(p)); } assert.ok(n >= 3, id); };
  const right = (q) => q.choices[q.answer], g = 9.8;
  each('mech-l11-energy', ({ k }, a) => { const pq = 6, [m, M] = [2, 2 * k]; near((0.5 * M * (pq / M) ** 2) / (0.5 * m * (pq / m) ** 2), a); });
  each('mech-l11-center', ({ a, u, b, w }, v) => { const at = (t) => (a * u * t + b * (5 - w * t)) / (a + b); near(at(1) - at(0), v); });
  each('mech-l11-triangle', ({ f, a, T }, v) => near(sum((t) => (t < a ? (f * t) / a : (f * (T - t)) / (T - a)), 0, T), v, 1e-5));
  each('mech-l11-integral', ({ m, v, a, T }, e) => { let q = v; for (let t = 0.5e-5; t < T; t += 1e-5) q += ((a * t * t) / m) * 1e-5; near(q, e, 1e-4); });
  each('mech-l11-slope', ({ a, b, T }, v) => near(slope((t) => a * t * t + b * t, T), v, 1e-6));
  // Bounce: a half cycle of a spring stops the ball, and a weaker one sends it back.
  each('mech-l11-bounce', ({ m, u, w }, v) => { const half = (q, k) => { const om = Math.sqrt(k / m); return sum((t) => m * q * om * Math.cos(om * t), 0, Math.PI / 2 / om); }; near(half(u, 5e3) + half(w, 3e3), v, 1e-5); });
  each('mech-l11-landing', ({ m, v, t }, N) => { let q = v; for (let i = 0; i < 1000; i++) q -= (N / m - g) * (t / 1000); assert.ok(Math.abs(q) < 1e-6); });
  each('mech-l11-compare', (p, a, q) => { const at = (t) => { const c = q.figure.params.curves[0].pts, i = Math.max(1, c.findIndex((z) => z[0] >= t)), [x0, y0] = c[i - 1], [x1, y1] = c[i]; return y0 + ((y1 - y0) * (t - x0)) / (x1 - x0); }; const w = [...q.stem.matchAll(/\$([\d.]+)\$ s/g)].map((x) => +x[1]); assert.equal(w.length, 4, q.stem); assert.equal(sum(at, w[0], w[1], 400) > sum(at, w[2], w[3], 400) ? 'early' : 'late', a, q.stem); });
  each('mech-l12-right', (p, v, q) => { const n = [...q.stem.matchAll(/\$([\d.]+)\$/g)].map((x) => +x[1]); near(Math.hypot(n[0] * n[1], n[2] * n[3]), v); });
  each('mech-l12-apart', ({ a, b, u }, v) => { let va = 0, vb = 0; while (va < u) { va += (500 / a) * 1e-5; vb += (500 / b) * 1e-5; } near(vb, v, 1e-3); });
  each('mech-l12-angle', ({ k }, v) => { const th = Math.acos(0.6), pq = k, pp = (pq * Math.sin(th)) / Math.sin(th); near(Math.hypot((pp + pq) * 0.6, (pp - pq) * Math.sin(th)) / (1 + k), v); });
  each('mech-l12-stick', ({ k }, v) => { const red = k / (1 + k); near((0.5 * red) / 0.5, v); }); // the energy of their relative motion is what is lost
  each('mech-l12-slide', ({ m, M, mu, d }, v) => { let V = (m * v) / (m + M), x = 0; while (V > 0) { x += V * 1e-5; V -= mu * g * 1e-5; } near(x, d, 1e-3); });
  each('mech-l12-carts', ({ k, way }, a, q) => { const [v1, v2] = way === 'light' ? bump(1, 2, k, 0) : bump(k, 2, 1, 0); assert.equal(v1 < 0 ? 'back' : 'both', a); assert.ok(v2 > 0 && v2 > v1); assert.ok(a === 'back' ? /bounces back/.test(right(q).text) : /Both move forward/.test(right(q).text)); });
  each('mech-l12-graphs', (p, a, q) => { const [A, B] = q.figure.params.rows[0].carts.map((c) => c.v / 15), [v1, v2] = bump(1, A, 1, B), [c, d] = right(q).figure.params.panels.map((x) => x.pts.at(-1)[1]); near(v1 * v1, c, 1e-3); near(v2 * v2, d, 1e-3); });
});

// ---- Quizzes and weak points ------------------------------------------------------------------------------------
const key = (q) => JSON.stringify([q.stem, q.extra.figure, [...q.choices].sort()]);
test('quizzes give the number asked for, on the topics picked, with no repeats', async () => {
  const { quizTopics, readyQuizzes, readyQuiz, makeQuiz, fixQuiz, hasQuizzes, QUIZ_SIZES } = await import('../js/content/quizzes.js');
  assert.ok(hasQuizzes(MECH_COURSE) && !hasQuizzes('ap-physics-c-em'));
  const topics = quizTopics(MECH_COURSE).map((t) => t.id);
  assert.deepEqual(topics.slice(0, 5), ['1.1', '1.2', '1.3', '1.4', '1.5']);
  for (const q of MECH_LOCAL) assert.ok(topics.includes(q.extra.topic), `${q.id} has no official topic`);
  for (const z of readyQuizzes(MECH_COURSE)) for (const again of [false, true]) { const qs = readyQuiz(MECH_COURSE, z.id, { again, seed: 3 }).qs; assert.equal(qs.length, z.n, z.id); assert.equal(new Set(qs.map(key)).size, z.n, z.id); }
  assert.equal(readyQuiz(MECH_COURSE, 'unit-99'), null);
  for (const pick of [topics, ['1.1'], ['1.3', '1.5']]) for (const n of QUIZ_SIZES) for (const seed of [1, 77]) {
    const { qs } = makeQuiz(MECH_COURSE, { topics: pick, n, seed });
    assert.equal(qs.length, n, `${pick} ${n}`); assert.equal(new Set(qs.map(key)).size, n, `repeat in ${pick} ${n}`);
    assert.ok(qs.every((q) => pick.includes(q.extra.topic))); assert.ok(pick.length > n || pick.every((t) => qs.some((q) => q.extra.topic === t)), `${pick} ${n}: a topic is missing`);
  }
  // "All new" never shows a bank question that was already answered.
  const done = Object.fromEntries(MECH_LOCAL.map((q) => [q.id, { c: 1 }]));
  assert.ok(makeQuiz(MECH_COURSE, { topics, n: 20, done, seed: 5 }).qs.every((q) => q.extra.seed != null));
  // "My weak points" starts with what was missed, and says so when there is nothing to fix.
  const weak = makeQuiz(MECH_COURSE, { topics, n: 10, mode: 'weak', done: { 'mech-l1-gap': { c: 0 } }, seed: 5 });
  assert.equal(weak.qs.length, 10); assert.equal(weak.weak, 1); assert.equal(weak.qs.filter((q) => q.extra.template === 'mech-l1-gap').length, 4);
  assert.equal(makeQuiz(MECH_COURSE, { topics, n: 10, mode: 'weak', seed: 5 }).qs.length, 0);
  assert.deepEqual([...new Set(fixQuiz(MECH_COURSE, ['mech-l2-jets', 'nope', 'mech-l1-gap'], 5, 2).map((q) => q.extra.template))], ['mech-l2-jets', 'mech-l1-gap']);
  assert.equal(fixQuiz(MECH_COURSE, ['nope'], 5).length, 0);
});
test('every lesson question says which skill it tests', () => {
  for (const id of LESSONS) for (const b of lesson(id).blocks.filter((x) => ['mcq', 'input', 'multi'].includes(x.type))) assert.ok(b.skill && b.topic, `${id}: ${b.q.slice(0, 60)}`);
});
test('weak points: missed skills first, the mistake made most, and what to practice', async () => {
  const { weakPoints } = await import('../js/views/review.js');
  const w = weakPoints([{ skill: 'A', first: true, template: 't1' }, { skill: 'B', first: false, template: 't2', mistakes: ['m-gap-line'] }, { skill: 'A', first: false, template: 't3', mistakes: ['m-gap-line', 'm-pause-turn'] }, { skill: 'C', first: true }]);
  assert.deepEqual(w.skills.map((s) => [s.skill, s.ok, s.right, s.n]), [['A', false, 1, 2], ['B', false, 0, 1], ['C', true, 1, 1]]);
  assert.deepEqual(w.templates, ['t3', 't2']); assert.deepEqual(w.mistake, { id: 'm-gap-line', n: 2 });
});

// ---- Question templates ---------------------------------------------------------------------------------------
test('templates pass every question check, gold and remixes', () => {
  for (const t of TEMPLATES) {
    assert.deepEqual(problems(GOLD.find((g) => g.id === t.id), t), [], t.id);
    for (let s = 1; s <= 12; s++) assert.deepEqual(problems(remix(t, s), t), [], `${t.id} seed ${s}`);
  }
});
test('the bank lists them under the right unit and lesson, for Mechanics only', () => {
  for (const q of MECH_LOCAL) { assert.equal(unitOf(MECH_COURSE, q).n, +q.extra.topic.split('.')[0], q.id); assert.ok(Object.values(MECH_LESSONS).includes(topicOf(MECH_COURSE, q)), q.id); }
  for (const t of Object.values(MECH_LESSONS)) assert.ok(course.lessons.some((l) => l.title === t), t);
  assert.equal(withLocal(MECH_COURSE, []).length, MECH_LOCAL.length);
  assert.ok(!withLocal('ap-physics-c-em', []).some((q) => q.id.startsWith('mech-')));
  for (const id of Object.keys(MISTAKES).filter((k) => k.startsWith('m-'))) { assert.match(figure({ ...MISTAKES[id].figure, alt: 'x' }), /^<svg/); assert.ok(practiceFor(id, 3, 5).length, `${id} is never tested`); }
});
test('"Try a similar question" works for every lesson question', async () => {
  const { similarBlock } = await import('../js/content/em/similar.js');
  let n = 0;
  for (const id of LESSONS) for (const b of lesson(id).blocks) {
    const t = b.template || b.similar;
    if (!t) continue;
    const q = similarBlock(t, [b], 5); n++;
    assert.equal(q.template, t); assert.deepEqual(validateBlock(q), []); assert.notEqual(q.q + JSON.stringify(q.figure), b.q + JSON.stringify(b.figure));
  }
  assert.ok(n >= 13);
});

// ---- Free response --------------------------------------------------------------------------------------------
test('every free-response question has 15 points, a full guide and drawings', async () => {
  assert.equal((await loadFrqs(MECH_COURSE)).length, MECH_FRQS.length); assert.deepEqual(await loadFrqs('ap-physics-c-em'), []); assert.deepEqual(await loadFrqs('ap-bio'), []);
  assert.equal(await getFrq('nope'), null);
  assert.deepEqual([...new Set(MECH_FRQS.map((f) => f.unit))], FRQ_UNITS[MECH_COURSE]);
  for (const f of MECH_FRQS) {
    assert.match(f.id, /^mech-frq-[a-z-]+$/); assert.equal((await getFrq(f.id)).id, f.id);
    assert.equal(frqPoints(f), 15, f.id); assert.equal(frqMinutes(f), 20); assert.ok(f.kind && f.title && f.stem && f.figure, f.id);
    assert.equal(new Set(f.parts.map((_, i) => partName(f, i))).size, f.parts.length, f.id);
    for (const p of f.parts) {
      assert.ok(p.q && p.slip, f.id); if (p.draw) assert.ok(p.figure, `${f.id}: a drawing needs a model drawing`);
      for (const x of p.pts) { assert.ok(x.a, f.id); assert.match(x.t, /^For /, x.t); }
    }
    for (const g of figs(f)) { assert.match(figure(g), /^<svg/); assert.ok(!/NaN|undefined/.test(figure(g)), f.id); assert.ok(g.alt.length > 10); }
    walk(f, (s) => { assert.equal((s.match(/\$/g) || []).length % 2, 0, `${f.id}: ${s}`); assert.ok(!/undefined|—|[\x00-\x09\x0b-\x1f]/.test(s), s); });
  }
  for (let u = 1; u <= 7; u++) { const n = MECH_FRQS.filter((f) => f.unit === u).length; assert.ok(n === 0 || n === 3, `unit ${u} has ${n}`); }
});
const has = (id, ...xs) => { const t = JSON.stringify(MECH_FRQS.find((f) => f.id === id)); for (const x of xs) assert.ok(t.includes(JSON.stringify(x).slice(1, -1)), `${id}: ${x}`); };
test('puck numbers', () => {
  // Step the motion forward in time with the two accelerations and compare with the guide.
  let x = 0, v = 6, t = 0, top = 0, tTop = 0; const dt = 1e-5;
  while (t === 0 || x > 0) { const a = v > 0 ? -6 : -2; v += a * dt; x += v * dt; t += dt; if (v > 0) { top = x; tTop = t; } }
  near(top, 3, 0.002); near(tTop, 1, 0.002); near(t, 2.7, 0.015); near(-v, 3.5, 0.015); has('mech-frq-puck', '= 3.0$ m', '$2.7$ s', '= 3.5$ m/s');
  near(t - tTop, 1.7, 0.02); assert.ok(tTop < t / 2 && -v < 6);
  // smallest launch speed: check v0 = sqrt(2 g L sin) by energy with sample numbers
  const [g, L, th] = [9.8, 7, 0.4], v0 = Math.sqrt(2 * g * L * Math.sin(th)); near(v0 * v0 / (2 * g), L * Math.sin(th), 1e-9);
});
test('free-fall numbers', () => {
  const X = DROP.t.map((t) => t * t), m = (a) => a.reduce((s, q) => s + q) / a.length, mx = m(X), my = m(DROP.h);
  const k = X.reduce((s, q, i) => s + (q - mx) * (DROP.h[i] - my), 0) / X.reduce((s, q) => s + (q - mx) ** 2, 0);
  near(2 * k, 9.8); near((2.2 - 0.49) / 0.35, 4.9); near(2.44 / 0.5, 4.9);
  const off = X.map((q, i) => DROP.h[i] - 4.88 * q); assert.ok(off.some((d) => d > 0) && off.some((d) => d < 0) && off.every((d) => Math.abs(d) < 0.03));
  const y = (t) => 1.5 + 3.2 * t - 4.6 * t * t, T = (3.2 + Math.sqrt(3.2 ** 2 + 4 * 4.6 * 1.5)) / 9.2;
  near(y(T) + 1, 1, 1e-9); near(T, 1.02, 0.005); near(-slope(y, T), 6.15, 0.001); near((0.6 / 9.8) * 100, 6.1, 0.005); near(3.2 ** 2 + 2 * 9.2 * 1.5, 37.8, 0.002);
  has('mech-frq-freefall', '6.15', '6.1\\%', '37.8', '1.02');
});
test('boat numbers', () => {
  const v = (t) => 2.4 * Math.exp(-0.5 * t), x = (t) => sum(v, 0, t, 4000);
  near(-slope(v, 1), 0.73, 0.005); near(v(1) - slope(v, 1), 2.18, 0.003); near(v(1) / -slope(v, 1) + 1, 3, 1e-3); near((1.85 - 1.12) / 1, 0.73, 0.001);
  near(x(40), 4.8, 1e-3); near(x(2), 3.03, 0.002); near(x(2) / 2, 1.52, 0.003); near((v(0) + v(2)) / 2, 1.64, 0.002);
  for (const t of [0.3, 1.7, 4]) { near(slope(v, t), -0.5 * v(t), 1e-4); near(x(t), (2.4 / 0.5) * (1 - Math.exp(-0.5 * t)), 1e-4); }
  has('mech-frq-boat', '= 4.80$ m', '= 3.03$ m', '= 1.52$ m/s', '= 1.64$ m/s', '0.73');
});
const fit = (X, Y) => { const n = X.length, mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n, k = X.reduce((a, x, i) => a + (x - mx) * (Y[i] - my), 0) / X.reduce((a, x) => a + (x - mx) ** 2, 0); return { k, c: my - k * mx }; };
test('washers numbers', () => {
  const { k, c } = fit(CART.m, CART.a); near(k, 19.6, 0.02); assert.ok(Math.abs(c) < 0.03); near(k * 0.5, 9.8, 0.02); near(2.352 / 0.12, 19.6); near(0.01 * 9.8, 0.098);
  const off = CART.m.map((m, i) => CART.a[i] - 19.6 * m); assert.ok(off.some((d) => d > 0) && off.some((d) => d < 0) && off.every((d) => Math.abs(d) < 0.04));
  has('mech-frq-washers', '= 19.6$ m/s² per kg', '= 0.098$ N');
});
test('lantern numbers', () => {
  // Any m and β: the given formula has to fit the differential equation, and the distance has to stay below v_T t.
  for (const [m, b] of [[0.02, 0.05], [0.3, 0.2]]) { const vt = (m * 9.8) / b, v = (t) => vt * (1 - Math.exp((-b * t) / m)); for (const t of [0.1, 0.7, 2]) near(m * slope(v, t), m * 9.8 - b * v(t), 1e-3); near(slope(v, 1e-5), 9.8, 1e-3); const T = (6 * m) / b; assert.ok(sum(v, 0, T) < vt * T); }
});
test('sled numbers', () => {
  const { k, c } = fit(PULL.F, PULL.a), m = 1 / k; near(k, 0.5, 0.01); near(m, 2, 0.01); near(-c / k, 3, 0.04); near(-c / 9.8, 0.15, 0.04); near(4.5 / 9, 0.5); near(0.5 * 12.8 - 1.47, 4.93);
  near(2 / (2 * 9.8), 0.1, 0.03); near(0.15 * 2 * 9.8, 2.94); const q = Math.PI / 18, flat = (10 - 2.94) / 2, tilt = (10 * Math.cos(q) - 0.15 * (19.6 - 10 * Math.sin(q))) / 2;
  near(flat, 3.53); near(tilt, 3.58, 0.003); assert.ok(tilt > flat); has('mech-frq-sled', '= 3.53', '= 3.58', '= 0.15$', '= 2.0$ kg');
});
test('glider numbers', () => {
  near(WELL(1), -3.5); near(-slope(WELL, 1), 6, 1e-5); near(WELL(2), -8); near(WELL(3), 4.5); near(WELL(Math.sqrt(7)), -3.5);
  // Step the motion forward from x = 1 m: greatest speed 3.0 m/s at 2.0 m, and it turns around at 2.65 m. From 3 m it gets past zero.
  const run = (x) => { let v = 0, fast = 0, at = 0, lo = x, hi = x; for (let i = 0; i < 4e5; i++) { v += (8 * x - 2 * x ** 3) * 1e-5; x += v * 1e-5; if (Math.abs(v) > fast) { fast = Math.abs(v); at = x; } lo = Math.min(lo, x); hi = Math.max(hi, x); } return { fast, at, lo, hi }; };
  const a = run(1); near(a.fast, 3, 1e-3); near(a.at, 2, 0.01); near(a.hi, Math.sqrt(7), 1e-3); near(a.lo, 1, 1e-3); assert.ok(run(3).lo < -2.9);
  has('mech-frq-well', '= -3.5$ J', 'v = 3.0$ m/s', '= 2.6$ m', '= +4.5$ J');
});
test('loop launcher numbers', () => {
  const g = 9.8; for (const [m, k, R] of [[0.1, 98, 0.2], [0.3, 250, 0.15]]) { const xm = Math.sqrt((5 * m * g * R) / k); near(((k * xm * xm) / m - 4 * g * R) / R, g); for (const x of [xm, 2 * xm]) { const v2 = (k * x * x) / m - 2 * g * R; near((m * v2) / R, (k * x * x) / R - 2 * m * g); } }
  near(98 / (2 * 0.1 * g), 50); const pts = [[0.01, 0.41], [0.0144, 0.61], [0.0196, 0.89], [0.0225, 1.01], [0.0256, 1.19]], { k, c } = fit(pts.map((q) => q[0]), pts.map((q) => q[1])); near(k, 50, 0.02); near(c, -0.1, 0.15);
  for (const [x, h] of pts) assert.ok(Math.abs(h - (50 * x - 0.1)) < 0.02); has('mech-frq-launcher', '= 98$ N/m', '5mgR');
});
test('stretchy band numbers', () => {
  const g = 9.8; near(fit(BAND_X2, BAND.F).k, 200, 0.02); for (const [i, x] of BAND_X2.entries()) { near(x, BAND.x[i] ** 2, 1e-9); assert.ok(Math.abs(BAND.F[i] - 200 * x) < 0.25); }
  near(sum((x) => 200 * x * x, 0, 0.3), 1.8, 1e-6); const m = 1.8 / (g * 0.8); near(m, 0.23, 0.003); near(Math.sqrt((m * g) / 200), 0.106, 0.002);
  let y = 0, v = 0, top = 0, at = 0; while (v >= 0) { const x = Math.max(0, y - 0.5); v += (g - (200 * x * x) / m) * 1e-6; y += v * 1e-6; if (v > top) { top = v; at = y; } } near(y, 0.8, 1e-3); near(top, 3.3, 0.015); near(at, 0.606, 0.002);
  near(m * g * 0.606, 1.364, 0.001); near((200 * 0.106 ** 3) / 3, 0.079, 0.01); has('mech-frq-cord', '= 0.23$ kg', 'v = 3.3$ m/s', '= 0.61$ m');
});
test('bumper numbers', () => {
  const J = sum(PUSH, 0, 0.04); near(J, 0.8, 1e-6); near(PUSH(0.02), 30); let v = -1.2; for (let t = 5e-7; t < 0.04; t += 1e-6) v += (PUSH(t) / 0.4) * 1e-6; near(v, 0.8, 1e-3); near(CART_V(0.04), 0.8, 1e-9);
  for (const t of [0.01, 0.02, 0.03]) near(slope(CART_V, t), PUSH(t) / 0.4, 1e-5); near(0.5 * 0.4 * 1.44, 0.288); near(0.2 * (1.44 - 0.64), 0.16); near(1 - 0.64 / 1.44, 0.56, 0.01); near(0.48 / 0.04, 12); near((0.8 + 0.48) / 0.4, 3.2);
  has('mech-frq-bumper', '= 0.80$ N·s', '= +0.80$ m/s', '= 20$ N');
});
test('swing and block numbers', () => {
  const g = 9.8; for (const [m, L, H] of [[0.1, 0.5, 0.8], [0.3, 1.2, 1.1]]) {
    let th = Math.PI / 2, w = 0; while (th > 0) { w -= (g / L) * Math.sin(th) * 1e-6; th += w * 1e-6; } const v = -w * L; near(v, Math.sqrt(2 * g * L), 1e-3); near(g + (v * v) / L, 3 * g, 1e-3);
    const [a, b] = bump(m, v, 3 * m, 0); near(b, Math.sqrt((g * L) / 2), 2e-3); near(a, -v / 2, 2e-3); near(b * Math.sqrt((2 * H) / g), Math.sqrt(L * H), 2e-3); near((a * a) / (2 * g), L / 4, 4e-3); assert.ok(v / 3 < b);
  }
  has('mech-frq-swing', '\\sqrt{LH}', '3mg$', '\\frac{L}{4}$');
});
test('dart numbers', () => {
  // Step both tests forward in time with the same constant force.
  const run = (M) => { let v = 12, V = 0, x = 0, X = 0, t = 0; const dt = 1e-7; while (v > V) { v -= (120 / 0.1) * dt; V += M ? (120 / M) * dt : 0; x += v * dt; X += V * dt; t += dt; } return { v, x, X, t }; };
  const a = run(0), b = run(0.5); near(a.x, 0.06, 1e-3); near(a.t, 0.01, 1e-3); near(b.v, 2, 1e-3); near(b.x - b.X, 0.05, 1e-3); near(b.X, 0.0083, 5e-3); near(b.t, 0.0083, 5e-3);
  near(0.05 * 144, 7.2); near(0.3 * 4, 1.2); near(0.25 * 4, 1); near(0.05 * 4, 0.2); near(Math.sqrt(7.2 / 0.3), 4.9, 0.001); near(7.2 / 8 * 0.5, 0.45); near(6 / 8, 0.75); near(1 / 8, 0.125); near(0.2 / 8, 0.025);
  has('mech-frq-dart', '= 120$ N', '= 0.010$ s', '= 0.050$ m', '= 0.0083$ m');
});
