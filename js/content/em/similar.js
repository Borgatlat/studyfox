// A fresh question on the same skill for the lessons ("Try a similar question"). Loaded only when a student asks for
// one, because it brings in the whole E&M question bank. DOM-free.
import { remix } from './templates.js';
import { TEMPLATES as EM } from './all.js';
import { TEMPLATES as MECH } from '../mech/all.js';

/** A template question as a lesson mcq block (js/content/blocks.js). */
export function toBlock(q) {
  return {
    type: 'mcq', template: q.template, q: q.stem, figure: q.figure || undefined, answer: q.answer, hint: q.hint || '',
    choices: q.choices.map((c) => ({ text: c.text, why: c.why, short: c.short, more: c.more, mistake: c.mistake || undefined, figure: c.figure || undefined, cells: c.cells || undefined })), heads: q.heads || undefined, topic: q.topic || undefined, skill: q.concept || undefined,
    idea: q.idea, simple: q.simple, steps: q.steps.map((s) => ({ title: s.title, text: s.text, figure: s.figure || undefined })),
    mistakes: q.mistakes, more: q.more, concepts: q.concepts,
  };
}

const face = (b) => JSON.stringify([b.q, b.figure, b.choices?.map((c) => c.text).sort()]);

/**
 * A new version of a template that differs from every block in `seen`, or null when the template is unknown.
 * A few templates only have two versions. Once those are used up, the question comes from another template of the same lesson.
 */
export function similarBlock(id, seen = [], seed = Math.floor(Math.random() * 1e6)) {
  const TEMPLATES = String(id).startsWith('mech-') ? MECH : EM;
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) return null;
  const old = new Set(seen.map(face));
  const rest = TEMPLATES.filter((x) => x !== t && x.lesson === t.lesson), from = rest.length ? seed % rest.length : 0;
  let b = null;
  for (const x of [t, ...rest.slice(from), ...rest.slice(0, from)])
    for (let k = 0; k < 40; k++) { b = toBlock(remix(x, seed + k)); if (!old.has(face(b))) return b; }
  return b; // everything has been seen: start over
}
