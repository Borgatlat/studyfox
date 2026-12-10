// Checks the gold twins and their remixes, and writes docs/courses/EM_GOLD_TWINS.md.
//   node tools/em-gold/check.mjs [path to private reference.json] [--remixes N]
// For the gold version and N remixes of every template (default 40):
//   - the choice marked right equals solve(), recomputed independently, and no other choice does
//   - 4 or 5 choices, no repeats, no "NaN" / "undefined" anywhere
//   - every choice has a reason and its own "explain more"; every wrong choice names a mistake from mistakes.mjs
//   - at least 3 steps; every step has a figure except at most one (the final arithmetic)
//   - no step leans on another ("see above", "as before", "previous step")
//   - at least 2 common mistakes, a figure, a hint and Explain more
// Gold only: shared phrasing with its private reference under 15% (3-word runs) and shared words under 35%.
// Physics terms like "electric potential" can't be avoided, so single shared words alone are not copying.
// Prompt 11 grows this into tools/qcheck/.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GOLD, TEMPLATES, remix } from '../../js/content/em/templates.js';
import { MISTAKES } from '../../js/content/em/mistakes.js';
import { CONCEPTS } from '../../js/content/em/concepts.js';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const N_REMIX = +arg('--remixes', 40);
const refArg = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const refPath = refArg || new URL('../../../em-reference/reference.json', import.meta.url);
const refs = existsSync(refPath) ? JSON.parse(readFileSync(refPath, 'utf8')).questions : null;

const BANNED = /see (above|the previous|step)|as before|previous step|same as above|\bTODO\b|\.\.\./i;
const toks = (s) => String(s).toLowerCase().replace(/\$[^$]*\$/g, ' ').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(Boolean);
const runs = (t) => new Set(t.slice(0, Math.max(0, t.length - 2)).map((_, i) => t.slice(i, i + 3).join(' ')));
const share = (A, B, jac) => { let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.max(1, jac ? A.size + B.size - n : A.size); };
const overlap = (a, b) => ({ phrase: share(runs(toks(a)), runs(toks(b))), words: share(new Set(toks(a).filter((w) => w.length > 3)), new Set(toks(b).filter((w) => w.length > 3)), true) });
const pct = (o) => `phrases ${(o.phrase * 100).toFixed(0)}%, words ${(o.words * 100).toFixed(0)}%`;
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)) : a === b);

function problems(q, t) {
  const out = [];
  const truth = t.solve(q.params);
  const hits = q.choices.map((c, i) => (same(c.val, truth) || c.text === truth ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1 || hits[0] !== q.answer) out.push(`solve() gives ${JSON.stringify(truth)}, matching choice(s) ${hits.map((i) => 'ABCDE'[i]).join(',') || 'none'}; marked ${'ABCDE'[q.answer]}`);
  if (q.choices.length < 4 || q.choices.length > 5) out.push(`${q.choices.length} choices`);
  if (new Set(q.choices.map((c) => c.text)).size !== q.choices.length) out.push('repeated choices');
  const all = JSON.stringify(q);
  if (/NaN|undefined|Infinity/.test(all)) out.push('NaN/undefined in text');
  q.choices.forEach((c, i) => {
    if (String(c.why || '').length < 60) out.push(`choice ${'ABCDE'[i]} has no real reason`);
    if (String(c.more || '').length < 60) out.push(`choice ${'ABCDE'[i]} has no "explain more"`);
    if (i !== q.answer && !MISTAKES[c.mistake]) out.push(`choice ${'ABCDE'[i]} names no known mistake (${c.mistake})`);
    if (i === q.answer && c.mistake) out.push('the right choice has a mistake id');
  });
  if (q.steps.length < 3) out.push('fewer than 3 steps');
  if (q.steps.filter((s) => !s.figure).length > 1) out.push('more than one step without a figure');
  q.steps.forEach((s, i) => { if (s.figure && !s.figure.alt) out.push(`step ${i + 1} figure has no alt text`); });
  [...q.steps.map((s) => s.text), ...q.choices.flatMap((c) => [c.why, c.more]), q.more, ...q.mistakes.map((m) => m.text)].forEach((s) => { if (BANNED.test(s)) out.push(`leans on another part: "${String(s).match(BANNED)[0]}"`); });
  if (q.mistakes.length < 2) out.push('fewer than 2 common mistakes');
  q.mistakes.forEach((m) => { if (!MISTAKES[m.id]) out.push(`unknown mistake ${m.id}`); });
  for (const f of ['figure', 'hint', 'more']) if (!q[f]) out.push(`missing ${f}`);
  if (/shown/.test(q.stem) && !q.figure) out.push('says "shown" but has no figure');
  out.push(...clarity(q));
  return out;
}

// ---- Clarity: the explanations must make sense to a 10-year-old first, then to an AP student. ----
const plainText = (x) => String(x || '').replace(/\$[^$]*\$/g, 'X').replace(/\*\*/g, '');
const sentences = (x) => plainText(x).split(/(?<=[.!?])\s+/).map((y) => y.trim()).filter(Boolean);
const words = (x) => x.split(/\s+/).filter(Boolean).length;
export function clarity(q) {
  const out = [];
  if (!q.idea || /\$/.test(q.idea) || words(plainText(q.idea)) > 25) out.push('big idea missing, has math, or is over 25 words');
  const kid = sentences(q.simple);
  if (kid.length < 3 || /\$/.test(q.simple || '')) out.push('kid version missing, too short, or has math');
  kid.forEach((x) => { if (words(x) > 22) out.push(`kid sentence over 22 words: "${x.slice(0, 50)}…"`); });
  if (!Array.isArray(q.concepts) || q.concepts.length < 2) out.push('fewer than 2 key ideas');
  (q.concepts || []).forEach((c) => { if (!CONCEPTS[c]) out.push(`unknown key idea ${c}`); });
  q.steps.forEach((st, i) => { if (!st.title || /\$/.test(st.title) || words(st.title) > 10) out.push(`step ${i + 1} needs a plain title of 10 words or fewer`); });
  q.choices.forEach((c, i) => { if (!c.short || /\$/.test(c.short) || words(c.short) > 22) out.push(`choice ${'ABCDE'[i]} needs a plain one-line reason (no math, 22 words or fewer)`); });
  const prose = [...q.steps.map((st) => st.text), ...q.choices.flatMap((c) => [c.why, c.more]), q.more, ...q.mistakes.map((m) => m.text)];
  prose.flatMap(sentences).forEach((x) => { if (words(x) > 30) out.push(`long sentence (${words(x)} words): "${x.slice(0, 60)}…"`); });
  // Every hard word used anywhere must have its key idea explained.
  const everything = [q.stem, ...prose, ...q.choices.map((c) => c.text)].map(plainText).join(' ');
  for (const [id, c] of Object.entries(CONCEPTS)) if (c.word.test(everything) && !(q.concepts || []).includes(id)) out.push(`uses "${everything.match(c.word)[0]}" without explaining it (add key idea ${id})`);
  return out;
}

let fails = 0;
const rows = [];
for (const t of TEMPLATES) {
  const g = GOLD.find((x) => x.id === t.id);
  const probs = problems(g, t);
  let ov = null;
  if (refs) { const r = refs.find((x) => x.id === t.ref); if (r?.stem) { ov = overlap(g.stem, r.stem); if (ov.phrase >= 0.15 || ov.words >= 0.35) probs.push(`too close to ${t.ref} (${pct(ov)})`); } }
  const remixFails = [], seen = new Set(), answers = new Set();
  for (let s = 1; s <= N_REMIX; s++) {
    const q = remix(t, s);
    seen.add(q.stem); answers.add(q.answer);
    const p = problems(q, t);
    if (p.length) remixFails.push(`seed ${s}: ${p.join('; ')}`);
  }
  if (probs.length || remixFails.length) fails++;
  rows.push({ t, g, ov, distinct: seen.size });
  console.log(`${probs.length || remixFails.length ? 'FAIL' : 'pass'} ${t.id} (${t.concept}): gold ${probs.length ? probs.join('; ') : 'ok'}${ov ? ` [${pct(ov)}]` : ''}; remixes ${N_REMIX - remixFails.length}/${N_REMIX} ok, ${seen.size} different, right answer in ${answers.size} positions`);
  remixFails.slice(0, 3).forEach((x) => console.log('   ' + x));
}
if (!refs) console.log('(Private reference file not found, so the copying check was skipped.)');

// ---- The review document ----
const L = (i) => 'ABCDE'[i];
const fig = (f) => (f ? `\n   *Figure (\`${f.kind}\`):* ${f.alt}` : '');
const render = (q, full) => `${q.stem}

${q.choices.map((c, i) => `${L(i)}. ${c.text}${i === q.answer ? ' ✓' : ''}`).join('\n')}
${full ? `
**Hint:** ${q.hint}

**The big idea:** ${q.idea}

<details><summary>Explain it like I'm 10</summary>

${q.simple}

</details>

**Why each choice** (the plain one-liner shows first; the full reason and "Explain more" open below it)

${q.choices.map((c, i) => `- **${L(i)}. ${c.short}** ${c.why}${c.mistake ? ` *Mistake: ${MISTAKES[c.mistake].name}.*` : ''}\n  <details><summary>Explain more</summary>\n\n  ${c.more}\n\n  </details>`).join('\n')}

**Step by step**

${q.steps.map((s, i) => `${i + 1}. **${s.title}** ${s.text}${fig(s.figure)}`).join('\n')}

**Common mistakes**

${q.mistakes.map((m) => `> ${m.text}`).join('\n>\n')}

<details><summary>Explain more</summary>

**The ideas behind this**

${q.concepts.map((c) => `- **${CONCEPTS[c].term}.** *Simply:* ${CONCEPTS[c].kid} *In physics:* ${CONCEPTS[c].real}`).join('\n')}

**Going deeper**

${q.more}

</details>` : ''}`;

const md = [`# Gold twins: AP Physics C E&M

Six original questions written to the full explanation standard (\`docs/courses/EM_QUESTION_STYLE.md\`). Each keeps the
skill, figure type, difficulty and trap of a private reference question, with a new situation, numbers and wording.
They are the examples every later E&M prompt copies, and the first test fixtures.

Generated by \`node tools/em-gold/check.mjs\` from \`js/content/em/templates.js\`. Edit templates.js, not this file.
Figures are described in words here; Prompt 10 draws them.

**What each question has:** a figure; a hint; the big idea in one sentence; an \"Explain it like I'm 10\" version with no math; the key ideas explained simply and then properly; a reason for every choice with its own "Explain more"; a mistake tag on
every wrong choice (from \`js/content/em/mistakes.js\`) so a student's misses build a list of weaknesses to practice;
steps with a plain title and a figure on each one; a one-line plain reason on every choice; 2 or 3 common mistakes; Explain more; and a **Remix** that makes a fresh version
with new numbers or a new situation, checked the same way.

**Check results:** ${TEMPLATES.length - fails} of ${TEMPLATES.length} templates pass, gold and ${N_REMIX} remixes each.
`];
for (const { t, g, ov, distinct } of rows) {
  const r1 = remix(t, 7), r2 = remix(t, 23);
  md.push(`---

## ${g.id}: ${g.concept}

Unit ${g.unit} · difficulty ${g.difficulty} · format: ${g.format}${ov ? ` · overlap with its reference: ${pct(ov)}` : ''} · ${distinct} different remixes in ${N_REMIX} tries

**Figure** (\`${g.figure.kind}\`): ${g.figure.alt}

${render(g, true)}

<details><summary>Two remixes (what the Remix button makes)</summary>

**Remix A**

${render(r1, false)}

**Remix B**

${render(r2, false)}

</details>
`);
}
writeFileSync(new URL('../../docs/courses/EM_GOLD_TWINS.md', import.meta.url), md.join('\n'));
console.log(`Wrote docs/courses/EM_GOLD_TWINS.md. ${fails ? fails + ' failing.' : 'All pass.'}`);
process.exit(fails ? 1 : 0);
