// Every E&M question template: the six gold twins (templates.js) plus the unit files. DOM-free.
// tools/qcheck/run.mjs checks this file by default; js/content/em/bank.js turns it into bank questions.
import { TEMPLATES as GOLD_SIX, finish } from './templates.js';
import { UNIT8 } from './unit8.js';

export const TEMPLATES = [...GOLD_SIX, ...UNIT8];
/** The hand-checked version of every template. */
export const GOLD = TEMPLATES.map((t) => finish(t, t.gold, t.id));
