// Interactive diagrams for Mechanics Unit 5 (rotation): a spinning wheel with its three graphs, two wheels and a belt, the points of a
// rolling wheel, spreading out the mass, and two blocks over a heavy pulley. Same rules as explore.js: sliders only, nothing plays
// by itself, each one asks for a guess first.
import { C, s, set, arrow, fmt, card } from './kit.js';
import { txt, axes, poly } from './explore.js';

const small = (v, u) => `${v} <small>${u}</small>`;
const wheel = (parent, cx, cy, r) => {
  const g = s('g', {}, parent);
  s('circle', { cx, cy, r, fill: C.fill, stroke: C.gray, 'stroke-width': 2.5 }, g);
  const turn = s('g', {}, g), spokes = [0, 60, 120].map((d) => s('line', { x1: cx - r * Math.cos((d * Math.PI) / 180), y1: cy - r * Math.sin((d * Math.PI) / 180), x2: cx + r * Math.cos((d * Math.PI) / 180), y2: cy + r * Math.sin((d * Math.PI) / 180), stroke: C.line, 'stroke-width': 1.5 }, turn));
  s('circle', { cx, cy, r: 4, fill: C.ink }, g);
  return { g, turn, spokes };
};

// ---- A spin and its three graphs ------------------------------------------------------------------------------
export function spinGraphs(host, p) {
  const c = card(host, { title: 'A spin and its three graphs', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A wheel spins counterclockwise (plus), and α is negative. What happens first?', options: ['It spins faster', 'It spins slower', 'It stops at once'], right: 1, do: 'Set the starting spin to +4 and α to −2. Then drag the time from 0 to 4 s.', after: 'The signs are opposite, so it slows down first. At 2 s it stops for a moment, and then it spins the other way.' } });
  let w0 = p.w0 ?? 4, al = p.al ?? -2, t = p.t ?? 1;
  const cx = 112, cy = 150, R = 78, w = wheel(c.stage, cx, cy, R), mark = s('circle', { r: 9, fill: C.orange }, w.turn);
  set(mark, { cx: cx + R - 14, cy });
  const spin = s('path', { fill: 'none', stroke: C.green, 'stroke-width': 5 }, c.stage), head = s('path', { fill: C.green }, c.stage), cap = txt(c.stage, cx, 262, '', { size: 14 });
  const G = [['angle θ (rad)', [-20, 20], C.blue], ['spin ω (rad/s)', [-10, 10], C.green], ['α (rad/s²)', [-4, 4], C.orange]].map(([yl, v, col], i) => {
    const g = axes(c.stage, { x: 270, y: 30 + i * 102, w: 320, h: 68, t: [0, 4], v, yl, xl: 't' });
    return { ...g, line: s('path', { fill: 'none', stroke: col, 'stroke-width': 3 }, c.stage), dot: s('circle', { r: 6, fill: C.ink }, c.stage), v };
  });
  const draw = () => {
    const f = [(x) => w0 * x + 0.5 * al * x * x, (x) => w0 + al * x, () => al], now = f.map((h) => h(t)), still = Math.abs(now[1]) < 0.05;
    G.forEach((g, i) => { const y = (x) => Math.max(g.v[0], Math.min(g.v[1], f[i](x))); set(g.line, { d: poly(y, 0, 4, g.X, g.Y, 40) }); set(g.dot, { cx: g.X(t), cy: g.Y(y(t)) }); });
    w.turn.setAttribute('transform', `rotate(${((-now[0] * 180) / Math.PI).toFixed(1)} ${cx} ${cy})`);
    const k = Math.sign(now[1]), len = Math.min(150, 14 * Math.abs(now[1])) * (Math.PI / 180), r = R + 16, a = -Math.PI / 2, b = a - k * len, q = [cx + r * Math.cos(b), cy + r * Math.sin(b)], d = b - k * 1.65;
    set(spin, { d: still ? 'M0,0' : `M${cx + r * Math.cos(a)},${cy + r * Math.sin(a)} A${r},${r} 0 ${len > Math.PI ? 1 : 0} ${k > 0 ? 0 : 1} ${q[0].toFixed(1)},${q[1].toFixed(1)}` });
    set(head, { d: still ? 'M0,0' : `M${(q[0] + 14 * Math.cos(d)).toFixed(1)},${(q[1] + 14 * Math.sin(d)).toFixed(1)} l${(-19 * Math.cos(d - 0.5)).toFixed(1)},${(-19 * Math.sin(d - 0.5)).toFixed(1)} L${(q[0] + 14 * Math.cos(d) - 19 * Math.cos(d + 0.5)).toFixed(1)},${(q[1] + 14 * Math.sin(d) - 19 * Math.sin(d + 0.5)).toFixed(1)} Z` });
    cap.textContent = still ? 'not spinning right now' : now[1] > 0 ? 'counterclockwise (plus)' : 'clockwise (minus)';
    c.readouts([['Angle turned θ', small(fmt(now[0], 1), 'rad'), C.blue], ['Spin ω', small(fmt(still ? 0 : now[1], 1), 'rad/s'), C.green], ['Change of spin α', small(fmt(al, 1), 'rad/s²'), C.orange]]);
    if (still) c.status(al ? 'It stops for a moment' : 'Nothing happens', al ? 'ω is zero, but α is not. So it starts to turn the way α points.' : 'No spin and no change of spin.', al ? 'ok' : '');
    else c.status(!al ? 'A steady spin' : now[1] * al > 0 ? 'Spinning faster' : 'Spinning slower', !al ? 'α is zero, so ω stays the same.' : now[1] * al > 0 ? 'ω and α have the same sign.' : 'ω and α have opposite signs.');
  };
  c.slider('Starting spin', { min: -6, max: 6, step: 1, value: w0, unit: 'rad/s' }, (x) => { w0 = x; draw(); });
  c.slider('Angular acceleration α', { min: -3, max: 3, step: 0.5, value: al, unit: 'rad/s²' }, (x) => { al = x; draw(); });
  c.slider('Time', { min: 0, max: 4, step: 0.1, value: t, unit: 's' }, (x) => { t = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Two wheels and a belt ------------------------------------------------------------------------------------
export function beltWheels(host, p) {
  const c = card(host, { title: 'Two wheels and a belt', label: 'Interactive diagram', viewBox: [0, 0, 640, 290], tryThis: p.try,
    guess: { q: 'The left wheel is twice as big as the right one. The left one makes one full turn. How far does the right one turn?', options: ['Half a turn', 'One turn', 'Two turns'], right: 2, do: 'Set the left radius to 20 cm and the right one to 10 cm. Then turn the left wheel by 1.', after: 'The same length of belt runs over both wheels. The small one has half the edge, so it needs two turns.' } });
  let a = p.a ?? 20, b = p.b ?? 10, n = p.n ?? 0.25;
  const L = [210, 140], Rr = [480, 140], u = 4.6;
  const belt = s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 4 }, c.stage);
  const make = (at, col) => { const g = s('g', {}, c.stage); return { at, g, disk: s('circle', { cx: at[0], cy: at[1], fill: C.fill, stroke: C.gray, 'stroke-width': 2 }, g), arm: s('line', { x1: at[0], y1: at[1], stroke: col, 'stroke-width': 3 }, g), dot: s('circle', { r: 8, fill: col }, g), hub: s('circle', { cx: at[0], cy: at[1], r: 4, fill: C.ink }, g), v: arrow(c.stage, C.green, { width: 4 }) }; };
  const A = make(L, C.blue), B = make(Rr, C.orange), na = txt(c.stage, L[0], 278, '', { size: 14, fill: C.blue, weight: 650 }), nb = txt(c.stage, Rr[0], 278, '', { size: 14, fill: C.orange, weight: 650 });
  const put = (W, r, turns) => {
    const R = r * u, th = -Math.PI / 2 + 2 * Math.PI * turns, x = W.at[0] + R * Math.cos(th), y = W.at[1] + R * Math.sin(th);
    set(W.disk, { r: R }); set(W.arm, { x2: x, y2: y }); set(W.dot, { cx: x, cy: y });
    W.v.update(x, y, x - 46 * Math.sin(th), y + 46 * Math.cos(th));
  };
  const draw = () => {
    const ra = a * u + 2, rb = b * u + 2, d = Rr[0] - L[0], f = Math.acos((ra - rb) / d), k = n * a / b, w = 2, v = (w * a) / 100;
    const P = (o, r, q) => `${(o[0] + r * Math.cos(q)).toFixed(1)},${(o[1] - r * Math.sin(q)).toFixed(1)}`;
    set(belt, { d: `M${P(L, ra, f)} L${P(Rr, rb, f)} A${rb},${rb} 0 ${f > Math.PI / 2 ? 1 : 0} 1 ${P(Rr, rb, -f)} L${P(L, ra, -f)} A${ra},${ra} 0 ${f < Math.PI / 2 ? 1 : 0} 1 ${P(L, ra, f)} Z` });
    put(A, a, n); put(B, b, k);
    na.textContent = `${fmt(n, 2)} turn${n === 1 ? '' : 's'}`; nb.textContent = `${fmt(k, 2)} turn${Math.abs(k - 1) < 0.005 ? '' : 's'}`;
    c.readouts([['Edge speed of both', small(fmt(v, 2), 'm/s'), C.green], ['ω of the left wheel', small(fmt(w, 1), 'rad/s'), C.blue], ['ω of the right wheel', small(fmt((w * a) / b, 1), 'rad/s'), C.orange]]);
    c.status(a === b ? 'Equal wheels, equal spin.' : `The ${a > b ? 'right' : 'left'} wheel is smaller, so it spins faster.`, 'The green arrows are equally long: the belt moves both edges at one speed.');
  };
  c.slider('Left radius', { min: 8, max: 24, step: 1, value: a, unit: 'cm' }, (x) => { a = x; draw(); });
  c.slider('Right radius', { min: 8, max: 24, step: 1, value: b, unit: 'cm' }, (x) => { b = x; draw(); });
  c.slider('Turn the left wheel by', { min: 0, max: 2, step: 0.05, value: n, unit: 'turns' }, (x) => { n = x; draw(); });
  draw();
  return c.destroy;
}

// ---- The points of a rolling wheel ----------------------------------------------------------------------------
export function rollingPoints(host, p) {
  const c = card(host, { title: 'How fast is each point of a rolling wheel?', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A bike rolls along a road. How fast does the bottom point of the tire move at the moment it touches the road?', options: ['As fast as the bike', 'Twice as fast', 'Not at all'], right: 2, do: 'Drag the point to 180°, where it touches the road.', after: 'The forward arrow and the spin arrow are equally long there and point opposite ways. They cancel.' } });
  const O = [250, 160], R = 96, V = 82;
  let deg = p.deg ?? 60, show = p.show === 'spin' || p.show === 'move' ? p.show : 'both';
  s('line', { x1: 20, y1: O[1] + R, x2: 620, y2: O[1] + R, stroke: C.ink, 'stroke-width': 2 }, c.stage);
  wheel(c.stage, ...O, R);
  const g1 = arrow(c.stage, C.blue, { width: 4 }), g2 = arrow(c.stage, C.red, { width: 4 }), g3 = arrow(c.stage, C.green, { width: 6 }), box = s('path', { fill: 'none', stroke: C.line, 'stroke-dasharray': '5 5', 'stroke-width': 1.6 }, c.stage), dot = s('circle', { r: 8, fill: C.ink }, c.stage);
  [['forward, with the bike', C.blue, 60], ['around the center', C.red, 92], ['both together', C.green, 124]].forEach(([t, col, y]) => { s('line', { x1: 456, y1: y - 5, x2: 484, y2: y - 5, stroke: col, 'stroke-width': 5 }, c.stage); txt(c.stage, 492, y, t, { size: 14, anchor: 'start' }); });
  txt(c.stage, O[0], O[1] + R + 24, 'road', { size: 13 });
  const draw = () => {
    const a = (deg * Math.PI) / 180, x = O[0] + R * Math.sin(a), y = O[1] - R * Math.cos(a), sp = [V * Math.cos(a), V * Math.sin(a)], sum = [V + sp[0], sp[1]], L = Math.hypot(...sum) / V;
    set(dot, { cx: x, cy: y });
    g1.update(x, y, x + (show === 'spin' ? 0 : V), y); g2.update(x, y, x + (show === 'move' ? 0 : sp[0]), y + (show === 'move' ? 0 : sp[1]));
    g3.update(x, y, x + (show === 'both' && L > 0.02 ? sum[0] : 0), y + (show === 'both' && L > 0.02 ? sum[1] : 0));
    set(box, { d: show === 'both' && L > 0.02 ? `M${x + V},${y} l${sp[0].toFixed(1)},${sp[1].toFixed(1)} L${(x + sp[0]).toFixed(1)},${(y + sp[1]).toFixed(1)}` : 'M0,0' });
    const sh = show === 'both' ? L : 1;
    c.readouts([['Forward part', small('1.00', 'v'), C.blue], ['Part from the spin', small('1.00', 'v'), C.red], ['Speed of the point', small(fmt(L, 2), 'v'), C.green]]);
    if (show === 'move') c.status('If it only slid', 'Every point would move at v, the same way.');
    else if (show === 'spin') c.status('If it only turned', 'Every point on the edge would move at v, along the circle.');
    else if (deg === 0 || deg === 360) c.status('At the top: 2v', 'Both arrows point forward, so they add.', 'ok');
    else if (deg === 180) c.status('At the road: zero', 'The two arrows cancel. That is why the friction there is static.', 'ok');
    else if (deg === 90 || deg === 270) c.status('At the side: √2 v', 'The two arrows make a right angle.', 'ok');
    else c.status(`This point moves at ${fmt(sh, 2)} v`, L > 1 ? 'That is faster than the bike.' : 'That is not faster than the bike.');
  };
  c.slider('Place on the wheel, from the top', { min: 0, max: 360, step: 10, value: deg, unit: '°' }, (x) => { deg = x; draw(); });
  c.choice('Show', [['move', 'Only forward'], ['spin', 'Only the spin'], ['both', 'Both together']], show, (x) => { show = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Spread out the mass --------------------------------------------------------------------------------------
export function massSpread(host, p) {
  const c = card(host, { title: 'Spread out the mass', label: 'Interactive diagram', viewBox: [0, 0, 640, 280], tryThis: p.try,
    guess: { q: 'Two weights sit on a light bar. You move both twice as far from the middle. How much harder is it to spin?', options: ['Twice as hard', 'Four times as hard', 'The same, the mass did not change'], right: 1, do: 'Set the distance to 0.4 m and read the rotational inertia. Then set it to 0.8 m.', after: 'The distance is squared: two times two is four. The mass is the same.' } });
  let m = p.m ?? 2, r = p.r ?? 0.4;
  const O = [320, 120], u = 260, TAU = 8;
  s('line', { x1: O[0] - u, y1: O[1], x2: O[0] + u, y2: O[1], stroke: C.line, 'stroke-width': 7, 'stroke-linecap': 'round' }, c.stage);
  for (let k = 2; k <= 10; k += 2) for (const q of [-1, 1]) { s('line', { x1: O[0] + (q * k * u) / 10, y1: 206, x2: O[0] + (q * k * u) / 10, y2: 213, stroke: C.line }, c.stage); txt(c.stage, O[0] + (q * k * u) / 10, 232, fmt(k / 10, 1), { size: 13 }); }
  s('line', { x1: O[0] - u, y1: 206, x2: O[0] + u, y2: 206, stroke: C.line }, c.stage); txt(c.stage, O[0], 232, '0', { size: 13 }); txt(c.stage, O[0], 260, 'distance from the axis (m)', { size: 13 });
  const ball = [-1, 1].map(() => s('circle', { fill: C.orangeFill, stroke: C.orange, 'stroke-width': 2 }, c.stage));
  s('circle', { cx: O[0], cy: O[1], r: 8, fill: 'none', stroke: C.red, 'stroke-width': 2.5 }, c.stage); s('circle', { cx: O[0], cy: O[1], r: 3, fill: C.red }, c.stage);
  txt(c.stage, O[0], 46, 'axis', { size: 13 }); s('line', { x1: O[0], y1: 54, x2: O[0], y2: 106, stroke: C.red, 'stroke-dasharray': '4 4' }, c.stage);
  const v = [-1, 1].map(() => arrow(c.stage, C.green, { width: 4 }));
  const draw = () => {
    const I = 2 * m * r * r, al = TAU / I;
    [-1, 1].forEach((q, i) => { const x = O[0] + q * r * u; set(ball[i], { cx: x, cy: O[1], r: 12 + 4 * m }); v[i].update(x, O[1], x, O[1] - q * Math.min(96, 12 + 14 * Math.log2(1 + al))); });
    c.readouts([['Rotational inertia 2mr²', small(fmt(I, 2), 'kg·m²'), C.orange], ['Twist (torque)', small(TAU, 'N·m')], ['α it gets', small(fmt(al, 1), 'rad/s²'), C.green]]);
    c.status('The twist is always the same.', I > 1.5 ? 'This one is hard to spin up, because a lot of mass is far out.' : 'This one spins up easily.');
  };
  c.slider('Distance of each weight', { min: 0.2, max: 1, step: 0.1, value: r, unit: 'm' }, (x) => { r = x; draw(); });
  c.slider('Mass of each weight', { min: 1, max: 4, step: 1, value: m, unit: 'kg' }, (x) => { m = x; draw(); });
  draw();
  return c.destroy;
}

// ---- The two-step machine -------------------------------------------------------------------------------------
export function twoStep(host, p) {
  const c = card(host, { title: 'The two-step machine', label: 'Interactive diagram', viewBox: [0, 0, 640, 340], tryThis: p.try,
    guess: { q: 'Two blocks hang over a pulley. You make the pulley heavier. What happens?', options: ['Nothing, only the blocks count', 'The blocks speed up more slowly', 'The blocks speed up faster'], right: 1, do: 'Drag the mass of the pulley from 0 to 8 kg and watch a.', after: 'Gravity now has to spin up the pulley too. So there is less left to speed up the blocks.' } });
  const g = 10, cx = 190, cy = 78, R = 48, N = (x) => 6 + x * 1.05;
  let a1 = p.a ?? 2, b1 = p.b ?? 4, M = p.M ?? 4;
  s('line', { x1: cx - 46, y1: 12, x2: cx + 46, y2: 12, stroke: C.gray, 'stroke-width': 3 }, c.stage); s('line', { x1: cx, y1: 12, x2: cx, y2: cy, stroke: C.gray, 'stroke-width': 4 }, c.stage);
  const str = [-1, 1].map((q) => s('line', { x1: cx + q * R, y1: cy, x2: cx + q * R, stroke: C.ink, 'stroke-width': 2 }, c.stage));
  const disk = s('circle', { cx, cy, r: R, stroke: C.gray, 'stroke-width': 2.5 }, c.stage); s('circle', { cx, cy, r: 5, fill: C.ink }, c.stage);
  const nm = txt(c.stage, cx, cy + 32, '', { size: 13 });
  const blk = [-1, 1].map(() => ({ r: s('rect', { rx: 5, fill: C.blueFill, 'fill-opacity': 0.3, stroke: C.blue, 'stroke-width': 2 }, c.stage), t: txt(c.stage, 0, 0, '', { size: 14, weight: 650, fill: C.ink }) }));
  const T = [0, 1].map(() => arrow(c.stage, C.green, { width: 4 })), W = [0, 1].map(() => arrow(c.stage, C.purple, { width: 4 })), acc = arrow(c.stage, C.orange, { width: 5 });
  const tn = [0, 1].map((i) => txt(c.stage, 0, 0, '', { size: 14, fill: C.green, anchor: i ? 'start' : 'end' })), wn = [0, 1].map((i) => txt(c.stage, 0, 0, '', { size: 14, fill: C.purple, anchor: i ? 'start' : 'end' })), an = txt(c.stage, 0, 0, '', { size: 14, fill: C.orange, anchor: 'start' });
  // The two torques on the pulley, as bars.
  txt(c.stage, 500, 34, 'pull of the string on the pulley', { size: 13 });
  const bars = [['left', 440], ['right', 560]].map(([t, x]) => { txt(c.stage, x, 250, t, { size: 13 }); return { x, r: s('rect', { x: x - 26, width: 52, fill: C.green, 'fill-opacity': 0.35, stroke: C.green, 'stroke-width': 2 }, c.stage), t: txt(c.stage, x, 0, '', { size: 14, weight: 650, fill: C.green }) }; });
  s('line', { x1: 396, y1: 230, x2: 604, y2: 230, stroke: C.line, 'stroke-width': 2 }, c.stage);
  const note = txt(c.stage, 500, 284, '', { size: 13 });
  const draw = () => {
    const a = ((b1 - a1) * g) / (a1 + b1 + M / 2), t1 = a1 * (g + a), t2 = b1 * (g - a), m = [a1, b1], t = [t1, t2], top = [190, 190];
    set(disk, { fill: C.gray, 'fill-opacity': 0.08 + M * 0.055 }); nm.textContent = `${fmt(M, 1)} kg`;
    [-1, 1].forEach((q, i) => {
      const h = 26 + m[i] * 4, w = 44, x = cx + q * R, y = top[i];
      set(str[i], { y2: y }); set(blk[i].r, { x: x - w / 2, y, width: w, height: h }); set(blk[i].t, { x, y: y + h / 2 + 5 }); blk[i].t.textContent = `${fmt(m[i], 1)} kg`;
      T[i].update(x, y, x, y - N(t[i])); set(tn[i], { x: x + q * 10, y: y - 14 }); tn[i].textContent = `${fmt(t[i], 1)} N`;
      W[i].update(x, y + h, x, y + h + N(m[i] * g)); set(wn[i], { x: x + q * 10, y: y + h + 22 }); wn[i].textContent = `${fmt(m[i] * g, 0)} N`;
      const H = (t[i] / 60) * 176; set(bars[i].r, { y: 230 - H, height: H }); set(bars[i].t, { y: 222 - H }); bars[i].t.textContent = `${fmt(t[i], 1)} N`;
    });
    const d = Math.sign(a), x = cx + 108, y = 214; acc.update(x, y - d * 22, x, Math.abs(a) < 0.01 ? y - d * 22 : y + d * 22); set(an, { x: x + 12, y: y + 5 }); an.textContent = `a = ${fmt(Math.abs(a), 2)} m/s²`;
    note.textContent = Math.abs(a) < 0.01 ? 'equal pulls, so no change of spin' : M ? 'the extra pull spins up the pulley' : 'no mass to spin up, so equal pulls';
    c.readouts([['Acceleration a', small(fmt(Math.abs(a), 2), 'm/s²'), C.orange], ['Left tension', small(fmt(t1, 1), 'N'), C.green], ['Right tension', small(fmt(t2, 1), 'N'), C.green]]);
    if (Math.abs(a) < 0.01) c.status('Balanced', 'The blocks have the same mass. Nothing speeds up, and both tensions equal the weight.');
    else c.status(M ? 'The two tensions differ.' : 'The two tensions are equal.', M ? `The ${a > 0 ? 'right' : 'left'} side pulls harder, and that twist speeds up the pulley.` : 'This only happens when the pulley has no mass.');
  };
  c.slider('Left block', { min: 1, max: 5, step: 0.5, value: a1, unit: 'kg' }, (x) => { a1 = x; draw(); });
  c.slider('Right block', { min: 1, max: 5, step: 0.5, value: b1, unit: 'kg' }, (x) => { b1 = x; draw(); });
  c.slider('Pulley (solid disk)', { min: 0, max: 8, step: 0.5, value: M, unit: 'kg' }, (x) => { M = x; draw(); });
  draw();
  return c.destroy;
}
