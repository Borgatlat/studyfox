// Interactive diagrams for Mechanics Unit 6 (energy and momentum of rotating systems): a motor against friction, a spinning skater,
// something that rolls on a ramp, and the energy of an orbit. Same rules as explore.js: sliders only, nothing plays by itself, each
// one asks for a guess first.
import { C, s, set, arrow, fmt, card } from './kit.js';
import { txt, axes, poly } from './explore.js';

const small = (v, u) => `${v} <small>${u}</small>`;
/** A curved arrow on an ellipse around (cx, cy), starting at angle a (degrees) and turning counterclockwise by `turn`. */
const spinArrow = (parent, color, width = 5) => {
  const ln = s('path', { fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' }, parent), hd = s('path', { fill: color }, parent);
  return (cx, cy, rx, ry, a, turn) => {
    const P = (d) => [cx + rx * Math.cos((d * Math.PI) / 180), cy - ry * Math.sin((d * Math.PI) / 180)], n = 40, e = a + turn * 0.9, [q, t] = [P(e), P(a + turn)], d = Math.atan2(t[1] - q[1], t[0] - q[0]), w = (k) => `${(t[0] - 15 * Math.cos(d + k)).toFixed(1)},${(t[1] - 15 * Math.sin(d + k)).toFixed(1)}`, off = Math.abs(turn) < 3;
    set(ln, { d: off ? 'M0,0' : `M${Array.from({ length: n + 1 }, (_, i) => P(a + ((e - a) * i) / n).map((v) => v.toFixed(1)).join(',')).join(' L')}` });
    set(hd, { d: off ? 'M0,0' : `M${t.map((v) => v.toFixed(1)).join(',')} L${w(0.5)} L${w(-0.5)} Z` });
  };
};
/** A bar that can grow up or down from y0, with a name under the line and a value at its end. */
const bar = (parent, x, y0, w, color, name) => {
  const r = s('rect', { x: x - w / 2, width: w, fill: color, 'fill-opacity': 0.4, stroke: color, 'stroke-width': 2 }, parent), v = txt(parent, x, 0, '', { size: 13, weight: 650, fill: color }), n = txt(parent, x, 0, name, { size: 13 });
  return (h, t) => { set(r, { y: h >= 0 ? y0 - h : y0, height: Math.max(1, Math.abs(h)) }); set(v, { y: h >= 0 ? y0 - h - 7 : y0 - h + 17 }); v.textContent = t; set(n, { y: h >= 0 ? y0 + 18 : y0 - 8 }); };
};

// ---- A motor against friction ---------------------------------------------------------------------------------
export function motorFriction(host, p) {
  const c = card(host, { title: 'A motor against friction', label: 'Interactive diagram', viewBox: [0, 0, 640, 350], tryThis: p.try,
    guess: { q: 'The motor pulls on a thin shaft, and friction rubs at the rim. When does the spin energy stop growing?', options: ['When the motor force is biggest', 'When the two forces are equal', 'When the two torques are equal'], right: 2, do: 'Drag the time from 2 s to 9 s and watch the energy graph.', after: 'The energy keeps growing past the peak of the force. It stops when the motor and friction twist equally hard.' } });
  let n = p.n ?? 4, f = p.f ?? 2, t = p.t ?? 4;
  const cx = 130, cy = 150, R = 92, F = (x) => (x <= 3 ? 4 + (8 * x) / 3 : (12 * (10 - x)) / 7), N = 200, w0 = 4;
  s('circle', { cx, cy, r: R, fill: C.fill, stroke: C.gray, 'stroke-width': 2.5 }, c.stage);
  const shaft = s('circle', { cx, cy, fill: C.line, 'fill-opacity': 0.5, stroke: C.gray, 'stroke-width': 2 }, c.stage); s('circle', { cx, cy, r: 4, fill: C.ink }, c.stage);
  const am = arrow(c.stage, C.orange, { width: 5 }), af = arrow(c.stage, C.red, { width: 5 }), tm = txt(c.stage, cx, 286, '', { size: 14, fill: C.orange, weight: 650 }), tf = txt(c.stage, cx, 306, '', { size: 14, fill: C.red, weight: 650 });
  const A = axes(c.stage, { x: 300, y: 34, w: 288, h: 112, t: [0, 10], v: [0, 12], yl: 'motor force F (N)', xl: 't (s)' }), B = axes(c.stage, { x: 300, y: 206, w: 288, h: 100, t: [0, 10], v: [0, 1], yl: 'spin energy K', xl: 't (s)' });
  s('path', { d: poly(F, 0, 10, A.X, A.Y, 100), fill: 'none', stroke: C.orange, 'stroke-width': 3 }, c.stage);
  const lim = s('line', { x1: A.X(0), x2: A.X(10), stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, c.stage), lt = txt(c.stage, 620, 22, '', { size: 13, fill: C.red, anchor: 'end' });
  const kl = s('path', { fill: 'none', stroke: C.green, 'stroke-width': 3 }, c.stage), d1 = s('circle', { r: 6, fill: C.ink }, c.stage), d2 = s('circle', { r: 6, fill: C.ink }, c.stage), now = s('line', { y1: 34, y2: 306, stroke: C.muted, 'stroke-dasharray': '3 4' }, c.stage);
  const draw = () => {
    const K = [0.5 * w0 * w0]; let w = w0;
    for (let i = 0; i < N; i++) { w = Math.max(0, w + 0.2 * (F(((i + 0.5) * 10) / N) / n - f) * (10 / N)); K.push(0.5 * w * w); }
    const top = Math.max(...K) * 1.12, at = (x) => K[Math.min(N, Math.round((x / 10) * N))], tq = F(t) / n, net = tq - f, e = n * f;
    set(shaft, { r: R / n }); am.update(cx - R / n, cy, cx - R / n, cy + 8 + F(t) * 7.5); af.update(cx - R, cy, cx - R, cy - 14 - f * 11);
    set(lim, { y1: A.Y(Math.min(12, e)), y2: A.Y(Math.min(12, e)) }); lt.textContent = e > 12 ? 'never matches friction' : `matches friction at ${fmt(e, 0)} N`;
    set(kl, { d: poly((x) => at(x) / top, 0, 10, B.X, B.Y, N) }); set(d1, { cx: A.X(t), cy: A.Y(F(t)) }); set(d2, { cx: B.X(t), cy: B.Y(at(t) / top) }); set(now, { x1: A.X(t), x2: A.X(t) });
    tm.textContent = `motor twist: ${fmt(tq, 1)} R`; tf.textContent = `friction twist: ${fmt(f, 1)} R`;
    c.readouts([['Motor force at the shaft', small(fmt(F(t), 1), 'N'), C.orange], ['Friction at the rim', small(fmt(f, 1), 'N'), C.red], ['Net twist', small(fmt(net, 1), 'R'), net > 0.05 ? C.green : C.red]]);
    if (Math.abs(net) <= 0.05) c.status('Equal twists', 'Right now the spin energy does not change.', 'ok');
    else c.status(net > 0 ? 'The spin energy grows.' : 'The spin energy shrinks.', net > 0 ? 'The motor twists harder than friction.' : F(t) > f ? 'The motor force is still bigger than friction. But its arm is shorter, so friction wins.' : 'Friction twists harder than the motor.');
  };
  c.slider('Time', { min: 0, max: 10, step: 0.1, value: t, unit: 's' }, (x) => { t = x; draw(); });
  c.slider('The shaft is this many times thinner', { min: 2, max: 6, step: 1, value: n }, (x) => { n = x; draw(); });
  c.slider('Friction at the rim', { min: 1, max: 3, step: 0.5, value: f, unit: 'N' }, (x) => { f = x; draw(); });
  draw();
  return c.destroy;
}

// ---- A spinning skater ----------------------------------------------------------------------------------------
export function skaterSpin(host, p) {
  const c = card(host, { title: 'Pull the weights in', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A student spins on a stool and pulls two weights in. What stays the same?', options: ['The spin', 'The angular momentum', 'The kinetic energy'], right: 1, do: 'Drag the distance from 0.8 m down to 0.1 m and watch the two bars.', after: 'Nothing outside twists the student, so the angular momentum stays. The energy grows, because pulling in is work.' } });
  let r = p.r ?? 0.8;
  const cx = 190, M = 2, I0 = 0.6, I = (x) => I0 + 2 * M * x * x, LL = I(0.8) * 2, Kmax = (LL * LL) / (2 * I(0.1));
  s('line', { x1: cx - 46, y1: 292, x2: cx + 46, y2: 292, stroke: C.ink, 'stroke-width': 3 }, c.stage); s('rect', { x: cx - 5, y: 216, width: 10, height: 76, fill: C.gray }, c.stage); s('rect', { x: cx - 34, y: 206, width: 68, height: 12, rx: 5, fill: C.gray }, c.stage);
  s('circle', { cx, cy: 66, r: 22, fill: C.fill, stroke: C.ink, 'stroke-width': 2.5 }, c.stage); s('path', { d: `M${cx - 22},96 h44 l-6,110 h-32 Z`, fill: C.fill, stroke: C.ink, 'stroke-width': 2.5 }, c.stage);
  const arm = [-1, 1].map(() => s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c.stage)), ball = [-1, 1].map(() => s('circle', { r: 14, fill: C.orangeFill, stroke: C.orange, 'stroke-width': 2.5 }, c.stage)), sp = spinArrow(c.stage, C.green, 6);
  s('line', { x1: 420, y1: 262, x2: 620, y2: 262, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const bl = bar(c.stage, 470, 262, 50, C.purple, 'angular momentum'), bk = bar(c.stage, 576, 262, 50, C.green, 'energy');
  const draw = () => {
    const w = LL / I(r), K = 0.5 * I(r) * w * w, d = 20 + r * 175;
    [-1, 1].forEach((q, i) => { const x = cx + q * Math.max(26, d), y = 118, el = Math.max(0, 60 - d * 0.5); set(arm[i], { d: `M${cx + q * 20},108 L${cx + q * (20 + (Math.max(26, d) - 20) / 2 + el * 0.5)},${114 + el} L${x},${y}` }); set(ball[i], { cx: x, cy: y }); });
    sp(cx, 246, 74, 18, 200, Math.min(330, 34 * w));
    bl(110, fmt(LL, 1)); bk((K / Kmax) * 190, `${fmt(K, 1)} J`);
    c.readouts([['Rotational inertia', small(fmt(I(r), 2), 'kg·m²'), C.orange], ['Spin ω', small(fmt(w, 1), 'rad/s'), C.green], ['Angular momentum Iω', small(fmt(LL, 1), 'kg·m²/s'), C.purple]]);
    c.status(r > 0.75 ? 'Weights far out' : r < 0.25 ? 'Weights close in' : 'On the way', r > 0.75 ? 'A lot of rotational inertia, so the spin is slow.' : 'Less rotational inertia, so the spin is faster. The product stays the same.');
  };
  c.slider('Distance of each weight from the middle', { min: 0.1, max: 0.9, step: 0.05, value: r, unit: 'm' }, (x) => { r = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Rolling on a ramp ----------------------------------------------------------------------------------------
const ROLL = { ball: ['Solid ball', 0.4], disk: ['Disk', 0.5], shell: ['Hollow ball', 2 / 3], hoop: ['Ring', 1] };
export function rampRoll(host, p) {
  const c = card(host, { title: 'Rolling on a ramp', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A ball rolls up a ramp and back down without slipping. Which way does friction point?', options: ['Always up the ramp', 'Always against the motion', 'There is none'], right: 0, do: 'Pick "Up and back" and drag the trip from start to end. Watch the red arrow.', after: 'Without friction, the touching point would slip down the ramp on both trips. So friction points up the whole time.' } });
  let kind = ROLL[p.c] ? p.c : 'ball', way = p.way === 'up' ? 'up' : 'down', deg = p.deg ?? 25, m = p.m ?? 2, q = p.q ?? 0.3;
  const g = 10, R = 20, v0 = 4, tri = s('path', { fill: C.fill, stroke: C.line, 'stroke-width': 2.5 }, c.stage), body = s('g', {}, c.stage), disk = s('circle', { r: R }, body), sp = [0, 90].map((d) => ({ d, l: s('line', { stroke: C.gray, 'stroke-width': 2 }, body) }));
  const aw = arrow(c.stage, C.blue, { width: 4 }), af = arrow(c.stage, C.red, { width: 5 }), av = arrow(c.stage, C.green, { width: 4 });
  s('line', { x1: 448, y1: 270, x2: 630, y2: 270, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const bars = [bar(c.stage, 480, 270, 38, C.blue, 'height'), bar(c.stage, 539, 270, 38, C.green, 'moving'), bar(c.stage, 598, 270, 38, C.orange, 'spin')]; txt(c.stage, 539, 40, 'where the energy is (J)', { size: 13 });
  [['gravity along the ramp', C.blue], ['friction', C.red], ['velocity', C.green]].forEach(([t, col], i) => { s('line', { x1: 20, y1: 22 + i * 20, x2: 44, y2: 22 + i * 20, stroke: col, 'stroke-width': 5 }, c.stage); txt(c.stage, 52, 27 + i * 20, t, { size: 13, anchor: 'start' }); });
  const draw = () => {
    const [name, k] = ROLL[kind], A = (deg * Math.PI) / 180, a = (g * Math.sin(A)) / (1 + k), f = (m * g * Math.sin(A) * k) / (1 + k), H = 1.6, u = Math.min(390 / (1.75 / Math.tan(A)), 96), top = (H * 1.09) / Math.sin(A), X = 30, Y = 286;
    // Place along the ramp (m, from the bottom) and velocity (plus is up) at this part of the trip.
    const end = v0 / a, t = 2 * end * q, reach = (v0 * v0) / (2 * a), z = way === 'up' ? v0 * t - 0.5 * a * t * t : (H / Math.sin(A)) * (1 - q * q), v = way === 'up' ? v0 - a * t : -Math.sqrt(2 * a * (H / Math.sin(A)) * q * q), h = z * Math.sin(A);
    const P = (d, o = 0) => [X + d * u * Math.cos(A) - o * Math.sin(A), Y - d * u * Math.sin(A) - o * Math.cos(A)], T = P(top), o = P(z, R), j = P(z, 0), ux = Math.cos(A), uy = -Math.sin(A);
    set(tri, { d: `M${X},${Y} L${T.map((x) => x.toFixed(1)).join(',')} L${T[0].toFixed(1)},${Y} Z` });
    set(disk, { cx: o[0], cy: o[1], fill: kind === 'hoop' ? 'none' : kind === 'shell' ? C.fill : C.orangeFill, stroke: C.orange, 'stroke-width': kind === 'hoop' ? 6 : kind === 'shell' ? 4 : 2.5 });
    const turn = (z * u) / R; for (const x of sp) { const b = turn + (x.d * Math.PI) / 180; set(x.l, { x1: o[0] - (R - 3) * Math.cos(b), y1: o[1] - (R - 3) * Math.sin(b), x2: o[0] + (R - 3) * Math.cos(b), y2: o[1] + (R - 3) * Math.sin(b) }); }
    const gl = 14 + m * g * Math.sin(A) * 1.6, fl = 10 + f * 1.6, vl = v * 13;
    aw.update(o[0], o[1], o[0] - ux * gl, o[1] - uy * gl); af.update(j[0], j[1], j[0] + ux * fl, j[1] + uy * fl);
    const n0 = P(z, R * 2 + 12); av.update(n0[0], n0[1], n0[0] + ux * vl, n0[1] + uy * vl);
    const E = [m * g * h, 0.5 * m * v * v, 0.5 * k * m * v * v], sc = 190 / (m * 16.4); E.forEach((e, i) => bars[i](e * sc, fmt(e, 1)));
    c.readouts([['Speed of the center', small(fmt(Math.abs(v), 2), 'm/s'), C.green], ['Acceleration, down the ramp', small(fmt(a, 2), 'm/s²')], ['Friction, up the ramp', small(fmt(f, 1), 'N'), C.red]]);
    if (way === 'up') c.status(Math.abs(v) < 0.15 ? 'It stops for a moment.' : v > 0 ? 'On the way up' : 'On the way back down', Math.abs(v) < 0.15 ? `The ${name.toLowerCase()} got ${fmt(reach * Math.sin(A), 2)} m high. Friction still points up the ramp.` : v > 0 ? 'Friction points up the ramp and makes the spin slower.' : 'Friction still points up the ramp. Now it makes the spin faster.', Math.abs(v) < 0.15 ? 'ok' : '');
    else c.status(q === 0 ? 'At rest at the top' : 'On the way down', q === 0 ? 'All of the energy is in the height.' : `The spin always gets ${fmt((100 * k) / (1 + k), 0)}% of the energy of the motion. That share never changes.`);
  };
  c.choice('What rolls', Object.entries(ROLL).map(([v, [t]]) => [v, t]), kind, (x) => { kind = x; draw(); });
  c.choice('Trip', [['down', 'Down from rest'], ['up', 'Up and back']], way, (x) => { way = x; draw(); });
  c.slider('How far along the trip', { min: 0, max: 1, step: 0.02, value: q, digits: 2 }, (x) => { q = x; draw(); });
  c.slider('Angle of the ramp', { min: 10, max: 40, step: 1, value: deg, unit: '°' }, (x) => { deg = x; draw(); });
  c.slider('Mass', { min: 1, max: 5, step: 0.5, value: m, unit: 'kg' }, (x) => { m = x; draw(); });
  draw();
  return c.destroy;
}

// ---- The energy of an orbit -----------------------------------------------------------------------------------
export function orbitEnergy(host, p) {
  const c = card(host, { title: 'The energy of a round orbit', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A satellite moves to a bigger round orbit. What happens to its speed and to its total energy?', options: ['Both go up', 'The speed goes down, the energy goes up', 'Both go down'], right: 1, do: 'Drag the radius from 2 to 4 and watch the three dots.', after: 'Far out, gravity is weak, so a slow speed is enough. But climbing there takes energy, so the total comes closer to zero.' } });
  let r = p.r ?? 2;
  const O = [150, 160], u = 22, ring = s('circle', { cx: O[0], cy: O[1], fill: 'none', stroke: C.gray, 'stroke-width': 2, 'stroke-dasharray': '6 6' }, c.stage); s('circle', { cx: O[0], cy: O[1], r: u, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, c.stage);
  const arm = s('line', { x1: O[0], y1: O[1], stroke: C.ink, 'stroke-width': 1.5 }, c.stage), sat = s('circle', { r: 9, fill: C.orange }, c.stage), v = arrow(c.stage, C.green, { width: 5 }), rl = txt(c.stage, 0, 0, '', { size: 14, weight: 650 });
  const G = axes(c.stage, { x: 350, y: 34, w: 252, h: 240, t: [0, 6.5], v: [-1.1, 0.6], yl: 'energy', xl: 'r' });
  const D = [['moving', C.green, (x) => 1 / (2 * x)], ['total', C.orange, (x) => -1 / (2 * x)], ['height', C.blue, (x) => -1 / x]]
    .map(([t, col, f], i) => ({ t, col, f, l: s('path', { d: poly(f, 1, 6.5, G.X, G.Y, 80), fill: 'none', stroke: col, 'stroke-width': 3 }, c.stage), dot: s('circle', { r: 7, fill: col }, c.stage), tx: txt(c.stage, 500, 46 + i * 18, ['kinetic energy', 'total energy', 'potential energy'][i], { size: 13, weight: 650, fill: col, anchor: 'start' }) }));
  s('line', { x1: G.X(0), y1: G.Y(0), x2: G.X(6.5), y2: G.Y(0), stroke: C.ink, 'stroke-width': 1.5 }, c.stage); txt(c.stage, G.X(0) - 8, G.Y(0) + 5, '0', { size: 13, anchor: 'end' });
  const draw = () => {
    const a = -0.7, x = O[0] + r * u * Math.cos(a), y = O[1] + r * u * Math.sin(a), sp = 1 / Math.sqrt(r);
    set(ring, { r: r * u }); set(arm, { x2: x, y2: y }); set(sat, { cx: x, cy: y }); v.update(x, y, x + 62 * sp * Math.sin(a), y - 62 * sp * Math.cos(a)); set(rl, { x: O[0] + (r * u * Math.cos(a)) / 2 + 12, y: O[1] + (r * u * Math.sin(a)) / 2 + 16 }); rl.textContent = 'r';
    for (const d of D) set(d.dot, { cx: G.X(r), cy: G.Y(d.f(r)) });
    c.readouts([['Kinetic energy', small(fmt(D[0].f(r), 2), 'GMm/R'), C.green], ['Potential energy', small(fmt(D[2].f(r), 2), 'GMm/R'), C.blue], ['Total energy', small(fmt(D[1].f(r), 2), 'GMm/R'), C.orange]]);
    c.status(r < 1.05 ? 'Right at the surface' : `The speed is ${fmt(100 * sp, 0)}% of the speed at the surface.`, 'The total is always below zero, and it is as far below as the kinetic energy is above.');
  };
  c.slider('Radius of the orbit, in planet radii', { min: 1, max: 6, step: 0.1, value: r }, (x) => { r = x; draw(); });
  draw();
  return c.destroy;
}
