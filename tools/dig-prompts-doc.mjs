// Writes docs/DIG_PROMPTS.md, a readable list of every built-in Deep Dig prompt and answer. Usage: node tools/dig-prompts-doc.mjs
import { writeFileSync } from 'node:fs';
import { DIG_PROMPTS } from '../js/content/dig-prompts.js';

const CAT = { physics: 'Physics', math: 'SAT math', vocab: 'AP and vocabulary' }, LEVEL = ['', 'Easy', 'Medium', 'Hard'];
const out = [`# Deep Dig prompts

**Status: approved by the owner on December 3, 2026.** Facts not yet checked by a teacher. Made by \`node tools/dig-prompts-doc.mjs\` from \`js/content/dig-prompts.js\`.

Depth 1 is an answer most people give. Depth 5 is one almost nobody gives. The depths are StudyFox's own ratings. "Also" shows other spellings that count.
"Never counts" lists wrong answers that the typo check must not accept. Prompts marked "checked by code" accept every answer that fits, and the rarest is the one nobody else gave.
`];
for (const [c, name] of Object.entries(CAT)) {
  out.push(`## ${name}\n`);
  DIG_PROMPTS.filter((p) => p.cat === c).forEach((p, i) => {
    out.push(`### ${i + 1}. ${p.text}\n\n${LEVEL[p.level]} · \`${p.id}\`${p.kind === 'math' ? ` · checked by code · example: ${p.example}` : ''}\n`);
    if (p.kind === 'fact') for (const [d, s] of Object.entries(p.answers)) out.push(`- **Depth ${d}:** ${s.split('|').map((a) => { const [n, ...more] = a.split('='); return more.length ? `${n} (also ${more.join(', ')})` : n; }).join('; ')}`);
    if (p.kind === 'fact' && p.no) out.push(`- Never counts: ${p.no.split('|').join(', ')}`);
    if (p.note) out.push(`- Note shown to players: ${p.note}`);
    out.push('');
  });
}
writeFileSync(new URL('../docs/DIG_PROMPTS.md', import.meta.url), `${out.join('\n').trim()}\n`);
console.log('Wrote docs/DIG_PROMPTS.md');
