// Build-your-own practice tests (js/content/practice-test.js): right topics, right counts, no repeats, fair mix, honest scores.
import assert from 'node:assert/strict';
import { LOCAL_BANK, MECH_COURSE, EM_COURSE } from '../js/content/em/bank.js';
import { UNIT_COURSES } from '../js/content/physics-units.js';
import { allFrqs, frqMinutes, frqPoints } from '../js/content/frq.js';
import { getCourse } from '../js/content/courses.js';
import { ptCoursesOf } from '../js/finals.js';
import { FRQ_TOPICS, MAX_FRQ, buildTest, courseOfTopic, frqsFor, lessonFor, openItem, paceFor, paceOf, pastMisses, pickList, scoreTest, shareOut, titleOf, topicIdOf, topicName, topicsFrom, weakOf } from '../js/content/practice-test.js';

const CIDS = [MECH_COURSE, EM_COURSE], unitNo = (t) => +t.replace('u', '').split('.')[0];
const official = new Set(CIDS.flatMap((c) => UNIT_COURSES[c].units.flatMap((u) => u.topics.map((_, k) => `${u.n}.${k + 1}`))));
const frqs = (await Promise.all(CIDS.map(allFrqs))).flat(), frq = (id) => frqs.find((f) => f.id === id);
const list = pickList(), all = list.flatMap((c) => c.units.flatMap((u) => u.topics.map((t) => t.id)));
const make = (o) => buildTest({ topics: all, nMc: 20, nFrq: 2, frqList: frqs, seed: 7, ...o });

// Every built-in question counts under a real official topic of its own course.
for (const c of CIDS) for (const q of LOCAL_BANK[c]) {
  const t = topicIdOf(c, q);
  assert.ok(official.has(t), `${q.id} has no official topic (${t})`);
  assert.equal(courseOfTopic(t), c, `${q.id} counts under the other course`);
  assert.equal(`Unit ${unitNo(t)}`, q.unit.match(/Unit \d+/)?.[0] || `Unit ${unitNo(t)}`, `${q.id} counts under the wrong unit`);
}
// Every free-response question is offered, with real topics of its own unit.
for (const f of frqs) {
  assert.ok(FRQ_TOPICS[f.id]?.length, `${f.id} has no topics`);
  for (const t of FRQ_TOPICS[f.id]) { assert.ok(official.has(t), `${f.id}: ${t}`); assert.equal(unitNo(t), f.unit, `${f.id} is in Unit ${f.unit}, not ${t}`); }
}
assert.equal(Object.keys(FRQ_TOPICS).length, frqs.length, 'a listed free-response question is gone');
for (const t of all) { assert.ok(topicName(t) && topicName(t) !== t); assert.match(lessonFor(t), /^#\/learn\/ap-physics-c-(mech|em)\/[a-z-]+$/, t); }
assert.ok(list[0].units.find((u) => u.n === 7).topics.length === 0, 'a unit with no questions has nothing to tick');

// Exact numbers, only the picked topics, and no repeats while there are enough different questions.
for (const [topics, nMc, nFrq] of [[all, 40, 4], [all, 1, 0], [['8.1', '8.3'], 15, 1], [['1.1', '1.2', '9.1', '9.2', '9.3'], 25, 2], [['10.3', '10.4'], 12, 2]]) {
  for (let seed = 1; seed <= 25; seed++) {
    const t = make({ topics, nMc, nFrq, seed });
    assert.equal(t.mc.length, nMc); assert.equal(t.frqs.length, Math.min(nFrq, frqsFor(frqs, topics).length));
    assert.ok(t.mc.every((x) => topics.includes(x.p)), 'a question on a topic that wasn’t picked');
    assert.ok(t.frqs.every((id) => FRQ_TOPICS[id].every((x) => topics.includes(x))), 'a free-response question needs a topic that wasn’t picked');
    assert.equal(new Set(t.frqs).size, t.frqs.length);
    const names = t.mc.map((x) => x.t), pool = CIDS.flatMap((c) => LOCAL_BANK[c].filter((q) => topics.includes(topicIdOf(c, q)))).length;
    if (nMc <= pool / 2) assert.equal(new Set(names).size, names.length, 'the same question twice');
    const stems = t.mc.map((x) => { const q = openItem(x); assert.ok(q, x.t); return JSON.stringify([q.stem, q.choices, q.extra.fig]); });
    assert.equal(new Set(stems).size, stems.length, `two identical questions (seed ${seed})`);
  }
}
// A tiny topic asked for a lot still gives what was asked, with new numbers.
assert.equal(make({ topics: ['2.2'], nMc: 6, nFrq: 0 }).mc.length, 6);
// Both courses together: every unit gets at least one, and units that count more on the exam get more.
const both = make({ nMc: 40, nFrq: MAX_FRQ }), per = (n) => both.mc.filter((x) => unitNo(x.p) === n).length;
for (const n of [1, 2, 3, 4, 5, 6, 8, 9, 10]) assert.ok(per(n) >= 1, `Unit ${n} has no question`);
assert.ok(new Set(both.frqs.map((id) => frq(id).unit)).size === MAX_FRQ, 'free response comes from different units');
assert.deepEqual([...shareOut([1, 2, 3], 2).values()].reduce((a, b) => a + b), 2);
assert.ok(shareOut([2, 6], 30).get(2) > shareOut([2, 6], 30).get(6));

// A saved test opens to the same questions later.
assert.deepEqual(JSON.parse(JSON.stringify(both.mc)).map(openItem), both.mc.map(openItem));
// Questions from the server fill units that have no built-in ones, once each.
const server = { [EM_COURSE]: [1, 2, 3].map((n) => ({ id: `s${n}`, unit: 'Unit 11: Electric Circuits', stem: `Q${n}`, choices: ['a', 'b', 'c', 'd'], answer: 0 })) };
const u11 = pickList(server)[1].units.find((u) => u.n === 11).topics;
assert.deepEqual(u11.map((t) => [t.id, t.n]), [['u11', 3]]);
const s = make({ topics: ['u11', '8.1'], nMc: 10, nFrq: 0, extra: server });
assert.equal(s.mc.length, 10); assert.ok(s.mc.filter((x) => x.q).length <= 3); assert.equal(new Set(s.mc.filter((x) => x.q).map((x) => x.q.id)).size, s.mc.filter((x) => x.q).length);
assert.ok(make({ topics: ['u11'], nMc: 10, nFrq: 0, extra: server }).mc.length === 3, 'server questions aren’t repeated');

// "Mostly my weak points": nothing missed gives a plain mix; a weak topic in the last test gets about two thirds.
assert.equal(make({ mode: 'weak' }).weak, 0);
const past = [{ done: 5, frqs: ['em-frq-balance'], result: { topics: [{ id: '8.3', p: 30 }, { id: '1.1', p: 100 }] } }, { done: 2, frqs: [], result: { topics: [{ id: '1.1', p: 0 }] } }];
assert.deepEqual([...pastMisses(past)], [['8.3', 2], ['1.1', 0]], 'the newest result for a topic counts');
const weak = make({ mode: 'weak', past, nMc: 15 });
assert.ok(weak.weak > 0); assert.equal(weak.mc.length, 15); assert.ok(weak.mc.filter((x) => x.p === '8.3').length >= 8);
// A free-response question from an earlier test comes back last.
for (let seed = 1; seed < 10; seed++) assert.ok(!make({ topics: ['8.1', '8.3', '8.4'], nMc: 0, nFrq: 2, past, seed }).frqs.includes('em-frq-balance'));

// Time at the exam's pace: 80 minutes for 40 multiple choice, plus each free-response question's own time.
assert.equal(paceOf(40, []), 80); assert.equal(paceOf(15, [frq('mech-frq-puck')]), 30 + frqMinutes(frq('mech-frq-puck'))); assert.equal(paceFor(40, 4, frqsFor(frqs, all.filter((t) => courseOfTopic(t) === MECH_COURSE))), 160);

// Scoring: blanks are wrong, free-response points come from the student's own ticks, weak topics come first.
const t = { ...make({ topics: ['8.1', '8.3'], nMc: 10, nFrq: 1 }), run: { answers: {}, frq: {} } };
t.mc.forEach((x, i) => { const q = openItem(x); if (x.p === '8.1') t.run.answers[i] = q.answer; else if (i % 2) t.run.answers[i] = (q.answer + 1) % q.choices.length; });
t.run.frq[t.frqs[0]] = { got: [[true, true], [false]] };
const r = scoreTest(t, frqs), n81 = t.mc.filter((x) => x.p === '8.1').length;
assert.equal(r.right, n81); assert.equal(r.n, 10); assert.equal(r.got, 2); assert.equal(r.of, frqPoints(frq(t.frqs[0])));
assert.deepEqual(r.topics.map((x) => [x.id, x.p]), [['8.3', 0], ['8.1', 100]]); assert.deepEqual(weakOf(r.topics).map((x) => x.id), ['8.3']);

// Names and links from the finals plan.
assert.equal(titleOf(['1.1', '2.2', '3.1', '8.1', '9.2']), 'Mechanics Units 1 to 3 + E&M Units 8 and 9'); assert.equal(titleOf(['10.1']), 'E&M Unit 10'); assert.equal(titleOf(['1.1', '3.1', '4.1', '6.2']), 'Mechanics Units 1, 3, 4 and 6');
assert.deepEqual(ptCoursesOf({ cid: EM_COURSE, name: 'x' }), [EM_COURSE]); assert.deepEqual(ptCoursesOf({ name: 'AP Physics C' }), CIDS); assert.deepEqual(ptCoursesOf({ name: 'Physics C Mech' }), [MECH_COURSE]); assert.deepEqual(ptCoursesOf({ name: 'physics c e and m' }), [EM_COURSE]); assert.deepEqual(ptCoursesOf({ name: 'Physics C: Mechanics and E&M' }), CIDS); assert.deepEqual(ptCoursesOf({ name: 'Physics Club' }), []); assert.deepEqual(ptCoursesOf({ name: 'Biology' }), []); assert.deepEqual(ptCoursesOf({ cid: 'physics', name: 'Physics C' }), []);
const lessons = (c) => getCourse(c).lessons, from = (c, lines) => topicsFrom(c, lines, lessons);
assert.deepEqual(from([EM_COURSE], ['Unit 9']), ['9.1', '9.2', '9.3']); assert.deepEqual(from(CIDS, ['units 6-8']).map(unitNo).filter((x, i, a) => a.indexOf(x) === i), [6, 8]);
assert.deepEqual(from([EM_COURSE], ['something else']), all.filter((x) => courseOfTopic(x) === EM_COURSE), 'no match means the whole course');
for (const c of CIDS) for (const l of getCourse(c).lessons) { const got = from([c], [l.title]); assert.ok(got.length, l.title); if (!['oscillations', 'graph-skills', 'circuits', 'magnetic', 'induction'].includes(l.id)) assert.ok(got.length < 8, `"${l.title}" picks the whole course`); }

console.log(`practice test: ${all.length} topics, ${frqs.length} free-response questions, all checks passed`);
