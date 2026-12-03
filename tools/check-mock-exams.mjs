// The quality check in docs/MOCK_EXAMS.md: 30 sources (plus 10 that must be refused) through the real server code and the
// real OpenAI API. It costs money (an estimated $3 to $6, and it stops at the limit below) and needs OPENAI_API_KEY in your terminal.
//   python tools/mock-sample-pages.py ../mock-check/pages
//   node tools/check-mock-exams.mjs ../mock-check [--only 01,02] [--limit 15]
// It writes report.md there. The script checks types, topics, copying, refusals and cost. A person checks every answer.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const dir = process.argv[2] && !process.argv[2].startsWith('--') ? resolve(process.argv[2]) : null;
if (!dir || !process.env.OPENAI_API_KEY) { console.log('Usage: node tools/check-mock-exams.mjs FOLDER, with OPENAI_API_KEY set in this terminal. See the top of this file.'); process.exit(1); }
process.env.MOCK_MONTHLY_BUDGET = arg('--limit', '15');
const { handle } = await import('../netlify/functions/mock.mjs');
const { makeQuestions, pickItems } = await import('../js/mock.js');

const m = new Map(); let v = 0;
const store = {
  async getWithMetadata(k) { return m.has(k) ? { ...m.get(k) } : null; },
  async set(k, data, o = {}) { if ((o.onlyIfNew && m.has(k)) || (o.onlyIfMatch && m.get(k)?.etag !== o.onlyIfMatch)) return { modified: false }; m.set(k, { data, etag: `e${++v}` }); return { modified: true }; },
};
const spent = () => +([...m].find(([k]) => k.startsWith('money/'))?.[1].data || 0) / 1e6;
let who = '';
// Only the sign-in is pretend (each source is its own student). OpenAI calls are real.
const net = (url, init) => (url.includes('/auth/v1/user') ? Promise.resolve(Response.json({ id: who })) : url.includes('/rpc/') ? Promise.resolve(Response.json([{ referrals: 3 }])) : fetch(url, init));
async function send(body) {
  const r = await handle(new Request('http://x/api/mock', { method: 'POST', headers: { authorization: 'Bearer check' }, body: JSON.stringify(body) }), { store, fetch: net }), data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data.error), { data, status: r.status });
  return data;
}
const words = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
// Copied: 8 words in a row from the source, or the same numbers (3 or more) as one of its questions.
function copied(stem, source) {
  const w = words(stem), all = ` ${words(source.q.join(' ')).join(' ')} `, nums = (s) => (s.match(/\d+(\.\d+)?/g) || []).sort().join(' ');
  for (let i = 0; i + 8 <= w.length; i++) if (all.includes(` ${w.slice(i, i + 8).join(' ')} `)) return true;
  const n = nums(stem); return n.split(' ').length >= 3 && source.q.some((q) => nums(q.replace(/^\d+\.\s*/, '').split(/\sA\)\s/)[0]) === n);
}

const only = arg('--only', '').split(',').filter(Boolean), samples = JSON.parse(readFileSync(new URL('./mock-samples.json', import.meta.url))).filter((s) => !only.length || only.includes(s.id));
const rows = [], detail = []; let made = 0, wanted = 0, copies = 0, refused = 0, badClass = 0, most = 0;
for (const s of samples) {
  who = `check-${s.id}`; const before = spent(), t0 = Date.now(); let note = '';
  try {
    const r = await send({ action: 'read', mine: true, pages: [`data:image/jpeg;base64,${readFileSync(join(dir, 'pages', `${s.id}.jpg`)).toString('base64')}`] });
    if (s.refuse) note = 'NOT REFUSED (should be)';
    else {
      const items = pickItems(r.outline), draft = { class: r.outline.class, diff: 'Same', items, questions: [], tries: {} };
      draft.go = (await send({ action: 'start', ticket: r.ticket, n: items.length })).go;
      await makeQuestions(draft, { send, save: () => true });
      const c = draft.questions.filter((q) => copied(q.stem, s)); made += draft.questions.length; wanted += items.length; copies += c.length; if (r.outline.class !== s.class) badClass++;
      note = `${draft.questions.length} of ${items.length} made from ${s.q.length} in the source; read as ${r.outline.class}${r.outline.class === s.class ? '' : ` (expected ${s.class})`}${c.length ? `; COPIED? ${c.length}` : ''}`;
      detail.push(`## ${s.id}. ${s.title}\n\nSource:\n${s.q.map((q) => `- ${q}`).join('\n')}\n\n${draft.questions.map((q, i) => `**${i + 1}. (${q.type}, ${q.topic}, checked: ${q.checked})** ${q.stem}\n${q.choices ? q.choices.map((x, j) => `   ${'ABCDE'[j]}) ${x}`).join('\n') : ''}\n\nAnswer: ${q.choices ? `${'ABCDE'[q.answer]}) ` : ''}${q.answerText}\n\n${q.steps.map((x) => `- ${x}`).join('\n')}\n\n- [ ] answer correct   - [ ] same topic and type   - [ ] not copied`).join('\n\n')}`);
    }
  } catch (e) { if (s.refuse && e.status === 422) { refused++; note = `Refused: ${e.message}`; } else note = `ERROR: ${e.message}`; if (e.data?.budget) { rows.push(`| ${s.id} | ${s.title} | stopped at the spending limit | | |`); break; } }
  const cost = spent() - before; most = Math.max(most, cost);
  rows.push(`| ${s.id} | ${s.title} | ${note} | $${cost.toFixed(3)} | ${Math.round((Date.now() - t0) / 1000)} s |`); console.log(s.id, note, `$${cost.toFixed(3)}`);
}
writeFileSync(join(dir, 'report.md'), `# Mock exam check, ${new Date().toISOString().slice(0, 10)}\n\n- Questions made: ${made} of ${wanted} asked for\n- Class read wrong: ${badClass}\n- Possible copies (pass: 0): ${copies}\n- Refused (pass: at least 9 of 10): ${refused} of ${samples.filter((s) => s.refuse).length}\n- Most one exam cost (pass: at most $1.00): $${most.toFixed(3)}\n- Total: $${spent().toFixed(2)}. These exams are short, so compare the cost per question: $${(spent() / Math.max(1, made)).toFixed(3)}\n- Answers correct (pass: at least 98%, and no exam with 2 wrong): check the boxes below\n- Same topic and type (pass: at least 95%): check the boxes below\n\n| # | Source | Result | Cost | Time |\n|---|---|---|---|---|\n${rows.join('\n')}\n\n${detail.join('\n\n')}\n`);
console.log(`Report: ${join(dir, 'report.md')}`);
