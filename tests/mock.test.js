// Mock exams with a pretend OpenAI, Supabase and counters. No key and no network are used.
import assert from 'node:assert/strict';
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { checkTyped, readNumbers, sameExpression, evaluate } = await import('../js/mock-math.js');
const M = await import('../js/mock.js');
const { store } = await import('../js/store.js');
const { handle, shape } = await import('../netlify/functions/mock.mjs');
const { demoCall } = await import('../js/mock-demo.js');

console.error = () => {};
const fails = [];
async function test(name, fn) { try { await fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }

// ---------- Fakes ----------
function blobs({ broken = false } = {}) {
  const m = new Map(); let v = 0;
  return {
    m, n: (k) => +[...m].find(([x]) => x.startsWith(k))?.[1].data || 0,
    async getWithMetadata(k) { if (broken) throw new Error('down'); await null; return m.has(k) ? { ...m.get(k) } : null; },
    async set(k, data, o = {}) { await null; if ((o.onlyIfNew && m.has(k)) || (o.onlyIfMatch && m.get(k)?.etag !== o.onlyIfMatch)) return { modified: false }; m.set(k, { data, etag: `e${++v}` }); return { modified: true }; },
  };
}
const ITEM = { type: 'mc', topic: 'Lines', skill: 's', difficulty: 1, points: 1, choices: 4, pattern: 'p' };
const outline = (o = {}) => ({ status: 'ok', class: 'Algebra 1', unit: 'Unit 1', minutes: 30, unreadable_pages: [], questions: [ITEM, { ...ITEM, type: 'short', points: 3 }], ...o });
const written = (slot, o = {}) => ({ slot, type: 'mc', topic: 'Lines', stem: `What is $${slot}+1$?`, choices: ['1', String(slot + 1), 'x', 'y'], answer: 1, why_wrong: ['a', '', 'b', 'c'], grade: 'choice', values: [], ordered: false, expression: '', units: '', answer_text: '', steps: ['Add.'], common_mistake: 'm', hints: ['h'], point_guide: [], checks: [{ expression: `${slot}+1`, result: slot + 1 }], ...o });
// A pretend network. AI replies by schema name; ai[name] can be a value, or a function of the request.
function net({ user = 'u1', friends = 0, tokens = 5000, usage = { input_tokens: 1000, output_tokens: 1000 }, ...ai } = {}) {
  const sent = [];
  const f = async (url, init) => {
    if (url.includes('/auth/v1/user')) return user ? Response.json({ id: user }) : new Response('{}', { status: 401 });
    if (url.includes('/rpc/my_member')) return Response.json([{ referrals: friends }]);
    if (url.includes('input_tokens')) return tokens == null ? new Response('', { status: 500 }) : Response.json({ input_tokens: tokens });
    const body = JSON.parse(init.body), name = body.text.format.name; sent.push({ name, body });
    const base = { outline: outline(), questions: (b) => ({ questions: JSON.parse(/<slots>\n(.*)\n<\/slots>/.exec(b.input[1].content)[1]).map((s) => written(s.slot)) }), solution: { working: '', answer: 1, values: [], expression: '' }, review: { problems: '', correct: true } };
    let r = name in ai ? ai[name] : base[name]; if (typeof r === 'function') r = r(body);
    return Response.json({ status: 'completed', usage, output: [{ content: [{ type: 'output_text', text: JSON.stringify(r) }] }] });
  };
  f.sent = sent; return f;
}
async function post(s, f, body, token = 't') { const r = await handle(new Request('http://x/api/mock', { method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {}, body: JSON.stringify(body) }), { store: s, fetch: f }); return { status: r.status, ...(await r.json()) }; }
const JPG = 'data:image/jpeg;base64,AAAA', PDF = 'data:application/pdf;base64,AAAA';
const readIt = (s, f, o) => post(s, f, { action: 'read', mine: true, pages: [JPG], ...o });
async function begin(s, f, n = 6) { const r = await readIt(s, f); return post(s, f, { action: 'start', ticket: r.ticket, n }); }
const slots = (...n) => n.map((slot) => ({ slot, ...ITEM }));

console.log('Typed answers');
await test('reads numbers however they’re typed', () => {
  for (const [q, ok, no] of [
    [{ values: [2, -3] }, ['2, -3', 'x = -3 or x = 2', 'x=2, x=−3'], ['2', '2, 3', '2, -3, 4']],
    [{ values: [2 + Math.sqrt(5), 2 - Math.sqrt(5)] }, ['2 ± √5', '2+/-sqrt(5)', '4.24, -0.236', 'x = 2+sqrt(5), 2-sqrt(5)'], ['2+√5', '2 ± √6']],
    [{ values: [7.347], units: 'm' }, ['7.3 m', '7.35', 'about 7.35 m'], ['1.22', '-7.35', '7.5 m']],
    [{ values: [20], units: 'm/s^2' }, ['20 m/s²', '19.98', '20'], ['21', '19']],
    [{ values: [3, 4], ordered: true }, ['(3, 4)', '3,4'], ['(4, 3)']],
    [{ values: [1200] }, ['1,200', '1200'], ['1201']], [{ values: [0.75] }, ['3/4', '.75'], ['4/3']],
  ]) {
    for (const t of ok) assert.equal(checkTyped({ grade: 'number', ...q }, t), true, `${t} should be right for ${q.values}`);
    for (const t of no) assert.equal(checkTyped({ grade: 'number', ...q }, t), false, `${t} should be wrong for ${q.values}`);
  }
});
await test('what it can’t read is left to the student, and blank is wrong', () => { const q = { grade: 'number', values: [10], units: 'm' }; assert.equal(checkTyped(q, '10 meters'), null); assert.equal(checkTyped(q, '  '), false); assert.equal(checkTyped({ grade: 'self' }, 'because'), null); });
await test('equal expressions match, others don’t, and nothing runs as code', () => {
  assert.ok(sameExpression('y = 2(x+1)', '2x+2')); assert.ok(sameExpression('(x+3)²−4', 'x^2+6*x+5')); assert.ok(!sameExpression('2(x+1)', '2x+1')); assert.ok(!sameExpression('', 'x'));
  for (const s of ['constructor', 'process.exit()', '__proto__', '('.repeat(150), '1;2']) assert.throws(() => evaluate(s, {}), undefined, s);
  assert.equal(readNumbers('alert(1)'), null);
});

console.log('Server');
delete process.env.OPENAI_API_KEY;
await test('says it isn’t set up without a key', async () => assert.equal((await post(blobs(), net(), { action: 'status' })).status, 503));
process.env.OPENAI_API_KEY = 'not-a-real-key';
await test('needs a real sign-in', async () => { assert.equal((await post(blobs(), net(), { action: 'status' }, '')).status, 401); assert.equal((await post(blobs(), net({ user: null }), { action: 'status' })).status, 401); });
await test('stops when counting is down', async () => { const f = net(); assert.equal((await readIt(blobs({ broken: true }), f)).status, 503); assert.equal(f.sent.length, 0); });
await test('needs the promise, and only takes photos or one PDF, up to 5 pages', async () => {
  const f = net();
  for (const o of [{ mine: false }, { pages: [] }, { pages: Array(6).fill(JPG) }, { pages: [PDF, PDF] }, { pages: [PDF, JPG] }, { pages: ['data:text/html;base64,AA'] }, { pages: ['https://x.com/a.jpg'] }, { pages: [5] }]) assert.equal((await readIt(blobs(), f, o)).status, 400, JSON.stringify(o));
  assert.equal((await readIt(blobs(), f, { pages: [JPG + 'A'.repeat(5.7e6)] })).status, 413); assert.equal(f.sent.length, 0);
});
await test('a long PDF is turned away before it costs anything, and so is one it can’t count', async () => {
  for (const tokens of [90000, null]) { const s = blobs(), f = net({ tokens }); assert.equal((await readIt(s, f, { pages: [PDF] })).status, 413); assert.equal(f.sent.length, 0); assert.equal(s.n('money/'), 0); }
  assert.equal((await readIt(blobs(), net({ tokens: null }))).status, 200); // photos have a known size
});
await test('live tests, other subjects and unreadable pages are refused without using the turn', async () => {
  for (const o of [{ status: 'live_test' }, { status: 'wrong_subject' }, { status: 'unreadable' }, { class: 'Other' }, { questions: [] }]) { const s = blobs(); assert.equal((await readIt(s, net({ outline: outline(o) }))).status, 422); assert.equal((await post(s, net(), { action: 'status' })).access.state, 'free'); }
});
await test('pages go to OpenAI with store off, and are never saved by us', async () => {
  const s = blobs(), f = net(), page = JPG + 'SECRETPAGE'; await readIt(s, f, { pages: [page] });
  assert.equal(f.sent[0].body.store, false); assert.ok(JSON.stringify(f.sent[0].body).includes('SECRETPAGE')); assert.ok(!JSON.stringify([...s.m]).includes('SECRETPAGE'));
});
await test('one free exam, then 3 friends, then one a week', async () => {
  const s = blobs(); assert.ok((await begin(s, net())).go);
  assert.equal((await post(s, net({ friends: 2 }), { action: 'status' })).access.state, 'locked');
  assert.equal((await readIt(s, net({ friends: 2 }))).status, 403); assert.equal((await post(s, net({ friends: 2 }), { action: 'again' })).status, 403);
  assert.equal((await post(s, net({ friends: 3 }), { action: 'status' })).access.state, 'ready'); assert.ok((await begin(s, net({ friends: 3 }))).go);
  const w = (await post(s, net({ friends: 3 }), { action: 'status' })).access; assert.equal(w.state, 'wait'); assert.equal(new Date(`${w.next}T00:00Z`).getUTCDay(), 1); assert.ok(new Date(w.next) > new Date());
  assert.equal((await post(s, net({ user: 'u2' }), { action: 'status' })).access.state, 'free');
});
await test('two starts at once use one turn, and starting the same exam twice doesn’t use two', async () => {
  const s = blobs(), f = net(), a = await readIt(s, f), b = await readIt(s, f);
  const r = await Promise.all([a, b].map((x) => post(s, f, { action: 'start', ticket: x.ticket, n: 3 })));
  assert.equal(r.filter((x) => x.go).length, 1);
  const won = r[0].go ? a : b; assert.ok((await post(s, f, { action: 'start', ticket: won.ticket, n: 3 })).go); assert.equal(s.n('free/'), 1);
});
await test('3 uploads a day', async () => { const s = blobs(), f = net(); for (let i = 0; i < 3; i++) assert.equal((await readIt(s, f)).status, 200); assert.equal((await readIt(s, f)).status, 429); });
await test('writing needs a signed ticket for that student', async () => {
  const s = blobs(), f = net(), { go } = await begin(s, f), w = (go, n = f) => post(s, n, { action: 'write', go, class: 'Algebra 1', slots: slots(1) });
  assert.equal((await w(go)).questions.length, 1); assert.equal((await w(go, net({ user: 'u2' }))).status, 410);
  assert.equal((await w('x.y')).status, 410); assert.equal((await w(`${go.slice(0, 20)}A${go.slice(21)}`)).status, 410); assert.equal((await w((await readIt(s, net({ user: 'u3' }))).ticket, net({ user: 'u3' }))).status, 410);
});
await test('a question is dropped when the second solve disagrees, or its arithmetic or choices are wrong', async () => {
  const s = blobs(), { go } = await begin(s, net()), w = async (o) => (await post(s, net(o), { action: 'write', go, class: 'Algebra 1', slots: slots(1) })).questions.length;
  assert.equal(await w({}), 1); assert.equal(await w({ solution: { working: '', answer: 2, values: [], expression: '' } }), 0);
  assert.equal(await w({ questions: { questions: [written(1, { checks: [{ expression: '1+1', result: 3 }] })] } }), 0);
  assert.equal(await w({ questions: { questions: [written(1, { choices: ['2', '2', '3', '4'] })] } }), 0);
  assert.equal(await w({ questions: { questions: [written(9)] } }), 0);
});
await test('the second solve never sees the answer', async () => { const s = blobs(), f = net(), { go } = await begin(s, f); await post(s, f, { action: 'write', go, class: 'Algebra 1', slots: slots(1) }); const t = JSON.stringify(f.sent.at(-1).body.input); assert.equal(f.sent.at(-1).name, 'solution'); assert.ok(!t.includes('Add.') && !t.includes('why_wrong')); });
await test('free response and short answers keep their type and get a point guide that adds up', () => {
  const free = shape(written(1, { type: 'free', grade: 'self', answer: -1, choices: [], answer_text: 'a', point_guide: [{ points: 2, what: 'x' }, { points: 4, what: 'y' }], checks: [] }), { ...ITEM, slot: 1, type: 'free', points: 6 });
  assert.equal(free.guide.length, 2); const off = shape(written(1, { type: 'short', grade: 'number', values: [4], answer_text: '4', point_guide: [{ points: 9, what: 'x' }] }), { ...ITEM, slot: 1, type: 'short', points: 3 }); assert.deepEqual(off.guide.map((g) => g.points), [3]);
  assert.equal(shape(written(1), { ...ITEM, slot: 1, type: 'free' }), null);
  assert.equal(shape(written(1, { type: 'short', grade: 'number', values: [], answer_text: '4' }), { ...ITEM, slot: 1, type: 'short' }), null);
});
await test('money: charges what was used, and keeps the most when a call times out', async () => {
  const s = blobs(); await readIt(s, net()); assert.equal(s.n('money/'), 1000 * 2 + 1000 * 10);
  const s2 = blobs(); const base = net(); const slow = async (u, i) => { if (u.endsWith('/v1/responses')) throw new Error('timeout'); return base(u, i); };
  assert.equal((await readIt(s2, slow)).status, 502); assert.equal(s2.n('money/'), 30000 * 2 + 9000 * 10);
  const s3 = blobs(); const refused = async (u, i) => (u.endsWith('/v1/responses') ? new Response('no', { status: 429 }) : base(u, i)); await readIt(s3, refused); assert.equal(s3.n('money/'), 0);
});
await test('the monthly budget is never passed, even with many students at once', async () => {
  process.env.MOCK_MONTHLY_BUDGET = '1.5'; const s = blobs();
  const r = await Promise.all(Array.from({ length: 20 }, (_, i) => readIt(s, net({ user: `s${i}`, usage: { input_tokens: 30000, output_tokens: 9000 } }))));
  assert.ok(s.n('money/') <= 1.5e6, `spent ${s.n('money/')}`); assert.ok(r.some((x) => x.status === 503 && x.budget));
  assert.equal((await post(s, net({ user: 'z' }), { action: 'status' })).budget, false); delete process.env.MOCK_MONTHLY_BUDGET;
});
await test('each exam has a limited number of tries', async () => { const s = blobs(), f = net({ questions: { questions: [] } }), { go } = await begin(s, f, 3); let r; for (let i = 0; i < 6; i++) { r = await post(s, f, { action: 'write', go, class: 'Algebra 1', slots: slots(1) }); assert.equal(r.status, 200); } r = await post(s, f, { action: 'write', go, class: 'Algebra 1', slots: slots(1) }); assert.equal(r.status, 429); assert.ok(r.done); });
await test('the turn comes back once if nothing passed, and not after a good question', async () => {
  const s = blobs(), none = net({ questions: { questions: [] } }), { go } = await begin(s, none), give = () => post(s, none, { action: 'giveback', go });
  assert.equal((await give()).ok, false); await post(s, none, { action: 'write', go, class: 'Algebra 1', slots: slots(1) });
  assert.equal((await give()).ok, true); assert.equal((await give()).ok, false); assert.equal(s.n('free/'), 0); assert.equal((await post(s, none, { action: 'write', go, class: 'Algebra 1', slots: slots(1) })).status, 410);
  const b = await begin(s, net()); await post(s, net(), { action: 'write', go: b.go, class: 'Algebra 1', slots: slots(1) }); assert.equal((await post(s, net(), { action: 'giveback', go: b.go })).ok, false);
});
await test('reports keep the question and reason, not the student', async () => { const s = blobs(); assert.ok((await post(s, net({ user: 'secret-user' }), { action: 'report', reason: 'x', class: 'Physics', question: { stem: 'Q?', email: 'a@b.c' } })).ok); const t = JSON.stringify([...s.m]); assert.ok(t.includes('Q?')); assert.ok(!t.includes('secret-user') && !t.includes('a@b.c')); });

console.log('Exams on the device');
const O = { class: 'Algebra 2', unit: 'U', minutes: 40, items: Array.from({ length: 10 }, (_, i) => ({ ...ITEM, type: i % 3 === 2 ? 'free' : 'mc', topic: i < 5 ? 'A' : 'B', points: 2 })) };
await test('keeps the types, spreads a shorter exam, and stops at 25', () => {
  const same = M.pickItems(O); assert.equal(same.length, 10); assert.equal(same.filter((q) => q.type === 'free').length, 3); assert.deepEqual(same.map((q) => q.slot), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const short = M.pickItems(O, { length: 'Shorter' }); assert.equal(short.length, 5); assert.deepEqual([...new Set(short.map((q) => q.topic))].sort(), ['A', 'B']);
  assert.equal(M.pickItems(O, { length: 'Longer' }).length, 15); assert.equal(M.pickItems({ items: Array(25).fill(ITEM) }, { length: 'Longer' }).length, 25); assert.ok(M.pickItems(O, { topics: ['A'] }).every((q) => q.topic === 'A'));
  assert.equal(M.minutesFor(O, short), 20);
});
const draft = (n = 8) => ({ class: 'Algebra 2', unit: '', diff: 'Same', mode: 'test', minutes: 10, from: 'x', go: 'g', outline: O, items: Array.from({ length: n }, (_, i) => ({ slot: i + 1, ...ITEM })), questions: [], tries: {} });
const q = (slot) => ({ slot, type: 'mc', topic: 'A', points: 1, stem: 's', choices: ['a', 'b'], answer: 0, steps: ['s'], hints: [] });
await test('asks again only for what’s missing, and gives up on a question after 3 tries', async () => {
  const asked = []; const d = draft(); const r = await M.makeQuestions(d, { send: async (b) => { asked.push(b.slots.map((s) => s.slot)); return { questions: b.slots.filter((s) => s.slot !== 5).map((s) => q(s.slot)) }; } });
  assert.equal(r, 'done'); assert.equal(asked.flat().filter((n) => n === 5).length, 3); assert.equal(asked.flat().length, 10); const e = M.examFrom(d); assert.equal(e.short, 1); assert.deepEqual(e.questions.map((x) => x.n), [1, 2, 3, 4, 5, 6, 7]);
});
await test('a lost connection keeps what’s done and continues later; pause stops; nothing good is "empty"', async () => {
  const d = draft(); let calls = 0; await assert.rejects(M.makeQuestions(d, { send: async (b) => { if (++calls > 1) throw new Error('offline'); return { questions: b.slots.map((s) => q(s.slot)) }; } }));
  assert.equal(M.getDraft().questions.length, 3); assert.equal(await M.makeQuestions(M.getDraft(), { send: async (b) => ({ questions: b.slots.map((s) => q(s.slot)) }) }), 'done'); assert.equal(M.getDraft().questions.length, 8);
  assert.equal(await M.makeQuestions(draft(), { send: async () => { throw new Error('no'); }, stopped: () => true }), 'stopped'); assert.equal(await M.makeQuestions(draft(), { send: async () => ({ questions: [] }) }), 'empty');
  assert.equal(await M.makeQuestions(draft(), { send: async () => { throw Object.assign(new Error('x'), { data: { done: true } }); } }), 'empty');
});
await test('scores choices, typed answers and self-scored work', async () => {
  const { outline } = await demoCall({ action: 'read' }), items = M.pickItems(outline), { questions } = await demoCall({ action: 'write', slots: items });
  const e = { ...M.examFrom({ ...draft(), items, questions, outline }), run: M.newRun() }; e.run.answers = { 1: 1, 2: 3, 3: 0, 4: 'x = 3 ± √7', 5: '1.43' };
  let s = M.scoreExam(e); assert.deepEqual(s.rows.map((r) => r.state), ['right', 'wrong', 'right', 'right', 'wrong', 'self']); assert.equal(s.got, 8); assert.equal(s.toScore, 1); assert.ok(!s.topics.some((t) => t.topic === 'Vertex form' && t.of > 2));
  e.run.self[6] = [true, false, true]; e.run.self[5] = [true, false]; s = M.scoreExam(e); assert.equal(s.toScore, 0); assert.equal(s.got, 14); assert.equal(s.rows[4].state, 'part'); assert.ok(M.weakTopics(s).includes('Factoring'));
});
await test('demo questions: every multiple-choice and number answer is accepted by the checker', async () => { const { outline } = await demoCall({ action: 'read' }), { questions } = await demoCall({ action: 'write', slots: M.pickItems(outline) }); for (const x of questions) { if (x.type === 'mc') assert.ok(x.choices[x.answer]); if (x.grade === 'number') assert.equal(checkTyped(x, x.values.join(', ')), true); if (x.guide) assert.equal(x.guide.reduce((n, g) => n + g.points, 0), x.points); } });
await test('keeps 20 exams, separate for each account, outside the synced progress, and erased with it', async () => {
  for (let i = 0; i < 20; i++) assert.equal(M.saveExam({ id: `e${i}`, questions: [] }), true);
  assert.equal(M.saveExam({ id: 'e20' }), false); assert.equal(M.saveExam({ id: 'e3', title: 'new' }), true); assert.ok(!JSON.stringify(store.data()).includes('"e3"'));
  await store.signup({ name: 'A', email: 'a@test.local', password: 'abc12345' }); assert.equal(M.exams().length, 0); M.saveExam({ id: 'mine', questions: [] }); store.logout(); assert.equal(M.exams().length, 20);
  await store.login('a@test.local', 'abc12345'); assert.equal(M.exams().length, 1); store.forgetAccount(); assert.ok(![...mem.keys()].some((k) => k.startsWith('sf_mock_a@')));
  store.resetAll(); assert.equal(M.exams().length, 0);
});

if (fails.length) { console.log(`${fails.length} mock exam test(s) failed.`); process.exit(1); }
console.log('Mock exams OK.');
