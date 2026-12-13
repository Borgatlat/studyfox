// Every AP Physics C: Mechanics question template. `node tools/qcheck/run.mjs js/content/mech/all.js` checks them. DOM-free.
import { finish, shuffleChoices, rng } from '../em/templates.js';
import { MECH_L1 } from './unit1.js';
import { MECH_L2 } from './unit1-vectors.js';
import { MECH_L1_AP, MECH_L2_AP } from './unit1-ap.js';

/** Lesson titles by number (docs/courses/AP_PHYSICS_C_MECH.md). The practice page lists questions under these. */
export const MECH_LESSONS = { 1: 'Motion with calculus', 2: 'Vectors, projectiles and relative motion' };
export const TEMPLATES = [...MECH_L1, ...MECH_L1_AP, ...MECH_L2, ...MECH_L2_AP];
/** The hand-checked version of every template, with word choices shuffled so the answer isn't always the first one. */
export const GOLD = TEMPLATES.map((t, i) => shuffleChoices(finish(t, t.gold, t.id), rng(i * 7 + 2)));
