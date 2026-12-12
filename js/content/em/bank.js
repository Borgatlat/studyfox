// Turns E&M question templates (templates.js) into practice-bank questions, so the website, the app and the checker
// share one source. DOM-free. A bank question keeps the usual fields (stem, choices, answer, choiceExpl, hint, steps)
// so old views still work, and puts the richer parts in `extra` (the same shape as the ap_questions.extra column).
import { remix } from './templates.js';
import { GOLD, TEMPLATES } from './all.js';

export const EM_COURSE = 'ap-physics-c-em';
export const EM_LESSONS = {
  1: "Charge and Coulomb's law", 2: 'Fields of point charges', 3: 'Fields of rods, rings and arcs', 4: "Flux and Gauss's law", 5: "Gauss's law for spheres, cylinders and sheets",
  6: 'Potential and potential energy', 7: 'Potential of charge distributions', 8: 'Conductors and charging', 9: 'Capacitors', 10: 'Dielectrics and combining capacitors',
};
export const EM_UNITS = { 8: "Electric charges, fields, and Gauss's law", 9: 'Electric potential', 10: 'Conductors, capacitors, and dielectrics' };

/** Bank shape for one template question (gold or remix). */
export function toBank(g, seed = null) {
  return {
    // The practice page groups by concept, so the concept is the lesson; the template's own skill goes in extra.skill.
    id: g.id, unit: EM_UNITS[g.unit] || `Unit ${g.unit}`, concept: EM_LESSONS[g.lesson] || g.concept, difficulty: g.difficulty,
    stem: g.stem, choices: g.choices.map((c) => c.text), answer: g.answer, choiceExpl: g.choices.map((c) => c.why),
    hint: g.hint || '', expl: '', steps: g.steps.map((s) => s.text),
    extra: {
      template: g.template, lesson: g.lesson ?? null, skill: g.concept, seed, ordered: !!g.ordered, figure: g.figure || null,
      steps: g.steps.map((s) => ({ title: s.title || '', figure: s.figure || null })),
      choices: g.choices.map((c) => ({ short: c.short || '', more: c.more || '', mistake: c.mistake || null })),
      mistakes: g.mistakes || [], more: g.more || '', idea: g.idea || '', simple: g.simple || '', concepts: g.concepts || [],
    },
  };
}

/** The built-in E&M questions (the gold version of every template). Server questions with the same id win. */
export const EM_LOCAL = GOLD.map((g) => toBank(g));

/** A remix of the question's template: same skill and traps, new numbers. The same seed gives the same question. */
export function remixOf(q, seed) {
  const t = TEMPLATES.find((x) => x.id === q?.extra?.template);
  return t ? toBank(remix(t, seed), seed) : null;
}

/** Templates whose wrong choices test a given mistake, for "Practice this". */
export const templatesFor = (mistakeId) => TEMPLATES.filter((t) => GOLD.find((g) => g.template === t.id).choices.some((c) => c.mistake === mistakeId)
  || remix(t, 1).choices.some((c) => c.mistake === mistakeId));

/** n fresh questions that test one mistake: remixes of every template with that trap, in turn. */
export function practiceFor(mistakeId, n = 5, seed = Date.now() % 100000) {
  const ts = templatesFor(mistakeId);
  return ts.length ? Array.from({ length: n }, (_, i) => toBank(remix(ts[i % ts.length], seed + i), seed + i)) : [];
}

/** Add the built-in questions to a course's pool. A server copy of one (same id, or same extra.template once
 * supabase/em_units_8_10_questions.sql has run) replaces it but keeps the built-in id, so progress carries over. */
export function withLocal(cid, qs) {
  if (cid !== EM_COURSE) return qs;
  const ids = new Map(EM_LOCAL.map((q) => [q.extra.template, q.id]));
  qs = qs.map((q) => (q.extra?.seed == null && ids.has(q.extra?.template) ? { ...q, id: ids.get(q.extra.template) } : q));
  const have = new Set(qs.map((q) => String(q.id)));
  return [...EM_LOCAL.filter((q) => !have.has(String(q.id))).map((q) => ({ ...q })), ...qs];
}
