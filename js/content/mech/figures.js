// Mechanics drawings for the figure kit (js/content/em/figures.js registers them). DOM-free. mechKinds gets the kit's
// helpers as an argument instead of importing them, so the two files don't import each other in a circle.
// Tick numbers and axis names are drawn as symbols ({ symbol: true }), so the question checker doesn't look for them
// in the question text. `params.tall` makes a drawing taller than the usual 200. Unit 2 (forces) is in figures-forces.js, Unit 3 in figures-energy.js, Unit 4 in figures-momentum.js, Unit 5 in figures-rotation.js, Unit 6 in figures-systems.js, the "Read this graph" box in figures-graphs.js.
import { forceKinds } from './figures-forces.js';
import { energyKinds } from './figures-energy.js';
import { momentumKinds } from './figures-momentum.js';
import { rotationKinds } from './figures-rotation.js';
import { systemKinds } from './figures-systems.js';
import { graphKinds } from './figures-graphs.js';

/** n+1 points of y = f(x) from a to b, rounded, for a plot's curve. */
export const curve = (f, a, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [+x.toFixed(4), +f(x).toFixed(4)]; });

export function mechKinds(kit) {
  const { label, arrow, line, dash, r1 } = kit;
  const W = 320;
  const path = (pts, cls, w, extra = '') => `<path d="${pts.map((q, i) => `${i ? 'L' : 'M'}${r1(q[0])},${r1(q[1])}`).join(' ')}" fill="none"${cls ? ` class="${cls}"` : ''} stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const dot = (x, y, r = 3.5, cls = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}"${cls ? ` class="${cls}"` : ''} fill="currentColor"/>`;
  const ticks = (a, b, s) => { const out = []; for (let i = 0; a + i * s <= b + s * 1e-6; i++) out.push(+(a + i * s).toFixed(6)); return out; };
  const sym = { symbol: true };

  // A real graph with numbers: x, y: [min, max, step]; xl, yl: axis names; curves: [{ pts, cls, dash }]; dots: [[x, y]];
  // marks: [[x, y, label, anchor, label above the zero line]]; shade: [pts] down to y = 0; guides: [[x, y]] dashed lines to both axes; blank: grid only.
  function plot(p) {
    const H = p.tall || 200, [x0, x1, xs] = p.x || [0, 4, 1], [y0, y1, ys] = p.y || [0, 4, 1];
    const L = 48, R = 300, T = 26, B = H - 36;
    const X = (x) => L + ((x - x0) / (x1 - x0)) * (R - L), Y = (y) => B - ((y - y0) / (y1 - y0)) * (B - T);
    const grid = (x, y, a, b, o = 0.22) => `<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(a)}" y2="${r1(b)}" stroke="currentColor" stroke-width="1" opacity="${o}"/>`;
    let s = '';
    if (p.minor) { ticks(x0, x1, xs / p.minor).forEach((x) => { s += grid(X(x), T, X(x), B, 0.1); }); ticks(y0, y1, ys / p.minor).forEach((y) => { s += grid(L, Y(y), R, Y(y), 0.1); }); }
    ticks(x0, x1, xs).forEach((x) => { s += grid(X(x), T, X(x), B) + (p.blank ? '' : label(X(x), B + 14, String(x).replace('-', '−'), { size: 11, ...sym })); });
    ticks(y0, y1, ys).forEach((y) => { s += grid(L, Y(y), R, Y(y)) + (p.blank ? '' : label(L - 6, Y(y) + 4, String(y).replace('-', '−'), { size: 11, anchor: 'end', ...sym })); });
    for (const a of p.shade || []) s += `<path d="M${r1(X(a[0][0]))},${r1(Y(0))} ${a.map((q) => `L${r1(X(q[0]))},${r1(Y(q[1]))}`).join(' ')} L${r1(X(a[a.length - 1][0]))},${r1(Y(0))} Z" class="qf-acc3" fill="currentColor" opacity=".28"/>`;
    const zero = y0 <= 0 && y1 >= 0 ? Y(0) : B;
    s += line(L, T, L, B, 1.8) + line(L, zero, R, zero, 1.8);
    for (const g of p.guides || []) s += dash(X(g[0]), zero, X(g[0]), Y(g[1])) + dash(L, Y(g[1]), X(g[0]), Y(g[1]));
    for (const c of p.curves || (p.x ? [] : [{ pts: [[0, 1], [4, 3]] }])) s += path(c.pts.map((q) => [X(q[0]), Y(q[1])]), c.cls || 'qf-acc', 2.6, c.dash ? ' stroke-dasharray="6 5"' : '');
    for (const d of p.dots || []) s += dot(X(d[0]), Y(d[1]), 3.8);
    for (const m of p.marks || []) s += dot(X(m[0]), Y(m[1]), 3.8) + label(X(m[0]) + (m[3] === 'start' ? 8 : m[3] === 'end' ? -8 : 0), Y(m[4] ? 0 : m[1]) - 9, m[2], { size: 12, weight: 600, anchor: m[3] || 'middle' });
    return s + label(L - 34, 14, p.yl || 'y', { size: 12, anchor: 'start', weight: 600, ...sym }) + label(R, H - 6, p.xl || 'x', { size: 12, anchor: 'end', weight: 600, ...sym });
  }

  // One to three small graphs side by side with no numbers, for "sketch" answers.
  // panels: [{ y: 'x', pts, pts2 (dashed), xn: name of the other axis, dots: points instead of a line }]; at: [[t, 'label']] dashed time lines; range per panel if given.
  function sketches(p) {
    const ps = p.panels || [{ y: 'x', pts: [[0, 0], [1, 1], [2, 0]] }], n = ps.length, w = W / n, T = 34, B = 164;
    return ps.map((g, i) => {
      const x0 = i * w + (g.left || 26), x1 = (i + 1) * w - 12, all = [...g.pts, ...(g.pts2 || [])];
      const tmax = Math.max(...all.map((q) => q[0])), [lo, hi] = g.range || [Math.min(0, ...all.map((q) => q[1])), Math.max(0, ...all.map((q) => q[1]))];
      const X = (t) => x0 + (t / tmax) * (x1 - x0 - 4), Y = (y) => B - ((y - lo) / (hi - lo || 1)) * (B - T);
      let s = arrow(x0, B + 8, x0, T - 14, 'qf-mut', 1.4) + arrow(x0 - 3, Y(0), x1 + 6, Y(0), 'qf-mut', 1.4) + label(x0 + 8, T - 14, g.y, { size: 13, italic: true, anchor: 'start', ...sym }) + label(x1 + 2, Y(0) + (Y(0) > 150 ? 18 : 15), g.xn || 't', { size: 12, italic: true, ...sym });
      for (const [t] of p.at || []) s += dash(X(t), T, X(t), B, ' stroke-width="1"');
      for (const [y, t] of g.levels || []) s += label(x0 - 5, Y(y) + 4, t, { size: 11, anchor: 'end', ...sym });
      s += g.dots ? g.pts.map((q) => dot(X(q[0]), Y(q[1]), 3.6)).join('') : path(g.pts.map((q) => [X(q[0]), Y(q[1])]), 'qf-acc', 2.6);
      if (g.pts2) s += path(g.pts2.map((q) => [X(q[0]), Y(q[1])]), 'qf-neg', 2, ' stroke-dasharray="5 4"');
      for (const [t, y, name] of g.tags || []) s += label(X(t), Y(y), name, { size: 12 });
      for (const [t, name] of p.at || []) if (name) s += label(X(t), 186, name, { size: 11, ...sym });
      return s;
    }).join('');
  }

  // A small data table. heads: column names; rows: [[cell, …]]; tall: 34 + 22 per row.
  function dataTable(p) {
    const hs = p.heads || ['t', 'x'], rows = p.rows || [['0', '0']], w = 280 / hs.length, X = (i) => 20 + w * (i + 0.5), H = 22;
    let s = hs.map((h, i) => label(X(i), 21, h, { size: 13, weight: 650, ...sym })).join('') + line(20, 30, 300, 30, 1.6);
    rows.forEach((r, k) => { const y = 30 + H * (k + 1); s += r.map((c, i) => label(X(i), y - 6, String(c).replace('-', '−'), { size: 13, ...sym })).join('') + line(20, y, 300, y, 0.8, ' opacity=".35"'); });
    for (let i = 1; i < hs.length; i++) s += line(20 + w * i, 8, 20 + w * i, 30 + H * rows.length, 0.8, ' opacity=".35"');
    return s;
  }

  // Several launches from one spot on level ground. paths: [{ vx, vy, name, at }]; tops: mark each highest point; water: draw solid streams.
  function arcs(p) {
    const ps = p.paths || [{ vx: 3, vy: 8, name: '1' }, { vx: 8, vy: 5, name: '2' }], g = 10, fl = 172, x0 = 34;
    const k = Math.min(252 / Math.max(...ps.map((q) => (2 * q.vx * q.vy) / g)), 128 / Math.max(...ps.map((q) => (q.vy * q.vy) / (2 * g))));
    let s = line(14, fl, 306, fl, 2);
    ps.forEach((q, i) => {
      const T = (2 * q.vy) / g, cls = i ? 'qf-acc2' : 'qf-neg', P = (t) => [x0 + k * q.vx * t, fl - k * (q.vy * t - (g * t * t) / 2)], top = P(T / 2), tag = P((q.at ?? 0.5) * T);
      s += path(Array.from({ length: 29 }, (_, j) => P((T * j) / 28)), cls, 2.8, p.water ? '' : ' stroke-dasharray="7 5"');
      if (q.name) s += label(tag[0] + (q.dx || 0), tag[1] - 10 + (q.dy || 0), q.name, { size: 12, weight: 600 });
      if (p.tops) s += dash(top[0], top[1] + 4, top[0], fl) + dot(...top, 4);
    });
    return s + `<path d="M${x0 - 7},${fl} l3,-11 h8 l3,11 Z" class="qf-metal" fill="currentColor"/>`;
  }

  // Inside a train car or bus. a: label of its acceleration arrow; dir: 1 speeding up, -1 braking (it always moves right); item: what falls;
  // path: 'inside' (slanted, as a passenger sees it) or 'outside' (straight down at a steady sideways speed); arrows: [{ dx, dy, label, cls }] from the item.
  function cabin(p) {
    const x = 150, y = 72, d = p.dir || 1, fl = 148;
    let s = `<rect x="40" y="34" width="226" height="${fl - 34}" rx="14" fill="none" stroke="currentColor" stroke-width="2.4"/>` + [[52, 46], [212, 46]].map(([a, b]) => `<rect x="${a}" y="${b}" width="42" height="30" rx="5" class="qf-neg" fill="currentColor" opacity=".2"/>`).join('')
      + [84, 222].map((a) => `<circle cx="${a}" cy="${fl + 8}" r="10" fill="none" stroke="currentColor" stroke-width="3"/>`).join('') + line(10, fl + 19, 310, fl + 19, 1.6);
    if (p.path === 'inside') s += dash(x, y, x - d * 34, fl - 6) + dot(x - d * 34, fl - 6, 5, 'qf-acc2');
    if (p.path === 'down') s += dash(x, y, x, fl - 6) + dot(x, fl - 6, 5, 'qf-acc2');
    for (const a of p.arrows || []) s += arrow(x, y, x + a.dx, y + a.dy, a.cls || 'qf-acc', 3) + label(x + a.dx + (a.lx ?? (a.dx ? Math.sign(a.dx) * 8 : 10)), y + a.dy + (a.ly ?? 5), a.label, { size: 12, anchor: a.anchor || (a.dx < 0 ? 'end' : 'start') });
    s += dot(x, y, 7, 'qf-acc2') + (p.item ? label(x, y - 13, p.item, { size: 12, ...sym }) : '');
    if (p.a) s += d > 0 ? arrow(124, 20, 184, 20, 'qf-pos', 3) + label(192, 24, p.a, { size: 12, anchor: 'start' }) : arrow(184, 20, 124, 20, 'qf-pos', 3) + label(116, 24, p.a, { size: 12, anchor: 'end' });
    return s + label(40, 194, p.note || '', { size: 11, anchor: 'start', ...sym });
  }

  // A slope with something on it. at: 0..1 along the slope; go: 'up' | 'down'; v, theta, L: labels; end: name of the mark at the top; axis: draw +x up the slope.
  function slope(p) {
    const A = (p.deg || 24) * Math.PI / 180, x0 = 34, y0 = 170, len = 262 / Math.cos(A) > 270 ? 270 : 262 / Math.cos(A);
    const at = (d, up = 0) => [x0 + d * Math.cos(A) - up * Math.sin(A), y0 - d * Math.sin(A) - up * Math.cos(A)];
    const [tx, ty] = at(len), s0 = [line(x0, y0, tx, ty, 2.4), line(x0, y0, tx, y0, 1.6), line(tx, ty, tx, y0, 1.6)];
    const c = (p.at ?? 0.06) * len, q = at(c, 8), turn = `rotate(${r1((-A * 180) / Math.PI)} ${r1(q[0])} ${r1(q[1])})`;
    s0.push(`<g class="qf-acc2"><rect x="${r1(q[0] - 13)}" y="${r1(q[1] - 7)}" width="26" height="14" rx="4" fill="currentColor" transform="${turn}"/></g>`);
    if (p.go !== false) { const f = p.go === 'down' ? -1 : 1, a = at(c + f * 18, 8), b = at(c + f * 66, 8); s0.push(arrow(...a, ...b, 'qf-net', 3)); if (p.v) { const m = at(c + f * 46, 24); s0.push(label(...m, p.v, { italic: true })); } }
    s0.push(`<path d="M${r1(x0 + 40)},${y0} A40,40 0 0 0 ${r1(x0 + 40 * Math.cos(A))},${r1(y0 - 40 * Math.sin(A))}" fill="none" stroke="currentColor" stroke-width="1.4"/>`, label(x0 + 54, y0 - 8, p.theta || 'θ', { italic: true }));
    if (p.L) { const e = (p.mark ?? 0.82) * len, a = at(c, 42), b = at(e, 42); s0.push(line(...a, ...b, 1.2, ' opacity=".7"'), line(...at(c, 36), ...at(c, 48), 1.2), line(...at(e, 36), ...at(e, 48), 1.2), label(...at((c + e) / 2, 50), p.L, { italic: true })); }
    if (p.end) { const e = (p.mark ?? 0.82) * len; s0.push(line(...at(e), ...at(e, 26), 2), `<path d="M${at(e, 26).map(r1)} L${at(e + 15, 20).map(r1)} L${at(e, 14).map(r1)} Z" class="qf-pos" fill="currentColor"/>`, label(...at(e + 24, 26), p.end, { size: 12, weight: 600 })); }
    if (p.axis) { const a = at(c + 112, -18), b = at(c + 182, -18); s0.push(arrow(...a, ...b, 'qf-mut', 1.6), label(b[0] + 14, b[1] + 8, '+x', { size: 12, italic: true })); }
    return s0.join('');
  }

  // A ball held a height above a tray, with a phone that listens.
  function fallTimer(p) {
    const x = 120, top = 40, floor = 163;
    return `<g class="qf-mut">${line(52, 173, 290, 173, 2)}</g>` + line(70, 173, 70, 22, 3) + line(70, 26, x - 12, 26, 3) + line(x - 12, 20, x - 12, 40, 3)
      + dot(x, top, 10, 'qf-acc2') + `<rect x="${x - 40}" y="${floor}" width="80" height="9" rx="2" class="qf-metal" fill="currentColor"/>` + dash(x, top + 14, x, floor - 3)
      + line(x + 52, top + 10, x + 52, floor, 1.3) + line(x + 46, top + 10, x + 58, top + 10, 1.3) + line(x + 46, floor, x + 58, floor, 1.3) + label(x + 66, (top + floor) / 2 + 8, p.h || 'h', { italic: true, anchor: 'start' })
      + `<rect x="232" y="112" width="34" height="58" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><rect x="237" y="119" width="24" height="38" rx="2" class="qf-neg" fill="currentColor" opacity=".35"/>` + label(249, 102, p.phone || 'phone', { size: 12 }) + label(x + 18, 36, p.ball || 'ball', { size: 12, anchor: 'start' }) + label(x, 190, p.tray || 'tray', { size: 12 });
  }

  // Arrows drawn to scale in their own units: arrows: [{ from, to, label, cls, dash, off: [dx, dy] }]; dots: [[x, y, label]];
  // angle: { at, a, b, r, label } in degrees; axes: draw +x and +y from the first arrow's start. out: put every label on the outside of the shape.
  function vectors(p) {
    const as = p.arrows || [{ from: [0, 0], to: [4, 3], label: 'v' }], pts = [...as.flatMap((a) => [a.from, a.to]), ...(p.dots || [])];
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.min((p.out ? 168 : 210) / (bx - ax || 1), 118 / (by - ay || 1)), ox = 160 - (k * (ax + bx)) / 2, oy = 100 + (k * (ay + by)) / 2;
    const P = (q) => [ox + k * q[0], oy - k * q[1]];
    let s = '';
    if (p.axes) { const o = P(as[0].from); s += arrow(o[0], o[1], Math.min(300, o[0] + k * (bx - as[0].from[0]) + 34), o[1], 'qf-mut', 1.2) + arrow(o[0], o[1], o[0], Math.max(16, o[1] - k * (by - as[0].from[1]) - 26), 'qf-mut', 1.2); }
    for (const a of as) {
      const f = P(a.from), t = P(a.to), d = Math.hypot(t[0] - f[0], t[1] - f[1]) || 1, nx = (t[1] - f[1]) / d, ny = -(t[0] - f[0]) / d, o = a.off || [0, 0];
      s += a.dash ? `<g class="${a.cls || 'qf-mut'}">${dash(...f, ...t)}</g>` : arrow(...f, ...t, a.cls || 'qf-acc', 3);
      if (a.label && p.out) {
        const mid = P([pts.reduce((m, q) => m + q[0], 0) / pts.length, pts.reduce((m, q) => m + q[1], 0) / pts.length]), m = [(f[0] + t[0]) / 2, (f[1] + t[1]) / 2], g = (m[0] - mid[0]) * nx + (m[1] - mid[1]) * ny < 0 ? -1 : 1, side = Math.abs(nx) > 0.35;
        s += label(m[0] + g * nx * 11 + o[0], m[1] + g * ny * (side ? 11 : 15) + 4 + o[1], a.label, { size: 13, anchor: side ? (g * nx > 0 ? 'start' : 'end') : 'middle' });
      } else if (a.label) s += label((f[0] + t[0]) / 2 - nx * 15 + o[0], (f[1] + t[1]) / 2 - ny * 15 + 4 + o[1], a.label, { size: 13 });
    }
    for (const q of p.dots || []) s += dot(...P(q), 4) + (q[2] ? label(P(q)[0], P(q)[1] + 18, q[2], { size: 12, weight: 600 }) : '');
    if (p.angle) { const g = p.angle, c = P(g.at || [0, 0]), r = g.r || 30, e = (d, m = r) => [c[0] + m * Math.cos((d * Math.PI) / 180), c[1] - m * Math.sin((d * Math.PI) / 180)], [u, v] = [e(g.a), e(g.b)];
      s += `<path d="M${u.map(r1)} A${r},${r} 0 0 ${g.b > g.a ? 0 : 1} ${v.map(r1)}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + (g.label ? label(e((g.a + g.b) / 2, r + 17)[0], e((g.a + g.b) / 2, r + 17)[1] + 4, g.label, { size: 12 }) : ''); }
    return s;
  }

  // A thrown or rolled-off object. h: start height, vx, vy (SI); t: [times] where arrows are drawn; parts: draw vx and vy there;
  // names: { v, h, R }; ledge: draw a table or cliff under the start. Uses g = 10 for the shape only.
  function launch(p) {
    const h = p.h ?? 0, vx = p.vx || 4, vy = p.vy ?? (h ? 0 : 6), g = 10, T = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g, top = h + (vy * vy) / (2 * g), Rg = vx * T, N = p.names || {};
    const left = p.ledge ? 76 : 40, k = Math.min((286 - left) / Rg, (p.parts ? 112 : 126) / (top || 1)), fl = 166, X = (x) => left + k * x, Y = (y) => fl - k * y;
    let s = line(16, fl, 306, fl, 2);
    if (p.ledge) s += `<rect x="16" y="${r1(Y(h) + 6)}" width="${left - 16}" height="${r1(fl - Y(h) - 6)}" class="qf-metal" fill="currentColor" opacity=".55"/>` + line(16, Y(h) + 6, left, Y(h) + 6, 2);
    s += path(Array.from({ length: 25 }, (_, i) => { const t = (T * i) / 24; return [X(vx * t), Y(h + vy * t - 0.5 * g * t * t)]; }), 'qf-mut', 1.8, ' stroke-dasharray="6 5"') + dot(X(0), Y(h), 6, 'qf-acc2');
    const u = 46 / Math.max(vx, Math.abs(vy), g * T * (h ? 0.8 : 0.5));
    (p.t || [0]).forEach((t0, i) => {
      const t = t0 * T, x = X(vx * t), y = Y(h + vy * t - 0.5 * g * t * t), w = vy - g * t;
      if (i) s += dot(x, y, 5, 'qf-acc2');
      if (p.parts) { s += arrow(x, y, x + u * vx, y, 'qf-neg', 2.4); if (Math.abs(w) > 0.4) s += arrow(x, y, x, y - u * w, 'qf-pos', 2.4); } else s += arrow(x, y, x + u * vx, y - u * w, 'qf-net', 2.8);
    });
    if (N.v) s += label(X(0) + u * vx + (vy ? -8 : 10), Y(h) - u * vy - (vy ? 6 : 10), N.v, { italic: true, anchor: vy ? 'end' : 'middle' });
    if (N.vx) s += label(X(0) + u * vx + 5, Y(h) - 13, N.vx, { italic: true, anchor: 'start', size: 12 });
    if (N.vy) s += label(X(0) - 8, Y(h) - (u * vy) / 2, N.vy, { italic: true, anchor: 'end', size: 12 });
    if (N.h) s += line(X(0) - 14 - (p.ledge ? -30 : 0), Y(h) + 6, X(0) - 14 - (p.ledge ? -30 : 0), fl, 1.2) + label(X(0) + (p.ledge ? 22 : -20), (Y(h) + fl) / 2 + 8, N.h, { italic: true, anchor: p.ledge ? 'start' : 'end' });
    if (N.R) s += line(X(0), 182, X(Rg), 182, 1.2) + line(X(0), 177, X(0), 187, 1.2) + line(X(Rg), 177, X(Rg), 187, 1.2) + label((X(0) + X(Rg)) / 2, 197, N.R, { italic: true, size: 12 });
    if (p.theta) s += `<path d="M${r1(X(0) + 26)},${r1(Y(h))} A26,26 0 0 0 ${r1(X(0) + 26 * Math.cos(Math.atan2(vy, vx)))},${r1(Y(h) - 26 * Math.sin(Math.atan2(vy, vx)))}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + label(X(0) + 40, Y(h) - 8, p.theta, { size: 12, italic: true });
    for (const m of p.marks || []) { const t = m[0] * T; s += label(X(vx * t) + (m[2] || 0), Y(h + vy * t - 0.5 * g * t * t) - 14, m[1], { size: 12, weight: 600 }); }
    return s;
  }

  // A boat or swimmer crossing a river seen from above: boat, stream: speed labels; width, drift: labels; path: draw the real path.
  function river(p) {
    const T = 34, B = 166, x = 96, d = p.path ? 92 : 0;
    let s = `<rect x="14" y="${T}" width="292" height="${B - T}" class="qf-neg" fill="currentColor" opacity=".13"/>` + line(14, T, 306, T, 2) + line(14, B, 306, B, 2);
    for (const y of [58, 92, 122]) s += `<g class="qf-neg" opacity=".5">${line(236, y, 282, y, 1.4)}</g>`;
    if (p.path) s += dash(x, B, x + d, T) + dot(x + d, T, 4) + (p.drift ? line(x, 20, x + d, 20, 1.2) + line(x, 15, x, 25, 1.2) + line(x + d, 15, x + d, 25, 1.2) + label(x + d / 2, 13, p.drift, { size: 12, italic: true }) : '');
    s += arrow(x, B - 12, x, B - 74, 'qf-net', 3) + label(x - 10, B - 48, p.boat || 'boat', { anchor: 'end', size: 12 }) + arrow(206, 152, 256, 152, 'qf-neg', 3) + label(231, 146, p.stream || 'current', { size: 12 });
    s += `<path d="M${x},${B - 16} l-8,9 v9 h16 v-9 Z" class="qf-acc2" fill="currentColor"/>`;
    if (p.width) s += line(296, T, 296, B, 1.2) + label(290, 84, p.width, { anchor: 'end', size: 12, italic: true });
    return s;
  }

  // A straight track: range: [from, to, step]; at: position of the object; v, a: { dir: 1 | -1, label }; stops: [[x, label]]; moves: [[from, to]] drawn above.
  function track(p) {
    const [a, b, st] = p.range || [-4, 4, 1], X = (x) => 30 + ((x - a) / (b - a)) * 260, y = 128, x = X(p.at ?? 0);
    let s = line(24, y, 298, y, 2);
    ticks(a, b, st).forEach((t) => { s += line(X(t), y - 4, X(t), y + 4, 1.4) + label(X(t), y + 20, String(t).replace('-', '−'), { size: 11, ...sym }); });
    s += label(300, y + 38, p.unit || 'x (m)', { size: 12, anchor: 'end', ...sym });
    if (p.at !== null) s += `<g class="qf-acc2"><rect x="${r1(x - 15)}" y="${y - 24}" width="30" height="15" rx="3" fill="currentColor"/></g>` + `<circle cx="${r1(x - 8)}" cy="${y - 6}" r="4" fill="currentColor"/><circle cx="${r1(x + 8)}" cy="${y - 6}" r="4" fill="currentColor"/>`;
    const arr = (o, yy, cls) => (o ? arrow(x - o.dir * 26, yy, x + o.dir * 26, yy, cls, 3) + label(x + o.dir * 34, yy + 5, o.label, { anchor: o.dir > 0 ? 'start' : 'end', size: 13 }) : '');
    s += arr(p.v, y - 42, 'qf-net') + arr(p.a, y - 68, 'qf-pos');
    (p.moves || []).forEach(([m, n], i) => { const yy = 84 - i * 22; s += arrow(X(m), yy, X(n), yy, i % 2 ? 'qf-pos' : 'qf-net', 2.6); });
    for (const [t, name] of p.stops || []) s += dot(X(t), y, 4.5) + label(X(t), y - 12, name, { size: 12, weight: 600 });
    return s;
  }

  return { plot, sketches, 'data-table': dataTable, arcs, cabin, slope, 'fall-timer': fallTimer, vectors, launch, river, track, ...forceKinds(kit), ...energyKinds(kit), ...momentumKinds(kit), ...rotationKinds(kit), ...systemKinds(kit), ...graphKinds(kit) };
}
