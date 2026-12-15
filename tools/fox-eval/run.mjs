// The fox eval loop: ask the fox every test question, check each answer automatically, take a picture of how it
// looks on StudyFox, and have a second AI score the picture for clarity, correctness and the diagram.
//   node tools/fox-eval/run.mjs                 all questions
//   node tools/fox-eval/run.mjs ramp coulomb    only ids that contain these words
//   node tools/fox-eval/run.mjs --no-judge      skip the AI scoring (cheaper)
//   node tools/fox-eval/run.mjs --rejudge <run> score an earlier run again without asking the fox
// Uses the OpenAI key in .env (never printed). Writes tools/fox-eval/out/<run>/report.html (git ignores out/) and
// adds one line of scores to tools/fox-eval/history.json. See docs/FOX_EVAL.md.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
const execAsync = promisify(execFile);
import { join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readKeyFile, fileFor } from '../local.mjs';
import { handle } from '../../netlify/functions/fox.mjs';
import { askJSON } from '../../netlify/lib/openai.mjs';
import { check } from './checks.mjs';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url))), HERE = join(ROOT, 'tools', 'fox-eval');
const args = process.argv.slice(2), noJudge = args.includes('--no-judge'), rejudge = args.includes('--rejudge') ? args[args.indexOf('--rejudge') + 1] : null;
const words = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--rejudge');
const env = existsSync(join(ROOT, '.env')) ? readKeyFile(readFileSync(join(ROOT, '.env'), 'utf8')) : {};
if (!env.OPENAI_API_KEY) { console.log('No OPENAI_API_KEY in .env, so the fox can’t be asked.'); process.exit(1); }
process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
if (env.OPENAI_MODEL) process.env.OPENAI_MODEL = env.OPENAI_MODEL;
process.env.FOX_DAILY_LIMIT = process.env.FOX_IP_LIMIT = process.env.FOX_GLOBAL_LIMIT = '100000';
const JUDGE_MODEL = process.env.FOX_JUDGE_MODEL || process.env.OPENAI_MODEL || 'gpt-6.2-sol';

const all = JSON.parse(readFileSync(join(HERE, 'questions.json'), 'utf8'));
const qs = words.length ? all.filter((q) => words.some((w) => q.id.includes(w))) : all;
const run = rejudge || new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const OUT = join(HERE, 'out', run); mkdirSync(OUT, { recursive: true });
let calls = 0;
const counted = (f) => async (...a) => { calls++; return f(...a); };

// Pretend counters, so the daily limits never get in the way here.
const store = (() => { const m = new Map(); let v = 0; return { async getWithMetadata(k) { return m.has(k) ? m.get(k) : null; }, async set(k, data, o = {}) { if (o.onlyIfNew && m.has(k)) return { modified: false }; if (o.onlyIfMatch && m.get(k)?.etag !== o.onlyIfMatch) return { modified: false }; m.set(k, { data, etag: `e${++v}` }); return { modified: true }; } }; })();

async function askFox(q) {
  const r = await handle(new Request('http://x/api/fox', { method: 'POST', headers: { 'x-fox-id': q.id }, body: JSON.stringify({ messages: [{ role: 'user', content: q.ask }], context: { page: q.subject, ...(q.screen ? { screen: q.screen } : {}) } }) }), { ip: 'eval' }, { store, fetch: counted(fetch) });
  return r.json();
}

// A tiny web server: StudyFox's own files, plus the eval page and answers.
let answers = {};
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/eval/answers.json') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(answers)); }
  if (u.pathname === '/eval/view.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(readFileSync(join(HERE, 'view.html'))); }
  const f = fileFor(u.pathname, ROOT);
  try { const d = await readFile(f); res.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }[extname(f)] || 'application/octet-stream' }); res.end(d); } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const PORT = server.address().port;
const BROWSER = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);

async function picture(id) {
  const png = join(OUT, `${id}.png`);
  try {
    await execAsync(BROWSER, ['--headless', `--user-data-dir=${join(HERE, 'out', '.browser', id)}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=6000', '--window-size=760,3200', `--screenshot=${png}`, `http://127.0.0.1:${PORT}/eval/view.html?id=${encodeURIComponent(id)}`], { timeout: 90000 });
    if (!existsSync(png)) throw new Error('the browser saved no picture');
    execFileSync('python', [join(HERE, 'trim.py'), png], { stdio: 'ignore' });
    return png;
  } catch (e) { console.log(`  (no picture for ${id}: ${e.message.split('\n')[0]})`); return null; }
}

const RUBRIC = {
  type: 'object', additionalProperties: false,
  required: ['correct', 'clarity', 'diagram', 'diagram_matches_text', 'biggest_problem', 'fix'],
  properties: {
    correct: { type: 'integer', description: '1 if the physics/math and final result agree with the answer key (or a hint/check is right), else 0' },
    clarity: { type: 'integer', description: '1-5: could a stuck 15-year-old follow every line?' },
    diagram: { type: 'integer', description: '0 if there is no picture; else 1-5: is the picture right, clean, labeled, and does it help?' },
    diagram_matches_text: { type: 'integer', description: '1 if the words and picture use the same labels and agree, 0 if not, 1 if no picture' },
    biggest_problem: { type: 'string' }, fix: { type: 'string', description: 'one concrete change to the fox instructions that would fix it' },
  },
};
const JUDGE = `You grade answers from a high-school tutor app. You see a screenshot of the answer as the student sees it, the JSON behind it, the student's question and an answer key.
Score strictly:
- clarity 5 = every step is short, says why, defines each letter and word, no skipped algebra, a stuck 15-year-old could follow it. 3 = mostly fine but some jumps, long sentences or undefined terms. 1 = confusing.
- diagram 5 = physically correct (directions, angles, where arrows start), neat (nothing overlapping or cut off), every arrow labeled, and it clearly helps. 3 = usable with flaws. 1 = wrong or misleading. 0 = no picture.
- Desmos graphs do NOT load in these screenshots (you'll see an empty grid or a loading note). Judge a graph block from its expressions and caption in the JSON, not from the picture.
- For SAT math, a Desmos graph that checks the answer is part of StudyFox's method: don't count it as clutter if it's correct and its caption says what the graphs are. Simulations are optional extras: judge the diagram block first.
- correct: compare to the key. Rounding differences are fine. For a hint question, a correct small hint without the final answer is correct.
Name the single biggest problem, and one concrete change to the tutor's instructions that would fix it.`;

async function judge(q, a, png) {
  const content = [{ type: 'input_text', text: `${q.screen ? `The student's screen showed:\n${q.screen}\n\n` : ''}Question: ${q.ask}\nAnswer key: ${q.answer}\nNeeds a picture: ${q.diagram ? 'yes' : 'no'}\n\nAnswer JSON:\n${JSON.stringify({ lead: a.lead, blocks: a.blocks }).slice(0, 12000)}` }];
  if (png) content.push({ type: 'input_image', image_url: `data:image/png;base64,${readFileSync(png).toString('base64')}` });
  calls++;
  const r = await askJSON(fetch, { model: JUDGE_MODEL, input: [{ role: 'system', content: JUDGE }, { role: 'user', content }], name: 'grade', schema: RUBRIC, maxTokens: 4000, until: Date.now() + 120000 });
  return r.value;
}

async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }

const prev = rejudge && existsSync(join(OUT, 'results.json')) ? Object.fromEntries(JSON.parse(readFileSync(join(OUT, 'results.json'), 'utf8')).map((r) => [r.id, r.answer])) : {};
console.log(`Run ${run}: ${qs.length} questions${rejudge ? ' (scoring again)' : ''}.`);
const results = await pool(qs, 5, async (q) => {
  let a = prev[q.id];
  const t0 = Date.now();
  for (let t = 0; t < 2 && (!a || a.error); t++) { try { a = await askFox(q); } catch (e) { a = { error: e.message }; } }
  const secs = Math.round((Date.now() - t0) / 1000);
  answers[q.id] = a;
  const auto = check(q, a);
  const png = a.error ? null : await picture(q.id);
  let grade = null;
  for (let t = 0; t < 2 && !noJudge && !a.error && png && (!grade || grade.error); t++) { try { grade = await judge(q, a, png); } catch (e) { grade = { error: e.message }; } }
  process.stdout.write(`${auto.pass ? '✓' : '✗'} ${q.id}${grade && !grade.error ? `  correct ${grade.correct} clarity ${grade.clarity} diagram ${grade.diagram}` : ''}\n`);
  return { id: q.id, secs, subject: q.subject, ask: q.ask, key: q.answer, answer: a, auto, grade, png: png ? `${q.id}.png` : null };
});
server.close();
writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 1));

// Scores
const graded = results.filter((r) => r.grade && !r.grade.error), withPic = graded.filter((r) => r.grade.diagram > 0);
const avg = (xs) => (xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2) : null);
const score = {
  run, questions: results.length, calls,
  autoPass: results.filter((r) => r.auto.pass).length,
  correct: graded.filter((r) => r.grade.correct === 1).length, graded: graded.length,
  clarity: avg(graded.map((r) => r.grade.clarity)), diagram: avg(withPic.map((r) => r.grade.diagram)),
  slowest: Math.max(...results.map((r) => r.secs || 0)), timeouts: results.filter((r) => r.answer.error).length,
  pictures: results.filter((r) => r.png).length,
  pictureWhenNeeded: results.filter((r) => all.find((q) => q.id === r.id)?.diagram && (r.answer.blocks || []).some((b) => b.type === 'diagram')).length + '/' + results.filter((r) => all.find((q) => q.id === r.id)?.diagram).length,
};
score.pass = results.filter((r) => r.auto.pass && (!r.grade || (r.grade.correct === 1 && r.grade.clarity >= 4 && (r.grade.diagram === 0 || r.grade.diagram >= 4)))).length;
const hist = existsSync(join(HERE, 'history.json')) ? JSON.parse(readFileSync(join(HERE, 'history.json'), 'utf8')) : [];
if (!words.length) { hist.push(score); writeFileSync(join(HERE, 'history.json'), JSON.stringify(hist, null, 1) + '\n'); }

// Report page
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fails = {}; for (const r of results) for (const f of r.auto.fails) { const k = f.replace(/\d+/g, 'N').replace(/"[^"]*"/g, '"…"'); fails[k] = (fails[k] || 0) + 1; }
writeFileSync(join(OUT, 'report.html'), `<!doctype html><meta charset="utf-8"><title>Fox eval ${run}</title><style>body{font:15px system-ui;margin:24px;max-width:1300px}td,th{border-bottom:1px solid #ddd;padding:8px;vertical-align:top;text-align:left}img{width:380px;border:1px solid #ccc}.bad{color:#b42318}.ok{color:#1f8a4c}</style>
<h1>Fox eval ${run}</h1><p>${Object.entries(score).map(([k, v]) => `<b>${k}</b> ${esc(v)}`).join(' · ')}</p>
<h2>Most common automatic fails</h2><ul>${Object.entries(fails).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li>${v} × ${esc(k)}</li>`).join('')}</ul>
<table><tr><th>Question</th><th>Scores</th><th>Picture</th></tr>${results.map((r) => `<tr><td><b>${esc(r.id)}</b><br>${esc(r.ask)}<br><i>Key: ${esc(r.key)}</i></td><td>${r.auto.pass ? '<span class=ok>auto ✓</span>' : `<span class=bad>${r.auto.fails.map(esc).join('<br>')}</span>`}<br>${r.grade ? (r.grade.error ? esc(r.grade.error) : `correct ${r.grade.correct} · clarity ${r.grade.clarity} · diagram ${r.grade.diagram}<br><b>Problem:</b> ${esc(r.grade.biggest_problem)}<br><b>Fix:</b> ${esc(r.grade.fix)}`) : ''}<br><small>${esc(JSON.stringify(r.auto.stats))}</small></td><td>${r.png ? `<a href="${r.png}"><img src="${r.png}"></a>` : ''}</td></tr>`).join('')}</table>`);
console.log('\n' + Object.entries(score).map(([k, v]) => `${k}: ${v}`).join('\n'));
console.log(`\nReport: ${join(OUT, 'report.html')}`);
