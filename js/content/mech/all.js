// Every AP Physics C: Mechanics question template. `node tools/qcheck/run.mjs js/content/mech/all.js` checks them. DOM-free.
import { finish } from '../em/templates.js';
import { MECH_L1 } from './unit1.js';
import { MECH_L2 } from './unit1-vectors.js';

/** Lesson titles by number (docs/courses/AP_PHYSICS_C_MECH.md). The practice page lists questions under these. */
export const MECH_LESSONS = { 1: 'Motion with calculus', 2: 'Vectors, projectiles and relative motion' };
export const TEMPLATES = [...MECH_L1, ...MECH_L2];
/** The hand-checked version of every template. */
export const GOLD = TEMPLATES.map((t) => finish(t, t.gold, t.id));
