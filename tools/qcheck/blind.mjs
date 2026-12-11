// Exports questions for the checklist grader (docs/courses/EM_GRADER.md) with the answer key kept apart, so the grader
// solves each one cold before reading the key.
//   node tools/qcheck/blind.mjs [templates file] [--remixes N] [--out dir]
// Writes <dir>/blind.md (questions, figure descriptions, choices; no key, no explanations) and <dir>/key.md (the
// answer and full explanation for each). Default dir: tools/qcheck/out (git-ignored).
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { remix } from '../../js/content/em/templates.js';
import { MISTAKES } from '../../js/content/em/mistakes.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const file = args.find((a, i) => !a.startsWith('--') && !['--remixes', '--out'].includes(args[i - 1])) || resolve(ROOT, 'js/content/em/templates.js');
const N = +opt('--remixes', 0), dir = resolve(opt('--out', resolve(ROOT, 'tools/qcheck/out')));
const { TEMPLATES } = await import(pathToFileURL(resolve(file)).href);
const L = (i) => 'ABCDE'[i];

const qs = TEMPLATES.flatMap((t) => [{ ref: t.ref, ...t.make(t.gold), id: t.id }, ...Array.from({ length: N }, (_, k) => ({ ref: t.ref, ...remix(t, k + 1) }))]);
const blind = qs.map((q, n) => `## Q${n + 1} (${q.id}, reference ${q.ref})

${q.figure ? `*Figure:* ${q.figure.alt}\n\n` : ''}${q.stem}

${q.choices.map((c, i) => `${L(i)}. ${c.text}`).join('\n')}
`);
const key = qs.map((q, n) => `## Q${n + 1} (${q.id}): answer ${L(q.answer)}

**Big idea:** ${q.idea}

**Explain it like I'm 10:** ${q.simple}

${q.choices.map((c, i) => `- **${L(i)}${i === q.answer ? ' (right)' : ''}.** ${c.short} ${c.why}${c.mistake ? ` *Mistake: ${MISTAKES[c.mistake]?.name}.*` : ''}`).join('\n')}

**Steps**

${q.steps.map((s, i) => `${i + 1}. **${s.title}** ${s.text}${s.figure ? `\n   *Figure:* ${s.figure.alt}` : ''}`).join('\n')}

**Common mistakes:** ${q.mistakes.map((m) => m.text).join(' / ')}

**Explain more:** ${q.more}
`);
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, 'blind.md'), `# Questions to solve (no answers here)\n\n${blind.join('\n')}`);
writeFileSync(resolve(dir, 'key.md'), `# Answer key and explanations (open only after solving every question)\n\n${key.join('\n')}`);
console.log(`Wrote ${qs.length} questions to ${resolve(dir, 'blind.md')} and the key to ${resolve(dir, 'key.md')}.`);
