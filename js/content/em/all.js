// Every E&M question template: the six gold twins (templates.js) plus the unit files. DOM-free.
// tools/qcheck/run.mjs checks this file by default; js/content/em/bank.js turns it into bank questions.
import { TEMPLATES as GOLD_SIX, finish } from './templates.js';
import { UNIT8 } from './unit8.js';
import { UNIT9_ENERGY } from './unit9-energy.js';
import { UNIT9_POTENTIAL } from './unit9-potential.js';
import { UNIT10 } from './unit10.js';
import { UNIT8_LESSONS } from './unit8-lessons.js';
import { UNIT10_LESSONS } from './unit10-lessons.js';
import { LESSON1, LESSON7 } from './lessons-1-7.js';
import { LESSON3, LESSON4, LESSON5 } from './lessons-3-5.js';
import { LESSON2, LESSON9, LESSON10 } from './lessons-2-9-10.js';
import { LESSON6, LESSON8 } from './lessons-6-8.js';

// Lesson numbers from docs/courses/AP_PHYSICS_C_EM.md. Templates written for a lesson carry their own `lesson`.
const LESSON_OF = {
  1: ['em-gold-1', 'em-gold-4', 'em-u8-triangle', 'em-u8-square', 'em-u8-hanging', 'em-u8-attract-proof'],
  2: ['em-u8-zero-point', 'em-u8-lines-strong'],
  3: ['em-u8-arc-direction', 'em-u8-two-arcs'],
  6: ['em-gold-3', 'em-u9-sign-du', 'em-u9-uniform-k', 'em-u9-speed', 'em-u9-same-volt', 'em-u9-tetra-total', 'em-u9-release', 'em-u9-flipped', 'em-u9-vx-slope'],
  7: ['em-gold-5', 'em-u9-path-graph', 'em-u9-dipole-points', 'em-u9-equi-move'],
  8: ['em-gold-2', 'em-u10-electroscope', 'em-u10-share-rank', 'em-u10-share-times', 'em-u10-ground-order', 'em-u10-grounded-near', 'em-u10-induction-reason'],
  9: ['em-u10-plate-voltage'],
  10: ['em-gold-6'],
};
const ALL = [...GOLD_SIX, ...UNIT8, ...UNIT9_ENERGY, ...UNIT9_POTENTIAL, ...UNIT10, ...UNIT8_LESSONS, ...UNIT10_LESSONS, ...LESSON1, ...LESSON7, ...LESSON3, ...LESSON4, ...LESSON5, ...LESSON2, ...LESSON9, ...LESSON10, ...LESSON6, ...LESSON8];
for (const [n, ids] of Object.entries(LESSON_OF)) for (const id of ids) { const t = ALL.find((x) => x.id === id); if (t && !t.lesson) t.lesson = +n; }
export const TEMPLATES = ALL;
/** The hand-checked version of every template. */
export const GOLD = TEMPLATES.map((t) => finish(t, t.gold, t.id));
