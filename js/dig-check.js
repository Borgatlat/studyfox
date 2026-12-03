// Grades Deep Dig answers (js/content/dig-prompts.js). No DOM, and it never runs text as code.
import { evaluate, readNumbers } from './mock-math.js';

// ---------- Facts ----------
/** "The Golgi-Apparatus!" -> "golgi apparatus" */
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\bversus\b|\bvs\b/g, 'v').replace(/&/g, ' and ')
  .replace(/[’'.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(the|a|an|us department of the|us department of|department of the|department of) /, '');
const single = (s) => (s.length <= 3 ? s : s.replace(/(ss|us|is)$/, '$1~').replace(/ies$/, 'y').replace(/s$/, '').replace(/~$/, ''));
const squash = (s) => single(s).replace(/ /g, '');

/** Edits (a letter added, dropped, changed or two swapped) between two words, up to max + 1. */
export function distance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

const parsed = new WeakMap();
/** [{ name, depth, forms }] for a fact prompt. */
export function factAnswers(p) {
  if (!parsed.has(p)) parsed.set(p, Object.entries(p.answers).flatMap(([depth, s]) => s.split('|').map((x) => { const f = x.split('=').map((y) => y.trim()); return { name: f[0], depth: +depth, forms: f.map((y) => squash(norm(y))) }; })));
  return parsed.get(p);
}
function checkFact(p, text) {
  const t = squash(norm(text));
  if (!t) return null;
  const all = factAnswers(p), exact = all.find((a) => a.forms.includes(t));
  if (exact) return { key: exact.name, name: exact.name, depth: exact.depth };
  if ((p.no || '').split('|').some((n) => n && squash(norm(n)) === t)) return null;
  // One typo in a longer word, two in a very long one, and only if it can't mean two different answers.
  const ok = t.length >= 12 ? 2 : t.length >= 6 ? 1 : 0;
  const near = ok ? all.filter((a) => a.forms.some((f) => f.length >= 6 && distance(f, t, ok) <= ok)) : [];
  return near.length === 1 ? { key: near[0].name, name: near[0].name, depth: near[0].depth } : null;
}

// ---------- Math ----------
const eq = (a, b, tol) => Math.abs(a - b) <= Math.max(1e-6, tol * Math.max(Math.abs(a), Math.abs(b)));
const whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
const prime = (n) => { if (!whole(n) || n < 2 || n > 1e9) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const divides = (a, b) => whole(a) && whole(b) && b !== 0 && Math.round(a) % Math.round(b) === 0;

/** One rule, like 'int', 'x > 0', 'x % 6' (x is a multiple of 6) or 'f(2) = 5'. */
function holds(rule, vars, f, tol) {
  const vals = Object.values(vars);
  if (rule === 'int') return vals.every(whole);
  if (rule === 'prime') return vals.every(prime);
  if (rule === 'square') return vals.every((v) => v >= 0 && whole(Math.sqrt(v)));
  const m = /^(.+?)\s([=<>%])\s(.+)$/.exec(rule), val = (s) => evaluate(s.replace(/f\((-?[\d.]+)\)/g, (_, a) => `(${f(+a)})`), vars);
  if (!m) throw new Error(`bad rule ${rule}`);
  const a = val(m[1]), b = val(m[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return m[2] === '=' ? eq(a, b, tol) : m[2] === '<' ? a < b : m[2] === '>' ? a > b : divides(a, b);
}

const SIZE = { number: 1, pair: 2, triple: 3 };
const num = (v) => String(+v.toPrecision(6));
function checkMath(p, text) {
  if (!String(text ?? '').trim() || String(text).length > 100) return null;
  const tol = p.tol || 1e-6;
  if (SIZE[p.type]) {
    let v = readNumbers(text);
    if (!v || v.length !== SIZE[p.type]) return null;
    if (p.any) v = [...v].sort((a, b) => a - b); // order doesn't matter
    const vars = Object.fromEntries(v.map((n, i) => ['xyz'[i], n]));
    if (!p.rules.every((r) => holds(r, vars, null, tol))) return null;
    return { key: v.map(num).join(', '), name: String(text).trim() };
  }
  // An expression in x, maybe written as "y = ..." or "f(x) = ...". An equation like "... = 0" counts as its left side.
  const body = String(text).replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=/i, '').replace(/=\s*0\s*$/, '').toLowerCase();
  const f = (x) => evaluate(body, { x });
  try {
    const at = [-2, -1, 0, 1, 2, 3, 4.5].map(f);
    if (!at.every(Number.isFinite)) return null;
    const line = (a, b, c) => eq(b - a, c - b, 1e-6), d = at.slice(1, 6).map((v, i) => v - at[i]);
    if (p.type === 'line' && !(line(at[0], at[1], at[2]) && line(at[2], at[3], at[4]) && line(at[1], at[3], at[5]) && eq(at[6], at[5] + 1.5 * (at[5] - at[4]), 1e-6))) return null;
    if (p.type === 'quad') {
      const s = d[1] - d[0];
      if (Math.abs(s) < 1e-6 || !d.slice(1).every((v, i) => eq(v - d[i], s, 1e-6)) || !eq(at[6], at[2] + (4.5 * (at[3] - at[1])) / 2 + (4.5 ** 2 * s) / 2, 1e-6)) return null;
    }
    if (p.type === 'same') {
      const bare = (s) => s.replace(/[\s*]/g, '');
      if (bare(body) === bare(p.rules[0]) || ![-2, -1, 0, 1, 2, 3, 4.5].every((x, i) => eq(at[i], evaluate(p.rules[0], { x }), 1e-6))) return null;
      return { key: bare(body), name: String(text).trim() };
    }
    if (!p.rules.every((r) => holds(r, {}, f, tol))) return null;
    return { key: at.map(num).join(';'), name: String(text).trim() };
  } catch { return null; }
}

/** null when wrong or blank. Facts: { key, name, depth }. Math: { key, name } (its depth depends on the rest of the party). */
export function checkDig(p, text) { try { return p.kind === 'fact' ? checkFact(p, text) : checkMath(p, text); } catch { return null; } }

/** Is this a prompt we can use? Rows from Supabase go through here, and their example has to pass its own check. */
export function validPrompt(p) {
  try {
    if (!p || typeof p.id !== 'string' || !['physics', 'math', 'vocab'].includes(p.cat) || ![1, 2, 3].includes(p.level) || typeof p.text !== 'string' || !p.text) return false;
    if (p.kind === 'fact') return Object.entries(p.answers).every(([d, s]) => d >= 1 && d <= 5 && typeof s === 'string') && factAnswers(p).length >= 2 && factAnswers(p).every((a) => a.name && a.forms.every(Boolean));
    return p.kind === 'math' && Array.isArray(p.rules) && p.rules.every((r) => typeof r === 'string') && !!checkDig(p, p.example);
  } catch { return false; }
}
