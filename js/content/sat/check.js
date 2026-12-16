// The final check of an SAT Math lesson: 5 new questions from that skill's generator (js/gen), each on its own screen.
// Two medium and three hard ones, no two of the same kind when the generator says its kinds. The same seed gives the
// same check, so a student can pick it up later. DOM-free.
import { makeQuestion, GENS } from '../../gen/index.js';
import { rng } from '../../util.js';

const LEVELS = [2, 2, 3, 3, 3];

/** A generated question as a lesson block: multiple choice, or a typed answer like the SAT's. */
export function toBlock(q, skill) {
  if (q.type === 'spr') {
    return { type: 'input', skill, q: q.stem, answers: q.accept.map(String), numeric: true, placeholder: 'answer', why: q.expl, qid: q.id };
  }
  return {
    type: 'mcq', skill, q: q.stem, answer: q.answer, qid: q.id,
    choices: q.choices.map((text, k) => ({ text, why: k === q.answer ? `Right. ${q.expl}` : `${q.choiceExpl?.[k] || 'Not this one.'} ${q.expl}` })),
  };
}

export function satCheck(key, seed) {
  const g = GENS[key];
  if (!g?.sat) return [];
  const r = rng(seed), out = [], kinds = new Set();
  for (const d of LEVELS) {
    for (let k = 0; k < 40; k++) {
      const s = Math.floor(r.next() * 2 ** 30) + 1, kind = g.shapes ? g.gen(rng(s), d, 'SAT').shape : s;
      if (kinds.has(kind) && k < 39) continue;
      kinds.add(kind);
      out.push(toBlock(makeQuestion(key, 'SAT', d, s), g.sat.skill));
      break;
    }
  }
  return out.flatMap((b, i) => [{ type: 'break', title: `Final check: question ${i + 1} of ${out.length}` }, { ...b, check5: true }]);
}
