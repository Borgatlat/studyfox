// Draw a fox answer ({ lead, blocks, followups }) into a container. Blocks: text, hint, steps, sim (a StudyFox
// simulation), graph (live Desmos you can drag), fbd (free-body diagram), diagram (js/fox/diagram.js), practice (a question it checks).
import { esc, texDots } from '../util.js';
import { mountSim, SIMS } from '../ui/sims/index.js';
import { loadDesmos } from '../ui/desmos.js';
import { drawDiagram } from './diagram.js';

// Light markdown: paragraphs, **bold**, _italic_, "- " lists, $math$ and $$display math$$.
function math(src, display) {
  const k = window.katex;
  if (!k) return `<span class="tex-fallback">${esc(src)}</span>`;
  try { return k.renderToString(texDots(src), { throwOnError: false, displayMode: display }); } catch { return esc(src); }
}
// A bare "$20" is money, not math, when no math closes it right after a number: "$20 and $24", "costs $5.".
function money(t) {
  let out = '', i = 0;
  while (i < t.length) {
    const c = t[i];
    if (c === '$' && t[i + 1] === '$') { const j = t.indexOf('$$', i + 2); if (j < 0) { out += t.slice(i); break; } out += t.slice(i, j + 2); i = j + 2; continue; }
    if (c !== '$') { out += c; i++; continue; }
    const j = t.indexOf('$', i + 1);
    if (/\d/.test(t[i + 1] || '') && (j < 0 || /\s/.test(t[j - 1]) || t.slice(i + 1, j).includes('\n'))) { out += '\u0002'; i++; continue; }
    if (j < 0) { out += t.slice(i); break; }
    out += t.slice(i, j + 1); i = j + 1;
  }
  return out;
}
function inline(s) {
  // Math is set aside first, so bold or italic can wrap around it: **Why not just $I_{cm}$?**
  const maths = [];
  const keep = (src, display) => `\u0001${maths.push(math(src, display)) - 1}\u0001`;
  const text = money(String(s ?? '').replace(/[\u0001\u0002]/g, '').replace(/\\\$/g, '\u0002')).replace(/\$\$([^$]+)\$\$|\$([^$\n]+)\$/g, (_, d, m) => keep(d ?? m, d != null));
  return esc(text).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])_([^_]+)_(?=[\s.,;:!?)]|$)/g, '$1<i>$2</i>')
    .replace(/\u0001(\d+)\u0001/g, (_, n) => maths[n]).replace(/\u0002/g, '$');
}
export function md(s) {
  return String(s ?? '').trim().split(/\n{2,}/).map((p) => {
    const lines = p.split('\n');
    if (lines.every((l) => /^\s*[-•]\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-•]\s+/, ''))}</li>`).join('')}</ul>`;
    if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`;
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('');
}

// A free-body diagram: a box with labeled force arrows (angle 0 = right, 90 = up), lengths by size.
function fbdSVG(b) {
  const forces = (b.forces || []).slice(0, 8), max = Math.max(1, ...forces.map((f) => Math.abs(f.size) || 1));
  const cx = 170, cy = 120, colors = ['#111613', '#7c3aed', '#d97706', '#2563eb', '#dc2626', '#1f8a4c'];
  const arrows = forces.map((f, i) => {
    const a = (f.angle_deg * Math.PI) / 180, L = 30 + 62 * (Math.abs(f.size) || 1) / max;
    const x2 = cx + Math.cos(a) * L, y2 = cy - Math.sin(a) * L, col = colors[i % colors.length];
    const ux = Math.cos(a), uy = -Math.sin(a), h = 9;
    return `<line x1="${cx}" y1="${cy}" x2="${x2 - ux * 6}" y2="${y2 - uy * 6}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>
      <path d="M${x2},${y2} L${x2 - ux * h - uy * h * 0.55},${y2 - uy * h + ux * h * 0.55} L${x2 - ux * h + uy * h * 0.55},${y2 - uy * h - ux * h * 0.55} Z" fill="${col}"/>
      <text x="${x2 + ux * 14}" y="${y2 + uy * 14 + 5}" text-anchor="middle" font-size="14" font-weight="650" fill="${col}">${esc(f.label)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 340 240" role="img" aria-label="${esc(`Free-body diagram: ${b.object || 'object'}, forces ${forces.map((f) => f.label).join(', ')}`)}">
    <rect x="${cx - 26}" y="${cy - 20}" width="52" height="40" rx="6" fill="#dbe7fb" stroke="#3b6fe0" stroke-width="2"/>${arrows}
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#111613"/></svg>`;
}

function practiceHTML(b, i) {
  return `<div class="ft-q" data-q="${i}">
    <div class="ft-q-h"><span>${esc(b.tag || 'Practice')}</span><span>Made for you</span></div>
    <div class="ft-q-b"><div class="ft-q-t">${md(b.question)}</div>
      <div class="ft-q-o" role="group" aria-label="Answer choices">${(b.choices || []).slice(0, 5).map((c, k) => `<button type="button" data-pick="${k}"><span class="l">${'ABCDE'[k]}</span><span>${inline(c)}</span></button>`).join('')}</div>
      <div class="ft-q-fb" role="status"></div></div></div>`;
}

// Only what the server really did: arithmetic it recomputed, and practice questions a second solve agreed with.
function checkedHTML(c) {
  const t = [c?.calcs ? `Recomputed ${c.calcs} calculation${c.calcs === 1 ? '' : 's'}: all match.` : '', c?.practice ? `Solved the practice question${c.practice === 1 ? '' : 's'} again: same answer.` : ''].filter(Boolean);
  return t.length ? `<p class="ft-checked">${t.join(' ')}</p>` : '';
}

/** Render into el. onFollow(text) runs when a follow-up chip is tapped. Returns cleanup. */
export function renderAnswer(el, ans, { onFollow, onPractice } = {}) {
  const stops = [];
  const blocks = Array.isArray(ans.blocks) ? ans.blocks : [];
  el.innerHTML = `${ans.lead ? `<p class="ft-lead">${inline(ans.lead)}</p>` : ''}
    ${blocks.map((b, i) => {
      switch (b.type) {
        case 'text': return `<div class="ft-md">${md(b.md)}</div>`;
        case 'hint': return `<div class="ft-hint"><b>Hint.</b> ${md(b.md)}</div>`;
        case 'steps': return `<ol class="ft-steps">${(b.items || []).map((s) => `<li>${inline(s)}</li>`).join('')}</ol>`;
        case 'sim': return SIMS[b.kind] ? `<div class="ft-fig ft-sim" data-sim="${i}"></div>` : '';
        case 'graph': return `<figure class="ft-fig"><div class="ft-desmos" data-graph="${i}"><span class="sim-loading">Loading the graph…</span></div>${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>`;
        case 'fbd': return `<figure class="ft-fig ft-fbd">${fbdSVG(b)}${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>`;
        case 'diagram': return `<figure class="ft-fig ft-diagram">${drawDiagram(b).svg}${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>`;
        case 'practice': return practiceHTML(b, i);
        default: return '';
      }
    }).join('')}${checkedHTML(ans.checked)}`;
  // Simulations
  el.querySelectorAll('[data-sim]').forEach((h) => {
    const b = blocks[+h.dataset.sim], params = {};
    for (const { name, value } of b.settings || []) params[name] = value !== '' && !Number.isNaN(+value) ? +value : value;
    stops.push(mountSim(h, { kind: b.kind, params, try: b.try }));
  });
  // Live Desmos graphs (you can drag, zoom and click points)
  el.querySelectorAll('[data-graph]').forEach((h) => {
    const b = blocks[+h.dataset.graph];
    loadDesmos().then((Desmos) => {
      if (!h.isConnected) return;
      h.innerHTML = '';
      const calc = Desmos.GraphingCalculator(h, { expressionsCollapsed: true, keypad: false, settingsMenu: false, border: false, zoomButtons: true });
      (b.expressions || []).slice(0, 8).forEach((latex, k) => calc.setExpression({ id: 'e' + k, latex }));
      if (b.xmax > b.xmin && b.ymax > b.ymin) calc.setMathBounds({ left: b.xmin, right: b.xmax, bottom: b.ymin, top: b.ymax });
      stops.push(() => calc.destroy());
    }).catch(() => { h.innerHTML = `<p class="sim-loading">The graph couldn’t load. Try these in Desmos: ${(b.expressions || []).map(esc).join(', ')}</p>`; });
  });
  // Practice questions it checks right here
  // Practice questions it checks right here. Before the answer shows, the student says how sure they were: confident
  // mistakes are the ones fixed best once pointed out (Butterfield & Metcalfe 2001).
  el.querySelectorAll('[data-q]').forEach((q) => {
    const b = blocks[+q.dataset.q];
    let k = null;
    const reveal = (sure) => {
      const ok = k === b.answer;
      q.classList.add('done');
      q.querySelectorAll('[data-pick]').forEach((x) => { const j = +x.dataset.pick; x.disabled = true; x.classList.toggle('right', j === b.answer); x.classList.toggle('wrong', j === k && !ok); });
      const note = !ok && sure === 3 ? 'You were sure, so this one is worth a second look. ' : ok && sure === 1 ? 'Right, even though you were guessing: make sure you know why. ' : '';
      q.querySelector('.ft-q-fb').innerHTML = `<b class="${ok ? 'ok' : 'no'}">${ok ? 'Right.' : `Not quite: it’s ${'ABCDE'[b.answer]}.`}</b> ${note}${!ok && b.why_wrong?.[k] ? `${inline(b.why_wrong[k])} ` : ''}${inline(b.explanation)}`;
      onPractice?.(ok, sure, b);
    };
    q.addEventListener('click', (e) => {
      const sure = e.target.closest('[data-sure]');
      if (sure && k != null && !q.classList.contains('done')) return reveal(+sure.dataset.sure);
      const btn = e.target.closest('[data-pick]');
      if (!btn || q.classList.contains('done')) return;
      k = +btn.dataset.pick;
      q.querySelectorAll('[data-pick]').forEach((x) => x.classList.toggle('picked', x === btn));
      q.querySelector('.ft-q-fb').innerHTML = `<span class="ft-sure" role="group" aria-label="How sure are you?"><b>How sure are you?</b> <button type="button" data-sure="1">Guessing</button><button type="button" data-sure="2">Fairly sure</button><button type="button" data-sure="3">Sure</button></span>`;
    });
  });
  return () => stops.forEach((s) => { try { s(); } catch { /* gone */ } });
}

export const followupsHTML = (list) => (list || []).slice(0, 4).map((f) => `<button type="button" class="ft-chip" data-follow="${esc(f)}">${esc(f)}</button>`).join('');
