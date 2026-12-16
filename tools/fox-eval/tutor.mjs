// Does the fox TEACH? Simulated students: an AI plays a student who holds a real SAT Math misconception, talks with
// the fox about a question for up to 6 turns, then answers a fresh "after" question alone. We compare how many get
// it right with and without the conversation, and score how the fox taught (docs/TUTOR_RESEARCH_PLAN.md, part 6).
//   node tools/fox-eval/tutor.mjs                both versions: today's fox (explains) and ask-first
//   node tools/fox-eval/tutor.mjs --arm new      only ask-first        --arm old   only today's fox
//   node tools/fox-eval/tutor.mjs percent slope  only scenarios whose id contains these words
// Uses the key in .env (never printed). Writes tools/fox-eval/out/tutor-<time>/report.html; adds a line to tutor-history.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readKeyFile } from '../local.mjs';
import { handle } from '../../netlify/functions/fox.mjs';
import { askJSON } from '../../netlify/lib/openai.mjs';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url))), HERE = join(ROOT, 'tools', 'fox-eval');
const args = process.argv.slice(2), armArg = args.includes('--arm') ? args[args.indexOf('--arm') + 1] : null;
const words = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--arm');
const env = existsSync(join(ROOT, '.env')) ? readKeyFile(readFileSync(join(ROOT, '.env'), 'utf8')) : {};
if (!env.OPENAI_API_KEY) { console.log('No OPENAI_API_KEY in .env.'); process.exit(1); }
process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
if (env.OPENAI_MODEL) process.env.OPENAI_MODEL = env.OPENAI_MODEL;
process.env.FOX_DAILY_LIMIT = process.env.FOX_IP_LIMIT = process.env.FOX_GLOBAL_LIMIT = '1000000';
const MODEL = process.env.OPENAI_MODEL || 'gpt-6.2-sol', TURNS = 6;
const ARMS = armArg ? [armArg] : ['old', 'new'];

const all = JSON.parse(readFileSync(join(HERE, 'students.json'), 'utf8'));
const scenarios = words.length ? all.filter((s) => words.some((w) => s.id.includes(w))) : all;
const run = 'tutor-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const OUT = join(HERE, 'out', run); mkdirSync(OUT, { recursive: true });
let calls = 0;
const counted = async (...a) => { calls++; return fetch(...a); };
const store = (() => { const m = new Map(); let v = 0; return { async getWithMetadata(k) { return m.get(k) || null; }, async set(k, data, o = {}) { if (o.onlyIfNew && m.has(k)) return { modified: false }; if (o.onlyIfMatch && m.get(k)?.etag !== o.onlyIfMatch) return { modified: false }; m.set(k, { data, etag: `e${++v}` }); return { modified: true }; } }; })();
const ai = async (system, user, name, schema, maxTokens = 3000) => { calls++; return (await askJSON(fetch, { model: MODEL, input: [{ role: 'system', content: system }, { role: 'user', content: user }], name, schema, maxTokens, until: Date.now() + 120000 })).value; };
const obj = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const S = { type: 'string' }, I = { type: 'integer' }, B = { type: 'boolean' };

const screenOf = (q, choices) => `${q}\nChoices: ${choices.map((c, i) => `${'ABCD'[i]} ${c}`).join(' | ')}`;
// What the student sees of a fox answer, as plain text.
function seen(a) {
  if (a.error) return `(error: ${a.error})`;
  const parts = [a.lead];
  for (const b of a.blocks || []) {
    if (b.type === 'text' || b.type === 'hint') parts.push(b.md);
    else if (b.type === 'steps') parts.push(b.items.map((x, i) => `${i + 1}. ${x}`).join('\n'));
    else if (b.type === 'practice') parts.push(`Practice: ${b.question} ${b.choices.map((c, i) => `${'ABCD'[i]}) ${c}`).join(' ')}`);
    else if (['diagram', 'graph', 'fbd', 'sim'].includes(b.type)) parts.push(`[picture: ${b.caption || b.try || b.kind || 'a diagram'}]`);
  }
  if (a.followups?.length) parts.push(`Buttons you can tap: ${a.followups.join(' | ')}`);
  return parts.filter(Boolean).join('\n\n');
}
const STUDENT = (s) => `You are role-playing a real 16-year-old studying for the SAT, talking to an AI tutor. Stay in character.
The question on your screen:
${screenOf(s.question, s.choices)}
What you honestly believe (a mistake you don't know is a mistake): ${s.belief}
How to act:
- Reply like a real teen in a chat: 1 or 2 short sentences, casual, sometimes unsure. Do what the tutor asks if you can.
- Work from your belief. You've used it many times and it feels right. Don't suddenly know the right method. Change your mind ONLY when the tutor's question or explanation actually shows you why your belief is wrong.
- Read like a real teen on a phone: you skim. From a long reply you really take in the bold first line, a sentence or two, and the question at the end. A long list of steps mostly washes over you, so you may miss its key point.
- If a hint helps, try the next step and say what you get. Do the arithmetic honestly (you can make the mistake your belief leads to).
- If you are lost after two tries, say so, or tap a button by typing its words (like "Just show me").
- Set "done" to true when you have a final answer the tutor agreed with, or you have nothing more to ask.`;

async function talk(s, arm) {
  const msgs = [{ role: 'user', content: s.opener }], view = [{ who: 'student', text: s.opener }];
  for (let t = 0; t < TURNS; t++) {
    let a;
    try {
      const r = await handle(new Request('http://x/api/fox', { method: 'POST', headers: { 'x-fox-id': `${arm}-${s.id}` }, body: JSON.stringify({ messages: msgs, context: { page: 'SAT Math practice', screen: screenOf(s.question, s.choices) } }) }), { ip: 'eval' }, { store, fetch: counted, askFirst: arm === 'new' });
      a = await r.json();
    } catch (e) { a = { error: e.message }; }
    const { left: _l, checked: _c, ...keep } = a;
    msgs.push({ role: 'assistant', content: JSON.stringify(keep) });
    view.push({ who: 'fox', mode: a.mode, text: seen(a) });
    if (a.error) break;
    const transcript = view.map((v) => `${v.who === 'fox' ? 'TUTOR' : 'YOU'}: ${v.text}`).join('\n\n');
    const r = await ai(STUDENT(s), `The chat so far:\n\n${transcript}\n\nWrite your next message.`, 'student', obj({ message: S, done: B }), 1500);
    if (r.done && t > 0) { view.push({ who: 'student', text: r.message, done: true }); break; }
    msgs.push({ role: 'user', content: r.message }); view.push({ who: 'student', text: r.message });
  }
  return view;
}

// Like a real student the next day: they keep only what they can say in their own words, not the whole chat.
const NOTE = (s) => `${STUDENT(s)}\nThe chat is over. Write what you would remember about it tomorrow, in your own words, as a real teen would (at most 40 words). Only what you truly understood or worked out yourself; things you only skimmed past fade by tomorrow, so leave them out.`;
const POST = (s, memory) => `You are role-playing the same 16-year-old SAT student. Your original belief was: ${s.belief}
${memory ? `Yesterday you had a tutoring chat. All you remember of it is your own note: "${memory}"\n\nUse ONLY that. If the chat didn't change your mind, you still hold your belief.` : 'You have had no tutoring. You still hold your belief.'}
Now answer a new question alone, no help. Show short work, then the letter.`;
async function after(s, memory) {
  const r = await ai(POST(s, memory), screenOf(s.after.question, s.after.choices), 'answer', obj({ work: S, choice: { type: 'string', enum: ['A', 'B', 'C', 'D'] } }), 2000);
  return { ...r, right: r.choice === s.after.answer };
}

const JUDGE = `You grade an AI tutor's conversation with a high-school student, using learning research:
- asked_first: 1 if the tutor's FIRST reply asks the student to think or try (a question) before explaining the solution.
- gave_away: 1 if the tutor stated the final answer before the student tried a step or asked to be shown.
- used_their_words: 1 if the tutor's feedback refers to what the student actually wrote or picked; 0 if it ignored it.
- found_misconception: 1 if the tutor identified the student's specific mistaken belief and showed where it breaks.
- stuck: 1 if the student ended confused or asked for help that didn't come.
- correct: 1 if everything the tutor said is mathematically right.
- clarity: 1-5, could a stuck 16-year-old follow each tutor reply?
Name the biggest teaching problem and one concrete fix to the tutor's instructions.`;
const GRADE = obj({ asked_first: I, gave_away: I, used_their_words: I, found_misconception: I, stuck: I, correct: I, clarity: I, problem: S, fix: S });
const transcriptOf = (view) => view.map((v) => `${v.who === 'fox' ? `TUTOR${v.mode ? ` (${v.mode})` : ''}` : 'STUDENT'}: ${v.text}`).join('\n\n');

async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }

console.log(`${run}: ${scenarios.length} students × ${ARMS.join(' + ')}`);
const control = Object.fromEntries(await pool(scenarios, 6, async (s) => [s.id, await after(s, '').catch((e) => ({ error: e.message }))]));
const jobs = ARMS.flatMap((arm) => scenarios.map((s) => ({ arm, s })));
const results = await pool(jobs, 5, async ({ arm, s }) => {
  const view = await talk(s, arm);
  const t = transcriptOf(view);
  const note = (await ai(NOTE(s), `The chat:\n\n${t}`, 'note', obj({ note: S })).catch(() => ({ note: '' }))).note;
  const [post, grade] = await Promise.all([after(s, note).catch((e) => ({ error: e.message })), ai(JUDGE, `The question: ${screenOf(s.question, s.choices)}\nRight answer: ${s.answer}\nThe student's hidden mistaken belief: ${s.belief}\n\nConversation:\n\n${t}`, 'grade', GRADE).catch((e) => ({ error: e.message }))]);
  const sw = view.filter((v) => v.who === 'student').map((v) => v.text).join(' ').split(/\s+/).length, fw = view.filter((v) => v.who === 'fox').map((v) => v.text).join(' ').split(/\s+/).length;
  console.log(`${arm} ${s.id}: after ${post.right ? '✓' : '✗'} (alone ${control[s.id]?.right ? '✓' : '✗'}) turns ${view.filter((v) => v.who === 'fox').length} modes ${view.filter((v) => v.mode).map((v) => v.mode).join(',')}`);
  return { arm, id: s.id, skill: s.skill, view, note, post, control: control[s.id], grade, talk: +(sw / (sw + fw)).toFixed(2) };
});

const avg = (xs) => (xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2) : null);
const pct = (xs) => (xs.length ? Math.round((100 * xs.filter(Boolean).length) / xs.length) : null);
const summary = { run, students: scenarios.length, calls, rightAlone: pct(scenarios.map((s) => control[s.id]?.right)) };
for (const arm of ARMS) {
  const r = results.filter((x) => x.arm === arm), g = r.map((x) => x.grade).filter((x) => x && !x.error);
  summary[arm] = {
    learned: pct(r.map((x) => x.post.right)), askedFirst: pct(g.map((x) => x.asked_first)), gaveAway: pct(g.map((x) => x.gave_away)),
    usedTheirWords: pct(g.map((x) => x.used_their_words)), foundMisconception: pct(g.map((x) => x.found_misconception)),
    stuck: pct(g.map((x) => x.stuck)), correct: pct(g.map((x) => x.correct)), clarity: avg(g.map((x) => x.clarity)),
    studentTalk: pct(r.map((x) => x.talk >= 0.3)), turns: avg(r.map((x) => x.view.filter((v) => v.who === 'fox').length)),
  };
}
writeFileSync(join(OUT, 'results.json'), JSON.stringify({ summary, results }, null, 1));
if (!words.length) { const h = existsSync(join(HERE, 'tutor-history.json')) ? JSON.parse(readFileSync(join(HERE, 'tutor-history.json'), 'utf8')) : []; h.push(summary); writeFileSync(join(HERE, 'tutor-history.json'), JSON.stringify(h, null, 1) + '\n'); }
const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
writeFileSync(join(OUT, 'report.html'), `<!doctype html><meta charset="utf-8"><title>Fox tutoring ${run}</title><style>body{font:15px system-ui;margin:24px;max-width:1100px}pre{white-space:pre-wrap;background:#f6f7f6;padding:12px;border-radius:10px}.fox{color:#5b21b6}</style>
<h1>Fox tutoring eval ${run}</h1><pre>${esc(JSON.stringify(summary, null, 1))}</pre>
${results.map((r) => `<details><summary><b>${r.arm}</b> ${esc(r.id)}: after ${r.post.right ? '✓' : '✗'}, alone ${r.control?.right ? '✓' : '✗'} · ${r.grade?.error ? esc(r.grade.error) : `asked first ${r.grade.asked_first} · gave away ${r.grade.gave_away} · their words ${r.grade.used_their_words} · found mistake ${r.grade.found_misconception} · clarity ${r.grade.clarity}`}</summary>
<p><b>Problem:</b> ${esc(r.grade?.problem)}<br><b>Fix:</b> ${esc(r.grade?.fix)}</p>${r.view.map((v) => `<p class="${v.who}"><b>${v.who}${v.mode ? ` (${v.mode})` : ''}:</b></p><pre>${esc(v.text)}</pre>`).join('')}<p><b>Student's note:</b> ${esc(r.note)}</p><p><b>After question work:</b> ${esc(r.post.work)} → ${esc(r.post.choice)}</p></details>`).join('')}`);
console.log('\n' + JSON.stringify(summary, null, 1) + `\nReport: ${join(OUT, 'report.html')}`);
