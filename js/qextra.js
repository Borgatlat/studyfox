// HTML for the richer explanation parts a question can carry in `extra` (see js/content/em/bank.js): the figure,
// the big idea, "Explain it like I'm 10", step titles with pictures, a short reason plus "Explain more" for each
// choice, common mistakes with pictures, and "The ideas behind this". Used by the practice bank (js/views/ap.js)
// and lesson checks (js/views/lesson-player.js). Every function takes the caller's text renderer `rich`
// (escape + math), and returns '' when the question has nothing to show, so old questions look the same.
import { figure } from './content/em/figures.js';
import { MISTAKES } from './content/em/mistakes.js';
import { CONCEPTS } from './content/em/concepts.js';

const LET = 'ABCDEFGH';
// **bold** is the only markup the question text uses.
export const md = (rich) => (s) => rich(String(s || '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

export const figureHTML = (spec, cls = '') => {
  const svg = spec ? figure(spec) : '';
  return svg ? `<figure class="qx-fig ${cls}">${svg}</figure>` : '';
};

/** Picture above the question. */
export const stemFigureHTML = (q) => figureHTML(q.extra?.figure, 'qx-stem-fig');

/** One answer choice as the student sees it: a drawing, the cells of a small table, or its text. `text` renders a string. */
export function choiceBodyHTML(q, i, text) {
  const c = q.extra?.choices?.[i], heads = q.extra?.heads || [];
  if (c?.figure) return figureHTML(c.figure, 'ch-fig');
  if (c?.cells?.length) return `<span class="ch-cells" style="--n:${c.cells.length}">${c.cells.map((t, k) => `<span>${heads[k] ? `<span class="vh">${text(heads[k])}: </span>` : ''}${text(t)}</span>`).join('')}</span>`;
  return text(q.choices[i]);
}
/** Column names above choices that are table rows. Screen readers hear the name inside each row instead. */
export const choiceHeadsHTML = (q, text) => (q.extra?.heads?.length ? `<div class="ch-heads" style="--n:${q.extra.heads.length}" aria-hidden="true">${q.extra.heads.map((t) => `<b>${text(t)}</b>`).join('')}</div>` : '');
/** Extra class for a list of choices that are drawings. */
export const choiceListClass = (q) => (q.extra?.choices?.some((c) => c.figure) ? ' ch-figs' : '');

/** The newer, fuller explanation (Mechanics): a reason on every step, a quick check at the end, and often a slider to try. */
export const isFull = (q) => !!q.extra?.check;

/** The big idea, with the child-level version behind a button. Full explanations start with the child-level version. */
export function ideaHTML(q, rich) {
  const x = q.extra, r = md(rich);
  if (!x?.idea && !x?.simple) return '';
  if (isFull(q)) return `<section class="qx-plain"><h4>In everyday words</h4><p>${r(x.simple)}</p><p><b>The rule to remember:</b> ${r(x.idea)}</p></section>`;
  return `<div class="qx-idea">${x.idea ? `<span class="qx-k">The big idea</span><p>${r(x.idea)}</p>` : ''}
    ${x.simple ? `<details class="qx-kid"><summary>Explain it like I'm 10</summary><p>${r(x.simple)}</p></details>` : ''}</div>`;
}

/** Steps with titles and pictures. Falls back to null when the question has no step titles. */
export function stepsXHTML(q, rich) {
  const x = q.extra, r = md(rich);
  if (!x?.steps?.length || !Array.isArray(q.steps)) return null;
  if (isFull(q)) return fullStepsHTML(q, r);
  return `<ol class="qp-steps qx-steps">${q.steps.map((t, k) => {
    const s = x.steps[k] || {};
    return `<li><span class="dot${k === q.steps.length - 1 ? ' last' : ''}" aria-hidden="true"></span><b>Step ${k + 1}${s.title ? `: ${r(s.title)}` : ''}</b><div>${r(t)}</div>${figureHTML(s.figure)}</li>`;
  }).join('')}</ol>`;
}

// How many steps of each explanation the student has opened, so a redraw doesn't close them again.
const opened = new Map();
export const openSteps = (key, n) => opened.set(key, n);
export const stepKey = (q) => { let h = 5381; for (const c of `${q.id || ''}${q.steps.join('')}`) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };

// One step at a time: what we do, why we can do it, and a picture. The quick check comes after the last one.
// js/ui/explain.js makes the buttons work.
function fullStepsHTML(q, r) {
  const x = q.extra, key = stepKey(q), n = q.steps.length, on = Math.min(n, opened.get(key) || 1);
  return `<div class="qx-walk" data-walk="${key}"><ol class="qp-steps qx-steps">${q.steps.map((t, k) => {
    const s = x.steps[k] || {};
    return `<li${k < on ? '' : ' hidden'} tabindex="-1"><span class="dot${k === n - 1 ? ' last' : ''}" aria-hidden="true"></span><b>Step ${k + 1}${s.title ? `: ${r(s.title)}` : ''}</b><div>${r(t)}</div>${figureHTML(s.figure)}${s.why ? `<p class="qx-why"><b>Why?</b> ${r(s.why)}</p>` : ''}</li>`;
  }).join('')}</ol>
    <div class="qx-walk-b"${on < n ? '' : ' hidden'}><button type="button" class="go" data-step-next>Next step</button><button type="button" class="qx-all" data-step-all>Show all ${n} steps</button></div>
    <div class="qx-check"${on < n ? ' hidden' : ''}><b>Does the answer make sense?</b> ${r(x.check)}</div></div>`;
}

/** A slider set to this question's numbers. It loads when opened (js/ui/explain.js). */
export function seeHTML(q, rich) {
  const x = q.extra?.see;
  if (!x) return '';
  return `<details class="lx-fold qx-see" data-see="${encodeURIComponent(JSON.stringify(x))}"><summary>See it move</summary><p>${md(rich)(x.say || '')}</p><div class="qx-see-host"></div></details>`;
}

/** "Where your answer went wrong": the choice the student picked, the slip in one line, then why, then what to remember. */
export function yourAnswerHTML(q, picked, rich) {
  const e = q.extra?.choices?.[picked], r = md(rich);
  if (picked == null || picked === q.answer || !e) return '';
  return `<div class="lx-miss"><div class="lx-h"><b>Where your answer went wrong</b></div><div class="lx-you"><span>You picked ${LET[picked]}</span> ${choiceBodyHTML(q, picked, r)}</div>
    ${e.short ? `<p class="lx-short">${r(e.short)}</p>` : ''}${q.choiceExpl?.[picked] ? `<p>${r(q.choiceExpl[picked])}</p>` : ''}${e.mistake ? fixHTML(e.mistake, rich) : ''}</div>`;
}

/** A closed section, or '' when there is nothing in it. */
export const foldHTML = (title, html, open = false) => (html ? `<details class="lx-fold"${open ? ' open' : ''}><summary>${title}</summary>${html}</details>` : '');

/** Everything after the question for a full explanation, in the order a student needs it. */
export function fullExplHTML(q, picked, rich) {
  return `${yourAnswerHTML(q, picked, rich)}${ideaHTML(q, rich)}<h4 class="qx-h">Step by step</h4>${stepsXHTML(q, rich)}${seeHTML(q, rich)}${restHTML(q, picked, rich)}`;
}
/** The folded parts: the other choices, common mistakes, and the deeper reasoning. */
export const restHTML = (q, picked, rich) => foldHTML('Why each choice is right or wrong', choicesXHTML(q, null, rich).replace(/^<details[^>]*><summary>.*?<\/summary>/, '<div class="choice-why qx-choices">').replace(/<\/details>$/, '</div>'))
  + foldHTML('Common mistakes', mistakesHTML(q, rich, mistakeAt(q, picked))) + moreHTML(q, rich);

const tagHTML = (id) => (id && MISTAKES[id] ? `<span class="qx-tag">Mistake: ${MISTAKES[id].name}</span>` : '');

/** Every choice: a one-line reason, the full reason, and "Explain more". `picked` is the student's wrong pick, if any. */
export function choicesXHTML(q, picked, rich) {
  const x = q.extra, r = md(rich);
  if (!x?.choices?.length) return '';
  return `<details class="choice-why qx-choices"${picked != null ? ' open' : ''}><summary>Why each choice is right or wrong</summary><ol>${q.choices.map((_, i) => {
    const e = x.choices[i] || {}, ok = i === q.answer, why = q.choiceExpl?.[i];
    return `<li class="${ok ? 'right' : i === picked ? 'picked' : ''}"><span class="letter">${LET[i]}</span><div>
      <div class="cw-choice">${choiceBodyHTML(q, i, r)} ${ok ? '<span class="tag good">Correct</span>' : i === picked ? '<span class="tag bad">You picked</span>' : ''}</div>
      ${e.short ? `<div class="qx-short">${r(e.short)}</div>` : ''}${why ? `<div class="cw-why">${r(why)}</div>` : ''}${ok ? '' : tagHTML(e.mistake)}
      ${e.more ? `<details class="qx-more"><summary>Explain more</summary><div>${r(e.more)}</div></details>` : ''}</div></li>`;
  }).join('')}</ol></details>`;
}

/** The right idea behind one mistake, with its picture behind a button so the main point stays short. */
export function fixHTML(id, rich) {
  const c = MISTAKES[id], r = md(rich);
  if (!c) return '';
  return `<p class="lx-fix"><b>Remember:</b> ${r(c.fix)}</p>${c.figure ? `<details class="lx-pic"><summary>Show me a picture</summary>${figureHTML({ ...c.figure, alt: c.fix })}</details>` : ''}`;
}

/** Common mistakes, each with a picture of the right idea. The one the student just made comes first. */
export function mistakesHTML(q, rich, madeId = null) {
  const list = q.extra?.mistakes || [];
  if (!list.length) return '';
  const r = md(rich), sorted = [...list].sort((a, b) => (b.id === madeId) - (a.id === madeId));
  return `<section class="qx-mist" aria-label="Common mistakes"><h4>Common mistakes</h4>${sorted.map((m) => {
    const c = MISTAKES[m.id];
    return `<div class="qx-mist-i${m.id === madeId ? ' made' : ''}">${figureHTML(c?.figure && { ...c.figure, alt: c.fix }, 'qx-mist-fig')}<div>${m.id === madeId ? '<span class="qx-k">You made this one</span>' : ''}<p>${r(m.text)}</p>${c ? `<p class="qx-fix"><b>The fix:</b> ${r(c.fix)}</p>` : ''}</div></div>`;
  }).join('')}</section>`;
}

/** "Explain more": the deeper reasoning, then each key idea simply and in physics terms. */
export function moreHTML(q, rich) {
  const x = q.extra, r = md(rich);
  const ideas = (x?.concepts || []).map((id) => CONCEPTS[id]).filter(Boolean);
  if (!x?.more && !ideas.length) return '';
  return `<details class="qx-deep"><summary>Explain more</summary>${x.more ? `<div class="qx-deep-t">${r(x.more)}</div>` : ''}
    ${ideas.length ? `<h4>The ideas behind this</h4><dl class="qx-ideas">${ideas.map((c) => `<dt>${r(c.term)}</dt><dd><p><b>Simply:</b> ${r(c.kid)}</p><p><b>In physics:</b> ${r(c.real)}</p></dd>`).join('')}</dl>` : ''}</details>`;
}

/** Mistake ids tested by a question's wrong choices. */
export const mistakeIds = (q) => (q.extra?.choices || []).map((c, i) => (i === q.answer ? null : c.mistake)).filter(Boolean);
/** The mistake behind choice i, if it's wrong and tagged. */
export const mistakeAt = (q, i) => (i != null && i !== q.answer ? q.extra?.choices?.[i]?.mistake || null : null);
export const mistakeName = (id) => MISTAKES[id]?.name || id;
