// Every E&M question template: the six gold twins (templates.js) plus the unit files. DOM-free.
// tools/qcheck/run.mjs checks this file by default; js/content/em/bank.js turns it into bank questions.
import { TEMPLATES as GOLD_SIX, finish } from './templates.js';
import { UNIT8 } from './unit8.js';
import { UNIT9_ENERGY } from './unit9-energy.js';
import { UNIT9_POTENTIAL } from './unit9-potential.js';
import { UNIT10 } from './unit10.js';

export const TEMPLATES = [...GOLD_SIX, ...UNIT8, ...UNIT9_ENERGY, ...UNIT9_POTENTIAL, ...UNIT10];
/** The hand-checked version of every template. */
export const GOLD = TEMPLATES.map((t) => finish(t, t.gold, t.id));
