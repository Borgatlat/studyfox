// Interactive diagrams for Mechanics Unit 4 (momentum): the area under a push, a ball that bounces off a wall, and two pucks that
// meet and stick, seen from above. Same rules as explore.js: sliders only, nothing plays by itself, each one asks for a guess first.
import { C, s, set, arrow, fmt, card } from './kit.js';
import { txt, axes } from './explore.js';

const small = (v, u) => `${v} <small>${u}</small>`;

// ---- Impulse is an area ---------------------------------------------------------------------------------------
export function impulseArea(host, p) {
  const c = card(host, { title: 'Impulse is an area', label: 'Interactive diagram', viewBox: [0, 0, 640, 300], tryThis: p.try,
    guess: { q: 'Make the push half as strong, but let it last twice as long. What happens to the momentum the ball gains?', options: ['It gets smaller', 'It stays the same', 'It gets bigger'], right: 1, do: 'Set the push to 80 N and the time to 0.04 s. Then try 40 N and 0.08 s.', after: 'Half as tall and twice as wide gives the same area. So the ball gains the same momentum.' } });
  const M = 0.5;
  let F = p.F ?? 60, T = p.T ?? 0.06, shape = p.shape === 'box' ? 'box' : 'peak';
  const g = axes(c.stage, { x: 50, y: 34, w: 330, h: 222, t: [0, 0.11], v: [0, 110], yl: 'push F (N)', xl: 't' });
  for (const t of [0.02, 0.04, 0.06, 0.08, 0.1]) { s('line', { x1: g.X(t), y1: g.Y(0), x2: g.X(t), y2: g.Y(0) + 5, stroke: C.line }, c.stage); txt(c.stage, g.X(t), g.Y(0) + 20, t, { size: 13 }); }
  for (const f of [50, 100]) { s('line', { x1: g.X(0), y1: g.Y(f), x2: g.X(0.11), y2: g.Y(f), stroke: C.line, 'stroke-dasharray': '3 5', opacity: 0.6 }, c.stage); txt(c.stage, 44, g.Y(f) + 5, f, { size: 13, anchor: 'end' }); }
  txt(c.stage, 215, 294, 'time t (s)', { size: 13 });
  const area = s('path', { fill: C.blue, 'fill-opacity': 0.22, stroke: C.blue, 'stroke-width': 3, 'stroke-linejoin': 'round' }, c.stage), name = txt(c.stage, 0, 0, '', { size: 14, weight: 650, fill: C.blue });
  // The ball after the push, with its momentum arrow.
  txt(c.stage, 520, 40, 'the ball after the push', { size: 13 });
  s('line', { x1: 420, y1: 176, x2: 628, y2: 176, stroke: C.line, 'stroke-width': 1.5 }, c.stage);
  s('circle', { cx: 440, cy: 160, r: 15, fill: C.orangeFill, stroke: C.orange, 'stroke-width': 2 }, c.stage);
  const pa = arrow(c.stage, C.green, { width: 5 }), word = txt(c.stage, 440, 118, 'momentum', { size: 13, anchor: 'start', fill: C.green });
  const draw = () => {
    const J = (shape === 'box' ? 1 : 0.5) * F * T, v = J / M, pts = shape === 'box' ? [[0, 0], [0, F], [T, F], [T, 0]] : [[0, 0], [T / 2, F], [T, 0]];
    set(area, { d: `${pts.map(([a, b], i) => `${i ? 'L' : 'M'}${g.X(a).toFixed(1)},${g.Y(b).toFixed(1)}`).join(' ')} Z` });
    set(name, { x: g.X(T / 2), y: g.Y(F) - 10 }); name.textContent = `area = ${fmt(J, 2)} N·s`;
    pa.update(440, 134, 440 + Math.max(6, J * 17), 134);
    set(word, { x: 440, y: 120 });
    c.readouts([['Impulse = area', small(fmt(J, 2), 'N·s'), C.blue], ['Momentum gained', small(fmt(J, 2), 'kg·m/s'), C.green], ['Speed of the 0.5 kg ball', small(fmt(v, 1), 'm/s')]]);
    c.status(shape === 'box' ? 'Box: force times time.' : 'Triangle: half of force times time.', 'The area is the momentum the ball gains.');
  };
  c.slider('Strongest push', { min: 10, max: 100, step: 5, value: F, unit: 'N' }, (x) => { F = x; draw(); });
  c.slider('How long it lasts', { min: 0.01, max: 0.1, step: 0.005, value: T, unit: 's' }, (x) => { T = x; draw(); });
  c.choice('Kind of push', [['peak', 'Rises and falls'], ['box', 'Steady']], shape, (x) => { shape = x; draw(); });
  draw();
  return c.destroy;
}

// ---- A ball bounces off a wall --------------------------------------------------------------------------------
export function wallBounce(host, p) {
  const c = card(host, { title: 'Stop it, or send it back?', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try,
    guess: { q: 'A ball hits a wall. When does the wall have to give the bigger impulse?', options: ['When the ball sticks to the wall', 'When the ball bounces back', 'It is the same'], right: 1, do: 'Set the speed after to 0. Then make it bigger and watch the blue arrow.', after: 'The wall has to stop the ball in both cases. To send it back, the wall has to push even more.' } });
  const M = 0.2;
  let u = p.u ?? 8, w = p.w ?? 5;
  s('rect', { x: 36, y: 14, width: 16, height: 120, fill: C.ground, stroke: C.gray }, c.stage);
  txt(c.stage, 44, 152, 'wall', { size: 13 });
  const ball = (o) => s('circle', { r: 13, fill: C.orangeFill, stroke: C.orange, 'stroke-width': 2, ...o }, c.stage);
  const b1 = ball({ cy: 42 }), b2 = ball({ cx: 67, cy: 108, 'stroke-dasharray': '4 3' }), a1 = arrow(c.stage, C.green, { width: 4 }), a2 = arrow(c.stage, C.red, { width: 4 });
  const n1 = txt(c.stage, 0, 46, '', { size: 14, anchor: 'start' }), n2 = txt(c.stage, 0, 113, '', { size: 14, anchor: 'start' });
  // The same velocities on a number line, with the change from tip to tip.
  const X = (v) => 330 + v * 27, y = 290;
  s('line', { x1: 40, y1: y, x2: 620, y2: y, stroke: C.line, 'stroke-width': 1.5 }, c.stage);
  for (const v of [-10, -5, 0, 5, 10]) { s('line', { x1: X(v), y1: y - 4, x2: X(v), y2: y + 4, stroke: C.line }, c.stage); txt(c.stage, X(v), y + 21, fmt(v, 0), { size: 13 }); }
  txt(c.stage, 40, 178, 'velocity (right is plus)', { size: 13, anchor: 'start' });
  const d1 = s('line', { stroke: C.line, 'stroke-dasharray': '4 4' }, c.stage), d2 = s('line', { stroke: C.line, 'stroke-dasharray': '4 4' }, c.stage);
  const l1 = arrow(c.stage, C.green, { width: 5 }), l2 = arrow(c.stage, C.red, { width: 5 }), l3 = arrow(c.stage, C.blue, { width: 6 });
  const t1 = txt(c.stage, 0, 252, 'before', { size: 13, fill: C.green }), t2 = txt(c.stage, 0, 252, 'after', { size: 13, fill: C.red }), t3 = txt(c.stage, 0, 198, '', { size: 14, fill: C.blue, weight: 650 });
  const draw = () => {
    const d = u + w, J = M * d;
    set(b1, { cx: 92 + u * 22 }); a1.update(74 + u * 22, 42, 70, 42); set(n1, { x: 114 + u * 22 }); n1.textContent = `before: ${fmt(u, 1)} m/s`;
    a2.update(84, 108, 84 + w * 22, 108); set(n2, { x: 96 + w * 22 }); n2.textContent = w < 0.05 ? 'after: it stays there' : `after: ${fmt(w, 1)} m/s`;
    l1.update(X(0), 266, X(-u), 266); l2.update(X(0), 266, X(w), 266); l3.update(X(-u), 212, X(w), 212);
    set(d1, { x1: X(-u), y1: 212, x2: X(-u), y2: 266 }); set(d2, { x1: X(w), y1: 212, x2: X(w), y2: 266 });
    set(t1, { x: X(-u / 2) }); set(t2, { x: X(Math.max(w, 1) / 2) }); t2.style.display = w < 0.8 ? 'none' : '';
    set(t3, { x: (X(-u) + X(w)) / 2 }); t3.textContent = `change: ${fmt(w, 1)} − (−${fmt(u, 1)}) = ${fmt(d, 1)} m/s`;
    c.readouts([['Change in velocity', small(fmt(d, 1), 'm/s'), C.blue], ['Impulse on the 0.2 kg ball', small(fmt(J, 2), 'N·s'), C.blue], ['Just to stop it', small(fmt(M * u, 2), 'N·s'), C.green]]);
    if (w < 0.05) c.status('It sticks.', 'The wall only has to stop the ball.', '');
    else if (Math.abs(u - w) < 0.05) c.status('A perfect bounce.', 'The change is exactly twice the speed.', 'ok');
    else c.status('The direction flips, so the speeds add.', `${fmt(u, 1)} to stop it, and ${fmt(w, 1)} to send it back.`, w > u ? 'warn' : '');
  };
  c.slider('Speed before', { min: 2, max: 10, step: 0.5, value: u, unit: 'm/s' }, (x) => { u = x; draw(); });
  c.slider('Speed after the bounce', { min: 0, max: 10, step: 0.5, value: w, unit: 'm/s' }, (x) => { w = x; draw(); });
  draw();
  return c.destroy;
}

// ---- Two pucks meet and stick, seen from above ----------------------------------------------------------------
export function puckCollision(host, p) {
  const c = card(host, { title: 'Two pucks meet and stick', label: 'Interactive diagram', viewBox: [0, 0, 640, 320], tryThis: p.try, compact: true,
    guess: { q: 'Puck A moves east and puck B moves north. They stick together. Which way do they go?', options: ['Always halfway between', 'Closer to the way of the faster one', 'Closer to the way of the one with more momentum'], right: 2, do: 'Make B heavy but slow. Then make it light but fast.', after: 'Only mass times speed counts. The pair moves along the total momentum arrow.' } });
  let a = p.a ?? 2, u = p.u ?? 4, b = p.b ?? 3, w = p.w ?? 2, th = p.th ?? 90;
  const cx = 188, cy = 160, D = 118;
  txt(c.stage, 14, 22, 'seen from above', { size: 13, anchor: 'start' }); txt(c.stage, 400, 22, 'momentum, tip to tail', { size: 13, anchor: 'start' });
  s('line', { x1: 366, y1: 14, x2: 366, y2: 306, stroke: C.line, opacity: 0.5 }, c.stage);
  const path = (o) => s('line', { stroke: C.line, 'stroke-width': 1.5, 'stroke-dasharray': '5 5', ...o }, c.stage);
  path({ x1: cx - D, y1: cy, x2: cx, y2: cy }); const pb = path({ x2: cx, y2: cy });
  const puck = (col, fill) => s('circle', { fill, stroke: col, 'stroke-width': 2 }, c.stage), A = puck(C.green, '#dcefe2'), B = puck(C.red, '#f8dede'), AB = puck(C.blue, '#dbe5fb');
  const nA = txt(c.stage, 0, 0, 'A', { size: 14, weight: 650, fill: C.green }), nB = txt(c.stage, 0, 0, 'B', { size: 14, weight: 650, fill: C.red });
  const va = arrow(c.stage, C.green, { width: 4 }), vb = arrow(c.stage, C.red, { width: 4 }), vv = arrow(c.stage, C.blue, { width: 5 });
  const ma = arrow(c.stage, C.green, { width: 4 }), mb = arrow(c.stage, C.red, { width: 4 }), mt = arrow(c.stage, C.blue, { width: 5 });
  const draw = () => {
    const r = (th * Math.PI) / 180, dx = Math.cos(r), dy = Math.sin(r), pa = a * u, pbb = b * w, px = pa + pbb * dx, py = pbb * dy, tot = Math.hypot(px, py), V = tot / (a + b), dir = tot < 0.05 ? null : (Math.atan2(py, px) * 180) / Math.PI;
    const ra = 9 + 2.6 * a, rb = 9 + 2.6 * b, rr = Math.hypot(ra, rb);
    set(A, { cx: cx - D, cy, r: ra }); set(nA, { x: cx - D, y: cy + 5 });
    set(B, { cx: cx - D * dx, cy: cy + D * dy, r: rb }); set(nB, { x: cx - D * dx, y: cy + D * dy + 5 }); set(pb, { x1: cx - D * dx, y1: cy + D * dy });
    va.update(cx - D + ra + 3, cy, cx - D + ra + 3 + u * 9, cy);
    const e = D - rb - 3; vb.update(cx - e * dx, cy + e * dy, cx - (e - w * 9) * dx, cy + (e - w * 9) * dy);
    set(AB, { cx, cy, r: rr, 'fill-opacity': 0.85 });
    const ux = dir === null ? 0 : px / tot, uy = dir === null ? 0 : py / tot, L = dir === null ? 0 : 14 + V * 14;
    vv.update(cx + ux * (rr + 2), cy - uy * (rr + 2), cx + ux * (rr + 2 + L), cy - uy * (rr + 2 + L));
    // Tip to tail, scaled to fit the right half.
    const xs = [0, pa, px], ys = [0, 0, py], w0 = Math.max(...xs) - Math.min(...xs), h0 = Math.max(...ys), k = Math.min(200 / (w0 || 1), 200 / (h0 || 1), 13), ox = 503 - (k * (Math.max(...xs) + Math.min(...xs))) / 2, oy = 170 + (k * h0) / 2;
    ma.update(ox, oy, ox + k * pa, oy); mb.update(ox + k * pa, oy, ox + k * px, oy - k * py); mt.update(ox, oy, ox + k * px, oy - k * py);
    c.readouts([['Momentum of A', small(fmt(pa, 1), 'kg·m/s'), C.green], ['Momentum of B', small(fmt(pbb, 1), 'kg·m/s'), C.red], ['Total', small(fmt(tot, 1), 'kg·m/s'), C.blue], ['Speed together', small(fmt(V, 1), 'm/s'), C.blue]]);
    if (dir === null) c.status('They stop.', 'The two momentum arrows cancel completely.', 'warn');
    else c.status(`They move ${fmt(dir, 0)}° from east.`, Math.abs(pa - pbb) < 0.05 && th < 180 ? 'Equal momentum: the path is exactly halfway between.' : pa > pbb ? 'A has more momentum, so the path is closer to the way A was going.' : 'B has more momentum, so the path is closer to the way B was going.', '');
  };
  c.slider('Mass of A', { min: 1, max: 5, step: 0.5, value: a, unit: 'kg' }, (x) => { a = x; draw(); });
  c.slider('Speed of A', { min: 0.5, max: 6, step: 0.5, value: u, unit: 'm/s' }, (x) => { u = x; draw(); });
  c.slider('Mass of B', { min: 1, max: 5, step: 0.5, value: b, unit: 'kg' }, (x) => { b = x; draw(); });
  c.slider('Speed of B', { min: 0.5, max: 6, step: 0.5, value: w, unit: 'm/s' }, (x) => { w = x; draw(); });
  c.slider('Angle between the paths', { min: 30, max: 180, step: 5, value: th, unit: '°' }, (x) => { th = x; draw(); });
  draw();
  return c.destroy;
}
