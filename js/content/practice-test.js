// Build-your-own practice tests for AP Physics C (Mechanics and E&M, or both in one test): which topics can be picked, how the
// questions are chosen, the time, the score and the weak topics. DOM-free. The pages are in js/views/practice-test.js.
//
// A saved test: { id, made, title, topics: [topic id], mode: 'mix' | 'weak', mins: 0 for no timer, mc: [item], frqs: [question id],
//   run: { used, answers: { [i]: choice }, marked: { [i]: true }, frq: { [question id]: { text, got } } }, done: time or 0 }
// An item is { c: course id, p: topic id } plus { t: template, s: seed } for a built-in question or { q: question } for one from the server.
import { LOCAL_BANK, MECH_COURSE, EM_COURSE, remixOf } from './em/bank.js';
import { UNIT_COURSES, unitOf } from './physics-units.js';
import { frqPoints, frqMinutes } from './frq.js';
import { fill, mix, rand, weakness } from './quizzes.js';

export const PT_COURSES = [MECH_COURSE, EM_COURSE];
export const PT_NAME = { [MECH_COURSE]: 'Mechanics', [EM_COURSE]: 'E&M' };
export const MAX_MC = 60, MAX_FRQ = 8, MC_MINUTES = 2; // the exam gives 80 minutes for 40 questions

// E&M questions don't carry an official topic, so it comes from their lesson. The ones that test another topic are listed by name.
const EM_BY_LESSON = { 1: '8.1', 2: '8.3', 3: '8.4', 4: '8.5', 5: '8.6', 6: '9.1', 7: '9.2', 8: '10.2', 9: '10.3', 10: '10.4' };
const EM_BY_NAME = Object.fromEntries(Object.entries({
  '8.2': ['l1-count', 'u10-electroscope', 'u10-ground-order', 'u10-induction-reason'],
  '8.6': ['l4-gauss-count', 'l4-cube', 'l4-bigger-sphere', 'l4-hidden-charge', 'l4-cube-share'],
  '9.2': ['u9-vx-slope', 'l6-zero-v', 'l6-field-area'],
  '9.3': ['u9-uniform-k', 'u9-same-volt', 'u9-speed', 'u9-release', 'l6-closest', 'l6-two-release'],
  '10.1': ['l8-sharp', 'l8-cavity', 'l8-near-metal', 'l8-shell-ground'],
  '10.3': ['l10-mixed', 'l10-series-voltage', 'l10-reconnect', 'l10-energy-left', 'l10-branch', 'l10-opposite'],
}).flatMap(([t, l]) => l.map((x) => [`em-${x}`, t])));

// The topics each free-response question needs, inside its own unit. It is offered only when all of them are picked.
export const FRQ_TOPICS = {
  'mech-frq-puck': ['1.2', '1.3'], 'mech-frq-freefall': ['1.2', '1.3'], 'mech-frq-boat': ['1.2', '1.3'],
  'mech-frq-washers': ['2.2', '2.5'], 'mech-frq-lantern': ['2.5', '2.9'], 'mech-frq-sled': ['2.5', '2.7'],
  'mech-frq-well': ['3.3', '3.4'], 'mech-frq-launcher': ['3.3', '3.4'], 'mech-frq-cord': ['3.3', '3.4'],
  'mech-frq-bumper': ['4.2'], 'mech-frq-swing': ['4.3', '4.4'], 'mech-frq-dart': ['4.3', '4.4'],
  'mech-frq-unevenrod': ['5.4', '5.6'], 'mech-frq-beam': ['5.3', '5.5', '5.6'], 'mech-frq-droprod': ['5.3', '5.4', '5.6'], 'mech-frq-disk': ['5.5', '5.6'],
  'mech-frq-rolloff': ['6.1', '6.5'], 'mech-frq-turntable': ['6.3', '6.4'], 'mech-frq-platform': ['6.3', '6.4'],
  'em-frq-balance': ['8.1'], 'em-frq-bisector': ['8.3'], 'em-frq-rod': ['8.4'], 'em-frq-box': ['8.5', '8.6'], 'em-frq-cylinder': ['8.6'],
  'em-frq-track': ['9.1', '9.3'], 'em-frq-vgraph': ['9.2', '9.3'],
  'em-frq-wired': ['10.1', '10.2'], 'em-frq-share': ['10.2'], 'em-frq-epsilon': ['10.3'], 'em-frq-circuit': ['10.3', '10.4'],
};

const unitNo = (topic) => +String(topic).replace('u', '').split('.')[0];
const byNo = (a, b) => unitNo(a) - unitNo(b) || (+a.split('.')[1] || 0) - (+b.split('.')[1] || 0);
/** The course a topic id belongs to. Mechanics is Units 1 to 7, E&M is Units 8 to 13. */
export const courseOfTopic = (id) => PT_COURSES.find((c) => UNIT_COURSES[c].units.some((u) => u.n === unitNo(id))) || null;

/** The topic a question counts under: an official one ('8.3'), or 'u11' for a unit whose questions aren't sorted by topic. */
export function topicIdOf(cid, q) {
  if (q.extra?.topic) return q.extra.topic;
  if (cid === EM_COURSE && q.extra?.template) return EM_BY_NAME[q.extra.template] || EM_BY_LESSON[q.extra.lesson] || null;
  const u = unitOf(cid, q);
  return u ? `u${u.n}` : null;
}

// Units with built-in questions use only those: they have pictures, full explanations and new numbers every time.
// Other units use the server's questions, if there are any.
const local = Object.fromEntries(PT_COURSES.map((c) => [c, LOCAL_BANK[c].map((q) => ({ ...q, c, p: topicIdOf(c, q) }))]));
const localUnits = new Set(PT_COURSES.flatMap((c) => local[c].map((q) => unitNo(q.p))));
const serverPool = (c, extra) => (extra?.[c] || []).filter((q) => !q.extra?.template && unitOf(c, q) && !localUnits.has(unitOf(c, q).n)).map((q) => ({ ...q, c, p: `u${unitOf(c, q).n}` }));
export const poolOf = (extra = {}) => PT_COURSES.flatMap((c) => [...local[c], ...serverPool(c, extra)]);

/** What can be picked: [{ c, name, units: [{ n, name, n questions, topics: [{ id, name, n }] }] }]. A unit without questions has no topics. */
export function pickList(extra = {}) {
  const pool = poolOf(extra), count = (id) => pool.filter((q) => q.p === id).length;
  return PT_COURSES.map((c) => ({ c, name: PT_NAME[c], units: UNIT_COURSES[c].units.map((u) => {
    const topics = u.topics.map(([name], k) => ({ id: `${u.n}.${k + 1}`, name, n: count(`${u.n}.${k + 1}`) })).filter((t) => t.n), whole = count(`u${u.n}`);
    return { n: u.n, name: u.name, topics: topics.length ? topics : whole ? [{ id: `u${u.n}`, name: u.name, n: whole }] : [] };
  }) }));
}
export const topicName = (id) => { const u = UNIT_COURSES[courseOfTopic(id)]?.units.find((x) => x.n === unitNo(id)); return u ? (id[0] === 'u' ? u.name : u.topics[+id.split('.')[1] - 1]?.[0]) || id : id; };
/** The lesson that teaches a topic, as a link, or ''. */
export function lessonFor(id) {
  const c = courseOfTopic(id), u = UNIT_COURSES[c]?.units.find((x) => x.n === unitNo(id));
  if (!u) return '';
  const t = id[0] === 'u' ? null : u.topics[+id.split('.')[1] - 1], l = t ? t[1][0] || t[2] : u.short;
  return l ? `#/learn/${c}/${l}` : '';
}

/** Free-response questions that fit the picked topics. list: every question of both courses. */
export const frqsFor = (list, topics) => list.filter((f) => FRQ_TOPICS[f.id]?.every((t) => topics.includes(t)));

/** Suggested time in minutes: 2 for each multiple-choice question, plus each free-response question's own time. */
export const paceOf = (nMc, frqs) => nMc * MC_MINUTES + frqs.reduce((n, f) => n + frqMinutes(f), 0);
/** The same before the questions are picked, from the average of the ones that fit. */
export const paceFor = (nMc, nFrq, fit) => nMc * MC_MINUTES + (fit.length ? Math.round((nFrq * fit.reduce((n, f) => n + frqMinutes(f), 0)) / fit.length) : 0);

const weightOf = (n) => { const [a, b] = (UNIT_COURSES[courseOfTopic(`u${n}`)].units.find((u) => u.n === n).weight || '').split('–').map(parseFloat); return a && b ? (a + b) / 2 : 15; };
/** How many questions each unit gets: at least one each if there's room, then by how much the exam counts the unit. */
export function shareOut(units, n) {
  const w = new Map(units.map((u) => [u, weightOf(u)])), sum = [...w.values()].reduce((a, b) => a + b, 0), got = new Map(units.map((u) => [u, 0]));
  for (let k = 0; k < n; k++) {
    const empty = n >= units.length ? units.filter((u) => !got.get(u)) : [];
    const next = (empty.length ? empty : units).reduce((a, b) => (w.get(b) / sum * n - got.get(b) > w.get(a) / sum * n - got.get(a) + 1e-9 ? b : a));
    got.set(next, got.get(next) + 1);
  }
  return got;
}

// Questions of one unit in an order that takes turns between its topics.
function takeTurns(list, r) {
  const by = mix([...new Set(list.map((q) => q.p))], r).map((p) => mix(list.filter((q) => q.p === p), r)), out = [];
  for (let i = 0; out.length < list.length; i++) for (const l of by) if (l[i]) out.push(l[i]);
  return out;
}
// Built-in questions get new numbers each time. Server questions can't, so each is used once.
function draw(from, n, seed) {
  const server = from.filter((q) => !q.extra?.template);
  return server.length ? [...server.slice(0, n), ...draw(from.filter((q) => q.extra?.template), Math.max(0, n - server.length), seed)]
    : fill(from, n, seed, () => true).map((q) => ({ ...q, c: from.find((x) => x.extra.template === q.extra.template).c, p: from.find((x) => x.extra.template === q.extra.template).p }));
}
const pack = (q) => (q.extra?.template ? { c: q.c, p: q.p, t: q.extra.template, s: q.extra.seed } : { c: q.c, p: q.p, q: (({ c, p, ...x }) => x)(q) });
/** The question behind a saved item, or null if its template is gone. */
export const openItem = (it) => it.q || remixOf({ extra: { template: it.t } }, it.s);

/** How much each topic needs work, from finished practice tests: the newest result for a topic counts. */
export function pastMisses(tests) {
  const out = new Map();
  for (const t of [...tests].filter((x) => x.done).sort((a, b) => b.done - a.done)) for (const r of t.result?.topics || []) if (!out.has(r.id)) out.set(r.id, r.p < 70 ? 2 : 0);
  return out;
}

/**
 * Pick the questions. topics: ids from pickList; nMc, nFrq: how many; mode 'mix' spreads them over every topic, 'weak' gives about
 * two thirds to skills and topics the student has missed. frqList: every free-response question. past: saved tests.
 * done = store.data().ap, open = openMistakes(data). Returns { mc, frqs, weak: how many weak skills were found }.
 */
export function buildTest({ topics, nMc, nFrq, mode = 'mix', frqList = [], extra = {}, past = [], done = {}, open = [], seed = Date.now() % 1e6 }) {
  const r = rand(seed), pool = poolOf(extra).filter((q) => topics.includes(q.p)), misses = pastMisses(past);
  let first = [], weak = [];
  if (mode === 'weak') {
    weak = mix(pool, r).map((q) => [q, weakness(q, done, open) + (misses.get(q.p) || 0)]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).map(([q]) => q);
    first = draw(weak, Math.min(Math.ceil((nMc * 2) / 3), weak.length * 3), seed);
  }
  const used = new Set(first.map((q) => q.extra?.template || q.id)), rest = pool.filter((q) => !used.has(q.extra?.template || q.id)), from = rest.length ? rest : pool;
  const units = [...new Set(from.map((q) => unitNo(q.p)))].sort((a, b) => a - b), share = units.length ? shareOut(units, nMc - first.length) : new Map();
  let mc = [...first, ...units.flatMap((u) => draw(takeTurns(from.filter((q) => unitNo(q.p) === u), r), share.get(u), seed + u * 1000))];
  // A unit with few questions may fall short, so the other units fill the gap.
  if (mc.length < nMc) { const more = from.filter((q) => q.extra?.template); if (more.length) mc = [...mc, ...draw(takeTurns(more, r), nMc - mc.length, seed + 50000)]; }
  // Free response: a different unit each time, questions not used in an earlier test first, and weak topics first in 'weak'.
  const usedFrq = new Map(); for (const t of past) for (const id of t.frqs) usedFrq.set(id, (usedFrq.get(id) || 0) + 1);
  const bad = new Set(weak.map((q) => q.p)), score = (f) => (usedFrq.get(f.id) || 0) * 10 - (mode === 'weak' ? FRQ_TOPICS[f.id].filter((t) => bad.has(t)).length : 0);
  const fit = mix(frqsFor(frqList, topics), r).sort((a, b) => score(a) - score(b)), frqs = [];
  while (frqs.length < nFrq && fit.length) { const n = (f) => frqs.filter((x) => x.unit === f.unit).length; frqs.push(fit.splice(fit.indexOf(fit.reduce((a, b) => (n(b) < n(a) ? b : a))), 1)[0]); }
  return { mc: mix(mc, r).map(pack), frqs: frqs.sort((a, b) => a.unit - b.unit).map((f) => f.id), weak: weak.length };
}

/** "Mechanics Units 1 to 3 + E&M Unit 8", from the topics picked. */
export function titleOf(topics) {
  return PT_COURSES.map((c) => {
    const ns = [...new Set(topics.filter((t) => courseOfTopic(t) === c).map(unitNo))].sort((a, b) => a - b);
    if (!ns.length) return '';
    const runs = []; for (const n of ns) { const l = runs[runs.length - 1]; if (l && n === l[1] + 1) l[1] = n; else runs.push([n, n]); }
    const parts = runs.flatMap(([a, b]) => (b > a + 1 ? [`${a} to ${b}`] : b > a ? [a, b] : [a]));
    return `${PT_NAME[c]} Unit${ns.length > 1 ? 's' : ''} ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]}`;
  }).filter(Boolean).join(' + ');
}

/** The score. frqList: the test's free-response questions. Blank multiple-choice answers count as wrong. */
export function scoreTest(t, frqList) {
  const by = new Map(), add = (id, got, of) => { const x = by.get(id) || { id, got: 0, of: 0 }; x.got += got; x.of += of; by.set(id, x); };
  let right = 0;
  const rows = t.mc.map((it, i) => { const q = openItem(it), a = t.run.answers[i], ok = !!q && a === q.answer; if (q) { add(it.p, ok ? 1 : 0, 1); if (ok) right++; } return { i, it, q, a, ok }; }).filter((x) => x.q);
  let got = 0, of = 0;
  for (const id of t.frqs) { const f = frqList.find((x) => x.id === id), w = t.run.frq[id]; if (!f) continue; of += frqPoints(f); got += (w?.got || []).flat().filter(Boolean).length; }
  const topics = [...by.values()].map((x) => ({ ...x, name: topicName(x.id), p: Math.round((100 * x.got) / x.of) })).sort((a, b) => a.p - b.p || b.of - a.of || byNo(a.id, b.id));
  return { right, n: rows.length, got, of, scored: t.frqs.every((id) => t.run.frq[id]?.scored), topics, rows };
}
/** Topics under 70%, the lowest first. */
export const weakOf = (topics) => topics.filter((t) => t.p < 70);

/** Topic ids for what a student wrote under "What's on it?": our lesson titles, unit numbers ("Unit 3") or topic names. All of the course if nothing matches. */
export function topicsFrom(cids, lines, lessons, list = pickList()) {
  const all = list.filter((x) => cids.includes(x.c)).flatMap((x) => x.units.flatMap((u) => u.topics.map((t) => t.id))), out = new Set(), low = (s) => s.trim().toLowerCase();
  for (const line of lines || []) {
    const un = [...line.matchAll(/units?\s+(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/gi)];
    for (const [, a, b] of un) all.filter((t) => unitNo(t) >= +a && unitNo(t) <= +(b || a)).forEach((t) => out.add(t));
    for (const c of cids) {
      const l = lessons(c).find((x) => low(x.title) === low(line));
      UNIT_COURSES[c].units.forEach((u) => {
        if (l && u.short === l.id) out.add(`u${u.n}`);
        u.topics.forEach(([name, ids, also], k) => { if ((l && (ids.includes(l.id) || also === l.id)) || low(name) === low(line)) out.add(`${u.n}.${k + 1}`); });
        if (low(u.name) === low(line)) all.filter((t) => unitNo(t) === u.n).forEach((t) => out.add(t));
      });
    }
  }
  const hit = all.filter((t) => out.has(t));
  return hit.length ? hit : all;
}
