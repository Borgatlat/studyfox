// Deliberately broken questions: each copies a real template and breaks one thing, so we can prove the checker
// catches it. `node tools/qcheck/run.mjs tools/qcheck/fixtures/broken.mjs` must fail every one;
// tests/qcheck.test.js checks that each fails for the expected reason (`expect`).
import { TEMPLATES as T } from '../../../js/content/em/templates.js';

const by = (id) => T.find((t) => t.id === id);
const broken = (id, base, expect, change) => ({ ...base, id, expect, make: (p) => change(base.make(p), p) });

export const TEMPLATES = [
  // 1. The answer key points at a wrong choice.
  broken('broken-wrong-key', by('em-gold-6'), /solve\(\) gives/, (q) => ({ ...q, answer: (q.answer + 1) % q.choices.length })),
  // 2. A wrong choice claims a trap (adding the forces as numbers) but its number isn't what that trap gives.
  broken('broken-trap-mismatch', by('em-gold-4'), /mistake scalar-add gives/, (q) => ({ ...q, choices: q.choices.map((c) => (c.mistake === 'scalar-add' ? { ...c, val: c.val * 1.5, text: `${(c.val * 1.5).toFixed(2)} N` } : c)) })),
  // 3. A step leans on another step instead of standing alone.
  broken('broken-leans', by('em-gold-5'), /leans on another part/, (q) => ({ ...q, steps: q.steps.map((s, i) => (i === 2 ? { ...s, text: 'As before, add the two shares.' } : s)) })),
  // 4. The stem says "as shown" but there is no figure.
  broken('broken-no-figure', by('em-gold-1'), /points to a figure but there is none/, (q) => ({ ...q, stem: q.stem.replace(/\.\s*$/, '') + ', as shown.', figure: null })),
  // 5. The figure labels the spheres A and B while the stem calls them M and I.
  broken('broken-figure-labels', by('em-gold-2'), /figure label "[AB]" is not in the question text/, (q) => ({ ...q, figure: { ...q.figure, params: { ...q.figure.params, spheres: [{ label: 'A', fill: 'solid' }, { label: 'B', fill: 'hatched' }] } } })),
  // 6. Explanations that fail the clarity rules: math in the big idea, no kid version, an unexplained hard word.
  broken('broken-unclear', by('em-gold-3'), /big idea missing, has math|kid version missing/, (q) => ({ ...q, idea: 'Use $W = \\Delta U$.', simple: '' })),
  // 7. A reason points at a choice by place, which is wrong as soon as the choices are shuffled.
  broken('broken-position', by('em-gold-2'), /points at a choice by position/, (q) => ({ ...q, choices: q.choices.map((c, i) => (i === q.answer ? { ...c, why: c.why + ' Only the first choice gets both spheres right.' } : c)) })),
  // 8. A stray $ turns the rest of the sentence into math.
  broken('broken-lone-dollar', by('em-gold-5'), /unpaired \$/, (q) => ({ ...q, steps: q.steps.map((s, i) => (i === 0 ? { ...s, text: s.text + ' It grows by 2$.' } : s)) })),
  // 9. A LaTeX command typed with one backslash.
  broken('broken-backslash', by('em-gold-5'), /single backslash/, (q) => ({ ...q, steps: q.steps.map((s, i) => (i === 0 ? { ...s, text: s.text + ' So $\frac{4}{2} = 2$.' } : s)) })),
];
