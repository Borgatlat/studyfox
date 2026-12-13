// Interactive diagrams for forces (AP Physics C: Mechanics, Unit 2). Same rules as explore.js: nothing plays by itself.
import { C, s, set, arrow, fmt, card } from './kit.js';
import { txt, poly, axes } from './explore.js';

const G = 9.8, rad = (d) => (d * Math.PI) / 180;
const N = (v, d = 0) => `${fmt(v, d)} <small>N</small>`, A = (v) => `${fmt(v, 2)} <small>m/s²</small>`;
const box = (parent, fill = C.fill) => { const g = s('g', {}, parent); g.r = s('rect', { rx: 6, fill, stroke: C.ink, 'stroke-width': 2 }, g); g.t = txt(g, 0, 0, '', { size: 15, fill: C.ink, weight: 650 }); g.put = (x, y, w, h, t) => { set(g.r, { x, y, width: w, height: h }); set(g.t, { x: x + w / 2, y: y + h / 2 + 5 }); g.t.textContent = t; }; return g; };

// ---- Move two masses: the balance point moves -----------------------------------------------------------------
export function balancePoint(host, p) {
  const c = card(host, { title: 'Find the balance point', label: 'Interactive diagram', viewBox: [0, 0, 640, 262], tryThis: p.try,
    guess: { q: 'Two equal masses balance in the middle. You make the right one heavier. Where does the balance point go?', options: ['It stays in the middle', 'Toward the heavier one', 'Toward the lighter one'], right: 1, do: 'Drag the right mass up and watch the triangle.', after: 'The balance point moves toward the heavier mass, but it always stays between the two.' } });
  const v = { m1: p.m1 ?? 4, x1: p.x1 ?? -4, m2: p.m2 ?? 4, x2: p.x2 ?? 4 }, X = (x) => 310 + x * 52, y = 92;
  s('line', { x1: X(-5.3), y1: y, x2: X(5.3), y2: y, stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, c.stage);
  for (let i = -5; i <= 5; i++) { s('line', { x1: X(i), y1: 168, x2: X(i), y2: 176, stroke: C.line, 'stroke-width': 1.5 }, c.stage); txt(c.stage, X(i), 193, fmt(i), { size: 13 }); }
  s('line', { x1: X(-5.3), y1: 172, x2: X(5.3), y2: 172, stroke: C.line, 'stroke-width': 1.5 }, c.stage); txt(c.stage, X(5.3) + 8, 177, 'x (m)', { size: 13, anchor: 'start' });
  const tri = s('path', { fill: C.red }, c.stage), drop = s('line', { y1: 130, y2: 172, stroke: C.red, 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, c.stage), name = txt(c.stage, 0, 250, '', { size: 14, fill: C.red, weight: 650 });
  const arm = [C.blue, C.purple].map((col) => ({ p: s('path', { fill: 'none', stroke: col, 'stroke-width': 2.5 }, c.stage), t: txt(c.stage, 0, 226, '', { size: 13, fill: col, weight: 650 }) }));
  const ball = [C.blue, C.purple].map((col) => ({ b: s('circle', { cy: y, fill: col }, c.stage), t: txt(c.stage, 0, 0, '', { size: 14, fill: col, weight: 650 }) }));
  const draw = () => {
    const { m1, x1, m2, x2 } = v, cm = (m1 * x1 + m2 * x2) / (m1 + m2), d = [Math.abs(cm - x1), Math.abs(x2 - cm)];
    [[m1, x1], [m2, x2]].forEach(([m, x], i) => {
      const r = 8 + 6.4 * Math.sqrt(m); set(ball[i].b, { cx: X(x), r }); set(ball[i].t, { x: X(x), y: y - r - 8 }); ball[i].t.textContent = `${fmt(m, 1)} kg`;
      const far = d[i] > 0.75; set(arm[i].p, { d: d[i] > 0.05 ? `M${X(x)},204 V212 H${X(cm)} V204` : '' }); set(arm[i].t, { x: (X(x) + X(cm)) / 2, y: 228 }); arm[i].t.textContent = far ? `${fmt(d[i], 2)} m` : '';
    });
    set(tri, { d: `M${X(cm)},${y + 4} l16,30 h-32 Z` }); set(drop, { x1: X(cm), x2: X(cm) }); set(name, { x: X(cm) }); name.textContent = 'center of mass';
    c.readouts([['Center of mass', `${fmt(cm, 2)} <small>m</small>`, C.red], ['Left: mass × distance', `${fmt(m1 * d[0], 1)} <small>kg·m</small>`, C.blue], ['Right: mass × distance', `${fmt(m2 * d[1], 1)} <small>kg·m</small>`, C.purple]]);
    c.status(m1 === m2 ? 'Equal masses: it balances halfway' : `It balances closer to the ${m1 > m2 ? 'left' : 'right'} mass`, 'Measured from the center of mass, mass times distance is the same on both sides.', m1 === m2 ? 'ok' : '');
  };
  const sl = (label, key, o) => c.slider(label, { ...o, value: v[key] }, (x) => { v[key] = x; draw(); });
  sl('Left mass', 'm1', { min: 1, max: 10, unit: 'kg' }); sl('Left position', 'x1', { min: -5, max: -1, step: 0.5, unit: 'm' });
  sl('Right mass', 'm2', { min: 1, max: 10, unit: 'kg' }); sl('Right position', 'x2', { min: 1, max: 5, step: 0.5, unit: 'm' });
  draw();
  return c.destroy;
}

// ---- Push two boxes: the forces between them ------------------------------------------------------------------
export function pushPair(host, p) {
  const c = card(host, { title: 'Push two boxes', label: 'Interactive diagram', viewBox: [0, 0, 640, 300], tryThis: p.try,
    guess: { q: 'You push box A with 24 N, and A pushes box B. Does B feel all 24 N?', options: ['Yes, all of it', 'No, less', 'No, more'], right: 1, do: 'Drag the mass of box A up and watch the force on B.', after: 'A uses part of the push to speed itself up. Only the rest reaches B.' } });
  const v = { a: p.a ?? 4, b: p.b ?? 4, F: p.F ?? 24 }; let side = p.side === 'right' ? 'right' : 'left';
  const fl = 128, f2 = 262, u = 2.1;
  txt(c.stage, 20, 24, 'Together', { anchor: 'start', weight: 650, fill: C.ink }); txt(c.stage, 20, 170, 'Pulled apart, to see the forces on each one', { anchor: 'start', weight: 650, fill: C.ink });
  for (const y of [fl, f2]) s('line', { x1: 20, y1: y, x2: 620, y2: y, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const b = [0, 1, 2, 3].map(() => box(c.stage)), F1 = arrow(c.stage, C.green, { width: 4.5 }), F2 = arrow(c.stage, C.green, { width: 4.5 }), ac = arrow(c.stage, C.gray, { width: 3 });
  const onB = arrow(c.stage, C.blue, { width: 4.5 }), onA = arrow(c.stage, C.red, { width: 4.5 }), tB = txt(c.stage, 0, 0, '', { size: 13, fill: C.blue, weight: 650 }), tA = txt(c.stage, 0, 0, '', { size: 13, fill: C.red, weight: 650 });
  const size = (m) => [46 + 5 * m, 34 + 3.2 * m];
  const draw = () => {
    const { a, b: m, F } = v, acc = F / (a + m), left = side === 'left', pair = (left ? m : a) * acc, sg = left ? 1 : -1, [wa, ha] = size(a), [wb, hb] = size(m);
    const x0 = 320 - (wa + wb) / 2; b[0].put(x0, fl - ha, wa, ha, 'A'); b[1].put(x0 + wa, fl - hb, wb, hb, 'B');
    const tip = left ? x0 - 3 : x0 + wa + wb + 3, hy = fl - 18; F1.update(tip - sg * F * u, hy, tip, hy, ''); ac.update(320 - sg * 26, 36, 320 + sg * 26, 36, 'a');
    const gap = 150, y0 = 320 - (wa + wb + gap) / 2, xB = y0 + wa + gap; b[2].put(y0, f2 - ha, wa, ha, 'A'); b[3].put(xB, f2 - hb, wb, hb, 'B');
    const t2 = left ? y0 - 3 : xB + wb + 3; F2.update(t2 - sg * F * u, f2 - 18, t2, f2 - 18, '');
    const len = Math.max(3, pair * u); onA.update(y0 + wa + 3 + len, f2 - 12, y0 + wa + 3, f2 - 12, ''); onB.update(xB - 3 - len, f2 - 34, xB - 3, f2 - 34, '');
    set(tA, { x: y0 + wa + gap / 2, y: f2 + 18 }); tA.textContent = `B pushes A: ${fmt(pair, 1)} N`; set(tB, { x: xB - gap / 2, y: f2 - 50 }); tB.textContent = `A pushes B: ${fmt(pair, 1)} N`;
    c.readouts([['Acceleration of both', A(acc), C.gray], ['A pushes on B', N(pair, 1), C.blue], ['B pushes on A', N(pair, 1), C.red], [`Net force on ${left ? 'A' : 'B'}`, N(F - pair, 1), C.green]]);
    c.status('The two pushes between them always match', `${left ? 'B' : 'A'} needs only ${fmt(left ? m : a)} kg × ${fmt(acc, 2)} m/s² = ${fmt(pair, 1)} N. The rest of your push speeds up ${left ? 'A' : 'B'}.`, 'ok');
  };
  c.slider('Mass of A', { min: 1, max: 12, value: v.a, unit: 'kg' }, (x) => { v.a = x; draw(); });
  c.slider('Mass of B', { min: 1, max: 12, value: v.b, unit: 'kg' }, (x) => { v.b = x; draw(); });
  c.slider('Your push', { min: 6, max: 48, step: 2, value: v.F, unit: 'N' }, (x) => { v.F = x; draw(); });
  c.choice('Push from the', [['left', 'Left, on A'], ['right', 'Right, on B']], side, (x) => { side = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Change a cable's angle: the tensions change --------------------------------------------------------------
export function cableAngle(host, p) {
  const c = card(host, { title: 'Two cables hold a sign', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'You make the slanted cable flatter. What happens to the pull in it?', options: ['It gets weaker', 'It stays the same', 'It gets stronger'], right: 2, do: 'Drag the angle from the wall up to 80°.', after: 'Only the upward part of the pull holds the sign. A flatter cable needs a much bigger pull to have the same upward part.' } });
  const v = { th: p.th ?? 40, W: p.W ?? 100 }; let way = p.way === 'both' ? 'both' : 'level';
  const k = [206, 190], wl = 40, wr = 372, f2 = [508, 170];
  for (const x of [wl, wr]) { s('line', { x1: x, y1: 14, x2: x, y2: 300, stroke: C.ink, 'stroke-width': 3 }, c.stage); for (let i = 0; i < 14; i++) s('line', { x1: x, y1: 20 + i * 20, x2: x + (x === wl ? -10 : 10), y2: 30 + i * 20, stroke: C.line, 'stroke-width': 1.5 }, c.stage); }
  const r1 = s('line', { stroke: C.orange, 'stroke-width': 3.5 }, c.stage), r2 = s('line', { stroke: C.purple, 'stroke-width': 3.5 }, c.stage), hang = s('line', { x1: k[0], y1: k[1], x2: k[0], y2: 224, stroke: C.ink, 'stroke-width': 2 }, c.stage), sign = box(c.stage);
  s('circle', { cx: k[0], cy: k[1], r: 5, fill: C.ink }, c.stage); hang.style.pointerEvents = 'none';
  const arcP = s('path', { fill: 'none', stroke: C.muted, 'stroke-width': 1.6 }, c.stage), arcT = txt(c.stage, 0, 0, '', { size: 14, fill: C.ink, weight: 650 }), n1 = txt(c.stage, 0, 0, 'T₁', { fill: C.orange, weight: 650, size: 16 }), n2 = txt(c.stage, 0, 0, 'T₂', { fill: C.purple, weight: 650, size: 16 });
  txt(c.stage, f2[0], 20, 'forces on the knot', { size: 13 });
  const up = s('line', { stroke: C.orange, 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, c.stage), a1 = arrow(c.stage, C.orange, { width: 4 }), a2 = arrow(c.stage, C.purple, { width: 4 }), a3 = arrow(c.stage, C.blue, { width: 4 });
  s('circle', { cx: f2[0], cy: f2[1], r: 6, fill: C.ink }, c.stage);
  const draw = () => {
    const { th, W } = v, t = rad(th), level = way === 'level', T1 = W / Math.cos(t) / (level ? 1 : 2), T2 = level ? W * Math.tan(t) : T1;
    // The wall end of the cable slides along the wall; if it would leave the picture, the cable is drawn steeper and shorter from the top.
    const dy = (k[0] - wl) / Math.tan(t), top = Math.min(dy, k[1] - 22), dx = top * Math.tan(t), x1 = k[0] - dx, y1 = k[1] - top;
    set(r1, { x1: k[0], y1: k[1], x2: x1, y2: y1 }); set(r2, level ? { x1: k[0], y1: k[1], x2: wr, y2: k[1] } : { x1: k[0], y1: k[1], x2: k[0] + dx, y2: y1 });
    sign.put(k[0] - 48, 224, 96, 46, `${fmt(W)} N`);
    const q = 40, sx = k[0], sy = k[1]; set(arcP, { d: `M${sx},${sy - q} A${q},${q} 0 0 0 ${sx - q * Math.sin(t)},${sy - q * Math.cos(t)}` }); set(up, { x1: sx, y1: sy, x2: sx, y2: sy - 70 });
    set(arcT, { x: sx - 60 * Math.sin(t / 2), y: sy - 60 * Math.cos(t / 2) + 5 }); arcT.textContent = `${fmt(th)}°`;
    set(n1, { x: (sx + x1) / 2 - 16, y: (sy + y1) / 2 + 22 }); set(n2, level ? { x: (sx + wr) / 2, y: sy - 10 } : { x: sx + dx / 2 + 18, y: (sy + y1) / 2 + 22 });
    const e = Math.min(0.9, 94 / Math.max(T1, T2, W)), px = (T) => T * e;
    a1.update(...f2, f2[0] - px(T1) * Math.sin(t), f2[1] - px(T1) * Math.cos(t), 'T₁'); a2.update(...f2, f2[0] + px(T2) * (level ? 1 : Math.sin(t)), f2[1] - (level ? 0 : px(T2) * Math.cos(t)), 'T₂'); a3.update(...f2, f2[0], f2[1] + px(W), 'W');
    c.readouts([['T₁, slanted cable', N(T1), C.orange], [`T₂, ${level ? 'level' : 'other'} cable`, N(T2), C.purple], ['Upward parts together', N(W), C.blue]]);
    c.status(T1 > 2 * W ? `T₁ is ${fmt(T1 / W, 1)} times the weight` : T1 > W * 1.005 ? 'T₁ is bigger than the weight' : level ? 'T₁ is about equal to the weight' : 'Each cable carries part of the weight', level ? 'The level cable cannot hold anything up. It only stops the sign from swinging over.' : 'The two sideways parts cancel, and the two upward parts share the weight.', T1 > 2 * W ? 'warn' : '');
  };
  c.slider('Angle from the wall', { min: 0, max: 80, step: 5, value: v.th, unit: '°' }, (x) => { v.th = x; draw(); });
  c.slider('Weight of the sign', { min: 40, max: 200, step: 10, value: v.W, unit: 'N' }, (x) => { v.W = x; draw(); });
  c.choice('The other cable is', [['level', 'Level'], ['both', 'Slanted the same way']], way, (x) => { way = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Two hanging masses ---------------------------------------------------------------------------------------
export function twoHanging(host, p) {
  const c = card(host, { title: 'Two masses over a pulley', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A 4 kg and a 5 kg mass hang over a pulley. How does the acceleration compare with free fall?', options: ['The same, 9.8', 'A bit smaller', 'Much smaller'], right: 2, do: 'Drag the right mass to 5 kg, and then keep going.', after: 'Only the 1 kg difference pulls, but all 9 kg have to move. So the acceleration is just one ninth of g.' } });
  const v = { a: p.a ?? 4, b: p.b ?? 4 }, cx = 190, cy = 52, r = 36;
  s('line', { x1: 110, y1: 8, x2: 270, y2: 8, stroke: C.ink, 'stroke-width': 4 }, c.stage); s('line', { x1: cx, y1: 8, x2: cx, y2: cy, stroke: C.ink, 'stroke-width': 4 }, c.stage);
  s('circle', { cx, cy, r, fill: '#fff', stroke: C.ink, 'stroke-width': 3 }, c.stage); s('circle', { cx, cy, r: 4, fill: C.ink }, c.stage);
  const y0 = 138, K = 0.62, b = [0, 1].map(() => box(c.stage)), L = [cx - r, cx + r], rope = L.map((x) => s('line', { x1: x, y1: cy, x2: x, y2: y0, stroke: C.ink, 'stroke-width': 2.5 }, c.stage));
  const T = [0, 1].map(() => arrow(c.stage, C.orange, { width: 4 })), W = [0, 1].map(() => arrow(c.stage, C.blue, { width: 4 })), ac = [0, 1].map(() => arrow(c.stage, C.green, { width: 4 }));
  // A bar that compares the acceleration with free fall.
  txt(c.stage, 400, 92, 'acceleration', { anchor: 'start', size: 14, fill: C.ink, weight: 650 }); s('rect', { x: 400, y: 104, width: 200, height: 18, rx: 9, fill: C.ground }, c.stage); const bar = s('rect', { x: 400, y: 104, height: 18, rx: 9, fill: C.green }, c.stage); txt(c.stage, 400, 142, '0', { size: 13 }); txt(c.stage, 600, 142, 'g (free fall)', { size: 13, anchor: 'end' });
  txt(c.stage, 400, 186, 'tension in the cord', { anchor: 'start', size: 14, fill: C.ink, weight: 650 }); s('line', { x1: 400, y1: 206, x2: 600, y2: 206, stroke: C.line, 'stroke-width': 3 }, c.stage);
  const tk = [C.blue, C.blue].map((col) => ({ l: s('line', { y1: 196, y2: 216, stroke: col, 'stroke-width': 3 }, c.stage), t: txt(c.stage, 0, 234, '', { size: 13, fill: col }) })), td = s('circle', { cy: 206, r: 8, fill: C.orange }, c.stage);
  const draw = () => {
    const { a, b: m } = v, acc = ((m - a) * G) / (a + m), t = (2 * a * m * G) / (a + m), k = Math.min(1, 112 / (Math.max(a, m) * G)) * 1;
    [a, m].forEach((q, i) => {
      const h = 26 + 2.6 * q, w = 40 + 1.4 * q, x = L[i], out = i ? 1 : -1; b[i].put(x - w / 2, y0, w, h, `${fmt(q)} kg`); if (w > 60) set(b[i].t, { 'font-size': 14 });
      const ax = x + out * (w / 2 + (i ? 14 : 24)); T[i].update(ax, y0 + h / 2, ax, y0 + h / 2 - t * k * K, 'T'); W[i].update(ax, y0 + h / 2, ax, y0 + h / 2 + q * G * k * K, i ? 'm₂g' : 'm₁g');
      const d = (i ? 1 : -1) * Math.sign(acc), gx = x + out * 86; ac[i].update(gx, 150 - d * 4, gx, 150 - d * 4 + d * Math.abs(acc) * 9, 'a');
    });
    set(bar, { width: Math.max(0.1, (Math.abs(acc) / G) * 200) });
    const top = Math.max(a, m) * G * 1.12, P = (f) => 400 + (f / top) * 200, lo = Math.min(a, m) * G, hi = Math.max(a, m) * G, close = P(hi) - P(lo) < 60;
    [[lo, 'lighter weight'], [hi, 'heavier weight']].forEach(([f, n], i) => { set(tk[i].l, { x1: P(f), x2: P(f) }); set(tk[i].t, { x: i || !close ? Math.min(P(f), 570) : P(f), y: close && !i ? 252 : 234, 'text-anchor': P(f) < 440 ? 'start' : 'middle' }); tk[i].t.textContent = a === m ? (i ? 'both weights' : '') : n; }); set(td, { cx: P(t) });
    c.readouts([['Acceleration', A(Math.abs(acc)), C.green], ['Tension', N(t, 1), C.orange], ['Left weight', N(a * G, 1), C.blue], ['Right weight', N(m * G, 1), C.blue]]);
    if (a === m) c.status('Balanced: no acceleration', 'The weights are equal. They stay at rest, or move at a steady speed.', 'ok');
    else c.status(`The ${m > a ? 'right' : 'left'} one sinks`, `A difference of ${fmt(Math.abs(m - a))} kg pulls, and ${fmt(a + m)} kg has to move. The tension is between the two weights.`);
  };
  c.slider('Left mass, m₁', { min: 1, max: 20, value: v.a, unit: 'kg' }, (x) => { v.a = x; draw(); });
  c.slider('Right mass, m₂', { min: 1, max: 20, value: v.b, unit: 'kg' }, (x) => { v.b = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Falling with drag ----------------------------------------------------------------------------------------
const LAWS = { one: { name: 'Drag = bv', c: 2.5, vt: (m) => (m * G) / 2.5, v: (t, m) => ((m * G) / 2.5) * (1 - Math.exp((-2.5 * t) / m)), F: (v) => 2.5 * v }, two: { name: 'Drag = cv²', c: 0.16, vt: (m) => Math.sqrt((m * G) / 0.16), v: (t, m) => { const vt = Math.sqrt((m * G) / 0.16); return vt * Math.tanh((G * t) / vt); }, F: (v) => 0.16 * v * v } };
export function dragFall(host, p) {
  const c = card(host, { title: 'Falling with drag', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A falling ball has reached its terminal speed. What is its acceleration now?', options: ['9.8 m/s²', 'Zero', 'It points up'], right: 1, do: 'Drag the time slider all the way to the right.', after: 'The drag has grown until it matches the weight. The forces cancel, so the speed stays the same.' } });
  const v = { t: p.t ?? 0.5, m: p.m ?? 3 }, END = 8, TOP = 30; let law = p.law === 'two' ? 'two' : 'one';
  const g = axes(c.stage, { x: 46, y: 36, w: 340, h: 246, t: [0, END], v: [0, TOP], yl: 'speed v (m/s)', xl: 't' });
  for (let i = 2; i <= END; i += 2) txt(c.stage, g.X(i), 300, fmt(i), { size: 12 }); for (let i = 10; i <= TOP; i += 10) txt(c.stage, 38, g.Y(i) + 4, fmt(i), { size: 12, anchor: 'end' });
  const vt = s('line', { x1: 46, x2: 386, stroke: C.purple, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, c.stage), vtT = txt(c.stage, 384, 0, 'terminal speed', { size: 13, fill: C.purple, anchor: 'end', weight: 650 });
  const line = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 3.5 }, c.stage), tan = s('line', { stroke: C.green, 'stroke-width': 3, 'stroke-linecap': 'round' }, c.stage), dot = s('circle', { r: 7, fill: C.ink }, c.stage);
  txt(c.stage, 528, 22, 'the ball', { size: 13 });
  const o = [528, 160], ball = s('circle', { cx: o[0], cy: o[1], fill: C.gray }, c.stage), dn = arrow(c.stage, C.blue, { width: 4.5 }), up = arrow(c.stage, C.orange, { width: 4.5 }), aa = arrow(c.stage, C.green, { width: 4 });
  const draw = () => {
    const f = LAWS[law], { t, m } = v, sp = f.v(t, m), Fd = f.F(sp), a = G - Fd / m, steady = a < 0.1, k = 104 / (m * G), d = 0.7;
    set(line, { d: poly((q) => f.v(q, m), 0, END, g.X, g.Y) }); set(vt, { y1: g.Y(f.vt(m)), y2: g.Y(f.vt(m)) }); set(vtT, { y: g.Y(f.vt(m)) - 8 });
    const lo = Math.max(-t, -d), hi = Math.min(END - t, d, a > 0 ? (TOP - sp) / a : d); set(tan, { x1: g.X(t + lo), y1: g.Y(Math.max(0, sp + a * lo)), x2: g.X(t + hi), y2: g.Y(sp + a * hi) }); set(dot, { cx: g.X(t), cy: g.Y(sp) });
    set(ball, { r: 10 + 2.2 * m }); dn.update(...o, o[0], o[1] + 104, 'mg'); up.update(...o, o[0], o[1] - Fd * k, 'drag'); aa.update(o[0] - 62, o[1], o[0] - 62, o[1] + (steady ? 0 : a * 8), 'a');
    c.readouts([['Speed', `${fmt(sp, 1)} <small>m/s</small>`, C.blue], ['Drag', N(Fd, 1), C.orange], ['Weight', N(m * G, 1), C.blue], ['Acceleration', A(steady ? 0 : a), C.green]]);
    if (t === 0) c.status('Just let go: no drag yet', 'The speed is zero, so only gravity acts. The acceleration is g.');
    else if (steady) c.status('Terminal speed', 'Drag and weight are practically equal. It keeps falling at a steady speed.', 'ok');
    else c.status(`Drag holds up ${fmt((Fd / (m * G)) * 100)}% of the weight`, 'It still speeds up, but less and less. The graph is getting flatter.');
  };
  c.slider('Time', { min: 0, max: END, step: 0.1, value: v.t, unit: 's' }, (x) => { v.t = x; draw(); });
  c.slider('Mass', { min: 1, max: 6, step: 0.5, value: v.m, unit: 'kg' }, (x) => { v.m = x; draw(); });
  c.choice('How drag grows', Object.entries(LAWS).map(([id, f]) => [id, f.name]), law, (x) => { law = x; draw(); });
  draw();
  return c.destroy;
}
