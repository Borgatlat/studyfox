// How the two AP Physics C courses are organized: the exam's own units, used by the Lessons tab (js/views/physics.js) and the
// Practice tab (js/views/ap.js), so a unit has the same number and name in both. DOM-free.
import { PHYSICS_C } from './physics-courses.js';
import { EM_LESSONS, MECH_LESSONS } from './em/bank.js';

// Each topic: [name, lesson ids, also]. `also` is a lesson that covers the topic but is listed under another unit.
// `short`: the older one-page lesson of a unit that has no full lessons yet.
// Weights: Units 8-11 are from College Board's course page. [CHECK] 12 and 13 aren't confirmed, so none is shown.
// [CHECK] topic names against the official course outline (8.2, 9.3, 10.2, 11.8, 12.4 and 13.6 looked up; the rest from memory).
const EM = [
  { n: 8, name: "Electric Charges, Fields, and Gauss's Law", weight: '15–25%', topics: [
    ['Electric Charge and Electric Force', ['coulomb']],
    ['Conservation of Electric Charge and the Process of Charging', [], 'charging'],
    ['Electric Fields', ['point-fields']],
    ['Electric Fields of Charge Distributions', ['continuous-charge']],
    ['Electric Flux', ['gauss']],
    ["Gauss's Law", ['gauss-symmetry']] ] },
  { n: 9, name: 'Electric Potential', weight: '10–20%', topics: [
    ['Electric Potential Energy', ['potential']],
    ['Electric Potential', ['potential-shapes']],
    ['Conservation of Electric Energy', [], 'potential'] ] },
  { n: 10, name: 'Conductors and Capacitors', weight: '10–15%', topics: [
    ['Electrostatics with Conductors', ['conductors-equilibrium']],
    ['Redistribution of Charge Between Conductors', ['charging']],
    ['Capacitors', ['conductors']],
    ['Dielectrics', ['dielectrics']] ] },
  { n: 11, name: 'Electric Circuits', weight: '15–25%', short: 'circuits', topics: [
    ['Electric Current', []], ['Simple Circuits', []], ["Resistance, Resistivity, and Ohm's Law", []], ['Electric Power', []],
    ['Compound Direct Current (DC) Circuits', []], ["Kirchhoff's Loop Rule", []], ["Kirchhoff's Junction Rule", []], ['Resistor-Capacitor (RC) Circuits', []] ] },
  { n: 12, name: 'Magnetic Fields and Electromagnetism', weight: '', short: 'magnetic', topics: [
    ['Magnetic Fields', []], ['Magnetism and Moving Charges', []], ['Magnetic Fields of Current-Carrying Wires and the Biot-Savart Law', []], ["Ampère's Law", []] ] },
  { n: 13, name: 'Electromagnetic Induction', weight: '', short: 'induction', topics: [
    ['Magnetic Flux', []], ['Electromagnetic Induction', []], ['Induced Currents and Magnetic Forces', []], ['Inductance', []],
    ['Circuits with Resistors and Inductors (LR Circuits)', []], ['Circuits with Capacitors and Inductors (LC Circuits)', []] ] },
];
// `short`: units whose only lesson so far is the older one-page one. MECH_FULL: full course lessons by topic number, as [lesson ids, also].
const MECH_SHORT = ['', '', '', '', '', '', 'oscillations'];
const MECH_FULL = {
  '1.1': [[], 'vectors-projectiles'], '1.2': [['kinematics']], '1.3': [[], 'kinematics'], '1.4': [[], 'vectors-projectiles'], '1.5': [['vectors-projectiles']],
  '2.1': [['center-of-mass']], '2.2': [['dynamics']], '2.3': [[], 'dynamics'], '2.4': [[], 'dynamics'], '2.5': [[], 'dynamics'], '2.6': [[], 'circular-gravity'], '2.7': [['friction-pulleys']], '2.8': [[], 'friction-pulleys'], '2.9': [['drag']], '2.10': [['circular-gravity']],
  '3.1': [['energy']], '3.2': [[], 'energy'], '3.3': [['potential-energy']], '3.4': [['energy-conservation']], '3.5': [[], 'energy-conservation'],
  '4.1': [['momentum']], '4.2': [[], 'momentum'], '4.3': [['collisions']], '4.4': [[], 'collisions'],
  '5.1': [['rotation']], '5.2': [[], 'rotation'], '5.3': [['torque']], '5.4': [[], 'torque'], '5.5': [['balance']], '5.6': [['two-step']],
  '6.1': [['rotating-systems']], '6.2': [[], 'rotating-systems'], '6.3': [['angular-momentum']], '6.4': [[], 'angular-momentum'], '6.5': [['rolling']], '6.6': [['orbits']],
};
const MECH = PHYSICS_C.map(([name, weight, topics], i) => ({ n: i + 1, name, weight: weight.replace(' [CHECK]', ''), short: MECH_SHORT[i], topics: topics.map(([t, sim], k) => [t, MECH_FULL[`${i + 1}.${k + 1}`]?.[0] || [], MECH_FULL[`${i + 1}.${k + 1}`]?.[1] || '', sim]) }));

export const UNIT_COURSES = { 'ap-physics-c-mech': { units: MECH, lessons: '#/physics-c' }, 'ap-physics-c-em': { units: EM, lessons: '#/learn/ap-physics-c-em' } };
export const unitLabel = (u) => `Unit ${u.n}: ${u.name}`;

// Questions carry several kinds of unit name ("Unit 5: …", or a lesson's title), so match on the words in them.
// Rotation questions say which half they are in their concept. Checked in order.
const WORDS = {
  'ap-physics-c-mech': [[6, /rotating systems|work of turning|angular momentum|rolling|rotational kinetic|satellite|^orbits$/i], [5, /rotation|torque|^balance$/i], [7, /oscillat|harmonic/i], [4, /momentum|impulse|collision/i], [3, /energy|work|power/i], [2, /force|dynamics|drag|center of mass|friction|circular motion/i], [1, /kinematics|motion with calculus|projectile/i]],
  'ap-physics-c-em': [[13, /induct/i], [12, /magnet/i], [11, /circuit/i], [10, /conductor|capacitor|dielectric/i], [9, /potential/i], [8, /charge|field|gauss/i]],
};
/** The exam unit a practice question belongs to, or null. */
export function unitOf(cid, q) {
  const C = UNIT_COURSES[cid];
  if (!C) return null;
  const s = String(q.unit || ''), num = +/^Unit (\d+)/i.exec(s)?.[1];
  const byNum = num && C.units.find((u) => u.n === num);
  if (byNum) return byNum;
  if (cid === 'ap-physics-c-mech' && /rotation/i.test(s) && WORDS[cid][0][1].test(q.concept || '')) return C.units[5];
  const hit = WORDS[cid].find(([, re]) => re.test(s));
  return hit ? C.units.find((u) => u.n === hit[0]) : null;
}

const EM_TOPICS = Object.values(EM_LESSONS), MECH_TOPICS = Object.values(MECH_LESSONS);
/** The topic a question is listed under inside its unit. E&M uses its lessons; older questions there share one row. */
export const MORE = 'More from this unit';
export const topicOf = (cid, q) => (cid === 'ap-physics-c-em' ? (EM_TOPICS.includes(q.concept) ? q.concept : MORE) : q.concept || MORE);
/** Topics of a set of questions, in lesson order, with "More from this unit" last. */
export function topicsIn(cid, qs) {
  const order = cid === 'ap-physics-c-em' ? EM_TOPICS : MECH_TOPICS;
  const rank = (t) => (t === MORE ? 1e3 : order.indexOf(t) + 1 || 500);
  return [...new Set(qs.map((q) => topicOf(cid, q)))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}
/** Lessons that belong to every unit, not to one. The course page shows them at the end. */
export const ALL_UNITS = { 'ap-physics-c-mech': ['graph-skills'] };
/** The unit a lesson is listed under, or null for a lesson of ALL_UNITS. */
export const unitOfLesson = (cid, id) => UNIT_COURSES[cid]?.units.find((u) => u.short === id || u.topics.some((t) => t[1].includes(id))) || null;

/** The Lessons / Practice switch at the top of both pages. */
export function courseTabs(cid, on) {
  const C = UNIT_COURSES[cid];
  if (!C) return '';
  const tab = (k, href, t) => `<a href="${href}"${on === k ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<nav class="ph-tabs" aria-label="Lessons or practice">${tab('lessons', C.lessons, 'Lessons')}${tab('practice', `#/ap/${cid}`, 'Practice')}${tab('test', `#/practice-test?c=${cid}`, 'Practice test')}</nav>`;
}
