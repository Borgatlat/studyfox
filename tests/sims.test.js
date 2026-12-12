// The physics inside the electricity simulations (js/ui/sims/electro-model.js), checked against the lessons' formulas,
// and every simulation placed in a lesson: it exists, and its settings are ones it accepts.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/ui/sims/electro-model.js';
globalThis.window ??= globalThis;
const { SIMS } = await import('../js/ui/sims/index.js');
const { COURSES } = await import('../js/content/courses.js');
const close = (a, b, rel = 1e-3, msg) => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel + 1e-12, `${msg || ''} ${a} vs ${b}`);
const k = 8.99; // volts per nC at 1 m

test('induction: wire off first leaves the opposite sign; rod off first leaves it neutral', () => {
  for (const rod of [-1, 1]) {
    const go = (...steps) => steps.reduce(M.inductionStep, M.induction(rod));
    const near = { near: true }, away = { near: false }, on = { wire: true }, off = { wire: false };
    assert.equal(Math.sign(go(near, on, off, away).Q), -rod);
    assert.equal(go(near, on, away, off).Q, 0);
    assert.equal(go(near, away).Q, 0);
    assert.equal(Math.sign(go(on, near).Q), -rod, 'order of rod and wire at the start does not matter');
    assert.ok(Math.abs(M.inductionV(go(near, on))) < 1e-9, 'grounded means zero potential');
    close(M.inductionV(go(near)), (k * rod * 6) / 0.2); // a neutral sphere sits at the rod's potential
    close(M.inductionV(go(near, on, off, away)), (k * -rod * 3) / 0.1); // alone: kQ/R
    assert.equal([near, on, off, away].reduce(M.inductionStep, M.induction(rod, false)).Q, 0, 'an insulator never changes');
  }
});
test('sharing: each leaves with half, and the total never changes', () => {
  const start = [10, -4, 0], a = M.share(start, 0, 1), b = M.share(a, 1, 2);
  assert.deepEqual(a, [3, 3, 0]); assert.deepEqual(b, [3, 1.5, 1.5]); assert.deepEqual(start, [10, -4, 0]);
});
test('field and potential: one charge, two charges, and E is minus the slope of V', () => {
  const one = [{ x: 0, y: 0, q: 2 }];
  close(M.fieldAt(one, 0.5, 0)[0], (k * 2) / 0.25); close(M.potentialAt(one, 0, 0.5), (k * 2) / 0.5);
  const dip = [{ x: 1, y: 1, q: 2 }, { x: 2, y: 1, q: -2 }];
  assert.ok(Math.abs(M.potentialAt(dip, 1.5, 0.4)) < 1e-9); close(M.fieldAt(dip, 1.5, 1)[0], (2 * k * 2) / 0.25);
  const like = [{ x: 1, y: 1, q: 2 }, { x: 2, y: 1, q: 2 }];
  assert.ok(Math.hypot(...M.fieldAt(like, 1.5, 1)) < 1e-9); close(M.potentialAt(like, 1.5, 1), (2 * k * 2) / 0.5);
  const h = 1e-5, [ex, ey] = M.fieldAt(dip, 1.7, 1.6);
  close(-(M.potentialAt(dip, 1.7 + h, 1.6) - M.potentialAt(dip, 1.7 - h, 1.6)) / (2 * h), ex); close(-(M.potentialAt(dip, 1.7, 1.6 + h) - M.potentialAt(dip, 1.7, 1.6 - h)) / (2 * h), ey);
});
test('field lines: 8 for each nC at every charge, always running downhill in potential', () => {
  const sets = [[{ x: 2, y: 1.3, q: 2 }], [{ x: 2, y: 1.3, q: -2 }], [{ x: 1.3, y: 1.3, q: 2 }, { x: 2.7, y: 1.3, q: -2 }], [{ x: 1.3, y: 1.3, q: 3 }, { x: 2.7, y: 1.3, q: -1 }],
    [{ x: 1.3, y: 1.3, q: 1 }, { x: 2.7, y: 1.3, q: -3 }], [{ x: 1.4, y: 0.75, q: 1 }, { x: 2.6, y: 0.75, q: -1 }, { x: 2.6, y: 1.92, q: 1 }, { x: 1.4, y: 1.92, q: -1 }]];
  for (const cs of sets) {
    const lines = M.fieldLines(cs, 8), at = (p, c) => Math.hypot(p[0] - c.x, p[1] - c.y) < 0.11;
    for (const c of cs) { const n = lines.filter((l) => at(c.q > 0 ? l[0] : l.at(-1), c)).length; assert.ok(Math.abs(n - 8 * Math.abs(c.q)) <= 1, `${JSON.stringify(cs)}: ${n} lines at ${c.q} nC`); }
    for (const l of lines) for (let i = 1; i < l.length; i++) assert.ok(M.potentialAt(cs, ...l[i]) < M.potentialAt(cs, ...l[i - 1]) + 1e-6);
  }
});
test('equipotentials: every drawn point is at its labeled voltage', () => {
  const cs = [{ x: 1.35, y: 1.33, q: 2 }, { x: 2.65, y: 1.33, q: -2 }], levels = [-40, -20, 0, 20, 40];
  for (const { v, seg } of M.equipotentials(cs, levels)) { assert.ok(seg.length > 5, `${v} V`); for (const [x, y] of seg) assert.ok(Math.abs(M.potentialAt(cs, x, y) - v) < 1.5, `${v}: ${M.potentialAt(cs, x, y)}`); }
});
test('between plates: energy is conserved, and the speeds match the lesson', () => {
  for (const kind of Object.keys(M.PARTICLES)) for (const x0 of [0, 0.005, 0.02]) for (const f of [0, 0.3, 1]) {
    const end = M.plateRun(kind, 200, 0.02, x0, 0).end, r = M.plateRun(kind, 200, 0.02, x0, end * f);
    close(r.U + r.K, r.total); assert.ok(r.K >= -1e-9); assert.ok(r.x >= -1e-12 && r.x <= 0.02 + 1e-12);
    if (end) close(r.v ** 2, 2 * r.a * r.go, 1e-6); // same answer from forces and from energy
  }
  const e = M.plateRun('electron', 200, 0.02, 0.02, 1), p = M.plateRun('proton', 200, 0.02, 0, 1);
  close(e.v, 8.4e6, 0.01); assert.equal(e.K, 200); assert.equal(p.K, 200); close(e.v / p.v, Math.sqrt(1.673e-27 / 9.11e-31)); assert.equal(M.plateRun('alpha', 200, 0.02, 0, 1).K, 400);
});
test('capacitor: the lesson numbers, and what each battery setting holds fixed', () => {
  close(M.capacitance({ A: 100, d: 1 }), 8.85e-11);
  const s = { A: 100, d: 2, kappa: 2.5, fill: 0 }, full = { ...s, fill: 1 }, wide = { ...s, d: 4 }, a = M.capacitor(s, { volts: 9 });
  const r = (b) => ['C', 'V', 'Q', 'E', 'U'].map((x) => +(b[x] / a[x]).toFixed(6));
  assert.deepEqual(r(M.capacitor(full, { volts: 9 })), [2.5, 1, 2.5, 1, 2.5]); assert.deepEqual(r(M.capacitor(full, { Q: a.Q })), [2.5, 0.4, 1, 0.4, 0.4]);
  assert.deepEqual(r(M.capacitor(wide, { volts: 9 })), [0.5, 1, 0.5, 0.5, 0.25 * 2]); assert.deepEqual(r(M.capacitor(wide, { Q: a.Q })), [0.5, 2, 1, 1, 2]);
  close(M.capacitance({ ...s, fill: 0.5 }) / M.capacitance(s), 1.75); // half the area: two capacitors in parallel
});
test('every simulation in a lesson exists, and its settings are in range', () => {
  let n = 0;
  for (const c of COURSES) for (const l of c.lessons || []) for (const b of l.blocks || []) {
    if (b.type !== 'sim') continue;
    const def = SIMS[b.kind]; assert.ok(def, `${l.id}: ${b.kind}`); assert.ok(b.try?.length > 20, `${l.id}: try`); n++;
    for (const [key, v] of Object.entries(b.params || {})) {
      const d = def.params[key]; assert.ok(d, `${l.id}: ${b.kind} has no setting ${key}`);
      assert.ok(Array.isArray(d[0]) ? d[0].includes(v) : v >= d[0] && v <= d[1], `${l.id}: ${key} = ${v}`);
    }
  }
  assert.ok(n >= 11, `${n} simulations`);
  for (const kind of ['induction', 'charge-share', 'field-map', 'plate-energy', 'capacitor-lab']) assert.ok(SIMS[kind], kind);
});
