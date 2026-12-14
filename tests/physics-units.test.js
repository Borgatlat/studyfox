// AP Physics C is organized by exam unit in both tabs (js/content/physics-units.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { getCourse } from '../js/content/courses.js';
import { EM_LOCAL } from '../js/content/em/bank.js';
import { MOCK_AP } from '../js/data/mock-ap.js';
import { UNIT_COURSES, unitOf, unitOfLesson, topicOf, topicsIn, courseTabs, MORE, ALL_UNITS } from '../js/content/physics-units.js';

const EM = 'ap-physics-c-em', M = 'ap-physics-c-mech';
test('every lesson is listed in exactly one unit (or belongs to all of them), and every listed lesson exists', () => {
  for (const cid of [EM, M]) {
    const ids = getCourse(cid).lessons.map((l) => l.id);
    const listed = UNIT_COURSES[cid].units.flatMap((u) => [u.short, ...u.topics.flatMap((t) => t[1])]).filter(Boolean);
    const all = ALL_UNITS[cid] || [];
    assert.deepEqual([...listed, ...all].sort(), [...ids].sort(), cid);
    for (const u of UNIT_COURSES[cid].units) for (const t of u.topics) if (t[2]) assert.ok(ids.includes(t[2]), t[2]);
    for (const id of ids) assert.equal(!!unitOfLesson(cid, id), !all.includes(id), id);
  }
  assert.deepEqual(UNIT_COURSES[EM].units.map((u) => u.n), [8, 9, 10, 11, 12, 13]);
  assert.deepEqual(UNIT_COURSES[M].units.map((u) => u.n), [1, 2, 3, 4, 5, 6, 7]);
});
test('built-in E&M questions land in the same unit as their lesson, under a lesson topic', () => {
  const unit = (l) => (l <= 5 ? 8 : l <= 7 ? 9 : 10);
  for (const q of EM_LOCAL) { assert.equal(unitOf(EM, q)?.n, unit(q.extra.lesson), q.id); assert.notEqual(topicOf(EM, q), MORE, q.id); }
});
test('every other way a question names its unit works', () => {
  for (const q of MOCK_AP[M]) assert.ok(unitOf(M, q), q.unit);
  // Server questions use the older lesson titles as units.
  const old = { [EM]: [["Electric charges, fields, and Gauss's law", 8], ['Electric potential', 9], ['Conductors, capacitors, and dielectrics', 10], ['Electric circuits and RC circuits', 11], ["Magnetic fields and Ampère's law", 12], ['Electromagnetic induction and inductors', 13]],
    [M]: [['Kinematics with calculus', 1], ['Forces, drag, and translational dynamics', 2], ['Work, energy, and power with variable forces', 3], ['Linear momentum and impulse', 4], ['Rotation: torque and rotational inertia', 5], ['Oscillations', 7]] };
  for (const cid of [EM, M]) for (const [u, n] of old[cid]) assert.equal(unitOf(cid, { unit: u, concept: 'x' })?.n, n, u);
  for (const l of getCourse(M).lessons.filter((x) => !ALL_UNITS[M].includes(x.id))) assert.equal(unitOf(M, { unit: l.title })?.n, unitOfLesson(M, l.id).n, l.title);
  assert.equal(unitOf(M, { unit: 'Rotation: torque and rotational inertia', concept: 'Conservation of angular momentum' }).n, 6);
  assert.equal(unitOf(EM, { unit: 'Something new' }), null);
  assert.equal(unitOf('ap-bio', { unit: 'Unit 2: Cells' }), null);
});
test('topics follow lesson order, with the rest last; only these two courses have tabs', () => {
  const t = topicsIn(EM, [{ concept: 'Old one' }, { concept: 'Capacitors' }, { concept: "Charge and Coulomb's law" }]);
  assert.deepEqual(t, ["Charge and Coulomb's law", 'Capacitors', MORE]);
  assert.match(courseTabs(EM, 'practice'), /#\/ap\/ap-physics-c-em" aria-current="page"/);
  assert.equal(courseTabs('ap-bio', 'practice'), '');
});
