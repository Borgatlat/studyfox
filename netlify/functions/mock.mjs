// Mock exams: a student uploads their own homework or past test and gets a new exam like it. A Netlify Function at
// /api/mock that calls the OpenAI Responses API. docs/MOCK_EXAMS.md has the design, limits and costs.
//
// Setup (Netlify > Site configuration > Environment variables):
//   OPENAI_API_KEY        required, the same key as the tutor. Never commit it.
//   MOCK_MONTHLY_BUDGET   optional, dollars a month for mock exams (default 25). Calls stop before passing it.
//   MOCK_MODEL            optional, default gpt-6.2-sol. If you change it, set the two prices to match:
//   MOCK_PRICE_IN, MOCK_PRICE_OUT   dollars per million tokens (default 2 and 10).
//
// Each step is a separate short call, so no pages are ever saved: status, read (pages in, outline out), again (a new
// exam from an old outline), start (uses the student's turn), write (3 questions at a time), giveback, report.
import { getStore } from '@netlify/blobs';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../js/config.js';
import { checkTyped, sameExpression, sameNumbers } from '../../js/mock-math.js';
import { BATCH, CLASSES, FRIENDS, MAX_PAGES, MAX_Q } from '../../js/mock-rules.js';
import { recompute } from '../lib/calc.mjs';
import { change, take } from '../lib/limits.mjs';
import { READ, READ_SYS, WRITE, WRITE_SYS, SOLVE, SOLVE_SYS, REVIEW, REVIEW_SYS } from '../lib/mock-prompts.mjs';
import { askJSON } from '../lib/openai.mjs';

export const config = { path: '/api/mock' };

const MODEL = () => process.env.MOCK_MODEL || 'gpt-6.2-sol';
const PRICE = () => [+process.env.MOCK_PRICE_IN || 2, +process.env.MOCK_PRICE_OUT || 10];
const BUDGET = () => Math.round((+process.env.MOCK_MONTHLY_BUDGET || 25) * 1e6); // counted in millionths of a dollar
const READS_A_DAY = 3, REPORTS_A_DAY = 10, MAX_CHARS = 5.6e6, MAX_READ_TOKENS = 30000;
const READ_OUT = 9000, WRITE_IN = 12000, WRITE_OUT = 8000, SOLVE_IN = 4000, SOLVE_OUT = 3000;

// ---------- Small helpers ----------
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clip = (s, n) => String(s ?? '').slice(0, n);
const list = (x) => (Array.isArray(x) ? x : []);
const within = (n, lo, hi, d) => (Number.isFinite(+n) ? Math.min(hi, Math.max(lo, Math.round(+n))) : d);
const today = () => new Date().toISOString().slice(0, 10);
class Stop extends Error { constructor(status, error, extra) { super(error); this.status = status; this.extra = extra; } }

async function hmac(text) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(`mock:${process.env.OPENAI_API_KEY}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(text)))].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
}
// A signed note that ties later calls to one exam, so nobody can ask for questions without using a turn.
const sign = async (o) => { const b = btoa(JSON.stringify({ ...o, exp: Date.now() + 864e5 })); return `${b}.${await hmac(b)}`; };
async function open(ticket, user, kind) {
  const [b, s] = clip(ticket, 600).split('.');
  let o = null;
  if (b && s === await hmac(b)) try { o = JSON.parse(atob(b)); } catch { /* not ours */ }
  if (!o || o.u !== user || o.k !== kind || o.exp < Date.now()) throw new Stop(410, 'This exam setup expired. Start a new one.', { expired: true });
  return o;
}

// The signed-in student, from their Supabase session: a scrambled id, and how to ask how many friends joined.
async function student(req, doFetch) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /i, '');
  if (!token) throw new Stop(401, 'Sign in to make mock exams.');
  const headers = { apikey: SUPABASE_ANON_KEY, authorization: `Bearer ${token}`, 'content-type': 'application/json' };
  const r = await doFetch(`${SUPABASE_URL}/auth/v1/user`, { headers, signal: AbortSignal.timeout(5000) });
  const u = r.ok ? await r.json() : null;
  if (!u?.id) throw new Stop(401, 'Sign in again to make mock exams.');
  return {
    id: await hmac(`user|${u.id}`),
    async friends() {
      const f = await doFetch(`${SUPABASE_URL}/rest/v1/rpc/my_member`, { method: 'POST', headers, body: '{}', signal: AbortSignal.timeout(5000) });
      if (!f.ok) throw new Error(`my_member ${f.status}`);
      return +(await f.json())?.[0]?.referrals || 0;
    },
  };
}

const value = async (store, key) => (await store.getWithMetadata(key, { consistency: 'strong' }))?.data;
const count = async (store, key) => +(await value(store, key)) || 0;
const week = () => Math.floor((Date.now() / 864e5 + 3) / 7); // weeks start on Monday (UTC)
const moneyKey = () => `money/${today().slice(0, 7)}`;
const NO_MONEY = 'Mock exams have used this month’s budget. They’ll be back on the 1st.';

// 1 free exam, then 3 friends must join, then 1 a week.
async function access(store, me) {
  if (!(await count(store, `free/${me.id}`))) return { state: 'free', slot: `free/${me.id}` };
  const friends = await me.friends();
  if (friends < FRIENDS) return { state: 'locked', friends };
  const w = week(), slot = `week/${w}/${me.id}`;
  if (await count(store, slot)) return { state: 'wait', friends, next: new Date(((w + 1) * 7 - 3) * 864e5).toISOString().slice(0, 10) };
  return { state: 'ready', friends, slot };
}
function mustHave(a) {
  const access = { state: a.state, friends: a.friends ?? null, next: a.next || null };
  if (a.state === 'locked') throw new Stop(403, `You’ve used your free exam. More unlock when ${FRIENDS} friends join.`, { access });
  if (a.state === 'wait') throw new Stop(429, 'You’ve made your exam for this week.', { access });
  return a;
}

// Sets aside the most a step could cost, then swaps in what it did cost. A call whose cost is unknown stays at the most.
async function paid(store, most, run) {
  const key = moneyKey(), hold = Math.ceil(most), [pin, pout] = PRICE();
  if (!(await change(store, key, hold, BUDGET())).ok) throw new Stop(503, NO_MONEY, { budget: true });
  let spent = 0;
  const bill = (u, max) => { spent += u ? (u.input_tokens || 0) * pin + (u.output_tokens || 0) * pout : max; };
  try { return await run(bill); } finally {
    const real = Math.ceil(spent);
    if (real !== hold) await change(store, key, real - hold).catch((e) => console.error('budget', e.message));
  }
}
const most = (inMax, outMax) => { const [pin, pout] = PRICE(); return inMax * pin + outMax * pout; };
async function call(doFetch, bill, { inMax, ...o }) {
  const max = most(inMax, o.maxTokens);
  try { const r = await askJSON(doFetch, { model: MODEL(), ...o }); bill(r.usage, max); return r; } catch (e) {
    if (e.usage) bill(e.usage, max); else if (!e.status) bill(null, max); // a timeout may still be charged; a refused request isn't
    throw e;
  }
}

// ---------- Read the pages ----------
const isPdf = (p) => p.startsWith('data:application/pdf;base64,');
const isImage = (p) => /^data:image\/(jpeg|png|webp);base64,/.test(p.slice(0, 40));
const OTHER = 'Mock exams work for math (Algebra 1 to Calculus) and physics right now. Other subjects are coming soon.';
const NO = {
  unreadable: 'We couldn’t read these pages. Try again with more light and the whole page in the frame.',
  wrong_subject: OTHER,
  live_test: 'This looks like a current or take-home test, so we can’t use it. Try homework or a test you’ve already got back.',
  not_schoolwork: 'We couldn’t find homework or a test on these pages.',
};

async function read(body, me, store, doFetch, t0) {
  if (body.mine !== true) throw new Stop(400, 'Confirm that you’re allowed to use this and that it isn’t a current test.');
  const pages = list(body.pages);
  if (!pages.length || pages.length > MAX_PAGES || !pages.every((p) => typeof p === 'string' && (isPdf(p) || isImage(p))) || (pages.length > 1 && pages.some(isPdf))) throw new Stop(400, `Use up to ${MAX_PAGES} photos (JPG or PNG) or one PDF.`);
  if (pages.reduce((n, p) => n + p.length, 0) > MAX_CHARS) throw new Stop(413, 'Those pages are too big. Use fewer pages or a smaller PDF (up to about 4 MB).');
  mustHave(await access(store, me));
  const day = await take(store, [{ name: 'reads', key: `${today()}/reads/${me.id}`, limit: READS_A_DAY }]);
  if (!day.ok) throw new Stop(429, `You can upload ${READS_A_DAY} times a day. Try again tomorrow.`);
  const input = [
    { role: 'system', content: READ_SYS },
    { role: 'user', content: [{ type: 'input_text', text: 'The pages:' }, ...pages.map((p) => (isPdf(p) ? { type: 'input_file', filename: 'pages.pdf', file_data: p } : { type: 'input_image', image_url: p, detail: 'high' }))] },
  ];
  // Count first, so a long PDF is turned away before it costs anything.
  let tokens = null;
  try {
    const c = await doFetch('https://api.openai.com/v1/responses/input_tokens', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: MODEL(), input }) });
    if (c.ok) tokens = +(await c.json()).input_tokens || null; else console.error('count', c.status);
  } catch (e) { console.error('count', e.message); }
  if (tokens > MAX_READ_TOKENS || (tokens == null && pages.some(isPdf))) {
    await day.refund();
    throw new Stop(413, tokens == null ? 'We couldn’t check that PDF. Try photos of the pages instead.' : `That’s too long. Use up to ${MAX_PAGES} pages.`);
  }
  let r;
  try {
    r = await paid(store, most(MAX_READ_TOKENS, READ_OUT), (bill) => call(doFetch, bill, { input, name: 'outline', schema: READ, maxTokens: READ_OUT, inMax: MAX_READ_TOKENS, until: t0 + 52000 }));
  } catch (e) {
    if (e instanceof Stop) { await day.refund(); throw e; }
    console.error('read', e.message);
    throw new Stop(502, 'We couldn’t read that. Your exam wasn’t used. Try again, with fewer pages if you can.');
  }
  if (r.refusal) throw new Stop(422, 'We can’t make an exam from that.');
  const v = r.value, qs = list(v.questions);
  const no = NO[v.status] || (!CLASSES.includes(v.class) ? OTHER : !qs.length ? 'We couldn’t find any questions on these pages.' : '');
  if (no) throw new Stop(422, no);
  return {
    outline: { class: v.class, unit: clip(v.unit, 80), minutes: within(v.minutes, 0, 240, 0), badPages: list(v.unreadable_pages).filter((n) => n >= 1 && n <= pages.length), items: qs.slice(0, MAX_Q).map(item) },
    ticket: await sign({ k: 'read', u: me.id, id: crypto.randomUUID() }),
  };
}
// One outline entry. It comes back from the browser later, so it's cleaned every time.
const item = (q) => ({ type: ['mc', 'short', 'free'].includes(q?.type) ? q.type : 'mc', topic: clip(q?.topic, 50), skill: clip(q?.skill, 160), difficulty: within(q?.difficulty, 1, 3, 2), points: within(q?.points, 1, 20, 1), choices: within(q?.choices, 2, 5, 4), pattern: clip(q?.pattern, 600) });

// ---------- Start: use the student's turn ----------
async function start(body, me, store) {
  const t = await open(body.ticket, me.id, 'read'), exam = `exam/${t.id}`;
  if ((await count(store, moneyKey())) + 1e6 > BUDGET()) throw new Stop(503, NO_MONEY, { budget: true }); // room for a whole exam
  if (await count(store, `${exam}/closed`)) throw new Stop(410, 'This exam was already closed. Start a new one.', { expired: true });
  if (!(await value(store, `${exam}/slot`))) { // not counted yet (a lost reply can ask again)
    const slot = mustHave(await access(store, me)).slot;
    const r = await take(store, [{ name: 'slot', key: slot, limit: 1 }]);
    if (!r.ok) throw new Stop(429, 'You’re already making an exam in another tab or on another device.');
    try { await store.set(`${exam}/slot`, slot); } catch (e) { await r.refund(); throw e; }
  }
  return { go: await sign({ k: 'go', u: me.id, id: t.id, n: within(body.n, 1, MAX_Q, 10) }) };
}

// ---------- Write up to 3 questions, then solve each one again ----------
async function write(body, me, store, doFetch, t0) {
  const t = await open(body.go, me.id, 'go'), exam = `exam/${t.id}`;
  const slots = list(body.slots).slice(0, BATCH).map((s) => ({ slot: within(s?.slot, 1, MAX_Q, 1), ...item(s) }));
  if (!slots.length || new Set(slots.map((s) => s.slot)).size !== slots.length || !CLASSES.includes(body.class)) throw new Stop(400, 'Bad request.');
  if (await count(store, `${exam}/closed`)) throw new Stop(410, 'This exam was already closed.', { expired: true });
  const turn = await take(store, [{ name: 'calls', key: `${exam}/calls`, limit: Math.ceil(t.n / BATCH) + 5 }]);
  if (!turn.ok) throw new Stop(429, 'No more tries for this exam.', { done: true });
  const until = t0 + 52000;
  const level = { Easier: 'Make every question a little easier than its slot says.', Harder: 'Make every question clearly harder than its slot says: one more step or a less direct setup.' }[body.diff] || 'Match each slot’s difficulty.';
  const used = list(body.used).slice(-MAX_Q).map((x) => clip(x, 140)).join('\n');
  let good = [];
  try {
    good = await paid(store, most(WRITE_IN, WRITE_OUT) + slots.length * most(SOLVE_IN, SOLVE_OUT), async (bill) => {
      const r = await call(doFetch, bill, {
        input: [{ role: 'system', content: WRITE_SYS }, { role: 'user', content: `Class: ${body.class}. ${level}\n<slots>\n${JSON.stringify(slots)}\n</slots>\n<already_used>\n${used}\n</already_used>\nDon't repeat a situation or set of numbers from already_used.` }],
        name: 'questions', schema: WRITE, maxTokens: WRITE_OUT, inMax: WRITE_IN, until: t0 + 34000,
      });
      if (r.refusal) return [];
      const ready = slots.map((s) => { const q = list(r.value.questions).find((x) => x.slot === s.slot); return q && shape(q, s); }).filter(Boolean);
      return (await Promise.all(ready.map((q) => verify(q, doFetch, bill, until)))).filter(Boolean);
    });
  } catch (e) {
    if (e instanceof Stop) { await turn.refund(); throw e; }
    console.error('write', e.message); // the page asks again for what's missing
  }
  if (good.length) await change(store, `${exam}/good`, good.length);
  return { questions: good };
}

/** Check a written question's shape and arithmetic. null if it can't be used. */
export function shape(q, s) {
  const bad = (why) => { console.error('dropped:', why); return null; };
  const t = (x, n = 1500) => clip(x, n).trim();
  const out = { slot: s.slot, type: s.type, topic: t(s.topic, 50) || t(q.topic, 50), difficulty: s.difficulty, points: s.points, stem: t(q.stem, 3000), answerText: t(q.answer_text, 800), steps: list(q.steps).slice(0, 14).map((x) => t(x)), mistake: t(q.common_mistake, 400), hints: list(q.hints).slice(0, 3).map((x) => t(x, 500)), grade: q.grade };
  if (q.type !== s.type || !out.stem || !out.steps.length) return bad('type or text');
  if (s.type === 'mc') {
    const c = list(q.choices).map((x) => t(x, 400));
    if (q.grade !== 'choice' || c.length < 2 || c.length > 5 || new Set(c).size !== c.length || !Number.isInteger(q.answer) || !c[q.answer]) return bad('choices');
    out.choices = c; out.answer = q.answer; out.answerText = c[q.answer];
    out.why = c.map((_, i) => (i === q.answer ? '' : t(q.why_wrong?.[i], 400)));
  } else {
    if (!['number', 'expression', 'self'].includes(q.grade) || !out.answerText) return bad('grade');
    if (q.grade === 'number') {
      out.values = list(q.values).filter(Number.isFinite).slice(0, 6); out.ordered = !!q.ordered; out.units = t(q.units, 20);
      if (!out.values.length) return bad('values');
    }
    if (q.grade === 'expression') { out.expression = t(q.expression, 200); if (checkTyped(out, out.expression) !== true) return bad('expression'); }
    out.guide = list(q.point_guide).slice(0, 8).map((g) => ({ points: within(g?.points, 1, 20, 1), what: t(g?.what, 300) }));
    if (!out.guide.length || out.guide.reduce((n, g) => n + g.points, 0) !== s.points) out.guide = [{ points: s.points, what: 'Right answer, with the work shown' }];
  }
  if (recompute(q.checks).bad.length) return bad('arithmetic');
  return out;
}

/** Solve it again without the answer. Free response that code can't compare gets a careful second read instead. */
async function verify(q, doFetch, bill, until) {
  const ask = (name, schema, sys, user) => call(doFetch, bill, { name, schema, maxTokens: SOLVE_OUT, inMax: SOLVE_IN, until, input: [{ role: 'system', content: sys }, { role: 'user', content: user }] });
  try {
    if (q.grade === 'self') {
      const r = await ask('review', REVIEW, REVIEW_SYS, `Question:\n${q.stem}\n\nFinal answer:\n${q.answerText}\n\nSolution:\n${q.steps.join('\n')}`);
      return r.value?.correct ? { ...q, checked: 'read' } : null;
    }
    const how = q.choices ? q.choices.map((c, i) => `${i}: ${c}`).join('\n') : q.grade === 'number' ? `Answer with ${q.ordered ? 'an ordered list of numbers' : 'a number, or all the numbers'}${q.units ? `, in ${q.units}` : ''}.` : 'Answer with an expression.';
    const v = (await ask('solution', SOLVE, SOLVE_SYS, `${q.stem}\n\n${how}`)).value;
    const same = v && (q.grade === 'choice' ? v.answer === q.answer : q.grade === 'number' ? sameNumbers(list(v.values), q.values, q.ordered) : sameExpression(v.expression, q.expression));
    if (!same) console.error('dropped: the second solve disagreed');
    return same ? { ...q, checked: 'twice' } : null;
  } catch (e) { console.error('verify', e.message); return null; }
}

// ---------- Nothing usable came out: give the turn back (once) ----------
async function giveback(body, me, store) {
  const t = await open(body.go, me.id, 'go'), exam = `exam/${t.id}`;
  if (!(await count(store, `${exam}/calls`)) || await count(store, `${exam}/good`)) return { ok: false };
  if (!(await take(store, [{ name: 'closed', key: `${exam}/closed`, limit: 1 }])).ok) return { ok: false };
  const slot = await value(store, `${exam}/slot`);
  if (slot) await change(store, slot, -1);
  return { ok: true };
}

// "Report a problem": the question and the reason, with no name, email or account id. Read them in Netlify > Blobs > mock-exams.
async function report(body, me, store) {
  const ok = await take(store, [{ name: 'reports', key: `${today()}/reports/${me.id}`, limit: REPORTS_A_DAY }]);
  if (!ok.ok) throw new Stop(429, 'That’s the most reports for one day. Thank you!');
  const q = body.question || {};
  await store.set(`reports/${new Date().toISOString()}-${crypto.randomUUID().slice(0, 6)}`, JSON.stringify({ reason: clip(body.reason, 60), class: clip(body.class, 40), stem: clip(q.stem, 3000), choices: list(q.choices).slice(0, 5).map((c) => clip(c, 400)), answer: clip(q.answerText, 800), steps: list(q.steps).slice(0, 14).map((s) => clip(s, 1500)) }));
  return { ok: true };
}

/** deps (store, fetch) are only passed by tests and tools/check-mock-exams.mjs. */
export async function handle(req, deps = {}) {
  if (req.method !== 'POST') return json(405, { error: 'Use POST.' });
  if (!process.env.OPENAI_API_KEY) return json(503, { error: 'Mock exams aren’t set up yet.' });
  const t0 = Date.now(), doFetch = deps.fetch || fetch;
  let body;
  try { body = await req.json(); } catch { return json(400, { error: 'Bad request.' }); }
  try {
    const me = await student(req, doFetch), store = deps.store || getStore('mock-exams');
    switch (body?.action) {
      case 'status': { const a = await access(store, me); return json(200, { access: { state: a.state, friends: a.friends ?? null, next: a.next || null }, budget: (await count(store, moneyKey())) + 1e6 <= BUDGET() }); }
      case 'read': return json(200, await read(body, me, store, doFetch, t0));
      case 'again': mustHave(await access(store, me)); return json(200, { ticket: await sign({ k: 'read', u: me.id, id: crypto.randomUUID() }) });
      case 'start': return json(200, await start(body, me, store));
      case 'write': return json(200, await write(body, me, store, doFetch, t0));
      case 'giveback': return json(200, await giveback(body, me, store));
      case 'report': return json(200, await report(body, me, store));
      default: return json(400, { error: 'Bad request.' });
    }
  } catch (e) {
    if (e instanceof Stop) return json(e.status, { error: e.message, ...e.extra });
    console.error('mock', e.message); // counters or sign-in are down: say no, instead of risking an unlimited bill
    return json(503, { error: 'Mock exams are taking a break. Try again in a few minutes.' });
  }
}

export default (req) => handle(req);
