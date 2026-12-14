// Quizzes for AP Physics C: Mechanics: ready-made ones, "Make your own quiz", and fresh questions on weak skills.
// Questions come from the built-in templates (js/content/mech/all.js), so a quiz never runs out and needs no AI. DOM-free.
import { MECH_LOCAL, MECH_COURSE, MECH_LESSONS, remixOf } from './em/bank.js';
import { UNIT_COURSES, unitOf } from './physics-units.js';
import { GRAPH_QUESTIONS } from './mech/graphs.js';

export const QUIZ_SIZES = [5, 10, 15, 20];
const SHORT = 5; // questions in a lesson quiz
const GRAPHS = 15; // questions in the quiz "Graphs only"
const GRAPH_LESSON = 21;
const BANKS = { [MECH_COURSE]: MECH_LOCAL };
export const hasQuizzes = (cid) => !!BANKS[cid];
const bank = (cid) => BANKS[cid] || [];
const topicNo = (q) => q.extra.topic;
const num = (t) => t.split('.').reduce((a, b) => a * 100 + +b, 0);

/** Official topics that have questions, in exam order: [{ id: '1.1', name, unit, n }]. */
export function quizTopics(cid) {
  const units = UNIT_COURSES[cid]?.units || [];
  return [...new Set(bank(cid).map(topicNo))].filter(Boolean).sort((a, b) => num(a) - num(b)).map((id) => {
    const [u, k] = id.split('.').map(Number);
    return { id, unit: u, name: units.find((x) => x.n === u)?.topics[k - 1]?.[0] || id, n: bank(cid).filter((q) => topicNo(q) === id).length };
  });
}

/** Ready-made quizzes: one per unit (the exam-style questions written for it), one with only graph questions, and a short one per lesson. */
export function readyQuizzes(cid) {
  const qs = bank(cid), units = [...new Set(qs.map((q) => unitOf(cid, q)?.n).filter(Boolean))];
  return [
    ...units.map((u) => ({ id: `unit-${u}`, kind: 'unit', title: `Unit ${u} quiz`, n: unitSet(cid, u).length })),
    { id: 'graphs', kind: 'graphs', title: 'Graphs only: height, slope and area', n: GRAPHS },
    ...[...new Set(qs.map((q) => q.extra.lesson))].map((l) => ({ id: `lesson-${l}`, kind: 'lesson', title: MECH_LESSONS[l], n: Math.min(SHORT, qs.filter((q) => q.extra.lesson === l).length) })),
  ];
}
// The unit quiz mixes every topic of the unit: the newer exam-style set first, then one older question per topic it is missing.
function unitSet(cid, u) {
  const all = bank(cid).filter((q) => unitOf(cid, q)?.n === u);
  const main = all.filter((q) => EXAM_STYLE.has(q.extra.template));
  const gaps = [...new Set(all.map(topicNo))].filter((t) => !main.some((q) => topicNo(q) === t));
  return main.length ? [...main, ...gaps.map((t) => all.find((q) => topicNo(q) === t))] : all.slice(0, 10);
}
// "Graphs only": every question of the graphs lesson, then graph questions from the units, mixed.
function graphSet(cid, r) {
  const own = bank(cid).filter((q) => q.extra.lesson === GRAPH_LESSON), more = mix(bank(cid).filter((q) => GRAPH_QUESTIONS.includes(q.extra.template)), r);
  return mix([...own, ...more.slice(0, GRAPHS - own.length)], r);
}
const EXAM_STYLE = new Set(['mech-l1-two-times', 'mech-l1-flatspot', 'mech-l1-gap', 'mech-l1-chute', 'mech-l2-minus', 'mech-l2-video', 'mech-l2-drones', 'mech-l2-jets', 'mech-l2-ride',
  'mech-l3-third', 'mech-l4-tug', 'mech-l4-sign', 'mech-l4-diagram', 'mech-l4-lift', 'mech-l5-tray', 'mech-l5-buckets', 'mech-l5-springs', 'mech-l6-shuttle', 'mech-l6-graph', 'mech-l7-swing', 'mech-l7-high', 'mech-l7-wheel',
  'mech-l8-total', 'mech-l8-signs', 'mech-l8-graph', 'mech-l8-integral', 'mech-l9-pads', 'mech-l9-strap', 'mech-l9-valley', 'mech-l9-points', 'mech-l10-throw', 'mech-l10-power', 'mech-l10-loop', 'mech-l10-cruise',
  'mech-l11-triangle', 'mech-l11-bounce', 'mech-l11-compare', 'mech-l11-slant', 'mech-l12-right', 'mech-l12-angle', 'mech-l12-replace', 'mech-l12-graphs', 'mech-l12-carts',
  'mech-l13-rest', 'mech-l13-average', 'mech-l13-grow', 'mech-l13-belt', 'mech-l13-wheels', 'mech-l16-pull',
  'mech-l17-graph', 'mech-l17-stop', 'mech-l17-motor', 'mech-l18-line', 'mech-l18-star', 'mech-l19-ramp', 'mech-l20-energy', 'mech-l20-table']);

export const rand = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const mix = (list, r) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const face = (q) => JSON.stringify([q.stem, q.extra.figure, [...q.choices].sort()]);

/** n different questions from these bank questions, taking turns. `fresh`: skip the bank version and make a new one. */
export function fill(from, n, seed, fresh = () => false) {
  const out = [], seen = new Set(), used = new Map();
  if (!from.length) return out;
  const add = (q) => { const f = face(q); if (seen.has(f)) return false; seen.add(f); out.push({ ...q }); return true; };
  for (let turn = 0, dry = 0; out.length < n && dry < from.length; turn++) {
    const q = from[turn % from.length];
    let ok = false;
    if (!used.has(q.id)) { used.set(q.id, 0); if (!fresh(q)) ok = add(q); }
    for (let k = 0; !ok && k < 60; k++) { const i = used.get(q.id) + 1; used.set(q.id, i); ok = add(remixOf(q, seed + i * 7)); }
    dry = ok ? 0 : dry + 1; // a template with no versions left is passed over; stop only when all are used up
  }
  return out;
}

/** A ready-made quiz by id ('unit-1', 'lesson-2'), or null. `again`: new versions of the same questions. */
export function readyQuiz(cid, id, { again = false, seed = Date.now() % 1e6 } = {}) {
  const z = readyQuizzes(cid).find((x) => x.id === id);
  if (!z) return null;
  const k = +id.split('-')[1];
  const from = z.kind === 'unit' ? unitSet(cid, k) : z.kind === 'graphs' ? graphSet(cid, rand(again ? seed : 11)) : mix(bank(cid).filter((q) => q.extra.lesson === k), rand(again ? seed : 11 + k)).slice(0, SHORT);
  return { title: z.title, qs: fill(from, z.n, seed, () => again) };
}

/** How much each skill needs work: its last bank answer was wrong, or its traps caught the student before. */
export function weakness(q, done, open) {
  const miss = done[q.id] && !done[q.id].c ? 2 : 0;
  return miss + q.extra.choices.reduce((s, c) => s + Math.min(3, open.find((m) => m.id === c.mistake)?.n || 0), 0);
}

/**
 * "Make your own quiz": n questions on the chosen topics.
 * mode 'new': questions the student hasn't answered, then new versions. mode 'weak': skills they have missed, the weakest first.
 * done = store.data().ap, open = openMistakes(data). Returns { qs, weak } (weak: how many skills needed work).
 */
export function makeQuiz(cid, { topics, n = 10, mode = 'new', done = {}, open = [], seed = Date.now() % 1e6 }) {
  const pool = bank(cid).filter((q) => topics.includes(topicNo(q))), r = rand(seed), isDone = (q) => !!done[q.id];
  if (mode === 'weak') {
    const from = mix(pool, r).map((q) => [q, weakness(q, done, open)]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).map(([q]) => q);
    if (!from.length) return { qs: [], weak: 0 };
    // At most 4 questions on one skill; the rest of the quiz comes from the other skills in the chosen topics.
    const qs = fill(from, Math.min(n, from.length * 4), seed, isDone), rest = mix(pool.filter((q) => !from.includes(q)), r);
    return { qs: [...qs, ...fill(rest, n - qs.length, seed, isDone)], weak: from.length };
  }
  // Take turns between topics, so every topic picked gets its share.
  const by = mix(topics, r).map((t) => mix(pool.filter((q) => topicNo(q) === t), r).sort((a, b) => isDone(a) - isDone(b))).filter((l) => l.length);
  const each = Math.ceil(n / (by.length || 1)), sets = by.map((l, i) => fill(l, each, seed + i * 1000, isDone)), qs = [];
  for (let i = 0; qs.length < n && i < each; i++) for (const s of sets) if (s[i] && qs.length < n) qs.push(s[i]);
  return { qs, weak: 0 };
}

/** "Mixed practice": n questions from every topic up to and including a unit (all units when it is not given),
 *  without the topics in skip. */
export function mixedQuiz(cid, unit, n = 10, { skip = [], ...opts } = {}) {
  return makeQuiz(cid, { ...opts, n, topics: quizTopics(cid).filter((t) => (!unit || t.unit <= unit) && !skip.includes(t.id)).map((t) => t.id) }).qs;
}

/** New questions on the given skills (template ids), for "Practice what you missed". Unknown ids are ignored. */
export function fixQuiz(cid, templates, n = 5, seed = Date.now() % 1e6) {
  const from = [...new Set(templates)].map((t) => bank(cid).find((q) => q.extra.template === t)).filter(Boolean);
  return fill(from, n, seed, () => true);
}
