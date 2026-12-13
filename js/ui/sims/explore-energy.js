// Interactive diagrams for energy (AP Physics C: Mechanics, Unit 3). Same rules as explore.js: nothing plays by itself.
import { C, s, set, arrow, fmt, card } from './kit.js';
import { txt, poly, axes } from './explore.js';

const G = 9.8, rad = (d) => (d * Math.PI) / 180;
const J = (v, d = 1) => `${fmt(v, d)} <small>J</small>`, MS = (v) => `${fmt(v, 1)} <small>m/s</small>`;
/** An energy bar that stands on y0: bar.put(height in px, value text). */
const bar = (parent, x, y0, w, col, name) => {
  const r = s('rect', { x, width: w, rx: 3, fill: col }, parent), v = txt(parent, x + w / 2, y0, '', { size: 13, fill: C.ink, weight: 650 });
  txt(parent, x + w / 2, y0 + 18, name, { size: 13 });
  return { put: (h, t) => { const q = Math.max(1.5, h); set(r, { y: y0 - q, height: q }); set(v, { y: y0 - q - 7 }); v.textContent = t; } };
};

// ---- Work is the area under the force graph -------------------------------------------------------------------
export function workArea(host, p) {
  const c = card(host, { title: 'Work is an area', label: 'Interactive diagram', viewBox: [0, 0, 640, 350], tryThis: p.try,
    guess: { q: 'The force stays the same. You push the box twice as far. What happens to its speed?', options: ['It doubles', 'It grows, but less than double', 'It stays the same'], right: 1, do: 'Set both force sliders to 6. Then compare the speed at 2 m and at 4 m.', after: 'Twice the distance gives twice the energy. But the energy goes with the square of the speed, so the speed grows less.' } });
  const m = 2, L = 4, v = { a: p.a ?? 6, b: p.b ?? 6, x: p.x ?? 1 }; let shape = p.shape === 'curve' ? 'curve' : 'line';
  const F = (x) => v.a + (v.b - v.a) * (shape === 'curve' ? (x / L) ** 2 : x / L), work = (x) => (shape === 'curve' ? v.a * x + ((v.b - v.a) * x ** 3) / (3 * L * L) : v.a * x + ((v.b - v.a) * x * x) / (2 * L));
  const x0 = 60, w = 350, fl = 84;
  s('line', { x1: 20, y1: fl, x2: 470, y2: fl, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const box = s('rect', { width: 44, height: 34, y: fl - 34, rx: 5, fill: C.fill, stroke: C.ink, 'stroke-width': 2 }, c.stage), fa = arrow(c.stage, C.orange, { width: 4.5 }), va = arrow(c.stage, C.green, { width: 4 });
  const g = axes(c.stage, { x: x0, y: 124, w, h: 196, t: [0, L], v: [-10, 10], yl: 'force F (N)', xl: 'x (m)' });
  for (let i = 1; i <= L; i++) txt(c.stage, g.X(i), g.Y(0) + 17, String(i), { size: 12 });
  for (const n of [10, -10]) txt(c.stage, x0 - 8, g.Y(n) + 4, fmt(n), { size: 12, anchor: 'end' });
  const area = s('path', { stroke: 'none', 'fill-opacity': 0.3 }, c.stage), line = s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 3 }, c.stage), cut = s('line', { stroke: C.muted, 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, c.stage), dot = s('circle', { r: 6, fill: C.ink }, c.stage);
  const b0 = bar(c.stage, 486, 320, 36, C.gray, 'start'), b1 = bar(c.stage, 534, 320, 36, C.orange, 'work'), b2 = bar(c.stage, 582, 320, 36, C.green, 'now');
  txt(c.stage, 552, 116, 'energy (J)', { size: 13 });
  const draw = () => {
    // If the force points backward, the box starts with 20 J, so there is something to take away. It stops when that is used up.
    const K0 = v.a + v.b < 0 || v.a < 0 ? 20 : 0; let x = v.x, stop = false;
    for (let q = 0; q <= v.x + 1e-9; q += 0.005) if (K0 + work(q) < -1e-6) { x = Math.max(0, q - 0.005); stop = true; break; }
    const W = work(x), K = Math.max(0, K0 + W), sp = Math.sqrt((2 * K) / m), f = F(x), back = W < 0, e = 150 / 40, bx = g.X(x);
    set(box, { x: bx - 22 }); fa.update(f >= 0 ? bx + 24 : bx - 24, fl - 17, f >= 0 ? bx + 24 + f * 5 : bx - 24 + f * 5, fl - 17, Math.abs(f) > 0.3 ? 'F' : ''); va.update(bx - 20, fl - 48, bx - 20 + sp * 9, fl - 48, 'v');
    set(line, { d: poly(F, 0, L, g.X, g.Y) }); set(area, { d: `M${g.X(0)},${g.Y(0)} ${poly(F, 0, x, g.X, g.Y).replace('M', 'L')} L${g.X(x)},${g.Y(0)} Z`, fill: back ? C.red : C.orange });
    set(cut, { x1: bx, x2: bx, y1: fl, y2: g.Y(f) }); set(dot, { cx: bx, cy: g.Y(f) });
    b0.put(K0 * e, fmt(K0)); b1.put(Math.abs(W) * e, fmt(W, 1)); b2.put(K * e, fmt(K, 1));
    c.readouts([['Force here', `${fmt(f, 1)} <small>N</small>`, C.ink], ['Work = area', J(W), C.orange], ['Kinetic energy', J(K), C.green], ['Speed', MS(sp), C.green]]);
    if (stop) c.status('All of its energy is gone', `The box stops at x = ${fmt(x, 2)} m.`, 'warn');
    else c.status(Math.abs(W) < 0.05 ? 'No work yet' : W > 0 ? 'The area counts as work given' : 'The area is below the axis: energy taken away', `${fmt(K0)} J at the start ${W < 0 ? '−' : '+'} ${fmt(Math.abs(W), 1)} J of work = ${fmt(K, 1)} J now. The box has a mass of ${m} kg.`, W < 0 ? 'warn' : '');
  };
  c.slider('Position', { min: 0, max: L, step: 0.1, value: v.x, unit: 'm' }, (q) => { v.x = q; draw(); });
  c.slider('Force at 0 m', { min: -10, max: 10, value: v.a, unit: 'N' }, (q) => { v.a = q; draw(); });
  c.slider('Force at 4 m', { min: -10, max: 10, value: v.b, unit: 'N' }, (q) => { v.b = q; draw(); });
  c.choice('The force changes along a', [['line', 'Straight line'], ['curve', 'Curve']], shape, (q) => { shape = q; draw(); });
  draw();
  return c.destroy;
}

// ---- A ball in an energy valley -------------------------------------------------------------------------------
const LANDS = {
  valley: { name: 'One valley', U: (x) => 1 + 0.9 * (x - 3) ** 2, d: (x) => 1.8 * (x - 3), flat: [3] },
  hill: { name: 'Hills and a valley', U: (x) => 4 + 2.5 * Math.cos(((x - 1.5) * Math.PI) / 1.75), d: (x) => ((-2.5 * Math.PI) / 1.75) * Math.sin(((x - 1.5) * Math.PI) / 1.75), flat: [1.5, 3.25, 5] },
};
export function energyValley(host, p) {
  const c = card(host, { title: 'A ball in an energy valley', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'Where on the curve is the force the biggest?', options: ['Where the curve is highest', 'Where it is steepest', 'At the very bottom'], right: 1, do: 'Choose "Hills and a valley" and drag the ball over a hilltop and down the side.', after: 'The force is the steepness. On a hilltop the curve is high but flat, so there is no force.' } });
  const v = { E: p.E ?? 6, x: p.x ?? 2 }; let k = LANDS[p.shape] ? p.shape : 'valley';
  const g = axes(c.stage, { x: 50, y: 36, w: 400, h: 246, t: [0, 6.5], v: [0, 10], yl: 'energy (J)', xl: 'x' });
  for (const n of [2, 4, 6, 8, 10]) { s('line', { x1: 46, x2: 450, y1: g.Y(n), y2: g.Y(n), stroke: C.line, 'stroke-width': 0.6, opacity: 0.5 }, c.stage); txt(c.stage, 40, g.Y(n) + 4, String(n), { size: 12, anchor: 'end' }); }
  for (let n = 1; n <= 6; n++) txt(c.stage, g.X(n), g.Y(0) + 17, String(n), { size: 12 });
  const curve = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 3.5 }, c.stage), tot = s('line', { x1: 50, x2: 450, stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, c.stage), name = txt(c.stage, 446, 0, 'total E', { size: 13, fill: C.red, anchor: 'end', weight: 650 });
  const turn = s('g', { fill: '#fff', stroke: C.red, 'stroke-width': 2.5 }, c.stage), gap = s('line', { stroke: C.green, 'stroke-width': 6, opacity: 0.75 }, c.stage), ball = s('circle', { r: 10, fill: C.ink }, c.stage), fa = arrow(c.stage, C.orange, { width: 4.5 });
  const bU = bar(c.stage, 500, 282, 42, C.blue, 'U'), bK = bar(c.stage, 558, 282, 42, C.green, 'K');
  const draw = () => {
    const f = LANDS[k], U = f.U(v.x), K = v.E - U, F = -f.d(v.x), bx = g.X(v.x), by = g.Y(U), e = 246 / 10, flat = Math.abs(F) < 0.12;
    const hi = 6.5, pts = []; let open = false; for (let x = 0; x <= hi + 1e-9; x += 0.05) { const u = f.U(x); if (u <= 10) { pts.push(`${open ? 'L' : 'M'}${g.X(x).toFixed(1)},${g.Y(u).toFixed(1)}`); open = true; } else open = false; }
    set(curve, { d: pts.join(' ') }); set(tot, { y1: g.Y(v.E), y2: g.Y(v.E) }); set(name, { y: g.Y(v.E) - 7 });
    turn.innerHTML = ''; for (let x = 0; x < hi; x += 0.01) if ((f.U(x) - v.E) * (f.U(x + 0.01) - v.E) < 0) s('circle', { cx: g.X(x + 0.005), cy: g.Y(v.E), r: 5 }, turn);
    const here = K >= -0.03; set(gap, { x1: bx, x2: bx, y1: by, y2: here ? g.Y(v.E) : by }); gap.style.display = here && K > 0.05 ? '' : 'none';
    set(ball, { cx: bx, cy: by, opacity: here ? 1 : 0.3 }); fa.update(bx + (F > 0 ? 13 : -13), by, bx + (F > 0 ? 13 : -13) + (flat ? 0 : F * 14), by, flat ? '' : 'F');
    bU.put(Math.min(U, 10) * e, fmt(U, 1)); bK.put(Math.max(0, K) * e, here ? fmt(Math.max(0, K), 1) : 'none');
    c.readouts([['Potential energy U', J(U), C.blue], ['Kinetic energy K = E − U', here ? J(Math.max(0, K)) : 'not possible', C.green], ['Force = −slope', `${fmt(flat ? 0 : F, 1)} <small>N</small>`, C.orange]]);
    if (!here) c.status('The ball cannot get here', 'The curve is above the total energy. It would need less than zero kinetic energy.', 'warn');
    else if (Math.abs(K) < 0.12) c.status('A turning point', 'All of the energy is stored, so the ball stops here for an instant. Then the force sends it back.', 'ok');
    else if (flat) { const up = f.U(v.x + 0.2) > U; c.status(up ? 'The bottom of a valley: stable' : 'The top of a hill: unstable', up ? 'No force here. Nudge the ball either way, and the force brings it back.' : 'No force here. Nudge the ball either way, and the force takes it farther away.', 'ok'); }
    else c.status(`The force points ${F > 0 ? 'right' : 'left'}, downhill`, `The curve slopes ${F > 0 ? 'down' : 'up'} to the right at this spot. Steeper means a bigger force.`);
  };
  const sx = c.slider('Position of the ball', { min: 0.5, max: 6, step: 0.05, value: v.x, unit: 'm', digits: 2 }, (q) => { v.x = q; draw(); });
  c.slider('Total energy', { min: 2, max: 9, step: 0.5, value: v.E, unit: 'J' }, (q) => { v.E = q; draw(); });
  c.choice('Shape', Object.entries(LANDS).map(([id, f]) => [id, f.name]), k, (q) => { k = q; v.x = k === 'valley' ? 2 : 2.5; sx.set(v.x); draw(); });
  draw();
  return c.destroy;
}

// ---- Throw at any angle: the landing speed stays the same -----------------------------------------------------
export function throwAngle(host, p) {
  const c = card(host, { title: 'Throw it any way you like', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'You throw a ball from a roof, always equally fast. Which throw hits the ground at the highest speed?', options: ['Straight up', 'Straight down', 'They are all equal'], right: 2, do: 'Drag the angle from −90° to 90° and watch the landing speed.', after: 'Every throw starts with the same energy and drops the same height. Only the time and the direction change.' } });
  const v = { a: p.angle ?? 60, v: p.v ?? 12, h: p.h ?? 15 }, fl = 286, x0 = 96;
  s('line', { x1: 20, y1: fl, x2: 520, y2: fl, stroke: C.ink, 'stroke-width': 2 }, c.stage);
  const roof = s('rect', { x: 30, width: 60, fill: C.ground }, c.stage), hT = txt(c.stage, 60, 0, '', { size: 13, fill: C.ink, weight: 650 }), path = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 3, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round' }, c.stage);
  const a0 = arrow(c.stage, C.orange, { width: 4 }), a1 = arrow(c.stage, C.green, { width: 4 }), b0 = s('circle', { r: 7, fill: C.ink }, c.stage), b1 = s('circle', { r: 7, fill: C.ink }, c.stage);
  const bA = bar(c.stage, 548, fl, 30, C.orange, 'K start'), bB = bar(c.stage, 596, fl, 30, C.green, 'K end');
  const draw = () => {
    const { a, h } = v, u = v.v, vx = u * Math.cos(rad(a)), vy = u * Math.sin(rad(a)), end = Math.sqrt(u * u + 2 * G * h), T = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G;
    const R = (u * end) / G, top = h + (u * u) / (2 * G), k = Math.min(330 / R, 200 / top, 12); // one scale for all angles
    const X = (x) => x0 + 8 + x * k, Y = (y) => fl - 7 - y * k, spread = Math.abs(vx) < 0.05 ? 9 : 0; // straight up and down: draw the way up and the way down side by side
    set(roof, { y: Y(h) + 7, height: fl - Y(h) - 7 }); set(hT, { y: (Y(h) + fl) / 2 + 8 }); hT.textContent = `${fmt(h)} m`;
    const up = vy > 0 ? vy / G : 0;
    set(path, { d: poly((t) => h + vy * t - (G * t * t) / 2, 0, T, (t) => X(vx * t) + (spread && t > up ? spread * Math.min(1, (t - up) * 6) : 0), Y, 90) });
    const ex = X(vx * T) + (spread && up ? spread : 0), q = 3.2, vEnd = G * T - vy;
    set(b0, { cx: X(0), cy: Y(h) }); set(b1, { cx: ex, cy: Y(0) }); a0.update(X(0), Y(h), X(0) + vx * q, Y(h) - vy * q, ''); a1.update(ex - vx * q, Y(0) - vEnd * q, ex, Y(0) - 8, '');
    const e = 210 / (0.5 * (20 * 20 + 2 * G * 25)); bA.put(0.5 * u * u * e, fmt((u * u) / 2)); bB.put(0.5 * end * end * e, fmt((end * end) / 2));
    c.readouts([['Landing speed', MS(end), C.green], ['Time in the air', `${fmt(T, 2)} <small>s</small>`, C.blue], ['Speed when thrown', MS(u), C.orange]]);
    c.status(a > 0 ? 'Thrown upward: longer in the air' : a < 0 ? 'Thrown downward: shorter in the air' : 'Thrown straight out', `The ball has a mass of 1 kg. It starts with ${fmt((u * u) / 2)} J and gains mgh = ${fmt(G * h)} J, at every angle.`, 'ok');
  };
  c.slider('Angle of the throw', { min: -90, max: 90, step: 5, value: v.a, unit: '°' }, (q) => { v.a = q; draw(); });
  c.slider('Speed of the throw', { min: 4, max: 20, value: v.v, unit: 'm/s' }, (q) => { v.v = q; draw(); });
  c.slider('Height of the roof', { min: 5, max: 25, value: v.h, unit: 'm' }, (q) => { v.h = q; draw(); });
  draw();
  return c.destroy;
}
