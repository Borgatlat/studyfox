// Shared parts for the small physics simulations: a card with an SVG stage, labeled sliders, segmented
// choices, live readouts, a status line, and a play/pause loop. Each sim builds on these (js/ui/sims/*.js).
const NS = 'http://www.w3.org/2000/svg';

export const C = {
  ink: '#111613', muted: '#5b635e', line: '#94a3b8', fill: '#f3f4f6', ground: '#d6d9dd',
  blue: '#3b6fe0', blueFill: '#5b86ee', orange: '#d97706', orangeFill: '#f4dcc0', green: '#1f8a4c',
  red: '#dc2626', purple: '#7c3aed', gray: '#64748b',
};

/** svg element: s('rect', { x, y, ... }, parent?) */
export function s(tag, attrs = {}, parent) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  if (parent) parent.appendChild(el);
  return el;
}
export function set(el, attrs) { for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); return el; }

/** An arrow from (x1,y1) to (x2,y2), with an optional label near its tip. Returns a group you can redraw with arrow.update(). */
export function arrow(parent, color, { width = 3, label = '', dash = '' } = {}) {
  const g = s('g', {}, parent);
  const ln = s('line', { stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }, g);
  const hd = s('path', { fill: color }, g);
  const tx = s('text', { fill: color, 'font-size': 14, 'font-weight': 650, 'font-family': 'system-ui, sans-serif' }, g);
  g.update = (x1, y1, x2, y2, text = label) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    g.style.display = len < 2 ? 'none' : '';
    if (len < 2) return;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, h = Math.min(11, len * 0.45);
    set(ln, { x1, y1, x2: x2 - ux * h * 0.8, y2: y2 - uy * h * 0.8 });
    set(hd, { d: `M${x2},${y2} L${x2 - ux * h - uy * h * 0.55},${y2 - uy * h + ux * h * 0.55} L${x2 - ux * h + uy * h * 0.55},${y2 - uy * h - ux * h * 0.55} Z` });
    tx.textContent = text;
    set(tx, { x: x2 + ux * 8 + (uy ? 6 : 0), y: y2 + uy * 14 + 5, 'text-anchor': Math.abs(ux) > 0.5 ? (ux > 0 ? 'start' : 'end') : 'start' });
  };
  return g;
}

export const fmt = (v, d = 2) => (Math.abs(v) < 1e-9 ? '0' : Number(v.toFixed(d)).toString()).replace('-', '−');

/**
 * The card. Returns { stage (svg), slider(), choice(), readouts(), status(), button(), loop(), destroy }.
 * viewBox is the stage's coordinate box, e.g. [0, 0, 640, 300].
 * label: the small word at the top right. guess: { q, options, right, do, after } asks for a guess first, says what to
 * drag, and shows the answer once a slider or choice has been used.
 */
export function card(host, { title, viewBox = [0, 0, 640, 300], tryThis = '', compact = false, label = 'Simulation', guess = null }) {
  host.classList.add('sim');
  host.classList.toggle('diagram', label !== 'Simulation');
  host.classList.toggle('compact', compact); // sliders two to a row on phones, so the picture stays in view
  host.innerHTML = `
    ${title ? `<div class="sim-h"><b>${title}</b><span>${label}</span></div>` : ''}
    ${guess ? `<div class="sim-guess"><p><b>What do you think?</b> ${guess.q}</p><div role="group" aria-label="Your guess">${guess.options.map((t, i) => `<button type="button" data-g="${i}" aria-pressed="false">${t}</button>`).join('')}</div><p class="sim-guess-a" role="status"></p></div>` : ''}
    <div class="sim-stage"></div>
    <div class="sim-controls"></div>
    <div class="sim-read"></div>
    <div class="sim-status" role="status" aria-live="polite"></div>
    <div class="sim-btns"></div>
    ${tryThis ? `<p class="sim-try"><b>Try this:</b> ${tryThis}</p>` : ''}`;
  const stage = s('svg', { viewBox: viewBox.join(' '), role: 'img', 'aria-label': title || 'Simulation' }, host.querySelector('.sim-stage'));
  const controls = host.querySelector('.sim-controls');
  const readBox = host.querySelector('.sim-read');
  const statusBox = host.querySelector('.sim-status');
  const btns = host.querySelector('.sim-btns');
  let raf = 0, alive = true;
  if (guess) {
    const box = host.querySelector('.sim-guess'), say = box.querySelector('.sim-guess-a');
    let pick = null;
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      pick = +b.dataset.g; box.className = 'sim-guess';
      box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      say.innerHTML = `<b>Now check it.</b> ${guess.do}`;
    });
    const check = () => { if (pick === null || box.classList.contains('done')) return; box.classList.add('done', pick === guess.right ? 'hit' : 'miss'); say.innerHTML = `<b>${pick === guess.right ? 'You got it.' : 'Not quite.'}</b> ${guess.after}`; };
    controls.addEventListener('change', check); // when a slider is let go, not while it moves
    controls.addEventListener('click', (e) => { if (e.target.closest('button')) check(); });
  }
  const api = {
    stage,
    /** A labeled range input. onInput(value) runs as it moves. Returns { value, set(v) }. */
    slider(label, { min, max, step = 1, value, unit = '', digits }, onInput) {
      const row = document.createElement('label');
      row.className = 'sim-sl';
      const d = digits ?? (String(step).split('.')[1]?.length || 0);
      row.innerHTML = `<span class="sim-sl-t"><span>${label}</span><b></b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
      const inp = row.querySelector('input'), out = row.querySelector('b');
      const show = () => { out.textContent = `${fmt(+inp.value, d)}${unit ? (unit === '°' ? '°' : ` ${unit}`) : ''}`; };
      inp.addEventListener('input', () => { show(); onInput?.(+inp.value); });
      show();
      controls.appendChild(row);
      return { get value() { return +inp.value; }, set(v) { inp.value = v; show(); } };
    },
    /** A segmented choice. options: [[value, label], ...]. */
    choice(label, options, value, onPick) {
      const row = document.createElement('div');
      row.className = 'sim-ch';
      row.innerHTML = `<span>${label}</span><div role="group" aria-label="${label}">${options.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === value}">${t}</button>`).join('')}</div>`;
      let cur = value;
      row.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        cur = b.dataset.v;
        row.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
        onPick?.(cur);
      });
      controls.appendChild(row);
      return { get value() { return cur; } };
    },
    /** items: [[label, value text, color?], ...] */
    readouts(items) {
      readBox.innerHTML = items.map(([l, v, c]) => `<div><span>${l}</span><b${c ? ` style="color:${c}"` : ''}>${v}</b></div>`).join('');
    },
    /** tone: 'ok' | 'warn' | '' */
    status(title, text = '', tone = '') {
      statusBox.className = `sim-status ${tone}`;
      statusBox.innerHTML = title ? `<b>${title}</b>${text ? ` <span>${text}</span>` : ''}` : '';
    },
    button(label, onClick) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sim-btn'; b.textContent = label;
      b.addEventListener('click', onClick);
      btns.appendChild(b);
      return b;
    },
    /** Runs step(dt seconds) every frame while playing. Returns { play(), pause(), playing }. */
    loop(step) {
      let last = 0, playing = false;
      const tick = (t) => {
        if (!alive || !playing) return;
        const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; // real time, even on slow devices (sims substep)
        last = t;
        if (step(dt) === false) { playing = false; return; }
        raf = requestAnimationFrame(tick);
      };
      return {
        play() { if (playing || !alive) return; playing = true; last = 0; raf = requestAnimationFrame(tick); },
        pause() { playing = false; cancelAnimationFrame(raf); },
        get playing() { return playing; },
      };
    },
    destroy() { alive = false; cancelAnimationFrame(raf); },
  };
  // Don't run animations for a sim that's scrolled off screen or gone.
  return api;
}

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
