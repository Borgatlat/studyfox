// Drawings for Mechanics Unit 2 (forces): force diagrams, masses on a rod, plates, cables, pulleys, tilted boards, pushed
// blocks, springs, circles and planets. Added to the figure kit by figures.js. DOM-free. The canvas is 320 x 200.
const rad = (d) => (d * Math.PI) / 180;

export function forceKinds({ label, arrow, line, dash, r1 }) {
  const W = 320, sym = { symbol: true };
  const rect = (x, y, w, h, cls = 'qf-acc2', o = 1, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="4"${cls ? ` class="${cls}"` : ''} fill="currentColor" opacity="${o}"${extra}/>`;
  const box = (x, y, w, h, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="4" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"${extra}/>`;
  const dot = (x, y, r = 4, cls = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}"${cls ? ` class="${cls}"` : ''} fill="currentColor"/>`;
  const ring = (x, y, r, w = 2, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="none" stroke="currentColor" stroke-width="${w}"${extra}/>`;
  const arc = (cx, cy, r, a, b, name, o = {}) => { // from angle a to angle b, in degrees, counterclockwise
    const e = (d, m = r) => [cx + m * Math.cos(rad(d)), cy - m * Math.sin(rad(d))], u = e(a), v = e(b), m = e((a + b) / 2, r + (o.gap || 14));
    return `<path d="M${u.map(r1)} A${r},${r} 0 0 0 ${v.map(r1)}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + (name ? label(m[0], m[1] + 4, name, { size: 12, ...o }) : '');
  };
  /** Short marks along a wall or ceiling. */
  const hatch = (x1, y1, x2, y2, dx, dy) => { const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 13); let s = line(x1, y1, x2, y2, 2.2); for (let i = 0; i <= n; i++) { const x = x1 + ((x2 - x1) * i) / n, y = y1 + ((y2 - y1) * i) / n; s += line(x, y, x + dx, y + dy, 1, ' opacity=".6"'); } return s; };
  /** An arrow with its label just past the tip. */
  const force = (x, y, f) => {
    const a = rad(f.deg), ux = Math.cos(a), uy = -Math.sin(a), len = f.len || 50, tx = x + ux * len, ty = y + uy * len, up = Math.abs(ux) < 0.35;
    return arrow(x, y, tx, ty, f.cls || 'qf-net', 3) + (f.label ? label(tx + (f.lx ?? (up ? 9 : ux * 7)), ty + (f.ly ?? (up ? (uy < 0 ? 8 : 2) : uy * 10 + 4)), f.label, { size: 13, anchor: f.anchor || (up || ux > 0 ? 'start' : 'end') }) : '');
  };

  // Force diagrams. One object, or several side by side with `panels`. forces: [{ deg, len, label, cls, off: [dx, dy] }];
  // shape: 'dot' | 'box' | 'person' | 'shuttle' | 'car'; tilt: degrees of the surface; ground; angle: { a, b, label, r }; lines: [{ deg, len }] dashed.
  function fbd(p) {
    const ps = p.panels || [p], w = W / ps.length;
    return ps.map((g, i) => {
      const x = w * (i + 0.5) + (g.dx || 0), y = g.cy || p.cy || 100, t = g.tilt || 0, turn = t ? ` transform="rotate(${-t} ${r1(x)} ${y})"` : '';
      let s = '';
      if (g.ground || t) s += `<g${turn}>${line(x - Math.min(82, w / 2 - 14), y + 16, x + Math.min(82, w / 2 - 14), y + 16, 2)}</g>`;
      for (const l of g.lines || []) s += dash(x, y, x + (l.len || 60) * Math.cos(rad(l.deg)), y - (l.len || 60) * Math.sin(rad(l.deg)));
      if (g.shape === 'box') s += `<g${turn}>${box(x - 23, y - 15, 46, 31)}</g>`;
      else if (g.shape === 'shuttle') s += `<g class="qf-metal"><path d="M${r1(x - 6)},${y + 4} L${r1(x - 15)},${y - 24} Q${r1(x)},${y - 30} ${r1(x + 15)},${y - 24} L${r1(x + 6)},${y + 4} Z" fill="currentColor" opacity=".75"/></g>` + `<g class="qf-pos"><path d="M${r1(x - 7)},${y + 4} a7,7 0 0 0 14,0 Z" fill="currentColor"/></g>`;
      else if (g.shape === 'person') s += `<g class="qf-mut">${dot(x, y - 34, 9)}${line(x, y - 24, x, y + 2, 5)}${line(x, y + 2, x - 8, y + 26, 4)}${line(x, y + 2, x + 8, y + 26, 4)}</g>` + box(x - 26, y + 27, 52, 9);
      else if (g.shape === 'car') s += `<g class="qf-metal"${turn}><path d="M${x - 26},${y + 9} v-12 q0,-4 6,-5 l8,-12 h24 l8,12 q6,1 6,5 v12 Z" fill="currentColor"/></g><g${turn}>${dot(x - 15, y + 10, 6)}${dot(x + 15, y + 10, 6)}</g>`;
      if (g.item) s += label(x, y + 5, g.item, { size: 12, ...(g.sym ? sym : {}) });
      if (g.angle) s += arc(x, y, g.angle.r || 30, g.angle.a, g.angle.b, g.angle.label, g.angle);
      for (const f of g.forces || (p.panels ? [] : [{ deg: 90, len: 50, label: 'N' }, { deg: -90, len: 50, label: 'mg' }])) s += force(x + (f.off?.[0] || 0), y + (f.off?.[1] || 0), f);
      if (!g.shape || g.shape === 'dot') s += dot(x, y, 6);
      return s + (g.title ? label(x, g.ty || 18, g.title, { size: 12, weight: 600, ...sym }) : '') + (g.note ? label(x, 192, g.note, { size: 12, ...sym }) : '');
    }).join('');
  }

  // Masses on a light rod along an x-axis. range: [from, to, step]; masses: [{ x, m: '2.0 kg', r }]; cm: where the balance point is;
  // density: a solid rod that gets heavier to the right (no masses); ends: names under the two ends instead of numbers; zero: name of the origin.
  function rod(p) {
    const [a, b, st] = p.range || [0, 4, 1], X = (x) => 40 + ((x - a) / (b - a)) * 240, y = 96;
    let s = '';
    if (p.density != null) for (let i = 0; i < 24; i++) s += rect(40 + i * 10, y - 11, 10.4, 22, 'qf-acc2', +(0.12 + 0.85 * Math.pow((i + 0.5) / 24, p.density || 0.0001)).toFixed(2), ' stroke="none"').replace('rx="4" ', '');
    else if (p.bar) s += box(X(p.bar[0]), y - 8, X(p.bar[1]) - X(p.bar[0]), 16);
    else s += line(X(a), y, X(b), y, 3.5);
    for (const m of p.masses || (p.density == null ? [{ x: a, m: 'm' }, { x: b, m: 'm' }] : [])) s += dot(X(m.x), y, m.r || 12, m.cls || 'qf-acc2') + label(X(m.x), y - (m.r || 12) - 8, m.m, { size: 13, weight: 600 });
    s += arrow(26, y + 44, 306, y + 44, 'qf-mut', 1.2) + label(308, y + 36, p.unit || 'x (m)', { size: 12, anchor: 'end', ...sym });
    if (p.ends) s += [[a, p.ends[0]], [b, p.ends[1]]].map(([x, t]) => line(X(x), y + 40, X(x), y + 48, 1.4) + label(X(x), y + 62, t, { size: 13 })).join('');
    else for (let x = a; x <= b + 1e-9; x += st) s += line(X(x), y + 40, X(x), y + 48, 1.4) + label(X(x), y + 60, String(+x.toFixed(3)).replace('-', '−'), { size: 11, ...sym });
    if (p.cm != null) { const x = X(p.cm); s += `<path d="M${r1(x)},${y + 13} l-10,18 h20 Z" class="qf-pos" fill="currentColor"/>` + label(x, 36, p.cmLabel || 'center of mass', { size: 12, weight: 600, ...sym }) + dash(x, 42, x, y + 12); }
    if (p.slice != null) { const x = X(p.slice); s += rect(x - 4, y - 15, 8, 30, 'qf-pos') + label(x, y - 22, p.sliceLabel || 'dm', { size: 13, italic: true, ...sym }); }
    return s;
  }

  // A flat shape made of equal squares. cells: [[column, row]] with row 0 at the bottom; cm: [x, y] in squares; parts: [[x, y]] dots at the middles; side: label.
  function plate(p) {
    const cs = p.cells || [[0, 0], [1, 0], [0, 1]], nx = Math.max(...cs.map((c) => c[0])) + 1, ny = Math.max(...cs.map((c) => c[1])) + 1, k = Math.min(210 / nx, 128 / ny, 48), x0 = 70, y0 = 168;
    const P = (x, y) => [x0 + k * x, y0 - k * y];
    let s = cs.map(([i, j]) => `<rect x="${r1(P(i, 0)[0])}" y="${r1(P(0, j + 1)[1])}" width="${r1(k)}" height="${r1(k)}" class="qf-metal" fill="currentColor" fill-opacity=".5" stroke="currentColor" stroke-width="1.2"/>`).join('');
    s += arrow(x0, y0, Math.min(300, x0 + k * nx + 34), y0, 'qf-mut', 1.4) + arrow(x0, y0, x0, Math.max(12, y0 - k * ny - 26), 'qf-mut', 1.4) + label(Math.min(308, x0 + k * nx + 44), y0 + 5, 'x', { italic: true, ...sym }) + label(x0 - 12, Math.max(20, y0 - k * ny - 18), 'y', { italic: true, ...sym });
    if (p.side) s += line(x0, y0 + 11, x0 + k, y0 + 11, 1.2) + line(x0, y0 + 7, x0, y0 + 15, 1.2) + line(x0 + k, y0 + 7, x0 + k, y0 + 15, 1.2) + label(x0 + k / 2, y0 + 26, p.side, { size: 12 });
    for (const q of p.parts || []) s += dot(...P(q[0], q[1]), 4);
    if (p.cm) { const c = P(...p.cm); s += `<g class="qf-pos">${line(c[0] - 8, c[1], c[0] + 8, c[1], 2.6)}${line(c[0], c[1] - 8, c[0], c[1] + 8, 2.6)}</g>` + dash(c[0], c[1], c[0], y0); }
    return s;
  }

  // Something hanging from a knot. cables: [{ deg, to: 'left' | 'right' | 'ceiling', label, ang, lx, ly }], deg counted from +x at the knot.
  // ang: label of the angle between the cable and whatever it is fixed to. load: label; sign: draw a shop sign; arrows: draw the pulls on the knot instead.
  function cables(p) {
    const K = p.knot || [160, 108], cs = p.cables || [{ deg: 180, to: 'left' }, { deg: 50, to: 'ceiling' }], L = p.left ?? 48, Rt = p.right ?? 272, C = 26;
    let s = '';
    const on = (k) => cs.some((c) => c.to === k), wt = on('ceiling') ? C : 8;
    if (on('left')) s += hatch(L, wt, L, 170, -8, 7);
    if (on('right')) s += hatch(Rt, wt, Rt, 170, 8, 7);
    if (on('ceiling')) s += hatch(on('left') ? L : 40, C, on('right') ? Rt : 280, C, 7, -8);
    for (const c of cs) {
      const a = rad(c.deg), ux = Math.cos(a), uy = -Math.sin(a), d = c.to === 'ceiling' ? (C - K[1]) / uy : c.to === 'left' ? (L - K[0]) / ux : (Rt - K[0]) / ux, E = [K[0] + ux * d, K[1] + uy * d];
      s += line(...K, ...E, 2) + dot(...E, 3) + label(K[0] + ux * d * 0.5 + (c.lx ?? (Math.abs(uy) < 0.1 ? 0 : ux > 0 ? 12 : -12)), K[1] + uy * d * 0.5 + (c.ly ?? (Math.abs(uy) < 0.1 ? -8 : 10)), c.label, { size: 14 });
      if (c.ang) { const back = c.deg + 180; s += c.to === 'ceiling' ? (ux > 0 ? arc(...E, 26, 180, back, c.ang, { gap: 18 }) : arc(...E, 26, back, 360, c.ang, { gap: 18 })) : ux < 0 ? arc(...E, 28, 270, back < 270 ? back + 360 : back, c.ang, { gap: 16 }) : arc(...E, 28, back, 270, c.ang, { gap: 16 }); }
    }
    const b = p.sign ? 92 : 42, h = p.sign ? 34 : 34, top = K[1] + 24;
    s += line(K[0], K[1], K[0], top, 2) + box(K[0] - b / 2, top, b, h) + label(K[0], top + h / 2 + 5, p.load || 'W', { size: 14, weight: 600 }) + dot(...K, 3.5);
    return s;
  }

  // Two things joined by a cord over a pulley. mode 'two' (both hang) or 'table' (one on a table). l, r: labels; drop: how far the right one hangs lower;
  // bucket: draw buckets; a: label of the acceleration arrows; forces: true draws T and the weights, with names: { T, wl, wr }; f: friction label on a table.
  function pulley(p) {
    const N = { T: 'T', wl: 'm_{1}g', wr: 'm_{2}g', ...(p.names || {}) };
    const load = (x, y, t, w = 42) => (p.bucket ? `<path d="M${x - w / 2},${y + 8} L${x - w / 2 + 5},${y + 40} H${x + w / 2 - 5} L${x + w / 2},${y + 8} Z" class="qf-metal" fill="currentColor" fill-opacity=".5" stroke="currentColor" stroke-width="1.6"/><path d="M${x - w / 2},${y + 8} Q${x},${y - 14} ${x + w / 2},${y + 8}" fill="none" stroke="currentColor" stroke-width="1.6"/>` : box(x - w / 2, y, w, 36)) + label(x, y + (p.bucket ? 29 : 23), t, { size: 13, weight: 600 });
    if (p.mode === 'table') {
      const top = 92, px = 214, hy = 128, hx = px + 14;
      let s = `<rect x="24" y="${top}" width="176" height="12" class="qf-metal" fill="currentColor" opacity=".7"/>` + line(40, top + 12, 40, 186, 4) + line(186, top + 12, 186, 186, 4) + line(200, top + 4, px, top - 6, 2) + ring(px, top - 6, 14, 2.2) + dot(px, top - 6, 3);
      s += box(70, top - 38, 52, 38) + label(96, top - 14, p.l || 'm_1', { size: 13, weight: 600 }) + line(122, top - 20, px, top - 20, 1.8) + line(hx, top - 6, hx, hy, 1.8) + box(hx - 22, hy, 44, 36) + label(hx, hy + 23, p.r || 'm_2', { size: 13, weight: 600 });
      if (p.forces) s += arrow(122, top - 20, 168, top - 20, 'qf-acc', 3) + label(146, top - 28, N.T, {}) + arrow(hx, hy, hx, hy - 34, 'qf-acc', 3) + label(hx + 9, hy - 18, N.T, { anchor: 'start' }) + arrow(hx, hy + 36, hx, hy + 66, 'qf-neg', 3) + label(hx + 10, hy + 62, N.wr, { anchor: 'start' });
      if (p.f) s += arrow(70, top - 6, 32, top - 6, 'qf-pos', 3) + label(44, top - 14, p.f, {});
      if (p.a) s += arrow(74, top - 50, 118, top - 50, 'qf-mut', 2) + label(126, top - 46, p.a, { anchor: 'start', size: 12 }) + arrow(hx + 34, hy + 2, hx + 34, hy + 38, 'qf-mut', 2) + label(hx + 42, hy + 26, p.a, { anchor: 'start', size: 12 });
      return s;
    }
    const cx = 160, cy = 42, R = 24, d = p.drop ?? 22, yl = 110 - d / 2, yr = 110 + d / 2;
    let s = hatch(124, 8, 196, 8, 6, -6) + line(cx, 8, cx, cy, 2.4) + ring(cx, cy, R, 2.4) + dot(cx, cy, 3.5) + line(cx - R, cy, cx - R, yl - (p.bucket ? 3 : 0), 1.8) + line(cx + R, cy, cx + R, yr - (p.bucket ? 3 : 0), 1.8) + load(cx - R, yl, p.l || 'm_1') + load(cx + R, yr, p.r || 'm_2');
    if (p.forces) s += [[cx - R, yl, N.wl, -1], [cx + R, yr, N.wr, 1]].map(([x, y, t, k]) => arrow(x, y - (p.bucket ? 3 : 0), x, y - 36, 'qf-acc', 3) + label(x + k * 9, y - 22, N.T, { anchor: k > 0 ? 'start' : 'end' }) + arrow(x, y + 38, x, Math.min(196, y + 74), 'qf-neg', 3) + label(x + k * 10, Math.min(194, y + 66), t, { anchor: k > 0 ? 'start' : 'end' })).join('');
    if (p.a) s += arrow(cx - R - 44, yl + 38, cx - R - 44, yl + 2, 'qf-mut', 2) + label(cx - R - 54, yl + 24, p.a, { size: 12, anchor: 'end' }) + arrow(cx + R + 44, yr + 2, cx + R + 44, yr + 38, 'qf-mut', 2) + label(cx + R + 54, yr + 24, p.a, { size: 12, anchor: 'start' });
    return s;
  }

  // Something on a thin tilted tray or board. deg; item: what is on it; theta: angle label; v: arrow down the board; forces: [{ dir: 'N' | 'f' | 'w' | 'down', label, len }].
  function board(p) {
    const A = p.deg || 22, a = rad(A), x1 = 276, y1 = 166, len = 236, at = (d, up = 0) => [x1 - d * Math.cos(a) - up * Math.sin(a) * -1, y1 - d * Math.sin(a) - up * Math.cos(a)];
    const turn = (x, y) => ` transform="rotate(${r1(A)} ${r1(x)} ${r1(y)})"`, m = at(len / 2, 3), c = at(p.at || 138, 22);
    let s = line(20, y1 + 5, 304, y1 + 5, 2) + `<rect x="${r1(m[0] - len / 2)}" y="${r1(m[1] - 4)}" width="${len}" height="8" rx="3" class="qf-acc" fill="currentColor" opacity=".75"${turn(...m)}/>`;
    s += box(c[0] - 27, c[1] - 13, 54, 27, turn(...c)) + (p.item ? `<g${turn(...c)}>${label(c[0], c[1] + 5, p.item, { size: 12, ...(p.itemSym ? sym : {}) })}</g>` : '');
    s += arc(x1, y1 + 4, 48, 180 - A, 180, p.theta || 'θ', { gap: 13, italic: true });
    const dirs = { N: 90 - A, f: 180 - A, down: -A, w: -90 };
    for (const f of p.forces || []) s += force(c[0], c[1], { deg: dirs[f.dir], len: f.len || 52, label: f.label, cls: f.cls || { N: 'qf-acc2', f: 'qf-pos', w: 'qf-neg', down: 'qf-net' }[f.dir] });
    if (p.v) { const u = at((p.at || 138) - 36, 44), v = at((p.at || 138) - 84, 44); s += arrow(...u, ...v, 'qf-net', 3) + label(v[0] + 4, v[1] - 8, p.v, { italic: true, anchor: 'start' }); }
    return s;
  }

  // Blocks in a row, pushed from the left. blocks: [{ w, h, label }]; F: label of the push; by: 'tug' draws a tugboat on water;
  // apart: pull the blocks apart and draw the two forces where they touch, names: [on the left one, on the right one]; a: acceleration label; f: friction labels.
  function push(p) {
    const bs = p.blocks || [{ w: 60, h: 50, label: 'A' }, { w: 80, h: 64, label: 'B' }], fl = 142, gap = p.apart ? 74 : 0, tot = bs.reduce((s, b) => s + b.w, 0) + gap * (bs.length - 1), tug = p.by === 'tug', x0 = tug ? Math.max(96, 178 - tot / 2 + 20) : Math.max(84, 182 - tot / 2);
    let x = x0, s = '';
    const at = bs.map((b) => { const q = x; x += b.w + gap; return q; });
    s += tug ? `<rect x="8" y="${fl - 6}" width="304" height="34" class="qf-neg" fill="currentColor" opacity=".22"/>` : line(16, fl, 306, fl, 2);
    bs.forEach((b, i) => { s += tug ? `<path d="M${at[i]},${fl - b.h} h${b.w} v${b.h - 8} q0,12 -12,12 h${24 - b.w} q-12,0 -12,-12 Z" class="qf-metal" fill="currentColor" fill-opacity=".75" stroke="currentColor" stroke-width="1.6"/>` : box(at[i], fl - b.h, b.w, b.h); s += label(at[i] + b.w / 2, fl - b.h / 2 + 4, b.label, { size: 13, weight: 600 }); });
    if (tug) { const t = x0 - 78; s += `<g class="qf-pos"><path d="M${t},${fl - 22} h76 v10 q-2,14 -14,14 h-46 q-12,0 -16,-12 Z" fill="currentColor"/></g>` + `<g class="qf-metal"><rect x="${t + 22}" y="${fl - 46}" width="30" height="24" rx="3" fill="currentColor"/><rect x="${t + 8}" y="${fl - 44}" width="9" height="22" fill="currentColor"/></g><g class="qf-neg"><rect x="${t + 28}" y="${fl - 40}" width="18" height="10" rx="2" fill="currentColor" opacity=".7"/></g>`; }
    if (p.F) s += arrow(x0 - 58, fl - bs[0].h / 2, x0 - 4, fl - bs[0].h / 2, 'qf-net', 3.4) + label(x0 - 36, fl - bs[0].h / 2 - 9, p.F, {});
    if (p.apart) { const n = p.names || ['', ''], xa = at[0] + bs[0].w, xb = at[1], y = fl - Math.max(48, Math.min(bs[0].h, bs[1].h)) / 2; s += arrow(xa + 44, y + 12, xa + 2, y + 12, 'qf-pos', 3.4) + label(xa + 30, Math.max(y + 31, fl + 18), n[0], {}) + arrow(xb - 44, y - 12, xb - 2, y - 12, 'qf-neg', 3.4) + label(xb - 30, y - 21, n[1], {}); }
    if (p.a) s += arrow(x0 + tot / 2 - 24, 36, x0 + tot / 2 + 24, 36, 'qf-mut', 2) + label(x0 + tot / 2 + 32, 40, p.a, { size: 12, anchor: 'start' });
    if (p.note) s += label(160, 190, p.note, { size: 12, ...sym });
    return s;
  }

  // A block hanging from springs. mode 'one' | 'side' (two side by side) | 'line' (one below the other); k: spring labels; m: block label; x: label of the stretch; forces: [up label, down label].
  function springs(p) {
    const zig = (x, a, b) => { const n = 7, h = b - a - 12; let d = `M${x},${a} v6`; for (let i = 0; i < n * 2; i++) d += ` L${x + (i % 2 ? -8 : 8)},${r1(a + 6 + (h * (i + 0.5)) / (n * 2))}`; return `<path d="${d} L${x},${r1(b - 6)} V${r1(b)}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`; };
    const k = p.k || ['k'], cx = 150, top = 20, b = p.mode === 'line' ? 142 : 112;
    let s = hatch(96, top, 204, top, 7, -8);
    if (p.mode === 'side') s += zig(cx - 24, top, b) + zig(cx + 24, top, b) + label(cx - 42, 72, k[0], { anchor: 'end' }) + label(cx + 42, 72, k[1] || k[0], { anchor: 'start' });
    else if (p.mode === 'line') s += zig(cx, top, 80) + dot(cx, 80, 3.4) + zig(cx, 80, b) + label(cx + 18, 54, k[0], { anchor: 'start' }) + label(cx + 18, 116, k[1] || k[0], { anchor: 'start' });
    else s += zig(cx, top, b) + label(cx + (p.forces ? -18 : 18), 62, k[0], { anchor: p.forces ? 'end' : 'start' });
    s += box(cx - 34, b, 68, 34) + label(cx, b + 22, p.m || 'm', { size: 13, weight: 600 });
    if (p.x) s += dash(60, b - 26, cx - 12, b - 26) + dash(60, b, cx - 34, b) + line(74, b - 26, 74, b, 1.4) + label(64, b - 8, p.x, { italic: true, anchor: 'end' });
    if (p.forces) s += arrow(cx + 24, b + 2, cx + 24, b - 34, 'qf-acc', 3) + label(cx + 34, b - 22, p.forces[0], { anchor: 'start' }) + arrow(cx + 24, b + 32, cx + 24, Math.min(b + 66, 196), 'qf-neg', 3) + label(cx + 34, Math.min(b + 60, 192), p.forces[1], { anchor: 'start' });
    return s;
  }

  // Something moving in a circle. R: size; at: angle in degrees; item: 'ball' | 'car' | 'sat'; cord: draw the string; center: 'planet' | 'dot' | 'none';
  // arrows: [{ dir: 'in' | 'out' | 'tan' | 'back' | degrees, len, label, cls }]; rl: radius label; also: [{ R, at, label }] more orbits; name: label of the item; planet: its label; wheel: a wheel on a road, with roll: the word for its arrow.
  function circle(p) {
    const cx = p.cx || 160, cy = 100, R = p.R || 72, th = p.at ?? 40, at = (d, q) => [cx + q * Math.cos(rad(d)), cy - q * Math.sin(rad(d))], [x, y] = at(th, R);
    let s = p.wheel ? ring(cx, cy, R, 7, ' opacity=".35"') + ring(cx, cy, R + 4, 1.4) + [20, 65, 110, 155].map((d) => line(...at(d, R), ...at(d + 180, R), 1, ' opacity=".35"')).join('') + line(24, cy + R + 8, 296, cy + R + 8, 2) + (p.roll ? arrow(236, 60, 292, 60, 'qf-net', 2.4) + label(264, 48, p.roll, { size: 12 }) : '') : ring(cx, cy, R, p.track ? 14 : 1.6, p.track ? ' opacity=".18"' : ' stroke-dasharray="5 5" opacity=".7"');
    for (const o of p.also || []) { const q = at(o.at, o.R); s += ring(cx, cy, o.R, 1.6, ' stroke-dasharray="5 5" opacity=".7"') + dot(...q, 6, 'qf-acc2') + label(q[0] + (o.lx ?? 10), q[1] + (o.ly ?? -8), o.label, { size: 12, anchor: o.anchor || 'start' }); }
    if (p.center === 'planet') s += `<g class="qf-neg">${dot(cx, cy, p.pr || 22)}</g>` + (p.planet ? label(cx, cy + 5, p.planet, { size: 13, weight: 650, cls: 'qf-on' }) : ''); else if (p.center !== 'none') s += dot(cx, cy, 3.5);
    if (p.cord) s += line(cx, cy, x, y, 1.8);
    if (p.rl) { const m = p.cord ? at(th, R / 2) : null, e = at(p.ra ?? 200, R); if (m) s += label(m[0] + 10, m[1] + 14, p.rl, { italic: true }); else { const v = at(p.ra ?? 200, R / 2); s += dash(cx, cy, ...e) + label(v[0], v[1] - 7, p.rl, { italic: true }); } }
    const dirs = { in: th + 180, out: th, tan: th + 90, back: th - 90 };
    const body = p.item === 'car' ? `<g class="qf-acc2"><rect x="${r1(x - 8)}" y="${r1(y - 14)}" width="16" height="28" rx="5" fill="currentColor" transform="rotate(${-th} ${r1(x)} ${r1(y)})"/></g>` : dot(x, y, 8, 'qf-acc2');
    s += body;
    for (const f of p.arrows || []) s += force(x, y, { ...f, deg: typeof f.dir === 'string' ? dirs[f.dir] : f.dir });
    if (p.name) s += label(x + (p.nx ?? 13), y + (p.ny ?? 4), p.name, { size: 12, anchor: p.na || 'start' });
    for (const m of p.marks || []) { const q = at(m[0], R); s += dot(...q, 5) + label(q[0] + (m[2] || 0), q[1] + (m[3] ?? -10), m[1], { size: 13, weight: 600 }); }
    return s;
  }

  // A ball on a string moving in a level circle. theta: angle label; L: string label; r: radius label; forces: draw the pull of the string and the weight, names: [T, mg].
  function cone(p) {
    const ax = 150, ay = 22, bx = 222, by = 126, n = p.names || ['T', 'mg'];
    let s = hatch(118, ay, 182, ay, 7, -8) + dash(ax, ay, ax, by) + `<ellipse cx="${ax}" cy="${by}" rx="${bx - ax}" ry="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 5" opacity=".7"/>` + line(ax, ay, bx, by, 2) + arc(ax, ay, 40, 270, 270 + (Math.atan2(bx - ax, by - ay) * 180) / Math.PI, p.theta || 'θ', { gap: 14, italic: true });
    if (p.L) s += label((ax + bx) / 2 + 14, (ay + by) / 2 - 2, p.L, { italic: true, anchor: 'start' });
    if (p.r) s += line(ax, by, bx, by, 1.2) + label((ax + bx) / 2, by + 30, p.r, { italic: true });
    if (p.forces) { const a = Math.atan2(by - ay, ax - bx), u = 60; s += arrow(bx, by, bx + u * Math.cos(a), by - u * Math.sin(a), 'qf-acc', 3) + label(bx + u * Math.cos(a) + 22, by - u * Math.sin(a) + 12, n[0], {}) + arrow(bx, by, bx, by + 50, 'qf-neg', 3) + label(bx + 9, by + 48, n[1], { anchor: 'start' }); if (p.net) s += arrow(bx, by, bx - 40, by, 'qf-net', 3) + label(bx - 24, by - 8, p.net, { size: 12 }); }
    return s + dot(bx, by, 9, 'qf-acc2');
  }

  // A planet with something above it (R, h labels), or two bodies pulling on each other with `two`: [label, label], d: distance label, F: label of both pulls.
  function planet(p) {
    if (p.two) { const y = 92, [a, b] = [78, 242]; return `<g class="qf-neg">${dot(a, y, 26)}</g><g class="qf-acc2">${dot(b, y, 17)}</g>` + label(a, y + 5, p.two[0], { cls: 'qf-on', weight: 650 }) + label(b, y + 5, p.two[1], { cls: 'qf-on', weight: 650 }) + (p.F ? arrow(a + 28, y, a + 70, y, 'qf-net', 3) + label(a + 52, y - 10, p.F, {}) + arrow(b - 19, y, b - 61, y, 'qf-net', 3) + label(b - 42, y - 10, p.F, {}) : '') + line(a, 146, b, 146, 1.2) + line(a, 140, a, 152, 1.2) + line(b, 140, b, 152, 1.2) + label(160, 166, p.d || 'r', { italic: true }); }
    const R = p.pr || 62, hh = p.hpx || 62, cx = p.pr ? 160 - hh / 2 : 118, cy = 112, x = cx + R + hh; // pr and hpx: sizes on the canvas
    let s = `<g class="qf-neg"><circle cx="${cx}" cy="${cy}" r="${R}" fill="currentColor" opacity=".35"/></g>` + ring(cx, cy, R, 1.8) + dot(cx, cy, 3.5);
    if (p.inside != null) { const q = R * p.inside; return s + ring(cx, cy, q, 1.4, ' stroke-dasharray="4 4"') + dot(cx + q, cy, 6, 'qf-acc2') + line(cx, cy, cx + q, cy, 1.4) + label(cx + q / 2, cy - 7, p.r || 'r', { italic: true }) + line(cx, cy, cx - R * 0.71, cy - R * 0.71, 1.4) + label(cx - R * 0.71 - 8, cy - R * 0.71 - 4, p.R || 'R', { italic: true }) + (p.note ? label(202, 60, p.note, { size: 12, anchor: 'start', ...sym }) : ''); }
    s += line(cx, cy, cx + R, cy, 1.6) + label(cx + R / 2, cy - 8, p.R || 'R', { italic: true }) + dash(cx + R, cy, x, cy) + dot(x, cy, 6, 'qf-acc2') + label(cx + R + hh / 2, cy - 8, p.h || 'h', { italic: true }) + (p.item ? label(x, cy - 14, p.item, { size: 12, ...sym }) : '');
    if (p.sum) s += line(cx, cy + 76, x, cy + 76, 1.2) + line(cx, cy + 71, cx, cy + 81, 1.2) + line(x, cy + 71, x, cy + 81, 1.2) + label((cx + x) / 2, cy + 72, p.sum, { italic: true, ...sym });
    return s;
  }

  return { fbd, rod, plate, cables, pulley, board, push, springs, circle, cone, planet };
}
