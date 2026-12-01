// Electricity and waves: bulbs in series or parallel, two charges and their field, a traveling wave.
import { card, s, set, arrow, fmt, C } from './kit.js';

// Two bulbs and a battery, in series or in parallel. Brightness follows power.
export function circuit(host, p = {}) {
  const k = card(host, { title: 'Series and parallel', viewBox: [0, 0, 640, 280], tryThis: p.try });
  const st = k.stage;
  const wires = s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, st);
  // battery
  s('line', { x1: 80, y1: 120, x2: 80, y2: 160, stroke: C.ink, 'stroke-width': 4 }, st);
  s('line', { x1: 94, y1: 128, x2: 94, y2: 152, stroke: C.ink, 'stroke-width': 8 }, st);
  const vTxt = s('text', { x: 40, y: 200, 'font-size': 14, fill: C.ink, 'font-weight': 650 }, st);
  const bulb = (lab) => { const g = s('g', {}, st); const glow = s('circle', { r: 30, fill: '#fde047' }, g); s('circle', { r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5 }, g); s('path', { d: 'M-7,4 L-3,-5 L0,3 L3,-5 L7,4', fill: 'none', stroke: '#b45309', 'stroke-width': 2 }, g); const t = s('text', { y: 42, 'text-anchor': 'middle', 'font-size': 13, fill: C.ink }, g); t.textContent = lab; return { g, glow }; };
  const B1 = bulb('R₁'), B2 = bulb('R₂');
  const dots = s('g', {}, st);
  const mode = k.choice('Wiring', [['series', 'Series'], ['parallel', 'Parallel']], p.mode || 'series', draw);
  const V = k.slider('Battery voltage', { min: 1.5, max: 12, step: 1.5, value: p.V ?? 6, unit: 'V' }, draw);
  const R1 = k.slider('R₁', { min: 1, max: 20, step: 1, value: p.R1 ?? 6, unit: 'Ω' }, draw);
  const R2 = k.slider('R₂', { min: 1, max: 20, step: 1, value: p.R2 ?? 6, unit: 'Ω' }, draw);
  let phase = 0, path = [];
  function draw() {
    const ser = mode.value === 'series', v = V.value, r1 = R1.value, r2 = R2.value;
    vTxt.textContent = `${v} V`;
    if (ser) {
      set(wires, { d: 'M80,120 L80,60 L560,60 L560,220 L80,220 L80,160 M94,128 L94,128' });
      set(B1.g, { transform: 'translate(260,60)' }); set(B2.g, { transform: 'translate(420,60)' });
      path = [[80, 160], [80, 220], [560, 220], [560, 60], [80, 60], [80, 120]];
    } else {
      set(wires, { d: 'M80,120 L80,60 L560,60 L560,220 L80,220 L80,160 M320,60 L320,220' });
      set(B1.g, { transform: 'translate(320,140)' }); set(B2.g, { transform: 'translate(560,140)' });
      path = [[80, 160], [80, 220], [560, 220], [560, 60], [80, 60], [80, 120]];
    }
    const Req = ser ? r1 + r2 : (r1 * r2) / (r1 + r2), I = v / Req;
    const I1 = ser ? I : v / r1, I2 = ser ? I : v / r2, P1 = I1 * I1 * r1, P2 = I2 * I2 * r2;
    const glow = (P) => Math.min(1, Math.sqrt(P / 12)); // visible at a watt or two, full at 12 W
    set(B1.glow, { opacity: glow(P1), r: 18 + 22 * glow(P1) }); set(B2.glow, { opacity: glow(P2), r: 18 + 22 * glow(P2) });
    k.readouts([['Total resistance', `${fmt(Req, 2)} Ω`], ['Battery current', `${fmt(I, 2)} A`, C.blue], ['Bulb 1: I, P', `${fmt(I1, 2)} A, ${fmt(P1, 1)} W`, C.orange], ['Bulb 2: I, P', `${fmt(I2, 2)} A, ${fmt(P2, 1)} W`, C.orange]]);
    k.status(ser ? 'Series: one path, same current through both.' : 'Parallel: each bulb gets the full battery voltage.',
      ser ? 'The voltage is shared, so each bulb is dimmer. Adding a bulb raises the total resistance.' : 'Adding a branch lowers the total resistance, so the battery puts out more current.');
    phase = phase % 1;
  }
  const loop = k.loop((dt) => {
    const ser = mode.value === 'series', Req = ser ? R1.value + R2.value : (R1.value * R2.value) / (R1.value + R2.value);
    phase += dt * (V.value / Req) * 0.08;
    dots.innerHTML = '';
    const lens = path.slice(1).map((pt, i) => Math.hypot(pt[0] - path[i][0], pt[1] - path[i][1])), total = lens.reduce((a, b) => a + b, 0);
    for (let n = 0; n < 16; n++) {
      let dd = ((n / 16 + phase) % 1) * total, i = 0;
      while (dd > lens[i]) { dd -= lens[i]; i++; }
      const [x0, y0] = path[i], [x1, y1] = path[i + 1], f = dd / lens[i];
      s('circle', { cx: x0 + (x1 - x0) * f, cy: y0 + (y1 - y0) * f, r: 3.5, fill: C.blue }, dots);
    }
  });
  draw(); loop.play();
  return () => k.destroy();
}

// Two point charges: the force on each (Coulomb's law) and the field around them.
export function charges(host, p = {}) {
  const k = card(host, { title: 'Charges and fields', viewBox: [0, 0, 640, 300], tryThis: p.try });
  const st = k.stage, CY = 150, KC = 8.99e9;
  const field = s('g', {}, st);
  const q = (fill) => { const g = s('g', {}, st); const c = s('circle', { r: 18, fill, stroke: C.ink, 'stroke-width': 1.5 }, g); const t = s('text', { y: 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#fff' }, g); return { g, c, t }; };
  const A = q(C.red), B = q(C.blue);
  const fA = arrow(st, C.purple, { label: 'F', width: 4 }), fB = arrow(st, C.purple, { label: 'F', width: 4 });
  const q1 = k.slider('Charge q₁', { min: -5, max: 5, step: 1, value: p.q1 ?? 3, unit: 'μC' }, draw);
  const q2 = k.slider('Charge q₂', { min: -5, max: 5, step: 1, value: p.q2 ?? -2, unit: 'μC' }, draw);
  const rs = k.slider('Distance apart', { min: 0.1, max: 1, step: 0.05, value: p.r ?? 0.4, unit: 'm', digits: 2 }, draw);
  function draw() {
    const r = rs.value, xA = 320 - r * 220, xB = 320 + r * 220, a = q1.value, b = q2.value;
    const paint = (Q, v) => { set(Q.g, { transform: `translate(${v[0]},${CY})` }); set(Q.c, { fill: v[1] > 0 ? C.red : v[1] < 0 ? C.blue : '#9ca3af' }); Q.t.textContent = v[1] > 0 ? '+' : v[1] < 0 ? '−' : '0'; };
    paint(A, [xA, a]); paint(B, [xB, b]);
    // field arrows on a grid (direction only, shade by strength)
    field.innerHTML = '';
    for (let gx = 30; gx <= 610; gx += 40) for (let gy = 30; gy <= 270; gy += 40) {
      let ex = 0, ey = 0;
      for (const [x, qq] of [[xA, a], [xB, b]]) { const dx = gx - x, dy = gy - CY, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); if (d < 24) { ex = NaN; break; } ex += (qq * dx) / (d2 * d); ey += (qq * dy) / (d2 * d); }
      const m = Math.hypot(ex, ey); if (!m || Number.isNaN(m)) continue;
      const L = 14, ux = ex / m, uy = ey / m, op = Math.min(1, 0.25 + Math.log10(1 + m * 2e4) / 2);
      s('line', { x1: gx - ux * L / 2, y1: gy - uy * L / 2, x2: gx + ux * L / 2, y2: gy + uy * L / 2, stroke: C.gray, 'stroke-width': 1.5, opacity: op }, field);
      s('circle', { cx: gx + ux * L / 2, cy: gy + uy * L / 2, r: 2, fill: C.gray, opacity: op }, field);
    }
    const F = (KC * Math.abs(a * b) * 1e-12) / (r * r), attract = a * b < 0, len = Math.min(110, 22 + 30 * Math.log10(1 + F * 10)); // log scale: forces here span 0.01 N to 20 N
    if (a && b) { const dir = attract ? 1 : -1; fA.update(xA, CY - 34, xA + dir * len, CY - 34, 'F'); fB.update(xB, CY - 34, xB - dir * len, CY - 34, 'F'); } else { fA.update(0, 0, 0, 0); fB.update(0, 0, 0, 0); }
    k.readouts([['Force on each, kq₁q₂/r²', `${fmt(F, 3)} N`], ['Direction', !a || !b ? 'none' : attract ? 'attract' : 'repel']]);
    k.status(!a || !b ? 'One charge is zero, so there’s no force.' : attract ? 'Opposite charges attract.' : 'Like charges repel.', 'The two forces are equal and opposite (Newton’s third law), even when the charges aren’t equal. Halve the distance and the force is 4 times as big.');
  }
  draw();
  return () => k.destroy();
}

// A traveling wave on a string: v = fλ. A marked point only moves up and down.
export function wave(host, p = {}) {
  const k = card(host, { title: 'A traveling wave', viewBox: [0, 0, 640, 240], tryThis: p.try });
  const st = k.stage, Y = 120, S = 100; // px per meter
  s('line', { x1: 20, y1: Y, x2: 620, y2: Y, stroke: '#e2e5e3' }, st);
  const path = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 3 }, st);
  const dot = s('circle', { r: 8, fill: C.orange, stroke: '#a85a00', 'stroke-width': 2 }, st);
  const lam = s('g', {}, st);
  const f = k.slider('Frequency', { min: 0.5, max: 3, step: 0.25, value: p.f ?? 1, unit: 'Hz' }, draw);
  const v = k.slider('Wave speed', { min: 0.5, max: 4, step: 0.25, value: p.v ?? 2, unit: 'm/s' }, draw);
  const A = k.slider('Amplitude', { min: 0.1, max: 0.8, step: 0.1, value: p.A ?? 0.5, unit: 'm' }, draw);
  let t = 0;
  function draw() {
    const l = v.value / f.value, kk = (2 * Math.PI) / l, w = 2 * Math.PI * f.value, amp = A.value * S * 0.9;
    let d = '';
    for (let px = 20; px <= 620; px += 4) { const x = (px - 20) / S; d += `${px === 20 ? 'M' : 'L'}${px},${Y - amp * Math.sin(kk * x - w * t)}`; }
    set(path, { d });
    const xd = 3; set(dot, { cx: 20 + xd * S, cy: Y - amp * Math.sin(kk * xd - w * t) });
    lam.innerHTML = '';
    if (l * S < 560) {
      const x0 = 40, x1 = 40 + l * S;
      s('line', { x1: x0, y1: 215, x2: x1, y2: 215, stroke: C.purple, 'stroke-width': 2 }, lam);
      [x0, x1].forEach((x) => s('line', { x1: x, y1: 207, x2: x, y2: 223, stroke: C.purple, 'stroke-width': 2 }, lam));
      s('text', { x: (x0 + x1) / 2, y: 206, 'text-anchor': 'middle', 'font-size': 13, fill: C.purple, 'font-weight': 650 }, lam).textContent = `λ = ${fmt(l, 2)} m`;
    }
    k.readouts([['Wavelength λ = v / f', `${fmt(l, 2)} m`, C.purple], ['Period T = 1 / f', `${fmt(1 / f.value, 2)} s`], ['Speed', `${fmt(v.value, 2)} m/s`, C.blue]]);
    k.status('The wave moves along; the orange point only moves up and down.', 'Speed depends on the string, not the frequency. Raise the frequency and the wavelength gets shorter.');
  }
  const loop = k.loop((dt) => { t += dt; draw(); });
  const btn = k.button('Pause', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Play'; } else { loop.play(); btn.textContent = 'Pause'; } });
  draw(); loop.play();
  return () => k.destroy();
}
