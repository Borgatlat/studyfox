// Energy, momentum, oscillations, fluids: energy track, colliding carts, spring, pendulum, buoyancy.
import { card, s, set, arrow, fmt, C } from './kit.js';

const G = 9.8, rad = (d) => (d * Math.PI) / 180;

// Energy bars, shared by the track, spring and pendulum.
function energyBars(st, x, labels) {
  const g = s('g', {}, st), H = 180, y0 = 250;
  const bars = labels.map(([lab, col], i) => {
    s('text', { x: x + i * 46 + 18, y: y0 + 18, 'text-anchor': 'middle', 'font-size': 12, fill: C.ink }, g).textContent = lab;
    return s('rect', { x: x + i * 46, width: 36, rx: 4, fill: col }, g);
  });
  s('line', { x1: x - 6, y1: y0, x2: x + labels.length * 46, y2: y0, stroke: C.line }, g);
  return (vals, max) => vals.forEach((v, i) => { const h = Math.max(0, (v / max) * H); set(bars[i], { y: y0 - h, height: h }); });
}

// A skater on a U-shaped track: kinetic ↔ potential, with friction turning some into thermal energy.
export function energyRamp(host, p = {}) {
  const k = card(host, { title: 'Energy on a track', viewBox: [0, 0, 640, 290], tryThis: p.try });
  const st = k.stage, CX = 230, BY = 250, SX = 40, SY = 40; // track y = h(x) = 0.5 x² m, x in [-2.8, 2.8]
  const hOf = (x) => 0.5 * x * x;
  let d = '';
  for (let i = 0; i <= 100; i++) { const x = -2.8 + (5.6 * i) / 100; d += `${i ? 'L' : 'M'}${CX + x * SX},${BY - hOf(x) * SY}`; }
  s('path', { d: d + ` L${CX + 2.8 * SX},${BY + 10} L${CX - 2.8 * SX},${BY + 10} Z`, fill: C.fill, stroke: C.line, 'stroke-width': 3 }, st);
  const ball = s('circle', { r: 10, fill: C.orange, stroke: '#a85a00', 'stroke-width': 2 }, st);
  const bars = energyBars(st, 470, [['KE', C.blue], ['PE', C.green], ['Thermal', C.red]]);
  const hs = k.slider('Start height', { min: 0.5, max: 3.5, step: 0.25, value: p.h ?? 3, unit: 'm' }, reset);
  const fr = k.slider('Friction', { min: 0, max: 0.3, step: 0.02, value: p.friction ?? 0, digits: 2 }, reset);
  const m = 50; // kg
  let x, v, Eth, dir, Emech;
  function reset() { loop.pause(); x = -Math.sqrt(2 * hs.value); v = 0; Eth = 0; dir = 1; Emech = m * G * hs.value; btn.textContent = 'Let go'; draw(); }
  function draw() {
    const h = hOf(x), KE = 0.5 * m * v * v, PE = m * G * h, E0 = m * G * hs.value;
    set(ball, { cx: CX + x * SX, cy: BY - h * SY - 10 });
    bars([KE, PE, Eth], E0);
    k.readouts([['Kinetic', `${fmt(KE, 0)} J`, C.blue], ['Potential', `${fmt(PE, 0)} J`, C.green], ['Thermal', `${fmt(Eth, 0)} J`, C.red], ['Total', `${fmt(KE + PE + Eth, 0)} J`]]);
    k.status(fr.value ? 'Friction turns some energy into heat.' : 'No friction: the total never changes.',
      fr.value ? 'The total stays the same, but less is left for motion, so each swing is lower.' : 'At the bottom it’s all kinetic; at the top it’s all potential. It comes back to the same height.');
  }
  // Speed comes from what's left of the mechanical energy; friction (μ m g cos α per meter of track) turns
  // mechanical energy into thermal. At a turning point the skater reverses, or stays if the slope can't beat static friction.
  const loop = k.loop((dt) => {
    for (let i = 0; i < 20; i++) {
      const h = dt / 20, cos = 1 / Math.sqrt(1 + x * x);
      const sp = Math.sqrt(Math.max(0, (2 * (Emech - m * G * hOf(x))) / m));
      if (sp < 0.05 && Math.sign(-x) !== dir) { // at a turning point: turn around toward the bottom
        if (Math.abs(x) < fr.value + 0.02) { v = 0; draw(); btn.textContent = 'Let go'; return false; }
        dir = -dir;
      }
      const step = Math.max(sp, 0.05) * h, dx = dir * step * cos;
      x += dx;
      const loss = fr.value * m * G * cos * step;
      Emech -= loss; Eth += loss;
      v = dir * Math.sqrt(Math.max(0, (2 * (Emech - m * G * hOf(x))) / m));
      if (Emech <= m * G * hOf(x)) { x -= dx; } // never climb past the energy available
    }
    draw();
  });
  const btn = k.button('Let go', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Play'; } else { loop.play(); btn.textContent = 'Pause'; } });
  k.button('Reset', reset);
  x = -Math.sqrt(2 * hs.value); v = 0; Eth = 0; dir = 1; Emech = m * G * hs.value; draw();
  return () => k.destroy();
}

// Two carts collide: elastic, partly elastic, or stick together. Momentum and kinetic energy before and after.
export function collisionCarts(host, p = {}) {
  const k = card(host, { title: 'Colliding carts', viewBox: [0, 0, 640, 200], tryThis: p.try });
  const st = k.stage, Y = 120;
  s('rect', { x: 20, y: Y + 26, width: 600, height: 10, fill: C.ground }, st);
  const cart = (fill, stroke) => { const g = s('g', {}, st); const r = s('rect', { y: -30, height: 30, rx: 5, fill, stroke, 'stroke-width': 2 }, g); s('circle', { cx: -10, cy: 2, r: 5, fill: C.ink }, g); s('circle', { cx: 10, cy: 2, r: 5, fill: C.ink }, g); const t = s('text', { y: -10, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: C.ink }, g); return { g, r, t }; };
  const A = cart(C.blueFill, C.blue), B = cart(C.orangeFill, C.orange);
  const vA = arrow(st, C.blue), vB = arrow(st, C.orange);
  const kind = k.choice('Collision', [['elastic', 'Elastic'], ['partly', 'Partly elastic'], ['stick', 'Stick together']], p.kind || 'elastic', reset);
  const m1 = k.slider('Blue mass', { min: 0.5, max: 5, step: 0.5, value: p.m1 ?? 1, unit: 'kg' }, reset);
  const v1 = k.slider('Blue velocity', { min: -4, max: 4, step: 0.5, value: p.v1 ?? 3, unit: 'm/s' }, reset);
  const m2 = k.slider('Orange mass', { min: 0.5, max: 5, step: 0.5, value: p.m2 ?? 2, unit: 'kg' }, reset);
  const v2 = k.slider('Orange velocity', { min: -4, max: 4, step: 0.5, value: p.v2 ?? 0, unit: 'm/s' }, reset);
  let xA, xB, uA, uB, hit;
  const e = () => ({ elastic: 1, partly: 0.5, stick: 0 }[kind.value]);
  function after() {
    const a = m1.value, b = m2.value, P = a * v1.value + b * v2.value, rel = v1.value - v2.value;
    return [(P - b * e() * rel) / (a + b), (P + a * e() * rel) / (a + b)];
  }
  function reset() { loop.pause(); xA = 1.5; xB = 5; uA = v1.value; uB = v2.value; hit = false; btn.textContent = 'Go'; draw(); }
  const S = 70, w = (m) => 30 + m * 8;
  function draw() {
    set(A.g, { transform: `translate(${40 + xA * S},${Y})` }); set(A.r, { x: -w(m1.value) / 2, width: w(m1.value) }); A.t.textContent = `${m1.value} kg`;
    set(B.g, { transform: `translate(${40 + xB * S},${Y})` }); set(B.r, { x: -w(m2.value) / 2, width: w(m2.value) }); B.t.textContent = `${m2.value} kg`;
    vA.update(40 + xA * S, Y - 50, 40 + xA * S + uA * 18, Y - 50); vB.update(40 + xB * S, Y - 70, 40 + xB * S + uB * 18, Y - 70);
    const [a1, b1] = after(), mA = m1.value, mB = m2.value;
    const p0 = mA * v1.value + mB * v2.value, p1 = mA * a1 + mB * b1;
    const k0 = 0.5 * mA * v1.value ** 2 + 0.5 * mB * v2.value ** 2, k1 = 0.5 * mA * a1 ** 2 + 0.5 * mB * b1 ** 2;
    k.readouts([['Momentum before', `${fmt(p0, 2)} kg·m/s`], ['Momentum after', `${fmt(p1, 2)} kg·m/s`, C.green], ['Kinetic energy before', `${fmt(k0, 2)} J`], ['Kinetic energy after', `${fmt(k1, 2)} J`, k1 < k0 - 1e-6 ? C.red : C.green]]);
    k.status(hit ? `After: blue ${fmt(a1, 2)} m/s, orange ${fmt(b1, 2)} m/s.` : 'Press Go.', kind.value === 'elastic' ? 'Momentum and kinetic energy are both kept.' : `Momentum is kept. ${fmt(Math.max(0, k0 - k1), 2)} J of kinetic energy turns into heat, sound and bending.`);
  }
  const loop = k.loop((dt) => {
    xA += uA * dt; xB += uB * dt;
    const gap = (xB - xA) * S - (w(m1.value) + w(m2.value)) / 2;
    if (!hit && gap <= 0 && uA - uB > 0) { [uA, uB] = after(); hit = true; }
    draw();
    if (xA < -0.6 || xA > 8.6 || xB < -0.6 || xB > 8.6 || (hit && Math.abs(uA) < 1e-6 && Math.abs(uB) < 1e-6)) { btn.textContent = 'Again'; return false; }
    if (!hit && uA - uB <= 0) { k.status('They never meet.', 'The orange cart is as fast as the blue one or faster. Change a velocity.'); btn.textContent = 'Again'; return false; }
  });
  const btn = k.button('Go', () => { if (loop.playing) return; if (hit || btn.textContent === 'Again') reset(); loop.play(); btn.textContent = 'Moving…'; });
  reset();
  return () => k.destroy();
}

// A mass on a spring: position over time, energy, period T = 2π√(m/k).
export function springShm(host, p = {}) {
  const k = card(host, { title: 'Mass on a spring', viewBox: [0, 0, 640, 290], tryThis: p.try });
  const st = k.stage, WX = 40, EQ = 230, Y = 90, S = 300; // px per meter
  s('rect', { x: 20, y: Y - 50, width: 20, height: 100, fill: '#cbd5e1' }, st);
  s('line', { x1: 20, y1: Y + 40, x2: 440, y2: Y + 40, stroke: C.line, 'stroke-width': 2 }, st);
  s('line', { x1: EQ, y1: Y - 50, x2: EQ, y2: Y + 50, stroke: C.green, 'stroke-dasharray': '4 5' }, st);
  const coil = s('path', { fill: 'none', stroke: C.gray, 'stroke-width': 2.5 }, st);
  const block = s('rect', { y: Y - 26, width: 52, height: 52, rx: 6, fill: C.blueFill, stroke: C.blue, 'stroke-width': 2 }, st);
  const gpath = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 2 }, st);
  s('line', { x1: 40, y1: 215, x2: 440, y2: 215, stroke: '#cbd5e1' }, st);
  s('text', { x: 40, y: 160, 'font-size': 12, fill: C.muted }, st).textContent = 'position vs. time';
  const bars = energyBars(st, 470, [['KE', C.blue], ['PE spring', C.green]]);
  const ms = k.slider('Mass', { min: 0.5, max: 5, step: 0.5, value: p.m ?? 1, unit: 'kg' }, reset);
  const ks = k.slider('Spring constant k', { min: 5, max: 100, step: 5, value: p.k ?? 40, unit: 'N/m' }, reset);
  const As = k.slider('Amplitude', { min: 0.1, max: 0.5, step: 0.05, value: p.A ?? 0.3, unit: 'm' }, reset);
  let t = 0, trace = [];
  function reset() { t = 0; trace = []; draw(); }
  function draw() {
    const w = Math.sqrt(ks.value / ms.value), x = As.value * Math.cos(w * t), v = -As.value * w * Math.sin(w * t);
    const bx = EQ + x * S;
    set(block, { x: bx - 26 });
    let d = `M${WX},${Y}`; const n = 14;
    for (let i = 1; i < n; i++) d += ` L${WX + ((bx - 26 - WX) * i) / n},${Y + (i % 2 ? -14 : 14)}`;
    set(coil, { d: d + ` L${bx - 26},${Y}` });
    trace.push([t, x]); trace = trace.filter(([tt]) => t - tt <= 6);
    set(gpath, { d: trace.map(([tt, xx], i) => `${i ? 'L' : 'M'}${440 - (t - tt) * 66},${215 - xx * 100}`).join('') });
    const KE = 0.5 * ms.value * v * v, PE = 0.5 * ks.value * x * x, E = 0.5 * ks.value * As.value ** 2;
    bars([KE, PE], E);
    k.readouts([['Period T = 2π√(m/k)', `${fmt((2 * Math.PI) / w, 2)} s`], ['Speed now', `${fmt(Math.abs(v), 2)} m/s`, C.blue], ['Max speed', `${fmt(As.value * w, 2)} m/s`], ['Total energy', `${fmt(E, 2)} J`]]);
    k.status('The amplitude doesn’t change the period.', 'Heavier mass: slower. Stiffer spring: faster. Fastest at the middle, stopped at the ends.');
  }
  const loop = k.loop((dt) => { t += dt; draw(); });
  const btn = k.button('Pause', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Play'; } else { loop.play(); btn.textContent = 'Pause'; } });
  draw(); loop.play();
  return () => k.destroy();
}

// A pendulum: the real period vs. the small-angle formula 2π√(L/g).
export function pendulum(host, p = {}) {
  const k = card(host, { title: 'Pendulum', viewBox: [0, 0, 640, 300], tryThis: p.try });
  const st = k.stage, PX = 230, PY = 30;
  s('rect', { x: PX - 60, y: PY - 10, width: 120, height: 10, fill: '#cbd5e1' }, st);
  const rod = s('line', { x1: PX, y1: PY, stroke: C.gray, 'stroke-width': 2 }, st);
  const arc = s('path', { fill: 'none', stroke: C.line, 'stroke-dasharray': '4 6' }, st);
  const bob = s('circle', { r: 14, fill: C.orange, stroke: '#a85a00', 'stroke-width': 2 }, st);
  const bars = energyBars(st, 470, [['KE', C.blue], ['PE', C.green]]);
  const Ls = k.slider('Length', { min: 0.2, max: 2.5, step: 0.1, value: p.L ?? 1, unit: 'm' }, reset);
  const As = k.slider('Release angle', { min: 5, max: 80, step: 1, value: p.angle ?? 20, unit: '°' }, reset);
  const g = k.choice('Gravity', [['9.8', 'Earth'], ['1.62', 'Moon'], ['24.8', 'Jupiter']], '9.8', reset);
  let th, om, t, lastCross, period;
  function reset() { th = rad(As.value); om = 0; t = 0; lastCross = null; period = null; draw(); }
  function draw() {
    const L = Ls.value, Rp = 90 * L, gg = +g.value;
    const bx = PX + Rp * Math.sin(th), by = PY + Rp * Math.cos(th);
    set(rod, { x2: bx, y2: by }); set(bob, { cx: bx, cy: by });
    const a0 = rad(As.value);
    set(arc, { d: `M${PX - Rp * Math.sin(a0)},${PY + Rp * Math.cos(a0)} A${Rp},${Rp} 0 0 0 ${PX + Rp * Math.sin(a0)},${PY + Rp * Math.cos(a0)}` });
    const KE = 0.5 * (L * om) ** 2, PE = gg * L * (1 - Math.cos(th)), E = gg * L * (1 - Math.cos(a0));
    bars([KE, PE], E);
    const small = 2 * Math.PI * Math.sqrt(L / gg);
    k.readouts([['Small-angle formula', `${fmt(small, 3)} s`], ['Measured period', period ? `${fmt(period, 3)} s` : '…', C.orange], ['Difference', period ? `${fmt((100 * (period - small)) / small, 1)}%` : '…']]);
    k.status('Mass doesn’t change the period. Length and gravity do.', As.value > 30 ? 'At big angles the real period is longer than 2π√(L/g).' : 'At small angles the formula is very close.');
  }
  const loop = k.loop((dt) => {
    const gg = +g.value, L = Ls.value;
    for (let i = 0; i < 20; i++) {
      const h = dt / 20, prev = th;
      om += (-gg / L) * Math.sin(th) * h; th += om * h; t += h;
      if (prev < 0 && th >= 0) { if (lastCross != null) period = t - lastCross; lastCross = t; }
    }
    draw();
  });
  const btn = k.button('Pause', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Play'; } else { loop.play(); btn.textContent = 'Pause'; } });
  reset(); loop.play();
  return () => k.destroy();
}

// Drop a block in a fluid: it floats with (object density / fluid density) of it under, or sinks.
export function buoyancy(host, p = {}) {
  const k = card(host, { title: 'Float or sink', viewBox: [0, 0, 640, 300], tryThis: p.try });
  const st = k.stage, TX = 120, TW = 300, SURF = 110, BOT = 280;
  const fluid = s('rect', { x: TX, y: SURF, width: TW, height: BOT - SURF, fill: '#bfdbfe', opacity: 0.8 }, st);
  s('path', { d: `M${TX},40 L${TX},${BOT} L${TX + TW},${BOT} L${TX + TW},40`, fill: 'none', stroke: C.gray, 'stroke-width': 3 }, st);
  const block = s('rect', { width: 80, rx: 4, stroke: '#6b4a1a', 'stroke-width': 2 }, st);
  const fb = arrow(st, C.blue, { label: 'Fb' }), fw = arrow(st, C.red, { label: 'mg' });
  const rho = k.slider('Object density', { min: 100, max: 3000, step: 50, value: p.rho ?? 600, unit: 'kg/m³' }, draw);
  const vol = k.slider('Object volume', { min: 1, max: 8, step: 1, value: p.V ?? 4, unit: 'L' }, draw);
  const fl = k.choice('Fluid', [['1000', 'Water'], ['800', 'Oil'], ['1025', 'Seawater'], ['13600', 'Mercury']], '1000', draw);
  function draw() {
    const rf = +fl.value, ro = rho.value, V = vol.value / 1000, m = ro * V, H = 30 + vol.value * 8;
    const floats = ro < rf, frac = floats ? ro / rf : 1;
    const top = floats ? SURF - H * (1 - frac) : BOT - H;
    set(block, { x: TX + TW / 2 - 40, y: top, height: H, fill: ro < 700 ? '#e7c88f' : ro < 2000 ? '#b98a4a' : '#8b8f99' });
    set(fluid, { fill: { 1000: '#bfdbfe', 800: '#fde68a', 1025: '#a5d8e6', 13600: '#cbd5e1' }[fl.value] });
    const Fb = rf * G * V * frac, W = m * G, sc = 60 / Math.max(Fb, W, 1);
    const cx = TX + TW / 2, cy = top + H / 2;
    fb.update(cx - 14, cy, cx - 14, cy - Fb * sc, 'Fb'); fw.update(cx + 14, cy, cx + 14, cy + W * sc, 'mg');
    k.readouts([['Weight', `${fmt(W, 1)} N`, C.red], ['Buoyant force', `${fmt(Fb, 1)} N`, C.blue], [floats ? 'Under the surface' : 'Apparent weight', floats ? `${fmt(frac * 100, 0)}%` : `${fmt(W - Fb, 1)} N`]]);
    k.status(floats ? 'It floats.' : 'It sinks.', floats ? `Floating means the buoyant force equals the weight, so it sinks until it pushes aside its own weight in fluid: ${fmt(frac * 100, 0)}% under (object density ÷ fluid density).` : `Even fully under, the fluid it pushes aside (fluid density × V × g = ${fmt(Fb, 1)} N) weighs less than the object.`, floats ? 'ok' : 'warn');
  }
  draw();
  return () => k.destroy();
}
