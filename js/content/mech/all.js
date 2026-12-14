// Every AP Physics C: Mechanics question template. `node tools/qcheck/run.mjs js/content/mech/all.js` checks them. DOM-free.
import { finish, shuffleChoices, rng } from '../em/templates.js';
import { MECH_L1 } from './unit1.js';
import { MECH_L2 } from './unit1-vectors.js';
import { MECH_L1_AP, MECH_L2_AP } from './unit1-ap.js';
import { MECH_L3, MECH_L4, withIdeas } from './unit2.js';
import { withReasons } from './reasons.js';
import { MECH_L5, MECH_L6, MECH_L7 } from './unit2-more.js';
import { MECH_L8, MECH_L9 } from './unit3.js';
import { MECH_L10 } from './unit3-more.js';
import { MECH_L11 } from './unit4.js';
import { MECH_L12 } from './unit4-more.js';
import { MECH_L13 } from './unit5.js';
import { MECH_L14, MECH_L15 } from './unit5-more.js';
import { MECH_L16 } from './unit5-twostep.js';
import { MECH_L17 } from './unit6.js';
import { MECH_L18 } from './unit6-momentum.js';
import { MECH_L19 } from './unit6-rolling.js';
import { MECH_L20 } from './unit6-orbits.js';
import { MECH_L21 } from './graph-skills.js';

/** Lesson titles by number (docs/courses/AP_PHYSICS_C_MECH.md). The practice page lists questions under these. */
export const MECH_LESSONS = { 1: 'Motion with calculus', 2: 'Vectors, projectiles and relative motion', 3: 'Center of mass', 4: 'Newton’s laws and force diagrams', 5: 'Friction, springs and pulleys', 6: 'Drag and terminal speed', 7: 'Circular motion and gravity',
  8: 'Work and kinetic energy', 9: 'Potential energy and its graphs', 10: 'Conservation of energy and power',
  11: 'Momentum and impulse', 12: 'Collisions',
  13: 'Rotational motion', 14: 'Torque and rotational inertia', 15: 'Balance', 16: 'The two-step: Newton’s second law for rotation',
  17: 'Energy and work of turning', 18: 'Angular momentum', 19: 'Rolling', 20: 'Orbits',
  21: 'Height, slope or area?' };
export const TEMPLATES = [...MECH_L1, ...MECH_L1_AP, ...MECH_L2, ...MECH_L2_AP, ...MECH_L3, ...MECH_L4, ...MECH_L5, ...MECH_L6, ...MECH_L7, ...MECH_L8, ...MECH_L9, ...MECH_L10, ...MECH_L11, ...MECH_L12, ...MECH_L13, ...MECH_L14, ...MECH_L15, ...MECH_L16, ...MECH_L17, ...MECH_L18, ...MECH_L19, ...MECH_L20, ...MECH_L21].map(withReasons).map(withIdeas);
/** The hand-checked version of every template, with word choices shuffled so the answer isn't always the first one. */
export const GOLD = TEMPLATES.map((t, i) => shuffleChoices(finish(t, t.gold, t.id), rng(i * 7 + 2)));
