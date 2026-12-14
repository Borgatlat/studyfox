// Original practice questions for lessons 6 (potential and potential energy) and 8 (conductors and charging).
// Not twins of reference questions; ref is null. Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const f3 = (x) => String(+x.toPrecision(3));
const FR = (x) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 64; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`; }
  return f3(x);
};
const coef = (x, unit) => (Math.abs(x - 1) < 1e-9 ? `$${unit}$` : Math.abs(x + 1) < 1e-9 ? `$-${unit}$` : `$${FR(x)}${unit}$`);
const distinct = (vals) => new Set(vals.map((v) => v.toPrecision(6))).size === vals.length;
const sgn = (x) => `${x > 0 ? '+' : x < 0 ? '-' : ''}${f3(Math.abs(x))}`;
const ch = (text, val, mistake, short, why, more) => ({ text, val, mistake, short, why, more });
const base = (id, lesson, concept, difficulty, format) => ({ id, ref: null, lesson, unit: lesson === 6 ? 9 : 10, concept, difficulty, format });
const K = '$k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$';

// ===============================================================================================================
// Lesson 6
// ---- closest approach to a fixed charge ----
const SHOT = [[5, 2, 0.3], [4, 5, 0.1], [2, 5, 0.045], [8, 5, 0.6], [5, 4, 0.9], [10, 2, 0.12]]; // Q μC, q μC, K J
const shotVals = (p) => { const [Q, q, E] = SHOT[p.k], R = (0.009 * Q * q) / E; return { R, root: Math.sqrt(R), two: 2 * R, inv: 1 / R }; };
const closest = {
  ...base('em-l6-closest', 6, 'How close a moving charge can get', 2, 'number'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SHOT.length) }),
  solve: (p) => shotVals(p).R,
  traps: (p) => { const v = shotVals(p); return { 'force-for-energy': [v.root], 'extra-half': [v.two], 'ratio-inverted': [v.inv] }; },
  make(p) {
    const [Q, q, E] = SHOT[p.k], v = shotVals(p), T = (x) => `$${f3(x)}$ m`;
    const fig = { kind: 'approach', params: {}, alt: 'A small positive bead q far away moves straight toward a fixed positive charge Q.' };
    const bars = { kind: 'bar-compare', params: { before: [1], after: [1], names: ['motion (start)', 'stored (end)'] }, alt: 'The energy of motion at the start equals the stored energy at the closest point.' };
    const calc = `\\frac{(9.0 \\times 10^9)(${Q} \\times 10^{-6})(${q} \\times 10^{-6})}{${E}}`;
    const vals = [
      ch(T(v.R), v.R, null, 'At the closest point the bead stops, so all its energy of motion is now stored.',
        `Right. All of the kinetic energy becomes potential energy: $K = \\frac{kQq}{r}$. So $r = \\frac{kQq}{K} = ${calc} = ${f3(v.R)}$ m.`,
        'After it stops, the push sends it back out. Very far away it has all of its starting energy again.'),
      ch(T(v.root), v.root, 'force-for-energy', 'This uses one over distance squared, which belongs to force, not to energy.',
        `This solves $K = \\frac{kQq}{r^2}$. That bottom belongs to the force. Potential energy has a plain $r$, so no square root is needed: $r = ${f3(v.R)}$ m.`,
        'Check the units. A force times a distance is an energy, so the energy formula has one less r on the bottom.'),
      ch(T(v.two), v.two, 'extra-half', 'The kinetic energy is already given, so it needs no extra half.',
        `This takes half of $${E}$ J. The half is part of $\\frac{1}{2}mv^2$, and that whole thing is already $${E}$ J. So $r = \\frac{kQq}{K} = ${f3(v.R)}$ m.`,
        'Two charges share one amount of stored energy. Do not halve it or double it.'),
      ch(T(v.inv), v.inv, 'ratio-inverted', 'This fraction is upside down; more energy should bring it closer.',
        `This is $\\frac{K}{kQq}$. Test it: a faster bead should get closer, so $K$ belongs on the bottom. That gives $r = ${f3(v.R)}$ m.`,
        'Before you trust a formula, change one thing in your head and see if the answer moves the right way.'),
    ];
    return {
      idea: 'A charge heading toward a like charge slows down. It stops where all its energy of motion has become stored energy.',
      simple: 'Roll a ball up a hill. It slows and stops. The faster you roll it, the higher it gets. Here the hill is the push from the other charge.',
      concepts: ['charge', 'kinetic', 'potentialEnergy', 'conservation', 'force', 'acceleration'],
      figure: fig,
      stem: `A charge $Q = +${Q}\\ \\mu\\text{C}$ is fixed in place. A small bead with charge $q = +${q}\\ \\mu\\text{C}$ is shot straight at it from very far away with $${E}$ J of kinetic energy, as shown. How close does the bead get? Ignore gravity. (${K})`,
      hint: 'What is the bead\'s speed at the closest point? Where did its energy go?',
      ...ordered(vals),
      steps: [
        { title: 'Look at the start.', text: `Very far away there is no stored energy. All of it is kinetic: $K = ${E}$ J.`, figure: fig },
        { title: 'Look at the closest point.', text: 'The bead stops for a moment, so its kinetic energy is zero. All of the energy is stored: $U = \\frac{kQq}{r}$.', figure: bars },
        { title: 'Set them equal.', text: `$r = \\frac{kQq}{K} = ${calc} = ${f3(v.R)}$ m.`, figure: null },
      ],
      mistakes: [
        { id: 'force-for-energy', text: '**Energy has one r.** Only the force has r².' },
        { id: 'extra-half', text: '**The half is already inside K.** Do not add another.' },
      ],
      more: 'Why not use constant acceleration: the push grows as the bead gets closer, so those formulas do not apply. Energy skips that problem. **Limiting case:** double the kinetic energy and it gets twice as close. **Units check:** (N·m²/C²)(C²)/J = m.',
    };
  },
};

// ---- work along a path with a detour ----
const pathVals = (p) => { const { q, A, B, C } = p; return { R: q * (A - B), who: -q * (A - B), leg: q * (C - B), long: q * (Math.abs(A - C) + Math.abs(C - B)) }; };
const path = {
  ...base('em-l6-path', 6, 'Work along a path with a detour', 2, 'number with sign'),
  gold: { q: 2, A: 50, C: 90, B: 20 },
  params: (r) => ({ q: pick(r, [2, 3, -2, -3]), A: pick(r, [50, 60, 80]), C: pick(r, [10, 90, 100]), B: pick(r, [20, 30, 70]) }),
  valid: (p) => distinct(Object.values(pathVals(p))),
  solve: (p) => pathVals(p).R,
  traps: (p) => { const v = pathVals(p); return { 'work-who': [v.who], 'last-leg': [v.leg], 'path-length': [v.long] }; },
  make(p) {
    const { q, A, B, C } = p, v = pathVals(p), T = (x) => `$${sgn(x)}\\ \\mu\\text{J}$`, par = (x) => (x < 0 ? `(${x})` : `${x}`);
    const fig = (x = {}) => ({ kind: 'path-points', params: { v: [`${A} V`, `${C} V`, `${B} V`], ...x }, alt: `Three points with their potentials: A at ${A} volts, C at ${C} volts and B at ${B} volts. A path goes from A to C and then to B.` });
    const vals = [
      ch(T(v.R), v.R, null, 'Only the start and the end matter, not the route between them.',
        `Right. $W = q(V_A - V_B) = (${q}\\ \\mu\\text{C})(${A} - ${B})$ V, which is $${sgn(v.R)}\\ \\mu\\text{J}$. The stop at C does not change this.`,
        'What you gain going to C, you give back coming from C. It is like climbing a hill on the way to a valley.'),
      ch(T(v.who), v.who, 'work-who', 'The size is right, but this is the work done by an outside push.',
        `This is $q(V_B - V_A)$, the change in potential energy. The field's own work is the opposite of that: $q(V_A - V_B) = ${sgn(v.R)}\\ \\mu\\text{J}$.`,
        'When the field does positive work, stored energy goes down. Think of gravity pulling a ball downhill.'),
      ch(T(v.leg), v.leg, 'last-leg', 'This counts only the last part of the trip, from C to B.',
        `This is the work from C to B alone. The trip starts at A, so the first part counts too. From A to B the total is $${sgn(v.R)}\\ \\mu\\text{J}$.`,
        'Add the two parts and C drops out: (A − C) + (C − B) is just A − B.'),
      ch(T(v.long), v.long, 'path-length', 'This adds the sizes of both parts, but their signs matter.',
        `This adds $|V_A - V_C|$ and $|V_C - V_B|$, as if every change counted as plus. The field can help on one part and fight on the other. With signs, the total is $${sgn(v.R)}\\ \\mu\\text{J}$.`,
        'A longer route does not cost more here. That is different from friction, which always takes energy away.'),
    ];
    return {
      idea: 'The work done by the electric field depends only on the starting point and the ending point, not on the path.',
      simple: 'You start on floor five and end on floor two. You may visit floor nine on the way. You still end up three floors lower.',
      concepts: ['charge', 'field', 'potential', 'work', 'potentialEnergy'],
      figure: fig(),
      stem: `A bead with charge $q = ${sgn(q)}\\ \\mu\\text{C}$ is moved from point A to point C, and then from C to point B, as shown. The potentials are $V_A = ${A}$ V, $V_C = ${C}$ V and $V_B = ${B}$ V. How much work does the electric field do on the bead over the whole trip?`,
      hint: 'Does it matter that the bead went through C?',
      ...ordered(vals),
      steps: [
        { title: 'Write the work for each part.', text: `A to C: $${par(q)}(${A} - ${C}) = ${f3(q * (A - C))}\\ \\mu\\text{J}$. C to B: $${par(q)}(${C} - ${B}) = ${f3(q * (C - B))}\\ \\mu\\text{J}$.`, figure: fig() },
        { title: 'Add the two parts.', text: `The C terms cancel: $${f3(q * (A - C))} + (${f3(q * (C - B))}) = ${f3(v.R)}\\ \\mu\\text{J}$.`, figure: fig() },
        { title: 'Check with the shortcut.', text: `Straight from A to B: $W = q(V_A - V_B) = ${par(q)}(${A} - ${B}) = ${f3(v.R)}\\ \\mu\\text{J}$. It matches.`, figure: fig({ direct: true }) },
      ],
      mistakes: [
        { id: 'path-length', text: '**The route does not matter.** Use only the two ends.' },
        { id: 'work-who', text: '**Field or outside push?** They do opposite amounts of work.' },
      ],
      more: 'Why the route drops out: each point has just one value of potential, so only the difference between the ends is left. **Limiting case:** a round trip back to A takes zero work in total. **Units check:** (μC)(V) = μJ.',
    };
  },
};

// ---- where the potential is zero between opposite charges ----
const ZV = [[4, 1], [1, 4], [3, 1], [1, 3], [2, 3], [3, 2], [1, 2], [2, 1]];
const zvVals = (p) => { const [a, b] = ZV[p.k], d = p.d; return { R: (d * a) / (a + b), field: (d * Math.sqrt(a)) / (Math.sqrt(a) + Math.sqrt(b)), flip: (d * b) / (a + b), mid: d / 2 }; };
const zeroV = {
  ...base('em-l6-zero-v', 6, 'Where the potential is zero', 3, 'number'),
  gold: { k: 0, d: 30 },
  params: (r) => ({ k: Math.floor(r() * ZV.length), d: pick(r, [30, 60, 90]) }),
  solve: (p) => zvVals(p).R,
  traps: (p) => { const v = zvVals(p); return { 'mix-V-E': [v.field], 'ratio-inverted': [v.flip], 'same-distance': [v.mid] }; },
  make(p) {
    const [a, b] = ZV[p.k], { d } = p, v = zvVals(p), T = (x) => `$${f3(x)}$ cm`, q = (n) => (n === 1 ? 'q' : `${n}q`);
    const fig = { kind: 'charges-shape', params: { shape: 'line', charges: [`+${q(a)}`, `−${q(b)}`], gap: `${d} cm` }, alt: `A charge +${q(a)} on the left and a charge −${q(b)} on the right, ${d} cm apart.` };
    const solved = { kind: 'charges-shape', params: { shape: 'point-two-charges', charges: [`+${q(a)}`, `−${q(b)}`], point: 'Z', at: a / (a + b), dist: [`${f3(v.R)} cm`, `${f3(v.flip)} cm`] }, alt: `The point Z where the potential is zero, ${f3(v.R)} cm from the positive charge.` };
    const vals = [
      ch(T(v.R), v.R, null, 'The plus and minus parts must be the same size, so charge over distance must match.',
        `Right. The potentials cancel where $\\frac{${a === 1 ? '' : a}q}{x} = \\frac{${b === 1 ? '' : b}q}{${d} - x}$. That gives $x = \\frac{${a}}{${a + b}}(${d}) = ${f3(v.R)}$ cm.`,
        'The point sits closer to the smaller charge. Being nearby makes up for being small.'),
      ch(T(v.field), v.field, 'mix-V-E', 'This uses distance squared, which is for fields, not for potential.',
        `This sets $\\frac{${a}}{x^2} = \\frac{${b}}{(${d} - x)^2}$, the rule for field sizes. Potential has a plain $x$ on the bottom, which gives ${f3(v.R)} cm.`,
        'The field is not zero at the right point, either. Between opposite charges both fields point the same way.'),
      ch(T(v.flip), v.flip, 'ratio-inverted', 'This is the distance from the other charge.',
        `The zero point is ${f3(v.flip)} cm from the negative charge. The question asks for the distance from the positive charge, which is $${d} - ${f3(v.flip)} = ${f3(v.R)}$ cm.`,
        'Check which charge is closer. The point must be nearer to the smaller one.'),
      ch(T(v.mid), v.mid, 'same-distance', 'Halfway works only when the two charges are the same size.',
        `At the midpoint both distances are ${f3(d / 2)} cm, so the larger charge wins and the potential is not zero. The point must shift toward the smaller charge, to $x = ${f3(v.R)}$ cm.`,
        'Put the midpoint into the formula and see. The two parts do not cancel there.'),
    ];
    return {
      idea: 'Potential is a number with a sign. Near opposite charges, the plus and minus parts can cancel at a point.',
      simple: 'A heater and an ice block sit in a room. Somewhere between them it feels just right. That spot is closer to the weaker one.',
      concepts: ['charge', 'potential', 'field', 'ratio', 'potentialEnergy'],
      figure: fig,
      stem: `A charge $+${q(a)}$ and a charge $-${q(b)}$ are fixed $${d}$ cm apart, as shown. At one point on the line between them, the electric potential is zero. How far is that point from the positive charge? Take the potential as zero far away.`,
      hint: 'Potential is kq/r, with the sign of the charge. When do two of them add to zero?',
      ...ordered(vals),
      steps: [
        { title: 'Write the total potential.', text: `At a distance $x$ from the positive charge, $V = \\frac{k(${a === 1 ? '' : a}q)}{x} - \\frac{k(${b === 1 ? '' : b}q)}{${d} - x}$.`, figure: fig },
        { title: 'Set it to zero.', text: `$\\frac{${a}}{x} = \\frac{${b}}{${d} - x}$, so $${a === 1 ? '' : a}(${d} - x) = ${b === 1 ? '' : b}x$.`, figure: fig },
        { title: 'Solve for the distance.', text: `$x = \\frac{(${a})(${d})}{${a} + ${b}} = ${f3(v.R)}$ cm.`, figure: solved },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Potential has r, not r².** Keep the two rules apart.' },
        { id: 'same-distance', text: '**The middle is not special.** The charges are different sizes.' },
      ],
      more: 'A charge placed at that point has no potential energy, but it still feels a push, because the field there is not zero. **Limiting case:** for equal sizes the point moves to the middle. **Units check:** cm in, cm out.',
    };
  },
};

// ---- work to bring in a third charge ----
const b3 = (p) => { const { a, b, c } = p; return { R: c * (a + b), all: c * (a + b) + a * b, one: c * a, who: -c * (a + b) }; };
const bringThird = {
  ...base('em-l6-third', 6, 'Work to bring in one more charge', 3, 'symbolic with sign'),
  gold: { a: 2, b: 1, c: 3 },
  params: (r) => ({ a: pick(r, [1, 2, 3, -1, -2, -3]), b: pick(r, [1, 2, 3, -1, -2, -3]), c: pick(r, [1, 2, 3, -1, -2]) }),
  valid: (p) => { const v = b3(p); return v.R !== 0 && v.all !== 0 && distinct(Object.values(v)); },
  solve: (p) => b3(p).R,
  traps: (p) => { const v = b3(p); return { 'old-pair': [v.all], 'one-source': [v.one], 'work-who': [v.who] }; },
  make(p) {
    const { a, b, c } = p, v = b3(p), T = (x) => coef(x, '\\frac{kq^2}{s}'), L = (n) => `${n > 0 ? '+' : '-'}${Math.abs(n) === 1 ? '' : Math.abs(n)}q`, U = (n) => L(n).replace('-', '−');
    const fig = (tgt) => ({ kind: 'charges-shape', params: { shape: 'triangle', charges: [U(c), U(a), U(b)], side: 's', ...(tgt ? { target: 0 } : {}) }, alt: `Charges ${U(a)} and ${U(b)} at the bottom corners of an equilateral triangle with side s, and ${U(c)} at the top corner.` });
    const pr = (x, y) => `\\frac{k(${L(x)})(${L(y)})}{s}`;
    const vals = [
      ch(T(v.R), v.R, null, 'The work equals the energy of the new pairs, the ones that include the new charge.',
        `Right. The new charge forms two pairs: $${pr(c, a)} + ${pr(c, b)}$. With signs, that adds to ${T(v.R)}.`,
        v.R > 0 ? 'The answer is positive, so the hand has to push against the repulsion overall.' : 'The answer is negative, so the hand has to hold the charge back. It would fall in by itself.'),
      ch(T(v.all), v.all, 'old-pair', 'This also counts the pair that was already there before.',
        `This adds $${pr(a, b)}$, the energy between the two bottom charges. They were in place before the move and did not change, so no new work goes into that pair. The work is ${T(v.R)}.`,
        'That number is the total energy of all three charges. The question asks only about the last step.'),
      ch(T(v.one), v.one, 'one-source', 'This counts only one of the two charges already there.',
        `This uses only the pair with $${L(a)}$. The charge $${L(b)}$ is also a distance $s$ away, so it forms a pair as well. Both together give ${T(v.R)}.`,
        'Count the lines you can draw from the new charge to the others. There is one pair for each line.'),
      ch(T(v.who), v.who, 'work-who', 'The size is right, but this is the work done by the electric force.',
        `The outside push and the electric force do opposite amounts of work when the charge starts and ends at rest. The outside work is the change in stored energy: ${T(v.R)}.`,
        'Like lifting a book: your hand does positive work while gravity does negative work.'),
    ];
    return {
      idea: 'To bring in one more charge, you supply only the energy of the new pairs it makes.',
      simple: 'Two kids are already in a room. A third walks in and shakes hands with each one. That is two new handshakes. The old one does not count.',
      concepts: ['charge', 'potentialEnergy', 'work', 'force', 'potential'],
      figure: fig(),
      stem: `Two charges, $${L(a)}$ and $${L(b)}$, are held at the bottom corners of an equilateral triangle with sides $s$. A charge $${L(c)}$ is brought slowly from very far away to the top corner, as shown, and held at rest. How much work does the outside push do on it?`,
      hint: 'Which pairs of charges are new?',
      ...ordered(vals),
      steps: [
        { title: 'Find the new pairs.', text: `The new charge $${L(c)}$ pairs with $${L(a)}$ and with $${L(b)}$. Each pair is a distance $s$ apart.`, figure: fig(true) },
        { title: 'Add their energies.', text: `$W = ${pr(c, a)} + ${pr(c, b)}$.`, figure: fig(true) },
        { title: 'Keep the signs.', text: `The pairs give $${c * a}$ and $${c * b}$ in units of $\\frac{kq^2}{s}$, so the total is ${T(v.R)}.`, figure: null },
      ],
      mistakes: [
        { id: 'old-pair', text: '**Leave out the old pair.** It was there before.' },
        { id: 'work-who', text: '**Outside push, not electric force.** Their signs are opposite.' },
      ],
      more: `Another way: find the potential at the empty corner, $V = \\frac{k(${L(a)})}{s} + \\frac{k(${L(b)})}{s}$, and multiply it by the new charge. **Limiting case:** if the two old charges were equal and opposite, the work would be zero. **Units check:** (N·m²/C²)(C²)/m = J.`,
    };
  },
};

// ---- two free beads share the energy ----
const twoRelease = {
  ...base('em-l6-two-release', 6, 'Two free charges flying apart', 3, 'symbolic'),
  gold: { n: 3, who: 'light' },
  params: (r) => ({ n: pick(r, [2, 3, 4, 5]), who: r() < 0.5 ? 'light' : 'heavy' }),
  solve: (p) => (p.who === 'light' ? p.n : 1) / (p.n + 1),
  traps: (p) => { const R = (p.who === 'light' ? p.n : 1) / (p.n + 1); return { 'ratio-inverted': [1 - R], 'energy-halves': [0.5], 'one-moves': [1] }; },
  make(p) {
    const { n, who } = p, light = who === 'light', R = (light ? n : 1) / (n + 1), T = (x) => coef(x, 'U_0'), M = `${n}m`;
    const fig = (x = {}) => ({ kind: 'two-beads', params: { masses: ['m', M], ...x }, alt: `Two positive beads side by side. The left one has mass m and the right one has mass ${M}.` });
    const vals = [
      ch(T(R), R, null, 'They get equal and opposite momentum, so the lighter bead takes more of the energy.',
        `Right. Their momenta match, so the light bead moves ${n} times as fast. With $K = \\frac{p^2}{2m}$, the light bead gets ${n} shares and the heavy bead gets 1. The ${light ? 'light' : 'heavy'} bead has ${T(R)}.`,
        'It is like a cannon and its ball. Both get the same push, but the ball carries away nearly all of the energy.'),
      ch(T(1 - R), 1 - R, 'ratio-inverted', `This is the share of the ${light ? 'heavy' : 'light'} bead.`,
        `The shares are ${n} for the light bead and 1 for the heavy one, out of ${n + 1}. This gives the ${light ? 'heavy' : 'light'} bead's share. The ${light ? 'light' : 'heavy'} bead has ${T(R)}.`,
        'Remember the cannon: the heavier thing barely moves, so it holds less energy of motion.'),
      ch(T(0.5), 0.5, 'energy-halves', 'The forces are equal, but the energy is not shared equally.',
        `The pushes are equal at every moment, so the momenta are equal. But the light bead travels farther during the push, so more work is done on it. The ${light ? 'light' : 'heavy'} bead has ${T(R)}.`,
        'Equal halves would be right only if the two masses were the same.'),
      ch(T(1), 1, 'one-moves', 'This gives one bead all the energy, but both beads are free to move.',
        `All of $U_0$ would go to one bead if the other were held in place. Here both fly off, so they split it. The ${light ? 'light' : 'heavy'} bead has ${T(R)}.`,
        'Look for the word fixed. If nothing is fixed, everything that can move takes a share.'),
    ];
    return {
      idea: 'Stored energy turns into motion for both beads. Equal momentum means the lighter bead gets the bigger share.',
      simple: 'A big kid and a small kid on ice push off each other. Both slide back. The small kid goes much faster and has more energy.',
      concepts: ['charge', 'potentialEnergy', 'kinetic', 'conservation', 'force', 'work', 'ratio'],
      figure: fig(),
      stem: `Two positively charged beads with masses $m$ and $${M}$ are held at rest close together, as shown. They store electric potential energy $U_0$. Both are released at the same time and fly far apart. What is the final kinetic energy of the ${light ? 'lighter' : 'heavier'} bead? Ignore gravity and friction.`,
      hint: 'The total momentum starts at zero and stays zero.',
      ...ordered(vals),
      steps: [
        { title: 'Use energy.', text: 'All the stored energy becomes motion: $K_1 + K_2 = U_0$.', figure: fig() },
        { title: 'Use momentum.', text: `The total stays zero, so the two momenta have the same size $p$: $mv_1 = ${M}v_2$.`, figure: fig({ arrows: true }) },
        { title: 'Split the energy.', text: `Since $K = \\frac{p^2}{2(\\text{mass})}$, $K_1 = ${n}K_2$. So the light bead gets $\\frac{${n}}{${n + 1}}U_0$ and the heavy bead gets $\\frac{1}{${n + 1}}U_0$.`, figure: null },
      ],
      mistakes: [
        { id: 'energy-halves', text: '**Equal pushes, not equal energy.** The lighter bead gets more.' },
        { id: 'one-moves', text: '**Both beads are free.** Each takes a share.' },
      ],
      more: 'The amounts of charge do not matter here, even if they differ, because the two forces are always equal and opposite. **Limiting case:** if the heavy bead were very heavy, it would hardly move and the light one would get nearly all the energy. **Units check:** each answer is a fraction of $U_0$, so it is in joules.',
    };
  },
};

// ===============================================================================================================
// Lesson 8
const SIZES = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]];
const rad = (n) => (n === 1 ? 'R' : `${n}R`);
const wired = (a, b, x = {}) => ({ kind: 'wired-spheres', params: { r: [a, b], labels: [rad(a), rad(b)], ...x }, alt: `Two metal spheres far apart, with radii ${rad(a)} and ${rad(b)}, joined by a long thin wire.` });

// ---- how charge splits between joined spheres of different sizes ----
const unequal = {
  ...base('em-l8-unequal', 8, 'Sharing charge between different spheres', 3, 'symbolic'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SIZES.length) }),
  solve: (p) => { const [a, b] = SIZES[p.k]; return a / (a + b); },
  traps: (p) => { const [a, b] = SIZES[p.k]; return { 'share-halve': [0.5], 'equal-density': [(a * a) / (a * a + b * b)], 'ratio-inverted': [b / (a + b)] }; },
  make(p) {
    const [a, b] = SIZES[p.k], n = a + b, R = a / n, T = (x) => coef(x, 'Q'), fig = wired(a, b);
    const vals = [
      ch(T(R), R, null, 'Charge flows until both spheres are at the same potential, so it splits by radius.',
        `Right. Joined metal has one potential: $\\frac{kQ_1}{${rad(a)}} = \\frac{kQ_2}{${rad(b)}}$. So the charge splits like the radii, ${a} to ${b}, and the sphere on the left gets $\\frac{${a}}{${n}}Q$.`,
        'A bigger sphere can hold more charge at the same potential. It has more capacitance.'),
      ch(T(0.5), 0.5, 'share-halve', 'Equal halves happen only when the spheres are the same size.',
        `With $\\frac{Q}{2}$ on each, the smaller sphere would be at a higher potential, and charge would keep flowing. It stops when the potentials match, with ${T(R)} on the left sphere.`,
        'Two tanks joined by a pipe end at the same water level, not with the same amount of water.'),
      ch(T((a * a) / (a * a + b * b)), (a * a) / (a * a + b * b), 'equal-density', 'This spreads the charge evenly over the surfaces, but the potential is what must match.',
        `This shares the charge by surface area, which goes as radius squared. The rule for joined metal is equal potential, $\\frac{kQ}{r}$, and that goes as plain radius. The left sphere gets ${T(R)}.`,
        'The charge is in fact packed more tightly on the smaller sphere. That is why sharp points spark.'),
      ch(T(b / n), b / n, 'ratio-inverted', 'This is the share of the other sphere.',
        `This gives the left sphere the share that belongs to the one of radius $${rad(b)}$. The larger sphere gets more charge. The left sphere, of radius $${rad(a)}$, gets ${T(R)}.`,
        'Check with the sizes. If the left one is smaller, its share must be less than half.'),
    ];
    return {
      idea: 'Joined metal objects end up at the same potential. For spheres, that means the charge splits in step with the radius.',
      simple: 'Join a thin glass and a wide glass with a straw. Water moves until the levels match. The wide glass ends up with more water.',
      concepts: ['charge', 'potential', 'conductor', 'ratio', 'capacitor', 'conservation'],
      figure: fig,
      stem: `Two metal spheres with radii $${rad(a)}$ (left) and $${rad(b)}$ (right) are very far apart and joined by a long thin wire, as shown. A total charge $Q$ is placed on them. How much charge ends up on the left sphere?`,
      hint: 'What must be the same for two pieces of metal joined by a wire?',
      ...ordered(vals),
      steps: [
        { title: 'Find what must match.', text: 'Charge moves through the wire until nothing pushes it any more. Then both spheres are at the same potential.', figure: fig },
        { title: 'Write both potentials.', text: `$\\frac{kQ_1}{${rad(a)}} = \\frac{kQ_2}{${rad(b)}}$, so $\\frac{Q_1}{Q_2} = \\frac{${a}}{${b}}$.`, figure: fig },
        { title: 'Share the total.', text: `$Q_1 + Q_2 = Q$ is split into ${n} parts, and the left sphere gets ${a}: $Q_1 = \\frac{${a}}{${n}}Q$.`, figure: { kind: 'bar-compare', params: { before: [a], after: [b], names: ['left', 'right'] }, alt: 'Bars comparing the shares of charge on the left and right spheres.' } },
      ],
      mistakes: [
        { id: 'share-halve', text: '**Equal halves need equal spheres.** These are different.' },
        { id: 'equal-density', text: '**Match the potential, not the charge per area.** Use the radius.' },
      ],
      more: 'Why they must be far apart: then each sphere\'s charge does not affect the potential of the other. **Limiting case:** joined to something as huge as the Earth, a small sphere keeps almost none of its charge. **Check:** the two shares add to $Q$.',
    };
  },
};

// ---- surface fields of joined spheres ----
const surfaceField = {
  ...base('em-l8-sharp', 8, 'Where the field is strongest on metal', 3, 'ratio'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SIZES.length) }),
  solve: (p) => { const [a, b] = SIZES[p.k]; return b / a; },
  traps: (p) => { const [a, b] = SIZES[p.k]; return { 'ratio-inverted': [a / b], 'mix-V-E': [1], 'equal-charge': [(b / a) ** 2] }; },
  make(p) {
    const [a, b] = SIZES[p.k], R = b / a, T = (x) => `$${FR(x)}$`, fig = wired(a, b);
    const vals = [
      ch(T(R), R, null, 'At the same potential, the field at the surface goes as one over the radius.',
        `Right. For a sphere, $V = \\frac{kQ}{r}$ and $E = \\frac{kQ}{r^2}$, so $E = \\frac{V}{r}$. The potentials match, so $\\frac{E_1}{E_2} = \\frac{r_2}{r_1} = ${FR(R)}$.`,
        'A sharp point is like a tiny sphere. Its field can be so strong that the air sparks, which is how a lightning rod works.'),
      ch(T(a / b), a / b, 'ratio-inverted', 'This is upside down; the smaller sphere has the stronger field.',
        `This puts the left radius on top. Since $E = \\frac{V}{r}$, the radius goes on the bottom, so the smaller sphere has the stronger field. The ratio is $${FR(R)}$.`,
        'Think of a pin and a ball at the same voltage. The spark jumps from the pin.'),
      ch(T(1), 1, 'mix-V-E', 'The potentials are equal, but that does not make the fields equal.',
        `The wire makes the potentials the same. The field also depends on how fast the potential drops, and that is faster near a small sphere. With $E = \\frac{V}{r}$, the ratio is $${FR(R)}$.`,
        'Two hills can have the same height, while one is much steeper. Field is the steepness.'),
      ch(T(R * R), R * R, 'equal-charge', 'This would be right for equal charges, but the charges are not equal.',
        `This uses $E = \\frac{kQ}{r^2}$ with the same $Q$ on both. The larger sphere holds more charge, in step with its radius. That cancels one power of $r$ and leaves $${FR(R)}$.`,
        'Always ask what the wire makes equal. It is the potential, never the charge.'),
    ];
    return {
      idea: 'On joined metal, the potential is the same everywhere. The field is strongest where the surface curves the most.',
      simple: 'Two slides start at the same height. One is short and steep. The other is long and gentle. The short one gives the wilder ride.',
      concepts: ['charge', 'field', 'potential', 'conductor', 'ratio', 'slope'],
      figure: fig,
      stem: `Two metal spheres with radii $${rad(a)}$ (left) and $${rad(b)}$ (right) are very far apart and joined by a long thin wire, as shown. The pair is charged. What is the ratio $\\frac{E_1}{E_2}$ of the electric field just outside the left sphere to the field just outside the right sphere?`,
      hint: 'The wire makes something equal. Write the field using that.',
      ...ordered(vals),
      steps: [
        { title: 'Find what is equal.', text: 'The wire joins them into one piece of metal, so both spheres have the same potential $V$.', figure: fig },
        { title: 'Write the field with the potential.', text: 'For a sphere, $V = \\frac{kQ}{r}$ and $E = \\frac{kQ}{r^2}$. Dividing gives $E = \\frac{V}{r}$.', figure: fig },
        { title: 'Take the ratio.', text: `$\\frac{E_1}{E_2} = \\frac{V/(${rad(a)})}{V/(${rad(b)})} = ${FR(R)}$.`, figure: { kind: 'bar-compare', params: { before: [b], after: [a], names: ['left', 'right'] }, alt: 'Bars comparing the field at the surface of the left and right spheres.' } },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Same potential, not same field.** They are different things.' },
        { id: 'equal-charge', text: '**The charges are not equal.** The larger sphere holds more.' },
      ],
      more: 'The charge per area follows the same pattern, since the field just outside metal is $\\frac{\\sigma}{\\varepsilon_0}$. **Limiting case:** for equal radii the ratio is 1. **Units check:** a field divided by a field has no units.',
    };
  },
};

// ---- charge on the outer surface of metal with a charge in its cavity ----
const cavVals = (p) => ({ R: p.Q + p.q, net: p.Q, minus: p.Q - p.q, inner: -p.q });
const cavity = {
  ...base('em-l8-cavity', 8, 'Charge on a metal object with a cavity', 2, 'number with sign'),
  gold: { Q: 5, q: 3 },
  params: (r) => ({ Q: pick(r, [5, 8, -4, -6, 2]), q: pick(r, [3, 7, -3, -5, 4]) }),
  valid: (p) => cavVals(p).R !== 0 && cavVals(p).minus !== 0 && distinct(Object.values(cavVals(p))),
  solve: (p) => cavVals(p).R,
  traps: (p) => { const v = cavVals(p); return { 'cavity-ignored': [v.net], 'induction-sign': [v.minus], 'inner-outer': [v.inner] }; },
  make(p) {
    const { Q, q } = p, v = cavVals(p), T = (x) => `$${sgn(x)}$ nC`, U = (x) => sgn(x).replace('-', '−');
    const fig = (x = {}) => ({ kind: 'cavity', params: { q: `${U(q)} nC`, ...x }, alt: `A solid piece of metal with a hollow space inside. A small charge of ${U(q)} nC sits in the hollow without touching the metal.` });
    const vals = [
      ch(T(v.R), v.R, null, 'The inner wall takes the opposite of the charge inside, and the rest goes outside.',
        `Right. The inner wall must hold $${sgn(-q)}$ nC so that the field in the metal is zero. The metal has $${sgn(Q)}$ nC in all, so the outer surface has $${Q} - (${-q}) = ${sgn(v.R)}$ nC.`,
        'From outside, it looks as if the charge in the hollow had simply been added to the metal.'),
      ch(T(v.net), v.net, 'cavity-ignored', 'This is the total on the metal, but part of it moved to the inner wall.',
        `$${sgn(Q)}$ nC is the net charge on the whole piece of metal. The charge in the hollow pulls $${sgn(-q)}$ nC onto the inner wall, so the outer surface is left with $${sgn(v.R)}$ nC.`,
        'This would be right for an empty hollow. Then all of the charge sits on the outside.'),
      ch(T(v.minus), v.minus, 'induction-sign', 'The charge on the inner wall has the wrong sign here.',
        `This puts $${sgn(q)}$ nC on the inner wall. Opposite charges attract, so the wall gets $${sgn(-q)}$ nC. That leaves $${sgn(v.R)}$ nC for the outer surface.`,
        'Draw a closed surface inside the metal. The field is zero there, so the total charge inside it must be zero.'),
      ch(T(v.inner), v.inner, 'inner-outer', 'This is the charge on the inner wall, not on the outer surface.',
        `$${sgn(-q)}$ nC is right for the wall of the hollow. The question asks about the outer surface. It holds the rest of the metal's charge: $${sgn(v.R)}$ nC.`,
        'A piece of metal with a hollow has two surfaces. Find the inner one first, then subtract it from the total.'),
    ];
    return {
      idea: 'The field inside metal is zero. So the wall of a hollow holds exactly the opposite of the charge inside it.',
      simple: 'A magnet pulls some paper clips to the inside of a box. The box still has the same number of clips. The rest are on the outside.',
      concepts: ['charge', 'conductor', 'field', 'gauss', 'conservation', 'flux'],
      figure: fig(),
      stem: `A piece of metal with a hollow space inside has a net charge of $${sgn(Q)}$ nC. A small bead with charge $${sgn(q)}$ nC hangs in the hollow without touching the metal, as shown. How much charge is on the outer surface of the metal?`,
      hint: 'The field inside the metal must be zero. What does that say about the inner wall?',
      ...ordered(vals),
      steps: [
        { title: 'Draw a surface inside the metal.', text: 'The field in the metal is zero, so no flux passes through this surface. By Gauss\'s law, the total charge inside it is zero.', figure: fig({ gauss: true }) },
        { title: 'Find the charge on the inner wall.', text: `It must cancel the bead: $${sgn(-q)}$ nC.`, figure: fig({ inner: -q > 0 ? '+' : '−' }) },
        { title: 'Find what is left for the outside.', text: `The metal holds $${sgn(Q)}$ nC in all: $${Q} - (${-q}) = ${sgn(v.R)}$ nC.`, figure: null },
      ],
      mistakes: [
        { id: 'cavity-ignored', text: '**Count the inner wall.** It takes part of the charge.' },
        { id: 'inner-outer', text: '**Two surfaces.** Check which one the question wants.' },
      ],
      more: 'Moving the bead around in the hollow shifts the charge on the inner wall, but not on the outside. **Limiting case:** with no bead, the inner wall has no charge at all. **Check:** inner plus outer equals the metal\'s net charge.',
    };
  },
};

// ---- field just outside a charged metal surface ----
const E0 = (s) => (s * 1e-9) / 8.85e-12;
const nearMetal = {
  ...base('em-l8-near-metal', 8, 'Field just outside a metal surface', 2, 'number'),
  gold: { s: 5, alt: 'zero' },
  params: (r) => ({ s: pick(r, [2, 4, 5, 8, 10]), alt: r() < 0.5 ? 'zero' : 'unit' }),
  solve: (p) => E0(p.s),
  traps: (p) => ({ 'sheet-for-metal': [E0(p.s) / 2], 'count-twice': [2 * E0(p.s)], ...(p.alt === 'zero' ? { 'zero-everywhere': [0] } : { 'unit-slip': [1000 * E0(p.s)] }) }),
  make(p) {
    const { s } = p, E = E0(s), T = (x) => (x === 0 ? '$0$' : x >= 1e5 ? `$${f3(x / 1e5)} \\times 10^5$ N/C` : `$${f3(x)}$ N/C`);
    const fig = (x = {}) => ({ kind: 'metal-surface', params: x, alt: 'The edge of a thick piece of metal with positive charge along its surface. Field arrows point straight out of the surface, and point P is just outside.' });
    const calc = `\\frac{${s} \\times 10^{-9}}{8.85 \\times 10^{-12}}`;
    const vals = [
      ch(T(E), E, null, 'All of the field leaves on the outside, because there is none inside the metal.',
        `Right. The field just outside metal is $E = \\frac{\\sigma}{\\varepsilon_0} = ${calc} = ${f3(E)}$ N/C. It points straight out from the surface.`,
        'This works for metal of any shape, as long as you are close enough that the surface looks flat.'),
      ch(T(E / 2), E / 2, 'sheet-for-metal', 'This is the rule for a thin sheet, whose field goes out both ways.',
        `$\\frac{\\sigma}{2\\varepsilon_0}$ is for a single thin sheet of charge, where half of the field goes each way. Inside metal there is no field, so all of it goes outward: $${f3(E)}$ N/C.`,
        'The charge elsewhere on the metal supplies the other half. It cancels the field inside and doubles it outside.'),
      ch(T(2 * E), 2 * E, 'count-twice', 'This doubles the rule that already counts everything.',
        `This uses $\\frac{2\\sigma}{\\varepsilon_0}$. Gauss's law with a small box gives $EA = \\frac{\\sigma A}{\\varepsilon_0}$, with nothing left to double. So $E = ${f3(E)}$ N/C.`,
        'Build the rule from the small box each time, and you will not have to guess whether to double.'),
      p.alt === 'zero'
        ? ch(T(0), 0, 'zero-everywhere', 'The field is zero inside the metal, not outside it.',
          `The field is zero in the metal itself. Just outside, the charge on the surface makes a strong field, $\\frac{\\sigma}{\\varepsilon_0} = ${f3(E)}$ N/C.`,
          'The surface is where the field jumps, from zero on one side to its full value on the other.')
        : ch(T(1000 * E), 1000 * E, 'unit-slip', 'Nano means ten to the minus nine, not ten to the minus six.',
          `This reads $${s}$ nC as if it were $${s}\\ \\mu\\text{C}$, which is 1000 times as much charge. With $${s} \\times 10^{-9}$ C on each square meter, the field is $${f3(E)}$ N/C.`,
          'Milli is minus three, micro is minus six, nano is minus nine. Write the power next to the number first.'),
    ];
    return {
      idea: 'There is no field inside metal. So all the field from its surface charge points outward, straight from the surface.',
      simple: 'A sprinkler hose lies against a wall. Water cannot go into the wall. So all of it sprays out on your side.',
      concepts: ['charge', 'conductor', 'field', 'gauss', 'density', 'flux'],
      figure: fig(),
      stem: `Near point P, the surface of a thick piece of metal holds $+${s}$ nC on each square meter. The charges are at rest. Point P is just outside the surface, as shown. What is the size of the electric field at P? ($\\varepsilon_0 = 8.85 \\times 10^{-12}\\ \\text{C}^2/(\\text{N·m}^2)$)`,
      hint: 'Draw a small box half inside the metal. Which of its faces have field through them?',
      ...ordered(vals),
      steps: [
        { title: 'Draw a small box.', text: 'One end is inside the metal and the other is just outside. Each end has area $A$.', figure: fig({ box: true }) },
        { title: 'Find the flux.', text: 'The field in the metal is zero, so the inside end has no flux. The sides have none either. Only the outside end counts: $\\Phi = EA$.', figure: fig({ box: true }) },
        { title: 'Use Gauss\'s law.', text: `The box holds $\\sigma A$, so $EA = \\frac{\\sigma A}{\\varepsilon_0}$ and $E = ${calc} = ${f3(E)}$ N/C.`, figure: null },
      ],
      mistakes: [
        { id: 'sheet-for-metal', text: '**Metal is not a thin sheet.** No field goes inward.' },
        { id: p.alt === 'zero' ? 'zero-everywhere' : 'count-twice', text: p.alt === 'zero' ? '**Zero inside, not outside.** The surface is the border.' : '**Nothing to double.** The box gives the whole answer.' },
      ],
      more: 'Why the field points straight out: any part along the surface would push the charges sideways, and they are at rest. **Limiting case:** with no charge on that spot, the field just outside it is zero. **Units check:** (C/m²) ÷ (C²/(N·m²)) = N/C.',
    };
  },
};

// ---- a charged sphere inside a shell, grounded or not ----
const shellGround = {
  ...base('em-l8-shell-ground', 8, 'A charged sphere inside a metal shell', 3, 'two-part'),
  gold: { a: 1, g: true },
  params: (r) => ({ a: pick(r, [1, 2, 3, -1, -2, -3]), g: r() < 0.5 }),
  solve: (p) => (p.g ? 'opp,0' : '0,E'),
  traps: (p) => (p.g ? { 'ground-neutral': ['0,E'], 'one-source': ['opp,E'], 'shell-blocks': ['0,0'] } : { 'inner-outer': ['opp,0', 'opp,E'], 'shell-blocks': ['0,0'] }),
  make(p) {
    const { a, g } = p, n = Math.abs(a), L = (x) => `${x > 0 ? '+' : '-'}${n === 1 ? '' : n}Q`, U = L(a).replace('-', '−'), c = n === 1 ? '' : n;
    const word = { opp: `$${L(-a)}$`, 0: 'zero' }, fld = { E: `$\\frac{${c}kQ}{r^2}$`, 0: 'zero' };
    const T = (s) => { const [x, y] = s.split(','); return `Shell charge ${word[x]}; field at P ${fld[y]}`; };
    const fig = (x = {}) => ({ kind: 'shell-ground', params: { q: U, ground: g, ...x }, alt: `A small metal sphere with charge ${U} at the center of a metal shell${g ? ' that is connected to the ground' : ''}. Point P is outside the shell.` });
    const opp = `$${L(-a)}$`, inn = -a > 0 ? '+' : '−', out = a > 0 ? '+' : '−';
    const choices = g ? [
      ch(T('opp,0'), 'opp,0', null, 'The ground supplies exactly enough charge to cancel the field outside.',
        `Right. The inner wall holds ${opp}. Charge flows through the wire until none is left on the outer surface. The sphere and shell together add to zero, so there is no field outside.`,
        'This is why sensitive wires are wrapped in grounded metal. Nothing inside can be felt outside.'),
      ch(T('0,E'), '0,E', 'ground-neutral', 'Grounding sets the potential to zero, not the charge.',
        `A ground wire lets charge move until the shell is at zero potential. The sphere inside pulls in charge of the opposite sign, so the shell ends with ${opp}, and the field outside is zero.`,
        'Ground is a huge supply of charge, not a drain that empties things. Ask what is nearby that attracts charge.'),
      ch(T('opp,E'), 'opp,E', 'one-source', 'The shell charge is right, but then the total inside is zero.',
        `The shell does hold ${opp}. A sphere through P then encloses the center charge and the shell's charge, which add to zero. By Gauss's law, the field at P is zero.`,
        'Use your own first result in the second part. The field outside depends on both objects together.'),
      ch(T('0,0'), '0,0', 'shell-blocks', 'The field is zero, but only because the shell picked up charge.',
        `Metal does not block a field just by being there. The field outside is zero because the shell gained ${opp} from the ground. With zero charge on it, there would be a field at P.`,
        'Take away the ground wire and an uncharged shell lets the field be felt outside.'),
    ] : [
      ch(T('0,E'), '0,E', null, 'The shell stays neutral overall, so outside you feel only the center charge.',
        `Right. The shell started neutral and touches nothing, so its net charge stays zero. A sphere through P holds only $${L(a)}$, and the field is ${fld.E}.`,
        'Charge does move inside the shell: one sign on the inner wall and the other on the outside. They still add to zero.'),
      ch(T('opp,0'), 'opp,0', 'inner-outer', 'This counts only the inner wall of the shell and forgets its outer surface.',
        `The inner wall does hold ${opp}. But the shell is neutral overall, so its outer surface holds $${L(a)}$. The total is zero, and the field outside is ${fld.E}.`,
        'This would be right if the shell were connected to the ground. Then the outer charge could leave.'),
      ch(T('opp,E'), 'opp,E', 'inner-outer', 'The field is right, but the shell has two surfaces that cancel each other.',
        `The inner wall has ${opp} and the outer surface has $${L(a)}$. The net charge on the shell is zero, as it was at the start. No charge can get on or off it.`,
        'Charge can shift around inside an object, but the total cannot change without a path in or out.'),
      ch(T('0,0'), '0,0', 'shell-blocks', 'A neutral shell does not block the field of a charge inside it.',
        `The shell is neutral, but it does not hide the center charge. A sphere through P holds a net charge of $${L(a)}$, so the field there is ${fld.E}.`,
        'A shell protects what is inside from charges outside. It hides a charge inside only when it is grounded.'),
    ];
    return {
      idea: g ? 'A grounded shell picks up the opposite of the charge inside it. Then nothing can be felt outside.' : 'A neutral shell that touches nothing stays neutral. Outside, you still feel the charge at its center.',
      simple: g ? 'A noisy toy sits in a box. The box is joined to a huge store of quiet. It takes just enough quiet to cancel the noise. Outside you hear nothing.' : 'You wrap a lamp in clear glass. The glass adds no light of its own. Outside, you see the lamp just as before.',
      concepts: ['charge', 'conductor', 'field', 'gauss', 'ground', 'potential', 'conservation'],
      figure: fig(),
      stem: `A small metal sphere with charge $${L(a)}$ is at the center of a thick metal shell that starts out neutral. ${g ? 'The shell is connected to the ground by a wire' : 'The shell touches nothing and has no connection to the ground'}, as shown. Point P is outside the shell, a distance $r$ from the center. After the charges settle, what are the net charge on the shell and the size of the electric field at P?`,
      hint: g ? 'Grounded means zero potential. What can flow through the wire?' : 'Can the shell gain or lose any charge?',
      choices, answer: 0,
      steps: [
        { title: 'Find the charge on the inner wall.', text: `The field in the metal is zero. So the inner wall holds ${opp}, the opposite of the center charge.`, figure: fig({ inner: inn }) },
        g ? { title: 'Let the ground do its part.', text: 'Like charges on the outer surface push each other away through the wire. They leave until the shell is at zero potential.', figure: fig({ inner: inn }) }
          : { title: 'Find the charge on the outside.', text: `The shell must stay neutral, so its outer surface holds $${L(a)}$. The net charge is zero.`, figure: fig({ inner: inn, outer: out }) },
        { title: 'Find the field at P.', text: g ? `A sphere through P holds $${L(a)}$ and $${L(-a)}$, which add to zero. By Gauss's law, the field is zero.` : `A sphere through P holds a net charge of $${L(a)}$. By Gauss's law, $E = \\frac{${c}kQ}{r^2}$.`, figure: null },
      ],
      mistakes: [
        { id: g ? 'ground-neutral' : 'inner-outer', text: g ? '**Grounded does not mean uncharged.** It means zero potential.' : '**Count both surfaces.** The shell stays neutral in all.' },
        { id: 'shell-blocks', text: '**A shell alone does not block a field.** It needs charge from the ground.' },
      ],
      more: `${g ? 'Take the wire away now and nothing changes: the shell keeps its charge and the field outside stays zero.' : 'Connect the shell to the ground now and the outer charge would leave, and the field outside would drop to zero.'} **Limiting case:** with no charge on the sphere, both answers are zero. **Units check:** (N·m²/C²)(C)/m² = N/C.`,
    };
  },
};

// ---- potential from the area under an E-x graph ----
const EX = [[40, 3, 200], [60, 2, 150], [50, 4, 180], [80, 3, 250], [20, 5, 90], [100, 2, 320], [30, 4, 100], [40, 5, 260]]; // E₀ V/m, d m, V at x = 0
const exVals = (p) => { const [E, d, V] = EX[p.k], A = (E * d) / 2; return { A, R: V - A, box: V - 2 * A, plus: V + A }; };
const fieldArea = {
  ...base('em-l6-field-area', 6, 'Potential from a field graph', 2, 'number from a graph'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * EX.length) }),
  valid: (p) => { const v = exVals(p); return v.box > 0 && distinct([v.R, v.box, v.plus, v.A]); },
  solve: (p) => exVals(p).R,
  traps: (p) => { const v = exVals(p); return { 'box-for-triangle': [v.box], 'lost-minus': [v.plus], 'change-only': [v.A] }; },
  make(p) {
    const [E, d, V] = EX[p.k], v = exVals(p), T = (x) => `$${f3(x)}$ V`, step = E <= 20 ? 5 : E <= 40 ? 10 : 20;
    const g = (more, alt) => ({ kind: 'plot', params: { x: [0, d, 1], y: [0, Math.ceil(E / step) * step, step], xl: 'x (m)', yl: 'E (V/m)', curves: [{ pts: [[0, E], [d, 0]] }], ...more }, alt });
    const fig = g({}, `A graph of the electric field against position: a straight line that falls from ${E} volts per meter at zero to zero at ${d} meters.`);
    const area = g({ shade: [[[0, E], [d, 0]]] }, 'The same graph with the triangle under the line shaded.');
    const vals = [
      ch(T(v.R), v.R, null, 'The potential drops by the area of the triangle under the line.',
        `Right. The area is $\\frac{1}{2}(${E})(${d}) = ${f3(v.A)}$ V. Moving along the field lowers the potential, so it is $${V} - ${f3(v.A)} = ${f3(v.R)}$ V.`,
        'The field is strong at first, so the potential drops quickly there. Near the end the field is weak, and the potential hardly changes.'),
      ch(T(v.box), v.box, 'box-for-triangle', 'This uses the full field the whole way, but the field gets weaker.',
        `This takes away the whole rectangle, $(${E})(${d}) = ${f3(2 * v.A)}$ V. The field falls evenly to zero, so only half of that counts: $${f3(v.A)}$ V.`,
        'The rule "field times distance" works only when the field stays the same. Otherwise use the area under the graph.'),
      ch(T(v.plus), v.plus, 'lost-minus', 'This adds the area, but along the field the potential goes down.',
        `The area is right, but $\\Delta V = -\\int E\\,dx$ has a minus sign. The field points along positive x, so the potential drops to $${f3(v.R)}$ V.`,
        'A field always points from high potential to low potential, like water that runs downhill. If you walk with the field, you walk down.'),
      ch(T(v.A), v.A, 'change-only', 'This is only how much the potential changes, not where it ends up.',
        `The area $${f3(v.A)}$ V is the drop. The potential started at $${V}$ V, so it ends at $${V} - ${f3(v.A)} = ${f3(v.R)}$ V.`,
        'An area always gives a change. To get the final value, you need the starting value too.'),
    ];
    return {
      idea: 'On a graph of field against position, the area under the line tells how much the potential drops.',
      simple: 'Walk down a hill that gets flatter and flatter. The steepness at each step tells how much lower you get. Add up all the steps and you know how far down you came.',
      concepts: ['potential', 'field', 'slope'],
      figure: fig,
      stem: `The electric field in a region points in the positive x direction. Its strength $E$ depends on the position $x$, as shown. The electric potential at $x = 0$ is $${V}$ V. What is the potential at $x = ${d}$ m?`,
      hint: 'Multiply the units of the two axes. What do you get?',
      ...ordered(vals),
      steps: [
        { title: 'See what the area means.', text: 'A volt per meter times a meter is a volt. So the area under this graph is a change in potential.', figure: fig },
        { title: 'Find the area.', text: `It is a triangle: $\\frac{1}{2}(${E}\\ \\text{V/m})(${d}\\ \\text{m}) = ${f3(v.A)}$ V.`, figure: area },
        { title: 'Choose the sign.', text: `$\\Delta V = -\\int E\\,dx = -${f3(v.A)}$ V. You move the same way the field points, so the potential drops.`, figure: { kind: 'readgraph', params: { id: 'E-x', only: 'area', tall: 168 }, alt: 'The area under a graph of field against position is the drop in potential.' } },
        { title: 'Add the start.', text: `$V = ${V} - ${f3(v.A)} = ${f3(v.R)}$ V.`, figure: null },
      ],
      mistakes: [
        { id: 'box-for-triangle', text: '**It is a triangle, not a box.** The field is not the same everywhere.' },
        { id: 'lost-minus', text: '**Along the field, the potential drops.** Subtract the area.' },
      ],
      more: 'Backward it is a slope: on a graph of potential against position, the field is minus the slope. **Check:** the field is zero at the end, so the potential graph is flat there.',
    };
  },
};

export const LESSON6 = [closest, path, zeroV, bringThird, twoRelease, fieldArea];
export const LESSON8 = [unequal, surfaceField, cavity, nearMetal, shellGround];
