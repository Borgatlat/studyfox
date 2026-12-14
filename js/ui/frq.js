// A free-response question (js/content/frq.js): write an answer for each part, check it against the scoring guide,
// and tick the points you earned. No AI needed. Used in lessons (js/views/lesson-player.js) and AP practice (js/views/ap.js).
// Answers and points are kept in lessonState['frq/<id>'], so they sync the same way lesson progress does (newest wins).
import { esc, tex } from '../util.js';
import { store } from '../store.js';
import { figureHTML } from '../qextra.js';
import { getFrq, frqPoints, frqMinutes, partName } from '../content/frq.js';
import { lookSwitchHTML, lookOn, toggleLook } from '../test-look.js';
import { sfIcon } from './icon.js';

const MAX_TEXT = 2000; // per part, so saved answers stay small
const keyOf = (id) => `frq/${id}`;
const blank = (f) => ({ text: f.parts.map(() => ''), open: f.parts.map(() => false), got: f.parts.map((p) => p.pts.map(() => false)) });
const count = (got) => got.flat().filter(Boolean).length;

/** Saved work fitted to the question's current parts, so an edited question can't break an old save. */
const load = (f) => fit(f, (store.data().lessonState || {})[keyOf(f.id)]);
function fit(f, s) {
  const b = blank(f);
  if (!s) return b;
  return { text: b.text.map((_, i) => String(s.text?.[i] || '')), open: b.open.map((_, i) => !!s.open?.[i]), got: b.got.map((g, i) => g.map((_, k) => !!s.got?.[i]?.[k])) };
}

/** { started, done, got, max } for lists. */
export function frqStatus(f) {
  const s = load(f);
  return { started: s.open.some(Boolean) || s.text.some(Boolean), done: s.open.every(Boolean), got: count(s.got), max: frqPoints(f) };
}

/** Load a question by id and show it. Resolves to a cleanup function. preview: save nothing. */
export async function mountFrq(host, id, opts = {}) {
  const f = await getFrq(id);
  if (!f) { host.innerHTML = '<p class="muted">This question isn’t available.</p>'; return () => {}; }
  return showFrq(host, f, opts);
}

/** Rows that link to each question, with the student's score so far. Used in the Lessons and Practice tabs of a course. */
export const frqRows = (cid, list) => list.map((f) => {
  const x = frqStatus(f);
  return `<a class="cp-row" href="#/ap/${cid}?frq=${f.id}"><span class="cp-l"><b>${esc(f.title)}</b><span>${esc(f.kind)} · ${x.max} points · about ${frqMinutes(f)} min</span></span><em class="${x.done ? '' : 'on'}">${x.done ? `${x.got} of ${x.max}` : x.started ? 'Continue' : 'Start'}</em></a>`;
}).join('');

/** Show a question that is already loaded. Returns a cleanup function.
 * Inside a practice test (js/views/practice-test.js): phase 'take' hides the scoring guide, 'score' opens it for every part.
 * The answers then come from `work` and go to onSave(work), not to the student's lesson progress. */
export function showFrq(host, f, { preview = false, phase = '', work = null, onSave = null } = {}) {
  let s = phase ? fit(f, work) : preview ? blank(f) : load(f), timer = 0;
  if (phase) s.open = s.open.map(() => phase === 'score');
  const max = frqPoints(f);
  const write = () => {
    clearTimeout(timer); timer = 0;
    if (preview) return;
    if (phase) return void onSave?.({ text: s.text, got: s.got });
    (store.data().lessonState ||= {})[keyOf(f.id)] = { ...s, ts: Date.now() };
    store.save();
  };
  const P = (i) => partName(f, i);
  const partPts = (n) => `${n} point${n === 1 ? '' : 's'}`;

  const guideHTML = (p, i) => `<div class="fq-guide">
      <p class="fq-tell"><b>Scoring guide, part ${P(i)}: ${partPts(p.pts.length)}.</b> Tick each point your answer earned. Different words are fine if the idea is there.</p>
      ${p.figure ? figureHTML(p.figure) : ''}
      <ul>${p.pts.map((x, k) => `<li><label><input type="checkbox" data-fq-pt="${i}|${k}" ${s.got[i][k] ? 'checked' : ''}><span><span class="fq-t"><b>1 point:</b> ${tex(x.t)}</span><span class="fq-a">${tex(x.a)}</span></span></label></li>`).join('')}</ul>
      ${p.note ? `<p class="fq-slip"><b>Scoring note:</b> ${tex(p.note)}</p>` : ''}
      ${p.other ? `<details class="fq-other"><summary>Another way to earn these points</summary><p>${tex(p.other)}</p></details>` : ''}
      ${p.slip ? `<p class="fq-slip"><b>Common mistake:</b> ${tex(p.slip)}</p>` : ''}
      <p class="fq-sub" data-fq-sub="${i}" role="status"></p></div>`;
  const partHTML = (p, i) => `<section class="fq-part" data-fq-part="${i}" aria-label="Part ${P(i)}">
      ${p.lead ? `<div class="fq-stem fq-lead">${tex(p.lead)}</div>` : ''}
      <div class="fq-q"><b class="fq-l">${P(i)}</b><div>${tex(p.q)} <span class="fq-n">${partPts(p.pts.length)}</span></div></div>
      ${p.grid ? figureHTML(p.grid) : ''}
      <textarea data-fq-text="${i}" rows="${p.draw ? 2 : 4}" maxlength="${MAX_TEXT}" aria-label="Your answer to part ${P(i)}" ${phase === 'score' ? 'readonly ' : ''}placeholder="${p.draw ? 'Draw this on paper. You can describe it here.' : 'Type your answer, or work on paper.'}">${esc(s.text[i])}</textarea>
      ${s.open[i] ? guideHTML(p, i) : phase === 'take' ? '' : `<button type="button" class="btn primary sm" data-fq-check="${i}">Check part ${P(i)}</button>`}</section>`;

  function totals() {
    f.parts.forEach((p, i) => { const el = host.querySelector(`[data-fq-sub="${i}"]`); if (el) el.textContent = `${s.got[i].filter(Boolean).length} of ${partPts(p.pts.length)} on part ${P(i)}`; });
    const el = host.querySelector('.fq-total'), left = s.open.filter((x) => !x).length;
    if (!el) return;
    if (phase) { el.innerHTML = `<span><b>${count(s.got)} of ${max} points</b> on this question.</span>`; return; }
    el.innerHTML = left
      ? `<span>${left === f.parts.length ? 'Answer each part, then check it.' : `${count(s.got)} point${count(s.got) === 1 ? '' : 's'} so far. ${left} part${left === 1 ? '' : 's'} left to check.`}</span>`
      : `<span><b>You scored ${count(s.got)} of ${max}.</b> ${count(s.got) === max ? 'Every point. Nice work.' : 'The unticked points show what to add next time.'}</span><button type="button" class="btn ghost sm" data-fq-reset>Clear and redo</button>`;
  }

  function draw() {
    host.innerHTML = `<article class="fq">
      <div class="fq-top"><span class="lx-kind">AP-style free response</span>${phase ? '' : lookSwitchHTML(lookOn(), 'AP')}</div>
      <h3>${esc(f.title)}</h3>
      <p class="fq-meta">${max} points · about ${frqMinutes(f)} minutes · ${esc(f.kind)}. ${phase === 'take' ? 'Work on paper or type. You score it at the end.' : phase ? 'Tick each point your work earned.' : 'Work on paper or type, then score yourself with the guide.'}</p>
      <div class="fq-stem">${tex(f.stem)}${f.figure ? figureHTML(f.figure, 'qx-stem-fig') : ''}</div>
      ${f.parts.map(partHTML).join('')}
      ${phase === 'take' ? '' : `<div class="fq-total">${sfIcon('correct', 24)}</div>`}</article>`;
    totals();
  }

  const onClick = (e) => {
    if (e.target.closest('[data-act="look"]')) { e.stopPropagation(); return toggleLook('AP'); }
    const c = e.target.closest('[data-fq-check]');
    if (c) {
      e.stopPropagation();
      const i = +c.dataset.fqCheck, el = host.querySelector(`[data-fq-part="${i}"]`);
      s.open[i] = true; write();
      el.outerHTML = partHTML(f.parts[i], i);
      totals();
      host.querySelector(`[data-fq-pt="${i}|0"]`)?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-fq-reset]')) { e.stopPropagation(); if (!confirm('Clear your answers and points for this question?')) return; s = blank(f); write(); draw(); host.scrollIntoView({ block: 'start' }); }
  };
  const onInput = (e) => {
    const t = e.target.closest('[data-fq-text]');
    if (!t) return;
    s.text[+t.dataset.fqText] = t.value.slice(0, MAX_TEXT);
    clearTimeout(timer); timer = setTimeout(write, 600);
  };
  const onChange = (e) => {
    const t = e.target.closest('[data-fq-pt]');
    if (!t) return;
    const [i, k] = t.dataset.fqPt.split('|').map(Number);
    s.got[i][k] = t.checked; write(); totals();
  };
  host.addEventListener('click', onClick); host.addEventListener('input', onInput); host.addEventListener('change', onChange);
  draw();
  return () => { if (timer) write(); host.removeEventListener('click', onClick); host.removeEventListener('input', onInput); host.removeEventListener('change', onChange); };
}
