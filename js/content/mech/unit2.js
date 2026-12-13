// AP Physics C: Mechanics, Unit 2 question templates for lesson 3 (center of mass) and lesson 4 (Newton's laws and force diagrams).
// Same shape as js/content/em/templates.js. `ref` names the private question an exam-style twin shares a skill with; everything else
// about it (situation, numbers, wording, drawing) is StudyFox's own. Lessons 5 to 7 are in unit2-more.js. DOM-free.
import { pick, ordered, cap } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { MECH_CONCEPTS } from './concepts.js';

export const rad = (d) => (d * Math.PI) / 180;
export const one = (x) => x.toFixed(1);
export const MS2 = '\\ \\text{m/s}^2';
/** A choice: text, value, mistake id (null when right), the short reason, the full reason, explain more. */
export const C = (text, val, mistake, short, why, more, extra = {}) => ({ text, val, mistake, short, why, more, ...extra });
export const S = (title, text, figure = null) => ({ title, text, figure });
/** 'A' or 'An' before a number read aloud: an 80 kg crate. */
export const aN = (n) => (/^(8|11$|18$)/.test(String(n)) ? 'An' : 'A');
/** Adds every key idea whose word the question uses, after the ones listed by hand. */
export const withIdeas = (t) => ({ ...t, make(p) {
  const q = t.make(p), said = [q.stem, q.check || '', ...q.steps.flatMap((s) => [s.text, s.why || '']), ...q.choices.flatMap((c) => [c.text, c.why, c.more]), q.more, ...q.mistakes.map((m) => m.text)].join(' ').replace(/\$[^$]*\$/g, 'X').replace(/\*\*/g, '');
  return { ...q, concepts: [...new Set([...q.concepts, ...Object.entries(MECH_CONCEPTS).filter(([, c]) => c.word.test(said)).map(([id]) => id)])] };
} });

// ===== Lesson 3: center of mass ================================================================================
const rodMasses = {
  id: 'mech-l3-rod', ref: null, lesson: 3, unit: 2, topic: '2.1', concept: 'Center of mass of two objects', difficulty: 1, format: 'number with units',
  gold: { a: 1, b: 4, x1: 2, x2: 7 },
  params: (r) => ({ a: pick(r, [1, 2, 3, 4, 5, 6]), b: pick(r, [1, 2, 3, 4, 5, 6]), x1: pick(r, [1, 2, 3]), x2: pick(r, [5, 6, 7, 8]) }),
  valid: (p) => { const cm = (p.a * p.x1 + p.b * p.x2) / (p.a + p.b); return p.a !== p.b && distinct([cm, (p.x1 + p.x2) / 2, p.x1 + p.x2 - cm, cm - p.x1]); },
  solve: (p) => (p.a * p.x1 + p.b * p.x2) / (p.a + p.b),
  traps: (p) => ({ 'm-cm-middle': [(p.x1 + p.x2) / 2], 'm-cm-swap': [(p.b * p.x1 + p.a * p.x2) / (p.a + p.b)], 'm-cm-wrong-end': [(p.a * p.x1 + p.b * p.x2) / (p.a + p.b) - p.x1] }),
  make(p) {
    const { a, b, x1, x2 } = p, M = a + b, cm = (a * x1 + b * x2) / M, A = `${one(a)} kg`, B = `${one(b)} kg`, heavy = b > a ? 'right' : 'left', sz = (m) => +(7 + 2 * m ** 0.8).toFixed(1);
    const g = (more, alt) => F('rod', { range: [0, 9, 1], masses: [{ x: x1, m: A, r: sz(a) }, { x: x2, m: B, r: sz(b) }], ...more }, alt), num = (x) => `$x = ${f3(x)}$ m`;
    const swap = (b * x1 + a * x2) / M;
    return {
      idea: 'The center of mass is an average of the positions, and heavier objects count more.',
      simple: 'Two friends sit on a plank. To balance it, you stand closer to the heavier friend. The balance point always sits nearer to the heavy side.',
      concepts: ['m-cm', 'm-system'],
      figure: g({}, `A light rod along the x-axis with a ${A} ball at ${x1} m and a ${B} ball at ${x2} m.`),
      stem: `Two small balls are joined by a rod so light that its mass can be ignored, as shown. The $${one(a)}$ kg ball is at $x = ${x1}$ m and the $${one(b)}$ kg ball is at $x = ${x2}$ m. Where is the center of mass?`,
      hint: 'Multiply each position by the mass that sits there. Then divide by the total mass.',
      ...ordered([
        C(num(cm), cm, null, 'Each position is weighted by its own mass.', `Right. $x_{cm} = \\frac{(${a})(${x1}) + (${b})(${x2})}{${M}} = ${f3(cm)}$ m. It is closer to the heavier ball.`, 'Check by balancing. Measure from the center of mass: mass times distance comes out the same on both sides.'),
        C(num((x1 + x2) / 2), (x1 + x2) / 2, 'm-cm-middle', 'This is the middle of the rod, which ignores the two masses.', `This is the plain average of $${x1}$ and $${x2}$. It would be right only if the two balls had equal masses.`, 'A hammer does not balance at the middle of its handle. It balances close to its heavy head.'),
        C(num(swap), swap, 'm-cm-swap', 'Each mass was multiplied by the position of the other ball.', `This pairs $${a}$ kg with $${x2}$ m and $${b}$ kg with $${x1}$ m. The result lands nearer to the lighter ball, which cannot be right.`, `Before you calculate, look for the heavier side. Here it is on the ${heavy}, so the center of mass has to be ${heavy} of the middle.`),
        C(num(cm - x1), cm - x1, 'm-cm-wrong-end', 'This is the distance from the left ball, not the position on the axis.', `The center of mass is $${f3(cm - x1)}$ m away from the left ball. But $x$ is measured from the origin, and the left ball is at $x = ${x1}$ m.`, 'A position is always measured from where the axis says zero. Add the starting position of the ball to get back to the axis.'),
      ]),
      steps: [
        S('Guess the side first.', `The heavier ball is on the ${heavy}. So the center of mass is ${heavy} of the middle, $x = ${f3((x1 + x2) / 2)}$ m.`, g({ cm: (x1 + x2) / 2, cmLabel: 'middle' }, 'The rod with its middle marked.')),
        S('Weight each position by its mass.', `$x_{cm} = \\frac{m_1x_1 + m_2x_2}{m_1 + m_2} = \\frac{(${a})(${x1}) + (${b})(${x2})}{${a} + ${b}}$.`, g({}, 'The rod with both masses.')),
        S('Calculate and check.', `$x_{cm} = \\frac{${a * x1 + b * x2}}{${M}} = ${f3(cm)}$ m, which is on the heavier side.`, g({ cm }, 'The rod balancing at its center of mass.')),
      ],
      mistakes: [{ id: 'm-cm-middle', text: '**Halfway works only for equal masses.**' }, { id: 'm-cm-swap', text: '**Pair each mass with its own position.**' }],
      more: 'You can put the origin anywhere. If you put it at the center of mass, the sum of mass times position comes out to exactly zero.',
    };
  },
};

const third = {
  id: 'mech-l3-third', ref: null, lesson: 3, unit: 2, topic: '2.1', concept: 'Placing a mass to balance a system', difficulty: 2, format: 'number with units',
  gold: { a: 5, da: 3, b: 3, db: 1, c: 4 },
  params: (r) => ({ a: pick(r, [3, 4, 5, 6]), da: pick(r, [2, 3, 4]), b: pick(r, [1, 2, 3]), db: pick(r, [1, 2]), c: pick(r, [2, 4, 5, 8]) }),
  valid: (p) => { const x = (p.a * p.da - p.b * p.db) / p.c; return x > 0.4 && x <= 4.6 && p.da > p.db && distinct([x, (p.a * p.da) / p.c, p.da - p.db, (p.a * p.da + p.b * p.db) / p.c]) && Math.abs(x - p.db) >= 1.9; },
  solve: (p) => (p.a * p.da - p.b * p.db) / p.c,
  traps: (p) => ({ 'm-cm-left-out': [(p.a * p.da) / p.c], 'm-cm-equal-parts': [p.da - p.db], 'm-cm-wrong-end': [(p.a * p.da + p.b * p.db) / p.c] }),
  make(p) {
    const { a, da, b, db, c } = p, x = (a * da - b * db) / c, sz = (m) => +(7 + 1.8 * m ** 0.8).toFixed(1), num = (v) => `$x = ${f3(v)}$ m`;
    const base = [{ x: -da, m: `${one(a)} kg`, r: sz(a) }, { x: db, m: `${one(b)} kg`, r: sz(b) }];
    const g = (more, alt) => F('rod', { range: [-5, 5, 1], masses: base, ...more }, alt);
    return {
      idea: 'To balance at the origin, mass times position has to add up to zero.',
      simple: 'Think of a mobile hanging over a crib. Each toy pulls its side down. You add the last toy at just the right spot so it all hangs level.',
      concepts: ['m-cm', 'm-system'],
      figure: g({}, `A light beam along the x-axis with ${a} kg at ${-da} m and ${b} kg at ${db} m.`),
      stem: `A light beam has a $${one(a)}$ kg lamp at $x = -${da}$ m and a $${one(b)}$ kg lamp at $x = +${db}$ m, as shown. Where should a $${one(c)}$ kg speaker hang so that the center of mass of all three is at $x = 0$?`,
      hint: 'What does the sum of mass times position have to be if the center of mass is at zero?',
      ...ordered([
        C(num(x), x, null, 'This makes the sum of mass times position equal to zero.', `Right. $(${a})(-${da}) + (${b})(${db}) + ${c}x = 0$ gives $x = \\frac{${a * da} - ${b * db}}{${c}} = ${f3(x)}$ m.`, 'Both right-hand objects help to balance the left lamp. The small lamp already does part of the job, so the speaker has less to do.'),
        C(num((a * da) / c), (a * da) / c, 'm-cm-left-out', 'This forgets that the smaller lamp already helps on the right side.', `This balances only the $${a}$ kg lamp: $\\frac{(${a})(${da})}{${c}}$. The $${b}$ kg lamp on the right already balances part of it.`, 'Every object in the group counts. Write one term for each of the three before you solve for anything.'),
        C(num(da - db), da - db, 'm-cm-equal-parts', 'This adds up the positions without using the masses.', `This makes the three positions add to zero: $-${da} + ${db} + ${f3(da - db)} = 0$. The objects have different masses, so the positions do not count equally.`, 'A heavy lamp far out matters much more than a small one close in. That is why each position is multiplied by its mass.'),
        C(num((a * da + b * db) / c), (a * da + b * db) / c, 'm-cm-wrong-end', 'This treats both lamps as if they hung on the left side.', `This adds $${b * db}$ instead of subtracting it. The $${b}$ kg lamp is on the positive side, so it already helps to balance the other one.`, 'Signs say which side something is on. Left of zero is negative and right of zero is positive.'),
      ]),
      steps: [
        S('Write what balance at zero means.', '$x_{cm} = \\frac{\\sum mx}{\\sum m} = 0$. So the top of the fraction, $\\sum mx$, has to be zero.', g({ cm: 0, cmLabel: 'wanted here' }, 'The beam with the wanted balance point at zero.')),
        S('Put in the two lamps.', `$(${a})(-${da}) + (${b})(+${db}) = ${-a * da + b * db}$ kg·m. The left side is winning.`, g({}, 'The beam with the two lamps.')),
        S('Find where the speaker goes.', `It must add $+${a * da - b * db}$ kg·m. So $${c}x = ${a * da - b * db}$ and $x = ${f3(x)}$ m.`, g({ masses: [...base, { x, m: `${one(c)} kg`, r: sz(c), cls: 'qf-net' }], cm: 0 }, 'The beam balancing with all three objects in place.')),
      ],
      mistakes: [{ id: 'm-cm-left-out', text: '**One term for every mass.** Do not skip the small ones.' }, { id: 'm-cm-wrong-end', text: '**Left is negative.** Keep the signs of the positions.' }],
      more: 'You did not need the total mass. It sits on the bottom of the fraction, and a fraction is zero whenever its top is zero.',
    };
  },
};

const ROOT = { 1: '\\sqrt{2}', 2: '\\sqrt[3]{2}', 3: '\\sqrt[4]{2}' };
const density = {
  id: 'mech-l3-density', ref: null, lesson: 3, unit: 2, topic: '2.1', concept: 'Center of mass by integration', difficulty: 3, format: 'expression',
  gold: { n: 1, o: 0 },
  params: (r) => ({ n: pick(r, [1, 2, 3]), o: pick(r, [0, 1, 2, 3]) }),
  solve: (p) => (p.n + 1) / (p.n + 2),
  traps: (p) => ({ 'm-cm-middle': [0.5], 'm-cm-wrong-end': [1 / (p.n + 2)], 'm-cm-half-mass': [0.5 ** (1 / (p.n + 1))] }),
  make(p) {
    const { n } = p, o = ['thin rod', 'baseball bat', 'wind turbine blade', 'fishing pole'][p.o], k = ['b', 'c', 'b', 'c'][p.o], pw = n === 1 ? 'x' : `x^${n}`, cm = (n + 1) / (n + 2), L = (a, b) => `$\\frac{${a === 1 ? '' : a}L}{${b}}$`;
    const g = (more, alt) => F('rod', { range: [0, 1, 1], density: n, ends: ['0', 'L'], unit: 'x', ...more }, alt);
    return {
      idea: 'Cut the rod into tiny pieces, weight each position by its mass, and add them up.',
      simple: 'A baseball bat is heavier at the fat end. So it balances on your finger closer to that end. The math finds exactly where.',
      concepts: ['m-cm', 'm-density', 'm-integral'],
      figure: g({}, 'A rod along the x-axis from 0 to L. It is shaded more and more darkly toward L, where it has more mass.'),
      stem: `A ${o} of length $L$ lies along the $x$-axis with its light end at $x = 0$. Its mass per length grows along it as $\\lambda = ${k}${pw}$, where $${k}$ is a constant. Where is its center of mass?`,
      hint: 'A short piece at $x$ has mass $dm = \\lambda\\,dx$. You need two integrals, one for the total mass.',
      ...ordered([
        C(L(n + 1, n + 2), cm, null, 'Each piece is weighted by its own mass, then divided by the total.', `Right. $\\int_0^L x\\,\\lambda\\,dx = \\frac{${k}L^${n + 2}}{${n + 2}}$ and $M = \\int_0^L \\lambda\\,dx = \\frac{${k}L^${n + 1}}{${n + 1}}$. Dividing gives $\\frac{${n + 1}}{${n + 2}}L$.`, 'The constant cancels, as it should. Where something balances cannot depend on how heavy it is overall, only on how the mass is spread out.'),
        C(L(1, 2), 0.5, 'm-cm-middle', 'The middle is right only if the mass is spread evenly.', 'That works for an even rod, where $\\lambda$ is the same everywhere. Here the far end has more mass, so the balance point shifts toward it.', 'An even ruler balances at its middle. Tape a coin to one end and the balance point moves toward the coin.'),
        C(L(1, n + 2), 1 / (n + 2), 'm-cm-wrong-end', 'This is measured from the heavy end, not from zero.', `This is the distance from the heavy end: $L - \\frac{${n + 1}}{${n + 2}}L = \\frac{L}{${n + 2}}$. The light end is at $x = 0$, so the answer must be past the middle.`, 'Ask which end is heavier before you calculate. An answer on the light side of the middle has to be wrong.'),
        C(`$\\frac{L}{${ROOT[n]}}$`, 0.5 ** (1 / (n + 1)), 'm-cm-half-mass', 'This spot has equal mass on each side, which is not the same thing.', 'At this point half of the mass is on each side. But the mass on the light side sits farther away on average, so the rod would tip.', 'On a seesaw, a light child far out can balance a heavy adult close in. Equal mass on both sides is not what balances it.'),
      ]),
      steps: [
        S('Look at one thin piece.', `A piece at position $x$ with width $dx$ has mass $dm = \\lambda\\,dx = ${k}${pw}\\,dx$.`, g({ slice: 0.45 }, 'The rod with one thin piece marked dm.')),
        S('Add up the mass.', `$M = \\int_0^L ${k}${pw}\\,dx = \\frac{${k}L^${n + 1}}{${n + 1}}$.`, g({ slice: 0.7 }, 'The rod with another thin piece marked.')),
        S('Add up position times mass.', `$\\int_0^L x\\,dm = \\int_0^L ${k}x^${n + 1}\\,dx = \\frac{${k}L^${n + 2}}{${n + 2}}$.`, g({ slice: 0.9 }, 'The rod with a thin piece near the heavy end.')),
        S('Divide.', `$x_{cm} = \\frac{1}{M}\\int x\\,dm = \\frac{${n + 1}}{${n + 2}}L$. It is on the heavy side of the middle.`, g({ cm, cmLabel: 'center of mass' }, 'The rod balancing closer to its heavy end.')),
      ],
      mistakes: [{ id: 'm-cm-half-mass', text: '**Balance is not "half the mass on each side."** Distance counts too.' }, { id: 'm-cm-middle', text: '**The middle is only for an even rod.**' }],
      more: 'In general, if the density grows as $x^n$, the center of mass is at $\\frac{n+1}{n+2}L$. An even rod has $n = 0$, which gives $\\frac{L}{2}$, just as it should.',
    };
  },
};

const walk = {
  id: 'mech-l3-walk', ref: null, lesson: 3, unit: 2, topic: '2.1', concept: 'A system with no outside push', difficulty: 2, format: 'number with units',
  gold: { m: 50, M: 150, L: 4, o: 0 },
  params: (r) => ({ m: pick(r, [40, 50, 60, 70, 80]), M: pick(r, [100, 120, 140, 150, 200, 240]), L: pick(r, [3, 4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([(p.m * p.L) / (p.m + p.M), (p.m * p.L) / p.M, (p.M * p.L) / (p.m + p.M), p.L / 2]),
  solve: (p) => (p.m * p.L) / (p.m + p.M),
  traps: (p) => ({ 'm-cm-moves': [(p.m * p.L) / p.M], 'm-cm-swap': [(p.M * p.L) / (p.m + p.M)], 'm-cm-middle': [p.L / 2] }),
  make(p) {
    const { m, M, L } = p, [who, boat, on, off] = [['student', 'raft', 'a still pond', 'water'], ['skater', 'sled', 'smooth ice', 'ice'], ['worker', 'cart', 'a level track with no friction', 'track']][p.o], d = (m * L) / (m + M), num = (x) => `$${f3(x)}$ m`;
    const g = (bar, at, more, alt) => F('rod', { range: [0, 8, 8], ends: [' ', ' '], bar, masses: [{ x: at, m: who, r: 9, cls: 'qf-net' }], unit: ' ', ...more }, alt);
    return {
      idea: 'With no outside push, the center of mass stays put, so one part moves back when the other moves forward.',
      simple: 'Step off a skateboard and it shoots out behind you. You go one way and it goes the other. Together, your balance point never moves.',
      concepts: ['m-cm', 'm-system'],
      figure: g([2, 7], 2.3, {}, `A ${who} standing at the left end of a long ${boat}.`),
      stem: `${aN(m)} $${m}$ kg ${who} stands at one end of a $${M}$ kg ${boat} that is at rest on ${on}. The ${who} walks $${L}$ m along the ${boat} toward the other end and stops. How far does the ${boat} move over the ${off} while this happens?`,
      hint: 'Is anything outside pushing the two of them sideways? If not, what stays in the same place?',
      ...ordered([
        C(num(d), d, null, 'The center of mass stays put while both of them move.', `Right. If the ${boat} moves back $d$, the ${who} moves forward $${L} - d$ over the ${off}. Then $${m}(${L} - d) = ${M}d$, so $d = ${f3(d)}$ m.`, `The two moves add up to $${L}$ m, and they are shared in the opposite order of the masses. The lighter one moves farther.`),
        C(num((m * L) / M), (m * L) / M, 'm-cm-moves', `This forgets that the ${boat} carries the walker back a little.`, `This uses $${m}(${L}) = ${M}d$, as if the ${who} moved $${L}$ m over the ${off}. The $${L}$ m is measured along the ${boat}, which is sliding the other way.`, 'Walk forward on a treadmill and you stay in the same place in the room. Always ask what a distance is measured from.'),
        C(num((M * L) / (m + M)), (M * L) / (m + M), 'm-cm-swap', `This is how far the walker moves, not the ${boat}.`, `The two shares of $${L}$ m got swapped. The heavier ${boat} must move the shorter distance, $${f3(d)}$ m.`, 'Mass times distance has to be equal on both sides. The bigger mass goes with the smaller distance.'),
        C(num(L / 2), L / 2, 'm-cm-middle', 'Sharing the distance equally works only for equal masses.', `Half each would need the ${who} and the ${boat} to have the same mass. Here the ${boat} is heavier, so it moves less.`, `Try a huge ship. You walk its whole deck and it hardly moves at all. So the mass of the ${boat} has to matter.`),
      ]),
      steps: [
        S('Choose the system.', `Take the ${who} and the ${boat} together. Nothing outside pushes them sideways, and they start at rest. So the center of mass does not move.`, g([2, 7], 2.3, { cm: 4 }, `The ${who} at the left end, with the center of mass marked.`)),
        S('Write both moves.', `Let the ${boat} move back a distance $d$. Then the ${who} moves forward only $${L} - d$ over the ${off}.`, g([1, 6], 5.7, { cm: 4 }, `The ${who} near the right end, with the ${boat} shifted to the left and the center of mass in the same place.`)),
        S('Keep the center of mass still.', `$${m}(${L} - d) = ${M}d$, so $d = \\frac{(${m})(${L})}{${m} + ${M}} = ${f3(d)}$ m.`),
      ],
      mistakes: [{ id: 'm-cm-moves', text: '**Measured from what?** A distance along a moving thing is not a distance over the ground.' }, { id: 'm-cm-swap', text: '**The heavier one moves less.**' }],
      more: 'It does not matter how fast the walk is, or if there are stops along the way. Only outside forces can move the center of mass, and here there are none sideways.',
    };
  },
};

const plate = {
  id: 'mech-l3-plate', ref: null, lesson: 3, unit: 2, topic: '2.1', concept: 'Center of mass of a flat shape', difficulty: 2, format: 'number with units',
  gold: { n: 3, k: 1, s: 10 },
  params: (r) => ({ n: pick(r, [2, 3, 4]), k: pick(r, [1, 2]), s: pick(r, [10, 20, 30]) }),
  valid: (p) => { const M = p.n + p.k, x = (p.n * p.n) / 2 + p.k / 2; return distinct([x / M, p.n / 2, (p.n / 2 + 0.5) / 2, (p.n / 2 + (p.k * (p.k + 2)) / 2) / M]); },
  solve: (p) => (p.s * ((p.n * p.n) / 2 + p.k / 2)) / (p.n + p.k),
  traps: (p) => ({ 'm-cm-middle': [(p.s * p.n) / 2], 'm-cm-equal-parts': [(p.s * (p.n / 2 + 0.5)) / 2], 'm-cm-axis': [(p.s * (p.n / 2 + (p.k * (p.k + 2)) / 2)) / (p.n + p.k)] }),
  make(p) {
    const { n, k, s } = p, M = n + k, x = plate.solve(p), y = plate.traps(p)['m-cm-axis'][0], cells = [...Array.from({ length: n }, (_, i) => [i, 0]), ...Array.from({ length: k }, (_, j) => [0, j + 1])], num = (v) => `$${f3(v)}$ cm`;
    const g = (more, alt) => F('plate', { cells, side: `${s} cm`, ...more }, alt), xs = cells.map(([i]) => f3(s * (i + 0.5))), parts = cells.map(([i, j]) => [i + 0.5, j + 0.5]);
    return {
      idea: 'Split a flat shape into simple pieces, treat each piece as a point, and average them by mass.',
      simple: 'Cut a paper L into equal squares. Pretend each square is a coin sitting at its own middle. Now find where that set of coins would balance.',
      concepts: ['m-cm'],
      figure: g({}, `A flat L shape made from ${M} equal squares: ${n} along the bottom and ${k} more stacked on the left one.`),
      stem: `A flat sheet of metal, the same thickness everywhere, is cut into the shape shown. It is made of $${M}$ equal squares with sides of $${s}$ cm. How far is its center of mass from the $y$-axis?`,
      hint: 'Put a dot at the middle of each square. How far is each dot from the y-axis?',
      ...ordered([
        C(num(x), x, null, 'Every square counts once, at the position of its own middle.', `Right. The middles are $${xs.join('$, $')}$ cm from the $y$-axis. Their average is $${f3(x)}$ cm.`, 'The squares have equal mass, so a plain average of their middles works. With different sizes you would weight each one by its area.'),
        C(num((s * n) / 2), (s * n) / 2, 'm-cm-middle', 'This is the middle of the whole width, but the left side has more metal.', `$${f3((s * n) / 2)}$ cm is the middle of the bottom row. The extra metal above the left square pulls the center of mass to the left.`, 'A quick look helps: more metal on the left means the answer must be left of the middle.'),
        C(num((s * (n / 2 + 0.5)) / 2), (s * (n / 2 + 0.5)) / 2, 'm-cm-equal-parts', 'This averages the two arms as if they had the same mass.', `The bottom row has its middle at $${f3((s * n) / 2)}$ cm and the upper part at $${f3(s / 2)}$ cm. But the bottom row has $${n}$ squares and the upper part has $${k}$, so they do not count the same.`, 'You may split a shape any way you like. Just give each part a weight that matches its area.'),
        C(num(y), y, 'm-cm-axis', 'This is the height of the center of mass, not its distance from the y-axis.', `$${f3(y)}$ cm is how far the center of mass is above the $x$-axis. The distance from the $y$-axis is the $x$ coordinate.`, 'Distance from the y-axis is measured sideways. It is easy to mix up, so touch the axis with your finger and move straight out.'),
      ]),
      steps: [
        S('Mark the middle of each square.', 'Each square has the same mass and acts as if all of it were at its own middle.', g({ parts }, 'The shape with a dot at the middle of each square.')),
        S('List the distances from the axis.', `They are $${xs.join('$, $')}$ cm. The squares stacked on the left are all $${f3(s / 2)}$ cm away.`, g({ parts }, 'The dots again, with their distances from the y-axis.')),
        S('Average them.', `$x_{cm} = \\frac{${xs.join(' + ')}}{${M}} = ${f3(x)}$ cm.`, g({ cm: [x / s, y / s] }, 'The shape with its center of mass marked by a cross.')),
      ],
      mistakes: [{ id: 'm-cm-equal-parts', text: '**Bigger pieces count more.** Weight each piece by its area.' }, { id: 'm-cm-axis', text: '**Distance from the y-axis means x.**' }],
      more: 'The center of mass of an L can even lie outside the metal. It is a balance point in space, not always a spot you can touch.',
    };
  },
};

// ===== Lesson 4: Newton's laws and force diagrams ==============================================================
const PUSHERS = [{ who: 'A tugboat', thing: 'barge', does: 'pushes two barges up a river', by: 'tug' }, { who: 'A forklift', thing: 'crate', does: 'pushes two crates over a warehouse floor' }, { who: 'A snowplow', thing: 'snow block', does: 'pushes two blocks of packed snow along a road' }, { who: 'A locomotive', thing: 'railcar', does: 'pushes two railcars along a track' }];
const tug = {
  id: 'mech-l4-tug', ref: 'm59', lesson: 4, unit: 2, topic: '2.3', concept: 'Newton’s third law', difficulty: 1, format: 'which reason',
  gold: { k: 'when', o: 0 },
  params: (r) => ({ k: pick(r, ['when', 'compare']), o: Math.floor(r() * PUSHERS.length) }),
  solve: () => 'always',
  traps: (p) => (p.k === 'when' ? { 'm-third-motion': ['steady', 'both'], 'm-third-mass': ['same mass'] } : { 'm-third-motion': ['faster'], 'm-third-mass': ['heavy wins', 'heavy needs'] }),
  make(p) {
    const P = PUSHERS[p.o], t = P.thing, when = p.k === 'when', blocks = [{ w: 62, h: 36, label: '1' }, { w: 96, h: 52, label: '2' }];
    const g = F('push', { by: P.by, F: P.by ? '' : 'F', blocks }, `${P.who} on the left pushing ${t} 1, which pushes a larger ${t} 2 in front of it.`), apart = (names, alt) => F('push', { apart: true, names, blocks }, alt);
    const push = P.by ? '' : ` The push on ${t} 1 has size $F$.`;
    const always = C(when ? `At every moment, no matter how the ${t}s are moving or how heavy each one is` : 'The two forces are the same size', 'always', null, 'The two forces are a third law pair, so they always match.', `Right. The force of ${t} 1 on ${t} 2 and the force of ${t} 2 on ${t} 1 are a third law pair. They are equal in size and opposite in direction, always.`, 'It is really one push between two things, seen from each side. That is why it cannot be stronger on one side than on the other.');
    const choices = when ? [always,
      C(`Only while the ${t}s keep a steady speed`, 'steady', 'm-third-motion', 'Steady speed is about the forces on one object. This pair acts on two objects.', `This mixes up two laws. Steady speed means the forces **on one ${t}** add to zero. These two forces act on different ${t}s, and they match even while the ${t}s speed up.`, 'The first law is about adding the forces on one object. The third law is about one push felt by two objects.'),
      C(`Only if ${t} 1 and ${t} 2 have equal masses`, 'same mass', 'm-third-mass', 'Different masses change the motion, not the size of the pushes.', `The masses do not matter here. A heavy ${t} and a light one push on each other equally hard. The mass only decides how each one responds to a force.`, 'When a truck hits a bug, the forces on both are the same size. The bug does much worse because its mass is tiny.'),
      C(`Only if the ${t}s have equal masses and also keep a steady speed`, 'both', 'm-third-motion', 'The third law has no conditions at all.', 'Neither condition is needed. The third law holds at any speed, while speeding up or slowing down, and for any two masses.', 'If a law needed a list of conditions, you would have to check them first. This one you can use right away, every time.'),
    ] : [always,
      C(`The force on ${t} 2 is larger, because the ${t}s are speeding up`, 'faster', 'm-third-motion', 'Speeding up needs a net force on each one, but the pair still matches.', `${cap(t)} 2 speeds up because the forces on it do not balance. That is about all the forces on ${t} 2. The pair between the ${t}s is still equal in size.`, `${cap(t)} 2 speeds up because the push on it beats the resistance on it. It does not need to beat the push that it gives back.`),
      C(`The force on ${t} 1 is larger, because ${t} 2 has more mass`, 'heavy wins', 'm-third-mass', 'A heavier object does not push harder than it is pushed.', `More mass does not mean a harder push. ${cap(t)} 1 pushes on ${t} 2 exactly as hard as ${t} 2 pushes back.`, 'A small child pushing off a large adult on ice feels the same force as the adult. The child just moves away faster.'),
      C(`The force on ${t} 2 is larger, because it has more mass to move`, 'heavy needs', 'm-third-mass', 'It needs a larger net force, but the pair between them still matches.', `${cap(t)} 2 does need a bigger **net** force for the same acceleration. But ${t} 1 feels that same size of push coming back.`, 'Two questions are mixed here. One is how the forces on a single object add up. The other is how one pair compares.'),
    ];
    return {
      idea: 'When two things push on each other, the two pushes are always equal in size and opposite in direction.',
      simple: 'Press your palms together. Both hands feel the same push, even if you move them around. You cannot push harder with one hand than the other.',
      concepts: ['m-thirdlaw', 'm-force'],
      figure: g,
      stem: when ? `${P.who} ${P.does}, as shown.${push} $F_{12}$ is the size of the force from ${t} 1 on ${t} 2. $F_{21}$ is the size of the force from ${t} 2 on ${t} 1. When is it correct to say that $F_{12} = F_{21}$?`
        : `${P.who} ${P.does}, as shown.${push} Both are speeding up, and ${t} 2 has more mass than ${t} 1. How does the force of ${t} 1 on ${t} 2 compare in size with the force of ${t} 2 on ${t} 1?`,
      hint: 'On which object does each of the two forces act?',
      choices, answer: 0,
      steps: [
        S('Say what each force acts on.', `One force acts on ${t} 2, and ${t} 1 causes it. The other acts on ${t} 1, and ${t} 2 causes it.`, apart(['on 1', 'on 2'], 'The two objects pulled apart, with one force drawn on each.')),
        S('Recognize the pair.', '"1 on 2" and "2 on 1" swap the same two names. That makes them a third law pair.', apart(['2 on 1', '1 on 2'], 'The same two forces, named 2 on 1 and 1 on 2.')),
        S('Use the third law.', 'The pair is equal in size and opposite in direction. Speed, acceleration and mass do not change that.'),
      ],
      mistakes: [{ id: 'm-third-motion', text: '**Steady speed is the first law.** The third law holds during any motion.' }, { id: 'm-third-mass', text: '**Equal forces, different accelerations.** Mass changes the response, not the push.' }],
      more: 'If the pair is equal and opposite, how can anything ever move? Because the two forces act on different objects. To find how one object moves, add only the forces on that object.',
    };
  },
};

const HANGS = [['shop sign', 'between two shops'], ['traffic light', 'above a street'], ['lantern', 'between two buildings'], ['flower basket', 'between two porch walls']];
const sign = {
  id: 'mech-l4-sign', ref: 'm58', lesson: 4, unit: 2, topic: '2.4', concept: 'Tension in two cables', difficulty: 2, format: 'two-column table',
  gold: { th: 50, side: 'left', o: 0 },
  params: (r) => ({ th: pick(r, [35, 40, 50, 55]), side: pick(r, ['left', 'right']), o: Math.floor(r() * HANGS.length) }),
  solve: () => 'W/cos|W tan',
  traps: () => ({ 'm-sin-cos': ['W/sin|W/tan', 'W/sin|W tan'], 'm-tension-small': ['W cos|W sin', 'W cos|W tan'] }),
  make(p) {
    const { th, side } = p, [o, at] = HANGS[p.o], D = `${th}°`, left = side === 'left', deg = left ? 90 + th : 90 - th, flat = left ? 0 : 180, knot = left ? [172, 116] : [148, 116];
    const T = { 'W/cos': `$\\frac{W}{\\cos ${D}}$`, 'W/sin': `$\\frac{W}{\\sin ${D}}$`, 'W cos': `$W\\cos ${D}$`, 'W tan': `$W\\tan ${D}$`, 'W/tan': `$\\frac{W}{\\tan ${D}}$`, 'W sin': `$W\\sin ${D}$` };
    const drop = 112 / Math.tan(rad(th)) > 104 ? 104 * Math.tan(rad(th)) : 112; // keep the slanted cable inside the drawing
    const g = F('cables', { knot, left: knot[0] - (left ? drop : 100), right: knot[0] + (left ? 100 : drop), sign: true, load: 'W', cables: [{ deg, to: side, label: 'T_1', ang: D }, { deg: flat, to: left ? 'right' : 'left', label: 'T_2' }] }, `A ${o} of weight W hangs from a knot. A level cable, T2, runs to a wall on the ${left ? 'right' : 'left'}. A slanted cable, T1, runs up to a wall on the ${side} and makes an angle of ${th} degrees with that wall.`);
    const fb = (more, alt) => F('fbd', { cy: 108, forces: [{ deg, len: 78, label: 'T_1', cls: 'qf-acc' }, { deg: flat, len: +(78 * Math.sin(rad(th))).toFixed(1), label: 'T_2', cls: 'qf-acc2' }, { deg: -90, len: +(78 * Math.cos(rad(th))).toFixed(1), label: 'W', cls: 'qf-neg' }], ...more }, alt);
    const ch = (v, ...r) => { const [a, b] = v.split('|'); return C(`Slanted cable: ${T[a]}. Level cable: ${T[b]}.`, v, ...r, { cells: [T[a], T[b]] }); };
    return {
      idea: 'Nothing moves, so the ups cancel the downs and the lefts cancel the rights.',
      simple: 'Two people hold up a heavy bag with ropes. Only a rope that slants upward can hold the bag up. The level rope just stops it from swinging sideways.',
      concepts: ['m-equilibrium', 'm-tension', 'm-vector', 'm-weight'],
      figure: g,
      stem: `A ${o} of weight $W$ hangs at rest ${at}. A slanted cable with tension $T_1$ runs up to one wall and makes an angle of $${D}$ with the wall. A level cable with tension $T_2$ runs to the other wall, as shown. What are $T_1$ and $T_2$?`,
      hint: 'Which cable can hold something up? Start with the up-and-down direction.',
      heads: ['$T_1$ (slanted)', '$T_2$ (level)'],
      choices: [
        ch('W/cos|W tan', null, 'The vertical part of the slanted cable holds the whole weight.', `Right. Up and down: $T_1\\cos ${D} = W$, so $T_1 = \\frac{W}{\\cos ${D}}$. Sideways: $T_2 = T_1\\sin ${D} = W\\tan ${D}$.`, 'The angle is measured from the wall, which is vertical. So the vertical part of the cable is next to the angle and uses cosine.'),
        ch('W/sin|W/tan', 'm-sin-cos', 'Sine and cosine are swapped, because the angle is measured from the wall.', `This would be right if $${D}$ were measured from level. Here it is measured from the wall. So the vertical part of $T_1$ is next to the angle, and that is $T_1\\cos ${D}$.`, 'Test it with a small angle. A cable that runs almost straight up the wall should just hold the weight, so its tension should be close to W.'),
        ch('W cos|W sin', 'm-tension-small', 'A slanted cable must pull harder than the weight, not less.', 'This takes parts of $W$. But $W$ is not the long side of the triangle. The tension $T_1$ is the long side, and its vertical part alone has to equal $W$.', 'Every slanted cable wastes some of its pull going sideways. So it has to pull harder than the weight it holds.'),
        ch('W cos|W tan', 'm-tension-small', 'The level cable is right, but the slanted one must pull harder than the weight.', `$T_2$ is right. For $T_1$, the equation is $T_1\\cos ${D} = W$. Divide by the cosine instead of multiplying by it.`, 'Solve the equation slowly. If something times T equals W, then T equals W divided by that something.'),
        ch('W/sin|W tan', 'm-sin-cos', 'The level cable is right, but check which side is next to the angle.', `$T_2$ is right. But the vertical part of $T_1$ is next to the angle, so it is $T_1\\cos ${D}$, not $T_1\\sin ${D}$.`, 'Next to the angle is cosine. Across from the angle is sine. Find the angle in the drawing before you pick one.'),
      ], answer: 0,
      steps: [
        S('Draw the three pulls on the knot.', 'The slanted cable, the level cable and the weight all pull on the knot. It is at rest, so the pulls cancel.', fb({}, 'Three arrows from one point: a slanted tension, a level tension, and the weight pointing down.')),
        S('Balance up and down.', `Only $T_1$ has an upward part, and it is next to the $${D}$ angle. So $T_1\\cos ${D} = W$, and $T_1 = \\frac{W}{\\cos ${D}}$.`, fb({ angle: { a: Math.min(90, deg), b: Math.max(90, deg), label: D, r: 34 }, lines: [{ deg: 90, len: 70 }] }, 'The same arrows with the angle marked between the slanted tension and the vertical.')),
        S('Balance left and right.', `$T_2 = T_1\\sin ${D}$. Put in $T_1$: $T_2 = \\frac{W}{\\cos ${D}}\\sin ${D} = W\\tan ${D}$.`),
      ],
      mistakes: [{ id: 'm-sin-cos', text: '**Find the angle in the drawing first.** From the wall, the vertical part uses cosine.' }, { id: 'm-tension-small', text: '**Divide, do not multiply.** The slanted tension is larger than the weight.' }],
      more: 'Look at the extremes. At a tiny angle the slanted cable is almost vertical, so $T_1 \\approx W$ and $T_2 \\approx 0$. Near $90°$ both tensions become huge. No cable can hold a weight while perfectly level.',
    };
  },
};

const f = (deg, len, label, cls) => ({ deg, len, label, cls });
// bad: mistake id -> [arrows to add, the words for it, why it is wrong, arrows to swap (null: leave out) by index]
const SCENES = {
  pull: { who: ['crate', 'sled', 'suitcase'], stem: (o) => `A worker uses a rope to pull a ${o} to the right across a rough, level floor at a steady speed. The rope slants upward, as shown. Which diagram shows all the forces on the ${o}?`,
    figure: ['fbd', { shape: 'box', ground: true, forces: [f(30, 74, 'rope', 'qf-acc')] }, 'A box on a level floor with a rope pulling up and to the right.'],
    ok: [f(30, 60, 'T', 'qf-acc'), f(90, 42, 'N', 'qf-acc2'), f(180, 52, 'f', 'qf-pos'), f(-90, 72, 'mg', 'qf-neg')],
    touch: 'The floor and the rope touch it.',
    say: 'The weight down, a shorter normal force up, the rope up and to the right, and friction to the left',
    why: 'Four things act on it: gravity, the floor, the rope, and friction. The rope pulls partly up, so the floor does not need to push up as hard as the weight.',
    bad: { 'm-motion-force': [[f(0, 66, 'F', 'qf-net')], 'The weight, a shorter normal force, the rope, friction to the left, and one more force of motion to the right', 'There is nothing that could cause the extra force. The rope is already drawn. Moving to the right does not need a force of its own.'],
      'm-normal-weight': [[], 'The weight down, a normal force just as long up, the rope up and to the right, and friction to the left', 'The normal force and the upward part of the rope together balance the weight. So the normal force has to be shorter than the weight.', { 1: f(90, 72, 'N', 'qf-acc2') }],
      'm-friction-forward': [[], 'The weight down, a shorter normal force up, the rope up and to the right, and friction to the right', 'It slides to the right, so friction points to the left. With both pulling to the right, the speed could not stay steady.', { 2: f(0, 52, 'f', 'qf-pos') }] },
    net: 'The speed is steady, so the arrows have to cancel. Left and right: friction matches the sideways part of the rope. Up and down: the normal force and the upward part of the rope match the weight.' },
  slope: { who: ['book', 'box', 'ice chest'], stem: (o) => `${o === 'ice chest' ? 'An' : 'A'} ${o} slides down a rough ramp at a steady speed, as shown by the arrow $v$. The ramp makes an angle $\\theta$ with level ground. Which diagram shows all the forces on the ${o}?`,
    figure: ['board', { deg: 24, v: 'v' }, 'A box sliding down a tilted ramp, with an arrow v pointing down the ramp.'], tilt: -30,
    ok: [f(60, 58, 'N', 'qf-acc2'), f(150, 34, 'f', 'qf-pos'), f(-90, 67, 'mg', 'qf-neg')],
    touch: 'Only the ramp touches it.',
    say: 'The weight straight down, a slightly shorter normal force straight out of the ramp, and friction up the ramp',
    why: 'Three things act on it: gravity, the normal force from the ramp, and friction. It slides down, so friction points up the ramp.',
    bad: { 'm-motion-force': [[f(-30, 44, 'F', 'qf-net')], 'The weight straight down, a normal force out of the ramp, friction up the ramp, and one more force of motion down the ramp', 'Nothing is there to cause that extra force. The part of the weight that points down the ramp already does this job.'],
      'm-normal-weight': [[], 'The weight straight down, a normal force just as long straight up, and friction up the ramp', 'A normal force points straight out of the surface, not straight up. On a ramp it is also smaller than the weight.', { 0: f(90, 67, 'N', 'qf-acc2') }],
      'm-friction-forward': [[], 'The weight straight down, a slightly shorter normal force out of the ramp, and friction down the ramp', 'Friction points against the sliding. It slides down the ramp, so friction points up the ramp.', { 1: f(-30, 34, 'f', 'qf-pos') }] },
    net: 'The speed is steady, so the arrows have to cancel. Friction matches the part of the weight along the ramp. The normal force matches the part that presses into the ramp.' },
  coast: { who: ['puck', 'curling stone', 'shuffleboard disk'], stem: (o) => `A ${o} was pushed a moment ago. Now nobody is touching it. It slides to the right over a rough, level surface and slows down, as shown by the arrow $v$. Which diagram shows all the forces on the ${o}?`,
    figure: ['fbd', { shape: 'box', ground: true, forces: [{ deg: 0, len: 62, label: 'v', off: [28, -30], cls: 'qf-net' }] }, 'An object on a level surface with a velocity arrow pointing right.'],
    ok: [f(90, 56, 'N', 'qf-acc2'), f(180, 46, 'f', 'qf-pos'), f(-90, 56, 'mg', 'qf-neg')],
    touch: 'Only the surface touches it now.',
    say: 'The weight down, an equal normal force up, and friction to the left',
    why: 'Only gravity and the surface act on it now. The surface gives a normal force and friction, and friction points against the sliding.',
    bad: { 'm-motion-force': [[f(0, 58, 'F', 'qf-net')], 'The weight down, an equal normal force up, friction to the left, and the force of the push to the right', 'The push ended when the hand let go. It keeps moving because nothing has stopped it yet, not because something still pushes it.'],
      'm-only-ma': [[], 'The weight down and friction to the left', 'The push of the surface is missing. Without a normal force, the weight would pull it straight down through the surface.', { 0: null }],
      'm-friction-forward': [[], 'The weight down, an equal normal force up, and friction to the right', 'Friction to the right would speed it up. It is slowing down, so the net force has to point left.', { 1: f(0, 46, 'f', 'qf-pos') }] },
    net: 'Up and down, the arrows cancel. Left and right, friction is the only one left over. So the net force points left, which is why it slows down.' },
};
const DIAGRAM = { // mistake id -> [short reason, explain more, the line for common mistakes]
  'm-motion-force': ['Motion is not a force. Every arrow needs something that pushes or pulls.', 'For each arrow, say which object causes it. If you cannot name one, erase the arrow.', '**There is no "force of motion."** Moving things keep moving on their own.'],
  'm-normal-weight': ['The normal force is not always as big as the weight.', 'The normal force has no formula of its own. You find it at the end, from the balance of all the other forces.', '**Do not assume that N equals mg.** Solve for it.'],
  'm-friction-forward': ['Friction points against the sliding, not along with it.', 'Ask which way the surfaces rub. The floor drags back on whatever slides over it.', '**Friction fights the sliding.**'],
  'm-only-ma': ['One of the forces from the surface is missing.', 'Go around the object. Everything that touches it can push or pull on it. Then add gravity, which does not need to touch.', '**Do not forget the surface.** It pushes up and it rubs.'],
};
const diagram = {
  id: 'mech-l4-diagram', ref: null, lesson: 4, unit: 2, topic: '2.2', concept: 'Free-body diagrams', difficulty: 2, format: 'diagram choices',
  gold: { k: 'pull', o: 0 },
  params: (r) => ({ k: pick(r, Object.keys(SCENES)), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: (p) => Object.fromEntries(Object.keys(SCENES[p.k].bad).map((id) => [id, [id]])),
  make(p) {
    const s = SCENES[p.k], o = s.who[p.o], g = (forces, alt) => F('fbd', { tilt: s.tilt, ground: !s.tilt, cy: 104, forces }, alt), [kind, params, alt] = s.figure;
    return {
      idea: 'Draw one arrow for each thing that pushes or pulls on the object, and nothing else.',
      simple: 'Look at everything that touches the object. Each one can push or pull. Then add gravity. If nothing is there to push, do not draw an arrow.',
      concepts: ['m-force', 'm-normal', 'm-friction', 'm-weight'],
      figure: F(kind, params, alt), stem: s.stem(o), hint: 'For each arrow, name the thing that causes it.',
      choices: [C(s.say, 'ok', null, 'Each arrow has something real that causes it.', `Right. ${s.why}`, DIAGRAM['m-motion-force'][1], { figure: g(s.ok, s.say) }),
        ...Object.entries(s.bad).map(([id, [extra, say, why, swap = {}]]) => C(say, id, id, DIAGRAM[id][0], why, DIAGRAM[id][1], { figure: g([...s.ok.map((x, i) => (i in swap ? swap[i] : x)).filter(Boolean), ...extra], say) }))],
      answer: 0,
      steps: [
        S('List what touches it.', `${s.touch} Gravity acts too, without touching.`, F(kind, params, alt)),
        S('Draw one arrow for each force.', s.why, g(s.ok, s.say)),
        S('Check with the motion.', s.net),
      ],
      mistakes: Object.keys(s.bad).slice(0, 2).map((id) => ({ id, text: DIAGRAM[id][2] })),
      more: 'On the exam, each arrow starts at the object and gets its own label. Draw only real forces. Parts of a force, such as the sideways part of a rope, do not get their own arrow.',
    };
  },
};

const contact = {
  id: 'mech-l4-contact', ref: null, lesson: 4, unit: 2, topic: '2.5', concept: 'Forces between objects that move together', difficulty: 2, format: 'number with units',
  gold: { a: 4, b: 6, F: 30, o: 0 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 5, 6, 8]), b: pick(r, [2, 3, 4, 5, 6, 8]), F: pick(r, [20, 24, 30, 40, 48, 60]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.a !== p.b && distinct([(p.b * p.F) / (p.a + p.b), (p.a * p.F) / (p.a + p.b), p.F, p.F / 2]),
  solve: (p) => (p.b * p.F) / (p.a + p.b),
  traps: (p) => ({ 'm-force-passes': [p.F], 'm-wrong-block': [(p.a * p.F) / (p.a + p.b)], 'm-force-half': [p.F / 2] }),
  make(p) {
    const { a, b, F: P } = p, M = a + b, acc = P / M, o = ['block', 'cart', 'box'][p.o], ans = (b * P) / M, other = (a * P) / M, num = (x) => `$${f3(x)}$ N`;
    const bl = [a, b].map((m, i) => ({ w: 34 + 7 * m, h: 26 + 5 * m, label: 'AB'[i] })), g = (more, alt) => F('push', { blocks: bl, ...more }, alt);
    return {
      idea: 'Things that move together share one acceleration, so find that first and then look at just one object.',
      simple: 'Push a row of shopping carts. All of them speed up together. The last cart only needs enough push for itself, not for the whole row.',
      concepts: ['m-force', 'm-acceleration'],
      figure: g({ F: 'F' }, 'Two objects touching on a smooth floor. A force F pushes A to the right, and A pushes B.'),
      stem: `${cap(o)} A has a mass of $${one(a)}$ kg and ${o} B has a mass of $${one(b)}$ kg. They touch, and they sit on a smooth, level floor with no friction. A force $F = ${P}$ N pushes on ${o} A, as shown. How hard does A push on B?`,
      hint: 'First find the acceleration of the two together. Then ask what makes B speed up.',
      ...ordered([
        C(num(ans), ans, null, 'B needs only its own mass times the shared acceleration.', `Right. Together, $a = \\frac{${P}}{${a} + ${b}} = ${f3(acc)}${MS2}$. The push from A is the only sideways force on B, so it equals $m_Ba = ${f3(ans)}$ N.`, `Check with A. The net force on A is $${P} - ${f3(ans)} = ${f3(other)}$ N, and $m_Aa$ gives the same number.`),
        C(num(P), P, 'm-force-passes', 'Part of the push is used up by speeding up A.', `If A passed on all $${P}$ N, then B would push back on A with $${P}$ N. The net force on A would be zero, and A could not speed up.`, 'It would be true only if A had no mass. The less mass the first object has, the more of the push gets through.'),
        C(num(other), other, 'm-wrong-block', 'This is the net force on A, not the push on B.', `$m_Aa = ${f3(other)}$ N uses the mass of A. The force you want makes B speed up, so use the mass of B.`, 'Circle one object, and then use only what belongs to it: its mass, and the forces that act on it.'),
        C(num(P / 2), P / 2, 'm-force-half', 'They share the acceleration equally, not the force.', 'Half each would give A and B the same net force. But their masses are different and their acceleration is the same, so they need different forces.', 'The push is shared in proportion to mass. Equal shares happen only for equal masses.'),
      ]),
      steps: [
        S('Treat the two as one object.', `The total mass is $${M}$ kg. So $a = \\frac{F}{m_A + m_B} = \\frac{${P}}{${M}} = ${f3(acc)}${MS2}$.`, g({ F: 'F', a: 'a' }, 'Both objects moving to the right with the same acceleration a.')),
        S('Now look at B alone.', 'Only one sideways force acts on B: the push from A.', g({ apart: true, names: ['B on A', 'A on B'] }, 'The two objects drawn apart, with the forces between them.')),
        S('Use the second law for B.', `The push on B is $m_Ba = \\frac{(${b})(${P})}{${M}} = ${f3(ans)}$ N.`),
      ],
      mistakes: [{ id: 'm-force-passes', text: '**The whole push does not reach B.** A uses some of it.' }, { id: 'm-wrong-block', text: '**One object at a time:** its own mass and its own forces.' }],
      more: `Push from the other side instead, on B, and the force between them becomes $\\frac{m_A}{m_A + m_B}F = ${f3(other)}$ N. The acceleration is the same, but now the contact force only has to move A.`,
    };
  },
};

const upward = (p) => (p.go === 'up') === (p.ch === 'speeding');
const lift = {
  id: 'mech-l4-lift', ref: null, lesson: 4, unit: 2, topic: '2.5', concept: 'A scale in an elevator', difficulty: 2, format: 'number with units',
  gold: { m: 60, a: 2, go: 'up', ch: 'slowing' },
  params: (r) => ({ m: pick(r, [45, 50, 60, 70, 80]), a: pick(r, [1.5, 2, 2.5, 3]), go: pick(r, ['up', 'down']), ch: pick(r, ['speeding', 'slowing']) }),
  solve: (p) => p.m * (9.8 + (upward(p) ? p.a : -p.a)),
  traps: (p) => ({ 'm-normal-weight': [p.m * 9.8], 'm-sign-net': [p.m * (9.8 - (upward(p) ? p.a : -p.a))], 'm-only-ma': [p.m * p.a] }),
  make(p) {
    const { m, a, go } = p, up = upward(p), fast = p.ch === 'speeding', N = lift.solve(p), bad = m * (9.8 - (up ? a : -a)), num = (x) => `$${f3(x)}$ N`, av = up ? 'upward' : 'downward', [op, no] = up ? ['+', '-'] : ['-', '+'], does = fast ? 'speeding up' : 'slowing down';
    const g = (forces, alt) => F('fbd', { shape: 'person', forces }, alt), n = { deg: 90, len: up ? 62 : 40, label: 'N', off: [40, 27], cls: 'qf-acc2' }, w = { deg: -90, len: 52, label: 'mg', cls: 'qf-neg', off: [0, 4] }, ac = { deg: up ? 90 : -90, len: 36, label: 'a', off: [-70, up ? 18 : -18], cls: 'qf-mut' };
    return {
      idea: 'A scale reads the push of the floor, which beats gravity only when you accelerate upward.',
      simple: 'In an elevator that starts going up, you feel heavy. When it starts going down, you feel light. The floor is pushing on you more, or less.',
      concepts: ['m-normal', 'm-weight', 'm-force', 'm-acceleration'],
      figure: g([ac], `A person standing on a scale. An arrow shows the acceleration a pointing ${av}.`),
      stem: `${aN(m)} $${m}$ kg person stands on a scale in an elevator. The elevator is moving ${go} and ${does}, with an acceleration of size $a = ${one(a)}${MS2}$, as shown. What does the scale read? Use $g = 9.8${MS2}$.`,
      hint: 'Which way does the acceleration point? The force on that side has to be the bigger one.',
      ...ordered([
        C(num(N), N, null, `The acceleration points ${av}, so the floor pushes ${up ? 'harder' : 'less'} than gravity pulls.`, `Right. The acceleration points ${av}, so $N - mg = ${up ? '' : '-'}ma$. Then $N = m(g ${op} a) = ${m}(9.8 ${op} ${one(a)}) = ${f3(N)}$ N.`, 'A scale does not know your weight. It only knows how hard it is being pushed, which is the normal force.'),
        C(num(m * 9.8), m * 9.8, 'm-normal-weight', 'This is the reading at a steady speed, with no acceleration.', `$mg = ${f3(m * 9.8)}$ N is the weight. The scale reads that only when the forces balance. Here the elevator is accelerating, so they do not.`, 'Moving at a steady speed, even a fast one, feels just like standing still. Only a change in velocity changes the reading.'),
        C(num(bad), bad, 'm-sign-net', `The acceleration points ${av}, and this has it the other way.`, `This uses $m(g ${no} a)$, as if the acceleration pointed ${up ? 'down' : 'up'}. The elevator moves ${go} and is ${does}, so the acceleration points ${av}.`, 'Speeding up: the acceleration points the way it moves. Slowing down: the acceleration points the other way. Decide this before using any formula.'),
        C(num(m * a), m * a, 'm-only-ma', 'This is the net force, not the push of the floor.', `$ma = ${f3(m * a)}$ N is what is left after the two forces are added. The scale measures only one of them, the normal force.`, 'Two forces act on the person. The second law gives their total. You still have to solve for the one you want.'),
      ]),
      steps: [
        S('Find the direction of the acceleration.', `It moves ${go} and is ${does}, so the acceleration points ${fast ? 'the same way' : 'the opposite way'}: ${av}.`, g([ac], `The person with an acceleration arrow pointing ${av}.`)),
        S('Draw the two forces.', `Gravity pulls down with $mg$. The scale pushes up with $N$. The ${up ? 'upward' : 'downward'} one is bigger.`, g([n, w, ac], `The person with a normal force up and the weight down. The ${up ? 'normal force' : 'weight'} is longer.`)),
        S('Use the second law.', `Taking up as positive, $N - mg = ${up ? '' : '-'}ma$. So $N = ${m}(9.8 ${op} ${one(a)}) = ${f3(N)}$ N.`),
      ],
      mistakes: [{ id: 'm-sign-net', text: '**Moving up does not mean accelerating up.** Check if it is speeding up or slowing down.' }, { id: 'm-normal-weight', text: '**The normal force is not always mg.**' }],
      more: 'If the cable broke, the elevator would accelerate downward at $g$ and the scale would read zero. People float in orbit for the same reason: they and the floor fall together.',
    };
  },
};

const growing = {
  id: 'mech-l4-growing', ref: null, lesson: 4, unit: 2, topic: '2.5', concept: 'A force that changes with time', difficulty: 2, format: 'number with units',
  gold: { c: 4, m: 3, t: 3, o: 0 },
  params: (r) => ({ c: pick(r, [2, 3, 4, 6, 8]), m: pick(r, [2, 3, 4, 5]), t: pick(r, [3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([(p.c * p.t * p.t) / (2 * p.m), (p.c * p.t * p.t) / p.m, (p.c * p.t) / p.m, (p.c * p.t * p.t) / 2]),
  solve: (p) => (p.c * p.t * p.t) / (2 * p.m),
  traps: (p) => ({ 'm-constant-force': [(p.c * p.t * p.t) / p.m], 'm-gave-accel': [(p.c * p.t) / p.m], 'm-forget-mass': [(p.c * p.t * p.t) / 2] }),
  make(p) {
    const { c, m, t } = p, o = ['model rocket car', 'robot', 'toy boat'][p.o], v = growing.solve(p), k = f3(c / m), num = (x) => `$${f3(x)}$ m/s`, top = c * t, st = [1, 2, 5, 10, 20].find((s) => top / s <= 6);
    const g = (more, alt) => F('plot', { x: [0, t + 1, 1], y: [0, Math.ceil(top / st) * st + st, st], xl: 't (s)', yl: 'F (N)', curves: [{ pts: [[0, 0], [t, top]] }], ...more }, alt);
    return {
      idea: 'If the force changes, the acceleration changes too, so add it up over time with an integral.',
      simple: 'Press a gas pedal down slowly. At first the car hardly speeds up. Later it speeds up a lot. You have to add up every little bit of speed.',
      concepts: ['m-force', 'm-acceleration', 'm-integral'],
      figure: g({}, `A straight line graph of net force against time, rising from zero to ${top} N at ${t} s.`),
      stem: `A $${one(m)}$ kg ${o} starts from rest. The net force on it grows with time as $F = ${one(c)}t$, with $F$ in newtons and $t$ in seconds, as graphed. How fast is it moving at $t = ${t}$ s?`,
      hint: 'Is the acceleration constant? If not, what do you do with it to get the velocity?',
      ...ordered([
        C(num(v), v, null, 'The acceleration was integrated over time.', `Right. $a = \\frac{F}{m} = \\frac{${c}}{${m}}t$, so $v = \\int_0^{${t}} \\frac{${c}}{${m}}t\\,dt = \\frac{${c}(${t})^2}{2(${m})} = ${f3(v)}$ m/s.`, 'The graph says the same. The area under it is a triangle, and that area divided by the mass is the change in velocity.'),
        C(num((c * t * t) / m), (c * t * t) / m, 'm-constant-force', 'This treats the final force as if it had acted the whole time.', `This multiplies the last acceleration, $${f3((c * t) / m)}${MS2}$, by $${t}$ s. The force was smaller before that, so the real speed is less.`, 'On the graph, this is the area of a full rectangle. The real area is only the triangle below the line.'),
        C(num((c * t) / m), (c * t) / m, 'm-gave-accel', 'This is the acceleration at that moment, not the speed.', `$\\frac{F}{m} = \\frac{${f3(c * t)}}{${m}}$ gives an acceleration, in m/s². To get the speed, add up the acceleration over time.`, 'Units give it away. Newtons divided by kilograms are m/s², and a speed needs m/s.'),
        C(num((c * t * t) / 2), (c * t * t) / 2, 'm-forget-mass', 'This is the area under the force graph before dividing by the mass.', `The area under the force graph is $${f3((c * t * t) / 2)}$ N·s. Divide it by the mass, $${m}$ kg, to get the speed.`, 'The same push makes a light object go much faster than a heavy one. So the mass must show up in the answer.'),
      ]),
      steps: [
        S('Find the acceleration as a function of time.', `$a = \\frac{F}{m} = \\frac{${one(c)}t}{${one(m)}}$, which is $${k}t$. It keeps growing, so $v = at$ does not work.`, g({}, 'The force graph rising in a straight line.')),
        S('Integrate to get the velocity.', `$v = \\int_0^t a\\,dt' = \\frac{${c}t^2}{2(${m})}$. It starts from rest, so there is nothing to add.`, g({ shade: [[[0, 0], [t, top]]] }, 'The force graph with the triangle under it shaded.')),
        S('Put in the time.', `$v = \\frac{${c}(${t})^2}{${2 * m}} = ${f3(v)}$ m/s.`),
      ],
      mistakes: [{ id: 'm-constant-force', text: '**$v = at$ needs a steady force.** Here, integrate.' }, { id: 'm-gave-accel', text: '**F over m is an acceleration,** not a speed.' }],
      more: 'The area under a graph of net force against time is called the impulse. You will use it again in Unit 4, where it equals the change in momentum.',
    };
  },
};

export const MECH_L3 = [rodMasses, third, density, walk, plate].map(withIdeas);
export const MECH_L4 = [tug, sign, diagram, contact, lift, growing].map(withIdeas);
