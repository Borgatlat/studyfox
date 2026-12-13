// Figure kit for physics questions: figure({ kind, params, alt }) returns an SVG string. No DOM, so the website, the
// iOS app (as an SVG string) and the checker can all use it. Lines and text use currentColor so figures follow the
// theme; colored parts use the qf-* classes in css/sims.css (red = positive, blue = negative, amber = forces).
// Every figure carries its alt text as role="img" + <title>. Unknown kinds return ''.

import { mechKinds } from '../mech/figures.js';

const W = 320, H = 200;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (x) => Math.round(x * 10) / 10;
let uid = 0;

/** A label with simple subscripts: U_E, W_{ext}, F₁ (already Unicode) all work. */
let drawn = null; // set by figureLabels() to collect every label drawn
function label(x, y, s, o = {}) {
  const t = String(s ?? '');
  if (drawn && t.trim() && !o.symbol) drawn.push(t.trim()); // o.symbol: a circuit symbol (the V in a meter), not a name
  const m = t.match(/^(.*?)_\{?([^}\s]+)\}?(.*)$/);
  const body = m ? `${esc(m[1])}<tspan baseline-shift="sub" font-size="${(o.size || 13) * 0.75}">${esc(m[2])}</tspan>${esc(m[3])}` : esc(t);
  return `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.size || 13}" text-anchor="${o.anchor || 'middle'}"${o.cls ? ` class="${o.cls}"` : ' fill="currentColor"'}${o.italic ? ' font-style="italic"' : ''}${o.weight ? ` font-weight="${o.weight}"` : ''}>${body}</text>`;
}
function arrow(x1, y1, x2, y2, cls = 'qf-acc', w = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9 + w;
  const p = (d, s) => `${r1(x2 - h * Math.cos(a + s * 0.42))},${r1(y2 - h * Math.sin(a + s * 0.42))}`;
  const bx = x2 - (h - 2) * Math.cos(a), by = y2 - (h - 2) * Math.sin(a);
  return `<g class="${cls}"><line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(bx)}" y2="${r1(by)}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/><path d="M${r1(x2)},${r1(y2)} L${p(0, 1)} L${p(0, -1)} Z" fill="currentColor"/></g>`;
}
const dash = (x1, y1, x2, y2, o = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 5" opacity=".6"${o}/>`;
const line = (x1, y1, x2, y2, w = 2, extra = '') => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const sign = (q) => (/^\s*[−-]/.test(String(q)) ? -1 : /^\s*\+/.test(String(q)) ? 1 : 0);
function charge(x, y, q, r = 15) {
  const s = sign(q), cls = s > 0 ? 'qf-pos' : s < 0 ? 'qf-neg' : 'qf-mut';
  return `<g class="${cls}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="currentColor" opacity=".9"/></g>${label(x, y + 5, s > 0 ? '+' : s < 0 ? '−' : String(q).trim() === '?' ? '?' : '', { size: 16, cls: 'qf-on', weight: 700 })}`;
}
/** Dimension line between two points with a label in the middle. */
function dim(x1, y1, x2, y2, t) {
  return `${line(x1, y1, x2, y2, 1.2, ' opacity=".7"')}${line(x1, y1 - 5, x1, y1 + 5, 1.2, ' opacity=".7"')}${line(x2, y2 - 5, x2, y2 + 5, 1.2, ' opacity=".7"')}${label((x1 + x2) / 2, (y1 + y2) / 2 - 7, t, { italic: true })}`;
}
const caption = (x, y, t) => label(x, y, t, { size: 12 });
const panelSplit = (n) => Array.from({ length: n }, (_, i) => ((i + 0.5) * W) / n);

// ---- force arrows -------------------------------------------------------------------------------------------
const DIRS = [[/along thread/i, 125], [/(toward )?[−-]x\b|\bleft\b/i, 180], [/(toward )?\+x\b|\bright\b/i, 0], [/(toward )?[−-]y\b|\bdown\b/i, -90], [/(toward )?\+y\b|\bup\b/i, 90]];
function parseForce(s) {
  const t = String(s);
  for (const [re, deg] of DIRS) if (re.test(t)) return { deg, label: t.replace(re, '').replace(/\btoward\b/i, '').replace(/\s+/g, ' ').trim() };
  return { deg: null, label: t.trim() };
}
function forceArrows(p) {
  if (p.compare) return compareArrows(p.compare);
  if (p.same != null) { // two beads, motion arrows inward, force arrows same or opposite to the motion
    const [f] = p.forces || ['F'];
    let s = charge(110, 100, '+') + charge(210, 100, '+');
    s += arrow(80, 140, 105, 140, 'qf-mut', 2) + arrow(240, 140, 215, 140, 'qf-mut', 2) + caption(160, 160, 'motion');
    s += p.same ? arrow(80, 100, 93, 100) + arrow(240, 100, 227, 100) : arrow(127, 100, 155, 100) + arrow(193, 100, 165, 100);
    s = p.same ? `${arrow(60, 100, 92, 100)}${arrow(260, 100, 228, 100)}${charge(110, 100, '+')}${charge(210, 100, '+')}${arrow(80, 140, 105, 140, 'qf-mut', 2)}${arrow(240, 140, 215, 140, 'qf-mut', 2)}`
      : `${charge(110, 100, '+')}${charge(210, 100, '+')}${arrow(110, 100, 60, 100)}${arrow(210, 100, 260, 100)}${arrow(80, 140, 105, 140, 'qf-mut', 2)}${arrow(240, 140, 215, 140, 'qf-mut', 2)}`;
    return s + label(160, 60, `${f}: ${p.same ? 'same way as the motion' : 'opposite to the motion'}`, { size: 12 }) + caption(160, 165, 'motion');
  }
  if (p.opposite) return `${charge(160, 100, '+')}${arrow(145, 100, 70, 100)}${arrow(175, 100, 250, 100, 'qf-net')}${label(95, 88, (p.forces || [])[0] || 'F₁')}${label(225, 88, (p.forces || [])[1] || 'F₂')}`;
  const list = (p.forces || ['F₁ left', 'F₂ up', 'net']).map(parseForce);
  const cx = 160, cy = 105, L = 70;
  const vecs = [];
  let s = `<circle cx="${cx}" cy="${cy}" r="9" fill="currentColor"/>`;
  list.forEach((f, i) => {
    let deg = f.deg;
    if (/^net\b/i.test(f.label) || /\bnet\b/i.test(f.label)) {
      const sx = vecs.reduce((a, v) => a + Math.cos(v), 0), sy = vecs.reduce((a, v) => a + Math.sin(v), 0);
      const len = Math.hypot(sx, sy) || 1;
      const ex = cx + (L * sx) / Math.max(1, len / 1.15), ey = cy - (L * sy) / Math.max(1, len / 1.15);
      s += arrow(cx, cy, ex, ey, 'qf-net') + label(ex + 10 * Math.sign(sx || 1), ey - 8, f.label);
      return;
    }
    if (deg == null) deg = [0, 90, 180, -90][i % 4];
    const a = (deg * Math.PI) / 180;
    vecs.push(a);
    const ex = cx + L * Math.cos(a), ey = cy - L * Math.sin(a);
    s += arrow(cx + 10 * Math.cos(a), cy - 10 * Math.sin(a), ex, ey, i === 0 ? 'qf-acc' : i === 1 ? 'qf-acc2' : 'qf-acc3');
    const lx = cx + (L + 20) * Math.cos(a), ly = cy - (L + 14) * Math.sin(a) + 4;
    s += label(Math.max(30, Math.min(W - 30, lx)), Math.max(14, Math.min(H - 6, ly)), f.label, { anchor: Math.abs(Math.cos(a)) < 0.3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end' });
  });
  return s;
}
function compareArrows(caps) {
  const xs = panelSplit(caps.length);
  return caps.map((c, i) => {
    const x = xs[i], y = 95;
    if (/like|unlike|apart|together/i.test(c)) {
      const apart = /apart/i.test(c) || /^like/i.test(c);
      return `${charge(x - 22, y, '+', 12)}${charge(x + 22, y, apart ? '+' : '−', 12)}${apart ? arrow(x - 36, y, x - 58, y) + arrow(x + 36, y, x + 58, y) : arrow(x - 8, y + 28, x + 4, y + 28) + arrow(x + 8, y + 28, x - 4, y + 28)}${caption(x, 160, c)}`;
    }
    const ang = /perp/i.test(c) ? 90 : /opp/i.test(c) ? 180 : 0, a = (ang * Math.PI) / 180;
    const ox = x - 30, L = 40;
    return `${arrow(ox, y, ox + L, y, 'qf-acc')}${arrow(ox + L, y, ox + L + L * Math.cos(a), y - L * Math.sin(a), 'qf-acc2')}${ang === 180 ? '' : arrow(ox, y, ox + L + L * Math.cos(a), y - L * Math.sin(a), 'qf-net', 2)}${caption(x, 160, c)}`;
  }).join('');
}
function forceComponents(p) {
  const top = [200, 20], bead = [130, 130];
  const [a, b] = p.parts || ['T cos θ up', 'T sin θ left'];
  return `${line(150, 20, 250, 20, 4)}${line(top[0], top[1], bead[0], bead[1], 1.5, ' opacity=".5"')}<circle cx="${bead[0]}" cy="${bead[1]}" r="9" fill="currentColor"/>
    ${arrow(bead[0], bead[1], bead[0] + 50, bead[1] - 78)}${label(bead[0] + 62, bead[1] - 80, p.force || 'T', { anchor: 'start', italic: true })}
    ${arrow(bead[0], bead[1], bead[0], bead[1] - 78, 'qf-acc2', 2)}${label(bead[0] - 8, bead[1] - 60, parseForce(a).label, { anchor: 'end' })}
    ${arrow(bead[0], bead[1], bead[0] + 50, bead[1], 'qf-acc3', 2)}${label(bead[0] + 56, bead[1] + 18, parseForce(b).label, { anchor: 'start' })}
    ${dash(bead[0] + 50, bead[1] - 78, bead[0] + 50, bead[1])}${dash(bead[0], bead[1] - 78, bead[0] + 50, bead[1] - 78)}`;
}

// ---- triangles and ratios ------------------------------------------------------------------------------------
function triangle(x0, y0, wpx, hpx, a, b, h, ang) {
  // horizontal leg a (left to right), then vertical leg b (down), hypotenuse from start to end
  return `${arrow(x0, y0, x0 + wpx, y0, 'qf-acc')}${arrow(x0 + wpx, y0, x0 + wpx, y0 + hpx, 'qf-acc2')}${arrow(x0, y0, x0 + wpx, y0 + hpx, 'qf-net', 2.5)}
    ${label(x0 + wpx / 2, y0 - 8, a)}${label(x0 + wpx + 8, y0 + hpx / 2 + 4, b, { anchor: 'start' })}${h ? label(x0 + wpx / 2 - 12, y0 + hpx / 2 + 16, h, { anchor: 'end' }) : ''}
    <path d="M${x0 + wpx - 10},${y0} v10 h10" fill="none" stroke="currentColor" stroke-width="1"/>${ang ? label(x0 + wpx - 16, y0 + hpx - 18, ang, { italic: true }) : ''}`;
}
function forceTriangle(p) {
  const [a, b] = p.legs || ['a', 'b'];
  return triangle(70, 40, 150, 120, a, b, p.hyp || (p.legs ? '' : '√(a² + b²)'), p.angle);
}
function triangleCompare(p) {
  const shorter = /smaller|weaker/i.test(p.right || '');
  return `${triangle(30, 40, 90, 110, 'qE', 'mg', '', 'θ')}${caption(80, 185, p.left || 'before')}${triangle(185, 40, 90, shorter ? 45 : 150 > 140 ? 140 : 150, 'qE', 'mg', '', '')}${caption(240, 185, p.right || 'after')}`;
}
function ratioBars(p) {
  const bars = (p.bars && p.bars.length ? p.bars : [0.25, 1, 4]);
  const lg = (v) => Math.log(v) / Math.log(4);
  const mid = 160, unit = 34, n = bars.length, rowH = Math.min(36, 150 / n);
  let s = `${line(mid, 12, mid, 24 + n * rowH, 2)}${label(mid, 10 + n * rowH + 28, '×1 (same as before)', { size: 11 })}`;
  bars.forEach((v, i) => {
    const y = 24 + i * rowH, wpx = lg(v) * unit, x = wpx >= 0 ? mid : mid + wpx;
    const ok = Math.abs(v - 1) < 1e-9;
    s += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(4, Math.abs(wpx)))}" height="${r1(rowH * 0.6)}" rx="3" class="${ok ? 'qf-net' : 'qf-acc'}" fill="currentColor"/>`;
    s += label(20, y + rowH * 0.45, 'ABCDE'[i], { anchor: 'start', weight: 700 }) + label(W - 12, y + rowH * 0.45, v >= 1 ? `×${+v.toFixed(2)}` : `×1/${Math.round(1 / v)}`, { anchor: 'end', size: 12 });
  });
  return s;
}

// ---- charges, spheres, materials -----------------------------------------------------------------------------
function sphereSetup(x, sp, p, w) {
  // A sphere can override the picture's rod and ground wire: sp.rod (null = no rod), sp.ground; sp.text is written on the sphere.
  const rodVal = 'rod' in sp ? sp.rod : p.rod, ground = 'ground' in sp ? sp.ground : p.ground;
  const cy = 105, r = 28, rodSign = rodVal || '+';
  const metal = sp.fill !== 'hatched' && !/insul|I$/.test(sp.label || '') || sp.fill === 'solid';
  let s = `${line(x - w / 2 + 10, 175, x + w / 2 - 10, 175, 2)}${line(x, cy + r, x, 175, 4)}`;
  if (p.point) s += charge(x - r - 34, cy, p.point, 12) + label(x - r - 34, cy - 20, p.point, { size: 12, weight: 600 });
  else if (rodVal !== null) s += `<rect x="${x - r - 52}" y="${cy - 8}" width="36" height="16" rx="3" class="${sign(rodSign) > 0 ? 'qf-pos' : 'qf-neg'}" fill="currentColor"/>${label(x - r - 34, cy + 5, sign(rodSign) > 0 ? '+ + +' : '− − −', { size: 11, cls: 'qf-on', weight: 700 })}`;
  s += metal ? `<circle cx="${x}" cy="${cy}" r="${r}" class="qf-metal" fill="currentColor" stroke="currentColor"/>` : `<circle cx="${x}" cy="${cy}" r="${r}" fill="url(#qfh${uid})" stroke="currentColor" stroke-width="1.5"/>`;
  // Charges show only when asked for, or in an explanation picture (electron arrows): a question picture must not give the answer away.
  const ch = sp.charges || (rodVal && p.arrows ? (metal ? (sign(rodSign) > 0 ? 'minus near rod' : 'plus near rod') : 'dipoles') : '');
  if (/near rod/.test(ch)) { const m = /minus/.test(ch) ? '−' : '+'; [-0.6, 0, 0.6].forEach((t) => { s += label(x - r * 0.62 * Math.cos(t), cy + r * 0.62 * Math.sin(t) + 5, m, { size: 15, cls: m === '−' ? 'qf-neg' : 'qf-pos', weight: 700 }); }); }
  // 'plus near rod, opposite far': a neutral sphere whose charge has separated.
  if (/opposite far/.test(ch)) { const m = /minus/.test(ch) ? '+' : '−'; [-0.6, 0, 0.6].forEach((t) => { s += label(x + r * 0.62 * Math.cos(t), cy + r * 0.62 * Math.sin(t) + 5, m, { size: 15, cls: m === '−' ? 'qf-neg' : 'qf-pos', weight: 700 }); }); }
  if (ch === 'dipoles') [[-12, -10], [8, -12], [-8, 10], [12, 8]].forEach(([dx, dy]) => { s += `<ellipse cx="${x + dx}" cy="${cy + dy}" rx="8" ry="4.5" fill="none" stroke="currentColor" stroke-width="1"/>${label(x + dx - 4, cy + dy + 3, '−', { size: 8, cls: 'qf-neg' })}${label(x + dx + 4, cy + dy + 3, '+', { size: 8, cls: 'qf-pos' })}`; });
  if (sp.text) s += label(x, cy + 5, sp.text, { size: 13, weight: 700 });
  if (ground) {
    const gx = x + r + 26;
    s += `<path d="M${x + r * 0.7},${cy + r * 0.7} Q${gx},${cy + 30} ${gx},${170}" fill="none" stroke="currentColor" stroke-width="1.6"/>${line(gx - 10, 172, gx + 10, 172, 2)}${line(gx - 6, 176, gx + 6, 176, 2)}${line(gx - 2, 180, gx + 2, 180, 2)}`;
    if (p.arrows) { const up = /up/.test(p.arrows); s += arrow(gx + 10, up ? 160 : 128, gx + 10, up ? 128 : 160, 'qf-neg', 2) + label(gx + 16, 148, 'e⁻', { anchor: 'start', size: 12, cls: 'qf-neg' }); }
  }
  return s + label(x, cy - r - 10, sp.label || '', { weight: 700 });
}
function spheresStands(p) {
  uid++;
  const sps = p.spheres && p.spheres.length ? p.spheres : [{ label: '', fill: 'solid' }];
  const xs = panelSplit(sps.length).map((x) => x + 14);
  const hatch = `<defs><pattern id="qfh${uid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.2" opacity=".55"/></pattern></defs>`;
  return hatch + sps.map((sp, i) => sphereSetup(xs[i], sp, p, W / sps.length)).join('') + (sps.length === 2 ? line(W / 2, 20, W / 2, 180, 1, ' opacity=".3"') : '');
}
function dipoles(p) {
  const caps = p.compare || (p.material === 'insulator' ? ['insulator: molecules stretch'] : ['metal: free electrons drift', 'insulator: molecules stretch']);
  const xs = panelSplit(caps.length);
  return caps.map((c, i) => {
    const x = xs[i], metal = /metal|conduct/i.test(c);
    let s = `<rect x="${x - 62}" y="40" width="124" height="96" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
      const cx = x - 45 + k * 30, cy = 60 + r * 28;
      s += metal ? `${label(cx, cy + 4, '+', { size: 12, cls: 'qf-pos' })}` : `<ellipse cx="${cx}" cy="${cy}" rx="11" ry="6" fill="none" stroke="currentColor" stroke-width="1"/>${label(cx - 5, cy + 3, '−', { size: 9, cls: 'qf-neg' })}${label(cx + 5, cy + 3, '+', { size: 9, cls: 'qf-pos' })}`;
    }
    if (metal) [[-30, 72], [0, 100], [28, 58], [-12, 120], [40, 112]].forEach(([dx, y], j) => { s += `<circle cx="${x + dx}" cy="${y}" r="3.5" class="qf-neg" fill="currentColor"/>${j % 2 ? arrow(x + dx + 5, y, x + dx + 18, y - 4, 'qf-neg', 1.2) : ''}`; });
    return s + c.split(': ').map((t, j) => caption(x, 160 + j * 16, t)).join(''); // 'metal: what happens' takes two lines, so panels don't collide
  }).join('');
}
// Corners of a triangle or square. charges: labels in corner order (null = empty corner); target: index to ring;
// arrows: [{ at: corner index, deg (0 = right, 90 = up), label, cls }]; side: label for the side length.
const SHAPES = { triangle: [[160, 50], [88, 172], [232, 172]], square: [[115, 52], [215, 52], [215, 152], [115, 152]], tetra: [[160, 30], [84, 128], [158, 160], [238, 122]] };
function cornerShape(p) {
  const pts = SHAPES[p.shape], n = pts.length;
  const cx = pts.reduce((a, q) => a + q[0], 0) / n, cy = pts.reduce((a, q) => a + q[1], 0) / n;
  // A pyramid (tetra) joins every pair of corners: front edges solid, the back edge (corners 1 and 3) dashed.
  let s = p.shape === 'tetra'
    ? [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3]].map(([a, b]) => line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], 1.4, ' opacity=".6"')).join('') + dash(pts[1][0], pts[1][1], pts[3][0], pts[3][1])
    : pts.map((q, i) => dash(q[0], q[1], pts[(i + 1) % n][0], pts[(i + 1) % n][1])).join('');
  if (p.diagonal) s += dash(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
  if (p.side) { const [a, b] = [pts[n - 1], pts[0]]; s += label((a[0] + b[0]) / 2 - 12, (a[1] + b[1]) / 2 + 4, p.side, { italic: true, anchor: 'end' }); }
  (p.charges || []).forEach((q, i) => {
    if (q == null) return;
    const [x, y] = pts[i], ux = x - cx, uy = y - cy, m = Math.hypot(ux, uy) || 1;
    if (i === p.target) s += `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    s += charge(x, y, q, 13) + label(x + (ux / m) * 30, y + (uy / m) * 26 + 4, q, { size: p.labelSize || 12, weight: 600 });
  });
  for (const a of p.arrows || []) {
    const [x, y] = pts[a.at], t = (a.deg * Math.PI) / 180, L = a.len || 40;
    s += arrow(x + 14 * Math.cos(t), y - 14 * Math.sin(t), x + L * Math.cos(t), y - L * Math.sin(t), a.cls || 'qf-acc', 2.5);
    if (a.label) s += label(x + (L + 14) * Math.cos(t), y - (L + 10) * Math.sin(t) + 4, a.label, { size: 12 });
  }
  return s;
}
function chargesShape(p) {
  // Two shapes side by side: panels [{ shape, charges, caption }].
  if (p.panels) return p.panels.map((q, i) => `<g transform="translate(${i * 160 - 19},6) scale(.62)">${cornerShape({ ...q, side: q.side ?? p.side, labelSize: 19 })}</g>${caption(i * 160 + 80, 160, q.caption || '')}`).join('') + line(160, 20, 160, 170, 1, ' opacity=".25"');
  if (SHAPES[p.shape]) return cornerShape(p);
  if (p.shape === 'line') {
    const [a, b] = p.charges || ['+q', '+q'];
    return `${charge(90, 100, a)}${charge(230, 100, b)}${label(90, 70, a, { weight: 600 })}${label(230, 70, b, { weight: 600 })}${dim(90, 140, 230, 140, p.gap || 'd')}`;
  }
  // a point between two charges, the second twice (or more) as far
  const [a, b] = p.charges || ['+q', '+q'];
  const [d1, d2] = p.dist || ['r₁', 'r₂'];
  const A = 60, B = 280, P = p.at != null ? A + (B - A) * p.at : 120; // at: where the point sits, as a fraction of the way from the first charge
  let s = `<circle cx="${P}" cy="100" r="4" fill="currentColor"/>${label(P, 88, p.point || 'X', { weight: 700 })}${charge(A, 100, a)}${charge(B, 100, b)}`;
  s += p.labels ? `${label(A, 66, p.labels[0])}${label(B, 66, p.labels[1])}` : `${label(A, 70, a, { weight: 600 })}${label(B, 70, b, { weight: 600 })}`;
  return s + dim(A, 140, P, 140, d1) + dim(P, 140, B, 140, d2);
}
function chargesAxes(p) {
  const list = p.charges || [];
  const ox = 80, oy = 160, sc = 90 / Math.max(...list.flatMap((c) => c.at).concat([p.r || 0.3]).map(Math.abs).filter(Boolean));
  let s = `${arrow(ox - 20, oy, 290, oy, 'qf-mut', 1.5)}${arrow(ox, oy + 20, ox, 18, 'qf-mut', 1.5)}${label(296, oy + 4, 'x', { anchor: 'start', italic: true })}${label(ox, 12, 'y', { italic: true })}`;
  list.forEach((c) => {
    const x = ox + c.at[0] * sc, y = oy - c.at[1] * sc;
    s += charge(x, y, c.q, 12) + label(x + (c.at[0] || c.at[1] ? 18 : -18), y - 14, c.q, { anchor: c.at[0] || c.at[1] ? 'start' : 'end', size: 12, weight: 600 });
    if (p.distances && (c.at[0] || c.at[1])) s += c.at[0] ? dim(ox, oy + 30, x, oy + 30, `${c.at[0]} ${p.unit || 'm'}`) : dim(ox - 40, oy, ox - 40, y, '').replace(/<text[^]*<\/text>/, '') + label(ox - 46, (oy + y) / 2, `${c.at[1]} ${p.unit || 'm'}`, { anchor: 'end', size: 12 });
  });
  return s;
}

// ---- energy, bars, plates, graphs -----------------------------------------------------------------------------
function energyBars(p) {
  const cases = p.cases || [`${p.label || 'U'}: ${p.to > 0 ? '+' : '−'}`];
  const xs = panelSplit(cases.length), zero = 100;
  return `${line(30, zero, 290, zero, 1.5)}${label(26, zero + 4, '0', { anchor: 'end', size: 12 })}` + cases.map((c, i) => {
    const up = /\+|positive/.test(c.split(':')[1] ?? c) && !/−/.test(c.split(':')[1] ?? '');
    const h = 62, x = xs[i] - 22;
    return `<rect x="${x}" y="${up ? zero - h : zero}" width="44" height="${h}" rx="4" class="${up ? 'qf-pos' : 'qf-neg'}" fill="currentColor" opacity=".85"/>${label(xs[i], up ? zero - h - 8 : zero + h + 16, c.split(':')[0].trim(), { size: 12 })}`;
  }).join('') + (p.cases ? '' : label(250, zero - 40, 'far apart: 0', { size: 11 }));
}
function energyFlow(p) {
  const fwd = (p.sign ?? 1) > 0;
  const box = (x, t) => `<rect x="${x - 55}" y="75" width="110" height="50" rx="10" fill="none" stroke="currentColor" stroke-width="1.6"/>${label(x, 105, t, { weight: 600 })}`;
  return `${box(70, p.from === 'field' ? 'electric force' : p.from || 'hands')}${box(250, p.to || 'U')}${fwd ? arrow(130, 100, 190, 100, 'qf-net') : arrow(190, 100, 130, 100, 'qf-neg')}${label(160, 86, 'energy', { size: 11 })}${caption(160, 160, fwd ? 'work is positive: energy goes in' : 'work is negative: energy comes out')}`;
}
function barCompare(p) {
  const groups = p.before ? [['before', p.before], ['after', p.after]] : p.stack ? [[p.label || '', p.stack]] : [['before', [1, 1.5]], ['after', [2, 4.5]]];
  const max = Math.max(...groups.map(([, a]) => a.reduce((x, y) => x + y, 0)));
  const sc = 130 / max, xs = panelSplit(groups.length), base = 165;
  const names = p.names || ['before', 'after'];
  if (p.before) groups.forEach((g, i) => { g[0] = names[i]; });
  return `${line(30, base, 290, base, 1.5)}` + groups.map(([g, parts], i) => {
    let y = base, s = '';
    parts.forEach((v, k) => { const h = v * sc; y -= h; s += `<rect x="${xs[i] - 28}" y="${r1(y)}" width="56" height="${r1(h)}" class="${k ? 'qf-acc2' : 'qf-acc'}" fill="currentColor" opacity=".9"/>${h > 16 ? label(xs[i], y + h / 2 + 4, `${+v.toFixed(2)}`, { size: 11, cls: 'qf-on' }) : ''}`; });
    const tot = parts.reduce((a, b) => a + b, 0);
    return s + label(xs[i], y - 7, `${+tot.toFixed(2)}${p.unit ? ' ' + p.unit : ''}`, { size: 12, weight: 600 }) + caption(xs[i], base + 18, g);
  }).join('') + (p.legend !== false && groups.some(([, parts]) => parts.length > 1) ? `${label(300, 30, 'bead 1', { anchor: 'end', size: 11, cls: 'qf-acc' })}${label(300, 45, 'bead 2', { anchor: 'end', size: 11, cls: 'qf-acc2' })}` : '');
}
function platesOne(x, p, w = W) {
  const L = x - 40, R = x + 40, top = 40, bot = 150;
  let s = `<rect x="${L - 6}" y="${top}" width="6" height="${bot - top}" class="qf-pos" fill="currentColor"/><rect x="${R}" y="${top}" width="6" height="${bot - top}" class="qf-neg" fill="currentColor"/>`;
  s += label(L - 14, top + 14, '+', { cls: 'qf-pos', weight: 700 }) + label(R + 16, top + 14, '−', { cls: 'qf-neg', weight: 700 });
  if (p.slab) s += `<rect x="${L + 6}" y="${top + 6}" width="${R - L - 12}" height="${bot - top - 12}" rx="3" class="qf-slab" fill="currentColor" opacity=".35"/>`;
  if (p.part) {
    const mid = (top + bot) / 2, sx = p.part === 'gap' ? [L + 2, x] : [L + 2, R - 2], sy = p.part === 'gap' ? [top + 2, bot - 2] : [mid, bot - 2];
    s += `<rect x="${sx[0]}" y="${sy[0]}" width="${sx[1] - sx[0]}" height="${sy[1] - sy[0]}" rx="2" class="qf-slab" fill="currentColor" opacity=".4"/>` + label((sx[0] + sx[1]) / 2, (sy[0] + sy[1]) / 2 + 5, 'κ', { size: 14, weight: 700 });
  }
  const weak = p.slab && p.field !== 'strong';
  const rows = weak ? [70, 120] : [58, 82, 106, 130];
  rows.forEach((y) => { s += arrow(L + 4, y, R - 4, y, 'qf-acc', 1.6); });
  if (p.bound) [60, 95, 130].forEach((y) => { s += label(L + 16, y + 4, '−', { size: 10, cls: 'qf-neg' }) + label(R - 16, y + 4, '+', { size: 10, cls: 'qf-pos' }); });
  if (p.meter) s += `<path d="M${L - 3},${bot} V${bot + 22} H${x - 14} M${x + 14},${bot + 22} H${R + 3} V${bot}" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="${x}" cy="${bot + 22}" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/>${label(x, bot + 27, typeof p.meter !== 'string' || p.meter.length > 3 ? 'V' : p.meter, { size: 12, weight: 700, symbol: true })}${typeof p.meter === 'string' && p.meter.length > 3 ? label(x, bot + 47, p.meter, { size: 12, weight: 600 }) : ""}`;
  if (p.battery === true || p.battery === 'on') s += `<path d="M${L - 3},${top} V${top - 18} H${x - 6} M${x + 6},${top - 18} H${R + 3} V${top}" fill="none" stroke="currentColor" stroke-width="1.4"/>${line(x - 6, top - 28, x - 6, top - 8, 2)}${line(x + 6, top - 23, x + 6, top - 13, 3)}`;
  if (p.battery === 'removed') s += `<g opacity=".4">${line(x - 30, top - 18, x - 10, top - 18, 1.4)}${line(x + 10, top - 22, x + 30, top - 30, 1.4)}</g>${label(x, top - 33, "unhooked", { size: 11 })}`;
  if (p.particle) {
    const y = 95, d = p.particle.move === 'left' ? -1 : 1;
    s += charge(x, y, p.particle.sign || '−', 9) + label(x, 176, p.particle.label || '', { size: 12, weight: 600 });
    if (p.particle.move) s += arrow(x + d * 12, y + 22, x + d * 36, y + 22, 'qf-net', 2.5);
  }
  if (p.labels) s += label(L - 20, bot - 10, p.labels[0], { anchor: 'end', size: 12 }) + label(R + 20, bot - 10, p.labels[1], { anchor: 'start', size: 12 });
  return s;
}
function plates(p) {
  if (p.compare) { const xs = panelSplit(p.compare.length); return p.compare.map((c, i) => platesOne(xs[i], { ...p, slab: i > 0 || /on/.test(c), meter: null, battery: /battery on/.test(c) ? 'on' : /battery off/.test(c) ? 'removed' : undefined }) + caption(xs[i], 190, c)).join(''); }
  return platesOne(160, p);
}
function falloff(p) {
  const x0 = 40, y0 = 170, sx = 250, sy = 140;
  const path = (f) => Array.from({ length: 60 }, (_, i) => { const r = 0.35 + (i / 59) * 2.65; return `${i ? 'L' : 'M'}${r1(x0 + (r / 3) * sx)},${r1(y0 - Math.min(1, f(r) / f(0.35)) * sy)}`; }).join(' ');
  return `${arrow(x0, y0, 300, y0, 'qf-mut', 1.5)}${arrow(x0, y0, x0, 18, 'qf-mut', 1.5)}${label(304, y0 + 4, 'r', { anchor: 'start', italic: true })}
    <path d="${path((r) => 1 / r)}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="2.5"/><path d="${path((r) => 1 / (r * r))}" fill="none" class="qf-neg" stroke="currentColor" stroke-width="2.5"/>
    ${label(230, 112, (p.curves || [])[0] || '1/r', { cls: 'qf-acc' })}${label(140, 150, (p.curves || [])[1] || '1/r²', { cls: 'qf-neg' })}`;
}
function pendulumField(p) {
  const top = [160, 22], ang = (28 * Math.PI) / 180, L = 120, bx = top[0] + L * Math.sin(ang), by = top[1] + L * Math.cos(ang);
  let s = `${line(110, 22, 210, 22, 5)}${line(top[0], top[1], bx, by, 1.8)}${dash(top[0], top[1], top[0], top[1] + L + 10)}<circle cx="${r1(bx)}" cy="${r1(by)}" r="10" class="qf-pos" fill="currentColor"/>${label(bx, by + 5, '+', { size: 13, cls: 'qf-on', weight: 700 })}`;
  s += `<path d="M${top[0]},${top[1] + 40} A40,40 0 0 0 ${r1(top[0] + 40 * Math.sin(ang))},${r1(top[1] + 40 * Math.cos(ang))}" fill="none" stroke="currentColor" stroke-width="1.2"/>${label(top[0] + 10, top[1] + 58, p.angle || 'θ', { italic: true })}`;
  [60, 110, 160].forEach((y) => { s += arrow(20, y, 80, y, 'qf-acc', 1.6); });
  return s + label(50, 186, p.label || 'E', { italic: true, weight: 600 });
}
// Later units (not used by the gold twins yet): field lines of two charges, an arc of charge, a graph, an electroscope.
/** Field strength (arbitrary units) at (x, y) from charges [{ x, y, q }] in figure pixels. */
export const fieldAt = (qs, x, y) => { let ex = 0, ey = 0; for (const o of qs) { const dx = x - o.x, dy = y - o.y, r3 = Math.pow(dx * dx + dy * dy, 1.5) || 1; ex += (o.q * dx) / r3; ey += (o.q * dy) / r3; } return Math.hypot(ex, ey); };
/** The points of field line k (of 8|q| lines, evenly spaced) leaving positive charge c, as the figure draws it. */
export function fieldLine(qs, c, k) {
  const n = 8 * Math.abs(c.q), pts = [];
  let x = c.x + 16 * Math.cos((2 * k * Math.PI) / n), y = c.y + 16 * Math.sin((2 * k * Math.PI) / n);
  for (let i = 0; i < 300; i++) {
    pts.push([x, y]);
    let ex = 0, ey = 0;
    for (const o of qs) { const dx = x - o.x, dy = y - o.y, r3 = Math.pow(dx * dx + dy * dy, 1.5) || 1; ex += (o.q * dx) / r3; ey += (o.q * dy) / r3; }
    const m = Math.hypot(ex, ey) || 1; x += (3 * ex) / m; y += (3 * ey) / m;
    if (x < 0 || x > W || y < 0 || y > H || qs.some((o) => o.q < 0 && Math.hypot(x - o.x, y - o.y) < 14)) break;
  }
  return pts;
}
// charges: [{ x, y, q }] in figure pixels (q sets the number of lines); points: [{ x, y, label }] to mark;
// full: also draw the lines that reach a negative charge from outside the picture, and an arrowhead on every line.
function fieldLines(p) {
  const qs = (p.charges || [{ x: 110, y: 100, q: 1 }, { x: 210, y: 100, q: -1 }]);
  let s = '';
  const head = (pts) => { // a small arrowhead partway along the line, pointing the way the field points
    const i = Math.min(pts.length - 2, Math.max(8, Math.floor(pts.length * 0.5))), [x, y] = pts[i], a = Math.atan2(pts[i + 1][1] - y, pts[i + 1][0] - x);
    const q = (d) => `${r1(x - 9 * Math.cos(a + d))},${r1(y - 9 * Math.sin(a + d))}`;
    return `<path d="M${r1(x)},${r1(y)} L${q(0.45)} L${q(-0.45)} Z" fill="currentColor" opacity=".75"/>`;
  };
  if (p.full) { // trace back from each negative charge by flipping every sign; lines that end on a charge are drawn below
    const flip = qs.map((o) => ({ ...o, q: -o.q }));
    for (const c of flip.filter((o) => o.q > 0)) for (let k = 0; k < 8 * c.q; k++) {
      const pts = fieldLine(flip, c, k), [ex, ey] = pts[pts.length - 1];
      if (flip.some((o) => o.q < 0 && Math.hypot(ex - o.x, ey - o.y) < 18)) continue;
      pts.reverse();
      s += `<path d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)},${r1(y)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="1" opacity=".55"/>${head(pts)}`;
    }
  }
  for (const c of qs.filter((c) => c.q > 0)) for (let k = 0; k < 8 * c.q; k++) {
    const pts = fieldLine(qs, c, k);
    if (p.full) s += head(pts);
    s += `<path d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r1(x)},${r1(y)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="1" opacity=".55"/>`;
  }
  s += qs.map((c) => charge(c.x, c.y, c.q > 0 ? '+' : '−', 13)).join('');
  for (const pt of p.points || []) s += `<circle cx="${r1(pt.x)}" cy="${r1(pt.y)}" r="4" class="qf-acc" fill="currentColor"/>${label(pt.x + 8, pt.y - 7, pt.label, { anchor: 'start', size: 13, weight: 700 })}`;
  return s;
}
// An arc of charge around center point P. degrees: how much of the circle; mid: direction of the arc's middle (90 = up);
// sign '+' or '−'; pieces: show two matching bits and their fields at P; net: direction (deg) of the field at P;
// axes: dashed x and y lines; R: a radius label. Several arcs: { arcs: [{ degrees, mid, sign, label, at: [cx, cy] }] }.
function arcOne(p, cx, cy, R) {
  const deg = p.degrees || 180, mid = p.mid ?? 90, rad = (d) => (d * Math.PI) / 180, P = (d, r = R) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  const [x0, y0] = P(mid - deg / 2), [x1, y1] = P(mid + deg / 2), neg = /−|-/.test(p.sign || '+');
  let s = '';
  if (p.axes) s += dash(cx - R - 20, cy, cx + R + 20, cy) + dash(cx, cy - R - 16, cx, cy + R + 16);
  s += `<path d="M${r1(x0)},${r1(y0)} A${R},${R} 0 ${deg > 180 ? 1 : 0} 0 ${r1(x1)},${r1(y1)}" fill="none" class="${neg ? 'qf-neg' : 'qf-pos'}" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="currentColor"/>${p.pieces && Math.sin(rad(mid)) > 0.5 ? label(cx + 8, cy - 8, p.point || 'P', { anchor: 'start', weight: 700 }) : label(cx + 8, cy + 16, p.point || 'P', { anchor: 'start', weight: 700 })}`;
  if (p.label) { const [lx, ly] = P(mid, R + 18); s += label(lx, ly + 4, p.label, { italic: true }); }
  if (p.R) { const [rx, ry] = P(mid + deg / 2 + (deg < 300 ? 0 : -20)); s += dash(cx, cy, rx, ry) + label((cx + rx) / 2 + 6, (cy + ry) / 2 - 4, p.R, { italic: true, anchor: 'start' }); }
  if (p.pieces) for (const d of [mid - deg / 2 + deg * 0.2, mid + deg / 2 - deg * 0.2]) {
    const [bx, by] = P(d); s += `<circle cx="${r1(bx)}" cy="${r1(by)}" r="5" class="qf-acc" fill="currentColor"/>`;
    const away = d + (neg ? 0 : 180); s += arrow(cx, cy, cx + 42 * Math.cos(rad(away)), cy - 42 * Math.sin(rad(away)), 'qf-acc', 2);
  }
  if (p.net != null) s += arrow(cx, cy, cx + 60 * Math.cos(rad(p.net)), cy - 60 * Math.sin(rad(p.net)), 'qf-net', 3) + label(cx + 72 * Math.cos(rad(p.net)), cy - 70 * Math.sin(rad(p.net)) + 4, 'E', { italic: true, weight: 700 });
  return s;
}
function arc(p) {
  if (p.arcs) return p.arcs.map((a, i) => arcOne(a, a.at?.[0] ?? (i ? 235 : 85), a.at?.[1] ?? 110, 58)).join('');
  return arcOne(p, 160, 105, 70);
}
// A small charged ball hanging on a thread, with a fixed charge directly below. forces: { T, mg, FE: 'up' | 'down' }.
function hangCharge(p) {
  const bx = 160, by = 82, fy = 166;
  let s = `${line(110, 18, 210, 18, 5)}${line(bx, 18, bx, by - 13, 1.6)}${charge(bx, by, p.top || '+q', 13)}${label(bx + 22, by - 8, p.top || '+q', { anchor: 'start', size: 12, weight: 600 })}`;
  s += `${line(bx, fy + 13, bx, 192, 4)}${line(bx - 30, 194, bx + 30, 194, 2)}${charge(bx, fy, p.bottom || '+Q', 13)}${label(bx + 22, fy + 4, p.bottom || '+Q', { anchor: 'start', size: 12, weight: 600 })}`;
  s += `${line(bx - 60, by, bx - 60, fy, 1.2, ' opacity=".7"')}${line(bx - 65, by, bx - 55, by, 1.2)}${line(bx - 65, fy, bx - 55, fy, 1.2)}${label(bx - 68, (by + fy) / 2 + 4, p.gap || 'd', { anchor: 'end', italic: true })}`;
  const f = p.forces;
  if (f) {
    if (f.T) s += arrow(bx + 4, by - 14, bx + 4, by - 52, 'qf-acc', 2.5) + label(bx + 12, by - 42, 'T', { anchor: 'start', italic: true });
    if (f.mg) s += arrow(bx - 4, by + 14, bx - 4, by + 52, 'qf-acc2', 2.5) + label(bx - 12, by + 50, 'mg', { anchor: 'end', italic: true });
    if (f.FE) s += f.FE === 'up' ? arrow(bx + 30, by + 10, bx + 30, by - 30, 'qf-acc3', 2.5) + label(bx + 38, by - 22, 'F_E', { anchor: 'start' }) : arrow(bx + 30, by - 4, bx + 30, by + 36, 'qf-acc3', 2.5) + label(bx + 38, by + 34, 'F_E', { anchor: 'start' });
  }
  return s;
}
// Panels of two beads that attract or repel: pairs [{ a, as, b, bs, act: 'attract' | 'repel', caption? }]. as/bs are signs ('+', '−', '?').
function beadPairs(p) {
  const pairs = p.pairs || [{ a: 'K', as: '−', b: 'L', bs: '?', act: 'attract' }], xs = panelSplit(pairs.length), y = 92;
  return pairs.map((q, i) => {
    const x = xs[i], d = 24, pull = q.act === 'attract';
    // A single bead (no b) or a pair with act 'none' just shows the beads.
    if (q.b == null) return charge(x, y, q.as, 13) + label(x, y - 22, q.a, { weight: 700 }) + (q.caption ? caption(x, 160, q.caption) : '');
    if (q.act === 'none') return charge(x - d, y, q.as, 13) + charge(x + d, y, q.bs, 13) + label(x - d, y - 22, q.a, { weight: 700 }) + label(x + d, y - 22, q.b, { weight: 700 }) + (q.caption ? caption(x, 160, q.caption) : '');
    let s = charge(x - d, y, q.as, 13) + charge(x + d, y, q.bs, 13) + label(x - d, y - 22, q.a, { weight: 700 }) + label(x + d, y - 22, q.b, { weight: 700 });
    s += pull ? arrow(x - d - 22, y + 30, x - d + 4, y + 30, 'qf-acc', 2) + arrow(x + d + 22, y + 30, x + d - 4, y + 30, 'qf-acc', 2) : arrow(x - d + 4, y + 30, x - d - 22, y + 30, 'qf-acc', 2) + arrow(x + d - 4, y + 30, x + d + 22, y + 30, 'qf-acc', 2);
    return s + caption(x, 160, q.caption || `${q.a} and ${q.b} ${pull ? 'attract' : 'repel'}`);
  }).join('') + (pairs.length > 1 ? pairs.slice(1).map((_, i) => line(((i + 1) * W) / pairs.length, 30, ((i + 1) * W) / pairs.length, 175, 1, ' opacity=".25"')).join('') : '');
}
function graph(p) {
  const pts = p.points || [[0, 2], [1, 2], [2, -1], [3, 1], [4, -2]];
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(0, ...ys), Math.max(0, ...ys)];
  const X = (x) => 40 + ((x - x0) / (x1 - x0 || 1)) * 250, Y = (y) => 170 - ((y - y0) / (y1 - y0 || 1)) * 140;
  return `${arrow(36, Y(0), 300, Y(0), 'qf-mut', 1.5)}${arrow(40, 178, 40, 16, 'qf-mut', 1.5)}${label(44, 14, p.y || 'V', { anchor: 'start', italic: true })}${label(304, Y(0) + 4, p.x || 'x', { anchor: 'start', italic: true })}<path d="${pts.map((q, i) => `${i ? 'L' : 'M'}${r1(X(q[0]))},${r1(Y(q[1]))}`).join(' ')}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="2.5"/>${(p.marks || []).map((m) => `<circle cx="${r1(X(m[0]))}" cy="${r1(Y(m[1]))}" r="3.5" fill="currentColor"/>${label(X(m[0]), Y(m[1]) - 9, m[2], { size: 12, weight: 600 })}`).join('')}`;
}
function electroscope(p) {
  const spread = p.spread ?? 1;
  let extra = '';
  if (p.rod) extra += `<rect x="112" y="2" width="96" height="14" rx="3" class="${sign(p.rod) > 0 ? 'qf-pos' : 'qf-neg'}" fill="currentColor"/>${label(160, 13, sign(p.rod) > 0 ? '+ + + +' : '− − − −', { size: 11, cls: 'qf-on', weight: 700 })}`;
  if (p.finger) extra += `<path d="M172,34 H232 V100" fill="none" stroke="currentColor" stroke-width="1.6"/>${line(222, 102, 242, 102, 2)}${line(226, 106, 238, 106, 2)}${line(230, 110, 234, 110, 2)}${label(238, 30, 'finger', { anchor: 'start', size: 11 })}`;
  if (p.caption) extra += caption(160, 196, p.caption);
  return extra + `<circle cx="160" cy="34" r="12" fill="none" stroke="currentColor" stroke-width="2"/>${line(160, 46, 160, 110, 3)}<circle cx="160" cy="130" r="58" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".6"/>
    ${line(160, 110, 160 - 22 * spread, 150, 2.5)}${line(160, 110, 160 + 22 * spread, 150, 2.5)}${p.leaves ? label(160 - 30 * spread, 160, p.leaves, { size: 13, weight: 700 }) + label(160 + 30 * spread, 160, p.leaves, { size: 13, weight: 700 }) : ''}`;
}

// A row of small graphs to choose from: graphs [{ points: [[x, y]...], label }]; y: the axis name.
function graphGrid(p) {
  // path: also draw a path-charges picture, shrunk, above the graphs.
  const gs = p.graphs || [], n = gs.length, w = W / n, T = p.path ? 112 : 34, B = p.path ? 178 : 166;
  const head = p.path ? `<g transform="translate(80,-8) scale(.5)">${pathCharges(p.path)}</g>` : '';
  return head + gs.map((g, i) => {
    const x0 = i * w + 14, x1 = (i + 1) * w - 8, top = T, bot = B, mid = (top + bot) / 2;
    const xs = g.points.map((q) => q[0]), lo = Math.min(...xs), hi = Math.max(...xs), ymax = Math.max(1e-9, ...g.points.map((q) => Math.abs(q[1])));
    const X = (x) => x0 + ((x - lo) / (hi - lo || 1)) * (x1 - x0), Y = (y) => mid - (y / ymax) * (mid - top - 6);
    return `${line(x0, top, x0, bot, 1.2)}${line(x0, mid, x1, mid, 1.2, ' opacity=".6"')}${label(x0 + 4, top - 4, p.y || 'V', { anchor: 'start', size: 11, italic: true, symbol: true })}<path d="${g.points.map((q, k) => `${k ? 'L' : 'M'}${r1(X(q[0]))},${r1(Y(q[1]))}`).join(' ')}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="2"/>${caption((x0 + x1) / 2, p.path ? 194 : 188, g.label)}`;
  }).join('');
}
// Equipotential lines (vertical) with their values left to right, field arrows, and an optional particle and motion arrow.
// values: [V...]; unit: 'V'; particle: { at: index between lines (may be fractional), label }; move: 'left' | 'right'.
function equipotentials(p) {
  const vs = p.values || [10, 20, 30, 40], n = vs.length, xs = vs.map((_, i) => 50 + (i * 220) / (n - 1));
  let s = xs.map((x, i) => dash(x, 30, x, 170) + label(x, 22, `${vs[i]} ${p.unit || 'V'}`, { size: 12, weight: 600 })).join('');
  const toRight = vs[n - 1] < vs[0]; // the field points toward lower potential
  if (p.field !== false) [60, 140].forEach((y) => { s += toRight ? arrow(40, y, 280, y, 'qf-mut', 1.4) : arrow(280, y, 40, y, 'qf-mut', 1.4); });
  if (p.field !== false) s += label(toRight ? 288 : 32, 64, 'E', { italic: true, size: 12, anchor: toRight ? 'start' : 'end' });
  if (p.particle) {
    const x = 50 + (p.particle.at * 220) / (n - 1);
    s += charge(x, 100, p.particle.sign || '−', 11) + label(x, 128, p.particle.label, { size: 12, weight: 700 });
    if (p.move) s += p.move === 'right' ? arrow(x + 14, 100, x + 56, 100, 'qf-net', 3) : arrow(x - 14, 100, x - 56, 100, 'qf-net', 3);
  }
  return s;
}
// Two equal charges with a path: along: 'between' (S to T along the line joining them) or 'bisector' (S to T up the middle).
function pathCharges(p) {
  const q = p.q || '+', a = 90, b = 230, y = 110;
  let s = charge(a, y, q, 13) + charge(b, y, q, 13) + label(a, y + 30, p.labels?.[0] || '', { size: 12, weight: 600 }) + label(b, y + 30, p.labels?.[1] || '', { size: 12, weight: 600 });
  if (p.along === 'bisector') s += arrow(160, 186, 160, 26, 'qf-acc', 2) + label(170, 186, 'S', { anchor: 'start', weight: 700 }) + label(170, 30, 'T', { anchor: 'start', weight: 700 }) + `<circle cx="160" cy="${y}" r="3" fill="currentColor"/>` + label(168, y - 6, 'M', { anchor: 'start', size: 12, weight: 700 });
  else s += arrow(a + 20, y, b - 20, y, 'qf-acc', 2) + label(a + 22, y - 12, 'S', { weight: 700 }) + label(b - 22, y - 12, 'T', { weight: 700 }) + `<circle cx="160" cy="${y}" r="3" fill="currentColor"/>` + label(160, y - 12, 'M', { size: 12, weight: 700 });
  if (p.gap) s += dim(a, 170, b, 170, p.gap);
  return s;
}

// A ring seen edge-on, with its axis. at: 'center' | 'far'; R and x labels; net: 'right' | 'left' draws the field at P.
function ring(p) {
  const cx = 90, cy = 100, px = p.at === 'center' ? cx : 270;
  let s = line(20, cy, 305, cy, 1.2, ' opacity=".5"') + `<ellipse cx="${cx}" cy="${cy}" rx="14" ry="62" fill="none" class="${/−|-/.test(p.sign || '+') ? 'qf-neg' : 'qf-pos'}" stroke="currentColor" stroke-width="5"/>`;
  s += dash(cx, cy, cx, cy - 62) + label(cx - 22, cy - 30, p.R || 'R', { italic: true, anchor: 'end' });
  s += `<circle cx="${px}" cy="${cy}" r="4" fill="currentColor"/>` + label(px + (p.at === 'center' ? 12 : 0), cy - 12, 'P', { weight: 700, anchor: p.at === 'center' ? 'start' : 'middle' });
  if (p.at !== 'center') s += dim(cx, 182, px, 182, p.x || 'x');
  if (p.slant) s += line(cx, cy - 62, px, cy, 2) + line(cx, cy + 62, px, cy, 2); // equal distances from two bits of the ring to P
  if (p.net) s += arrow(px, cy + 18, px + (p.net === 'left' ? -40 : 40), cy + 18, 'qf-net', 3);
  if (p.pieces) s += `<circle cx="${cx}" cy="${cy - 62}" r="5" class="qf-acc" fill="currentColor"/><circle cx="${cx}" cy="${cy + 62}" r="5" class="qf-acc" fill="currentColor"/>` + arrow(px, cy, px + 36, cy + 30, 'qf-acc', 2) + arrow(px, cy, px + 36, cy - 30, 'qf-acc', 2);
  return s;
}
// A rod of charge along x with point P beyond its right end. a: gap label; L: length label; slice: show a piece dx at distance x from P.
function rodPoint(p) {
  const x0 = 40, x1 = 200, P = 272, y = 96;
  let s = `<rect x="${x0}" y="${y - 7}" width="${x1 - x0}" height="14" rx="3" class="qf-pos" fill="currentColor" opacity=".85"/>${label((x0 + x1) / 2, y - 14, p.Q || 'Q', { italic: true })}`;
  s += `<circle cx="${P}" cy="${y}" r="4" fill="currentColor"/>${label(P, y - 12, 'P', { weight: 700 })}`;
  s += dim(x0, 150, x1, 150, p.L || 'L') + dim(x1, 150, P, 150, p.a || 'a');
  if (p.slice) s += `<rect x="128" y="${y - 9}" width="10" height="18" class="qf-acc" fill="currentColor"/>${label(133, y + 26, 'dx', { italic: true, size: 12 })}${dim(133, 180, P, 180, 'x')}`;
  return s;
}
// Uniform field (arrows to the right) through a flat surface seen edge-on, tilted alpha degrees from the field; with its normal.
function fluxSurface(p) {
  const a = ((p.alpha ?? 30) * Math.PI) / 180, cx = 160, cy = 100, L = 70;
  let s = [40, 70, 100, 130, 160].map((y) => arrow(20, y, 300, y, 'qf-mut', 1.3)).join('') + label(306, 44, 'E', { italic: true, anchor: 'start' });
  const dx = L * Math.cos(a), dy = L * Math.sin(a);
  s += line(cx - dx, cy + dy, cx + dx, cy - dy, 5) + label(cx + dx + 6, cy - dy - 6, p.A || 'A', { italic: true, anchor: 'start' });
  s += arrow(cx, cy, cx + 50 * Math.sin(a), cy + 50 * Math.cos(a), 'qf-net', 2.5) + label(cx + 62 * Math.sin(a), cy + 62 * Math.cos(a) + 4, 'n', { italic: true, weight: 700 });
  s += `<path d="M${cx + 34},${cy} A34,34 0 0 0 ${r1(cx + 34 * Math.cos(a))},${r1(cy - 34 * Math.sin(a))}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + label(cx + 44, cy - 8, `${p.alpha ?? 30}°`, { size: 12, anchor: 'start' });
  return s;
}
// Charges [{ x, y, q }] (q is a label) and a closed dashed surface S (an ellipse).
function gaussSurface(p) {
  let s = `<ellipse cx="150" cy="100" rx="${p.rx || 96}" ry="${p.ry || 62}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="7 5"/>${label(150 + (p.rx || 96) * 0.72 + 8, 100 - (p.ry || 62) * 0.72 - 6, 'S', { weight: 700, anchor: 'start' })}`;
  for (const c of p.charges || []) s += charge(c.x, c.y, c.q, 12) + label(c.x, c.y - 18, c.q, { size: 12, weight: 600 });
  return s;
}
// A cube drawn at an angle, with a charge q at its center or at its front-bottom-left corner; face: shade the far right face.
function cube(p) {
  const o = [100, 150], e = 100, k = [42, -34];
  const P = (x, y, z) => [o[0] + x * e + z * k[0], o[1] - y * e + z * k[1]];
  const v = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(([x, y, z]) => P(x, y, z));
  let s = '';
  if (p.face) s += `<path d="M${v[1]} L${v[5]} L${v[6]} L${v[2]} Z" class="qf-acc" fill="currentColor" opacity=".25"/>` + label((v[5][0] + v[2][0]) / 2 + 2, (v[5][1] + v[2][1]) / 2 + 4, 'F', { weight: 700 });
  for (const [a, b, hidden] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5, 1], [5, 6], [6, 7], [7, 4, 1], [0, 4, 1], [1, 5], [2, 6], [3, 7]]) s += hidden ? dash(...v[a], ...v[b]) : line(...v[a], ...v[b], 1.6);
  const at = p.at === 'corner' ? v[0] : p.at === 'face' ? P(0.5, 0.5, 0) : p.at === 'edge' ? P(0.5, 0, 0) : P(0.5, 0.5, 0.5);
  return s + charge(at[0], at[1], p.q || '+', 10) + label(at[0] + (p.at === 'corner' ? -14 : 14), at[1] + 18, p.label || 'q', { italic: true, size: 13 });
}
// Two large parallel sheets seen edge-on: signs [left, right] labels; regions I, II, III; fields: ['left' | 'right' | 0] per region.
function sheets(p) {
  const xs = [120, 200], [a, b] = p.signs || ['+σ', '−σ'];
  let s = xs.map((x, i) => `<rect x="${x - 3}" y="24" width="6" height="150" class="${/−|-/.test(i ? b : a) ? 'qf-neg' : 'qf-pos'}" fill="currentColor"/>`).join('');
  s += label(xs[0], 18, a, { weight: 600, size: 12 }) + label(xs[1], 18, b, { weight: 600, size: 12 });
  [60, 160, 262].forEach((x, i) => { s += label(x, 190, ['I', 'II', 'III'][i], { weight: 700 }); const f = p.fields?.[i]; if (f) s += f === 'left' ? arrow(x + 26, 100, x - 26, 100, 'qf-net', 3) : arrow(x - 26, 100, x + 26, 100, 'qf-net', 3); else if (p.fields) s += label(x, 104, '0', { size: 13 }); });
  return s;
}
// A charged ball of radius R with a dashed sphere of radius r (r in units of R) and point P on it.
// metal: a gray ball with its charge on the surface. hollow: a thin shell.
function sphereR(p) {
  const r = p.r ?? 0.5, sc = 76 / Math.max(1, r), R = sc, rr = sc * r, cx = 150, cy = 100;
  let s = `<circle cx="${cx}" cy="${cy}" r="${r1(R)}" class="${p.metal ? 'qf-mut' : 'qf-pos'}" fill="${p.hollow ? 'none' : 'currentColor'}" opacity="${p.hollow ? 1 : 0.28}" stroke="currentColor" stroke-width="${p.hollow ? 4 : 2}"/>`;
  if (p.metal) s += around(cx, cy, R - 9, R - 9, 12, '+');
  s += `<circle cx="${cx}" cy="${cy}" r="${r1(rr)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  s += line(cx, cy, cx - R * 0.71, cy + R * 0.71, 1.2) + label(cx - R * 0.56 + 5, cy + R * 0.56 + 10, 'R', { italic: true, anchor: 'start' });
  s += `<circle cx="${r1(cx + rr)}" cy="${cy}" r="4" fill="currentColor"/>` + line(cx, cy, cx + rr, cy, 1.2, ' opacity=".7"') + label(cx + rr / 2, cy - 8, 'r', { italic: true }) + label(cx + rr + 10, cy + 4, 'P', { weight: 700, anchor: 'start' });
  return s;
}

// A circuit of capacitors. layout: 'series' | 'parallel' | 'mixed' (C_1 in series with C_2 ∥ C_3); labels per capacitor;
// battery: false for no battery; V: battery label.
function capCircuit(p) {
  const L = 40, R = 270, T = 40, B = 160, Y = 100, labs = p.labels || ['C_1', 'C_2'], bat = p.battery !== false;
  const run = (a, b, gaps, draw) => { let s = '', at = a; for (const [c, h] of [...gaps].sort((u, v) => u[0] - v[0])) { s += draw(at, c - h); at = c + h; } return s + draw(at, b); };
  const wH = (y, gaps) => run(L, R, gaps, (a, b) => line(a, y, b, y, 1.8));
  const wV = (x, gaps) => run(T, B, gaps, (a, b) => line(x, a, x, b, 1.8));
  const capV = (x, lab) => line(x - 4, T - 13, x - 4, T + 13, 3) + line(x + 4, T - 13, x + 4, T + 13, 3) + label(x, T - 20, lab, { italic: true });
  const capH = (x, lab) => line(x - 13, Y - 4, x + 13, Y - 4, 3) + line(x - 13, Y + 4, x + 13, Y + 4, 3) + label(x + 20, Y + 5, lab, { italic: true, anchor: 'start' });
  let s = '';
  if (bat) s += line(L - 14, Y - 4, L + 14, Y - 4, 2) + line(L - 7, Y + 4, L + 7, Y + 4, 4) + (p.V ? label(L - 20, Y + 5, p.V, { italic: true, anchor: 'end' }) : '');
  s += wV(L, bat ? [[Y, 4]] : p.layout === 'parallel' ? [[Y, 4]] : []);
  if (p.layout === 'series') {
    const xs = labs.map((_, i) => L + ((R - L) * (i + 1)) / (labs.length + 1));
    s += wH(T, xs.map((x) => [x, 4])) + wH(B, []) + wV(R, []) + xs.map((x, i) => capV(x, labs[i])).join('');
  } else if (p.layout === 'mixed') {
    s += wH(T, [[120, 4]]) + wH(B, []) + capV(120, labs[0]) + [195, R].map((x, i) => wV(x, [[Y, 4]]) + capH(x, labs[i + 1])).join('');
  } else {
    const xs = bat ? labs.map((_, i) => L + ((R - L) * (i + 1)) / labs.length) : [L, R];
    s += wH(T, []) + wH(B, []) + xs.map((x, i) => (x === L ? '' : wV(x, [[Y, 4]])) + capH(x, labs[i]) + (p.marks ? label(x - 18, Y - 8, i ? '−' : '+', { weight: 700, cls: i ? 'qf-neg' : 'qf-pos' }) + label(x - 18, Y + 18, i ? '+' : '−', { weight: 700, cls: i ? 'qf-pos' : 'qf-neg' }) : '')).join('');
  }
  return s;
}
// A metal sphere of radius a inside a concentric thin shell of radius b.
function shells(p) {
  const cx = 150, cy = 100, a = 34, b = 80, t = (-35 * Math.PI) / 180, u = (215 * Math.PI) / 180;
  let s = `<circle cx="${cx}" cy="${cy}" r="${b}" fill="none" class="qf-neg" stroke="currentColor" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${a}" class="qf-pos" fill="currentColor" opacity=".35" stroke="currentColor" stroke-width="2"/>`;
  s += line(cx, cy, cx + a * Math.cos(t), cy + a * Math.sin(t), 1.4) + label(cx + 0.5 * a * Math.cos(t) + 4, cy + 0.5 * a * Math.sin(t) - 6, p.a || 'a', { italic: true });
  s += line(cx, cy, cx + b * Math.cos(u), cy + b * Math.sin(u), 1.4) + label(cx + 0.6 * b * Math.cos(u) - 4, cy + 0.6 * b * Math.sin(u) - 6, p.b || 'b', { italic: true });
  return s + label(cx, cy + 6, '+Q', { size: 12, weight: 700 }) + label(cx + b * 0.78 + 10, cy - b * 0.78, '−Q', { size: 12, weight: 700, anchor: 'start' });
}

// Charges in a row. charges: signs; labels; gaps: labels between neighbors; arrows: [{ at: index, dir: 'left' | 'right' }].
function lineCharges(p) {
  const qs = p.charges || ['+', '−', '+'], n = qs.length, xs = qs.map((_, i) => 60 + (i * 200) / (n - 1));
  let s = xs.map((x, i) => charge(x, 90, qs[i], 13) + label(x, 64, p.labels?.[i] || '', { italic: true })).join('');
  s += (p.gaps || []).map((g, i) => dim(xs[i], 150, xs[i + 1], 150, g)).join('');
  for (const a of p.arrows || []) { const d = a.dir === 'left' ? -1 : 1; s += arrow(xs[a.at] + d * 16, 90, xs[a.at] + d * 52, 90, 'qf-net', 3); }
  return s;
}
// A small negative bead circling a fixed positive charge Q at radius r with speed v.
function orbit() {
  const cx = 150, cy = 102, R = 72;
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"/>${charge(cx, cy, '+', 14)}${label(cx, cy + 32, '+Q', { weight: 600 })}`
    + line(cx + 14, cy, cx + R - 9, cy, 1.3) + label(cx + 42, cy - 8, 'r', { italic: true }) + charge(cx + R, cy, '−', 9) + arrow(cx + R, cy - 11, cx + R, cy - 56, 'qf-net', 2.5) + label(cx + R + 14, cy - 40, 'v', { italic: true });
}
// A bead floating a height h above a fixed bead in a vertical tube; arrows: the push up and the weight down.
function floatBead(p) {
  const x = 150, y1 = 170, y2 = 85;
  let s = line(x - 18, 12, x - 18, 188, 1.5) + line(x + 18, 12, x + 18, 188, 1.5) + line(x - 18, 188, x + 18, 188, 3) + charge(x, y1, '+', 12) + charge(x, y2, '+', 12);
  s += label(x + 28, y1 + 5, 'q_1', { italic: true, anchor: 'start' }) + label(x + 28, y2 + 5, 'q_2', { italic: true, anchor: 'start' });
  s += line(x - 40, y1, x - 40, y2, 1.2) + line(x - 46, y1, x - 34, y1, 1.2) + line(x - 46, y2, x - 34, y2, 1.2) + label(x - 50, (y1 + y2) / 2 + 4, 'h', { italic: true, anchor: 'end' });
  if (p.arrows) s += arrow(x, y2 - 14, x, y2 - 56, 'qf-acc', 3) + arrow(x, y2 + 14, x, y2 + 56, 'qf-net', 3) + label(x + 28, 40, 'push up', { size: 12, anchor: 'start' }) + label(x + 28, 130, 'weight', { size: 12, anchor: 'start' });
  return s;
}
// Equipotential circles around +Q. rings: [{ r (pixels), v: label, up: label at the upper right, to keep close rings' labels apart }];
// radius: label for the first ring's radius.
function equiCircles(p) {
  const cx = 150, cy = 100, rings = p.rings || [{ r: 42, v: '20 V' }, { r: 84, v: '10 V' }];
  let s = charge(cx, cy, '+', 8) + label(cx - 12, cy + 20, '+Q', { size: 11, weight: 600 });
  for (const g of rings) s += `<circle cx="${cx}" cy="${cy}" r="${r1(g.r)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 4"/>` + label(cx + g.r * 0.71 + 5, g.up ? cy - g.r * 0.71 - 1 : cy + g.r * 0.71 + 8, g.v, { size: 12, weight: 600, anchor: 'start' });
  if (p.radius) { const R = rings[0].r; s += line(cx + 8, cy, cx + R, cy, 1.3) + label(cx + R + 8, cy - 2, p.radius, { size: 12, anchor: 'start' }); }
  return s;
}

// An upright rod of length L with P a distance d out from its middle. pieces: two matching bits and their fields at P.
function rodBisector(p) {
  const x = 90, cy = 100, h = 76, P = 220;
  let s = `<rect x="${x - 7}" y="${cy - h}" width="14" height="${2 * h}" rx="3" class="qf-pos" fill="currentColor" opacity=".85"/>` + line(x - 30, cy - h, x - 30, cy + h, 1.2, ' opacity=".7"') + line(x - 35, cy - h, x - 25, cy - h, 1.2) + line(x - 35, cy + h, x - 25, cy + h, 1.2) + label(x - 40, cy + 4, 'L', { italic: true, anchor: 'end' });
  s += dash(x + 7, cy, P, cy) + `<circle cx="${P}" cy="${cy}" r="4" fill="currentColor"/>` + label(P, cy - 12, 'P', { weight: 700 }) + label((x + P) / 2, cy + (p.pieces ? 5 : -8), p.pieces ? '' : 'd', { italic: true });
  if (p.pieces) for (const k of [-1, 1]) s += `<rect x="${x - 7}" y="${cy + k * 50 - 5}" width="14" height="10" class="qf-acc" fill="currentColor"/>` + dash(x + 7, cy + k * 50, P, cy) + arrow(P, cy, P + 52, cy - k * 20, 'qf-acc', 2);
  return s;
}
// A rod along x from 0 to L, shaded darker where the charge per length is larger.
function rodDensity() {
  const n = 12, w = 200 / n;
  let s = arrow(40, 100, 305, 100, 'qf-mut', 1.4) + label(312, 104, 'x', { italic: true, anchor: 'start' });
  for (let i = 0; i < n; i++) s += `<rect x="${r1(60 + i * w)}" y="90" width="${r1(w + 0.5)}" height="20" class="qf-pos" fill="currentColor" opacity="${(0.12 + (0.83 * i) / (n - 1)).toFixed(2)}"/>`;
  return s + `<rect x="60" y="90" width="200" height="20" fill="none" stroke="currentColor" stroke-width="1.4"/>` + label(60, 130, '0', { size: 12 }) + label(260, 130, 'L', { italic: true });
}
// A ring with a small gap at its right side and P at its center. net: 'toward' | 'away' (from the gap); mark: the bit across from it.
function gapRing(p) {
  const cx = 150, cy = 100, R = 74, g = 0.14, pt = (a) => `${r1(cx + R * Math.cos(a))},${r1(cy + R * Math.sin(a))}`, neg = sign(p.sign || '+') < 0;
  let s = `<path d="M${pt(g)} A${R},${R} 0 1 1 ${pt(-g)}" fill="none" class="${neg ? 'qf-neg' : 'qf-pos'}" stroke="currentColor" stroke-width="7"/>` + label(cx + R + 14, cy + 4, 's', { italic: true, anchor: 'start' });
  s += dash(cx, cy, cx - R * 0.6, cy - R * 0.8) + label(cx - R * 0.36 - 4, cy - R * 0.3 - 12, 'R', { italic: true }) + `<circle cx="${cx}" cy="${cy}" r="4" fill="currentColor"/>` + label(cx, cy + 20, 'P', { weight: 700 });
  if (p.mark) s += `<path d="M${pt(Math.PI - g)} A${R},${R} 0 0 1 ${pt(Math.PI + g)}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="10"/>`;
  if (p.net) s += arrow(cx, cy, cx + (p.net === 'toward' ? 50 : -50), cy, 'qf-net', 3);
  return s;
}
// A cube in a field along x that is stronger at the right face. up: the field points right (true) or left (false).
function fluxBox(p) {
  const x0 = 120, x1 = 200, y0 = 55, y1 = 135, k = [24, -18], d = p.up === false ? -1 : 1;
  let s = `<path d="M${x0},${y0} L${x1},${y0} L${x1},${y1} L${x0},${y1} Z M${x0},${y0} L${x0 + k[0]},${y0 + k[1]} L${x1 + k[0]},${y0 + k[1]} L${x1},${y0} M${x1 + k[0]},${y0 + k[1]} L${x1 + k[0]},${y1 + k[1]} L${x1},${y1}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  for (const y of [75, 115]) s += (d > 0 ? arrow(84, y, 112, y, 'qf-acc', 2) + arrow(230, y - 8, 296, y - 8, 'qf-acc', 3) : arrow(112, y, 84, y, 'qf-acc', 2) + arrow(296, y - 8, 230, y - 8, 'qf-acc', 3));
  return s + arrow(40, 178, 300, 178, 'qf-mut', 1.4) + label(308, 182, 'x', { italic: true, anchor: 'start' }) + dim(x0, 160, x1, 160, 's');
}
// A dome or cone whose open circular end (radius R) faces left, in a uniform field. dir: 'right' | 'left'; cap: draw the flat circle.
function dome(p) {
  const x = 130, cy = 100, R = 60;
  let s = [28, 64, 100, 136, 172].map((y) => (p.dir === 'left' ? arrow(292, y, 24, y, 'qf-mut', 1.3) : arrow(24, y, 292, y, 'qf-mut', 1.3))).join('') + label(304, 34, 'E', { italic: true, anchor: 'start' });
  s += `<path d="${p.shape === 'cone' ? `M${x},${cy - R} L${x + 108},${cy} L${x},${cy + R}` : `M${x},${cy - R} A${R},${R} 0 0 1 ${x},${cy + R}`}" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="3"/>`;
  s += `<ellipse cx="${x}" cy="${cy}" rx="11" ry="${R}" ${p.cap ? 'class="qf-acc" fill="currentColor" fill-opacity=".4"' : 'fill="none" stroke-dasharray="5 4"'} stroke="currentColor" stroke-width="1.8"/>`;
  return s + line(x, cy, x, cy - R, 1.6) + label(x - 18, cy - R / 2 + 10, 'R', { italic: true, anchor: 'end' });
}
// A long wire with an imaginary cylinder of radius r and length L around it; P on its side.
function lineCylinder() {
  const cy = 96, x0 = 90, x1 = 230, R = 46;
  let s = `<rect x="20" y="${cy - 3}" width="280" height="6" class="qf-pos" fill="currentColor"/>`;
  s += line(x0, cy - R, x1, cy - R, 1.5, ' stroke-dasharray="6 4"') + line(x0, cy + R, x1, cy + R, 1.5, ' stroke-dasharray="6 4"');
  s += [x0, x1].map((x) => `<ellipse cx="${x}" cy="${cy}" rx="12" ry="${R}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"/>`).join('');
  s += line(160, cy - 3, 160, cy - R, 1.5) + label(168, cy - R / 2 + 4, 'r', { italic: true, anchor: 'start' }) + `<circle cx="160" cy="${cy - R}" r="4" fill="currentColor"/>` + label(160, cy - R - 10, 'P', { weight: 700 });
  return s + dim(x0, 172, x1, 172, 'L');
}
// End view of a coaxial cable. inner, outer: labels; out: P outside the tube (else between).
function coax(p) {
  const cx = 130, cy = 100, B = 54, o = p.outer || '−λ', i = p.inner || '+λ', r = p.out ? 84 : 32, cls = (q) => (sign(q) < 0 ? 'qf-neg' : 'qf-pos');
  let s = `<circle cx="${cx}" cy="${cy}" r="${B}" fill="none" class="${cls(o)}" stroke="currentColor" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="8" class="${cls(i)}" fill="currentColor"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4"/><circle cx="${cx + r}" cy="${cy}" r="4" fill="currentColor"/>` + line(cx + 8, cy, cx + r, cy, 1.2) + label(p.out ? cx + r + 10 : cx + r + 1, p.out ? cy + 5 : cy - 8, 'P', { weight: 700, anchor: p.out ? 'start' : 'middle' }) + label(cx + (p.out ? 34 : 19), cy + 16, 'r', { italic: true });
  return s + line(cx - 5, cy - 6, 228, 34, 1, ' opacity=".5"') + label(233, 38, i, { size: 13, weight: 600, anchor: 'start' }) + line(cx + B * 0.75, cy + B * 0.75, 228, 164, 1, ' opacity=".5"') + label(233, 168, o, { size: 13, weight: 600, anchor: 'start' });
}
// A ball of radius R with a thin shell (radius r, thickness dr). half: also a dashed sphere at R/2.
function ballShell(p) {
  const cx = 150, cy = 100, R = 82, r = p.half ? 27 : 50;
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="qf-pos" fill="currentColor" opacity=".2"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="6"/>`;
  if (p.half) s += `<circle cx="${cx}" cy="${cy}" r="${R / 2}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  s += line(cx, cy, cx + r, cy, 1.4) + label(cx + r / 2, cy - 6, 'r', { italic: true }) + line(cx, cy, cx - R * 0.71, cy + R * 0.71, 1.2) + label(cx - R * 0.52 - 8, cy + R * 0.52 - 4, 'R', { italic: true, anchor: 'end' });
  return s + line(cx + r * 0.71, cy - r * 0.71, 248, 34, 1, ' opacity=".6"') + label(253, 38, 'dr', { italic: true, anchor: 'start' });
}
// A thick charged slab seen edge-on, reaching d on each side of its middle plane (dashed). P at x (in units of d).
function slabField(p) {
  const cx = 110, x = p.x ?? 0.5, d = 56, P = cx + d * Math.min(x, 3);
  let s = `<rect x="${cx - d}" y="14" width="${2 * d}" height="128" class="qf-pos" fill="currentColor" opacity=".25"/>` + line(cx - d, 14, cx - d, 142, 1.6) + line(cx + d, 14, cx + d, 142, 1.6) + dash(cx, 8, cx, 150);
  s += dim(cx - d, 166, cx, 166, 'd') + dim(cx, 166, cx + d, 166, 'd') + `<circle cx="${P}" cy="72" r="4" fill="currentColor"/>` + label(P, 60, 'P', { weight: 700 });
  return s + line(cx, 72, P, 72, 1.3) + label((cx + P) / 2, 88, 'x', { italic: true });
}

// Two positive charges and point P at a right angle: one left of P, one below it. arrows: their fields at P; net: the total.
function cornerCharges(p) {
  const x = 190, y = 88, labs = p.labels || ['q_1', 'q_2'];
  let s = dash(80, y, x, y) + dash(x, y, x, 172) + line(x - 12, y, x - 12, y + 12, 1) + line(x - 12, y + 12, x, y + 12, 1) + charge(70, y, '+', 13) + label(70, y - 20, labs[0], { italic: true }) + charge(x, 178, '+', 13) + label(x + 22, 183, labs[1], { italic: true, anchor: 'start' });
  if (p.arrows) s += arrow(x, y, x + 46, y, 'qf-acc', 2.2) + label(x + 54, y + 5, 'E_1', { anchor: 'start', italic: true }) + arrow(x, y, x, y - 58, 'qf-acc2', 2.2) + label(x - 8, y - 48, 'E_2', { anchor: 'end', italic: true });
  if (p.net) s += arrow(x, y, x + 46, y - 58, 'qf-net', 3) + label(x + 54, y - 58, 'E', { anchor: 'start', italic: true, weight: 700 });
  return s + `<circle cx="${x}" cy="${y}" r="4" fill="currentColor"/>` + label(x - 10, y - 10, 'P', { weight: 700 });
}
// An electron crossing between two level plates and bending up toward the positive one.
function deflectPath() {
  const x0 = 80, x1 = 230, y = 100;
  let s = `<rect x="${x0}" y="32" width="${x1 - x0}" height="7" class="qf-pos" fill="currentColor"/><rect x="${x0}" y="161" width="${x1 - x0}" height="7" class="qf-neg" fill="currentColor"/>` + label(x0 - 12, 41, '+', { cls: 'qf-pos', weight: 700 }) + label(x0 - 12, 170, '−', { cls: 'qf-neg', weight: 700 });
  for (const x of [110, 155, 200]) s += arrow(x, 46, x, 154, 'qf-mut', 1.3);
  s += label(212, 146, 'E', { italic: true, anchor: 'start' }) + `<path d="M${x0},${y} Q${(x0 + x1) / 2},${y} ${x1},${y - 42} L${x1 + 38},${y - 63}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="2.5"/>`;
  s += dash(x0, y, x1 + 30, y) + line(x1 + 8, y - 42, x1 + 8, y, 1.4) + label(x1 + 16, y - 16, 'y_0', { italic: true, anchor: 'start' });
  return s + charge(30, y, '−', 10) + arrow(42, y, 72, y, 'qf-net', 2.5) + label(56, y - 10, 'v', { italic: true });
}
// Charges q1 (left) and q2 (right) a distance d apart with M halfway. arrows: [dir1, dir2], +1 right or −1 left.
function midCharges(p) {
  const a = 60, b = 260, m = 160, y = 92, sg = p.signs || ['+', '−'], labs = p.labels || ['q_1', 'q_2'];
  let s = dash(a, y, b, y) + charge(a, y, sg[0], 14) + charge(b, y, sg[1], 14) + label(a, y - 22, labs[0], { italic: true }) + label(b, y - 22, labs[1], { italic: true }) + dim(a, 142, b, 142, p.d || 'd');
  if (p.arrows) p.arrows.forEach((d, i) => { const yy = y + (i ? 16 : -16); s += arrow(m, yy, m + d * 46, yy, i ? 'qf-acc2' : 'qf-acc', 2.4) + label(m + d * 56, yy + 5, i ? 'E_2' : 'E_1', { italic: true, anchor: d > 0 ? 'start' : 'end' }); });
  return s + `<circle cx="${m}" cy="${y}" r="4.5" fill="currentColor"/>` + label(m, p.arrows ? y - 34 : y - 12, 'M', { weight: 700 });
}
// A small charged drop at rest between a top and a bottom plate. dir: the field, 'up' | 'down'; forces: show the balance.
function dropField(p) {
  const up = p.dir === 'up', x = 170, y = 98;
  let s = `<rect x="70" y="26" width="200" height="7" class="${up ? 'qf-neg' : 'qf-pos'}" fill="currentColor"/><rect x="70" y="163" width="200" height="7" class="${up ? 'qf-pos' : 'qf-neg'}" fill="currentColor"/>`;
  for (const a of [95, 245]) s += up ? arrow(a, 154, a, 42, 'qf-acc', 1.8) : arrow(a, 42, a, 154, 'qf-acc', 1.8);
  s += label(256, 102, 'E', { italic: true, anchor: 'start' });
  if (p.forces) s += arrow(x, y - 10, x, y - 50, 'qf-acc3', 2.6) + label(x + 10, y - 40, 'F_E', { anchor: 'start' }) + arrow(x, y + 10, x, y + 50, 'qf-acc2', 2.6) + label(x + 10, y + 48, 'mg', { anchor: 'start', italic: true });
  return s + `<circle cx="${x}" cy="${y}" r="9" fill="currentColor" opacity=".75"/>` + label(x - 18, y + 5, p.q || 'q', { italic: true, anchor: 'end' });
}
// Charge against voltage for a capacitor: a straight line to one marked point. area: shade the triangle under it.
function qvGraph(p) {
  const x0 = 70, y0 = 160, x = 230, y = 50;
  return (p.area ? `<path d="M${x0},${y0} L${x},${y} L${x},${y0} Z" class="qf-acc" fill="currentColor" opacity=".3"/>` : '') + arrow(x0, y0, 285, y0, 'qf-mut', 1.5) + arrow(x0, y0, x0, 18, 'qf-mut', 1.5) + label(292, y0 + 4, 'V', { italic: true, anchor: 'start' }) + label(x0 + 8, 20, 'Q', { italic: true, anchor: 'start' })
    + line(x0, y0, x + 22, y - 15, 2.5) + dash(x0, y, x, y) + dash(x, y, x, y0) + `<circle cx="${x}" cy="${y}" r="4" fill="currentColor"/>` + label(x, y0 + 18, p.V || 'V', { size: 12 }) + label(x0 - 6, y + 4, p.Q || 'Q', { size: 12, anchor: 'end' });
}
// End view of a cable: a metal wire of radius a inside a thin tube of radius b.
function cableRadii() {
  const cx = 150, cy = 100, a = 28, b = 80, t = -0.6, u = (3 * Math.PI) / 4;
  return `<circle cx="${cx}" cy="${cy}" r="${b}" fill="none" class="qf-neg" stroke="currentColor" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${a}" class="qf-pos" fill="currentColor" opacity=".4"/><circle cx="${cx}" cy="${cy}" r="${a}" class="qf-pos" fill="none" stroke="currentColor" stroke-width="2"/>`
    + line(cx, cy, cx + a * Math.cos(t), cy + a * Math.sin(t), 1.6) + label(cx + 34, cy - 18, 'a', { italic: true, anchor: 'start' }) + line(cx, cy, cx + b * Math.cos(u), cy + b * Math.sin(u), 1.6) + label(cx - 46, cy + 34, 'b', { italic: true, anchor: 'end' });
}
// Parallel plates with a metal block filling the fraction f of the gap.
function metalGap(p) {
  const L = 95, R = 215, w = (R - L) * (p.f ?? 1 / 3), x = L + (R - L - w) * 0.4, g = [x + 1, x + w - 1];
  let s = `<rect x="${L - 7}" y="28" width="7" height="110" class="qf-pos" fill="currentColor"/><rect x="${R}" y="28" width="7" height="110" class="qf-neg" fill="currentColor"/><rect x="${r1(x)}" y="32" width="${r1(w)}" height="102" class="qf-mut" fill="currentColor" opacity=".45"/>`;
  for (const y of [50, 83, 116]) s += arrow(L + 2, y, g[0] - 3, y, 'qf-acc', 1.5) + arrow(g[1] + 3, y, R - 2, y, 'qf-acc', 1.5);
  return s + dim(x, 22, x + w, 22, 't') + dim(L, 166, R, 166, 'd');
}

// A small bead q moving straight toward a fixed charge Q.
function approach() {
  return dash(86, 100, 236, 100) + charge(60, 100, '+', 10) + label(60, 78, 'q', { italic: true }) + arrow(76, 100, 124, 100, 'qf-net', 2.6) + charge(255, 100, '+', 18) + label(255, 70, 'Q', { italic: true }) + line(255, 118, 255, 160, 4) + line(230, 161, 280, 161, 2.5);
}
// Points A, C and B with their potentials, and a path A → C → B. direct: also the straight route from A to B.
function pathPoints(p) {
  const v = p.v || ['V_A', 'V_C', 'V_B'], A = [60, 140], C = [160, 50], B = [262, 130];
  let s = arrow(A[0] + 8, A[1] - 8, C[0] - 8, C[1] + 7, 'qf-acc', 2.2) + arrow(C[0] + 9, C[1] + 7, B[0] - 9, B[1] - 7, 'qf-acc', 2.2);
  if (p.direct) s += dash(...A, ...B);
  return s + [['A', A, v[0], 22], ['C', C, v[1], -26], ['B', B, v[2], 22]].map(([n, [x, y], t, d]) => `<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/>` + label(x, y + d, n, { weight: 700 }) + label(x, y + d + 16, t, { size: 12 })).join('');
}
// Two positive beads released together. masses: labels; arrows: their speeds after release.
function twoBeads(p) {
  const [a, b] = p.masses || ['m', '3m'];
  let s = charge(130, 95, '+', 11) + charge(192, 95, '+', 18) + label(130, 132, a, { italic: true }) + label(192, 138, b, { italic: true });
  if (p.arrows) s += arrow(114, 95, 44, 95, 'qf-net', 2.6) + arrow(215, 95, 242, 95, 'qf-net', 2.6) + label(78, 84, 'v_1', { italic: true }) + label(230, 84, 'v_2', { italic: true });
  return s;
}
// Two metal spheres joined by a long wire. r: their relative radii; labels: radius labels.
function wiredSpheres(p) {
  const [a, b] = p.r || [1, 2], [la, lb] = p.labels || ['R', '2R'], k = 46 / Math.max(a, b), xs = [66, 254], y = 96;
  return line(xs[0] + a * k, y, xs[1] - b * k, y, 1.8) + [[xs[0], a * k, la], [xs[1], b * k, lb]].map(([x, r, t]) => `<circle cx="${x}" cy="${y}" r="${r1(r)}" class="qf-mut" fill="currentColor" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r1(r)}" fill="none" stroke="currentColor" stroke-width="2"/>` + line(x, y, x, y - r, 1.3) + `<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>` + label(x, y + r + 20, t, { italic: true })).join('');
}
const around = (cx, cy, rx, ry, n, sg) => Array.from({ length: n }, (_, i) => { const t = ((i + 0.5) / n) * 2 * Math.PI; return label(cx + rx * Math.cos(t), cy + ry * Math.sin(t) + 4, sg, { size: 13, weight: 700, cls: sg === '+' ? 'qf-pos' : 'qf-neg' }); }).join('');
// A solid piece of metal with a hollow space and a small charge q in it. gauss: dashed surface in the metal; inner: sign on the wall.
function cavityMetal(p) {
  const neg = /−|-/.test(p.q || '+');
  let s = `<path fill-rule="evenodd" d="M40,100 A120,78 0 1 1 280,100 A120,78 0 1 1 40,100 Z M102,100 A58,38 0 1 0 218,100 A58,38 0 1 0 102,100 Z" class="qf-mut" fill="currentColor" opacity=".32"/><ellipse cx="160" cy="100" rx="120" ry="78" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="160" cy="100" rx="58" ry="38" fill="none" stroke="currentColor" stroke-width="2"/>`;
  s += charge(160, 92, neg ? '−' : '+', 10) + label(160, 122, p.q || '+q', { size: 12, weight: 600 });
  if (p.gauss) s += `<ellipse cx="160" cy="100" rx="88" ry="57" fill="none" class="qf-acc" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>`;
  if (p.inner) s += around(160, 100, 68, 48, 10, p.inner);
  return s;
}
// The edge of a thick piece of metal with charge on its surface and the field just outside. box: a small box across the surface.
function metalSurface(p) {
  const x = 130;
  let s = `<rect x="20" y="20" width="${x - 20}" height="160" class="qf-mut" fill="currentColor" opacity=".32"/>` + line(x, 20, x, 180, 2) + label(62, 104, 'metal', { size: 12 });
  for (let i = 0; i < 7; i++) s += label(x - 9, 36 + i * 22, '+', { size: 14, weight: 700, cls: 'qf-pos' });
  for (const y of [42, 72, 130, 160]) s += arrow(x + 6, y, x + 100, y, 'qf-acc', 1.8);
  if (p.box) s += `<rect x="${x - 32}" y="84" width="64" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4"/>` + label(x + 38, 116, 'A', { italic: true, anchor: 'start' });
  return s + `<circle cx="${x + 16}" cy="101" r="4" fill="currentColor"/>` + (p.box ? '' : label(x + 28, 106, 'P', { weight: 700, anchor: 'start' }));
}
// A charged sphere at the center of a thick metal shell. ground: a wire to the ground; inner, outer: signs on the shell's two surfaces.
function shellGround(p) {
  const cx = 130, cy = 92, a = 46, b = 68, neg = /−|-/.test(p.q || '+');
  let s = `<circle cx="${cx}" cy="${cy}" r="${(a + b) / 2}" fill="none" class="qf-mut" stroke="currentColor" stroke-width="${b - a}" opacity=".32"/><circle cx="${cx}" cy="${cy}" r="${a}" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="${cx}" cy="${cy}" r="${b}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  s += charge(cx, cy - 6, neg ? '−' : '+', 13) + label(cx, cy + 24, p.q || '+Q', { size: 12, weight: 600 });
  if (p.ground) s += line(cx, cy + b, cx, 178, 1.8) + line(cx - 14, 178, cx + 14, 178, 2.2) + line(cx - 9, 183, cx + 9, 183, 2.2) + line(cx - 4, 188, cx + 4, 188, 2.2);
  if (p.inner) s += around(cx, cy, a + 6, a + 6, 8, p.inner);
  if (p.outer) s += around(cx, cy, b - 6, b - 6, 8, p.outer);
  return s + `<circle cx="262" cy="${cy}" r="4" fill="currentColor"/>` + label(274, cy + 5, 'P', { weight: 700, anchor: 'start' });
}

const KINDS = {
  'pendulum-field': pendulumField, 'force-arrows': forceArrows, 'force-components': forceComponents, 'force-triangle': forceTriangle,
  'force-triangle-compare': triangleCompare, 'ratio-bars': ratioBars, 'spheres-stands': spheresStands, dipoles, 'charges-shape': chargesShape,
  'charges-axes': chargesAxes, 'energy-bars': energyBars, 'energy-flow': energyFlow, 'bar-compare': barCompare, plates, 'falloff-graph': falloff,
  'field-lines': fieldLines, arc, graph, electroscope, 'hang-charge': hangCharge, 'bead-pairs': beadPairs, 'graph-grid': graphGrid, equipotentials, 'path-charges': pathCharges, ring, 'rod-point': rodPoint, 'flux-surface': fluxSurface, 'gauss-surface': gaussSurface, cube, sheets, 'sphere-r': sphereR, 'cap-circuit': capCircuit, shells, 'line-charges': lineCharges, orbit, float: floatBead, 'equi-circles': equiCircles,
  'rod-bisector': rodBisector, 'rod-density': rodDensity, 'gap-ring': gapRing, 'flux-box': fluxBox, dome, 'line-cylinder': lineCylinder, coax, 'ball-shell': ballShell, 'slab-field': slabField,
  'corner-charges': cornerCharges, deflect: deflectPath, 'mid-charges': midCharges, drop: dropField, 'qv-graph': qvGraph, 'cable-radii': cableRadii, 'metal-gap': metalGap,
  approach, 'path-points': pathPoints, 'two-beads': twoBeads, 'wired-spheres': wiredSpheres, cavity: cavityMetal, 'metal-surface': metalSurface, 'shell-ground': shellGround,
  ...mechKinds({ label, arrow, line, dash, r1 }),
};
export const FIGURE_KINDS = Object.keys(KINDS);

/**
 * The same SVG with every color written out, for places without css/sims.css or currentColor (the app's native SVG
 * view). colors: { ink, muted, dark }. The qf-* classes mean the same colors as in css/sims.css.
 */
export function figurePlain(spec, colors = {}) {
  const ink = colors.ink || '#111613', dark = !!colors.dark;
  const C = { 'qf-pos': dark ? '#f07470' : '#d64541', 'qf-neg': dark ? '#6ea8ec' : '#2f74c0', 'qf-acc': '#c98a12', 'qf-acc2': '#8a5cc2', 'qf-acc3': '#23948a',
    'qf-net': '#2f9e62', 'qf-mut': colors.muted || '#5b635e', 'qf-metal': dark ? '#6f7a80' : '#b4bcc1', 'qf-slab': '#d6a24a' };
  const stack = [ink]; // the color each open element passes down, as `color` does in CSS
  return figure(spec).replace(/<title>[^]*?<\/title>/, '').replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, (_, close, tag, attrs, self) => {
    if (close) { stack.pop(); return `</${tag}>`; }
    const cls = (attrs.match(/ class="([^"]*)"/)?.[1] || '').split(/\s+/);
    const c = C[cls.find((k) => C[k])] || stack[stack.length - 1];
    let a = attrs.replace(/ (class|font-family|role|aria-label)="[^"]*"/g, '');
    if (cls.includes('qf-on')) a = `${a.replace(/ fill="[^"]*"/, '')} fill="#ffffff"`;
    else if (tag === 'text' && !/ fill=/.test(a)) a += ` fill="${c}"`;
    if (!self) stack.push(c);
    return `<${tag}${a.replace(/currentColor/g, c)}${self}>`;
  });
}

/** The SVG for a figure spec, or '' if the kind is unknown. */
export function figure(spec) {
  const fn = spec && KINDS[spec.kind];
  if (!fn) return '';
  const alt = esc(spec.alt || '');
  return `<svg class="qf" viewBox="0 0 ${W} ${spec.params?.tall || H}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg" font-family="inherit"><title>${alt}</title>${fn(spec.params || {})}</svg>`;
}

/** Every text label a figure draws, for checking that the question text uses the same names. */
export function figureLabels(spec) {
  drawn = [];
  try { figure(spec); return drawn; } finally { drawn = null; }
}
