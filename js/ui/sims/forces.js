// Forces and rotation: block on a ramp with friction, box vs. roller race, tip-over, seesaw torque.
import { card, s, set, arrow, fmt, C } from './kit.js';

const G = 9.8, rad = (d) => (d * Math.PI) / 180;

// Block on a ramp: free-body diagram, static vs. kinetic friction, does it slide?
export function inclineForces(host, p = {}) {
  const k = card(host, { title: 'Block on a ramp', viewBox: [0, 0, 640, 330], tryThis: p.try });
  const st = k.stage, BX = 90, BY = 300;
  let L = 460;
  const ramp = s('path', { fill: C.fill, stroke: C.line, 'stroke-width': 2 }, st);
  const angTxt = s('text', { 'font-size': 14, fill: C.muted }, st);
  const block = s('rect', { width: 64, height: 44, rx: 5, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, st);
  const fg = arrow(st, C.ink, { label: 'mg' }), fn = arrow(st, C.purple, { label: 'N' }), ff = arrow(st, C.orange, { label: 'f' });
  const th = k.slider('Ramp angle', { min: 0, max: 60, step: 1, value: p.angle ?? 25, unit: '°' }, reset);
  const mus = k.slider('Static friction μₛ', { min: 0, max: 1, step: 0.05, value: p.mus ?? 0.5 }, reset);
  const muk = k.slider('Kinetic friction μₖ', { min: 0, max: 1, step: 0.05, value: p.muk ?? 0.3 }, reset);
  const ms = k.slider('Mass', { min: 1, max: 10, step: 1, value: p.m ?? 2, unit: 'kg' }, reset);
  let d = 0, v = 0; // distance down the ramp (0..1 of length), speed
  const phys = () => {
    const t = rad(th.value), m = ms.value, mk = Math.min(muk.value, mus.value);
    const down = m * G * Math.sin(t), N = m * G * Math.cos(t), maxS = mus.value * N;
    const slides = down > maxS + 1e-9;
    const f = slides ? mk * N : down;
    return { t, m, down, N, f, slides, a: slides ? (down - f) / m : 0 };
  };
  function draw() {
    const P = phys(), t = P.t;
    L = Math.min(460, 250 / Math.max(Math.sin(t), 0.01)); // keep the top of the ramp on screen
    const tx = BX + L * Math.cos(t), ty = BY - L * Math.sin(t);
    set(ramp, { d: `M${BX},${BY} L${BX + L * Math.cos(t)},${BY} L${tx},${ty} Z` });
    set(angTxt, { x: BX + L * Math.cos(t) - 60, y: BY - 8 }); angTxt.textContent = `${th.value}°`;
    // block center: up the slope from the bottom-left corner, minus how far it has slid
    const along = L * (0.72 - 0.6 * d), cx = BX + along * Math.cos(t), cy = BY - along * Math.sin(t);
    const nx = -Math.sin(t), ny = -Math.cos(t); // outward normal (screen)
    const bx = cx + nx * 22, by = cy + ny * 22;
    set(block, { x: bx - 32, y: by - 22, transform: `rotate(${-th.value} ${bx} ${by})` });
    const sc = 80 / (P.m * G); // mg is always 80 px; the others are to the same scale
    fg.update(bx, by, bx, by + P.m * G * sc, 'mg');
    fn.update(bx, by, bx + nx * P.N * sc, by + ny * P.N * sc, 'N');
    const ux = Math.cos(t), uy = -Math.sin(t); // up the slope
    ff.update(bx, by, bx + ux * P.f * sc, by + uy * P.f * sc, P.slides ? 'fₖ' : 'fₛ');
    k.readouts([['Pull down the ramp, mg sin θ', `${fmt(P.down, 1)} N`], ['Normal force, mg cos θ', `${fmt(P.N, 1)} N`, C.purple],
      ['Friction', `${fmt(P.f, 1)} N`, C.orange], ['Acceleration', `${fmt(P.a, 2)} m/s²`, C.blue]]);
    if (P.slides) k.status('It slides.', `The pull down the ramp is more than static friction can hold (μₛN = ${fmt(mus.value * P.N, 1)} N). Kinetic friction takes over.`, 'warn');
    else k.status('It stays put.', `Static friction matches the pull exactly: ${fmt(P.f, 1)} N, up to a limit of μₛN = ${fmt(mus.value * P.N, 1)} N. It slips past tan θ = μₛ, about ${fmt(Math.atan(mus.value) * 180 / Math.PI, 0)}°.`, 'ok');
  }
  const loop = k.loop((dt) => {
    const P = phys(); if (!P.slides) return false;
    v += P.a * dt; d += (v * dt) / 3.6; // the block slides 60% of the ramp; call that 3.6 m
    if (d >= 1) { d = 1; draw(); return false; }
    draw();
  });
  function reset() { loop.pause(); d = 0; v = 0; draw(); }
  k.button('Let go', () => { d = 0; v = 0; loop.play(); });
  k.button('Reset', reset);
  draw();
  return () => k.destroy();
}

// Race down a ramp: a sliding box (no friction) against something that rolls.
export function inclineRace(host, p = {}) {
  const k = card(host, { title: 'Sliding vs. rolling race', viewBox: [0, 0, 640, 470], tryThis: p.try });
  const st = k.stage;
  const SHAPES = { disk: ['Solid disk', 0.5], hoop: ['Hoop', 1], sphere: ['Solid ball', 0.4] };
  const lane = (y0, label) => {
    const g = s('g', {}, st);
    s('text', { x: 620, y: y0 + 24, 'text-anchor': 'end', 'font-size': 18, fill: C.ink }, g).textContent = label;
    const ramp = s('path', { fill: C.fill, stroke: C.line, 'stroke-width': 2 }, g);
    const fin = s('line', { stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, g);
    return { g, ramp, fin, y0 };
  };
  const A = lane(10, 'Sliding box'), B = lane(240, 'Rolling');
  const box = s('rect', { width: 34, height: 34, rx: 5, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, st);
  const roll = s('g', {}, st);
  const rc = s('circle', { r: 18, fill: C.orangeFill, stroke: C.orange, 'stroke-width': 3 }, roll);
  const spoke1 = s('line', { stroke: C.orange, 'stroke-width': 3 }, roll), spoke2 = s('line', { stroke: C.orange, 'stroke-width': 3 }, roll);
  const shape = k.choice('Rolling object', Object.entries(SHAPES).map(([v, [t]]) => [v, t]), p.shape || 'disk', reset);
  const len = k.slider('Ramp length', { min: 1, max: 10, step: 0.5, value: p.L ?? 5, unit: 'm' }, reset);
  const ang = k.slider('Ramp angle', { min: 5, max: 60, step: 1, value: p.angle ?? 30, unit: '°' }, reset);
  let t = 0;
  const phys = () => {
    const th = rad(ang.value), kk = SHAPES[shape.value][1];
    const aBox = G * Math.sin(th), aRoll = aBox / (1 + kk);
    return { th, kk, aBox, aRoll, tBox: Math.sqrt((2 * len.value) / aBox), tRoll: Math.sqrt((2 * len.value) / aRoll) };
  };
  function draw() {
    // The ramp is drawn at its real angle, as wide as fits (up to 500 px) and at most 150 px tall, centered.
    const P = phys(), H = Math.min(185, 520 * Math.tan(P.th)), Wd = H / Math.tan(P.th), x0 = (640 - Wd) / 2 - 20;
    for (const ln of [A, B]) {
      const yb = ln.y0 + 225;
      set(ln.ramp, { d: `M${x0},${yb} L${x0},${yb - H} L${x0 + Wd},${yb} Z` });
      set(ln.fin, { x1: x0 + Wd, y1: yb - 40, x2: x0 + Wd, y2: yb + 6 });
      ln.yb = yb;
    }
    const fr = (tt, a) => Math.min(1, (0.5 * a * tt * tt) / len.value); // fraction of the ramp covered
    const slope = Math.hypot(Wd, H), ux = Wd / slope, uy = H / slope; // down-slope direction (screen y is down)
    // A point on the slope f of the way down, lifted `off` px off the surface (outward normal is (uy, -ux)).
    const pos = (ln, f, off) => [x0 + f * Wd + uy * off, ln.yb - H + f * H - ux * off];
    const fb = fr(t, P.aBox), fl = fr(t, P.aRoll);
    const [bx, by] = pos(A, fb, 17);
    set(box, { x: bx - 17, y: by - 17, transform: `rotate(${ang.value > 0 ? (Math.atan2(H, Wd) * 180) / Math.PI : 0} ${bx} ${by})` });
    const [rx, ry] = pos(B, fl, 18);
    set(roll, { transform: `translate(${rx},${ry})` });
    const spin = (fl * slope) / 18;
    set(spoke1, { x1: -18 * Math.cos(spin), y1: -18 * Math.sin(spin), x2: 18 * Math.cos(spin), y2: 18 * Math.sin(spin) });
    set(spoke2, { x1: 18 * Math.sin(spin), y1: -18 * Math.cos(spin), x2: -18 * Math.sin(spin), y2: 18 * Math.cos(spin) });
    set(rc, { fill: shape.value === 'hoop' ? 'none' : C.orangeFill, 'stroke-width': shape.value === 'hoop' ? 6 : 3 });
    k.readouts([['Time', `${fmt(Math.min(t, P.tRoll), 2)} s`], ['Box arrives', `${fmt(P.tBox, 3)} s`, C.blue], [`${SHAPES[shape.value][0]} arrives`, `${fmt(P.tRoll, 3)} s`, C.orange],
      ['Box wins by', `${fmt(P.tRoll - P.tBox, 3)} s`]]);
    k.status('The box always wins.', `Rolling puts part of the energy into spinning: a = g sin θ / (1 + I/mr²), and I/mr² = ${P.kk} for this shape. Mass and size don't matter.`);
  }
  const loop = k.loop((dt) => { const P = phys(); t = Math.min(P.tRoll, t + dt); draw(); if (t >= P.tRoll) { btn.textContent = 'Restart race'; return false; } });
  function reset() { loop.pause(); t = 0; btn.textContent = 'Start race'; draw(); }
  const btn = k.button('Start race', () => { if (loop.playing) return; if (t >= phys().tRoll) t = 0; loop.play(); btn.textContent = 'Racing…'; });
  draw();
  return () => k.destroy();
}

// Tilt a block: it falls over once its center of mass is past the edge of its base.
export function tipOver(host, p = {}) {
  const k = card(host, { title: 'Tip it over', viewBox: [0, 0, 640, 340], tryThis: p.try });
  const st = k.stage, GY = 290, PX = 360; // ground line and pivot corner
  s('rect', { x: 60, y: GY, width: 520, height: 24, fill: C.ground }, st);
  const base = s('rect', { y: GY - 5, height: 5, fill: C.gray }, st);
  const g1 = s('line', { stroke: C.green, 'stroke-dasharray': '6 6', opacity: 0.55 }, st), g2 = s('line', { stroke: C.green, 'stroke-dasharray': '6 6', opacity: 0.55 }, st);
  const body = s('rect', { rx: 6, fill: '#ddb77c', stroke: '#a67c3f', 'stroke-width': 3 }, st);
  const proj = s('line', { stroke: C.green, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, st);
  const cm = s('circle', { r: 8, fill: C.red }, st);
  const cmTxt = s('text', { 'font-size': 18, fill: C.red }, st);
  const wA = arrow(st, C.red, { width: 3 });
  const tilt = k.slider('Tilt', { min: 0, max: 45, step: 1, value: p.tilt ?? 9, unit: '°' }, draw);
  const wd = k.slider('Width', { min: 20, max: 120, step: 5, value: p.w ?? 60, unit: 'cm' }, draw);
  const ht = k.slider('Height', { min: 40, max: 220, step: 5, value: p.h ?? 200, unit: 'cm' }, draw);
  function draw() {
    const S = 1.1, w = wd.value * S, h = ht.value * S, phi = rad(tilt.value);
    // Rotate about the right bottom corner (PX, GY).
    const rot = (x, y) => [PX + x * Math.cos(phi) + y * Math.sin(phi), GY - (-x * Math.sin(phi) + y * Math.cos(phi))];
    const [ax, ay] = rot(-w, 0);
    set(body, { x: PX - w, y: GY - h, width: w, height: h, transform: `rotate(${tilt.value} ${PX} ${GY})` });
    const [cx, cy] = rot(-w / 2, h / 2);
    set(cm, { cx, cy }); set(cmTxt, { x: cx + 12, y: cy - 10 }); cmTxt.textContent = 'CM';
    const baseL = tilt.value === 0 ? PX - w : PX;
    set(base, { x: tilt.value === 0 ? PX - w : PX - 3, width: tilt.value === 0 ? w : 6 });
    set(g1, { x1: baseL, y1: 40, x2: baseL, y2: GY }); set(g2, { x1: PX, y1: 40, x2: PX, y2: GY });
    set(proj, { x1: cx, y1: cy, x2: cx, y2: GY });
    wA.update(cx, cy, cx, cy + 60);
    const crit = (Math.atan(wd.value / ht.value) * 180) / Math.PI;
    const inside = tilt.value === 0 ? true : cx < PX - 0.5;
    k.readouts([['Tips over at', `${fmt(crit, 1)}°`, C.red], ['Tilt now', `${tilt.value}°`]]);
    if (tilt.value === 0) k.status('Standing flat.', 'The center of mass is right above the middle of the base.', 'ok');
    else if (inside) k.status('Inside the base: it rocks back.', 'Gravity pulls straight down through the center of mass, inside the corner it pivots on, so its torque turns the block back.', 'ok');
    else k.status('Past the edge: it falls over.', 'The center of mass is past the pivot corner, so gravity’s torque keeps turning it over. A wider or shorter block can tilt further.', 'warn');
    void ax; void ay;
  }
  k.button('Reset', () => { tilt.set(0); draw(); });
  draw();
  return () => k.destroy();
}

// Seesaw: two masses at distances from the pivot. Net torque decides which way it tips.
export function seesaw(host, p = {}) {
  const k = card(host, { title: 'Balance the beam', viewBox: [0, 0, 640, 300], tryThis: p.try });
  const st = k.stage, PX = 320, PY = 190, S = 50; // px per meter
  s('path', { d: `M${PX},${PY} L${PX - 30},${PY + 70} L${PX + 30},${PY + 70} Z`, fill: '#cbd5e1', stroke: C.line, 'stroke-width': 2 }, st);
  s('rect', { x: 40, y: PY + 70, width: 560, height: 14, fill: C.ground }, st);
  const beam = s('g', {}, st);
  s('rect', { x: -270, y: -8, width: 540, height: 12, rx: 4, fill: '#b98a4a', stroke: '#8a6430', 'stroke-width': 2 }, beam);
  for (let m = -5; m <= 5; m++) if (m) s('line', { x1: m * S, y1: -2, x2: m * S, y2: 4, stroke: '#5b4320' }, beam);
  const A = s('g', {}, beam), B = s('g', {}, beam);
  const boxA = s('rect', { y: -48, width: 40, height: 40, rx: 4, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, A);
  const tA = s('text', { y: -22, 'text-anchor': 'middle', 'font-size': 13, fill: '#fff', 'font-weight': 700 }, A);
  const boxB = s('rect', { y: -48, width: 40, height: 40, rx: 4, fill: C.orangeFill, stroke: C.orange, 'stroke-width': 2 }, B);
  const tB = s('text', { y: -22, 'text-anchor': 'middle', 'font-size': 13, fill: C.ink, 'font-weight': 700 }, B);
  s('circle', { cx: PX, cy: PY, r: 5, fill: C.ink }, st);
  const m1 = k.slider('Left mass', { min: 1, max: 10, step: 1, value: p.m1 ?? 4, unit: 'kg' }, draw);
  const d1 = k.slider('Left distance', { min: 0.5, max: 5, step: 0.5, value: p.d1 ?? 3, unit: 'm' }, draw);
  const m2 = k.slider('Right mass', { min: 1, max: 10, step: 1, value: p.m2 ?? 6, unit: 'kg' }, draw);
  const d2 = k.slider('Right distance', { min: 0.5, max: 5, step: 0.5, value: p.d2 ?? 3, unit: 'm' }, draw);
  function draw() {
    const tL = m1.value * G * d1.value, tR = m2.value * G * d2.value, net = tR - tL;
    const ang = Math.max(-12, Math.min(12, net / 8));
    set(beam, { transform: `translate(${PX},${PY}) rotate(${ang})` });
    const sz = (m) => 22 + m * 3;
    set(A, { transform: `translate(${-d1.value * S},0)` }); set(boxA, { x: -sz(m1.value) / 2, y: -8 - sz(m1.value), width: sz(m1.value), height: sz(m1.value) }); set(tA, { y: -12 - sz(m1.value) / 2 }); tA.textContent = `${m1.value} kg`;
    set(B, { transform: `translate(${d2.value * S},0)` }); set(boxB, { x: -sz(m2.value) / 2, y: -8 - sz(m2.value), width: sz(m2.value), height: sz(m2.value) }); set(tB, { y: -12 - sz(m2.value) / 2 }); tB.textContent = `${m2.value} kg`;
    k.readouts([['Left torque, m g d', `${fmt(tL, 1)} N·m`, C.blue], ['Right torque', `${fmt(tR, 1)} N·m`, C.orange], ['Net torque', `${fmt(Math.abs(net), 1)} N·m ${Math.abs(net) < 0.01 ? '' : net > 0 ? '(clockwise)' : '(counterclockwise)'}`]]);
    if (Math.abs(net) < 0.01) k.status('Balanced.', 'The torques cancel: m₁d₁ = m₂d₂. That’s rotational equilibrium.', 'ok');
    else k.status(net > 0 ? 'Tips to the right.' : 'Tips to the left.', `To balance, the right mass would need to sit at ${fmt((m1.value * d1.value) / m2.value, 2)} m.`);
  }
  draw();
  return () => k.destroy();
}
