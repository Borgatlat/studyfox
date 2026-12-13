// Drawings for Mechanics Unit 3 (energy): moving things seen from above, a box that is pulled, energy bars, a hill with a loop,
// a spring on the floor, throws from a roof, a launcher with a loop, and a stretchy band. Added to the figure kit by figures.js. DOM-free. The canvas is 320 x 200.
const rad = (d) => (d * Math.PI) / 180;

export function energyKinds({ label, arrow, line, dash, r1 }) {
  const sym = { symbol: true };
  const box = (x, y, w, h, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="3" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"${extra}/>`;
  const dot = (x, y, r = 4, cls = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${cls ? ` class="${cls}"` : ''} fill="currentColor"/>`;
  const span = (x1, x2, y, t) => line(x1, y, x2, y, 1.2) + line(x1, y - 5, x1, y + 5, 1.2) + line(x2, y - 5, x2, y + 5, 1.2) + (t ? label((x1 + x2) / 2, y + 16, t, { size: 12, italic: t.length < 3 }) : '');
  const tall = (x, y1, y2, t, side = -1) => line(x, y1, x, y2, 1.2) + line(x - 5, y1, x + 5, y1, 1.2) + line(x - 5, y2, x + 5, y2, 1.2) + (t ? label(x + side * 9, (y1 + y2) / 2 + 4, t, { size: 13, italic: t.length < 3, anchor: side < 0 ? 'end' : 'start' }) : '');
  const rough = (x1, x2, y) => { let s = ''; for (let x = x1; x < x2 - 2; x += 7) s += line(x, y + 2, x + 5, y + 9, 1, ' opacity=".7"'); return s; };

  // Things moving on a flat surface, seen from above. movers: [{ x, y, r, m: label, deg, len, v: label, mx, my, vx, vy }]; compass: draw N and E.
  function movers(p) {
    let s = '';
    for (const q of p.movers || [{ x: 70, y: 60, m: 'm', deg: 0, v: 'v' }, { x: 220, y: 150, m: 'm', deg: 90, v: 'v' }]) {
      const r = q.r || 14, a = rad(q.deg), ux = Math.cos(a), uy = -Math.sin(a), l = q.len || 50, x1 = q.x + ux * (r + 4), y1 = q.y + uy * (r + 4), x2 = x1 + ux * l, y2 = y1 + uy * l, flat = Math.abs(ux) > 0.5;
      s += `<circle cx="${q.x}" cy="${q.y}" r="${r}" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"/>` + arrow(x1, y1, x2, y2, q.cls || 'qf-net', 3);
      s += label(q.x + (q.mx ?? (flat ? 0 : r + 10)), q.y + (q.my ?? (flat ? r + 17 : 5)), q.m, { size: 13, anchor: flat ? 'middle' : 'start' });
      s += label(flat ? (x1 + x2) / 2 + (q.vx || 0) : x2 + 10 + (q.vx || 0), flat ? y2 - 10 + (q.vy || 0) : (y1 + y2) / 2 + (q.vy || 0), q.v, { size: 13, anchor: flat ? 'middle' : 'start' });
    }
    return s;
  }

  // A box pulled along a floor. F, theta, d: labels; deg: angle of the pull; parts: draw the pull split in two, with names [along, up];
  // f: a friction arrow; ghost: where it ends up; v: a velocity label.
  function tow(p) {
    const fl = 150, x = 62, w = 52, h = 36, a = rad(p.deg ?? 35), cx = x + w, cy = fl - h / 2, L = 78, tx = cx + L * Math.cos(a), ty = cy - L * Math.sin(a), n = p.parts || null;
    let s = line(14, fl, 306, fl, 2) + box(x, fl - h, w, h) + (p.item ? label(x + w / 2, cy + 5, p.item, { size: 12 }) : '');
    if (p.ghost) s += `<rect x="216" y="${fl - h}" width="${w}" height="${h}" rx="3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 5" opacity=".6"/>`;
    if (p.F) s += arrow(cx, cy, tx, ty, 'qf-acc', 3) + (p.deg === 0 ? label(cx + L / 2 - 2, cy - 9, p.F) : label(tx + 8, ty, p.F, { anchor: 'start' }));
    if (p.theta) s += dash(cx, cy, cx + 60, cy) + `<path d="M${r1(cx + 34)},${cy} A34,34 0 0 0 ${r1(cx + 34 * Math.cos(a))},${r1(cy - 34 * Math.sin(a))}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + label(cx + 48, cy - 7 - (p.deg > 40 ? 4 : 0), p.theta, { size: 12, anchor: 'start' });
    if (n) s += arrow(cx, cy, tx, cy, 'qf-net', 3) + label((cx + tx) / 2 + 4, cy + 16, n[0], { size: 12 }) + arrow(tx, cy, tx, ty, 'qf-neg', 2.4) + label(tx + 8, (cy + ty) / 2 + 8, n[1], { size: 12, anchor: 'start' });
    if (p.f) s += arrow(x, fl - 8, x - 38, fl - 8, 'qf-pos', 3) + label(x - 22, fl - 17, p.f, {});
    if (p.v) s += arrow(x + 4, fl - h - 14, x + 50, fl - h - 14, 'qf-net', 3) + label(x + 26, fl - h - 23, p.v, { italic: true });
    if (p.d) s += span(x, 216, fl + 16, p.d);
    return s;
  }

  // Energy bar charts side by side. panels: [{ title, bars: [[name, height 0..1, class], …] }]. Equal totals show that energy is conserved.
  function bars(p) {
    const ps = p.panels || [{ title: 'start', bars: [['K', 0.2, 'qf-net'], ['U', 0.8, 'qf-neg']] }, { title: 'end', bars: [['K', 1, 'qf-net'], ['U', 0, 'qf-neg']] }], W = 320 / ps.length, B = 152, H = 112;
    return ps.map((g, i) => {
      const n = g.bars.length, bw = Math.min(34, (W - 34) / n - 8), x0 = W * i + (W - n * (bw + 10)) / 2 + 5;
      return label(W * (i + 0.5), 22, g.title, { size: 12, weight: 600, ...sym }) + line(W * i + 14, B, W * (i + 1) - 14, B, 1.6)
        + g.bars.map(([t, v, c], k) => { const x = x0 + k * (bw + 10), hh = Math.abs(v) * H; return `<rect x="${r1(x)}" y="${r1(v < 0 ? B : B - hh)}" width="${r1(bw)}" height="${r1(Math.max(hh, 1.5))}" class="${c || 'qf-acc2'}" fill="currentColor" opacity=".8"/>` + label(x + bw / 2, B + (v < 0 ? hh + 14 : 17), t, { size: 12, ...sym }); }).join('');
    }).join('');
  }

  // A hill on the left that runs down to the floor. h: label of the height; loop: label of its radius, with a loop drawn; at: 'top' | 'floor' | 'loop' | 'low'
  // where the object is; patch: label of a rough part; v: label of a velocity arrow; arrows: [[deg, len, label, cls]] on the object; hR: start height in loop radii.
  function hill(p) {
    const fl = 168, R = p.loop ? 34 : 0, top = p.loop ? Math.max(20, fl - (p.hR || 3) * R) : 44, e = p.loop ? 132 : 150, x0 = 46;
    const Y = (x) => (x >= e ? fl : fl - (fl - top) * (0.5 + 0.5 * Math.cos((Math.PI * (x - x0)) / (e - x0)))), pts = Array.from({ length: 25 }, (_, i) => { const x = x0 + ((e - x0) * i) / 24; return [x, Y(x)]; });
    const cx = 214, spot = { top: [x0 + 4, top - 8], floor: [e + (p.loop ? 18 : 30), fl - 8], loop: [cx, fl - 2 * R + 8], low: [cx, fl - 8], side: [cx + R - 8, fl - R], end: [282, fl - 8] };
    let s = `<path d="M14,${r1(top)} L${pts.map((q) => q.map(r1).join(',')).join(' L')} L308,${fl}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (p.loop) s += `<circle cx="${cx}" cy="${fl - R}" r="${R}" fill="none" stroke="currentColor" stroke-width="2.4"/>` + line(cx - R, fl - R, cx, fl - R, 1.4) + dot(cx, fl - R, 2.6) + label(cx - R / 2, fl - R - 6, p.loop, { italic: true, size: 12 });
    if (p.patch) s += rough(206, 262, fl) + label(234, fl + 25, p.patch, { size: 12 });
    if (p.h) s += dash(14, top, 34, top) + tall(26, top, fl, p.h, 1);
    if (p.ghost) { const g = spot[p.ghost]; s += `<circle cx="${g[0]}" cy="${r1(g[1])}" r="7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4"/>`; }
    const [x, y] = spot[p.at || 'top'];
    for (const [d, len, t, c] of p.arrows || []) { const ux = Math.cos(rad(d)), uy = -Math.sin(rad(d)); s += arrow(x, y, x + ux * len, y + uy * len, c || 'qf-net', 3) + label(x + ux * len + (Math.abs(ux) > 0.4 ? ux * 8 : 9), y + uy * len + 4, t, { size: 13, anchor: ux < -0.4 ? 'end' : 'start' }); }
    if (p.v) s += arrow(x + 10, y - 2, x + 48, y - 2, 'qf-net', 3) + label(x + 30, y - 12, p.v, { italic: true });
    return s + dot(x, y, 8, 'qf-acc2');
  }

  // A block and a spring lying on the floor, fixed to a wall on the left. squeeze: 0..1; x: label of the squeeze; patch: label of a rough strip of floor;
  // v: velocity label; k: spring label; m: block label; stop: where the block comes to rest (dashed); free: the block has left the spring; bumper: a solid pad instead of a spring; F: force arrow label.
  function bumper(p) {
    const fl = 138, L0 = 104, q = p.squeeze ?? 0.5, end = 26 + L0 * (1 - 0.5 * q), bx = p.free ? p.free : end, w = 44, n = 8;
    let s = line(26, 60, 26, fl, 3) + line(26, fl, 308, fl, 2);
    for (let y = 64; y < fl; y += 12) s += line(26, y, 18, y + 7, 1, ' opacity=".6"');
    if (p.bumper) s += `<rect x="27" y="${fl - 44}" width="${r1(end - 27)}" height="44" rx="6" class="qf-neg" fill="currentColor" opacity=".35"/>`;
    else { let d = `M26,${fl - 20} h6`; const hh = end - 26 - 12; for (let i = 0; i < n * 2; i++) d += ` L${r1(32 + (hh * (i + 0.5)) / (n * 2))},${fl - 20 + (i % 2 ? 9 : -9)}`; s += `<path d="${d} L${r1(end - 6)},${fl - 20} h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`; }
    if (p.k) s += label((26 + end) / 2, fl - 38, p.k, { size: 12, italic: p.k.length < 3 });
    if (p.stop) s += `<rect x="${p.stop}" y="${fl - 38}" width="${w}" height="38" rx="3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 5" opacity=".6"/>`;
    s += box(bx, fl - 38, w, 38) + label(bx + w / 2, fl - 14, p.m || '', { size: 12 });
    if (p.x) { const full = 26 + L0; s += dash(full, fl - 66, full, fl) + dash(end, fl - 66, end, fl - 38) + line(end, fl - 60, full, fl - 60, 1.2) + label((end + full) / 2, fl - 67, p.x, { size: 12, italic: p.x.length < 3 }); }
    if (p.patch) s += rough(168, 296, fl) + span(168, 296, fl + 20, p.patch);
    if (p.v) s += arrow(bx + w + 4, fl - 20, bx + w + 48, fl - 20, 'qf-net', 3) + label(bx + w + 28, fl - 29, p.v, { italic: true });
    if (p.F) s += arrow(bx + w / 2, fl - 50, bx + w / 2 + 46, fl - 50, 'qf-acc', 3) + label(bx + w / 2 + 54, fl - 46, p.F, { anchor: 'start' });
    return s;
  }

  // Two balls thrown from the edge of a roof. a, b: { deg, name }; h: label of the height; ends: draw the arrows at the ground, with one label.
  function bridge(p) {
    const fl = 176, top = 62, u = 34, A = p.a || { deg: 90, name: 'A' }, B = p.b || { deg: 0, name: 'B' }, at = [[146, top - 2], [194, top - 2]];
    let s = line(14, fl, 306, fl, 2) + `<rect x="14" y="${top}" width="96" height="${fl - top}" class="qf-metal" fill="currentColor" opacity=".5"/>` + line(14, top, 110, top, 2) + line(110, top, 110, fl, 2);
    [A, B].forEach((q, i) => { const [x, y] = at[i], x2 = x + u * Math.cos(rad(q.deg)), y2 = y - u * Math.sin(rad(q.deg));
      s += arrow(x, y, x2, y2, 'qf-net', 3) + dot(x, y, 7, 'qf-acc2') + label(q.deg === 0 ? x - 4 : x - 12, q.deg === 0 ? y - 12 : y + 5, q.name, { size: 13, weight: 600, anchor: q.deg === 0 ? 'middle' : 'end' }); });
    if (p.h) s += tall(272, top, fl, p.h, 1);
    return s;
  }

  // A spring that shoots a car through a loop, over a rough strip and up a ramp. k, R, P, patch, h: labels.
  function course(p) {
    const fl = 160, r = 30, cx = 124, top = 66;
    let s = line(14, fl, 236, fl, 2.4) + `<path d="M236,${fl} C264,${fl} 268,${fl - 30} 300,${top - 12}" fill="none" stroke="currentColor" stroke-width="2.4"/>` + line(14, fl - 34, 14, fl, 3);
    let d = `M14,${fl - 9} h4`; for (let i = 0; i < 10; i++) d += ` L${18 + 2.4 * (i + 0.5)},${fl - 9 + (i % 2 ? 6 : -6)}`;
    s += `<path d="${d} L42,${fl - 9} h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>` + dot(54, fl - 8, 8, 'qf-acc2') + label(30, fl - 24, p.k, { italic: true });
    s += `<circle cx="${cx}" cy="${fl - r}" r="${r}" fill="none" stroke="currentColor" stroke-width="2.4"/>` + line(cx - r, fl - r, cx, fl - r, 1.4) + dot(cx, fl - r, 2.6) + label(cx - r / 2, fl - r - 6, p.R, { italic: true, size: 12 });
    s += dot(cx + r, fl - r, 4) + label(cx + r + 8, fl - r + 5, p.P, { anchor: 'start', weight: 600 });
    s += rough(172, 230, fl) + span(172, 230, fl + 19, p.patch);
    return s + `<circle cx="274" cy="${top + 7}" r="7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4"/>` + dash(250, top + 14, 284, top + 14) + tall(254, top + 14, fl, p.h);
  }

  // A stretchy band that hangs from a hook, with a toy at the top and at its lowest point. L: relaxed length; d: stretch.
  function cord(p) {
    const y0 = 26, yL = 112, yB = 164, x = 168;
    return line(96, y0 - 6, 240, y0 - 6, 4) + line(x, y0 - 6, x, y0, 2) + `<path d="M${x},${y0} V${yB - 9}" fill="none" stroke="currentColor" stroke-width="2.4" class="qf-acc"/>` + `<circle cx="${x + 24}" cy="${y0 + 8}" r="9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>` + label(x + 40, y0 + 13, 'start', { size: 12, anchor: 'start', ...sym })
      + dot(x, yB, 9, 'qf-acc2') + label(x + 18, yB + 5, 'lowest point', { size: 12, anchor: 'start', ...sym }) + dash(110, yL, x + 12, yL) + dash(110, yB, x - 12, yB) + tall(116, y0, yL, p.L) + tall(116, yL, yB, p.d);
  }

  return { movers, tow, bars, hill, bumper, bridge, course, cord };
}
