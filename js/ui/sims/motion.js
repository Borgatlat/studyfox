// Motion: motion graphs, projectile, circular motion.
import { card, s, set, arrow, fmt, C } from './kit.js';

const G = 9.8;

// A cart on a track with x–t and v–t graphs drawn as it moves.
export function motionGraphs(host, p = {}) {
  const k = card(host, { title: 'Motion graphs', viewBox: [0, 0, 640, 330], tryThis: p.try });
  const st = k.stage;
  const T = 5;
  s('line', { x1: 30, y1: 70, x2: 610, y2: 70, stroke: C.line, 'stroke-width': 2 }, st);
  for (let m = 0; m <= 20; m += 5) {
    const x = 40 + (m / 20) * 560;
    s('line', { x1: x, y1: 70, x2: x, y2: 78, stroke: C.line }, st);
    s('text', { x, y: 94, 'text-anchor': 'middle', 'font-size': 12, fill: C.muted }, st).textContent = `${m} m`;
  }
  const cart = s('g', {}, st);
  s('rect', { x: -18, y: 42, width: 36, height: 22, rx: 5, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, cart);
  s('circle', { cx: -10, cy: 66, r: 4, fill: C.ink }, cart); s('circle', { cx: 10, cy: 66, r: 4, fill: C.ink }, cart);
  const vArrow = arrow(st, C.green, { label: 'v' });
  const graph = (x0, title, yMin, yMax, unit) => {
    const g = s('g', {}, st), W = 270, H = 170, y0 = 125;
    s('rect', { x: x0, y: y0, width: W, height: H, fill: '#fff', stroke: '#e2e5e3' }, g);
    s('text', { x: x0, y: y0 - 8, 'font-size': 13, 'font-weight': 650, fill: C.ink }, g).textContent = title;
    const zy = y0 + H * (yMax / (yMax - yMin));
    if (yMin < 0) s('line', { x1: x0, y1: zy, x2: x0 + W, y2: zy, stroke: '#cbd5e1' }, g);
    s('text', { x: x0 + W, y: y0 + H + 16, 'text-anchor': 'end', 'font-size': 12, fill: C.muted }, g).textContent = 't (s)';
    s('text', { x: x0 + 4, y: y0 + 14, 'font-size': 12, fill: C.muted }, g).textContent = unit;
    const path = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 2.5 }, g);
    const map = (t, v) => [x0 + (t / T) * W, y0 + H - ((v - yMin) / (yMax - yMin)) * H];
    return { path, map };
  };
  const gx = graph(40, 'Position vs. time', 0, 20, 'x (m)'), gv = graph(330, 'Velocity vs. time', -8, 8, 'v (m/s)');
  let t = 0;
  const x0s = k.slider('Starting position', { min: 0, max: 10, step: 1, value: p.x0 ?? 2, unit: 'm' }, reset);
  const v0s = k.slider('Starting velocity', { min: -5, max: 5, step: 0.5, value: p.v0 ?? 1, unit: 'm/s' }, reset);
  const as = k.slider('Acceleration', { min: -3, max: 3, step: 0.5, value: p.a ?? 1, unit: 'm/s²' }, reset);
  const pos = (tt) => x0s.value + v0s.value * tt + 0.5 * as.value * tt * tt;
  const vel = (tt) => v0s.value + as.value * tt;
  function draw() {
    let dx = '', dv = '';
    for (let i = 0; i <= 100; i++) {
      const tt = (i / 100) * t;
      const [a, b] = gx.map(tt, Math.max(0, Math.min(20, pos(tt)))), [c, d] = gv.map(tt, Math.max(-8, Math.min(8, vel(tt))));
      dx += `${i ? 'L' : 'M'}${a},${b}`; dv += `${i ? 'L' : 'M'}${c},${d}`;
    }
    set(gx.path, { d: dx }); set(gv.path, { d: dv });
    const x = Math.max(0, Math.min(20, pos(t))), px = 40 + (x / 20) * 560;
    set(cart, { transform: `translate(${px},0)` });
    vArrow.update(px, 30, px + vel(t) * 10, 30, 'v');
    k.readouts([['Time', `${fmt(t, 1)} s`], ['Position', `${fmt(pos(t), 1)} m`, C.blue], ['Velocity', `${fmt(vel(t), 1)} m/s`, C.green]]);
    const v = vel(t), a = as.value;
    k.status(a === 0 ? 'Constant velocity.' : v * a > 0 ? 'Speeding up.' : v * a < 0 ? 'Slowing down.' : 'Momentarily at rest.',
      a === 0 ? 'The x–t graph is a straight line; its slope is the velocity.' : 'The x–t graph curves. The slope of the v–t graph is the acceleration.');
  }
  const loop = k.loop((dt) => { t = Math.min(T, t + dt); draw(); if (t >= T) { btn.textContent = 'Replay'; return false; } });
  function reset() { loop.pause(); t = 0; btn.textContent = 'Play'; draw(); }
  const btn = k.button('Play', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Play'; } else { if (t >= T) t = 0; loop.play(); btn.textContent = 'Pause'; } });
  draw();
  return () => k.destroy();
}

// Launch a ball: angle, speed and launch height. Path, components, range, height, time.
export function projectile(host, p = {}) {
  const k = card(host, { title: 'Projectile launcher', viewBox: [0, 0, 640, 320], tryThis: p.try });
  const st = k.stage, X0 = 50, Y0 = 280;
  let S = 6.5; // px per meter; zooms to fit the path
  s('rect', { x: 0, y: Y0, width: 640, height: 40, fill: C.ground }, st);
  const ticks = s('g', {}, st);
  const tower = s('rect', { x: X0 - 14, width: 14, fill: '#cbd5e1' }, st);
  const path = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, st);
  const peak = s('circle', { r: 4, fill: C.orange }, st);
  const ball = s('circle', { r: 8, fill: C.orange, stroke: '#a85a00', 'stroke-width': 2 }, st);
  const vx = arrow(st, C.green, { label: 'vx' }), vy = arrow(st, C.purple, { label: 'vy' });
  const sp = k.slider('Launch speed', { min: 5, max: 30, step: 1, value: p.v ?? 20, unit: 'm/s' }, reset);
  const an = k.slider('Launch angle', { min: 0, max: 90, step: 1, value: p.angle ?? 45, unit: '°' }, reset);
  const hs = k.slider('Launch height', { min: 0, max: 20, step: 1, value: p.h ?? 0, unit: 'm' }, reset);
  let t = 0;
  const calc = () => {
    const v = sp.value, th = (an.value * Math.PI) / 180, h = hs.value;
    const ux = v * Math.cos(th), uy = v * Math.sin(th);
    const tf = (uy + Math.sqrt(uy * uy + 2 * G * h)) / G;
    return { ux, uy, h, tf, R: ux * tf, H: h + (uy * uy) / (2 * G), tp: uy / G };
  };
  const at = (c, tt) => [X0 + c.ux * tt * S, Y0 - (c.h + c.uy * tt - 0.5 * G * tt * tt) * S];
  function draw() {
    const c = calc();
    const S0 = S;
    S = Math.min(540 / Math.max(c.R, 10), 230 / Math.max(c.H, 5));
    if (S !== S0 || !ticks.childNodes.length) {
      ticks.innerHTML = '';
      const step = [2, 5, 10, 20, 50].find((x) => x * S >= 55) || 50;
      for (let m = step; m * S < 590; m += step) s('text', { x: X0 + m * S, y: Y0 + 18, 'text-anchor': 'middle', 'font-size': 11, fill: C.muted }, ticks).textContent = `${m} m`;
    }
    set(tower, { y: Y0 - c.h * S, height: c.h * S });
    let d = '';
    for (let i = 0; i <= 80; i++) { const [x, y] = at(c, (i / 80) * c.tf); d += `${i ? 'L' : 'M'}${x},${y}`; }
    set(path, { d });
    const [px, py] = at(c, c.tp); set(peak, { cx: px, cy: py });
    const [bx, by] = at(c, t); set(ball, { cx: bx, cy: by });
    const vyt = c.uy - G * t;
    vx.update(bx, by, bx + c.ux * 2.2, by, 'vx'); vy.update(bx, by, bx, by - vyt * 2.2, 'vy');
    k.readouts([['Time in the air', `${fmt(c.tf, 2)} s`], ['Range', `${fmt(c.R, 1)} m`, C.blue], ['Max height', `${fmt(c.H, 1)} m`, C.orange]]);
    k.status('vx never changes.', `Only vy changes: gravity takes 9.8 m/s off it every second.${c.h === 0 && an.value % 90 !== 0 && an.value !== 45 ? ` From the ground, ${90 - an.value}° gives the same range.` : ''}`);
  }
  const loop = k.loop((dt) => { const c = calc(); t = Math.min(c.tf, t + dt); draw(); if (t >= c.tf) { btn.textContent = 'Launch again'; return false; } });
  function reset() { loop.pause(); t = 0; btn.textContent = 'Launch'; draw(); }
  const btn = k.button('Launch', () => { if (loop.playing) return; t = 0; loop.play(); btn.textContent = 'Flying…'; });
  draw();
  return () => k.destroy();
}

// A ball on a string (or a car on a curve): velocity is tangent, net force points to the center.
export function circular(host, p = {}) {
  const k = card(host, { title: 'Circular motion', viewBox: [0, 0, 640, 320], tryThis: p.try });
  const st = k.stage, cx = 220, cy = 160;
  const ring = s('circle', { cx, cy, fill: 'none', stroke: C.line, 'stroke-dasharray': '4 6', 'stroke-width': 2 }, st);
  const str = s('line', { x1: cx, y1: cy, stroke: C.gray, 'stroke-width': 2 }, st);
  s('circle', { cx, cy, r: 4, fill: C.ink }, st);
  const ball = s('circle', { r: 11, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, st);
  const va = arrow(st, C.green, { label: 'v' }), fa = arrow(st, C.red, { label: 'Fnet' });
  const rs = k.slider('Radius', { min: 1, max: 5, step: 0.5, value: p.r ?? 3, unit: 'm' }, draw);
  const vs = k.slider('Speed', { min: 1, max: 10, step: 0.5, value: p.v ?? 4, unit: 'm/s' }, draw);
  const ms = k.slider('Mass', { min: 0.5, max: 5, step: 0.5, value: p.m ?? 1, unit: 'kg' }, draw);
  let th = 0;
  // Bars on the right: how F changes when you double v or r.
  const bars = s('g', {}, st);
  function draw() {
    const r = rs.value, v = vs.value, m = ms.value, R = 24 * r;
    set(ring, { r: R });
    const bx = cx + R * Math.cos(th), by = cy - R * Math.sin(th);
    set(ball, { cx: bx, cy: by }); set(str, { x2: bx, y2: by });
    const tx = -Math.sin(th), ty = -Math.cos(th);
    va.update(bx, by, bx + tx * (18 + v * 6), by + ty * (18 + v * 6), 'v');
    const F = (m * v * v) / r, Fl = Math.min(110, 10 + F * 2.2);
    fa.update(bx, by, bx + (cx - bx) / R * Fl, by + (cy - by) / R * Fl, 'Fnet');
    bars.innerHTML = '';
    const a = (v * v) / r;
    [['a = v²/r', a, 50, C.purple], ['F = mv²/r', F, 250, C.red]].forEach(([lab, val, max, col], i) => {
      const x = 470 + i * 80, h = Math.min(220, (val / max) * 220);
      s('rect', { x, y: 270 - h, width: 40, height: h, rx: 4, fill: col, opacity: 0.85 }, bars);
      s('text', { x: x + 20, y: 290, 'text-anchor': 'middle', 'font-size': 12, fill: C.ink }, bars).textContent = lab;
    });
    k.readouts([['Centripetal acceleration', `${fmt(a, 2)} m/s²`, C.purple], ['Net force needed', `${fmt(F, 1)} N`, C.red], ['Time per lap', `${fmt((2 * Math.PI * r) / v, 2)} s`]]);
    k.status('The force points to the center, not along the path.', 'Double the speed and the force needed goes up 4 times.');
  }
  const loop = k.loop((dt) => { th += (vs.value / rs.value) * dt; draw(); });
  const btn = k.button('Pause', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Play'; } else { loop.play(); btn.textContent = 'Pause'; } });
  draw(); loop.play();
  return () => k.destroy();
}
