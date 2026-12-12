// The physics behind the electricity simulations (js/ui/sims/electro.js), with no drawing, so tests/sims.test.js can
// check every number against the formulas in the lessons. Units are in the names or comments.
export const K = 8.99e9, EPS0 = 8.85e-12, QE = 1.6e-19;
const KN = K * 1e-9; // k for charges in nC: volts (or N/C) per nC at 1 m

// ---------- charging by induction ----------
// A sphere of radius R next to a rod, treated as a small charge a distance D from the sphere's center.
export const IND = { R: 0.1, D: 0.2, rod: 6 }; // m, m, nC
/** A fresh, neutral sphere. rod: +1 or −1 (the rod's sign). */
export const induction = (rod = -1, metal = true) => ({ rod, metal, near: false, wire: false, Q: 0 });
/** Change near and/or wire. Net charge changes only while a wire gives electrons a path, and only in metal. */
export function inductionStep(st, change) {
  const n = { ...st, ...change };
  if (n.metal && n.wire) n.Q = n.near ? (-n.rod * IND.rod * IND.R) / IND.D : 0; // whatever makes the sphere's potential zero
  return n;
}
/** The metal sphere's potential in volts: its own charge plus the rod's (exact for a sphere and a point charge). */
export const inductionV = (st) => KN * (st.Q / IND.R + (st.near ? (st.rod * IND.rod) / IND.D : 0));

// ---------- sharing charge ----------
/** Two identical metal spheres touch: each leaves with half the total. Returns a new array. */
export function share(q, i, j) { const n = q.slice(), half = (q[i] + q[j]) / 2; n[i] = half; n[j] = half; return n; }

// ---------- field map: charges [{ x, y (m), q (nC) }] ----------
export function fieldAt(cs, x, y) {
  let ex = 0, ey = 0;
  for (const c of cs) { const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2) || 1e-9, f = (KN * c.q) / (r2 * r || 1e-27); ex += f * dx; ey += f * dy; }
  return [ex, ey]; // N/C
}
export const potentialAt = (cs, x, y) => cs.reduce((v, c) => v + (KN * c.q) / (Math.hypot(x - c.x, y - c.y) || 1e-9), 0); // V

/** One field line from (x, y). dir: 1 along the field, −1 against it. Ends at a charge (end: its index) or far away (end: −1). */
export function traceLine(cs, x, y, dir, { w = 4, h = 2.67, ds = 0.03, r0 = 0.1, max = 900 } = {}) {
  const pts = [[x, y]], pad = 2;
  for (let n = 0; n < max; n++) {
    const unit = (a, b) => { const [ex, ey] = fieldAt(cs, a, b), m = Math.hypot(ex, ey); return m < 1e-6 ? null : [(dir * ex) / m, (dir * ey) / m]; };
    const a = unit(x, y); if (!a) break;
    const b = unit(x + (a[0] * ds) / 2, y + (a[1] * ds) / 2); if (!b) break;
    x += b[0] * ds; y += b[1] * ds; pts.push([x, y]);
    if (n > 3) { const hit = cs.findIndex((c) => c.q * dir < 0 && Math.hypot(x - c.x, y - c.y) < r0); if (hit >= 0) return { pts, end: hit }; }
    if (x < -pad || y < -pad || x > w + pad || y > h + pad) break;
  }
  return { pts, end: -1 };
}
/** Field lines for the whole picture: `per` lines for each nC. Points always run along the field, from + toward −.
 *  The smallest charges go first, spaced evenly; bigger ones then add what they're missing in their widest gaps. (Starting
 *  from the biggest would put too many lines on a small neighbor: this is a flat slice of a 3D field.) */
export function fieldLines(cs, per = 8, o = {}) {
  const r0 = o.r0 ?? 0.1, out = [], ends = cs.map(() => []); // ends: the angles where lines already touch each charge
  const order = cs.map((c, i) => i).filter((i) => cs[i].q).sort((a, b) => Math.abs(cs[a].q) - Math.abs(cs[b].q) || cs[b].q - cs[a].q);
  for (const k of order) {
    const c = cs[k], ang = ends[k], n = Math.round(per * Math.abs(c.q)), dir = Math.sign(c.q), start = [];
    if (!ang.length) for (let i = 0; i < n; i++) start.push(((i + 0.5) / n) * 2 * Math.PI);
    else while (ang.length < n) {
      ang.sort((a, b) => a - b);
      let best = 0, at = 0;
      ang.forEach((a, i) => { const gap = (i + 1 < ang.length ? ang[i + 1] : ang[0] + 2 * Math.PI) - a; if (gap > best) { best = gap; at = a + gap / 2; } });
      if (at > Math.PI) at -= 2 * Math.PI;
      ang.push(at); start.push(at);
    }
    for (const t of start) {
      const l = traceLine(cs, c.x + r0 * Math.cos(t), c.y + r0 * Math.sin(t), dir, o);
      if (l.end >= 0) { const [px, py] = l.pts.at(-1), e = cs[l.end]; ends[l.end].push(Math.atan2(py - e.y, px - e.x)); }
      out.push(dir > 0 ? l.pts : l.pts.reverse());
    }
  }
  return out;
}
/** Equipotential lines: short segments [x1, y1, x2, y2] where V equals each level (marching squares on a grid). */
export function equipotentials(cs, levels, { w = 4, h = 2.67, g = 0.05 } = {}) {
  const nx = Math.ceil(w / g), ny = Math.ceil(h / g), V = [], out = levels.map((v) => ({ v, seg: [] }));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push(potentialAt(cs, i * g, j * g));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * (nx + 1) + i, c = [V[k], V[k + 1], V[k + nx + 2], V[k + nx + 1]];
    const lo = Math.min(...c), hi = Math.max(...c), P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    for (const L of out) {
      if (L.v < lo || L.v > hi || lo === hi) continue;
      const cut = [];
      for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if ((a < L.v) !== (b < L.v)) { const f = (L.v - a) / (b - a), p = P[e], q = P[(e + 1) % 4]; cut.push((p[0] + (q[0] - p[0]) * f) * g, (p[1] + (q[1] - p[1]) * f) * g); } }
      for (let m = 0; m + 3 < cut.length; m += 4) L.seg.push(cut.slice(m, m + 4));
    }
  }
  return out;
}

// ---------- a charge between two plates ----------
export const PARTICLES = { proton: { q: 1, m: 1.673e-27, name: 'proton' }, electron: { q: -1, m: 9.11e-31, name: 'electron' }, alpha: { q: 2, m: 6.64e-27, name: 'alpha particle' } };
/** Plates d meters apart, the positive one at x = 0, `volts` between them (the negative plate is at 0 V).
 *  The particle is let go from rest at x0; s is how far it has moved (m). Energies in eV. */
export function plateRun(kind, volts, d, x0, s) {
  const p = PARTICLES[kind], dir = Math.sign(p.q), end = dir > 0 ? d - x0 : x0, go = Math.min(Math.max(0, s), end);
  const x = x0 + dir * go, V = (a) => volts * (1 - a / d), U = p.q * V(x), Kin = p.q * (V(x0) - V(x));
  const a = (Math.abs(p.q) * QE * volts) / (p.m * d);
  return { x, go, end, V: V(x), V0: V(x0), U, K: Kin, total: p.q * V(x0), v: Math.sqrt((2 * Kin * QE) / p.m), a, T: Math.sqrt((2 * end) / a) };
}

// ---------- capacitor ----------
/** A in cm², d in mm, kappa, fill: how much of the area the slab covers (0 to 1). Returns farads. */
export const capacitance = ({ A, d, kappa = 1, fill = 0 }) => ((EPS0 * A * 1e-4) / (d * 1e-3)) * (1 + (kappa - 1) * fill);
/** Give volts (battery connected) or Q in coulombs (battery removed). Returns C, V, Q, E (V/m), U (J). */
export function capacitor(shape, { volts, Q }) {
  const C = capacitance(shape), V = Q == null ? volts : Q / C, q = C * V;
  return { C, V, Q: q, E: V / (shape.d * 1e-3), U: 0.5 * q * V };
}
