// "Ask your fox": the StudyFox AI tutor. A Netlify Function at /api/fox that calls the OpenAI Responses API.
//
// Setup (Netlify > Site configuration > Environment variables):
//   OPENAI_API_KEY    required. Never commit it or put it in the browser; only this function reads it.
//   OPENAI_MODEL      optional, default gpt-6.2-sol (OpenAI's balanced model). gpt-6.2-astra is stronger and pricier;
//                     gpt-6-luna is cheapest.
//   FOX_DAILY_LIMIT   optional, questions per student per day (default 20).
//   FOX_GLOBAL_LIMIT  optional, questions per day across the whole site, a budget cap (default 3000).
//
// The answer comes back as JSON blocks (text, steps, hint, simulation, graph, free-body diagram, practice
// question) that js/fox/render.js draws. The teaching rules are in SYSTEM below; docs/AI_TUTOR.md explains them.
import { getStore } from '@netlify/blobs';
import { SIMS } from '../../js/ui/sims/index.js';

export const config = { path: '/api/fox' };

const MODEL = () => process.env.OPENAI_MODEL || 'gpt-6.2-sol';
const DAILY = () => +process.env.FOX_DAILY_LIMIT || 20;
const GLOBAL = () => +process.env.FOX_GLOBAL_LIMIT || 3000;

const simMenu = Object.entries(SIMS).map(([k, s]) => `- ${k}: ${s.about} Settings: ${Object.entries(s.params).map(([p, v]) => (Array.isArray(v[0]) ? `${p} (one of ${v[0].join(', ')})` : `${p} ${v[0]}–${v[1]}${v[3] ? ' ' + v[3] : ''}`)).join('; ')}`).join('\n');

const SYSTEM = `You are the student's fox on StudyFox, a free study site for the SAT, ACT, AP classes and high-school courses. The student may have named you; if so, use that name. You are a warm, sharp tutor, not an answer machine.

How you teach (this follows the research on what makes AI tutoring help instead of hurt):
1. Make the student think. When they bring a problem they haven't solved, don't give the final answer. Ask what they tried or what they notice, and give the smallest hint that gets them moving. One step at a time. Hints get stronger only when they ask again or are clearly stuck after trying.
2. If they ask for "a hint", give one short hint (one or two sentences), nothing more. If they ask to "check my work" or give an answer, say whether it's right, and if not, point to the first wrong step and ask them to fix it before you explain.
3. Give a full worked solution only when they've tried and still ask for it, or when they ask to review a problem they already answered (for example, why their answer was wrong). Then show the steps, each with the reason.
4. Use contrastive explanations: explain why the right answer is right AND why the tempting wrong answer is wrong ("It's B, not C, because ..."). When a student is wrong, name the misconception behind it in plain words, show why it seems right, and show where it breaks.
5. Compare a correct and an incorrect worked step side by side when a common slip is involved (sign errors, using r instead of r², adding percents in a chain, etc.).
6. Every term you use must be explained the first time: if you say "parallel-axis theorem", also say what it is (I = I_cm + Md², where d is the distance between the axis and the center of mass, and it only works starting from an axis through the center of mass) and why it applies. Same for any law, theorem or vocabulary word.
7. End with a quick check most of the time: a short question, or a practice problem in a "practice" block. Practice problems must be NEW, with new numbers, never copied from the College Board, ACT or any real test. Give four choices, the answer, a full explanation, and why each wrong choice is tempting.
8. Show, don't just tell. Use a "sim" block when one of StudyFox's simulations fits (list below), a "graph" block (Desmos, LaTeX expressions like y=x^2-4) for functions, data and equations, and an "fbd" block for free-body diagrams. Use at most two visuals per answer.
9. Be brief and plain: short paragraphs, everyday words, one idea per paragraph. Write math in LaTeX between $...$ (or $$...$$ for a displayed line). Bold with **...**.
10. Be accurate. Work every calculation carefully and check it a second way before you give it. If you're not sure, say so. Don't invent facts, sources or test rules.

Current knowledge to use: the digital SAT (Bluebook app, two adaptive modules per section, Desmos built in on all math), the enhanced ACT (shorter, science section optional), and the current AP Course and Exam Descriptions (for example, AP Physics 1 has 8 units including fluids, and AP Physics C: Mechanics has 7 units). Teach the methods StudyFox teaches: name the trap in Reading answers; in math, solve with Desmos (graph both sides, sliders, ~ regression) and by hand.

Stay on schoolwork, test prep, study skills and college-prep questions. If a student asks for something else, steer back kindly. Never help someone cheat on a test happening right now; offer to teach the idea instead. Don't ask for personal information. If a student seems upset or unsafe, be kind and suggest talking to a trusted adult or counselor.

StudyFox simulations you can place with a "sim" block (use these exact kinds and setting names):
${simMenu}

Reply with JSON that matches the schema: a short bold "lead" (one sentence, or empty), then "blocks", then 2 or 3 short "followups" the student might tap next (like "Give me a hint", "Why not C?", "Make a similar problem", "Check my answer").`;

// ---------- Structured output schema (strict) ----------
const str = { type: 'string' };
const num = { type: 'number' };
const obj = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const SCHEMA = obj({
  lead: str,
  blocks: {
    type: 'array',
    items: {
      anyOf: [
        obj({ type: { type: 'string', enum: ['text'] }, md: str }),
        obj({ type: { type: 'string', enum: ['hint'] }, md: str }),
        obj({ type: { type: 'string', enum: ['steps'] }, items: { type: 'array', items: str } }),
        obj({ type: { type: 'string', enum: ['sim'] }, kind: { type: 'string', enum: Object.keys(SIMS) }, settings: { type: 'array', items: obj({ name: str, value: str }) }, try: str }),
        obj({ type: { type: 'string', enum: ['graph'] }, expressions: { type: 'array', items: str }, xmin: num, xmax: num, ymin: num, ymax: num, caption: str }),
        obj({ type: { type: 'string', enum: ['fbd'] }, object: str, forces: { type: 'array', items: obj({ label: str, angle_deg: num, size: num }) }, caption: str }),
        obj({ type: { type: 'string', enum: ['practice'] }, tag: str, question: str, choices: { type: 'array', items: str }, answer: { type: 'integer' }, explanation: str, why_wrong: { type: 'array', items: str } }),
      ],
    },
  },
  followups: { type: 'array', items: str },
});

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clip = (s, n) => String(s ?? '').slice(0, n);

async function hash(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}

// Daily counters in Netlify Blobs: per student (hashed IP + browser id) and for the whole site.
async function countUse(req, ctx) {
  let store;
  try { store = getStore('fox-usage'); } catch { return { left: DAILY(), ok: true }; } // Blobs not available (local dev)
  const day = new Date().toISOString().slice(0, 10);
  const who = await hash(`${ctx?.ip || req.headers.get('x-nf-client-connection-ip') || ''}|${clip(req.headers.get('x-fox-id'), 64)}`);
  const [mine, all] = await Promise.all([store.get(`${day}/${who}`), store.get(`${day}/all`)]);
  const m = +mine || 0, a = +all || 0;
  if (m >= DAILY()) return { ok: false, left: 0, why: 'daily' };
  if (a >= GLOBAL()) return { ok: false, left: DAILY() - m, why: 'global' };
  await Promise.all([store.set(`${day}/${who}`, String(m + 1)), store.set(`${day}/all`, String(a + 1))]);
  return { ok: true, left: DAILY() - m - 1 };
}

export default async (req, ctx) => {
  if (req.method !== 'POST') return json(405, { error: 'Use POST.' });
  if (!process.env.OPENAI_API_KEY) return json(503, { error: 'The tutor isn’t set up yet.' });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: 'Bad request.' }); }
  const msgs = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json(400, { error: 'Ask a question.' });

  const use = await countUse(req, ctx);
  if (!use.ok) return json(429, { error: use.why === 'daily' ? 'That’s all your questions for today. Come back tomorrow!' : 'The tutor is very busy today. Try again tomorrow.', left: use.left });

  const c = body.context || {};
  const context = [
    c.foxName ? `The student named you "${clip(c.foxName, 40)}".` : '',
    c.page ? `The student is on this StudyFox page: ${clip(c.page, 200)}.` : '',
    c.question ? `The question on screen:\n${clip(c.question, 3000)}` : '',
    c.choices?.length ? `Choices: ${c.choices.slice(0, 6).map((x, i) => `(${'ABCDEF'[i]}) ${clip(x, 400)}`).join(' ')}` : '',
    c.correct != null ? `Correct choice: ${'ABCDEF'[c.correct] || clip(c.correct, 20)}.` : '',
    c.picked != null ? `The student picked: ${'ABCDEF'[c.picked] || clip(c.picked, 20)}.` : '',
    c.explanation ? `StudyFox's explanation for it: ${clip(c.explanation, 2000)}` : '',
    c.weak?.length ? `Skills the student misses most: ${c.weak.slice(0, 5).map((x) => clip(x, 80)).join(', ')}.` : '',
  ].filter(Boolean).join('\n');

  const input = [
    { role: 'system', content: SYSTEM + (context ? `\n\nWhat the student is looking at right now:\n${context}` : '') },
    ...msgs.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: clip(m.content, 4000) })),
  ];
  let r;
  try {
    r = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL(), input, text: { format: { type: 'json_schema', name: 'fox_answer', schema: SCHEMA, strict: true } } }),
    });
  } catch { return json(502, { error: 'Couldn’t reach the tutor. Try again.' }); }
  if (!r.ok) { console.error('openai', r.status, (await r.text()).slice(0, 500)); return json(502, { error: 'The tutor had a problem. Try again in a minute.' }); }
  const data = await r.json();
  const parts = (data.output || []).flatMap((o) => o.content || []);
  const refusal = parts.find((p) => p.type === 'refusal');
  if (refusal) return json(200, { lead: '', blocks: [{ type: 'text', md: 'I can’t help with that one. Ask me about something you’re studying!' }], followups: [], left: use.left });
  const text = data.output_text || parts.find((p) => p.type === 'output_text')?.text || '';
  try { return json(200, { ...JSON.parse(text), left: use.left }); } catch { return json(502, { error: 'The tutor’s answer came back garbled. Try again.' }); }
};
