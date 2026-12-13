// AP Physics C: Mechanics: lessons, question templates and free-response questions. Every number is worked out again here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getCourse } from '../js/content/courses.js';
import { validateBlock, gradeInput } from '../js/content/blocks.js';
import { figure } from '../js/content/em/figures.js';
import { remix } from '../js/content/em/templates.js';
import { TEMPLATES, GOLD, MECH_LESSONS } from '../js/content/mech/all.js';
import { MECH_LOCAL, MECH_COURSE, withLocal, practiceFor } from '../js/content/em/bank.js';
import { MISTAKES } from '../js/content/em/mistakes.js';
import { MECH_FRQS, DROP } from '../js/content/mech/frq.js';
import { loadFrqs, getFrq, frqPoints, frqMinutes, partName } from '../js/content/frq.js';
import { unitOf, topicOf } from '../js/content/physics-units.js';
import { problems } from '../tools/qcheck/checks.mjs';
import { mechChecksSource } from '../tools/em-lessons/gen-checks.mjs';
import { readFileSync } from 'node:fs';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-9), `${a} vs ${b}`);
const course = getCourse(MECH_COURSE), lesson = (id) => course.lessons.find((l) => l.id === id);
const LESSONS = ['kinematics', 'vectors-projectiles'];
const sum = (f, a, b, n = 20000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h; return s; };
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const walk = (o, fn) => { if (typeof o === 'string') fn(o); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => k !== 'params' && walk(v, fn)); };
const figs = (o, out = []) => { if (o && typeof o === 'object') { if (o.kind && o.alt !== undefined) out.push(o); Object.values(o).forEach((v) => figs(v, out)); } return out; };

// ---- Lessons --------------------------------------------------------------------------------------------------
test('each full lesson has valid blocks, 4 to 8 scored questions, a sim, a recap, and drawings that draw', () => {
  for (const id of LESSONS) {
    const l = lesson(id);
    assert.ok(l?.blocks, id);
    for (const b of l.blocks) assert.deepEqual(validateBlock(b), [], `${id}: ${JSON.stringify(b).slice(0, 120)}`);
    const qs = l.blocks.filter((b) => ['mcq', 'input', 'multi'].includes(b.type));
    assert.ok(qs.length >= 4 && qs.length <= 8, `${id}: ${qs.length} questions`);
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

// ---- Question templates ---------------------------------------------------------------------------------------
test('templates pass every question check, gold and remixes', () => {
  for (const t of TEMPLATES) {
    assert.deepEqual(problems(GOLD.find((g) => g.id === t.id), t), [], t.id);
    for (let s = 1; s <= 12; s++) assert.deepEqual(problems(remix(t, s), t), [], `${t.id} seed ${s}`);
  }
});
test('the bank lists them under the right unit and lesson, for Mechanics only', () => {
  for (const q of MECH_LOCAL) { assert.equal(unitOf(MECH_COURSE, q).n, 1, q.id); assert.ok(Object.values(MECH_LESSONS).includes(topicOf(MECH_COURSE, q)), q.id); }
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
