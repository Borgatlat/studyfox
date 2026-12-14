// Copy check for the Mechanics free-response questions: compares each one with the private question and scoring guide it is
// modeled on (../mech-reference/reference.json, outside the repo). Limits: under 15% shared 3-word phrases and under 35%
// shared words, for the question text and for the guide. Only percentages are printed.   node tools/mech-frq-check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { MECH_FRQS } from '../js/content/mech/frq.js';
import { overlap, pct } from './qcheck/checks.mjs';

const file = new URL('../../mech-reference/reference.json', import.meta.url);
if (!existsSync(file)) { console.log('Private reference file not found: copy check skipped.'); process.exit(0); }
const refs = JSON.parse(readFileSync(file, 'utf8')).questions, plain = (s) => String(s).replace(/<[^>]+>/g, ' ');
const ask = (f) => plain([f.stem, ...f.parts.flatMap((p) => [p.lead || '', p.q])].join(' ')), guide = (f) => plain(f.parts.flatMap((p) => p.pts.map((x) => x.t)).join(' . '));
// Without a listed model, each private question is compared on its own and the closest one counts. (All of them glued together would flag plain physics words.)
const closest = (a) => refs.map((r) => overlap(a, `${r.stem} ${r.guide}`)).reduce((m, o) => ({ phrase: Math.max(m.phrase, o.phrase), words: Math.max(m.words, o.words) }));
let bad = 0;
for (const f of MECH_FRQS) {
  const ref = refs.find((r) => r.id === f.id);
  const rows = [['question', ask(f), ref?.stem], ['guide', guide(f), ref?.guide]].map(([k, a, b]) => { const o = b ? overlap(a, b) : closest(a), ok = o.phrase < 0.15 && o.words < 0.35; if (!ok) bad++; return `${k} ${pct(o)}${ok ? '' : ' TOO CLOSE'}`; });
  console.log(`${f.id}: ${rows.join(' | ')}${ref ? '' : ' (no reference listed)'}`);
}
process.exitCode = bad ? 1 : 0;
