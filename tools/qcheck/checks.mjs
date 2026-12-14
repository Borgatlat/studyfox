// The automatic question checks, shared by tools/qcheck/run.mjs, tools/em-gold/check.mjs and tests/qcheck.test.js.
// A question here is what a template's make(p) returns (js/content/em/templates.js), plus { params }.
// Each check returns a list of plain-English problems; an empty list means the question passes.
// Every failure type we have seen is listed in docs/courses/EM_FAILURES.md with the check that now catches it.
import { MISTAKES } from '../../js/content/em/mistakes.js';
import { CONCEPTS } from '../../js/content/em/concepts.js';
import { figureLabels, FIGURE_KINDS } from '../../js/content/em/figures.js';

const L = (i) => 'ABCDE'[i];
export const BANNED = /see (above|the previous|step)|as before|previous step|same as above|\bTODO\b|\.\.\./i;
export const POSITION = /\b(choice|option|answer) [A-E]\b|\b(the )?(first|second|third|fourth|last|other) (choice|option|answer)s?\b|\bonly the (first|second|third|last)\b/i;
export const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)) : a === b);

// ---- Format, answer key and traps -----------------------------------------------------------------------------
export function format(q) {
  const out = [];
  if (q.choices.length < 4 || q.choices.length > 5) out.push(`${q.choices.length} choices (need 4 or 5)`);
  if (new Set(q.choices.map((c) => c.text)).size !== q.choices.length) out.push('repeated choices');
  if (!(q.answer >= 0 && q.answer < q.choices.length)) out.push('no valid answer index');
  if (/NaN|undefined|Infinity/.test(JSON.stringify(q))) out.push('NaN/undefined in text');
  return out;
}

/** Math that cannot typeset: a lone $, or a LaTeX command written with one backslash ("\\frac" typed as "\frac" becomes a control character). */
export function math(q) {
  const out = [];
  const walk = (o, at) => {
    if (typeof o === 'string') {
      if (/[\x00-\x09\x0b-\x1f]/.test(o)) out.push(`broken LaTeX (single backslash) in ${at}`);
      if ((o.match(/\$/g) || []).length % 2) out.push(`unpaired $ in ${at}`);
    } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!['params', 'figure'].includes(k)) walk(v, at ? `${at}.${k}` : k);
  };
  walk(q, '');
  return out;
}

/** solve() must match the marked choice and only it; every wrong choice must equal what its mistake gives (traps()). */
export function key(q, t) {
  const out = [];
  const truth = t.solve(q.params);
  const hits = q.choices.map((c, i) => (same(c.val, truth) || c.text === truth ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1 || hits[0] !== q.answer) out.push(`solve() gives ${JSON.stringify(truth)}, matching choice(s) ${hits.map(L).join(',') || 'none'}; marked ${L(q.answer)}`);
  if (typeof t.traps !== 'function') { out.push('template has no traps(), so wrong choices cannot be checked'); return out; }
  const traps = t.traps(q.params);
  q.choices.forEach((c, i) => {
    if (i === q.answer) return;
    const want = traps[c.mistake];
    if (!want) out.push(`choice ${L(i)} claims mistake ${c.mistake}, which traps() does not compute`);
    else if (!want.some((v) => same(v, c.val))) out.push(`choice ${L(i)} is ${JSON.stringify(c.val)}, but mistake ${c.mistake} gives ${want.map((v) => JSON.stringify(v)).join(' or ')}`);
  });
  return out;
}

// ---- Explanations ---------------------------------------------------------------------------------------------
export function explanation(q) {
  const out = [];
  q.choices.forEach((c, i) => {
    if (String(c.why || '').length < 60) out.push(`choice ${L(i)} has no real reason`);
    if (String(c.more || '').length < 60) out.push(`choice ${L(i)} has no "explain more"`);
    if (i !== q.answer && !MISTAKES[c.mistake]) out.push(`choice ${L(i)} names no known mistake (${c.mistake})`);
    if (i === q.answer && c.mistake) out.push('the right choice has a mistake id');
  });
  if (q.steps.length < 3) out.push('fewer than 3 steps');
  // Mechanics questions have the full explanation: more steps, a reason on each one, and a check of the answer.
  if (String(q.id).startsWith('mech-')) {
    if (q.steps.length < 4 && !q.short) out.push('fewer than 4 steps (mark a one-idea question with short: true)');
    q.steps.forEach((s, i) => { if (plainText(s.why).length < 40) out.push(`step ${i + 1} has no reason`); });
    if (plainText(q.check).length < 40) out.push('no quick check of the answer');
  }
  if (q.steps.filter((s) => !s.figure).length > 1) out.push('more than one step without a figure');
  q.steps.forEach((s, i) => { if (s.figure && !s.figure.alt) out.push(`step ${i + 1} figure has no alt text`); });
  [q.check, ...q.steps.flatMap((s) => [s.text, s.why]), ...q.choices.flatMap((c) => [c.why, c.more]), q.more, ...q.mistakes.map((m) => m.text)]
    .forEach((s) => { if (BANNED.test(s)) out.push(`leans on another part: "${String(s).match(BANNED)[0]}"`); });
  // Choices get shuffled (unless ordered), so no text may point at a choice by its letter or place.
  if (!q.ordered) [...q.steps.map((s) => s.text), ...q.choices.flatMap((c) => [c.short, c.why, c.more]), q.more, q.hint]
    .forEach((s) => { const m = String(s || '').match(POSITION); if (m) out.push(`points at a choice by position ("${m[0]}"), which breaks when choices are shuffled`); });
  if (q.mistakes.length < 2) out.push('fewer than 2 common mistakes');
  q.mistakes.forEach((m) => { if (!MISTAKES[m.id]) out.push(`unknown mistake ${m.id}`); });
  for (const f of ['hint', 'more']) if (!q[f]) out.push(`missing ${f}`);
  return out;
}

// ---- Clarity: a 10-year-old can follow the idea, an AP student the math -----------------------------------------
const plainText = (x) => String(x || '').replace(/\$[^$]*\$/g, 'X').replace(/\*\*/g, '');
const sentences = (x) => plainText(x).split(/(?<=[.!?])\s+/).map((y) => y.trim()).filter(Boolean);
const words = (x) => x.split(/\s+/).filter(Boolean).length;
export function clarity(q) {
  const out = [];
  if (!q.idea || /\$/.test(q.idea) || words(plainText(q.idea)) > 25) out.push('big idea missing, has math, or is over 25 words');
  const kid = sentences(q.simple);
  if (kid.length < 3 || /\$/.test(q.simple || '')) out.push('kid version missing, too short, or has math');
  kid.forEach((x) => { if (words(x) > 22) out.push(`kid sentence over 22 words: "${x.slice(0, 50)}…"`); });
  if (!Array.isArray(q.concepts) || q.concepts.length < 2) out.push('fewer than 2 key ideas');
  (q.concepts || []).forEach((c) => { if (!CONCEPTS[c]) out.push(`unknown key idea ${c}`); });
  q.steps.forEach((st, i) => { if (!st.title || /\$/.test(st.title) || words(st.title) > 10) out.push(`step ${i + 1} needs a plain title of 10 words or fewer`); });
  q.choices.forEach((c, i) => { if (!c.short || /\$/.test(c.short) || words(c.short) > 22) out.push(`choice ${L(i)} needs a plain one-line reason (no math, 22 words or fewer)`); });
  const prose = [q.check, ...q.steps.flatMap((st) => [st.text, st.why]), ...q.choices.flatMap((c) => [c.why, c.more]), q.more, ...q.mistakes.map((m) => m.text)];
  prose.flatMap(sentences).forEach((x) => { if (words(x) > 30) out.push(`long sentence (${words(x)} words): "${x.slice(0, 60)}…"`); });
  const everything = [q.stem, ...prose, ...q.choices.map((c) => c.text)].map(plainText).join(' ');
  // Mechanics and E&M questions each have their own list of hard words.
  const mech = String(q.id).startsWith('mech-');
  for (const [id, c] of Object.entries(CONCEPTS)) if (!!c.mech === mech && c.word.test(everything) && !(q.concepts || []).includes(id)) out.push(`uses "${everything.match(c.word)[0]}" without explaining it (add key idea ${id})`);
  return out;
}

// ---- Figures ----------------------------------------------------------------------------------------------------
// Math and plain text written the same way, so "+4.0 μC" in a figure matches "$+4.0\ \mu\text{C}$" in the stem.
const norm = (s) => String(s).replace(/\\theta(?![a-z])/g, 'θ').replace(/\\kappa(?![a-z])/g, 'κ').replace(/\\lambda(?![a-z])/g, 'λ').replace(/\\mu(?![a-z])/g, 'μ').replace(/\\omega(?![a-z])/g, 'ω').replace(/_0(?!\d)/g, '₀').replace(/\\text\{([^}]*)\}/g, '$1')
  .replace(/\\[,;! ]/g, ' ').replace(/[${}]/g, '').replace(/-/g, '−');
const IGNORE = /^[+−?\s]+$|^[xy0]$/; // charge signs drawn on beads, axis names
/** A stem that points at a figure has one; every label the figure draws appears in the stem. */
export function figures(q) {
  const out = [];
  const points = /\bshown\b|\bpictured\b|\bthe (figure|diagram)\b|\bbelow\b/i.test(q.stem);
  if (!q.figure) { out.push(points ? 'stem points to a figure but there is none' : 'missing figure'); return out; }
  if (!FIGURE_KINDS.includes(q.figure.kind)) out.push(`unknown figure kind ${q.figure.kind}`);
  if (!q.figure.alt) out.push('figure has no alt text');
  // Choices that are drawings or table rows: every choice has one, it draws, and the text says the same thing in words.
  if (q.choices.some((c) => c.figure) && !q.choices.every((c) => FIGURE_KINDS.includes(c.figure?.kind) && c.figure.alt === c.text)) out.push('every choice needs its own drawing, with the choice text as its alt text');
  if (q.heads || q.choices.some((c) => c.cells)) { const n = q.heads?.length; if (!n || !q.choices.every((c) => c.cells?.length === n && c.cells.every((t) => c.text.toLowerCase().includes(t.toLowerCase())))) out.push('table choices need one cell for each heading, all said in the choice text'); }
  const stem = norm(q.stem), flat = stem.replace(/\s+/g, '');
  const math = (q.stem.match(/\$[^$]*\$/g) || []).map(norm), text = q.stem.replace(/\$[^$]*\$/g, ' ');
  for (const lab of new Set(figureLabels(q.figure))) {
    if (IGNORE.test(lab)) continue;
    const n = norm(lab);
    let found;
    if (n.replace(/\s+/g, '').length > 1) found = flat.includes(n.replace(/\s+/g, ''));
    else {
      // A one-letter label counts only when used as a name: in math ($E$, $d$) or right after a word ("sphere M"),
      // so the word "A" starting a sentence doesn't count as label A.
      const x = n.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
      found = math.some((m) => new RegExp(`(?<![A-Za-zθκ\\\\])${x}(?![A-Za-z])`).test(m)) || new RegExp(`(?<=[a-z] )${x}(?![A-Za-z])`).test(norm(text));
    }
    if (!found) out.push(`figure label "${lab}" is not in the question text`);
  }
  return out;
}

// ---- Copying: compared with the private reference question -----------------------------------------------------
const toks = (s) => String(s).toLowerCase().replace(/\$[^$]*\$/g, ' ').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(Boolean);
const runs = (t) => new Set(t.slice(0, Math.max(0, t.length - 2)).map((_, i) => t.slice(i, i + 3).join(' ')));
const share = (A, B, jac) => { let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, jac ? A.size + B.size - n : A.size); };
export const overlap = (a, b) => ({ phrase: share(runs(toks(a)), runs(toks(b))), words: share(new Set(toks(a).filter((w) => w.length > 3)), new Set(toks(b).filter((w) => w.length > 3)), true) });
export const pct = (o) => `phrases ${(o.phrase * 100).toFixed(0)}%, words ${(o.words * 100).toFixed(0)}%`;
const nums = (s) => new Set((String(s).match(/\d+(\.\d+)?/g) || []).map(Number).filter((x) => x > 2));
/** Under 15% shared 3-word phrases and 35% shared words, and not the same numbers (ignoring 0, 1 and 2). */
export function copying(q, refStem) {
  if (!refStem) return { problems: [], ov: null };
  const ov = overlap(q.stem, refStem), out = [];
  if (ov.phrase >= 0.15 || ov.words >= 0.35) out.push(`too close to its reference (${pct(ov)})`);
  const rn = nums(refStem), qn = nums(q.stem);
  if (rn.size && [...rn].every((x) => qn.has(x))) out.push(`uses the reference's numbers (${[...rn].join(', ')})`);
  return { problems: out, ov };
}

/** Every check on one question. */
export const problems = (q, t) => [...format(q), ...math(q), ...key(q, t), ...explanation(q), ...clarity(q), ...figures(q)];
