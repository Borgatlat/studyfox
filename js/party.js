// Study Party rules: subjects, who plays next, scoring. No DOM and no clock here (tests/party.test.js).
import { checkDig, factAnswers } from './dig-check.js';

export const DIG_ROUNDS = 6, DIG_SECONDS = 30, MAX_PLAYERS = 6, QUIZ_ROUNDS = [5, 10, 15];
export const DIG_CATS = { mix: 'Mix it up', physics: 'Physics', math: 'SAT math', vocab: 'AP and vocabulary' };
export const PHYSICS = 'physics-all'; // every AP physics class together
export const isPhysics = (id) => id.startsWith('ap-physics');

const shuffle = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Six prompts, easy to hard, skipping recently played ones while enough are left. A mix gets two of each kind. */
export function dealDig(prompts, cat, seen = [], rand = Math.random) {
  const take = (pool, n) => {
    const fresh = shuffle(pool.filter((p) => !seen.includes(p.id)), rand), old = shuffle(pool.filter((p) => seen.includes(p.id)), rand);
    return [...fresh, ...old].slice(0, n);
  };
  const out = cat === 'mix' ? ['physics', 'math', 'vocab'].flatMap((c) => take(prompts.filter((p) => p.cat === c), DIG_ROUNDS / 3)) : take(prompts.filter((p) => p.cat === cat), DIG_ROUNDS);
  return shuffle(out, rand).sort((a, b) => a.level - b.level);
}

const WORTH = { 1: 4, 2: 6, 3: 8 }; // meters for each step of depth, by how hard the prompt is
export const meters = (level, depth) => WORTH[level] * depth;

/**
 * One Deep Dig round. answers: [text per player]. Returns a row per player: { ok, depth (0 to 5), m (meters), name, only }.
 * Facts use their rating. A math answer nobody else gave is worth 5, a shared one 2, and 3 when you play alone.
 */
export function scoreDig(p, answers) {
  const got = answers.map((t) => checkDig(p, t));
  return got.map((g) => {
    if (!g) return { ok: false, depth: 0, m: 0, name: '', only: false };
    const only = got.filter((x) => x?.key === g.key).length === 1;
    const depth = p.kind === 'fact' ? g.depth : answers.length === 1 ? 3 : only ? 5 : 2;
    return { ok: true, depth, m: meters(p.level, depth), name: g.name, only: answers.length > 1 && only };
  });
}

/** Good deeper answers to show after a round: up to n facts rated deeper than the best one given. Math shows its example. */
export function deeper(p, best, n = 3, rand = Math.random) {
  if (p.kind === 'math') return [p.example];
  const more = factAnswers(p).filter((a) => a.depth > best);
  return shuffle(more, rand).sort((a, b) => b.depth - a.depth).slice(0, n).map((a) => a.name);
}

/** Quiz points: a right answer is worth its level (1 easy, 2 medium, 3 hard). */
export const quizPoints = (q, ok) => (ok ? q.difficulty || 1 : 0);

/** Whose turn it is in a round. The first player moves along each round, so nobody always goes first. */
export const turnOrder = (n, round) => Array.from({ length: n }, (_, i) => (i + round) % n);

/** Names people can tell apart: trimmed, at most 14 letters, "Player 2" when blank, "Ana 2" when repeated. */
export function cleanNames(names) {
  const out = [];
  for (const [i, raw] of names.slice(0, MAX_PLAYERS).entries()) {
    const base = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 14) || `Player ${i + 1}`;
    let n = base, k = 2;
    while (out.some((x) => x.toLowerCase() === n.toLowerCase())) n = `${base} ${k++}`;
    out.push(n);
  }
  return out;
}

/** Final places, best first. Ties share a place (1, 1, 3). */
export function standings(names, totals) {
  const rows = names.map((name, i) => ({ i, name, total: totals[i] })).sort((a, b) => b.total - a.total || a.i - b.i);
  return rows.map((r) => ({ ...r, place: 1 + rows.filter((x) => x.total > r.total).length }));
}

// "My answer should count": kept with the student's progress for review. Newest 100, one copy of each.
const reviewKey = (r) => `${r.pid}|${String(r.answer).toLowerCase()}`;
export function mergeDigReview(a, b) {
  const m = new Map();
  for (const r of [...(a || []), ...(b || [])]) if (r?.pid && r.answer && !(m.get(reviewKey(r))?.ts >= r.ts)) m.set(reviewKey(r), r);
  return [...m.values()].sort((x, y) => y.ts - x.ts).slice(0, 100);
}
