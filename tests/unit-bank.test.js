// Unit question bank checks: every seed question parses, its unit is a real lesson of its course,
// and every past-exam link points at College Board's own PDF host.
import { loadAll } from '../tools/gen-unit-bank-sql.mjs';
import { pastExams, PAST_EXAM_IDS, courseGrades } from '../js/content/past-exams.js';
import { COURSES } from '../js/content/courses.js';

let fails = 0;
const fail = (m) => { fails++; console.error('  FAIL ' + m); };

const qs = loadAll();
for (const q of qs) {
  const c = COURSES.find((x) => x.id === q.cid);
  if (!c) { fail(`unknown course ${q.cid}`); continue; }
  if (!c.lessons.some((l) => l.title === q.unit)) fail(`${q.cid}: "${q.unit}" is not a lesson title`);
  if ((q.stem.match(/\$/g) || []).length % 2) fail(`odd number of $ in stem: ${q.stem}`);
  q.choices.forEach((ch) => { if ((ch.match(/\$/g) || []).length % 2) fail(`odd number of $ in choice: ${ch}`); });
}
for (const id of PAST_EXAM_IDS) {
  if (!COURSES.some((c) => c.id === id)) fail(`past exams for unknown course ${id}`);
  const p = pastExams(id);
  if (!p.years.length) fail(`${id} has no exam years`);
  for (const y of p.years) for (const l of y.links) {
    if (!l.url.startsWith('https://apcentral.collegeboard.org/media/pdf/ap' + String(y.year).slice(2) + '-frq-')) fail(`${id} ${y.year}: odd link ${l.url}`);
  }
}
const g = courseGrades({ level: 'AP · Grades 10 to 12' }), g2 = courseGrades({ level: 'AP · Grade 11' });
if (g[0] !== 10 || g[1] !== 12 || g2[0] !== 11 || g2[1] !== 11) fail('courseGrades parse');

if (fails) { console.error(`${fails} unit bank check(s) failed.`); process.exit(1); }
console.log(`Unit bank: ${qs.length} questions and ${PAST_EXAM_IDS.length} courses of past exams OK.`);
