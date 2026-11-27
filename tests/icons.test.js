// Every sfIcon('…') and uiIcon('…') call in js/ uses a real icon name and an allowed size
// (docs/STUDYFOX_ICONS.md). Stands in for a type check, so a typo fails `npm test`.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SF_ICONS } from '../js/ui/sf-icons.js';
import { UI_ICONS } from '../js/ui/ui-icons.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') && files.push(p); });
walk(join(ROOT, 'js'));

const problems = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\bsfIcon\(\s*'([a-z-]+)'(?:\s*,\s*(\d+))?/g)) {
    if (!SF_ICONS[m[1]]) problems.push(`${f}: unknown StudyFox icon "${m[1]}"`);
    if (m[2] && ![24, 32, 40, 48, 56, 64].includes(+m[2])) problems.push(`${f}: sfIcon size ${m[2]}`);
  }
  for (const m of src.matchAll(/\buiIcon\(\s*'([a-z-]+)'(?:\s*,\s*(\d+))?/g)) {
    if (!UI_ICONS[m[1]]) problems.push(`${f}: "${m[1]}" isn't an allowed Ionicons glyph`);
    if (m[2] && ![16, 20].includes(+m[2])) problems.push(`${f}: uiIcon size ${m[2]}`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Icons OK: ${Object.keys(SF_ICONS).length} StudyFox, ${Object.keys(UI_ICONS).length} Ionicons.`);
