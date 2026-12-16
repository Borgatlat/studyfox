// You rate the fox (docs/TUTOR_RESEARCH_PLAN.md, step 7). Shows 10 conversations from the latest simulated-student
// run, side by side: today's fox and the ask-first fox on the same student, in random order and without names. You pick
// the one you'd want for a stuck student and rate each. Answers are saved to tools/fox-eval/ratings.json.
//   node tools/fox-eval/rate.mjs [run folder]     then open http://localhost:8090
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(fileURLToPath(new URL('.', import.meta.url))), OUT = join(HERE, 'out'), SAVE = join(HERE, 'ratings.json');
const run = process.argv[2] || readdirSync(OUT).filter((d) => d.startsWith('tutor-') && existsSync(join(OUT, d, 'results.json'))).sort().pop();
if (!run) { console.log('No simulated-student run yet. Run: node tools/fox-eval/tutor.mjs'); process.exit(1); }
const { results } = JSON.parse(readFileSync(join(OUT, run, 'results.json'), 'utf8'));
const students = JSON.parse(readFileSync(join(HERE, 'students.json'), 'utf8'));

// 10 students that both versions talked to, spread over the list; a fixed shuffle per run so a reload shows the same.
let seed = [...run].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const ids = [...new Set(results.map((r) => r.id))].filter((id) => results.some((r) => r.id === id && r.arm === 'old') && results.some((r) => r.id === id && r.arm === 'new'));
const pick = ids.filter((_, i) => i % Math.max(1, Math.floor(ids.length / 10)) === 0).slice(0, 10);
const pairs = pick.map((id) => {
  const s = students.find((x) => x.id === id), flip = rnd() < 0.5;
  const [a, b] = ['old', 'new'].map((arm) => results.find((r) => r.id === id && r.arm === arm));
  return { id, question: s.question, choices: s.choices, belief: s.belief, sides: flip ? [b, a] : [a, b] };
});

const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const chat = (r) => r.view.map((v) => `<div class="m ${v.who}"><b>${v.who === 'fox' ? 'Tutor' : 'Student'}</b><div class="t">${esc(v.text).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</div></div>`).join('');
const scale = (name) => [1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${name}" value="${n}" required>${n}</label>`).join('');
const page = () => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rate the fox</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]})"></script>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0 auto;padding:24px 16px;max-width:1200px;background:#f6f7f6;color:#111613}h1{margin:0 0 4px}.q{background:#fff;border-radius:16px;padding:16px;margin:28px 0 12px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:800px){.pair{grid-template-columns:1fr}}
.side{background:#fff;border-radius:16px;padding:14px}.m{margin:8px 0;padding:8px 12px;border-radius:12px}.m.student{background:#eef4f0}.m.fox{background:#f4f0fb}.t{white-space:pre-wrap}.r{margin-top:10px;display:grid;gap:6px}.r label{margin-right:10px}
.pick{background:#fff;border-radius:16px;padding:14px;margin-top:12px}button{font:600 16px system-ui;padding:12px 22px;border-radius:999px;border:0;background:#1f6b47;color:#fff;cursor:pointer;margin:24px 0}.hidden{color:#5b6660;font-size:14px}</style>
<h1>Rate the fox</h1><p>${pairs.length} students, each with a real SAT Math mistake. Two tutors talked to each one. Their names are hidden and their order is mixed up. Rate each tutor, then pick the one you'd want for a stuck student. Run: ${esc(run)}.</p>
<form method="post" action="/save">${pairs.map((p, i) => `<div class="q"><b>Student ${i + 1}.</b> ${esc(p.question)}<br>Choices: ${p.choices.map((c, k) => `${'ABCD'[k]}) ${esc(c)}`).join(' &nbsp; ')}<br><span class="hidden">Their hidden mistake: ${esc(p.belief)}</span></div>
<div class="pair">${p.sides.map((r, k) => `<div class="side"><h3>Tutor ${k + 1}</h3>${chat(r)}<div class="r">
<div>Clear for a 16-year-old: ${scale(`p${i}s${k}clear`)}</div><div>Made the student think: ${scale(`p${i}s${k}think`)}</div><div>I'd trust it with my students: ${scale(`p${i}s${k}trust`)}</div></div></div>`).join('')}</div>
<div class="pick">Which would you want for a stuck student? <label><input type="radio" name="p${i}pick" value="0" required>Tutor 1</label> <label><input type="radio" name="p${i}pick" value="1">Tutor 2</label> <label><input type="radio" name="p${i}pick" value="-1">Same</label><br>
<input name="p${i}note" placeholder="Anything wrong or great? (optional)" style="width:100%;margin-top:8px;padding:8px;border-radius:8px;border:1px solid #ccd"></div>`).join('')}
<button type="submit">Save my ratings</button></form></html>`;

function save(form) {
  const f = new URLSearchParams(form), when = new Date().toISOString();
  const rows = pairs.map((p, i) => {
    const arms = p.sides.map((r) => r.arm), pick = +f.get(`p${i}pick`);
    const rate = (k) => ({ clear: +f.get(`p${i}s${k}clear`), think: +f.get(`p${i}s${k}think`), trust: +f.get(`p${i}s${k}trust`) });
    return { id: p.id, [arms[0]]: rate(0), [arms[1]]: rate(1), preferred: pick < 0 ? 'same' : arms[pick], note: f.get(`p${i}note`) || '' };
  });
  const all = existsSync(SAVE) ? JSON.parse(readFileSync(SAVE, 'utf8')) : [];
  all.push({ run, when, rows });
  writeFileSync(SAVE, JSON.stringify(all, null, 1) + '\n');
  const avg = (arm, k) => (rows.reduce((a, r) => a + r[arm][k], 0) / rows.length).toFixed(1);
  const won = (arm) => rows.filter((r) => r.preferred === arm).length;
  return `<!doctype html><meta charset="utf-8"><title>Saved</title><body style="font:16px system-ui;max-width:700px;margin:40px auto;padding:0 16px"><h1>Saved. Thank you!</h1>
<p>Now the names: <b>today's fox</b> explains right away; <b>ask-first</b> asks before it explains.</p>
<table cellpadding="8"><tr><th></th><th>Today's fox</th><th>Ask-first</th></tr>${['clear', 'think', 'trust'].map((k) => `<tr><td>${k}</td><td>${avg('old', k)}</td><td>${avg('new', k)}</td></tr>`).join('')}
<tr><td>You picked it</td><td>${won('old')}</td><td>${won('new')}</td></tr></table><p>Saved in tools/fox-eval/ratings.json.</p>`;
}

createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/save') {
    let body = ''; req.on('data', (d) => { body += d; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(save(body)); });
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(page());
}).listen(8090, '127.0.0.1', () => console.log(`Rate the fox: http://localhost:8090  (${pairs.length} pairs from ${run})`));
