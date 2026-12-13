// Question checker. Runs every automatic check on a file of question templates and writes a report.
//   node tools/qcheck/run.mjs [templates file] [--remixes N] [--ref reference.json] [--out report.md]
// The file exports TEMPLATES (see js/content/em/templates.js); the default is that file. Each template is checked as
// its gold version plus N remixes (default 40). The copying check needs the private reference file
// (default ../em-reference/reference.json, outside the repo); without it, that check is skipped and the report says so.
// Exit code 1 if anything fails. The checks themselves are in tools/qcheck/checks.mjs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { remix } from '../../js/content/em/templates.js';
import { problems, copying, pct } from './checks.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const file = args.find((a, i) => !a.startsWith('--') && !['--remixes', '--ref', '--out'].includes(args[i - 1])) || resolve(ROOT, 'js/content/em/all.js');
const N = +opt('--remixes', 40);
const refPath = opt('--ref', resolve(ROOT, '../em-reference/reference.json'));
const out = opt('--out', resolve(ROOT, 'tools/qcheck/report.md'));
const refs = existsSync(refPath) ? JSON.parse(readFileSync(refPath, 'utf8')).questions : null;

const { TEMPLATES } = await import(pathToFileURL(resolve(file)).href);
const gold = (t) => ({ id: t.id, short: t.short, params: t.gold, ...t.make(t.gold) });

/** Check one template: gold + n remixes. Returns { ok, gold: [problems], remixes: [{ seed, problems }], ov, distinct, positions }. */
export function checkTemplate(t, n = N, refStem = null) {
  const g = gold(t);
  const gp = problems(g, t);
  const cp = copying(g, refStem);
  gp.push(...cp.problems);
  const bad = [], stems = new Set(), pos = new Set();
  for (let s = 1; s <= n; s++) {
    let q;
    try { q = remix(t, s); } catch (e) { bad.push({ seed: s, problems: [`remix crashed: ${e.message}`] }); continue; }
    stems.add(q.stem + q.choices.map((c) => c.text).join('|')); pos.add(q.answer);
    const p = problems(q, t);
    if (p.length) bad.push({ seed: s, problems: p });
  }
  return { ok: !gp.length && !bad.length, gold: gp, remixes: bad, ov: cp.ov, distinct: stems.size, positions: pos.size };
}

const rows = TEMPLATES.map((t) => ({ t, r: checkTemplate(t, N, refs?.find((x) => x.id === t.ref)?.stem) }));
const failed = rows.filter((x) => !x.r.ok);

const md = [`# Question check report

\`node tools/qcheck/run.mjs ${file === resolve(ROOT, 'js/content/em/all.js') ? '' : args.join(' ')}\`. ${rows.length} templates, each checked as its gold version plus ${N} remixes.
${refs ? 'Copying was checked against the private reference questions (only percentages are shown here).' : '**The private reference file was not found, so the copying check was skipped.**'}

**${failed.length ? `${failed.length} of ${rows.length} failed.` : `All ${rows.length} pass.`}**

| Template | Concept | Gold | Remixes ok | Different remixes | Answer positions | Overlap with reference |
|---|---|---|---|---|---|---|
${rows.map(({ t, r }) => `| ${t.id} | ${t.concept} | ${r.gold.length ? 'FAIL' : 'ok'} | ${N - r.remixes.length}/${N} | ${r.distinct} | ${r.positions} | ${r.ov ? pct(r.ov) : 'not checked'} |`).join('\n')}

What is checked: 4–5 different choices; solve() matches only the marked answer; every wrong choice equals what its
mistake gives (traps()); a reason and "Explain more" on every choice; a known mistake on every wrong choice; at least
3 steps, each standing alone, with a figure on all but one; 2+ common mistakes; the clarity rules (big idea, kid
version, plain titles and one-liners, short sentences, every hard word explained); a figure whose labels all appear
in the stem; under 15% shared phrases and 35% shared words with the reference, and not the reference's numbers.
`];
for (const { t, r } of failed) {
  md.push(`## ${t.id}: problems\n`);
  if (r.gold.length) md.push(`Gold version:\n${r.gold.map((p) => `- ${p}`).join('\n')}\n`);
  if (r.remixes.length) md.push(`Remixes (${r.remixes.length} failed; first 5):\n${r.remixes.slice(0, 5).map((x) => `- seed ${x.seed}: ${x.problems.join('; ')}`).join('\n')}\n`);
}
writeFileSync(out, md.join('\n'));

for (const { t, r } of rows) {
  console.log(`${r.ok ? 'pass' : 'FAIL'} ${t.id}: gold ${r.gold.length ? r.gold.join('; ') : 'ok'}${r.ov ? ` [${pct(r.ov)}]` : ''}; remixes ${N - r.remixes.length}/${N} ok`);
  r.remixes.slice(0, 2).forEach((x) => console.log(`   seed ${x.seed}: ${x.problems.join('; ')}`));
}
if (!refs) console.log('(Private reference file not found: copying check skipped.)');
console.log(`Wrote ${out}. ${failed.length ? `${failed.length} failed.` : 'All pass.'}`);
process.exitCode = failed.length ? 1 : 0;
