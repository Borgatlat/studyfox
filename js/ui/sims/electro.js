// Electricity simulations for AP Physics C: E&M, also in the physics lab: charging by induction, sharing charge, a field
// map with charges you drag, a charge between plates, and a capacitor with a slab. The physics is in electro-model.js.
// Stages are 480 wide (not 640), so labels stay readable on a phone.
import { card, s, set, arrow, fmt, reduceMotion, C } from './kit.js';
import { IND, induction, inductionStep, inductionV, share, fieldAt, potentialAt, fieldLines, equipotentials, PARTICLES, plateRun, capacitor } from './electro-model.js';

const text = (parent, x, y, t, o = {}) => { const e = s('text', { x, y, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink, ...o }, parent); e.textContent = t; return e; };
const sg = (v, d = 1) => `${v > 1e-9 ? '+' : ''}${fmt(v, d)}`;
const hue = (q) => (q > 0 ? C.red : q < 0 ? C.blue : '#9ca3af');

// ---------- charging by induction ----------
export function inductionSim(host, p = {}) {
  const k = card(host, { title: 'Charging by induction', viewBox: [0, 0, 480, 280], tryThis: p.try });
  const st = k.stage, X = 255, Y = 125, R = 58, GX = 400;
  s('line', { x1: 150, y1: 252, x2: 460, y2: 252, stroke: C.ink, 'stroke-width': 2 }, st);
  s('line', { x1: X, y1: Y + R, x2: X, y2: 252, stroke: C.line, 'stroke-width': 8 }, st);
  for (const [w, y] of [[34, 252], [22, 259], [10, 266]]) s('line', { x1: GX - w / 2, y1: y, x2: GX + w / 2, y2: y, stroke: C.ink, 'stroke-width': 3 }, st);
  const wirePts = [[X + R * 0.86, Y + R * 0.5], [360, 165], [GX, 190], [GX, 250]];
  const wire = s('path', { d: `M${wirePts[0]} C${wirePts[1]} ${wirePts[2]} ${wirePts[3]}`, fill: 'none', stroke: C.orange, 'stroke-width': 4 }, st);
  const ball = s('circle', { cx: X, cy: Y, r: R, stroke: C.ink, 'stroke-width': 2 }, st);
  const marks = s('g', {}, st), dots = s('g', {}, st);
  const rod = s('g', {}, st);
  const rodBox = s('rect', { x: 38, y: Y - 15, width: 122, height: 30, rx: 8 }, rod), rodTx = text(rod, 99, Y + 8, '', { fill: '#fff', 'font-size': 22, 'font-weight': 700 });
  text(rod, 99, Y - 24, 'rod', { fill: C.muted });
  text(st, X, 30, 'sphere', { fill: C.muted });
  const sign = k.choice('Rod', [['negative', 'Negative'], ['positive', 'Positive']], p.rod === 'positive' ? 'positive' : 'negative', () => reset());
  const mat = k.choice('Sphere', [['metal', 'Metal'], ['insulator', 'Insulator']], p.material === 'insulator' ? 'insulator' : 'metal', () => reset());
  let S, flow = null, t = 0;
  const bRod = k.button('', () => act({ near: !S.near }));
  const bWire = k.button('', () => act({ wire: !S.wire }));
  k.button('Start over', () => reset());
  const bez = (f) => { const g = 1 - f, w = [g * g * g, 3 * g * g * f, 3 * g * f * f, f * f * f]; return [0, 1].map((i) => wirePts.reduce((a, q, j) => a + q[i] * w[j], 0)); };
  const loop = k.loop((dt) => {
    t += dt; dots.innerHTML = '';
    if (!flow || t > 1.3) { flow = null; return false; }
    for (let i = 0; i < 4; i++) { const f = (t - i * 0.13) / 0.85; if (f > 0 && f < 1) { const [x, y] = bez(flow > 0 ? f : 1 - f); s('circle', { cx: x, cy: y, r: 6, fill: C.blue, stroke: '#fff', 'stroke-width': 1.5 }, dots); } }
  });
  function reset() { S = induction(sign.value === 'positive' ? 1 : -1, mat.value === 'metal'); flow = null; loop.pause(); dots.innerHTML = ''; draw('Start', `The sphere is neutral. (The rod is treated as a ${IND.rod} nC charge, ${IND.D * 100} cm from the sphere’s center.)`); }
  function act(change) {
    const was = S; S = inductionStep(S, change);
    const dQ = S.Q - was.Q, rodWord = S.rod < 0 ? 'negative' : 'positive';
    if (Math.abs(dQ) > 1e-9 && !reduceMotion()) { flow = dQ > 0 ? 1 : -1; t = 0; loop.pause(); loop.play(); } // + : electrons leave the sphere
    const moved = dQ > 0 ? 'Electrons flowed down the wire into the ground.' : 'Electrons flowed up the wire from the ground.';
    if (!S.metal) return draw('The net charge stays zero.', 'change' in change ? '' : S.near ? 'In an insulator, electrons can’t travel to the wire. The molecules only stretch.' : 'An insulator’s electrons are stuck to their molecules, so a wire makes no difference.');
    if ('near' in change) {
      if (S.near && S.wire) return draw('The sphere is charged while the rod is here.', `${moved} That keeps its potential at zero.`);
      if (S.near) return draw(S.Q ? 'The charge shifts, but the total stays the same.' : 'Still neutral, but its charge has separated.', S.Q ? 'There’s no wire, so nothing can get on or off.' : `The ${rodWord} rod ${S.rod < 0 ? 'pushes electrons to the far side' : 'pulls electrons to the near side'}.`);
      if (S.wire) return draw('Neutral again.', Math.abs(dQ) > 1e-9 ? `${moved.replace('flowed', 'flowed back')} The wire was still there, so the charge wasn’t trapped.` : 'With no rod, a grounded sphere has no charge.');
      return draw(S.Q ? `Charged: it’s ${S.Q > 0 ? 'positive' : 'negative'}, the opposite of the rod.` : 'Neutral, as at the start.', S.Q ? 'The trapped charge spreads evenly over the sphere.' : 'The electrons slid back. Without a wire, none could leave.', S.Q ? 'ok' : '');
    }
    if (S.wire) return draw(Math.abs(dQ) > 1e-9 ? 'Grounded. Electrons moved.' : 'Grounded. Nothing moves.', Math.abs(dQ) > 1e-9 ? `${moved} They stop when the sphere’s potential is zero.` : 'The sphere was already at zero potential.');
    return draw(S.Q ? 'The charge is trapped.' : 'Wire removed.', S.Q ? 'Electrons have no way back. Now take the rod away.' : 'The sphere is neutral.');
  }
  function draw(title, more, tone = '') {
    set(rod, { transform: S.near ? 'translate(14,0)' : 'translate(-72,0)', opacity: S.near ? 1 : 0.45 });
    set(rodBox, { fill: hue(S.rod) }); rodTx.textContent = S.rod < 0 ? '− − − −' : '+ + + +';
    wire.style.display = S.wire ? '' : 'none';
    set(ball, { fill: S.metal ? '#d5dade' : '#f6ead6' });
    marks.innerHTML = '';
    const mark = (deg, v, r = 40) => { const a = (deg * Math.PI) / 180; text(marks, X + r * Math.cos(a), Y + r * Math.sin(a) + 9, v > 0 ? '+' : '−', { fill: hue(v), 'font-size': 26, 'font-weight': 700 }); };
    if (!S.metal) {
      if (S.near) for (const [dx, dy] of [[-26, -24], [14, -28], [-32, 10], [8, 4], [-8, 34], [32, 24]]) { // each molecule: its attracted side faces the rod
        s('ellipse', { cx: X + dx, cy: Y + dy, rx: 15, ry: 9, fill: '#fff', stroke: C.muted }, marks);
        for (const e of [-1, 1]) text(marks, X + dx + e * 7, Y + dy + 5, e * S.rod > 0 ? '+' : '−', { fill: hue(e * S.rod), 'font-size': 15, 'font-weight': 700 });
      }
    } else if (S.near) {
      [132, 164, 196, 228].forEach((d) => mark(d, -S.rod));
      if (!S.Q) [-48, -16, 16, 48].forEach((d) => mark(d, S.rod));
    } else if (S.Q) [45, 135, 225, 315].forEach((d) => mark(d, S.Q));
    bRod.textContent = S.near ? 'Take the rod away' : 'Bring the rod near';
    bWire.textContent = S.wire ? 'Remove the wire' : 'Connect the wire';
    k.readouts([['Net charge on the sphere', `${sg(S.Q)} nC`, S.Q ? hue(S.Q) : ''], ['Sphere’s potential', S.metal ? `${sg(inductionV(S), 0)} V` : 'varies inside']]);
    k.status(title, more, tone);
  }
  reset();
  return () => k.destroy();
}

// ---------- sharing charge ----------
export function chargeShare(host, p = {}) {
  const k = card(host, { title: 'Sharing charge by touch', viewBox: [0, 0, 480, 250], tryThis: p.try, compact: true });
  const st = k.stage, XS = [85, 240, 395], Y = 145, R = 44, N = ['A', 'B', 'C'];
  s('line', { x1: 15, y1: 236, x2: 465, y2: 236, stroke: C.ink, 'stroke-width': 2 }, st);
  const balls = N.map((n, i) => {
    const g = s('g', {}, st);
    s('line', { x1: 0, y1: R, x2: 0, y2: 91, stroke: C.line, 'stroke-width': 8 }, g);
    s('circle', { r: R, fill: '#eceff1', stroke: C.ink, 'stroke-width': 2 }, g);
    const tint = s('circle', { r: R - 1 }, g), q = text(g, 0, 7, '', { 'font-size': 21, 'font-weight': 700 });
    text(g, 0, -R - 10, n, { 'font-weight': 700, 'font-size': 18 });
    return { g, tint, q, x: XS[i] };
  });
  const start = N.map((n, i) => k.slider(`${n} starts with`, { min: -12, max: 12, step: 1, value: p[`q${n}`] ?? [8, -4, 0][i], unit: 'nC' }, () => reset()));
  let q, anim = null, t = 0;
  const pairs = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => k.button(`Touch ${N[i]} and ${N[j]}`, () => touch(i, j)));
  k.button('Reset', () => reset());
  const place = (i, x, y) => set(balls[i].g, { transform: `translate(${x},${y})` });
  const home = () => XS.forEach((x, i) => place(i, x, Y));
  const loop = k.loop((dt) => {
    if (!anim) return false;
    t += dt; const { i, j } = anim, T = 0.55, f = t < T ? t / T : t < T + 0.35 ? 1 : Math.max(0, 1 - (t - T - 0.35) / T), e = f * f * (3 - 2 * f);
    const mid = (XS[i] + XS[j]) / 2;
    place(i, XS[i] + (mid - R - XS[i]) * e, Y); place(j, XS[j] + (mid + R - XS[j]) * e, Y);
    if (j - i === 2) set(balls[1].g, { opacity: 1 - e }); // A and C meet where B stands, so B steps aside
    if (!anim.done && t >= T) { anim.done = true; finish(i, j); }
    if (t > 2 * T + 0.35) { anim = null; home(); set(balls[1].g, { opacity: 1 }); busy(false); return false; }
  });
  const busy = (on) => pairs.forEach((b) => { b.disabled = on; });
  function reset() { anim = null; loop.pause(); busy(false); set(balls[1].g, { opacity: 1 }); q = start.map((x) => x.value); home(); draw(); k.status('Pick two spheres to touch.', 'They’re identical metal spheres on stands that don’t conduct.'); }
  function finish(i, j) {
    const was = q; q = share(q, i, j); draw();
    const sum = was[i] + was[j], d = q[i] - was[i], from = d > 0 ? N[i] : N[j], to = d > 0 ? N[j] : N[i]; // electrons leave the one that gets more positive
    k.status(`${N[i]} and ${N[j]} now have ${sg(q[i], 3)} nC each.`, `Their total was ${sg(was[i], 3)} + (${sg(was[j], 3)}) = ${sg(sum, 3)} nC, and they split it evenly. ${Math.abs(d) < 1e-9 ? 'They were already equal, so nothing moved.' : `Electrons moved from ${from} to ${to}.`}`);
  }
  function touch(i, j) { if (reduceMotion()) return finish(i, j); anim = { i, j }; t = 0; busy(true); loop.pause(); loop.play(); }
  function draw() {
    balls.forEach((b, i) => { set(b.tint, { fill: hue(q[i]), opacity: Math.min(0.55, (Math.abs(q[i]) / 12) * 0.55) }); b.q.textContent = sg(q[i], 2); });
    k.readouts([...N.map((n, i) => [`Sphere ${n}`, `${sg(q[i], 3)} nC`, q[i] ? hue(q[i]) : '']), ['Total, always the same', `${sg(q[0] + q[1] + q[2], 2)} nC`]]);
  }
  reset();
  return () => k.destroy();
}

// ---------- field map ----------
const LAYOUTS = {
  one: { cs: [[2, 1.333, 2]], P: [2.9, 0.9] },
  opposite: { cs: [[1.35, 1.333, 2], [2.65, 1.333, -2]], P: [2, 0.6] },
  alike: { cs: [[1.35, 1.333, 2], [2.65, 1.333, 2]], P: [2, 0.6] },
  four: { cs: [[1.4, 0.733, 1], [2.6, 0.733, -1], [2.6, 1.933, 1], [1.4, 1.933, -1]], P: [3.2, 1.333] },
};
export function fieldMap(host, p = {}) {
  const W = 480, H = 320, PX = 120; // 120 px = 1 m
  const k = card(host, { title: 'Field lines and equipotentials', viewBox: [0, 0, W, H], tryThis: p.try });
  const st = k.stage; set(st, { role: 'group' });
  s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fbfcfb', stroke: '#e2e5e3', rx: 10 }, st);
  const equi = s('g', { fill: 'none' }, st);
  const lines = s('path', { fill: 'none', stroke: C.gray, 'stroke-width': 1.5 }, st), heads = s('path', { fill: C.gray }, st);
  s('line', { x1: 14, y1: H - 14, x2: 14 + PX, y2: H - 14, stroke: C.ink, 'stroke-width': 2 }, st); text(st, 14 + PX / 2, H - 20, '1 m', { 'font-size': 14 });
  const handles = s('g', {}, st), E = arrow(st, C.purple, { width: 4 }); E.style.pointerEvents = 'none';
  let cs = [], P = { x: 2, y: 1 }, sel = 0, raf = 0, said = '', dead = false;
  const layout = k.choice('Start with', [['one', 'One'], ['opposite', 'Opposites'], ['alike', 'Alike'], ['four', 'Four']], LAYOUTS[p.set] ? p.set : 'opposite', (v) => load(v));
  const show = k.choice('Show', [['lines', 'Field lines'], ['equi', 'Equipotentials'], ['both', 'Both']], ['lines', 'equi', 'both'].includes(p.show) ? p.show : 'both', () => queue());
  const qs = k.slider('Selected charge', { min: -3, max: 3, step: 1, value: 2, unit: 'nC' }, (v) => { if (cs[sel]) { cs[sel].q = v; label(); queue(); } });
  const bAdd = k.button('Add a charge', () => { if (cs.length < 4) { const spot = [[2, 1.33], [1, 0.6], [3, 2.1], [3, 0.6], [1, 2.1]].sort((a, b) => near(b) - near(a))[0]; cs.push({ x: spot[0], y: spot[1], q: 1 }); sel = cs.length - 1; build(); } });
  const bDel = k.button('Remove selected', () => { if (cs.length > 1) { cs.splice(sel, 1); sel = Math.max(0, sel - 1); build(); } });
  const near = ([x, y]) => Math.min(...cs.map((c) => Math.hypot(c.x - x, c.y - y)));
  const clamp = (o) => { o.x = Math.min(W / PX - 0.12, Math.max(0.12, o.x)); o.y = Math.min(H / PX - 0.12, Math.max(0.12, o.y)); };
  const queue = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!dead) draw(); }); };
  function load(v) { const L = LAYOUTS[v]; cs = L.cs.map(([x, y, q]) => ({ x, y, q })); P = { x: L.P[0], y: L.P[1] }; sel = 0; build(); }
  function drag(g, o, pick) { // pointer and keyboard: arrows move 10 cm (Shift: 2 cm), + and − change a charge
    g.style.cursor = 'grab'; g.style.touchAction = 'none';
    g.addEventListener('pointerdown', (e) => { e.preventDefault(); pick?.(); g.setPointerCapture(e.pointerId); g.focus({ preventScroll: true }); g.dataset.on = 1; });
    g.addEventListener('pointermove', (e) => { if (!g.dataset.on) return; const m = st.getScreenCTM(); o.x = (e.clientX - m.e) / m.a / PX; o.y = (e.clientY - m.f) / m.d / PX; clamp(o); queue(); });
    const up = () => { delete g.dataset.on; label(); }; g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('focus', () => pick?.());
    g.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], step = e.shiftKey ? 0.02 : 0.1;
      if (d) { o.x += d[0] * step; o.y += d[1] * step; clamp(o); }
      else if (pick && /^[+=]$/.test(e.key)) { o.q = Math.min(3, o.q + 1); qs.set(o.q); }
      else if (pick && /^[-_−]$/.test(e.key)) { o.q = Math.max(-3, o.q - 1); qs.set(o.q); }
      else return;
      e.preventDefault(); label(); queue();
    });
  }
  let els = [], pEl;
  function build() {
    handles.innerHTML = ''; els = cs.map((c, i) => {
      const g = s('g', { tabindex: 0, role: 'button', class: 'sim-grab' }, handles);
      s('circle', { r: 32, fill: 'transparent' }, g);
      const ring = s('circle', { r: 21, fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g), b = s('circle', { r: 16, stroke: '#fff', 'stroke-width': 2 }, g), t = text(g, 0, 6, '', { fill: '#fff', 'font-weight': 700, 'font-size': 15 });
      drag(g, c, () => { sel = i; qs.set(c.q); els.forEach((e, j) => { e.ring.style.display = j === i ? '' : 'none'; }); });
      return { g, ring, b, t };
    });
    pEl = s('g', { tabindex: 0, role: 'button', class: 'sim-grab' }, handles);
    s('circle', { r: 32, fill: 'transparent' }, pEl); s('path', { d: 'M0,-10 L10,0 L0,10 L-10,0 Z', fill: C.purple, stroke: '#fff', 'stroke-width': 2 }, pEl); text(pEl, 0, 28, 'P', { 'font-weight': 700, fill: C.purple });
    drag(pEl, P);
    els.forEach((e, j) => { e.ring.style.display = j === sel ? '' : 'none'; });
    qs.set(cs[sel].q); bAdd.disabled = cs.length >= 4; bDel.disabled = cs.length <= 1;
    label(); queue();
  }
  function label() {
    els.forEach((e, i) => e.g.setAttribute('aria-label', `Charge ${i + 1}: ${sg(cs[i].q, 0)} nC. Drag it or use the arrow keys. Plus and minus change the charge.`));
    pEl?.setAttribute('aria-label', 'Test point P. Drag it or use the arrow keys.');
  }
  function draw() {
    els.forEach((e, i) => { set(e.g, { transform: `translate(${cs[i].x * PX},${cs[i].y * PX})` }); set(e.b, { fill: hue(cs[i].q) }); e.t.textContent = sg(cs[i].q, 0); });
    set(pEl, { transform: `translate(${P.x * PX},${P.y * PX})` });
    const box = { w: W / PX, h: H / PX }, f1 = (v) => (v * PX).toFixed(1);
    let d = '', hd = '';
    if (show.value !== 'equi') for (const pts of fieldLines(cs, 8, box)) {
      d += pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)},${f1(y)}`).join('');
      const inside = pts.map((q, i) => i).filter((i) => i && pts[i][0] > 0 && pts[i][1] > 0 && pts[i][0] < box.w && pts[i][1] < box.h);
      if (inside.length < 8) continue;
      const i = inside[Math.floor(inside.length * 0.5)], [x, y] = pts[i], [a, b] = pts[i - 1], L = Math.hypot(x - a, y - b) || 1, ux = (x - a) / L, uy = (y - b) / L, X = x * PX, Y = y * PX;
      hd += `M${(X + ux * 6).toFixed(1)},${(Y + uy * 6).toFixed(1)} L${(X - ux * 4 - uy * 5).toFixed(1)},${(Y - uy * 4 + ux * 5).toFixed(1)} L${(X - ux * 4 + uy * 5).toFixed(1)},${(Y - uy * 4 - ux * 5).toFixed(1)} Z`;
    }
    set(lines, { d }); set(heads, { d: hd });
    equi.innerHTML = '';
    if (show.value !== 'lines') for (const { v, seg } of equipotentials(cs, [-60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60], box)) {
      if (seg.length) s('path', { d: seg.map(([a, b, c, e]) => `M${f1(a)},${f1(b)}L${f1(c)},${f1(e)}`).join(''), stroke: v > 0 ? C.red : v < 0 ? C.blue : C.green, 'stroke-width': v ? 1.4 : 2.4, opacity: v ? 0.75 : 1 }, equi);
    }
    const [ex, ey] = fieldAt(cs, P.x, P.y), m = Math.hypot(ex, ey), V = potentialAt(cs, P.x, P.y), hit = cs.some((c) => c.q && Math.hypot(c.x - P.x, c.y - P.y) < 0.14);
    const len = m < 0.2 || hit ? 0 : Math.min(85, 22 + 26 * Math.log10(1 + m)); // log scale: the field spans a huge range
    if (len) E.update(P.x * PX, P.y * PX, P.x * PX + (ex / m) * len, P.y * PX + (ey / m) * len, 'E'); else E.update(0, 0, 0, 0);
    const deg = ((Math.atan2(-ey, ex) * 180) / Math.PI + 360) % 360;
    k.readouts(hit ? [['Field at P', '–'], ['Potential at P', '–']] : [['Field at P', `${fmt(m, 1)} N/C`, C.purple], ['Angle of E, from +x', m < 0.2 ? 'none' : `${fmt(deg, 0) % 360}°`], ['Potential at P', `${sg(V, 1)} V`]]);
    const none = cs.every((c) => !c.q);
    const msg = none ? ['All the charges are zero.', 'Give one of them some charge.'] : hit ? ['P is on top of a charge.', 'Move it away to measure.']
      : m < 0.5 ? ['The field is almost zero at P.', Math.abs(V) < 0.5 ? 'The potential is too.' : 'The fields cancel here, but the potential isn’t zero.']
        : Math.abs(V) < 0.5 ? ['The potential is almost zero at P.', 'The field isn’t. It crosses the green 0 V line at a right angle.']
          : ['Drag the charges or the purple point P.', show.value === 'lines' ? 'Field lines leave positive charges and end on negative ones. Closer lines mean a stronger field.' : 'Neighboring equipotentials are 10 V apart. The field crosses them at right angles, toward lower potential.'];
    if (msg.join() !== said) { said = msg.join(); k.status(...msg); } // don't repeat itself to screen readers while dragging
  }
  load(layout.value);
  return () => { dead = true; cancelAnimationFrame(raf); k.destroy(); };
}

// ---------- a charge between plates ----------
export function plateEnergy(host, p = {}) {
  const k = card(host, { title: 'A charge between plates', viewBox: [0, 0, 480, 290], tryThis: p.try });
  const st = k.stage, L = 34, RR = 294, D = 0.02, px = (x) => L + (x / D) * (RR - L), MID = 145, BH = 96;
  s('rect', { x: L - 12, y: 40, width: 12, height: 180, fill: C.red }, st); s('rect', { x: RR, y: 40, width: 12, height: 180, fill: C.blue }, st);
  text(st, L - 6, 30, '+', { 'font-size': 22, 'font-weight': 700, fill: C.red }); text(st, RR + 6, 30, '−', { 'font-size': 22, 'font-weight': 700, fill: C.blue });
  for (const y of [65, 105, 155, 195]) arrow(st, '#c3cad0', { width: 2 }).update(L + 8, y, RR - 8, y, '');
  const vL = text(st, L - 10, 244, '', { 'text-anchor': 'start' }), E0 = text(st, (L + RR) / 2, 244, '', { fill: C.muted });
  text(st, RR + 12, 244, '0 V', { 'text-anchor': 'end' }); text(st, (L + RR) / 2, 274, 'gap: 2.0 cm', { fill: C.muted, 'font-size': 15 });
  const dot = s('g', {}, st), ball = s('circle', { r: 14, stroke: '#fff', 'stroke-width': 2 }, dot), dotTx = text(dot, 0, 6, '', { fill: '#fff', 'font-weight': 700 }), vel = arrow(st, C.green, { width: 4 });
  s('line', { x1: 342, y1: MID, x2: 470, y2: MID, stroke: C.ink, 'stroke-width': 1.5 }, st); text(st, 336, MID + 5, '0', { 'text-anchor': 'end', 'font-size': 14 });
  const bars = [['U', C.purple, 350], ['K', C.green, 392], ['total', C.gray, 434]].map(([n, c, x]) => ({ r: s('rect', { x, width: 28, rx: 3, fill: c }, st), t: text(st, x + 14, 274, n, { 'font-size': 15, fill: c, 'font-weight': 650 }) }));
  const kind = k.choice('Particle', [['proton', 'Proton'], ['electron', 'Electron'], ['alpha', 'Alpha (+2e)']], PARTICLES[p.particle] ? p.particle : 'proton', () => reset(true));
  const V = k.slider('Voltage between the plates', { min: 50, max: 500, step: 50, value: p.V ?? 200, unit: 'V' }, () => reset());
  const at = k.slider('Start, from the + plate', { min: 0, max: 2, step: 0.25, value: p.x0 ?? (kind.value === 'electron' ? 2 : 0), unit: 'cm', digits: 2 }, () => reset());
  let f = 0; // how far through the run, in scaled time 0..1
  const RUN = 2.2, go = () => { const r = run(); if (r.end < 1e-9) return; if (f >= 1) f = 0; if (reduceMotion()) { f = 1; draw(); return; } loop.play(); btn.textContent = 'Pause'; };
  const loop = k.loop((dt) => { f = Math.min(1, f + dt / RUN); draw(); if (f >= 1) { btn.textContent = 'Let go'; return false; } });
  const btn = k.button('Let go', () => { if (loop.playing) { loop.pause(); btn.textContent = 'Let go'; } else go(); });
  k.button('Reset', () => reset());
  const run = () => { const a = [kind.value, V.value, D, at.value / 100], r = plateRun(...a, 0); return plateRun(...a, r.end * f * f); }; // from rest: distance grows as time squared
  function reset(side) { if (side) at.set(kind.value === 'electron' ? 2 : 0); loop.pause(); f = 0; btn.textContent = 'Let go'; draw(); }
  function draw() {
    const r = run(), q = PARTICLES[kind.value].q, dir = Math.sign(q), name = PARTICLES[kind.value].name, full = Math.abs(q) * V.value, x = Math.min(RR - 15, Math.max(L + 15, px(r.x)));
    set(dot, { transform: `translate(${x},130)` }); set(ball, { fill: hue(q) }); dotTx.textContent = q > 1 ? '+2' : q > 0 ? '+' : '−';
    const vmax = Math.sqrt(r.end ? r.K / (full || 1) : 0), room = dir > 0 ? RR - x - 18 : x - L - 18, vl = Math.min(60 * vmax, room);
    if (vl > 6) vel.update(x + dir * 16, 130, x + dir * (16 + vl), 130, ''); else vel.update(0, 0, 0, 0);
    vL.textContent = `${V.value} V`; E0.textContent = `E = ${fmt(V.value / D / 1000, 1)} kV/m`;
    const h = (v) => (v / full) * BH;
    [[r.U], [r.K], [r.total]].forEach(([v], i) => set(bars[i].r, { y: v >= 0 ? MID - h(v) : MID, height: Math.max(0.01, Math.abs(h(v))) }));
    const sci = (v) => { if (!v) return '0'; const e = Math.floor(Math.log10(v)); return `${fmt(v / 10 ** e, 2)} × 10${String(e).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}`; };
    k.readouts([['Potential energy U', `${fmt(r.U, 0)} eV`, C.purple], ['Kinetic energy K', `${fmt(r.K, 0)} eV`, C.green], ['Speed', `${sci(r.v)} m/s`], ['Potential where it is', `${fmt(r.V, 0)} V`]]);
    if (r.end < 1e-9) k.status(`The ${name} is already at the plate that attracts it.`, 'Move its starting point.');
    else if (f === 0) k.status(`The ${name} starts at rest, at ${fmt(r.V0, 0)} V.`, 'Which way will it go? Which bar will grow?');
    else if (f < 1) k.status(`The ${name} moves toward ${dir > 0 ? 'lower' : 'higher'} potential.`, 'U turns into K. The total doesn’t change.');
    else k.status(`It gained ${fmt(r.K, 0)} eV crossing ${fmt(Math.abs(r.V0 - r.V), 0)} V.`, `K = |q| × voltage crossed. This is slowed down: the real trip takes about ${r.T < 1e-6 ? `${fmt(r.T * 1e9, r.T < 1e-8 ? 1 : 0)} billionths` : `${fmt(r.T * 1e6, 1)} millionths`} of a second.`, 'ok');
  }
  draw();
  return () => k.destroy();
}

// ---------- capacitor ----------
export function capacitorLab(host, p = {}) {
  const k = card(host, { title: 'Capacitor lab', viewBox: [0, 0, 480, 270], tryThis: p.try, compact: true });
  const st = k.stage, CX = 290, CY = 135, BX = 50;
  const wires = s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, st), sw = s('line', { stroke: C.orange, 'stroke-width': 4, 'stroke-linecap': 'round' }, st);
  s('line', { x1: BX - 20, y1: CY - 5, x2: BX + 20, y2: CY - 5, stroke: C.ink, 'stroke-width': 3 }, st); s('line', { x1: BX - 10, y1: CY + 5, x2: BX + 10, y2: CY + 5, stroke: C.ink, 'stroke-width': 7 }, st);
  const vTx = text(st, BX + 26, CY + 6, '', { 'text-anchor': 'start', 'font-weight': 650 });
  const slab = s('rect', { fill: '#d6a24a', opacity: 0.5, stroke: '#a8751c', rx: 3 }, st), field = s('g', {}, st);
  const top = s('rect', { height: 8, fill: C.red }, st), bot = s('rect', { height: 8, fill: C.blue }, st), marks = s('g', {}, st);
  const slabOn = p.slab !== 'no';
  const Vb = k.slider('Battery', { min: 1.5, max: 12, step: 1.5, value: p.V ?? 6, unit: 'V' }, () => draw());
  const d = k.slider('Plate gap', { min: 1, max: 4, step: 0.5, value: p.d ?? 2, unit: 'mm' }, () => draw());
  const A = k.slider('Plate area', { min: 50, max: 200, step: 25, value: p.A ?? 100, unit: 'cm²' }, () => draw());
  const fill = slabOn ? k.slider('Slab in', { min: 0, max: 100, step: 10, value: p.fill ?? 0, unit: '%' }, () => draw()) : { value: 0 };
  const kap = slabOn ? k.slider('Slab’s κ', { min: 1, max: 8, step: 0.5, value: p.kappa ?? 3 }, () => draw()) : { value: 1 };
  let on = p.battery !== 'removed', held = null, ref = null;
  const shape = () => ({ A: A.value, d: d.value, kappa: kap.value, fill: fill.value / 100 });
  const now = () => capacitor(shape(), on ? { volts: Vb.value } : { Q: held });
  const bBat = k.button('', () => { if (on) { held = now().Q; on = false; } else on = true; ref = now(); draw(); });
  k.button('Compare from here', () => { ref = now(); draw(); });
  if (!on) { on = true; held = now().Q; on = false; }
  ref = now();
  function draw() {
    const c = now(), gap = 24 + d.value * 24, w = 70 + A.value * 0.95, x0 = CX - w / 2, yT = CY - gap / 2, yB = CY + gap / 2;
    set(top, { x: x0, y: yT - 8, width: w }); set(bot, { x: x0, y: yB, width: w });
    set(slab, { x: x0 + w * (1 - fill.value / 100) + (fill.value ? 0 : 10), y: yT + 3, width: w, height: gap - 6 }); slab.style.display = slabOn ? '' : 'none';
    set(wires, { d: `M${BX},${CY - 5} L${BX},28 L${on ? 110 : 100},28 M${on ? 110 : 136},28 L${CX},28 L${CX},${yT - 8} M${BX},${CY + 8} L${BX},248 L${CX},248 L${CX},${yB + 8}` });
    set(sw, on ? { x1: 100, y1: 28, x2: 136, y2: 28 } : { x1: 100, y1: 28, x2: 130, y2: 8 });
    vTx.textContent = `${fmt(Vb.value, 1)} V`;
    field.innerHTML = ''; marks.innerHTML = '';
    const nE = Math.max(1, Math.min(11, Math.round(3.2 * Math.sqrt(c.E / 3000)))), nQ = Math.max(1, Math.min(14, Math.round(5 * Math.sqrt(c.Q / 2.6e-10))));
    for (let i = 0; i < nE; i++) { const x = x0 + (w * (i + 0.5)) / nE; arrow(field, C.purple, { width: 2 }).update(x, yT + 2, x, yB - 2, ''); }
    for (let i = 0; i < nQ; i++) { const x = x0 + (w * (i + 0.5)) / nQ; text(marks, x, yT - 13, '+', { fill: C.red, 'font-weight': 700, 'font-size': 18 }); text(marks, x, yB + 24, '−', { fill: C.blue, 'font-weight': 700, 'font-size': 18 }); }
    const times = (key) => { const r = c[key] / ref[key]; return Math.abs(r - 1) < 0.005 ? '' : ` <small>×${fmt(r, 2)}</small>`; };
    k.readouts([['Capacitance C', `${fmt(c.C * 1e12, 1)} pF${times('C')}`], ['Voltage ΔV', `${fmt(c.V, 2)} V${times('V')}`], ['Charge Q', `${fmt(c.Q * 1e12, 0)} pC${times('Q')}`, C.red], ['Field E', `${fmt(c.E / 1000, 2)} kV/m${times('E')}`, C.purple], ['Stored energy U', `${fmt(c.U * 1e12, 0)} pJ${times('U')}`, C.green]]);
    bBat.textContent = on ? 'Disconnect the battery' : 'Reconnect the battery';
    k.status(on ? 'Battery connected: the voltage is fixed.' : 'Battery removed: the charge is fixed.', on ? 'Charge flows on or off the plates as you change them. The × numbers compare with where you started.' : 'The charge has nowhere to go, so the voltage changes instead. The battery slider does nothing until you reconnect.');
  }
  draw();
  return () => k.destroy();
}
