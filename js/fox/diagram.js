// Fox diagrams: the fox describes a picture as simple parts on a grid, and this draws it as SVG in StudyFox's
// plain style. The fox never writes SVG itself. DOM-free, so tests and tools/fox-eval can draw and check it in Node.
//
// Grid: x from 0 to width (right), y from 0 to height (up). Each part: { kind, x, y, x2, y2, size, angle_deg, label }.
// Unused numbers are 0 and an unused label is "". What each kind uses:
//   box       center (x,y), width x2, height y2 (default 1.2 × 0.8), turned angle_deg; label inside
//   circle    center (x,y), radius size; label inside        point    dot at (x,y); label beside it
//   line      (x,y) to (x2,y2)        dashed   same, dashed       rope   same, thin
//   surface   ground or wall from (x,y) to (x2,y2), hatched below when drawn left to right
//   ramp      triangle with corners (x,y), (x2,y), (x2,y2)
//   arrow     (x,y) to (x2,y2), label at the tip (forces, velocity, acceleration, field)
//   dim       measured length from (x,y) to (x2,y2), label in the middle
//   angle     arc at (x,y), radius size, from direction angle_deg turning x2 degrees (+ = counterclockwise)
//   spring    zigzag (x,y) to (x2,y2)  pulley  wheel at (x,y), radius size  wire  circuit wire (x,y) to (x2,y2)
//   battery / resistor / capacitor / bulb   a wire from (x,y) to (x2,y2) with the symbol in the middle
//             (a battery goes from its − end to its + end; the long plate is on the + side)
//   charge    small circle at (x,y), radius size; label "+" or "−" (or a name)
//   arc       thick colored piece of a circle at (x,y), radius size, from angle_deg turning x2 degrees
//   fieldline thin line with an arrow halfway, (x,y) to (x2,y2)
//   text      words at (x,y)
import { esc } from '../util.js';

export const KINDS = ['box', 'circle', 'point', 'line', 'dashed', 'rope', 'surface', 'ramp', 'arrow', 'dim', 'angle', 'spring', 'pulley', 'wire', 'battery', 'resistor', 'capacitor', 'bulb', 'charge', 'fieldline', 'text', 'arc'];
const S = 46, PAD = 26, INK = '#111613', MUTED = '#5b6660', FILL = '#dbe7fb', EDGE = '#3b6fe0';
const ARROWS = ['#7c3aed', '#d97706', '#2563eb', '#dc2626', '#1f8a4c', '#111613'];
const GREEK = { theta: 'θ', alpha: 'α', beta: 'β', omega: 'ω', tau: 'τ', mu: 'μ', lambda: 'λ', Delta: 'Δ', delta: 'δ', phi: 'φ', Phi: 'Φ', epsilon: 'ε', rho: 'ρ', sigma: 'σ', pi: 'π' };
const n = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const r1 = (v) => Math.round(v * 10) / 10;

/** Label text to SVG: theta → θ, F_N → F with a small N, a^2 → a with a small 2. */
function labelSVG(t) {
  const s = String(t ?? '').replace(/\\?\b(theta|alpha|beta|omega|tau|mu|lambda|Delta|delta|phi|Phi|epsilon|rho|sigma|pi)\b/g, (_, g) => GREEK[g]).replace(/[{}$\\]/g, '');
  const m = s.match(/^([^_^]*)([_^])(.+)$/);
  if (!m) return esc(s);
  return `${esc(m[1])}<tspan dy="${m[2] === '_' ? 4 : -6}" font-size="0.72em">${esc(m[3])}</tspan>`;
}
const textWidth = (t, size) => String(t ?? '').replace(/[_^{}$\\]/g, '').replace(/\b(theta|alpha|beta|omega|tau|mu|lambda|Delta|delta|phi|Phi|epsilon|rho|sigma|pi)\b/g, 'x').length * size * 0.56 + 4;

/** Lay out and draw. Returns { svg, labels: [{ text, x, y, w, h }] (pixels), issues: [plain words] }. */
export function drawDiagram(b) {
  const W = Math.min(14, Math.max(2, n(b.width, 8))), H = Math.min(10, Math.max(1.5, n(b.height, 5)));
  const X = (x) => PAD + n(x) * S, Y = (y) => PAD + (H - n(y)) * S;
  const parts = (Array.isArray(b.parts) ? b.parts : []).slice(0, 40);
  const issues = [], labels = [], out = [];
  let arrowNo = 0;
  const late = []; // labels inside shapes, drawn on top of arrows
  const outside = (x, y) => x < -0.05 || y < -0.05 || x > W + 0.05 || y > H + 0.05;

  // Place a label near (px,py), nudging it away from labels already placed.
  const place = (text, px, py, { size = 14, color = INK, weight = 600, prefer = [0, 0] } = {}) => {
    if (!String(text ?? '').trim()) return;
    const w = textWidth(text, size), h = size + 4;
    const tries = [[0, 0], prefer, [0, -16], [0, 16], [18, 0], [-18, 0], [16, -16], [-16, 16], [0, -28], [0, 28]];
    let best = null;
    for (const [dx, dy] of tries) {
      const box = { x: px + dx - w / 2, y: py + dy - h / 2, w, h };
      const hit = labels.some((l) => box.x < l.x + l.w && l.x < box.x + box.w && box.y < l.y + l.h && l.y < box.y + box.h);
      if (!hit) { best = box; break; }
    }
    if (!best) { best = { x: px - w / 2, y: py - h / 2, w, h }; issues.push(`label "${text}" overlaps another label`); }
    labels.push({ text: String(text), ...best });
    out.push(`<text x="${r1(best.x + w / 2)}" y="${r1(best.y + h / 2 + size * 0.36)}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${color}">${labelSVG(text)}</text>`);
  };
  const arrowHead = (x2, y2, ux, uy, col, h = 10) => `<path d="M${r1(x2)},${r1(y2)} L${r1(x2 - ux * h - uy * h * 0.5)},${r1(y2 - uy * h + ux * h * 0.5)} L${r1(x2 - ux * h + uy * h * 0.5)},${r1(y2 - uy * h - ux * h * 0.5)} Z" fill="${col}"/>`;
  const symLabel = (text, mx, my, ux, uy, half) => { const w = textWidth(text, 14) / 2; const d = half + 8 + Math.abs(uy) * w + Math.abs(ux) * 9; place(text, mx + uy * d, my - ux * d); };
  const seg = (p) => [X(p.x), Y(p.y), X(p.x2), Y(p.y2)];
  // A symbol in the middle of a wire: draws the wire on both sides, returns the middle and direction.
  const onWire = (p, gap) => {
    const [x1, y1, x2, y2] = seg(p), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, g = Math.min(gap, L / 2 - 2);
    out.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(mx - ux * g)}" y2="${r1(my - uy * g)}" stroke="${INK}" stroke-width="2.2"/><line x1="${r1(mx + ux * g)}" y1="${r1(my + uy * g)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${INK}" stroke-width="2.2"/>`);
    return { mx, my, ux, uy, g };
  };

  // Shapes first, then arrows and labels on top, so labels are never hidden.
  const order = (k) => (['surface', 'ramp'].includes(k) ? 0 : ['arrow', 'dim', 'angle', 'text', 'point'].includes(k) ? 2 : 1);
  const sorted = parts.map((p, i) => ({ p, i })).sort((a, c) => order(a.p.kind) - order(c.p.kind) || a.i - c.i).map((x) => x.p);
  for (const p of sorted) {
    const k = p.kind;
    if (!KINDS.includes(k)) { issues.push(`unknown part "${k}"`); continue; }
    const ends = ['box', 'circle', 'point', 'pulley', 'charge', 'text', 'angle', 'arc'].includes(k) ? [[p.x, p.y]] : [[p.x, p.y], [p.x2, p.y2]];
    if (k === 'ramp') ends.push([p.x2, p.y2]);
    if (k !== 'box' && ends.some(([x, y]) => outside(n(x), n(y)))) issues.push(`${k} "${p.label || ''}" goes outside the picture`);
    switch (k) {
      case 'box': {
        const w = (n(p.x2) || 1.2) * S, h = (n(p.y2) || 0.8) * S, cx = X(p.x), cy = Y(p.y), a = -n(p.angle_deg);
        if (outside(n(p.x), n(p.y))) issues.push(`box "${p.label || ''}" is outside the picture`);
        out.push(`<rect x="${r1(cx - w / 2)}" y="${r1(cy - h / 2)}" width="${r1(w)}" height="${r1(h)}" rx="5" fill="${FILL}" stroke="${EDGE}" stroke-width="2"${a ? ` transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)})"` : ''}/>`);
        if (p.label) labels.push({ text: p.label, x: cx - textWidth(p.label, 14) / 2, y: cy - 9, w: textWidth(p.label, 14), h: 18, inside: true }), late.push(`<text x="${r1(cx)}" y="${r1(cy + 5)}" text-anchor="middle" font-size="14" font-weight="650" fill="${INK}">${labelSVG(p.label)}</text>`);
        break;
      }
      case 'circle': case 'pulley': case 'charge': {
        const r = (n(p.size) || (k === 'charge' ? 0.3 : 0.6)) * S, cx = X(p.x), cy = Y(p.y);
        const sign = String(p.label).trim();
        const fill = k === 'charge' ? (/^[+]/.test(sign) ? '#fde2e2' : /^[−-]/.test(sign) ? '#dbe7fb' : '#eef1ef') : k === 'pulley' ? '#eef1ef' : FILL;
        out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}" stroke="${k === 'charge' && /^[+]/.test(sign) ? '#dc2626' : EDGE}" stroke-width="2"/>`);
        if (k === 'pulley') out.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="3.5" fill="${INK}"/>`), place(p.label, cx, cy - r - 12);
        else if (p.label) { const inside = textWidth(p.label, 14) < r * 2; inside ? (labels.push({ text: p.label, x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, inside: true }), out.push(`<text x="${r1(cx)}" y="${r1(cy + 5)}" text-anchor="middle" font-size="${k === 'charge' ? 16 : 14}" font-weight="700" fill="${INK}">${labelSVG(p.label)}</text>`)) : place(p.label, cx, cy - r - 12); }
        break;
      }
      case 'point': out.push(`<circle cx="${r1(X(p.x))}" cy="${r1(Y(p.y))}" r="4" fill="${INK}"/>`); place(p.label, X(p.x) + 14, Y(p.y) - 12); break;
      case 'line': case 'dashed': case 'rope': case 'wire': {
        const [x1, y1, x2, y2] = seg(p);
        out.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${k === 'dashed' ? MUTED : INK}" stroke-width="${k === 'rope' ? 1.6 : k === 'dashed' ? 1.6 : 2.2}"${k === 'dashed' ? ' stroke-dasharray="6 5"' : ''} stroke-linecap="round"/>`);
        if (p.label) { const L = Math.hypot(x2 - x1, y2 - y1) || 1; place(p.label, (x1 + x2) / 2 + ((y2 - y1) / L) * 16, (y1 + y2) / 2 - ((x2 - x1) / L) * 16); }
        break;
      }
      case 'surface': {
        const [x1, y1, x2, y2] = seg(p), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        let hatch = '';
        for (let d = 8; d < L; d += 12) { const hx = x1 + ux * d, hy = y1 + uy * d; hatch += `M${r1(hx)},${r1(hy)} l${r1(-uy * 9 - ux * 6)},${r1(ux * 9 - uy * 6)} `; }
        out.push(`<path d="${hatch}" stroke="${MUTED}" stroke-width="1.2"/><line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${INK}" stroke-width="2.4"/>`);
        if (p.label) place(p.label, (x1 + x2) / 2 + uy * 22, (y1 + y2) / 2 - ux * 22 + 22);
        break;
      }
      case 'ramp': {
        const pts = [[X(p.x), Y(p.y)], [X(p.x2), Y(p.y)], [X(p.x2), Y(p.y2)]];
        out.push(`<path d="M${pts.map((q) => q.map(r1).join(',')).join(' L')} Z" fill="#eef1ef" stroke="${INK}" stroke-width="2"/>`);
        if (p.label) place(p.label, (pts[0][0] + pts[1][0]) / 2, pts[0][1] + 16);
        break;
      }
      case 'arrow': case 'fieldline': {
        const [x1, y1, x2, y2] = seg(p), L = Math.hypot(x2 - x1, y2 - y1);
        if (L < 4) { issues.push(`arrow "${p.label || ''}" has no length`); break; }
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        if (k === 'fieldline') {
          const mx = (x1 + x2) / 2 + ux * 5, my = (y1 + y2) / 2 + uy * 5;
          out.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${MUTED}" stroke-width="1.4"/>${arrowHead(mx, my, ux, uy, MUTED, 8)}`);
          if (p.label) place(p.label, (x1 + x2) / 2 - uy * 14, (y1 + y2) / 2 + ux * 14, { color: MUTED, size: 13 });
          break;
        }
        const col = ARROWS[arrowNo++ % ARROWS.length];
        out.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2 - ux * 7)}" y2="${r1(y2 - uy * 7)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>${arrowHead(x2, y2, ux, uy, col)}`);
        const lw = textWidth(p.label, 14) / 2, gap = 9 + Math.abs(ux) * lw + Math.abs(uy) * 10;
        place(p.label, x2 + ux * gap, y2 + uy * gap, { color: col, weight: 700, prefer: [-uy * 18, ux * 18 - 10] });
        break;
      }
      case 'dim': {
        const [x1, y1, x2, y2] = seg(p), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        out.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${MUTED}" stroke-width="1.4"/>${arrowHead(x2, y2, ux, uy, MUTED, 7)}${arrowHead(x1, y1, -ux, -uy, MUTED, 7)}`
          + `<line x1="${r1(x1 - uy * 6)}" y1="${r1(y1 + ux * 6)}" x2="${r1(x1 + uy * 6)}" y2="${r1(y1 - ux * 6)}" stroke="${MUTED}" stroke-width="1.4"/><line x1="${r1(x2 - uy * 6)}" y1="${r1(y2 + ux * 6)}" x2="${r1(x2 + uy * 6)}" y2="${r1(y2 - ux * 6)}" stroke="${MUTED}" stroke-width="1.4"/>`);
        place(p.label, (x1 + x2) / 2 + uy * 14, (y1 + y2) / 2 - ux * 14, { color: MUTED });
        break;
      }
      case 'arc': {
        const r = (n(p.size) || 1) * S, a0 = (n(p.angle_deg) * Math.PI) / 180, sweep = (n(p.x2) * Math.PI) / 180, cx = X(p.x), cy = Y(p.y);
        if (!sweep) { issues.push(`arc "${p.label || ''}" has no size (x2 is the turn in degrees)`); break; }
        const a1 = a0 + sweep, col = ARROWS[arrowNo++ % ARROWS.length];
        out.push(`<path d="M${r1(cx + r * Math.cos(a0))},${r1(cy - r * Math.sin(a0))} A${r1(r)},${r1(r)} 0 ${Math.abs(sweep) > Math.PI ? 1 : 0} ${sweep > 0 ? 0 : 1} ${r1(cx + r * Math.cos(a1))},${r1(cy - r * Math.sin(a1))}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`);
        const am = a0 + sweep / 2; place(p.label, cx + (r + 18) * Math.cos(am), cy - (r + 18) * Math.sin(am), { color: col, weight: 700 });
        break;
      }
      case 'angle': {
        const r = (n(p.size) || 0.8) * S, a0 = (n(p.angle_deg) * Math.PI) / 180, sweep = (n(p.x2) * Math.PI) / 180, cx = X(p.x), cy = Y(p.y);
        if (!sweep) { issues.push(`angle "${p.label || ''}" has no size (x2 is the turn in degrees)`); break; }
        const a1 = a0 + sweep, sx = cx + r * Math.cos(a0), sy = cy - r * Math.sin(a0), ex = cx + r * Math.cos(a1), ey = cy - r * Math.sin(a1);
        out.push(`<path d="M${r1(sx)},${r1(sy)} A${r1(r)},${r1(r)} 0 ${Math.abs(sweep) > Math.PI ? 1 : 0} ${sweep > 0 ? 0 : 1} ${r1(ex)},${r1(ey)}" fill="none" stroke="${MUTED}" stroke-width="1.6"/>`);
        const am = a0 + sweep / 2; place(p.label, cx + (r + 14) * Math.cos(am), cy - (r + 14) * Math.sin(am), { color: INK });
        break;
      }
      case 'spring': {
        const [x1, y1, x2, y2] = seg(p), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, lead = Math.min(12, L / 6), coils = 8;
        let d = `M${r1(x1)},${r1(y1)} L${r1(x1 + ux * lead)},${r1(y1 + uy * lead)}`;
        for (let i = 1; i <= coils * 2; i++) { const t = lead + ((L - 2 * lead) * (i - 0.5)) / (coils * 2), s = i % 2 ? 7 : -7; d += ` L${r1(x1 + ux * t - uy * s)},${r1(y1 + uy * t + ux * s)}`; }
        d += ` L${r1(x2 - ux * lead)},${r1(y2 - uy * lead)} L${r1(x2)},${r1(y2)}`;
        out.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`);
        if (p.label) place(p.label, (x1 + x2) / 2 + uy * 20, (y1 + y2) / 2 - ux * 20);
        break;
      }
      case 'battery': { const { mx, my, ux, uy } = onWire(p, 5); out.push(`<line x1="${r1(mx + ux * 5 - uy * 14)}" y1="${r1(my + uy * 5 + ux * 14)}" x2="${r1(mx + ux * 5 + uy * 14)}" y2="${r1(my + uy * 5 - ux * 14)}" stroke="${INK}" stroke-width="2.2"/><line x1="${r1(mx - ux * 5 - uy * 7)}" y1="${r1(my - uy * 5 + ux * 7)}" x2="${r1(mx - ux * 5 + uy * 7)}" y2="${r1(my - uy * 5 - ux * 7)}" stroke="${INK}" stroke-width="4"/>`); symLabel(p.label, mx, my, ux, uy, 14); break; }
      case 'capacitor': { const { mx, my, ux, uy } = onWire(p, 5); for (const s of [-5, 5]) out.push(`<line x1="${r1(mx + ux * s - uy * 12)}" y1="${r1(my + uy * s + ux * 12)}" x2="${r1(mx + ux * s + uy * 12)}" y2="${r1(my + uy * s - ux * 12)}" stroke="${INK}" stroke-width="2.6"/>`); symLabel(p.label, mx, my, ux, uy, 12); break; }
      case 'resistor': { const { mx, my, ux, uy, g } = onWire(p, 18); let d = `M${r1(mx - ux * g)},${r1(my - uy * g)}`; for (let i = 1; i <= 6; i++) { const t = -g + (2 * g * (i - 0.5)) / 6, s = i % 2 ? 7 : -7; d += ` L${r1(mx + ux * t - uy * s)},${r1(my + uy * t + ux * s)}`; } d += ` L${r1(mx + ux * g)},${r1(my + uy * g)}`; out.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="2"/>`); symLabel(p.label, mx, my, ux, uy, 7); break; }
      case 'bulb': { const { mx, my, ux, uy } = onWire(p, 11); out.push(`<circle cx="${r1(mx)}" cy="${r1(my)}" r="11" fill="#fff7d6" stroke="${INK}" stroke-width="2"/><path d="M${r1(mx - 6)},${r1(my - 6)} L${r1(mx + 6)},${r1(my + 6)} M${r1(mx + 6)},${r1(my - 6)} L${r1(mx - 6)},${r1(my + 6)}" stroke="${INK}" stroke-width="1.4"/>`); symLabel(p.label, mx, my, ux, uy, 11); break; }
      case 'text': place(p.label, X(p.x), Y(p.y), { weight: 500, color: INK }); break;
      default: break;
    }
  }
  out.push(...late);
  const vw = W * S + PAD * 2, vh = H * S + PAD * 2;
  for (const l of labels) if (l.x < -2 || l.y < -2 || l.x + l.w > vw + 2 || l.y + l.h > vh + 2) issues.push(`label "${l.text}" is cut off at the edge`);
  // Crop to what is drawn, so a picture with empty space doesn't sit small in a big frame.
  const pts = [];
  for (const p of parts) {
    if (!KINDS.includes(p.kind)) continue;
    const r = ['circle', 'pulley', 'charge', 'angle', 'arc'].includes(p.kind) ? (n(p.size) || 0.6) * S : p.kind === 'box' ? Math.max(n(p.x2) || 1.2, n(p.y2) || 0.8) * S * 0.6 : 14;
    const ends = ['box', 'circle', 'point', 'pulley', 'charge', 'text', 'angle', 'arc'].includes(p.kind) ? [[p.x, p.y]] : p.kind === 'ramp' ? [[p.x, p.y], [p.x2, p.y], [p.x2, p.y2]] : [[p.x, p.y], [p.x2, p.y2]];
    for (const [x, y] of ends) pts.push([X(x) - r, Y(y) - r], [X(x) + r, Y(y) + r]);
  }
  for (const l of labels) pts.push([l.x, l.y], [l.x + l.w, l.y + l.h]);
  let [x0, y0, x1, y1] = [0, 0, vw, vh];
  if (pts.length) {
    x0 = Math.max(0, Math.min(...pts.map((q) => q[0])) - 16); y0 = Math.max(0, Math.min(...pts.map((q) => q[1])) - 16);
    x1 = Math.min(vw, Math.max(...pts.map((q) => q[0])) + 16); y1 = Math.min(vh, Math.max(...pts.map((q) => q[1])) + 16);
    if (x1 - x0 < 160) { const c = (x0 + x1) / 2; x0 = c - 80; x1 = c + 80; }
    if (y1 - y0 < 90) { const c = (y0 + y1) / 2; y0 = c - 45; y1 = c + 45; }
  }
  const aria = esc(b.caption || `Diagram: ${parts.map((p) => p.label).filter(Boolean).join(', ')}`);
  const svg = `<svg class="fox-diagram" viewBox="${r1(x0)} ${r1(y0)} ${r1(x1 - x0)} ${r1(y1 - y0)}" width="${r1(x1 - x0)}" role="img" aria-label="${aria}" font-family="system-ui, sans-serif"><style>text{paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}</style>${out.join('')}</svg>`;
  return { svg, labels, issues: [...new Set(issues)] };
}

/** The strict JSON schema for a diagram block (OpenAI structured output: every field required). */
export function diagramSchema(obj, str, num) {
  return obj({
    type: { type: 'string', enum: ['diagram'] }, width: num, height: num, caption: str,
    parts: { type: 'array', items: obj({ kind: { type: 'string', enum: KINDS }, x: num, y: num, x2: num, y2: num, size: num, angle_deg: num, label: str }) },
  });
}
