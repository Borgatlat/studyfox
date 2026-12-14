// Turns question templates (E&M: templates.js; Mechanics: ../mech/all.js) into practice-bank questions, so the website, the app and the checker
// share one source. DOM-free. A bank question keeps the usual fields (stem, choices, answer, choiceExpl, hint, steps)
// so old views still work, and puts the richer parts in `extra` (the same shape as the ap_questions.extra column).
import { remix } from './templates.js';
import { GOLD, TEMPLATES } from './all.js';
import { GOLD as MECH_GOLD, TEMPLATES as MECH_TEMPLATES, MECH_LESSONS } from '../mech/all.js';

export const EM_COURSE = 'ap-physics-c-em';
export const MECH_COURSE = 'ap-physics-c-mech';
export { MECH_LESSONS };
export const EM_LESSONS = {
  1: "Charge and Coulomb's law", 2: 'Fields of point charges', 3: 'Fields of rods, rings and arcs', 4: "Flux and Gauss's law", 5: "Gauss's law for spheres, cylinders and sheets",
  6: 'Potential and potential energy', 7: 'Potential of charge distributions', 8: 'Conductors and charging', 9: 'Capacitors', 10: 'Dielectrics and combining capacitors',
};
export const EM_UNITS = { 8: "Electric charges, fields, and Gauss's law", 9: 'Electric potential', 10: 'Conductors, capacitors, and dielectrics' };

const isMech = (g) => String(g.template).startsWith('mech-');
const ALL = [...TEMPLATES, ...MECH_TEMPLATES];

/** Bank shape for one template question (gold or remix). */
export function toBank(g, seed = null) {
  const mech = isMech(g);
  return {
    // The practice page groups by concept, so the concept is the lesson; the template's own skill goes in extra.skill.
    id: g.id, unit: (!mech && EM_UNITS[g.unit]) || `Unit ${g.unit}`, concept: (mech ? MECH_LESSONS : EM_LESSONS)[g.lesson] || g.concept, difficulty: g.difficulty,
    stem: g.stem, choices: g.choices.map((c) => c.text), answer: g.answer, choiceExpl: g.choices.map((c) => c.why),
    hint: g.hint || '', expl: '', steps: g.steps.map((s) => s.text),
    extra: {
      template: g.template, lesson: g.lesson ?? null, skill: g.concept, seed, ordered: !!g.ordered, figure: g.figure || null,
      steps: g.steps.map((s) => ({ title: s.title || '', figure: s.figure || null, ...(s.why ? { why: s.why } : {}) })), ...(g.check ? { check: g.check } : {}), ...(g.see ? { see: g.see } : {}),
      choices: g.choices.map((c) => ({ short: c.short || '', more: c.more || '', mistake: c.mistake || null, ...(c.figure ? { figure: c.figure } : {}), ...(c.cells ? { cells: c.cells } : {}) })),
      ...(g.heads ? { heads: g.heads } : {}), ...(g.topic ? { topic: g.topic } : {}),
      mistakes: g.mistakes || [], more: g.more || '', idea: g.idea || '', simple: g.simple || '', concepts: g.concepts || [],
    },
  };
}

/** The built-in E&M questions (the gold version of every template). Server questions with the same id win. */
export const EM_LOCAL = GOLD.map((g) => toBank(g));
export const MECH_LOCAL = MECH_GOLD.map((g) => toBank(g));
/** Courses with built-in questions. */
export const LOCAL_BANK = { [EM_COURSE]: EM_LOCAL, [MECH_COURSE]: MECH_LOCAL };

/** A remix of the question's template: same skill and traps, new numbers. The same seed gives the same question. */
export function remixOf(q, seed) {
  const t = ALL.find((x) => x.id === q?.extra?.template);
  return t ? toBank(remix(t, seed), seed) : null;
}

// Some traps only show up with some numbers, so look at a few versions.
const hasTrap = (q, id) => q.choices.some((c) => c.mistake === id);
const trapSeed = (t, id, from, tries = 8) => { for (let s = from; s < from + tries; s++) if (hasTrap(remix(t, s), id)) return s; return null; };
// The mistakes each template tests, from its gold question and 8 remixes. Worked out once and kept, because it means building every question.
const TESTS = new Map();
const testsOf = (t) => {
  if (!TESTS.has(t.id)) TESTS.set(t.id, new Set([(isMech({ template: t.id }) ? MECH_GOLD : GOLD).find((g) => g.template === t.id), ...Array.from({ length: 8 }, (_, i) => remix(t, i + 1))].flatMap((q) => q.choices.map((c) => c.mistake)).filter(Boolean)));
  return TESTS.get(t.id);
};
/** Templates whose wrong choices test a given mistake, for "Practice this". */
export const templatesFor = (mistakeId) => (String(mistakeId).startsWith('m-') ? MECH_TEMPLATES : TEMPLATES).filter((t) => testsOf(t).has(mistakeId));

/** n fresh questions that test one mistake: remixes of every template with that trap, in turn. */
export function practiceFor(mistakeId, n = 5, seed = Date.now() % 100000) {
  const ts = templatesFor(mistakeId);
  return ts.length ? Array.from({ length: n }, (_, i) => { const t = ts[i % ts.length], s = trapSeed(t, mistakeId, seed + i * 10) ?? seed + i * 10; return toBank(remix(t, s), s); }) : [];
}

/** Add the built-in questions to a course's pool. A server copy of one (same id, or same extra.template once
 * supabase/em_units_8_10_questions.sql has run) replaces it but keeps the built-in id, so progress carries over. */
export function withLocal(cid, qs) {
  const local = LOCAL_BANK[cid];
  if (!local) return qs;
  const ids = new Map(local.map((q) => [q.extra.template, q.id]));
  qs = qs.map((q) => (q.extra?.seed == null && ids.has(q.extra?.template) ? { ...q, id: ids.get(q.extra.template) } : q));
  const have = new Set(qs.map((q) => String(q.id)));
  return [...local.filter((q) => !have.has(String(q.id))).map((q) => ({ ...q })), ...qs];
}
