// Drawings for Mechanics Unit 5 (rotation): wheels and belts, a rolling wheel, shapes seen along their axis, beams, rods that
// swing down, and the "two-step" machines (blocks on strings around a heavy disk). Added to the figure kit by figures.js.
// DOM-free. The canvas is 320 x 200 (or `tall`). Angles are in degrees, counted counterclockwise from the right.
const rad = (d) => (d * Math.PI) / 180;

export function rotationKinds({ label, arrow, line, dash, r1 }) {
  const sym = { symbol: true };
  const at = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  const box = (x, y, w, h, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="4" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"${extra}/>`;
  const dot = (x, y, r = 4, cls = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${cls ? ` class="${cls}"` : ''} fill="currentColor"/>`;
  const ring = (x, y, r, w = 2, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="none" stroke="currentColor" stroke-width="${w}"${extra}/>`;
  const plate = (x, y, r, o = 0.3) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" class="qf-metal" fill="currentColor" fill-opacity="${o}" stroke="currentColor" stroke-width="1.8"/>`;
  const hatch = (x1, y, x2, up = -8) => { let s = line(x1, y, x2, y, 2.2); for (let x = x1 + 5; x < x2; x += 12) s += line(x, y, x + 6, y + up, 1, ' opacity=".6"'); return s; };
  const faded = (s, on) => (on ? `<g opacity=".22">${s}</g>` : s);
  /** A curved arrow around (cx, cy) from angle a to angle b. b > a turns counterclockwise. */
  const turn = (cx, cy, r, a, b, cls = 'qf-net', w = 3) => {
    const sg = Math.sign(b - a) || 1, hd = 8 + w, back = ((hd * 0.8) / r) * 57.3, u = at(cx, cy, r, a), v = at(cx, cy, r, b - sg * back), tip = at(cx, cy, r, b), d = rad(b - sg * back * 0.5 + sg * 90);
    const p = (k) => `${r1(tip[0] - hd * Math.cos(d + k))},${r1(tip[1] + hd * Math.sin(d + k))}`;
    return `<g class="${cls}"><path d="M${u.map(r1)} A${r1(r)},${r1(r)} 0 ${Math.abs(b - sg * back - a) > 180 ? 1 : 0} ${sg > 0 ? 0 : 1} ${v.map(r1)}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/><path d="M${tip.map(r1)} L${p(0.45)} L${p(-0.45)} Z" fill="currentColor"/></g>`;
  };
  const arcMark = (cx, cy, r, a, b, t, gap = 13) => { const u = at(cx, cy, r, a), v = at(cx, cy, r, b), m = at(cx, cy, r + gap, (a + b) / 2); return `<path d="M${u.map(r1)} A${r},${r} 0 0 0 ${v.map(r1)}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + (t ? label(m[0], m[1] + 4, t, { size: 12 }) : ''); };
  /** An arrow from (x, y) with its label just past the tip. f: { deg, len, label, cls, lx, ly, anchor }. */
  const force = (x, y, f) => {
    const a = rad(f.deg), ux = Math.cos(a), uy = -Math.sin(a), len = f.len || 46, tx = x + ux * len, ty = y + uy * len, up = Math.abs(ux) < 0.35;
    return arrow(x, y, tx, ty, f.cls || 'qf-net', 3) + (f.label ? label(tx + (f.lx ?? (up ? 9 : ux * 7)), ty + (f.ly ?? (up ? (uy < 0 ? 8 : 2) : uy * 10 + 4)), f.label, { size: 13, anchor: f.anchor || (up || ux > 0 ? 'start' : 'end') }) : '');
  };
  const span = (x1, x2, y, t, below = true) => line(x1, y, x2, y, 1.2) + line(x1, y - 5, x1, y + 5, 1.2) + line(x2, y - 5, x2, y + 5, 1.2) + (t ? label((x1 + x2) / 2, y + (below ? 16 : -8), t, { size: 12, italic: t.length < 3 }) : '');

  // Disks and wheels. disks: [{ cx, cy, R, name: under the disk, rl: radius label, ra: its angle, turn: 'ccw' | 'cw', tl, tr: [from, to], hub: label at the middle,
  //   pts: [{ at, q: how far out (0 to 1), label, lx, ly, arrows: [{ deg | 'tan', len, label, cls }] }] }];
  // belt: a belt around the first two; ground: y of a road; frame: join the wheels like an old bicycle; go: label of the way it moves; spokes: draw spokes.
  function wheels(p) {
    const ds = (p.disks || [{ cx: 104, R: 56 }, { cx: 236, R: 26 }]).map((d) => ({ cy: 100, ...d }));
    let s = '';
    if (p.ground) s += line(14, p.ground, 306, p.ground, 2);
    if (p.belt) { const [a, b] = ds, d = Math.hypot(b.cx - a.cx, b.cy - a.cy), f = (Math.acos((a.R - b.R) / d) * 180) / Math.PI; for (const k of [f, -f]) s += line(...at(a.cx, a.cy, a.R + 2.5, k), ...at(b.cx, b.cy, b.R + 2.5, k), 3); s += ring(a.cx, a.cy, a.R + 2.5, 3, ' opacity=".55"') + ring(b.cx, b.cy, b.R + 2.5, 3, ' opacity=".55"'); }
    for (const d of ds) {
      const cy = d.cy ?? 100;
      s += plate(d.cx, cy, d.R, p.spokes ? 0.08 : 0.3);
      if (p.spokes) for (let k = 0; k < 4; k++) s += line(...at(d.cx, cy, d.R, 45 * k + 22), ...at(d.cx, cy, d.R, 45 * k + 202), 1, ' opacity=".45"');
      s += dot(d.cx, cy, 4);
      if (d.rl) { const a = d.ra ?? 90, e = at(d.cx, cy, d.R, a), m = at(d.cx, cy, d.R * 0.55, a); s += line(d.cx, cy, ...e, 1.5) + label(m[0] + (d.rx ?? 10), m[1] + (d.ry ?? 4), d.rl, { italic: true }); }
      if (d.turn) { const [a, b] = d.tr || (d.turn === 'ccw' ? [35, 125] : [125, 35]), r = d.R + (p.belt ? 13 : 11), m = at(d.cx, cy, r + 13, (a + b) / 2); s += turn(d.cx, cy, r, a, b, d.tc || 'qf-net') + (d.tl ? label(m[0] + (d.tx || 0), m[1] + (d.ty ?? 4), d.tl, { size: 13, anchor: Math.cos(rad((a + b) / 2)) < -0.5 ? 'end' : Math.cos(rad((a + b) / 2)) > 0.5 ? 'start' : 'middle' }) : ''); }
      for (const q of d.pts || []) {
        const [x, y] = at(d.cx, cy, d.R * (q.q ?? 1), q.at), o = q.out ?? 13, e = at(d.cx, cy, d.R * (q.q ?? 1) + o, q.at);
        if (q.line) s += line(d.cx, cy, x, y, 1.4, ' opacity=".7"');
        for (const f of q.arrows || []) s += force(x, y, { ...f, deg: f.deg === 'tan' ? q.at + 90 : f.deg === 'back' ? q.at - 90 : f.deg === 'in' ? q.at + 180 : f.deg });
        s += dot(x, y, q.r || 4.6, q.cls || '') + (q.label ? label(e[0] + (q.lx || 0), e[1] + 5 + (q.ly || 0), q.label, { size: 13, weight: 650 }) : '');
      }
      if (d.name) s += label(d.cx, (p.ground || cy + d.R) + (p.belt ? 20 : 18), d.name, { size: 12, weight: 600 });
    }
    if (p.frame) { const [a, b] = ds, big = a.R > b.R ? a : b, sm = a.R > b.R ? b : a, k = Math.sign(sm.cx - big.cx), top = big.cy - big.R - 16; s += `<path d="M${big.cx},${big.cy} L${big.cx},${top} M${big.cx - 12},${top - 2} h24 M${big.cx},${top + 8} Q${big.cx + k * (big.R + 10)},${top + 6} ${sm.cx},${sm.cy} M${big.cx + k * 18},${top + 8} h${k * 24}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`; }
    if (p.go) { const k = p.go === 'left' ? -1 : 1, x = p.gx ?? 258, y = p.gy ?? 36; s += arrow(x - k * 28, y, x + k * 28, y, 'qf-acc2', 3) + (p.gl ? label(x, y - 10, p.gl, { size: 12, ...(p.gl.length > 2 ? sym : {}) }) : ''); }
    return s;
  }

  // One wheel that rolls along a road. layer: 'slide' (every point moves with the center), 'spin' (only turning), 'sum' (both), or none;
  // dir: 1 right, -1 left; pts: which of top, front, back, center, bottom; names: label of each arrow; marks: names of the points;
  // turn: draw the spin; f: { dir, label } friction at the road; slip: { dir, label } how the bottom would slide; push: { dir, label } on the axle; parts: show slide and spin dashed.
  function roll(p) {
    const g = 168, R = p.R || 58, cx = p.cx || 160, cy = g - R, k = p.dir || 1, u = p.u || 38, N = p.names || {}, M = p.marks || {};
    const P = { top: [cx, cy - R], front: [cx + k * R, cy], back: [cx - k * R, cy], center: [cx, cy], bottom: [cx, g] };
    const sl = [k * u, 0], sp = { top: [k * u, 0], front: [0, u], back: [0, -u], center: [0, 0], bottom: [-k * u, 0] };
    let s = line(14, g, 306, g, 2) + plate(cx, cy, R, 0.14);
    for (let i = 0; i < 4; i++) s += line(...at(cx, cy, R, 45 * i + 22), ...at(cx, cy, R, 45 * i + 202), 1, ' opacity=".35"');
    if (p.turn) { s += turn(cx, cy, R * 0.42, k > 0 ? 160 : 20, k > 0 ? 20 : 160, 'qf-acc2') + (p.tl ? label(cx, cy + 20, p.tl, { size: 13 }) : ''); }
    for (const n of p.layer ? p.pts || ['top', 'front', 'center', 'bottom'] : []) {
      const [x, y] = P[n], v = p.layer === 'slide' ? sl : p.layer === 'spin' ? sp[n] : [sl[0] + sp[n][0], sl[1] + sp[n][1]], L = Math.hypot(...v);
      if (p.parts && p.layer === 'sum' && n !== 'center') s += arrow(x, y, x + sl[0], y + sl[1], 'qf-mut', 2) + (n === 'top' ? '' : arrow(x + sl[0], y + sl[1], x + sl[0] + sp[n][0], y + sl[1] + sp[n][1], 'qf-mut', 2));
      if (L > 1) s += arrow(x, y, x + v[0], y + v[1], p.layer === 'slide' ? 'qf-acc' : p.layer === 'spin' ? 'qf-pos' : 'qf-net', 3.2);
      s += dot(x, y, 4.6);
      if (N[n]) s += L > 1 ? label(x + v[0] + (v[0] ? Math.sign(v[0]) * 7 : k * 8), y + v[1] + (n === 'bottom' ? 18 : Math.abs(v[1]) > 1 ? 8 : 4), N[n], { size: 13, anchor: (v[0] || k) > 0 ? 'start' : 'end' }) : label(x, n === 'bottom' ? g + 19 : y - 10, N[n], { size: 13 });
    }
    for (const [n, t] of Object.entries(M)) { const [x, y] = P[n], o = { top: [0, -11], front: [k * 12, 5], back: [-k * 12, 5], center: [-10, -8], bottom: [0, 19] }[n]; s += dot(x, y, 4.6) + label(x + o[0], y + o[1], t, { size: 14, weight: 650 }); }
    if (p.slip) s += dash(cx, g + 11, cx + p.slip.dir * 46, g + 11) + arrow(cx + p.slip.dir * 40, g + 11, cx + p.slip.dir * 54, g + 11, 'qf-mut', 2) + label(cx + p.slip.dir * 62, g + 16, p.slip.label || '', { size: 12, anchor: p.slip.dir > 0 ? 'start' : 'end', ...sym });
    if (p.f) s += arrow(cx, g - 1, cx + p.f.dir * 62, g - 1, 'qf-pos', 4) + label(cx + p.f.dir * 66, g - 9, p.f.label || 'f', { size: 13, anchor: p.f.dir > 0 ? 'start' : 'end' });
    if (p.push) s += arrow(cx, cy, cx + p.push.dir * (R + 34), cy, 'qf-acc', 3.4) + dot(cx, cy, 4) + label(cx + p.push.dir * (R + 41), cy + 5, p.push.label, { size: 13, anchor: p.push.dir > 0 ? 'start' : 'end' });
    if (p.go) s += arrow(cx - k * 26, 22, cx + k * 26, 22, 'qf-acc2', 3) + label(cx + k * 34, 26, p.go, { size: 12, anchor: k > 0 ? 'start' : 'end', ...(p.go.length > 2 ? sym : {}) });
    return s;
  }

  // Shapes seen along the axis they turn around. panels: [{ shape: 'hoop' | 'disk' | 'sphere' | 'rod' | 'spokes' | 'points', R, n: how many spokes, pts: [[x, y, r, label]] (in units of R),
  //   joins: [[i, j]] light bars between points (or 'axis' to each point), ax: [x, y] the axis (in units of R), d: label of its distance, rl: radius label, name, title }].
  function shapes(p) {
    const ps = p.panels || [{ shape: 'hoop' }, { shape: 'disk' }], W = 320 / ps.length;
    return ps.map((g, i) => {
      const cx = W * (i + 0.5) + (g.dx || 0), cy = g.cy || p.cy || 100, R = g.R || Math.min(56, W / 2 - 18), ax = g.ax || [0, 0], ox = cx + ax[0] * R, oy = cy - ax[1] * R;
      let s = '';
      if (g.shape === 'hoop' || g.shape === 'spokes') s += ring(cx, cy, R, 7, ' class="qf-metal" opacity=".8"');
      if (g.shape === 'disk') s += plate(cx, cy, R, 0.42);
      if (g.shape === 'sphere') s += plate(cx, cy, R, 0.42) + `<ellipse cx="${r1(cx)}" cy="${cy}" rx="${r1(R)}" ry="${r1(R * 0.28)}" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"/>`;
      if (g.shape === 'spokes') for (let k = 0; k < (g.n || 3); k++) s += `<g class="qf-metal">${line(cx, cy, ...at(cx, cy, R - 2, 90 + (360 * k) / (g.n || 3)), 6)}</g>`;
      if (g.shape === 'rod') s += box(cx - R, cy - 6, 2 * R, 12);
      if (g.shape === 'points') {
        const P = (q) => [cx + q[0] * R, cy - q[1] * R], ps2 = g.pts || [[-1, 0, 9], [1, 0, 9]];
        for (const [a, b] of g.joins || []) s += line(...(a === 'axis' ? [ox, oy] : P(ps2[a])), ...P(ps2[b]), 2.4, ' opacity=".7"');
        for (const q of ps2) { const [x, y] = P(q); s += dot(x, y, q[2] || 9, 'qf-acc2') + (q[3] ? label(x + (q[4] ?? 0), y + (q[5] ?? -(q[2] || 9) - 6), q[3], { size: 13 }) : ''); }
      }
      if (g.slice) s += `<rect x="${r1(cx - R + 2 * R * g.slice - 4)}" y="${cy - 10}" width="8" height="20" class="qf-pos" fill="currentColor"/>` + label(cx - R + 2 * R * g.slice, cy - 17, 'dm', { size: 13, italic: true, ...sym });
      if (g.d) { s += line(cx, cy, ox, oy, 1.6, ' stroke-dasharray="5 4"') + dot(cx, cy, 3.2) + label((cx + ox) / 2 + (ax[0] ? 0 : 10), (cy + oy) / 2 + (ax[0] ? -9 : 4), g.d, { size: 13, italic: true }); }
      if (g.rl) { const e = at(cx, cy, R, g.ra ?? 35); s += line(cx, cy, ...e, 1.5) + label((cx + e[0]) / 2 - 2, (cy + e[1]) / 2 - 7, g.rl, { size: 13, italic: true }); }
      s += `<g class="qf-pos">${ring(ox, oy, 6.5, 2)}${dot(ox, oy, 2.6)}</g>`;
      if (g.ext) s += force(ox, oy, g.ext);
      return s + (g.title ? label(W * (i + 0.5), 18, g.title, { size: 13, weight: 600, ...(g.sym ? sym : {}) }) : '') + (g.name ? label(W * (i + 0.5), p.ny || 186, g.name, { size: 12, ...(g.sym === false ? {} : sym) }) : '');
    }).join('');
  }

  // A beam or board seen from the side. Places along it go from 0 (left end) to 1 (right end).
  // sup: [{ x, kind: 'pivot' | 'hinge' | 'cord' | 'cut' | 'slant' (a cord up to a wall on the left), label, deg, ang }]; wedge: thin at the left, thick at the right;
  // loads: [{ x, label, w, h, r: a round one, under: hang it below }]; forces: [{ x, deg, len, label, cls, y }]; dims: [{ a, b, label, row }]; turn: { x, cw, label }; m: label on the beam; cm: mark; lever: { a, b, label } a line on the beam; angs: [{ x, a, b, label }] angle marks.
  function beam(p) {
    const x0 = p.x0 ?? 44, L = p.len || 232, y = p.y || 104, h = p.h || 12, X = (u) => x0 + u * L;
    let s = '';
    for (const q of p.sup || []) {
      const x = X(q.x);
      if (q.kind === 'pivot') s += `<path d="M${r1(x)},${y + h / 2} l-13,26 h26 Z" class="qf-metal" fill="currentColor" stroke="currentColor" stroke-width="1.2"/>` + line(x - 26, y + h / 2 + 26, x + 26, y + h / 2 + 26, 2);
      if (q.kind === 'hinge') { const a = (p.sup || []).some((z) => z.kind === 'slant') ? 8 : y - 70; for (let k = a + 4; k < y + 52; k += 12) s += line(x - 8, k, x - 16, k + 8, 1, ' opacity=".6"'); s += line(x - 8, a, x - 8, y + 58, 2.4); }
      if (q.kind === 'cord' || q.kind === 'cut') { const b = y - h / 2, t = 26; s += hatch(x - 20, t, x + 20); s += q.kind === 'cord' ? line(x, t, x, b, 2) : line(x, t, x, t + 18, 2) + `<path d="M${r1(x - 7)},${t + 16} l14,10 M${r1(x + 7)},${t + 16} l-14,10" stroke="currentColor" stroke-width="2" class="qf-pos" fill="none"/>`; if (q.label) s += label(x + (q.lx ?? 9), (t + b) / 2 + 4, q.label, { size: 13, anchor: (q.lx ?? 9) < 0 ? 'end' : 'start' }); }
      if (q.kind === 'slant') { const a = rad(q.deg || 30), wall = x0 - 8, d = (x - wall) / Math.cos(a), b = y - h / 2, e = [wall, b - d * Math.sin(a)]; s += line(x, b, ...e, 2) + dot(...e, 3) + arcMark(x, b, 34, 180 - (q.deg || 30), 180, q.ang || '', 17) + (q.label ? label((x + e[0]) / 2 + 4, (b + e[1]) / 2 - 9, q.label, { size: 13 }) : ''); }
    }
    s += p.wedge ? `<path d="M${X(0)},${y + h / 2} V${y + h / 2 - (p.wa || 3)} L${r1(X(1))},${y + h / 2 - (p.wh || 34)} V${y + h / 2} Z" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"/>` : box(x0, y - h / 2, L, h);
    if ((p.sup || []).some((q) => q.kind === 'hinge')) s += dot(x0 + 4, y, 4.5);
    if (p.ends) s += label(x0 - 12, y + 5, p.ends[0], { size: 14, weight: 650 }) + label(x0 + L + 13, y + 5, p.ends[1], { size: 14, weight: 650 });
    if (p.m) s += label(X(p.mx ?? 0.5), y + h / 2 + 16, p.m, { size: 13 });
    if (p.cm != null) s += `<g class="qf-pos">${ring(X(p.cm), y, 5, 2)}${dot(X(p.cm), y, 2)}</g>`;
    if (p.slice != null) s += `<rect x="${r1(X(p.slice) - 4)}" y="${y - 18}" width="8" height="26" class="qf-pos" fill="currentColor"/>` + label(X(p.slice), y - 24, 'dm', { size: 13, italic: true, ...sym });
    for (const q of p.loads || []) {
      const x = X(q.x), w = q.w || 36, hh = q.h || 28, top = y - h / 2;
      if (q.under) s += line(x, y + h / 2, x, y + h / 2 + 16, 1.8) + box(x - w / 2, y + h / 2 + 16, w, hh) + label(x, y + h / 2 + 16 + hh / 2 + 5, q.label || '', { size: 13 });
      else if (q.r) s += dot(x, top - q.r, q.r, 'qf-acc2') + label(x, top - 2 * q.r - 6, q.label || '', { size: 13 });
      else s += box(x - w / 2, top - hh, w, hh) + label(x, top - hh / 2 + 5, q.label || '', { size: 13 });
    }
    if (p.lever) s += `<g class="qf-acc2">${line(X(p.lever.a), y, X(p.lever.b), y, 4)}</g>` + (p.lever.label ? label((X(p.lever.a) + X(p.lever.b)) / 2, y - 10, p.lever.label, { size: 12 }) : '');
    for (const f of p.forces || []) s += force(X(f.x), f.y ?? y, f) + dot(X(f.x), f.y ?? y, 3.4);
    (p.dims || []).forEach((d) => { s += span(X(d.a), X(d.b), (p.dy || 168) - (d.row || 0) * 26, d.label); });
    for (const q of p.angs || []) s += arcMark(X(q.x), y, q.r || 26, q.a, q.b, q.label, q.gap);
    if (p.turn) { const x = X(p.turn.x), r = p.turn.r || 34, k = p.turn.cw; s += turn(x, y, r, ...(p.turn.tr || (k ? [60, -50] : [-50, 60])), 'qf-net') + (p.turn.label ? label(x + r + 8, y + (p.turn.ly ?? -18), p.turn.label, { size: 13, anchor: 'start' }) : ''); }
    return s;
  }

  // A rod that can swing around a pivot at its left end. deg: 0 level, 90 straight down; shape: 'bar' | 'wedge' (thick at the far end) | 'ball' (light rod with a ball);
  // ghost: more positions, dashed; w: { at: place of the weight 0 to 1, label }; lever: label of the level distance from the pivot to the line of the weight; turn: label of the spin; L: length label; pivot: name; ends: [near, far] names; v: [[place 0 to 1, arrow length, label]] speeds of points on the rod; bare: no ceiling over the pivot.
  function swingrod(p) {
    const px = p.px ?? 84, py = p.py ?? 52, L = p.len || 136, one = (deg, extra) => {
      const g = ` transform="rotate(${r1(deg)} ${px} ${py})"${extra}`;
      const body = p.shape === 'wedge' ? `<path d="M${px},${py - 2} L${px + L},${py - 13} V${py + 13} L${px},${py + 2} Z" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"/>` : p.shape === 'ball' ? line(px, py, px + L, py, 3) + dot(px + L, py, 11, 'qf-acc2') : box(px - 4, py - 6, L + 4, 12);
      return `<g${g}>${body}${p.ball ? dot(px + L, py, 10, 'qf-acc2') : ''}</g>`;
    };
    let s = (p.ghost || []).map((d) => one(d, ' opacity=".28"')).join('') + one(p.deg || 0, '');
    s += (p.bare ? '' : line(px - 26, py - 26, px + 26, py - 26, 2.2) + line(px, py - 26, px, py, 2)) + dot(px, py, 5) + (p.pivot ? label(px - 14, py + 6, p.pivot, { size: 13, anchor: 'end', weight: 650 }) : '');
    const a = rad(p.deg || 0), P = (u, up = 0) => [px + u * L * Math.cos(a) + up * Math.sin(a), py + u * L * Math.sin(a) - up * Math.cos(a)];
    if (p.ball) { const c = P(1); s += label(c[0] + 16, c[1] + 5, p.ball, { size: 13, anchor: 'start' }); }
    if (p.name) { const c = P(0.72, 18); s += label(...c, p.name, { size: 13 }); }
    if (p.ang) s += dash(px, py, px + L * 0.62, py) + arcMark(px, py, 46, -(p.deg || 0), 0, p.ang, 14);
    for (const q of Array.isArray(p.w) ? p.w : []) { const c = P(q.at); s += force(...c, { deg: -90, len: q.len || 40, label: q.label, cls: 'qf-neg' }) + dot(...c, 3.4); }
    if (p.w && !Array.isArray(p.w)) { const c = P(p.w.at ?? 0.5); s += `<g class="qf-pos">${ring(...c, 5, 2)}${dot(...c, 2)}</g>` + force(...c, { deg: -90, len: p.w.len || 46, label: p.w.label, cls: 'qf-neg' }); if (p.lever) { const ly = c[1] + (p.w.len || 46) + 10; s += line(px, py, px, ly, 1, ' stroke-dasharray="4 4"') + `<g class="qf-acc2">${line(px, ly, c[0], ly, 3.4)}</g>` + label((px + c[0]) / 2, ly + 16, p.lever, { size: 12 }); } }
    for (const [u, len, t] of p.v || []) { const c = P(u), e = [c[0] - len * Math.sin(a), c[1] + len * Math.cos(a)]; s += arrow(...c, ...e, 'qf-net', 3.2) + (t ? label(e[0] - 7, e[1] + 5, t, { size: 13, anchor: 'end' }) : ''); }
    if (p.L) { const k = p.below ? -1 : 1, u = P(0, 24 * k), v = P(1, 24 * k), m = P(0.5, 34 * k); s += line(...u, ...v, 1.2) + line(...P(0, 19 * k), ...P(0, 29 * k), 1.2) + line(...P(1, 19 * k), ...P(1, 29 * k), 1.2) + label(m[0], m[1] + 4, p.L, { size: 13, italic: true }); }
    if (p.ends) { const e = P(1); s += label(e[0] + 18, e[1] + 5, p.ends[1], { size: 13, weight: 650 }); }
    if (p.turn) s += turn(px, py, p.tr || L + 18, -(p.deg || 0) - 8, -(p.deg || 0) - 34, 'qf-net') + label(...at(px, py + 4, (p.tr || L + 18) + 13, -(p.deg || 0) - 21), p.turn, { size: 13 });
    return s;
  }

  // The two-step machines: strings around a heavy disk. mode: 'one' (a block hangs from a string wound on the disk) | 'two' (blocks on both sides) | 'table' (one block on a table)
  // | 'drone' (a spool in the air, its string pulled up) | 'spring' (a spring to the floor on the left, a block on the right).
  // names: { m, m1, m2, M, R, T, T1, T2, w, w1, w2, a, al, k, g }; show: which arrows: 'T' (on the blocks), 'TD' (on the disk), 'w', 'a', 'al', 'N'; fade: 'disk' | 'blocks' | 'left' | 'right'; stretch: label; cut: the spring string is cut.
  function spool(p) {
    const n = p.names || {}, on = (k) => (p.show || []).includes(k), f = p.fade || '', mode = p.mode || 'one', R = p.R || (mode === 'table' ? 25 : 35);
    const blk = (x, y, t, w = 46, h = 32) => box(x - w / 2, y, w, h) + (t ? label(x, y + h / 2 + 5, t, { size: 13, weight: 600 }) : '');
    const up = (x, y, t, k = 1) => arrow(x, y, x, y - 34, 'qf-acc', 3) + label(x + k * 9, y - 16, t, { anchor: k > 0 ? 'start' : 'end' });
    const down = (x, y, t, cls = 'qf-neg', k = 1, l = 32) => arrow(x, y, x, y + l, cls, 3) + label(x + k * 9, y + l - 4, t, { anchor: k > 0 ? 'start' : 'end' });
    const spin = (cx, cy, cw = true) => turn(cx, cy, R - 12, cw ? 165 : 15, cw ? 15 : 165, 'qf-net') + label(cx - R - 8, cy - R + 8, n.al || 'α', { size: 13, anchor: 'end' });
    const disk = (cx, cy) => plate(cx, cy, R, 0.34) + dot(cx, cy, 4) + (n.M ? label(cx + (mode === 'spring' ? 13 : 0), cy + R - 10, n.M, { size: 13 }) : '') + (n.R ? line(cx, cy, cx - R, cy, 1.4) + label(cx - R / 2 - 1, cy + 13, n.R, { size: 12, italic: true }) : '');
    let s = '';
    if (mode === 'drone') {
      const cx = 150, cy = 142, x = cx + R, hy = 40, body = `<g class="qf-metal"><rect x="${x - 15}" y="${hy - 12}" width="30" height="12" rx="5" fill="currentColor"/>${line(x - 28, hy - 14, x + 28, hy - 14, 2.4)}${line(x - 40, hy - 19, x - 16, hy - 19, 2)}${line(x + 16, hy - 19, x + 40, hy - 19, 2)}${line(x - 28, hy - 19, x - 28, hy - 13, 2)}${line(x + 28, hy - 19, x + 28, hy - 13, 2)}</g>`;
      s += faded(body, f === 'blocks') + line(x, hy, x, cy, 1.8) + faded(disk(cx, cy), f === 'disk');
      if (on('TD')) s += arrow(x, cy, x, cy - 44, 'qf-acc', 3) + label(x + 9, cy - 30, n.T || 'T', { anchor: 'start' });
      if (on('w')) s += down(cx, cy, n.w || 'mg', 'qf-neg', 1, 52);
      if (on('al')) s += spin(cx, cy, false);
      if (on('a')) s += arrow(x + 52, hy + 2, x + 52, hy - 30, 'qf-net', 3) + label(x + 61, hy - 10, n.a || 'a', { anchor: 'start' });
      return s;
    }
    if (mode === 'table') {
      const top = 100, hang = 148, cx = 216, cy = top - 17 + R, x = cx + R, by = top - 34;
      s += `<rect x="20" y="${top}" width="162" height="11" class="qf-metal" fill="currentColor" opacity=".65"/>` + line(36, top + 11, 36, 196, 4) + line(168, top + 11, 168, 196, 4) + line(182, top + 5, cx, cy, 3);
      s += faded(box(66, by, 48, 34) + label(90, by + 22, n.m1 || 'm_1', { size: 13, weight: 600 }) + (on('T') ? arrow(114, by + 17, 154, by + 17, 'qf-acc', 3) + label(134, by + 9, n.T1 || 'T_1', {}) : line(114, by + 17, cx, by + 17, 1.8)) + (on('N') ? arrow(90, by, 90, by - 32, 'qf-acc2', 3) + label(99, by - 22, 'N', { anchor: 'start' }) + arrow(78, by + 34, 78, by + 64, 'qf-neg', 3) + label(88, by + 64, n.w1 || 'm_{1}g', { anchor: 'start' }) : '') + (on('a') ? arrow(70, by - 12, 108, by - 12, 'qf-net', 3) + label(64, by - 8, n.a || 'a', { anchor: 'end' }) : ''), f === 'left' || f === 'blocks');
      if (on('T')) s += line(156, by + 17, cx, by + 17, 1.8, ' opacity=".5"');
      s += faded(disk(cx, cy), f === 'disk') + (on('TD') ? arrow(cx, cy - R, cx - 44, cy - R, 'qf-acc', 3) + label(cx - 34, cy - R - 8, n.T1 || 'T_1', {}) + arrow(x, cy, x, cy + 36, 'qf-acc', 3) + label(x + 9, cy + 26, n.T2 || 'T_2', { anchor: 'start' }) : '') + (on('al') ? turn(cx, cy, R - 9, 165, 15, 'qf-net', 2.6) + label(cx + R + 4, cy - R + 4, n.al || 'α', { anchor: 'start' }) : '');
      s += faded(line(x, cy, x, hang, 1.8) + blk(x, hang, n.m2 || 'm_2', 44, 30) + (on('T') ? up(x, hang, n.T2 || 'T_2') : '') + (on('w') ? down(x, hang + 30, n.w2 || 'm_{2}g', 'qf-neg', 1, 28) : '') + (on('a') ? arrow(x + 34, hang - 2, x + 34, hang + 30, 'qf-net', 3) + label(x + 42, hang + 20, n.a || 'a', { anchor: 'start' }) : ''), f === 'right' || f === 'blocks');
      return s;
    }
    const cx = 160, cy = mode === 'spring' ? 66 : 58, xr = cx + R, xl = cx - R, yb = p.yb || 130;
    s += mode === 'spring' ? line(cx, cy, cx, 186, 5, ' opacity=".5"') + line(cx - 24, 186, cx + 24, 186, 4) : hatch(cx - 26, 10, cx + 26) + line(cx, 10, cx, cy, 2.6);
    s += faded(disk(cx, cy), f === 'disk');
    if (mode === 'spring') {
      const zig = (x, a, b) => { const k = 7, h = b - a - 10; let d = `M${x},${a} v5`; for (let i = 0; i < k * 2; i++) d += ` L${x + (i % 2 ? -8 : 8)},${r1(a + 5 + (h * (i + 0.5)) / (k * 2))}`; return `<path d="${d} L${x},${r1(b - 5)} V${r1(b)}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`; };
      s += line(20, 186, 300, 186, 2) + zig(xl, p.cut ? 142 : 116, 186) + (p.cut ? '' : line(xl, cy, xl, 116, 1.8)) + (n.k ? label(xl - 14, p.cut ? 170 : 156, n.k, { anchor: 'end' }) : '');
      if (p.stretch) s += dash(xl - 46, 116, xl - 2, 116) + dash(xl - 46, 138, xl - 12, 138) + line(xl - 40, 116, xl - 40, 138, 1.4) + label(xl - 47, 131, p.stretch, { anchor: 'end', italic: true });
      if (on('TD')) s += p.cut ? '' : down(xl, cy, n.T1 || 'F_s', 'qf-pos', -1, 38);
    }
    const side = (x, y, t, T, w, k, a, hide) => faded((on('T') ? '' : line(x, cy, x, y, 1.8)) + (on('T') ? line(x, cy, x, y - 36, 1.8, ' opacity=".35"') : '') + blk(x, y, t) + (on('T') ? up(x, y, T, k) : '') + (on('w') ? down(x, y + 32, w, 'qf-neg', k) : '') + (on('a') ? arrow(x + k * 36, a > 0 ? y : y + 34, x + k * 36, a > 0 ? y + 34 : y, 'qf-net', 3) + label(x + k * 45, y + 22, n.a || 'a', { anchor: k > 0 ? 'start' : 'end' }) : ''), hide || f === 'blocks');
    if (mode === 'two') s += side(xl - 0, p.yl || yb, n.m1 || 'm_1', n.T1 || 'T_1', n.w1 || 'm_{1}g', -1, -1, f === 'left') + side(xr, p.yr || yb, n.m2 || 'm_2', n.T2 || 'T_2', n.w2 || 'm_{2}g', 1, 1, f === 'right');
    else s += side(xr, mode === 'spring' ? 112 : yb, n.m || 'm', n.T || 'T', n.w || 'mg', 1, 1, f === 'right');
    if (on('TD')) s += (mode === 'two' ? down(xl, cy, n.T1 || 'T_1', 'qf-acc', -1, 38) : '') + down(xr, cy, (mode === 'two' ? n.T2 : n.T) || (mode === 'two' ? 'T_2' : 'T'), 'qf-acc', 1, 38);
    if (on('al')) s += spin(cx, cy);
    return s;
  }

  return { wheels, roll, shapes, beam, swingrod, spool };
}
