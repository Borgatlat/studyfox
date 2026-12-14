// Drawings for Mechanics Unit 4 (momentum): carts on a track before and after, pucks that meet seen from above, a ball that bounces,
// momentum on a number line, a ball on a string that hits a block, and a dart that goes through a block. Added to the figure kit
// by figures.js. DOM-free. The canvas is 320 x 200 (or `tall`).
const rad = (d) => (d * Math.PI) / 180;

export function momentumKinds({ label, arrow, line, dash, r1 }) {
  const sym = { symbol: true };
  const box = (x, y, w, h, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="4" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"${extra}/>`;
  const ball = (x, y, r, extra = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"${extra}/>`;
  const wheel = (x, y) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="4.5" fill="currentColor"/>`;
  const span = (x1, x2, y, t) => line(x1, y, x2, y, 1.2) + line(x1, y - 5, x1, y + 5, 1.2) + line(x2, y - 5, x2, y + 5, 1.2) + (t ? label((x1 + x2) / 2, y + 16, t, { size: 12, italic: t.length < 3 }) : '');
  const tall = (x, y1, y2, t, side = -1) => line(x, y1, x, y2, 1.2) + line(x - 5, y1, x + 5, y1, 1.2) + line(x - 5, y2, x + 5, y2, 1.2) + (t ? label(x + side * 9, (y1 + y2) / 2 + 4, t, { size: 13, italic: t.length < 3, anchor: side < 0 ? 'end' : 'start' }) : '');

  // Carts on a level track, one track for each moment. rows: [{ title, carts: [{ x: middle, w, m: label on it, name: under the track,
  // v: arrow length (minus is left), vl: its label, f: a force arrow, fl: its label }] }]; block: no wheels; spring: draw a spring on the cart's right side.
  function carts(p) {
    const rows = p.rows || [{ carts: [{ x: 90, m: 'A', v: 50, vl: 'v' }, { x: 230, m: 'B' }] }], H = (p.tall || 200) / rows.length;
    return rows.map((g, i) => {
      const top = i * H, fl = top + (rows.length > 1 ? H - 23 : 132), hh = 26;
      let s = line(14, fl, 306, fl, 2) + (g.title ? label(14, top + 16, g.title, { size: 12, weight: 600, anchor: 'start', ...sym }) : '') + (i ? line(14, top + 1, 306, top + 1, 1, ' opacity=".2"') : '');
      for (const c of g.carts) {
        const w = c.w || 54, b = fl - (p.block ? 0 : 9), x0 = c.x - w / 2;
        s += box(x0, b - hh, w, hh) + (p.block ? '' : wheel(x0 + 12, fl - 5) + wheel(x0 + w - 12, fl - 5));
        if (c.m) s += label(c.x, b - hh / 2 + 5, c.m, { size: 13 });
        if (c.name) s += label(c.x, fl + 16, c.name, { size: 12, weight: 600 });
        if (c.spring) s += `<path d="M${r1(x0 + w)},${b - 13} l3,-6 l5,12 l5,-12 l5,12 l5,-12 l3,6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`;
        const y = b - hh - 11, a = c.v || 0, tip = c.x + a;
        if (a) s += arrow(c.x, y, tip, y, c.cls || 'qf-net', 3);
        if (c.vl) s += a ? label(c.x + a / 2, y - (c.vl.includes('_') ? 12 : 8), c.vl, { size: 13 }) : label(c.x, y + 5, c.vl, { size: 12 });
        if (c.f) s += arrow(c.f > 0 ? x0 + w : x0, b - 13, (c.f > 0 ? x0 + w : x0) + c.f, b - 13, 'qf-pos', 3) + (c.fl ? label((c.f > 0 ? x0 + w : x0) + c.f + Math.sign(c.f) * 6, b - 8, c.fl, { size: 13, anchor: c.f > 0 ? 'start' : 'end' }) : '');
      }
      return s;
    }).join('');
  }

  // Things that meet at one spot, seen from above. ins: [{ from: angle where it comes from, r, m, len, v, mx, my, vx, vy }]; outs: [{ deg, len, label, cls, lx, ly }];
  // at: the meeting point; axis: names of the two dashed axes [right, up]; angles: [{ a, b, r, label }]; lump: size of the stuck-together thing.
  function meet(p) {
    const [cx, cy] = p.at || [160, 96];
    let s = '';
    if (p.axis) s += dash(cx - (p.left || 120), cy, cx + (p.right || 120), cy) + (p.up === 0 ? '' : dash(cx, cy + (p.down || 84), cx, cy - (p.up || 78))) + label(cx + (p.right || 120) + 6, cy + 5, p.axis[0], { size: 12, anchor: 'start', ...sym }) + label(cx + 7, cy - (p.up || 78) + 6, p.axis[1], { size: 12, anchor: 'start', ...sym });
    for (const q of p.ins || [{ from: 180, m: 'A', v: 'v_A' }, { from: 270, m: 'B', v: 'v_B' }]) {
      const a = rad(q.from), ux = Math.cos(a), uy = -Math.sin(a), d = q.far || 92, r = q.r || 12, x = cx + ux * d, y = cy + uy * d, e = d - r - 4, l = q.len || 34;
      s += dash(x, y, cx, cy) + ball(x, y, r) + arrow(cx + ux * e, cy + uy * e, cx + ux * (e - l), cy + uy * (e - l), 'qf-net', 3);
      s += label(x + (q.mx ?? 0), y + (q.my ?? r + 16), q.m, { size: 13, anchor: q.ma || 'middle' });
      if (q.v) s += label(cx + ux * (e - l / 2) + (q.vx ?? 0), cy + uy * (e - l / 2) + (q.vy ?? -10), q.v, { size: 13, anchor: q.va || 'middle' });
    }
    if (p.lump) s += ball(cx, cy, p.lump);
    for (const o of p.outs || []) { const a = rad(o.deg), r0 = p.lump ? p.lump + 3 : 2, x = cx + Math.cos(a) * (r0 + o.len), y = cy - Math.sin(a) * (r0 + o.len); s += arrow(cx + Math.cos(a) * r0, cy - Math.sin(a) * r0, x, y, o.cls || 'qf-pos', 3) + (o.label ? label(x + (o.lx ?? Math.cos(a) * 10), y + (o.ly ?? 4 - Math.sin(a) * 10), o.label, { size: 13, anchor: o.la || (Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle') }) : ''); }
    for (const g of p.angles || []) { const r = g.r || 30, e = (d, m = r) => [cx + m * Math.cos(rad(d)), cy - m * Math.sin(rad(d))], u = e(g.a), v = e(g.b), m = e((g.a + g.b) / 2, r + (g.gap || 14)); s += `<path d="M${u.map(r1)} A${r},${r} 0 0 0 ${v.map(r1)}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + label(m[0], m[1] + 4, g.label, { size: 12 }); }
    return s;
  }

  // A ball that bounces. side: where the surface is: 'down' | 'up' | 'left' | 'right'; before, after: { deg: direction of motion, len, label }, or false;
  // straight: in and out on the same line, drawn next to each other; force: { deg, len, label }; name: word on the surface; tags: words for the two balls.
  function bounce(p) {
    const side = p.side || 'down', mid = { down: [160, 160], up: [160, 34], left: [40, 98], right: [280, 98] }[side], [cx, cy] = mid, flat = side === 'down' || side === 'up';
    const out = { down: [0, -1], up: [0, 1], left: [1, 0], right: [-1, 0] }[side], R = p.r || 10, px = cx + out[0] * (R + 1), py = cy + out[1] * (R + 1);
    let s = '';
    if (flat) { s += line(28, cy, 292, cy, 2.4); for (let x = 34; x < 290; x += 12) s += line(x, cy - out[1] * 2, x - 7, cy - out[1] * 10, 1, ' opacity=".5"'); } else { s += line(cx, 14, cx, 184, 2.4); for (let y = 22; y < 184; y += 12) s += line(cx - out[0] * 2, y, cx - out[0] * 10, y - 7, 1, ' opacity=".5"'); }
    if (p.name) s += flat ? label(44, cy - out[1] * 26, p.name, { size: 12, anchor: 'start', ...sym }) : label(cx + out[0] * 12, 196, p.name, { size: 12, anchor: out[0] > 0 ? 'start' : 'end', ...sym });
    const one = (q, sign, cls, off) => { // sign -1: the arrow ends at the surface; +1: it starts there
      if (!q) return '';
      const a = rad(q.deg), ux = Math.cos(a), uy = -Math.sin(a), l = q.len || 70, bx = px + off[0], by = py + off[1], gap = R + 4;
      const far = l + 2 * gap, ax = sign < 0 ? bx - ux * far : bx, ay = sign < 0 ? by - uy * far : by; // where the drawn ball is
      const x1 = ax + ux * gap, y1 = ay + uy * gap, x2 = x1 + ux * l, y2 = y1 + uy * l;
      return ball(ax, ay, R, sign < 0 ? '' : ' stroke-dasharray="4 3"') + arrow(x1, y1, x2, y2, cls, 3) + label((x1 + x2) / 2 + (q.lx ?? (Math.abs(ux) > 0.5 ? 0 : sign < 0 ? -10 : 10)), (y1 + y2) / 2 + (q.ly ?? (Math.abs(ux) > 0.5 ? -10 : 4)), q.label || '', { size: 13, anchor: q.la || (Math.abs(ux) > 0.5 ? 'middle' : sign < 0 ? 'end' : 'start') });
    };
    const gapOff = p.straight ? (flat ? [[-34, 0], [34, 0]] : [[0, -28], [0, 34]]) : [[0, 0], [0, 0]];
    s += one(p.before, -1, 'qf-net', gapOff[0]) + one(p.after, 1, 'qf-pos', gapOff[1]);
    if (p.force) { const f = p.force, a = rad(f.deg), x2 = px + Math.cos(a) * f.len, y2 = py - Math.sin(a) * f.len; if (!p.before && !p.after) s += ball(px, py, R); s += arrow(px, py, x2, y2, 'qf-acc', 3.4) + label(x2 + (f.lx ?? Math.cos(a) * 9), y2 + (f.ly ?? 4 - Math.sin(a) * 10), f.label || '', { size: 13, anchor: f.la || (Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle') }); }
    return s;
  }

  // Momentum on a number line with zero in the middle. from, to: values; max: end of the line; names: [before, after, change] under or over the arrows;
  // step: hide the parts that come later: 1 before, 2 after, 3 the change. up: the line stands for up and down, so the ends say "down" and "up".
  function pline(p) {
    const M = p.max || 4, a = p.from ?? -3, b = p.to ?? 2, X = (v) => 160 + (v / M) * 128, y = 132, n = p.names || ['before', 'after', 'change'], k = p.step || 3, sg = Math.sign(b - a) || 1;
    const lab = (u, v, yy, t) => label((X(u) + X(v)) / 2, yy - 9, t, { size: 12, ...(p.plain ? {} : sym) });
    let s = line(20, y, 300, y, 1.8) + line(160, y - 6, 160, y + 6, 2) + label(160, y + 22, '0', { size: 12, ...sym }) + label(22, y + 22, p.ends?.[0] || '−', { size: 12, anchor: 'start', ...sym }) + label(298, y + 22, p.ends?.[1] || '+', { size: 12, anchor: 'end', ...sym });
    s += arrow(X(0), 106, X(a), 106, 'qf-net', 3.4) + lab(0, a, 106, n[0]);
    if (k > 1) s += b === 0 ? `<circle cx="160" cy="${y}" r="5" class="qf-pos" fill="currentColor"/>` : arrow(X(0), 80 + (Math.sign(a) === Math.sign(b) ? -4 : 26), X(b), 80 + (Math.sign(a) === Math.sign(b) ? -4 : 26), 'qf-pos', 3.4) + lab(0, b, 80 + (Math.sign(a) === Math.sign(b) ? -4 : 26), n[1]);
    if (k > 2) s += dash(X(a), 106, X(a), 46) + dash(X(b), 106, X(b), 46) + arrow(X(a) + sg, 46, X(b), 46, 'qf-acc', 4) + lab(a, b, 46, n[2]);
    return s;
  }

  // A ball on a string that swings down and hits a block at the edge of a table; the block flies off. H, L, d: labels; m, M; out: draw the flight; hit: ball already at the bottom.
  function swing(p) {
    const px = 92, py = 24, L = 66, ty = 100, bx = 116, fl = 182, x0 = 14, edge = 132, by = ty - 9;
    let s = line(px - 22, py, px + 22, py, 3) + line(px, py, px, by, 1.4, p.hit ? '' : ' stroke-dasharray="4 4" opacity=".6"');
    s += p.hit ? ball(px, by, 9) : line(px, py, px - L, py, 1.6) + ball(px - L, py, 9) + `<path d="M${px - L},${py + 12} A${L},${L} 0 0 0 ${px - 12},${by + 1}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="5 5" opacity=".7"/>` + `<circle cx="${px}" cy="${by}" r="9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 4"/>`;
    s += line(x0, ty, edge, ty, 3) + line(x0 + 14, ty, x0 + 14, fl, 3) + line(edge - 10, ty, edge - 10, fl, 3) + line(10, fl, 310, fl, 2) + box(bx - 11, ty - 20, 20, 20);
    if (p.m && !p.hit) s += label(px - L + 16, py + 18, p.m, { size: 13, anchor: 'start' });
    if (p.M) s += label(bx + 14, ty - 8, p.M, { size: 13, anchor: 'start' });
    if (p.L) s += label(px - L / 2 + 3, py - 7, p.L, { size: 13, italic: true });
    if (p.h) s += tall(edge + 12, ty, fl, p.h, 1);
    if (p.out !== false) { const e = 284; s += `<path d="M${bx + 10},${ty - 8} Q${(bx + e) / 2 + 16},${ty - 8} ${e},${fl - 9}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 5" opacity=".7"/>` + `<circle cx="${e}" cy="${fl}" r="3.5" class="qf-pos" fill="currentColor"/>` + (p.d ? span(edge, e, fl - 12, '') + label((edge + e) / 2, fl - 18, p.d, { size: 13, italic: true }) : ''); }
    return s;
  }

  // A dart or puck that goes into a block. way: 'fixed' (the block is clamped) | 'free'; v, u: labels of the speed before and after; m, M, d: labels; V: arrow on the block.
  function pierce(p) {
    const fl = 140, x = 132, w = 84, h = 52, y = fl - h / 2, fixed = p.way !== 'free';
    let s = line(14, fl, 306, fl, 2) + box(x, fl - h, w, h) + (p.M ? label(x + w / 2, fl - h + 18, p.M, { size: 13 }) : '');
    s += dash(x, y + 6, x + w, y + 6);
    const puck = (cx, extra = '') => ball(cx, y + 6, 7, extra);
    if (p.in !== false) s += puck(50) + arrow(62, y + 6, 108, y + 6, 'qf-net', 3) + (p.v ? label(84, y - 5, p.v, { size: 13 }) : '') + (p.m ? label(50, y - 8, p.m, { size: 13 }) : '');
    if (p.u) s += puck(x + w + 22, ' stroke-dasharray="4 3"') + arrow(x + w + 33, y + 6, x + w + 62, y + 6, 'qf-pos', 3) + label(x + w + 50, y - 5, p.u, { size: 13 });
    if (p.stop) s += puck(x + w * p.stop, ' stroke-dasharray="4 3"');
    if (fixed) s += `<path d="M${x + 8},${fl - h} v-12 h${w - 16} v12" fill="none" stroke="currentColor" stroke-width="4"/>` + label(x + w / 2, fl - h - 20, p.hold || 'clamp', { size: 12, ...sym });
    if (p.V) s += arrow(x + w / 2 - 20, fl - h - 12, x + w / 2 + 30, fl - h - 12, 'qf-acc2', 3) + label(x + w / 2 + 38, fl - h - 7, p.V, { size: 13, anchor: 'start' });
    if (p.d) s += span(x, x + w * (p.stop || 1), fl + 14, p.d);
    return s;
  }

  return { carts, meet, bounce, pline, swing, pierce };
}
