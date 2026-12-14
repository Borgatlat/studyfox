// Drawings for Mechanics Unit 6 (energy and momentum of rotating systems): round things on a ramp, a turntable seen from the side, a skater,
// something that passes a post, a rod that gets hit, an oval orbit, and energy bars that can go below zero. Added to the figure kit by figures.js.
// DOM-free. The canvas is 320 x 200 (or `tall`). Angles are in degrees, counted counterclockwise from the right.
const rad = (d) => (d * Math.PI) / 180;

export function systemKinds({ label, arrow, line, dash, r1 }) {
  const sym = { symbol: true };
  const dot = (x, y, r = 4, cls = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${cls ? ` class="${cls}"` : ''} fill="currentColor"/>`;
  const box = (x, y, w, h, o = 0.45) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="3" class="qf-metal" fill="currentColor" fill-opacity="${o}" stroke="currentColor" stroke-width="1.6"/>`;
  const at = (cx, cy, r, d) => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
  /** A curved arrow around (cx, cy) from angle a to angle b, on an ellipse rx by ry. b > a turns counterclockwise. */
  const turn = (cx, cy, rx, ry, a, b, cls = 'qf-net', w = 3) => {
    const P = (d) => [cx + rx * Math.cos(rad(d)), cy - ry * Math.sin(rad(d))], n = 24, e = a + (b - a) * 0.86, pts = Array.from({ length: n + 1 }, (_, i) => P(a + ((e - a) * i) / n)), [q, tip] = [P(e), P(b)], d = Math.atan2(tip[1] - q[1], tip[0] - q[0]), hd = 8 + w;
    const p = (k) => `${r1(tip[0] - hd * Math.cos(d + k))},${r1(tip[1] - hd * Math.sin(d + k))}`;
    return `<g class="${cls}"><path d="M${pts.map((c) => c.map(r1).join(',')).join(' L')}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/><path d="M${tip.map(r1)} L${p(0.45)} L${p(-0.45)} Z" fill="currentColor"/></g>`;
  };
  /** A round thing seen from the side. shape: 'hoop' | 'disk' | 'ball' (solid) | 'shell' (hollow ball). */
  const round = (x, y, R, shape) => {
    if (shape === 'hoop') return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R - 2.5)}" fill="none" stroke="currentColor" stroke-width="5" class="qf-metal"/>`;
    const thin = shape === 'shell', s = `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R)}" class="qf-metal" fill="currentColor" fill-opacity="${thin ? 0.1 : 0.42}" stroke="currentColor" stroke-width="${thin ? 3.2 : 1.8}"/>`;
    return s + (shape === 'disk' ? '' : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(R)}" ry="${r1(R * 0.28)}" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".5"/>`);
  };
  const tag = (x, y, dx, dy, t, o = {}) => label(x + dx, y + dy, t, { size: 13, anchor: Math.abs(dx) < 3 ? 'middle' : dx > 0 ? 'start' : 'end', ...o });

  // A ramp with round things on it. The low end is on the left (flip: on the right). deg: its angle; th: angle label; h: height label of the first one; L: length label;
  // items: [{ shape, at: 0 to 1 along the ramp, R, name, ghost, floor: it is on the level ground before the ramp }];
  // go: { dir: 'up' | 'down', label } along the ramp beside the first one; on the first one: f, slip: { dir, label } at the touching point, N, w: labels, ws: label of the part of the weight along the ramp, spin: 'up' | 'down' (turns as if it rolls that way), sl: its label.
  function ramp(p) {
    const A = rad(p.deg ?? 24), k = p.flip ? -1 : 1, x0 = p.flat ? 92 : 40, y0 = (p.tall || 200) - 28, len = Math.min((300 - (p.h && p.h.length < 3 ? 24 : 0) - x0) / Math.cos(A), (y0 - 34) / Math.sin(A)), X = (x) => (p.flip ? 320 - x : x);
    const P = (d, up = 0) => [X(x0 + d * Math.cos(A) - up * Math.sin(A)), y0 - d * Math.sin(A) - up * Math.cos(A)], T = P(len), along = (dir) => (dir === 'up' ? 1 : -1);
    let s = line(X(p.flat ? 12 : x0), y0, T[0], y0, 2) + line(X(x0), y0, ...T, 2.4) + line(T[0], y0, ...T, 1.4);
    if (p.th) s += `<path d="M${r1(X(x0 + 40))},${y0} A40,40 0 0 ${p.flip ? 1 : 0} ${P(40).map(r1)}" fill="none" stroke="currentColor" stroke-width="1.4"/>` + label(X(x0 + 56), y0 - 7, p.th, { size: 13, italic: true });
    const its = p.items || [{ shape: 'disk', at: 0.75 }], C = its.map((q) => { const R = q.R || 20; return q.floor ? [X(q.x || 40), y0 - R] : P((q.at ?? 0.6) * len, R); });
    its.forEach((q, i) => { const R = q.R || 20, g = round(...C[i], R, q.shape); s += q.ghost ? `<g opacity=".3">${g}</g>` : g; if (q.name) s += tag(...C[i], q.nx || 0, q.ny ?? -R - 8, q.name, { size: 12, weight: 600 }); });
    const q = its[0], R = q.R || 20, c = C[0], u = [k * Math.cos(A), -Math.sin(A)], n = [-k * Math.sin(A), -Math.cos(A)], J = [c[0] - n[0] * R, c[1] - n[1] * R];
    if (p.h) { const x = T[0] + k * 10 > 306 ? 306 : Math.max(14, T[0] + k * 10), top = p.hat === 'item' ? J[1] : T[1]; s += (p.hat === 'item' ? dash(...J, x, top) : '') + line(x, top, x, y0, 1.2) + line(x - 5, top, x + 5, top, 1.2) + line(x - 5, y0, x + 5, y0, 1.2) + label(x + k * (p.h.length < 3 ? 8 : -8), (top + y0) / 2 + 5, p.h, { size: 13, italic: p.h.length < 3, anchor: (k > 0) === (p.h.length < 3) ? 'start' : 'end' }); }
    if (p.L) { const a = P(0, -14), b = P(len, -14), m = P(len / 2, -28); s += line(...a, ...b, 1.2) + label(m[0], m[1] + 4, p.L, { size: 13, italic: true }); }
    if (p.go) { const d = along(p.go.dir), o = R + (p.go.up ?? 16), [U, V] = q.floor ? [[k, 0], [0, -1]] : [u, n], a = [c[0] + V[0] * o - U[0] * d * 22, c[1] + V[1] * o - U[1] * d * 22], b = [a[0] + U[0] * d * 46, a[1] + U[1] * d * 46]; s += arrow(...a, ...b, 'qf-acc2', 3) + (p.go.label ? label((a[0] + b[0]) / 2 + V[0] * 12, (a[1] + b[1]) / 2 + V[1] * 12 + 4, p.go.label, { size: 13, ...(p.go.label.length > 3 ? sym : {}) }) : ''); }
    if (p.spin) { const cw = (p.spin === 'up') === (k > 0), r = R * 0.58; s += turn(...c, r, r, cw ? 200 : -20, cw ? -20 : 200, 'qf-net', 2.6) + (p.sl ? tag(...c, -k * (R + 8), -4, p.sl) : ''); }
    if (p.w) { const l = p.wl || 56; s += arrow(...c, c[0], c[1] + l, 'qf-neg', 3) + label(c[0] + k * 8, c[1] + l + 2, p.w, { size: 13, anchor: k > 0 ? 'start' : 'end' }); }
    if (p.ws) { const b = [c[0] - u[0] * 52, c[1] - u[1] * 52]; s += arrow(...c, ...b, 'qf-neg', 3) + label(b[0] - k * 4, b[1] - 8, p.ws, { size: 13, anchor: k > 0 ? 'end' : 'start' }); }
    if (p.N) { const b = [c[0] + n[0] * 52, c[1] + n[1] * 52]; s += arrow(...c, ...b, 'qf-acc2', 3) + label(b[0] - k * 9, b[1] + 6, p.N, { size: 13, anchor: k > 0 ? 'end' : 'start' }); }
    if (p.slip) { const d = along(p.slip.dir), m = (z, o) => [J[0] + u[0] * d * z - n[0] * o, J[1] + u[1] * d * z - n[1] * o], a = m(2, 11), b = m(48, 11), t = m(26, 33); s += arrow(...a, ...b, 'qf-mut', 2) + label(t[0], t[1] + 4, p.slip.label || '', { size: 12, ...sym }); }
    if (p.f) { const d = along(p.f.dir), b = [J[0] + u[0] * d * 46, J[1] + u[1] * d * 46]; s += arrow(J[0] + n[0], J[1] + n[1], b[0] + n[0], b[1] + n[1], 'qf-pos', 4) + label(b[0] + n[0] * 13 + u[0] * d * 4, b[1] + n[1] * 13 + 4, p.f.label || 'f', { size: 13 }); }
    if (p.spin || p.w || p.ws || p.N) s += dot(...c, 3.4);
    return s;
  }

  // A round thing that slides or rolls on a level floor, at one moment. v: its speed arrow length, w: how much of a turn its spin arrow shows (degrees, minus: backward), f: { dir: 1 | -1, label }, names: { v, w, v0 }; panels: the same a few times side by side, each with a title.
  function glide(p) {
    const ps = p.panels || [p], W = 320 / ps.length, g = 158;
    return line(8, g, 312, g, 2) + ps.map((q, i) => {
      const R = q.R || (ps.length > 1 ? 24 : 34), cx = W * (i + 0.5) - (ps.length > 1 ? 10 : 20), cy = g - R, N = q.names || {};
      let s = round(cx, cy, R, q.shape || 'ball') + dot(cx, cy, 3.2);
      if (q.v) s += arrow(cx, cy - R - 12, cx + q.v, cy - R - 12, 'qf-acc2', 3.2) + (N.v ? label(cx + q.v + Math.sign(q.v) * 7, cy - R - 7, N.v, { size: 13, anchor: q.v > 0 ? 'start' : 'end' }) : '');
      if (q.w) s += turn(cx, cy, R * 0.6, R * 0.6, q.w > 0 ? 180 : 0, q.w > 0 ? 180 - q.w : -q.w, 'qf-net', 2.8) + (N.w ? tag(cx, cy, -R - 7, 4, N.w) : '');
      if (q.f) { const many = ps.length > 1, e = cx + q.f.dir * (R + (many ? 8 : 18)); s += arrow(cx, g - 1, e, g - 1, 'qf-pos', 4) + label(e + (many ? 0 : q.f.dir * 6), g - (many ? 11 : 8), q.f.label || 'f', { size: 13, anchor: many ? 'middle' : q.f.dir > 0 ? 'start' : 'end' }); }
      return s + (q.title ? label(W * (i + 0.5), 186, q.title, { size: 12, weight: 600, ...sym }) : '') + (q.top ? label(W * (i + 0.5), 22, q.top, { size: 12, ...sym }) : '');
    }).join('');
  }

  // A turntable seen from the side. drop: { shape: 'lump' | 'ring' | 'disk' | 'block', up: how high above, at: place from -1 to 1, w, label, fall }; on: the same, resting on it (a list is fine);
  // spin: label of its spin (with a curved arrow), r: label of the distance from the axis to the thing, R: label of its radius, name: label on it; groove, cord.
  function table(p) {
    const ps = p.panels || [p], W = 320 / ps.length;
    return ps.map((q, i) => {
      const cx = W * (i + 0.5), hw = q.hw || (ps.length > 1 ? 50 : 104), y = 122, ry = 13, big = ps.length < 2;
      let s = `<rect x="${r1(cx - 5)}" y="${y + 12}" width="10" height="40" class="qf-metal" fill="currentColor" opacity=".7"/>` + line(cx - 30, y + 52, cx + 30, y + 52, 3);
      s += `<path d="M${r1(cx - hw)},${y} v10 a${hw},${ry} 0 0 0 ${2 * hw},0 v-10" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"/><ellipse cx="${r1(cx)}" cy="${y}" rx="${hw}" ry="${ry}" class="qf-metal" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.6"/>` + dash(cx, y - 84, cx, y) + dot(cx, y, 3);
      const body = (o, up) => {
        const x = cx + (o.at || 0) * hw, b = y - (up || 0), w = o.w || 24;
        const g = o.shape === 'disk' ? `<path d="M${r1(x - w)},${b - 9} v7 a${w},8 0 0 0 ${2 * w},0 v-7" class="qf-metal" fill="currentColor" fill-opacity=".6" stroke="currentColor" stroke-width="1.5"/><ellipse cx="${r1(x)}" cy="${b - 9}" rx="${w}" ry="8" class="qf-metal" fill="currentColor" fill-opacity=".5" stroke="currentColor" stroke-width="1.5"/>`
          : o.shape === 'ring' ? `<ellipse cx="${r1(x)}" cy="${b - 5}" rx="${w}" ry="8" fill="none" stroke="currentColor" stroke-width="6" class="qf-metal"/>`
          : o.shape === 'block' ? box(x - w / 2, b - 20, w, 20, 0.6) : `<ellipse cx="${r1(x)}" cy="${b - 8}" rx="${r1(w / 2)}" ry="9" class="qf-acc2" fill="currentColor"/>`;
        return g + (o.label ? label(x + (o.lx || 0), b - (o.shape === 'block' ? 26 : 24) + (o.ly || 0), o.label, { size: 12, weight: 600 }) : '') + (up && o.fall !== false ? arrow(x + w / 2 + 16, b - 20, x + w / 2 + 16, b + 12, 'qf-mut', 2.4) : '');
      };
      for (const o of [].concat(q.on || [])) s += body(o, 0);
      if (q.drop) s += body(q.drop, q.drop.up || 42);
      if (q.r) { const o = [].concat(q.on || q.drop)[0], x = cx + (o.at || 0) * hw; const d = y + 66, k = o.at > 0 ? 1 : -1; s += line(cx, d, x, d, 1.3) + line(cx, d - 5, cx, d + 5, 1.3) + line(x, d - 5, x, d + 5, 1.3) + label(x + k * 9, d + 5, q.r, { size: 13, italic: q.r.length < 3, anchor: k > 0 ? 'start' : 'end' }); }
      if (q.R) s += line(cx, y, cx + hw, y, 1.4) + label(cx + hw * 0.62, y - 5, q.R, { size: 13, italic: true });
      if (q.spin) s += turn(cx, y + 16, hw + 12, ry + 10, q.fast ? 200 : 232, q.fast ? 355 : 325, 'qf-net', q.fast ? 4 : 3) + label(cx + hw + (big ? 14 : 12), y + 36, q.spin, { size: 13, anchor: 'start' });
      if (q.name) s += label(cx - hw + 8, y + 42, q.name, { size: 12, anchor: big ? 'end' : 'middle' });
      return s + (q.title ? label(cx, 192, q.title, { size: 12, weight: 600, ...sym }) : '');
    }).join('');
  }

  // Someone who spins on a stool or on the ice. panels: [{ arms: 0 (in) to 1 (out), weights, w: label of the spin, turn: degrees of its arrow, title }].
  function skater(p) {
    const ps = p.panels || [{ arms: 1 }, { arms: 0 }], W = 320 / ps.length;
    return ps.map((q, i) => {
      const x = W * (i + 0.5), a = q.arms ?? 1, d = 16 + 34 * a, y = 74, hy = y + 10 - 4 * a;
      let s = `<g class="qf-metal">${dot(x, 46, 11)}<path d="M${r1(x - 10)},62 h20 l-3,44 h-14 Z" fill="currentColor"/></g>` + line(x - 4, 106, x - 5, 146, 5) + line(x + 4, 106, x + 5, 146, 5) + line(x - 26, 149, x + 26, 149, 2);
      for (const k of [-1, 1]) s += (a > 0.3 ? line(x + k * 9, 67, x + k * d, hy, 5) : line(x + k * 9, 67, x + k * d, y + 12, 5) + line(x + k * d, y + 12, x + k * 5, y + 8, 5)) + (q.weights === false ? '' : dot(a > 0.3 ? x + k * d : x + k * 7, a > 0.3 ? hy : y + 8, 7.5, 'qf-acc2'));
      s += turn(x, 128, 34, 10, 205, 205 + (q.turn || 100), 'qf-net', 3) + (q.w ? label(x + 42, 134, q.w, { size: 13, anchor: 'start' }) : '');
      return s + (q.title ? label(x, 182, q.title, { size: 12, weight: 600, ...sym }) : '');
    }).join('');
  }

  // Something that moves in a straight line past a point O, seen from above. at: how far along (-1 to 1) it is, left or right of the closest place;
  // names: { O, d: the closest distance, r: the distance now, v, m, s: the distance along the line }; dir: 1 right, -1 left; show: which of 'd', 'r', 's', 'ang'; sweep: more places, for equal triangles.
  function passby(p) {
    const O = [160, 162], y = p.y || 62, x = 160 + (p.at ?? 0.7) * 104, k = p.dir || 1, N = p.names || {}, on = (t) => (p.show || ['d', 'r']).includes(t);
    let s = dash(16, y, 304, y);
    for (const [a, b] of p.sweep || []) s += `<path d="M${O} L${r1(160 + a * 104)},${y} L${r1(160 + b * 104)},${y} Z" class="qf-acc3" fill="currentColor" opacity=".35" stroke="currentColor" stroke-width="1"/>`;
    if (on('r')) s += line(...O, x, y, 1.8) + (N.r ? label((O[0] + x) / 2 + (x > 160 ? 9 : -9), (O[1] + y) / 2 + 10, N.r, { size: 13, italic: N.r.length < 3, anchor: x > 160 ? 'start' : 'end' }) : '');
    if (on('d')) s += `<g class="qf-pos">${line(...O, O[0], y, 2)}</g>` + `<path d="M${O[0]},${y + 9} h${x > 160 ? 9 : -9} v-9" fill="none" stroke="currentColor" stroke-width="1.1"/>` + (N.d ? label(O[0] + (x > 160 ? -8 : 8), (O[1] + y) / 2 + 5, N.d, { size: 13, italic: N.d.length < 3, anchor: x > 160 ? 'end' : 'start' }) : '');
    if (on('s')) s += line(160, y - 24, x, y - 24, 1.2) + line(160, y - 29, 160, y - 19, 1.2) + line(x, y - 29, x, y - 19, 1.2) + label((160 + x) / 2, y - 31, N.s || 's', { size: 13 });
    s += arrow(x, y, x + k * 44, y, 'qf-net', 3.2) + (N.v ? label(x + k * 26, y + (on('s') ? 18 : -11), N.v, { size: 13 }) : '');
    s += dot(x, y, 8, 'qf-acc2') + (N.m ? label(x, y - (on('s') ? -24 : 14), N.m, { size: 12 }) : '');
    return s + dot(...O, 5) + label(O[0] + 12, O[1] + 14, N.O || 'O', { size: 13, weight: 650, anchor: 'start' });
  }

  // A rod that turns around a fixed pin at its top end, seen from above, and something that hits it. after: the thing sticks to the rod and they turn; hit: where (0 to 1);
  // names: { M, L, m, v, w, P, F }; F: draw the push of the pin.
  function rodhit(p) {
    const x = 186, y0 = 34, L = 134, N = p.names || {}, h = p.hit ?? 1, yb = y0 + L * h;
    const rod = `<rect x="${x - 6}" y="${y0 - 6}" width="12" height="${L + 10}" rx="5" class="qf-metal" fill="currentColor" fill-opacity=".45" stroke="currentColor" stroke-width="1.6"/>`;
    let s = '';
    if (p.after) {
      const a = 24, c = [x + (L * h - 2) * Math.sin(rad(a)) - 12 * Math.cos(rad(a)), y0 + (L * h - 2) * Math.cos(rad(a)) + 12 * Math.sin(rad(a))];
      s += `<g opacity=".25">${rod}</g><g transform="rotate(${-a} ${x} ${y0})">${rod}</g>` + dot(...c, 10, 'qf-acc2') + turn(x, y0, L + 24, L + 24, -82, -48, 'qf-net', 3) + label(...at(x, y0, L + 40, -56), N.w || 'ω', { size: 13 });
    } else {
      s += rod + dot(76, yb - 4, 10, 'qf-acc2') + arrow(90, yb - 4, 138, yb - 4, 'qf-net', 3.2) + label(114, yb - 14, N.v || 'v', { size: 13 }) + (N.m ? label(76, yb - 20, N.m, { size: 13 }) : '');
      if (N.L) s += line(x + 26, y0, x + 26, y0 + L, 1.2) + line(x + 21, y0, x + 31, y0, 1.2) + line(x + 21, y0 + L, x + 31, y0 + L, 1.2) + label(x + 35, y0 + L / 2 + 5, N.L, { size: 13, italic: true, anchor: 'start' });
      if (N.M) s += label(x - 14, y0 + L * 0.42, N.M, { size: 13, anchor: 'end' });
    }
    if (p.F) s += arrow(x, y0, x + p.F * 48, y0, 'qf-pos', 3.4) + label(x + p.F * 55, y0 + 5, N.F || 'F', { size: 13, anchor: p.F > 0 ? 'start' : 'end' });
    return s + dot(x, y0, 4.6) + `<circle cx="${x}" cy="${y0}" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/>` + (N.P ? label(x - 15, y0 - 4, N.P, { size: 13, weight: 650, anchor: 'end' }) : '');
  }

  // An oval orbit with the planet at one focus. The near end is on the left. names: { near, far: names of the two points; rn, rf: the distances; vn, vf; planet };
  // show: 'r', 'v', 'sweep' (equal areas), 'F' (the pull); at: degrees along the oval for one more satellite, with its pull; round: also draw the round orbit through the near point (1) or the far point (2).
  function oval(p) {
    const cx = 166, cy = 100, a = 122, b = p.b || 74, c = Math.sqrt(a * a - b * b), f = [cx - c, cy], N = p.names || {}, on = (t) => (p.show || ['v']).includes(t), P = (d) => [cx + a * Math.cos(rad(d)), cy - b * Math.sin(rad(d))], near = P(180), far = P(0);
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 5" opacity=".75"/>`;
    if (on('sweep')) for (const [u, v] of [[180 - 44, 180 + 44], [-8, 8]]) s += `<path d="M${f.map(r1)} L${Array.from({ length: 13 }, (_, i) => P(u + ((v - u) * i) / 12).map(r1).join(',')).join(' L')} Z" class="qf-acc3" fill="currentColor" opacity=".35"/>`;
    if (on('r')) s += line(...near, ...f, 1.6) + line(...f, ...far, 1.6) + (N.rn ? label((near[0] + f[0]) / 2 + 6, cy + 29, N.rn, { size: 13 }) : '') + (N.rf ? label((far[0] + f[0]) / 2 + 12, cy - 8, N.rf, { size: 13 }) : '');
    s += `<g class="qf-neg">${dot(...f, p.pr || 15)}</g>` + (N.planet ? label(f[0] + 4, cy + 32, N.planet, { size: 12, ...sym }) : '');
    if (p.at != null) { const q = P(p.at), d = Math.hypot(f[0] - q[0], f[1] - q[1]), t = [-a * Math.sin(rad(p.at)), -b * Math.cos(rad(p.at))], l = Math.hypot(...t); s += arrow(...q, q[0] + ((f[0] - q[0]) / d) * 40, q[1] + ((f[1] - q[1]) / d) * 40, 'qf-pos', 3) + (p.vel ? arrow(...q, q[0] + (t[0] / l) * 46, q[1] + (t[1] / l) * 46, 'qf-net', 3) : '') + dot(...q, 7, 'qf-acc2'); }
    if (on('v')) s += arrow(near[0], near[1], near[0], near[1] + 62, 'qf-net', 3.2) + arrow(far[0], far[1], far[0], far[1] - 24, 'qf-net', 3.2) + (N.vn ? label(near[0] + 9, near[1] + 58, N.vn, { size: 13, anchor: 'start' }) : '') + (N.vf ? label(far[0] + (N.vf.length < 3 ? 8 : -9), far[1] - (N.vf.length < 3 ? 14 : 22), N.vf, { size: 13, anchor: N.vf.length < 3 ? 'start' : 'end' }) : '');
    if (p.ends !== false) s += dot(...near, 7, 'qf-acc2') + dot(...far, 7, 'qf-acc2') + (N.near ? label(near[0] - 12, near[1] - 8, N.near, { size: 13, weight: 650, anchor: 'end' }) : '') + (N.far ? label(far[0] + 11, far[1] + 18, N.far, { size: 13, weight: 650 }) : '');
    return s;
  }

  // Energy bars that may go below zero. panels: [{ title, bars: [[name, -1 to 1, class], …] }].
  function ebars(p) {
    const ps = p.panels || [{ title: '', bars: [['K', 0.4, 'qf-net'], ['U', -0.8, 'qf-neg'], ['E', -0.4, 'qf-acc']] }], W = 320 / ps.length, Z = p.zero || 88, H = p.H || 78;
    return ps.map((g, i) => {
      const n = g.bars.length, bw = Math.min(32, (W - 30) / n - 8), x0 = W * i + (W - n * (bw + 10)) / 2 + 5;
      return label(W * (i + 0.5), 18, g.title || '', { size: 12, weight: 600, ...sym }) + line(W * i + 12, Z, W * (i + 1) - 12, Z, 1.6) + label(W * i + 8, Z + 4, '0', { size: 11, ...sym })
        + g.bars.map(([t, v, c], k) => { const x = x0 + k * (bw + 10), h = Math.max(1.5, Math.abs(v) * H); return `<rect x="${r1(x)}" y="${r1(v < 0 ? Z : Z - h)}" width="${r1(bw)}" height="${r1(h)}" class="${c || 'qf-acc2'}" fill="currentColor" opacity=".8"/>` + label(x + bw / 2, v < 0 ? Z - 7 : Z + 15, t, { size: 12, ...sym }); }).join('');
    }).join('');
  }

  // Down a board, along a bench, and off the edge. names: { H: height of the board, h: height of the bench, D: how far it lands, m }; shape; at: 'top' | 'edge' | 'air'; path: draw the fall.
  function rolloff(p) {
    const N = p.names || {}, fl = 178, by = 104, ex = 172, bx = 112, t = [30, 44], R = 11, fall = (q) => [ex + 118 * q, by - R + (fl - by) * q * q];
    let s = line(10, fl, 310, fl, 2) + `<rect x="18" y="${by}" width="${ex - 18}" height="9" class="qf-metal" fill="currentColor" opacity=".6"/>` + line(32, by + 9, 32, fl, 4) + line(ex - 14, by + 9, ex - 14, fl, 4) + line(...t, bx, by, 2.6) + line(t[0], t[1], t[0], by, 1.6);
    const A = Math.atan2(by - t[1], bx - t[0]), top = [t[0] + 14 + R * Math.sin(A), t[1] + 14 * Math.tan(A) - R * Math.cos(A)];
    if (p.path !== false) s += `<path d="M${Array.from({ length: 13 }, (_, i) => fall(i / 12).map(r1).join(',')).join(' L')}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 5" opacity=".7"/>` + `<g opacity=".35">${round(...fall(1), R, p.shape || 'ball')}</g>`;
    s += round(...(p.at === 'edge' ? [ex - 4, by - R] : p.at === 'air' ? fall(0.55) : top), R, p.shape || 'ball');
    if (N.m) s += label(top[0] + 18, top[1] - 4, N.m, { size: 12, anchor: 'start' });
    if (N.H) s += line(14, t[1], 14, by, 1.2) + line(9, t[1], 19, t[1], 1.2) + line(9, by, 19, by, 1.2) + label(36, (t[1] + by) / 2 + 14, N.H, { size: 12, anchor: 'start' });
    if (N.h) s += line(ex + 14, by, ex + 14, fl, 1.2) + line(ex + 9, by, ex + 19, by, 1.2) + label(ex + 20, by + 50, N.h, { size: 12, anchor: 'start' });
    if (N.D) s += line(ex, fl + 12, ex + 118, fl + 12, 1.2) + line(ex, fl + 7, ex, fl + 17, 1.2) + line(ex + 118, fl + 7, ex + 118, fl + 17, 1.2) + label(ex + 59, fl + 27, N.D, { size: 13, italic: true });
    if (p.v) s += arrow(ex + 2, by - R, ex + 48, by - R, 'qf-net', 3) + label(ex + 54, by - R + 4, p.v, { size: 13, anchor: 'start' });
    return s;
  }

  // A cart on a rail that points out from the middle of a turntable, seen from above. at: place of the cart, 0 to 1; link: 'spring' | 'cord' from the middle to the cart; ghost: its earlier place;
  // names: { R, r: distance to the cart, w, m, k }; arrows: [{ dir: 'in' | 'out' | 'ahead' | 'back', len, label, cls }] on the cart (the table turns counterclockwise).
  function rail(p) {
    const cx = 150, cy = 100, R = 86, N = p.names || {}, x = cx + (p.at ?? 0.6) * R, d = { in: [-1, 0], out: [1, 0], ahead: [0, -1], back: [0, 1] };
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="qf-metal" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.8"/>` + line(cx, cy - 13, cx + R - 2, cy - 13, 1.6) + line(cx, cy + 13, cx + R - 2, cy + 13, 1.6);
    if (p.link === 'spring') { const a = cx + 5, b = x - 13, n = 12; s += `<path d="M${a},${cy} ${Array.from({ length: n }, (_, i) => `L${r1(a + 4 + ((b - a - 8) * (i + 0.5)) / n)},${cy + (i % 2 ? -7 : 7)}`).join(' ')} L${r1(b)},${cy}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>` + (N.k ? label((a + b) / 2, cy + 31, N.k, { size: 13 }) : ''); }
    if (p.link === 'cord') s += line(cx, cy, x - 12, cy, 1.8);
    if (p.ghost != null) s += `<g opacity=".28">${box(cx + p.ghost * R - 12, cy - 11, 24, 22, 0.7)}</g>`;
    s += `<g class="qf-acc2"><rect x="${r1(x - 12)}" y="${cy - 11}" width="24" height="22" rx="4" fill="currentColor"/></g>` + (N.m ? label(x, cy + 31, N.m, { size: 13, weight: 600 }) : '') + dot(cx, cy, 4.6);
    for (const f of p.arrows || []) { const [ux, uy] = d[f.dir], l = f.len || 44; s += arrow(x, cy, x + ux * l, cy + uy * l, f.cls || 'qf-net', 3.2) + label(x + ux * (l + 8) + (uy ? 9 : 0), cy + uy * (l - 4) + (uy ? 4 : -20), f.label, { size: 13, anchor: uy ? 'start' : ux > 0 ? 'start' : 'end' }); }
    if (N.r) s += line(cx, cy - 28, x, cy - 28, 1.2) + line(cx, cy - 33, cx, cy - 23, 1.2) + line(x, cy - 33, x, cy - 23, 1.2) + label((cx + x) / 2, cy - 35, N.r, { size: 13, italic: N.r.length < 3 });
    if (N.R) s += line(cx, cy, ...at(cx, cy, R, 215), 1.4) + label(...at(cx + 6, cy + 14, R * 0.6, 215), N.R, { size: 13, italic: true });
    if (N.w) s += turn(cx, cy, R + 13, R + 13, 122, 168, 'qf-net', 3) + label(...at(cx, cy + 4, R + 28, 148), N.w, { size: 13 });
    return s;
  }

  return { ramp, glide, table, skater, passby, rodhit, oval, ebars, rolloff, rail };
}
