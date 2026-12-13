// Interactive diagrams: nothing plays by itself. Drag a slider and the picture, the numbers and a one-line reading of
// it change together. Each one first asks "What do you think will happen?" (card's `guess`). Built on kit.js.
import { C, s, set, arrow, fmt, card } from './kit.js';

export const txt = (parent, x, y, text, o = {}) => { const t = s('text', { x, y, 'font-size': o.size || 14, fill: o.fill || C.muted, 'text-anchor': o.anchor || 'middle', 'font-weight': o.weight || null }, parent); t.textContent = text; return t; };
export const poly = (f, a, b, X, Y, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(f(t)).toFixed(1)}`; }).join(' ');
/** Axes with names. Returns { X, Y } to turn values into places on the stage. */
export function axes(parent, { x, y, w, h, t = [0, 6], v = [0, 10], xl = 't', yl = 'x' }) {
  const X = (a) => x + ((a - t[0]) / (t[1] - t[0])) * w, Y = (b) => y + h - ((b - v[0]) / (v[1] - v[0])) * h, zero = v[0] < 0 && v[1] > 0 ? Y(0) : y + h;
  s('line', { x1: x, y1: y - 6, x2: x, y2: y + h, stroke: C.line, 'stroke-width': 1.5 }, parent);
  s('line', { x1: x, y1: zero, x2: x + w + 8, y2: zero, stroke: C.line, 'stroke-width': 1.5 }, parent);
  txt(parent, x - 2, y - 12, yl, { size: 13, anchor: 'start' }); txt(parent, x + w + 14, zero + 5, xl, { size: 13, anchor: 'start' });
  return { X, Y };
}

// ---- Slide along a curve: slope is v, bend is a ---------------------------------------------------------------
const CURVES = {
  cup: { name: 'Cup', x: (t) => 1 + 0.8 * (t - 3) ** 2, v: (t) => 1.6 * (t - 3), a: () => 1.6 },
  hill: { name: 'Hill', x: (t) => 8.5 - 0.8 * (t - 3) ** 2, v: (t) => -1.6 * (t - 3), a: () => -1.6 },
  wave: { name: 'Wave', x: (t) => 4.8 + 3.4 * Math.sin(1.15 * t - 0.4), v: (t) => 3.91 * Math.cos(1.15 * t - 0.4), a: (t) => -4.4965 * Math.sin(1.15 * t - 0.4) },
  pause: { name: 'Pause', x: (t) => 4.6 + 0.16 * (t - 3) ** 3, v: (t) => 0.48 * (t - 3) ** 2, a: (t) => 0.96 * (t - 3) },
};
export function curveSlide(host, p) {
  const c = card(host, { title: 'Slide along a curve', label: 'Interactive diagram', viewBox: [0, 0, 640, 300], tryThis: p.try,
    guess: { q: 'Look at the cup-shaped graph. Where is the velocity zero?', options: ['At the start', 'At the bottom of the cup', 'At the end'], right: 1, do: 'Drag the time slider to the bottom of the cup.', after: 'The tangent line is flat at the bottom, so the velocity is zero there. The acceleration is not.' } });
  let k = CURVES[p.curve] ? p.curve : 'cup';
  const g = axes(c.stage, { x: 40, y: 34, w: 330, h: 232, t: [0, 6], v: [0, 9.4], yl: 'position x', xl: 't' });
  const line = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 3.5 }, c.stage), tan = s('line', { stroke: C.green, 'stroke-width': 3, 'stroke-linecap': 'round' }, c.stage), dot = s('circle', { r: 7, fill: C.ink }, c.stage);
  // The object itself on an upright track, with its two arrows.
  txt(c.stage, 520, 22, 'the object', { size: 13 });
  s('line', { x1: 520, y1: 34, x2: 520, y2: 266, stroke: C.line, 'stroke-width': 1.5 }, c.stage);
  const obj = s('circle', { r: 11, fill: C.ink }, c.stage), va = arrow(c.stage, C.green, { width: 4 }), aa = arrow(c.stage, C.orange, { width: 4 });
  const draw = (t) => {
    const f = CURVES[k], x = f.x(t), v = f.v(t), a = f.a(t), d = 0.95, still = Math.abs(v) < 0.09, flat = Math.abs(a) < 0.09;
    set(line, { d: poly(f.x, 0, 6, g.X, g.Y) });
    set(tan, { x1: g.X(t - d), y1: g.Y(x - v * d), x2: g.X(t + d), y2: g.Y(x + v * d) });
    set(dot, { cx: g.X(t), cy: g.Y(x) }); set(obj, { cx: 520, cy: g.Y(x) });
    va.update(500, g.Y(x), 500, g.Y(x) - (still ? 0 : v * 14)); aa.update(542, g.Y(x), 542, g.Y(x) - (flat ? 0 : a * 14));
    c.readouts([['Slope = velocity', `${fmt(still ? 0 : v, 1)} <small>m/s</small>`, C.green], ['Bend = acceleration', `${fmt(flat ? 0 : a, 1)} <small>m/s²</small>`, C.orange]]);
    const before = Math.sign(f.v(t - 0.4)), after = Math.sign(f.v(t + 0.4));
    if (still) c.status(before === after ? 'It pauses here' : 'It turns around here', before === after ? 'The slope is zero, but it has the same sign before and after.' : 'The slope is zero, and its sign changes.', before === after ? 'warn' : 'ok');
    else c.status(`Moving ${v > 0 ? 'up' : 'down'}, ${flat ? 'at a steady speed' : v * a > 0 ? 'speeding up' : 'slowing down'}`, flat ? 'The curve is straight at this spot.' : `The graph slopes ${v > 0 ? 'up' : 'down'} and bends ${a > 0 ? 'like a cup' : 'like a hill'}.`);
  };
  const t = c.slider('Time', { min: 0, max: 6, step: 0.1, value: p.t ?? 1, unit: 's' }, draw);
  c.choice('Shape of the graph', Object.entries(CURVES).map(([id, f]) => [id, f.name]), k, (v) => { k = v; draw(t.value); });
  draw(t.value);
  return c.destroy;
}

// ---- Two arrows: the sum and the difference -------------------------------------------------------------------
export function vectorPair(host, p) {
  const c = card(host, { title: 'Two arrows, added and subtracted', label: 'Interactive diagram', viewBox: [125, 12, 400, 212], tryThis: p.try,
    guess: { q: 'A and B are both 4 long and point the same way. What happens to B&nbsp;−&nbsp;A as you turn B around?', options: ['It stays zero', 'It grows up to 4', 'It grows up to 8'], right: 2, do: 'Set the angle to 0°, then drag it all the way to 180°.', after: 'At 180° the tips are as far apart as they can be, so the difference is 4 + 4 = 8.' } });
  let show = p.show === 'sum' ? 'sum' : 'diff', deg = p.angle ?? 120, len = p.b ?? 4;
  const O = [320, 200], u = 34, A = 4;
  const ghost = s('path', { fill: 'none', stroke: C.line, 'stroke-width': 1.6, 'stroke-dasharray': '6 6' }, c.stage);
  const a = arrow(c.stage, C.blue, { width: 4, label: 'A' }), b = arrow(c.stage, C.red, { width: 4, label: 'B' }), r = arrow(c.stage, C.green, { width: 4.5 });
  s('circle', { cx: O[0], cy: O[1], r: 5, fill: C.ink }, c.stage);
  const arc = s('path', { fill: 'none', stroke: C.muted, 'stroke-width': 1.5 }, c.stage), ang = txt(c.stage, 0, 0, '', { size: 13 });
  const draw = () => {
    const th = (deg * Math.PI) / 180, bx = len * Math.cos(th), by = len * Math.sin(th), at = [O[0] + A * u, O[1]], bt = [O[0] + bx * u, O[1] - by * u];
    a.update(...O, ...at); b.update(...O, ...bt);
    set(c.stage.ownerSVGElement || c.stage, { viewBox: show === 'sum' ? '125 -52 520 276' : '125 12 400 212' }); // the sum can reach twice as far, so step back
    const sum = show === 'sum', rx = sum ? A + bx : bx - A, ry = by, size = Math.hypot(rx, ry);
    if (sum) { const e = [O[0] + rx * u, O[1] - ry * u]; r.update(...O, ...e, 'A + B'); set(ghost, { d: `M${at} L${e} L${bt}` }); }
    else { r.update(...at, ...bt, ''); set(ghost, { d: `M${O} L${O}` }); }
    set(arc, { d: deg < 3 ? '' : `M${O[0] + 26},${O[1]} A26,26 0 0 0 ${O[0] + 26 * Math.cos(th)},${O[1] - 26 * Math.sin(th)}` });
    ang.textContent = `${deg}°`; set(ang, { x: O[0] + 44 * Math.cos(th / 2), y: O[1] - 44 * Math.sin(th / 2) + 5 });
    c.readouts([['Length of A', '4', C.blue], ['Length of B', fmt(len, 1), C.red], [`Length of ${sum ? 'A + B' : 'B − A'}`, fmt(size, 2), C.green]]);
    const max = Math.max(A, len);
    if (sum) c.status(size > max + 0.01 ? 'The sum is longer than either arrow' : size < 0.01 ? 'The sum is zero' : 'The sum is not longer than the longest arrow', 'Slide A to the tip of B, or B to the tip of A. You end at the same corner.');
    else c.status(size > max + 0.01 ? 'The difference is longer than either arrow' : size < 0.01 ? 'The difference is zero' : 'The difference is not longer than the longest arrow', 'It goes from the tip of A to the tip of B. It is what you add to A to get B.');
  };
  c.slider('Angle between them', { min: 0, max: 180, step: 5, value: deg, unit: '°' }, (v) => { deg = v; draw(); });
  c.slider('Length of B', { min: 1, max: 5, step: 0.5, value: len }, (v) => { len = v; draw(); });
  c.choice('Show', [['diff', 'B − A'], ['sum', 'A + B']], show, (v) => { show = v; draw(); });
  draw();
  return c.destroy;
}

// ---- Two launches: which one lands first? ---------------------------------------------------------------------
export function twoLaunches(host, p) {
  const c = card(host, { title: 'Which one lands first?', label: 'Interactive diagram', viewBox: [0, 62, 640, 254], tryThis: p.try, compact: true,
    guess: { q: 'Ball 2 gets a much bigger sideways speed. Does it stay in the air longer?', options: ['Yes', 'No'], right: 1, do: 'Drag the sideways speed of ball 2 up and watch the time bars.', after: 'Its time bar never moved. Only the upward speed changes the time in the air.' } });
  const G = 10, fl = 226, x0 = 40, K = 5.2, col = [C.blue, C.purple];
  const v = { x1: p.x1 ?? 6, y1: p.y1 ?? 18, x2: p.x2 ?? 14, y2: p.y2 ?? 12, f: p.at ?? 35 };
  s('line', { x1: 16, y1: fl, x2: 624, y2: fl, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const row = [0, 1].map((i) => ({ path: s('path', { fill: 'none', stroke: col[i], 'stroke-width': 3, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' }, c.stage), ball: s('circle', { r: 9, fill: col[i] }, c.stage), num: txt(c.stage, 0, 0, String(i + 1), { size: 12, fill: '#fff', weight: 700 }), top: s('circle', { r: 4, fill: C.ink }, c.stage), up: arrow(c.stage, C.red, { width: 3 }), side: arrow(c.stage, C.green, { width: 3 }),
    name: txt(c.stage, 92, 262 + i * 30, `Ball ${i + 1} in the air`, { size: 13, anchor: 'middle', fill: col[i], weight: 650 }), bar: s('rect', { x: 160, y: 250 + i * 30, height: 16, rx: 8, fill: col[i], opacity: 0.3 }, c.stage), done: s('rect', { x: 160, y: 250 + i * 30, height: 16, rx: 8, fill: col[i] }, c.stage), time: txt(c.stage, 0, 263 + i * 30, '', { size: 13, anchor: 'start', fill: C.ink, weight: 650 }) }));
  const draw = () => {
    const T = [(2 * v.y1) / G, (2 * v.y2) / G], now = (v.f / 100) * Math.max(...T), b = [[v.x1, v.y1], [v.x2, v.y2]];
    row.forEach((q, i) => {
      const [vx, vy] = b[i], P = (t) => [x0 + K * vx * t, fl - K * (vy * t - (G * t * t) / 2)], t = Math.min(now, T[i]), [bx, by] = P(t), w = vy - G * t, air = now < T[i];
      set(q.path, { d: Array.from({ length: 41 }, (_, j) => `${j ? 'L' : 'M'}${P((T[i] * j) / 40).map((z) => z.toFixed(1))}`).join(' ') });
      set(q.ball, { cx: bx, cy: by }); set(q.num, { x: bx, y: by + 4 }); const tp = P(T[i] / 2); set(q.top, { cx: tp[0], cy: tp[1] });
      q.side.update(bx, by, bx + (air ? vx * 2.6 : 0), by); q.up.update(bx, by, bx, by - (air ? w * 2.6 : 0));
      set(q.bar, { width: T[i] * 92 }); set(q.done, { width: Math.max(0, t * 92) }); set(q.time, { x: 168 + T[i] * 92 }); q.time.textContent = `${fmt(T[i], 1)} s`;
    });
    const H = b.map(([, y]) => (y * y) / (2 * G)), R = b.map(([x], i) => x * T[i]);
    c.readouts([['Highest point, ball 1', `${fmt(H[0], 1)} <small>m</small>`, col[0]], ['Highest point, ball 2', `${fmt(H[1], 1)} <small>m</small>`, col[1]], ['Lands at, ball 1', `${fmt(R[0], 0)} <small>m</small>`, col[0]], ['Lands at, ball 2', `${fmt(R[1], 0)} <small>m</small>`, col[1]]]);
    const i = T[0] < T[1] ? 0 : 1;
    if (Math.abs(T[0] - T[1]) < 0.01) c.status('They land together', 'Same upward speed, same highest point, same time.', 'ok');
    else c.status(`Ball ${i + 1} lands first`, `Its highest point is lower.${R[i] > R[1 - i] ? ' It lands farther away, but that does not matter.' : ''}`);
  };
  const sl = (label, key, o) => c.slider(label, { step: 1, unit: 'm/s', ...o, value: v[key] }, (x) => { v[key] = x; draw(); });
  sl('Ball 1 upward', 'y1', { min: 4, max: 20 }); sl('Ball 2 upward', 'y2', { min: 4, max: 20 });
  sl('Ball 1 sideways', 'x1', { min: 2, max: 27 }); sl('Ball 2 sideways', 'x2', { min: 2, max: 27 });
  sl('Time passed', 'f', { min: 0, max: 100, unit: '%' });
  draw();
  return c.destroy;
}

// ---- Two movers and the gap between them ----------------------------------------------------------------------
const WAYS = { steady: { name: 'Stay steady', f: () => 1, F: (t) => t }, faster: { name: 'Speed up', f: (t) => t / 2, F: (t) => (t * t) / 4 }, slower: { name: 'Slow down', f: (t) => 2 - t / 2, F: (t) => 2 * t - (t * t) / 4 } };
export function gapGraph(host, p) {
  const c = card(host, { title: 'The gap between two carts', label: 'Interactive diagram', viewBox: [0, 0, 640, 330], tryThis: p.try,
    guess: { q: 'Both carts start from rest and speed up toward each other. What does the gap graph look like?', options: ['A straight line down', 'Flat first, then steep', 'Steep first, then flat'], right: 1, do: 'Pick "Speed up" and drag the time slider.', after: 'The gap closes slowly while the carts are slow, then faster and faster.' } });
  const D = 24, T = 4, v = { a: p.v1 ?? 3, b: p.v2 ?? -3, t: p.t ?? 1.5 };
  let way = WAYS[p.way] ? p.way : 'steady';
  const X = (m) => 30 + ((m + 16) / 56) * 580, y = 74;
  s('line', { x1: 20, y1: y, x2: 620, y2: y, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const cart = [C.blue, C.red].map((col, i) => { const g = s('g', {}, c.stage); s('rect', { x: -17, y: -22, width: 34, height: 15, rx: 4, fill: col }, g); s('circle', { cx: -9, cy: -4, r: 4, fill: C.ink }, g); s('circle', { cx: 9, cy: -4, r: 4, fill: C.ink }, g); txt(g, 0, 18, String(i + 1), { size: 13, fill: col, weight: 700 }); g.v = arrow(c.stage, col, { width: 3.5 }); return g; });
  const span = s('path', { fill: 'none', stroke: C.green, 'stroke-width': 2 }, c.stage), gapT = txt(c.stage, 0, 0, '', { fill: C.green, weight: 650, size: 14 });
  const gv = axes(c.stage, { x: 50, y: 160, w: 220, h: 150, t: [0, T], v: [-8.6, 8.6], yl: 'velocity v', xl: 't' }), gd = axes(c.stage, { x: 370, y: 160, w: 220, h: 150, t: [0, T], v: [0, 40], yl: 'gap d', xl: 't' });
  const L = [C.blue, C.red].map((col, i) => s('path', { fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-dasharray': i ? '7 5' : null }, c.stage)), dl = s('path', { fill: 'none', stroke: C.green, 'stroke-width': 3.5 }, c.stage);
  const nv = s('line', { y1: 160, y2: 310, stroke: C.muted, 'stroke-dasharray': '4 4' }, c.stage), dt = s('circle', { r: 6, fill: C.ink }, c.stage);
  const draw = () => {
    const w = WAYS[way], t = v.t, x1 = v.a * w.F(t), x2 = D + v.b * w.F(t), gap = (q) => Math.abs(D + (v.b - v.a) * w.F(q)), rate = (v.b - v.a) * w.f(t) * Math.sign(D + (v.b - v.a) * w.F(t) || 1);
    [[cart[0], x1, v.a], [cart[1], x2, v.b]].forEach(([g, m, u]) => { g.setAttribute('transform', `translate(${X(m)},${y - 2})`); g.v.update(X(m), y - 34, X(m) + u * w.f(t) * 8, y - 34); });
    set(span, { d: `M${X(x1)},${y + 24} V${y + 34} H${X(x2)} V${y + 24}` }); gapT.textContent = `gap ${fmt(gap(t), 1)} m`; set(gapT, { x: (X(x1) + X(x2)) / 2, y: y + 51 });
    set(L[0], { d: poly((q) => v.a * w.f(q), 0, T, gv.X, gv.Y, 2) }); set(L[1], { d: poly((q) => v.b * w.f(q), 0, T, gv.X, gv.Y, 2) });
    set(dl, { d: poly(gap, 0, T, gd.X, gd.Y) }); set(nv, { x1: gv.X(t), x2: gv.X(t) }); set(dt, { cx: gd.X(t), cy: gd.Y(gap(t)) });
    c.readouts([['Velocity of cart 1', `${fmt(v.a * w.f(t), 1)} <small>m/s</small>`, C.blue], ['Velocity of cart 2', `${fmt(v.b * w.f(t), 1)} <small>m/s</small>`, C.red], ['The gap changes at', `${fmt(rate, 1)} <small>m/s</small>`, C.green]]);
    const shape = way === 'steady' ? 'a straight line' : way === 'faster' ? 'a curve that gets steeper' : 'a curve that levels off';
    if (v.a === v.b) c.status('The gap never changes', 'Both carts have the same velocity, so neither one gains on the other.', 'ok');
    else if (gap(t) < 0.3) c.status('They meet', 'The gap is zero at this moment.', 'ok');
    else c.status(rate < 0 ? 'The gap is closing' : rate > 0 ? 'The gap is growing' : 'The gap is not changing right now', `The slope of the gap graph is the difference of the two velocities. Here it is ${shape}.`);
  };
  c.slider('Time', { min: 0, max: T, step: 0.1, value: v.t, unit: 's' }, (x) => { v.t = x; draw(); });
  c.slider('Average velocity of cart 1', { min: -4, max: 4, step: 1, value: v.a, unit: 'm/s' }, (x) => { v.a = x; draw(); });
  c.slider('Average velocity of cart 2', { min: -4, max: 4, step: 1, value: v.b, unit: 'm/s' }, (x) => { v.b = x; draw(); });
  c.choice('Their speeds', Object.entries(WAYS).map(([id, w]) => [id, w.name]), way, (x) => { way = x; draw(); });
  draw();
  return c.destroy;
}

// ---- A ball dropped in a bus that speeds up or brakes ---------------------------------------------------------
export function busDrop(host, p) {
  const c = card(host, { title: 'Drop a ball on a bus', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'The bus brakes hard. Does the ball take more or less time to reach the floor?', options: ['More time', 'Less time', 'The same time'], right: 2, do: 'Drag the acceleration of the bus and watch the downward number.', after: 'The downward acceleration is 10 m/s² every time. The bus changes only the sideways part.' } });
  const G = 10, H = 1.25, TF = 0.5, V0 = 2.4, U = 118; // meters to stage units
  const st = { a: p.a ?? 4, f: p.at ?? 0.35 };
  let view = p.view === 'outside' ? 'outside' : 'inside';
  const fl = 250;
  s('line', { x1: 10, y1: 282, x2: 630, y2: 282, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const marks = s('g', {}, c.stage); for (let i = -2; i < 12; i++) s('line', { x1: i * 70, y1: 290, x2: i * 70 + 30, y2: 290, stroke: C.line, 'stroke-width': 4 }, marks);
  const bus = s('g', {}, c.stage);
  s('rect', { x: -170, y: 62, width: 340, height: fl - 62, rx: 18, fill: '#fff', stroke: C.ink, 'stroke-width': 3 }, bus);
  for (const x of [-148, -60, 90]) s('rect', { x, y: 78, width: 58, height: 42, rx: 6, fill: C.blue, opacity: 0.14 }, bus);
  for (const x of [-100, 100]) s('circle', { cx: x, cy: 266, r: 15, fill: '#fff', stroke: C.ink, 'stroke-width': 4 }, bus);
  s('line', { x1: 0, y1: 94, x2: 0, y2: fl, stroke: C.line, 'stroke-dasharray': '3 6' }, bus); txt(bus, 0, 244, '', {});
  const trail = s('path', { fill: 'none', stroke: C.purple, 'stroke-width': 2.5, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' }, c.stage), ball = s('circle', { r: 9, fill: C.purple }, c.stage);
  const dn = arrow(c.stage, C.green, { width: 4 }), sd = arrow(c.stage, C.orange, { width: 4 }), ba = arrow(c.stage, C.red, { width: 4, label: '' }), bt = txt(c.stage, 0, 34, 'bus', { size: 13, fill: C.red, weight: 650 });
  const draw = () => {
    const { a } = st, t = st.f, inside = view === 'inside', B = (q) => (inside ? 300 : 210 + U * (V0 * q + (a * q * q) / 2)), b = (q) => [inside ? 300 - (U * a * q * q) / 2 : 210 + U * V0 * q, fl - 9 - U * (H - (G * q * q) / 2)];
    bus.setAttribute('transform', `translate(${B(t)},0)`); marks.setAttribute('transform', `translate(${inside ? -((U * (V0 * t + (a * t * t) / 2)) % 70) : 0},0)`);
    set(trail, { d: Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${b((TF * i) / 24).map((z) => z.toFixed(1))}`).join(' ') });
    const [x, y] = b(t); set(ball, { cx: x, cy: y });
    const room = fl - 14 - y; dn.update(x, y, x, y + Math.min(56, Math.max(0, room))); sd.update(x, y, x - (inside ? a * 9 : 0), y);
    ba.update(B(t), 38, B(t) + a * 14, 38); set(bt, { x: B(t) + (a < 0 ? 26 : -26), y: 43 }); bt.textContent = a ? 'bus' : '';
    const off = (a * TF * TF) / 2;
    c.readouts([['Downward acceleration', '10 <small>m/s²</small>', C.green], ['Sideways acceleration you see', `${fmt(inside ? -a : 0, 1)} <small>m/s²</small>`, C.orange], ['Time to reach the floor', `${fmt(TF, 2)} <small>s</small>`]]);
    c.status(!a ? 'It lands right below your hand' : `It lands ${fmt(Math.abs(off) * 100, 0)} cm ${a > 0 ? 'behind' : 'in front of'} your hand`, inside ? (a ? `You are ${a > 0 ? 'speeding up' : 'slowing down'} with the bus. The ball is not.` : 'At a steady speed, nothing looks different from standing still.') : 'From the road, the ball just keeps its sideways speed and falls.', a ? '' : 'ok');
  };
  c.slider('Acceleration of the bus', { min: -6, max: 6, step: 1, value: st.a, unit: 'm/s²' }, (x) => { st.a = x; draw(); });
  c.slider('Time since you let go', { min: 0, max: TF, step: 0.01, value: st.f, unit: 's' }, (x) => { st.f = x; draw(); });
  c.choice('Who is watching?', [['inside', 'You, on the bus'], ['outside', 'Someone on the road']], view, (x) => { view = x; draw(); });
  draw();
  return c.destroy;
}
