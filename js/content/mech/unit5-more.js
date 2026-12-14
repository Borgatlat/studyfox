// AP Physics C: Mechanics, Unit 5 question templates for lesson 14 (torque and rotational inertia) and lesson 15 (balance). Lesson 13 is in
// unit5.js, lesson 16 in unit5-twostep.js. Same shape as js/content/em/templates.js, with the full explanation. All situations, numbers,
// wording and drawings are StudyFox's own. DOM-free.
import { pick, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, one, withIdeas } from './unit2.js';
import { W } from './unit3.js';
import { G10, mixed } from './unit5-twostep.js';

const NM = (x) => `$${f3(x)}$ N·m`, I2 = (x) => `$${f3(x)}\\ \\text{kg}\\cdot\\text{m}^2$`, M1 = (x) => `$${f3(x)}$ m`, N = (x) => `$${f3(x)}$ N`;
/** A fraction times letters, without a lone 1 in front. */
const of = (n, d, s) => `$${n === d ? '' : fr(n, d)}${s}$`;
const ok = (t, p) => distinct([t.solve(p), ...Object.values(t.traps(p)).flat()]);
const SIN = { 30: [0.5, 0.87], 37: [0.6, 0.8] };

// ===== Lesson 14: torque and rotational inertia =================================================================
const GATES = [['farm gate', 'gate', 'Two goats push'], ['garden gate', 'gate', 'Two children push'], ['revolving door panel', 'panel', 'Two people push']];
const net = {
  id: 'mech-l14-net', ref: null, lesson: 14, unit: 5, topic: '5.3', concept: 'Net torque from two forces', difficulty: 2, format: 'number with units',
  gold: { L: 3, d: 1, F1: 20, F2: 40, th: 30, o: 0 },
  params: (r) => ({ L: pick(r, [2, 3, 4]), d: pick(r, [1, 1.5]), F1: pick(r, [10, 20, 30, 40]), F2: pick(r, [20, 30, 40, 50]), th: pick(r, [30, 37]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => ok(net, p) && Math.abs(net.solve(p)) >= 5,
  solve: (p) => p.L * p.F2 * SIN[p.th][0] - p.d * p.F1,
  traps: (p) => ({ 'm-torque-no-sine': [p.L * p.F2 - p.d * p.F1], 'm-torque-cosine': [p.L * p.F2 * SIN[p.th][1] - p.d * p.F1], 'm-torque-sign': [p.L * p.F2 * SIN[p.th][0] + p.d * p.F1] }),
  make(p) {
    const { L, d, F1, F2, th } = p, [it, word, who] = GATES[p.o], [sn, cs] = SIN[th], a = L * F2 * sn, b = d * F1, v = a - b, T = net.traps(p), u = d / L;
    const f1 = { x: u, deg: -90, len: 44, label: 'F_1', cls: 'qf-neg' }, f2 = { x: 1, deg: 180 - th, len: 72, label: 'F_2', cls: 'qf-acc', ly: -4 }, ang = { x: 1, a: 180 - th, b: 180, label: `${th}°`, r: 44, gap: 16 };
    const g = (more, alt) => F('beam', { sup: [{ x: 0, kind: 'hinge' }], y: 100, dy: 182, ...more }, alt), top = Math.max(Math.abs(a), Math.abs(b));
    return {
      idea: 'A force twists more when it is far from the hinge and points straight across the arm.',
      simple: 'Push a door near the hinge, and it hardly moves. Push at the handle, and it swings easily. Push along the door toward the hinge, and nothing happens at all.',
      concepts: ['m-torque'],
      figure: g({ forces: [f1, f2], angs: [ang], dims: [{ a: 0, b: u, label: `${one(d)} m`, row: 1 }, { a: 0, b: 1, label: `${one(L)} m` }] }, `A ${it} from above with a hinge at its left end. One force points straight across it, and one at the far end is slanted.`),
      stem: `The figure shows a ${it} from above. It turns around a hinge at its left end. ${who} on it. The force $F_1 = ${F1}$ N acts $${one(d)}$ m from the hinge, straight across the ${word}. The force $F_2 = ${F2}$ N acts at the far end, $${one(L)}$ m from the hinge, at ${th}° to the ${word}. What is the net torque on the ${word} about the hinge? Counterclockwise is positive. Use $\\sin ${th}° = ${sn.toFixed(2)}$ and $\\cos ${th}° = ${cs.toFixed(2)}$.`,
      hint: 'Which part of each force points straight across? And which way does each one turn it?',
      ...mixed([
        C(NM(v), v, null, 'Two torques with opposite signs, and the sine for the slanted one.', `Right. $F_2$ gives $(${one(L)})(${F2})(${sn.toFixed(2)}) = ${f3(a)}$ N·m. $F_1$ gives $(${one(d)})(${F1}) = ${f3(b)}$ N·m the other way. The sum is $${f3(a)} - ${f3(b)} = ${f3(v)}$ N·m.`, `The sign tells the direction. ${v > 0 ? 'It is positive' : 'It is negative'}, so the ${word} starts to swing ${v > 0 ? 'counterclockwise' : 'clockwise'}.`),
        C(NM(T['m-torque-no-sine'][0]), T['m-torque-no-sine'][0], 'm-torque-no-sine', 'This uses all of the slanted force.', `Only the part of $F_2$ that points straight across turns the ${word}. That part is $F_2\\sin ${th}° = ${f3(F2 * sn)}$ N, not $${F2}$ N.`, `The rest of $F_2$ points along the ${word} toward the hinge. It only presses on the hinge.`),
        C(NM(T['m-torque-cosine'][0]), T['m-torque-cosine'][0], 'm-torque-cosine', 'The cosine gives the part along the arm, which does not twist.', `The angle is measured from the ${word}. So the cosine gives the part along it, and the sine gives the part across it. The part across is the one that twists.`, 'Test it with an angle of zero. Then the force points along the arm and cannot twist. The sine of zero is zero, so the sine is the right one.'),
        C(NM(T['m-torque-sign'][0]), T['m-torque-sign'][0], 'm-torque-sign', 'This adds two torques that work against each other.', `$F_2$ turns the ${word} counterclockwise, and $F_1$ turns it clockwise. So one is positive and the other one is negative.`, 'Put your pencil down as the arm and hold one end. Push it the way each arrow points, and watch which way it turns.'),
      ]),
      steps: [
        W('Pick the turning point and a positive way.', `The hinge is the turning point. Counterclockwise is positive, as the question says.`, 'A torque always belongs to one point. The distances are measured from there.', g({ turn: { x: 0, r: 70, tr: [-26, 26], label: '+', ly: -22 } }, 'The hinge at the left end, with a curved arrow for the positive way.')),
        W('Split the slanted force.', `Across the ${word}: $F_2\\sin ${th}° = (${F2})(${sn.toFixed(2)}) = ${f3(F2 * sn)}$ N. The part along it does not count.`, 'A push along the arm goes straight into the hinge. Only the part across the arm can turn it.', g({ forces: [{ ...f2, cls: 'qf-mut' }, { x: 1, deg: 90, len: 72 * Math.sin((th * Math.PI) / 180), label: 'F_2 sin', cls: 'qf-acc' }, { x: 1, deg: 180, len: 72 * Math.cos((th * Math.PI) / 180), label: '', cls: 'qf-mut', y: 100 }] }, 'The slanted force split into a part across the arm and a part along it.')),
        W('Find each torque.', `$\\tau_2 = (${one(L)})(${f3(F2 * sn)}) = ${f3(a)}$ N·m and $\\tau_1 = (${one(d)})(${F1}) = ${f3(b)}$ N·m`, 'Torque is the distance from the hinge times the part of the force that points across.', g({ forces: [f1, { x: 1, deg: 90, len: 44, label: '', cls: 'qf-acc' }], dims: [{ a: 0, b: u, label: `${one(d)} m`, row: 1 }, { a: 0, b: 1, label: `${one(L)} m` }] }, 'Both forces straight across the arm, with their distances from the hinge.')),
        W('Give each one its sign.', `$F_2$ turns it counterclockwise: $+${f3(a)}$. $F_1$ turns it clockwise: $-${f3(b)}$.`, 'Forces on the same side of the hinge that point opposite ways also twist opposite ways.', F('bars', { panels: [{ title: 'counterclockwise', bars: [['τ₂', (0.8 * a) / top, 'qf-acc']] }, { title: 'clockwise', bars: [['τ₁', (0.8 * b) / top, 'qf-neg']] }] }, 'One bar for the counterclockwise torque and one for the clockwise torque.')),
        W('Add them.', `$\\tau_{net} = ${f3(a)} - ${f3(b)} = ${f3(v)}$ N·m`, `The bigger torque wins. Here that is the one from $${v > 0 ? 'F_2' : 'F_1'}$.`, g({ turn: { x: 0, r: 70, cw: v < 0, tr: v > 0 ? [-26, 26] : [26, -26] } }, `The ${word} starts to turn ${v > 0 ? 'counterclockwise' : 'clockwise'}.`)),
      ],
      check: `The unit fits: meters times newtons. And the $${F2}$ N force acts far out, so its torque is large even though only part of it counts.`,
      mistakes: [{ id: 'm-torque-cosine', text: '**Angle measured from the arm? Use the sine.**' }, { id: 'm-torque-sign', text: '**Every torque needs a sign.** Ask which way it turns.' }],
      more: 'You can also keep the whole force and shorten the arm instead. The distance from the hinge to the line of the force is the length times the sine, so the answer is the same.',
    };
  },
};

const TRIOS = ['In a workshop', 'In a toy factory', 'In a school lab'];
const rank = {
  id: 'mech-l14-rank', ref: null, lesson: 14, unit: 5, topic: '5.4', concept: 'Same mass, different shape', difficulty: 2, format: 'statement',
  gold: { q: 'fast', o: 0 },
  params: (r) => ({ q: pick(r, ['hard', 'fast']), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (p.q === 'hard' ? 'ring' : 'ball'),
  traps: (p) => ({ 'm-inertia-backward': [p.q === 'hard' ? 'ball' : 'ring'], 'm-inertia-middle': ['disk'], 'm-inertia-mass-only': ['same'] }),
  make(p) {
    const hard = p.q === 'hard', R = 40, sh = (names, more = {}) => F('shapes', { cy: 96, panels: [{ shape: 'hoop', R, name: names[0] }, { shape: 'disk', R, name: names[1] }, { shape: 'sphere', R, name: names[2] }], ...more }, 'A thin ring, a solid disk and a solid ball of the same radius, each with its axis at the center.');
    const spin = (a, b, c) => F('bars', { panels: [{ title: hard ? 'torque needed' : 'angular acceleration', bars: [['ring', a, 'qf-net'], ['disk', b, 'qf-net'], ['ball', c, 'qf-net']] }] }, hard ? 'The ring has the tallest bar.' : 'The ball has the tallest bar.');
    return {
      idea: 'Mass far from the axis is much harder to spin than mass close to it.',
      simple: 'Spin on an office chair with your arms out. Now pull them in, and you spin much more easily. You weigh the same both times. Only the place of your arms has changed.',
      concepts: ['m-inertia', 'm-rot-second'],
      figure: sh(['ring', 'disk', 'ball']),
      stem: `${TRIOS[p.o]}, a thin ring, a solid disk and a solid ball are each put on an axle through the center. All three have the same mass and the same radius, as shown. ${hard ? 'Each one starts from rest and has to reach the same angular speed in the same time. Which one needs the greatest torque?' : 'Each one starts from rest and gets the same torque. Which one has the greatest angular acceleration?'}`,
      hint: 'How far from the axis does most of the mass sit in each of them?',
      choices: [
        hard ? C('The ring, because all of its mass is far from the axis.', 'ring', null, 'Far from the axis, each bit of mass counts the most.', 'Right. In the ring, every bit sits at the full distance $R$, so $I = MR^2$. The disk has $\\frac{1}{2}MR^2$ and the ball $\\frac{2}{5}MR^2$. With $\\tau = I\\alpha$, the same $\\alpha$ needs the most torque for the ring.', 'It needs twice as much torque as the disk, although both have the same mass.')
          : C('The ball, because most of its mass is close to the axis.', 'ball', null, 'Close to the axis, mass is easy to spin.', 'Right. The ball has $I = \\frac{2}{5}MR^2$, the disk $\\frac{1}{2}MR^2$ and the ring $MR^2$. With $\\alpha = \\frac{\\tau}{I}$, the smallest $I$ gives the greatest $\\alpha$.', 'A ball has a lot of mass near the line through its center: at the top, at the bottom and in the middle.'),
        hard ? C('The ball, because most of its mass is close to the axis.', 'ball', 'm-inertia-backward', 'Mass close to the axis makes it easier, not harder.', 'The ball does have more mass near the axis. But such mass hardly moves when the ball turns, so it takes little effort. The ball needs the least torque.', 'In $I = \\sum mr^2$, a small $r$ makes a small $I$. And a small $I$ needs only a small torque.')
          : C('The ring, because all of its mass is far from the axis.', 'ring', 'm-inertia-backward', 'Mass far from the axis makes it harder, not easier.', 'The mass of the ring is far out, that is true. But that gives it the greatest rotational inertia, so it is the slowest to speed up.', 'A bit of mass far out has to move fast for the same spin. Getting it that fast takes more effort.'),
        C('The disk, because its mass is spread evenly.', 'disk', 'm-inertia-middle', 'The disk is in between the other two.', `The disk has $I = \\frac{1}{2}MR^2$. The ring has more and the ball has less. So the disk is never the ${hard ? 'hardest' : 'easiest'} one here.`, 'Even spreading is nothing special for spinning. What counts is how far out the mass sits on average, with the distance squared.'),
        C('All three are the same, because their masses and radii are equal.', 'same', 'm-inertia-mass-only', 'Equal mass is not enough. It matters where it sits.', 'For moving in a straight line, equal masses would be enough. For turning, each bit of mass counts with its distance squared.', 'The numbers in front of $MR^2$ show the shape: $1$ for a ring, $\\frac{1}{2}$ for a disk, $\\frac{2}{5}$ for a ball.'),
      ],
      answer: 0,
      steps: [
        W('Say what resists the spin.', `$\\sum\\tau = I\\alpha$. The rotational inertia $I$ plays the part of the mass.`, 'In a straight line, more mass means harder to speed up. For turning, it is more rotational inertia.', sh(['ring', 'disk', 'ball'])),
        W('See where the mass sits.', 'In the ring, all of it is at $R$. In the disk and the ball, much of it is closer to the axis.', 'In $I = \\sum mr^2$ the distance is squared. Mass twice as far out counts four times as much.', F('shapes', { cy: 96, panels: [{ shape: 'points', R, pts: [[1, 0, 7], [0, 1, 7], [-1, 0, 7], [0, -1, 7]], name: 'ring' }, { shape: 'points', R, pts: [[0.9, 0, 6], [0, 0.6, 6], [-0.9, 0, 6], [0, -0.6, 6]], name: 'disk' }, { shape: 'points', R, pts: [[0.85, 0, 6], [0, 0.45, 6], [-0.6, 0, 6], [0, -0.3, 6]], name: 'ball' }] }, 'Dots for the mass: far out for the ring, closer in for the disk, and closest for the ball.')),
        W('Put them in order.', '$MR^2 > \\frac{1}{2}MR^2 > \\frac{2}{5}MR^2$: first the ring, then the disk, then the ball.', 'These formulas come from adding up all the small parts. You do not need to know them to see the order.', F('bars', { panels: [{ title: 'rotational inertia', bars: [['ring', 0.85, 'qf-acc'], ['disk', 0.425, 'qf-acc'], ['ball', 0.34, 'qf-acc']] }] }, 'Bars for the rotational inertia: ring tallest, then disk, then ball.')),
        hard ? W('Link it to the question.', `The same $\\alpha$ for all three. So $\\tau = I\\alpha$ is greatest where $I$ is greatest: the ring.`, 'The same speed in the same time means the same angular acceleration.', spin(0.85, 0.425, 0.34))
          : W('Link it to the question.', `The same $\\tau$ for all three. So $\\alpha = \\frac{\\tau}{I}$ is greatest where $I$ is smallest: the ball.`, 'When you divide by a smaller number, you get a bigger result.', spin(0.34, 0.68, 0.85)),
      ],
      check: 'Think of two bikes. One has heavy rims, and the other one has a heavy part at the hub. The one with heavy rims is harder to get going, even if both weigh the same.',
      see: { kind: 'mass-spread', params: {}, say: 'Slide the masses out and watch the rotational inertia grow. Twice as far out means four times as much.' },
      mistakes: [{ id: 'm-inertia-mass-only', text: '**Ask where the mass is,** not only how much there is.' }, { id: 'm-inertia-backward', text: '**Far out means hard to spin.**' }],
      more: 'A tightrope walker uses this. A long pole puts mass far out, so the walker tips over only slowly and has time to react.',
    };
  },
};

const SWINGS = [['lamp at the end of a light pole', 'lamp', 'pole'], ['small weight at the end of a light rod', 'weight', 'rod'], ['toy plane at the end of a light arm', 'plane', 'arm']];
const FACT = [[2, 1, 3, 1], [3, 1, 2, 1], [4, 1, 2, 1], [1, 2, 4, 1], [1, 2, 3, 1], [2, 1, 4, 1], [1, 4, 3, 1]];
const word = { '2/1': 'doubled', '3/1': 'tripled', '4/1': 'made four times as big', '1/2': 'cut in half', '1/4': 'cut to a quarter' };
const length = {
  id: 'mech-l14-length', ref: null, lesson: 14, unit: 5, topic: '5.4', concept: 'Changing the mass and the distance', difficulty: 2, format: 'expression',
  gold: { f: 0, o: 1 },
  params: (r) => ({ f: pick(r, [0, 1, 2, 3, 4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => ok(length, p),
  solve: (p) => { const [n, d, b] = FACT[p.f]; return (n / d) * b * b; },
  traps: (p) => { const [n, d, b] = FACT[p.f], a = n / d; return { 'm-r-not-squared': [a * b], 'm-square-both': [a * a * b * b], 'm-square-mass': [a * a * b] }; },
  make(p) {
    const [n, d, b] = FACT[p.f], [story, it, arm] = SWINGS[p.o], A = d === 1 ? `${n}` : fr(n, d), ex = (x, y) => of(x, y, 'I'), big = b * b * n;
    const rows = (a1, a2, n1, n2) => F('shapes', { cy: 100, ny: 150, panels: [{ shape: 'points', R: 44, ax: [-0.9, 0], pts: [[a1, 0, 9, 'm', 0, -14]], joins: [['axis', 0]], name: n1 }, { shape: 'points', R: 60, ax: [-1, 0], pts: [[a2, 0, d === 1 ? 13 : 6, d === 1 ? `${n}m` : `m/${d}`, 0, -19]], joins: [['axis', 0]], name: n2 }] }, `Before: a ball on a short ${arm}. After: a ${d === 1 ? 'heavier' : 'lighter'} one on a longer ${arm}.`);
    const bar = (panels, alt) => F('bars', { panels }, alt), norm = Math.max((b * b * n) / d, 1);
    return {
      idea: 'Twice the mass counts twice. Twice the distance counts four times.',
      simple: 'Swing a bucket on a short rope, then on a long one. The long one is far harder to get going. The bucket is farther away, and it also has to move faster.',
      concepts: ['m-inertia', 'm-rot-second'],
      figure: F('shapes', { cy: 100, panels: [{ shape: 'points', R: 90, ax: [-1, 0], pts: [[1, 0, 11, 'm', 0, -17]], joins: [['axis', 0]] }] }, `A small ball on a light ${arm} that turns around its left end.`),
      stem: `An engineer tests how hard it is to swing a ${story}. It swings around the other end of the ${arm}, as the figure shows. With the mass $m$, the rotational inertia is $I$. For the next test, the mass of the ${it} is ${word[`${n}/${d}`]}, and the ${arm}’s length is ${word[`${b}/1`]}. What does the rotational inertia become?`,
      hint: 'Which letter in the formula for a small object is squared?',
      ...mixed([
        C(ex(big, d), length.solve(p), null, 'The mass counts once, and the distance counts squared.', `Right. $I = mr^2$. The mass gives a factor of $${A}$, and the distance gives $${b}^2 = ${b * b}$. Together that is $${A} \\times ${b * b} = ${big % d ? fr(big, d) : big / d}$.`, `The distance matters more than the mass. The ${it} is farther out, and it also has to cover a longer circle in each turn.`),
        C(ex(n * b, d), length.traps(p)['m-r-not-squared'][0], 'm-r-not-squared', 'The distance has to be squared.', `This multiplies by $${A}$ and by $${b}$. But in $I = mr^2$ the distance is squared, so it gives a factor of $${b * b}$.`, 'One factor comes from the longer arm. The other one comes from the higher speed at the same spin. That is why it is squared.'),
        C(ex(n * n * b * b, d * d), length.traps(p)['m-square-both'][0], 'm-square-both', 'This squares the mass as well.', `In $I = mr^2$ the little 2 belongs only to $r$. The mass counts just once, as a factor of $${A}$.`, 'Two equal objects side by side have twice the inertia of one, not four times. So the mass cannot be squared.'),
        C(ex(n * n * b, d * d), length.traps(p)['m-square-mass'][0], 'm-square-mass', 'This squares the wrong one of the two.', `It is the distance that is squared, not the mass: $I = mr^2$, not $m^2r$.`, 'The unit helps. Rotational inertia is in kg·m², so the meters are squared and the kilograms are not.'),
      ]),
      steps: [
        W('Write the formula for a small object.', `$I = mr^2$, and here $r$ is the length of the ${arm}.`, `The ${arm} is light, so it does not count. All of the mass sits at one distance from the axis.`, F('shapes', { cy: 100, panels: [{ shape: 'points', R: 90, ax: [-1, 0], pts: [[1, 0, 11, 'm', 0, -17]], joins: [['axis', 0]], name: 'I = mr²' }] }, `A small ball at distance r from the axis.`)),
        W('Put in the new values.', `The new mass is $${d === 1 ? `${n}m` : `${fr(n, d)}m`}$, and the new distance is $${b}r$. So $I_{new} = \\left(${d === 1 ? `${n}m` : `${fr(n, d)}m`}\\right)(${b}r)^2$.`, 'Write the new distance in brackets. Then you cannot forget that the number in front is squared too.', rows(0.2, 1, 'before', 'after')),
        W('Square only the distance.', `$(${b}r)^2 = ${b * b}r^2$`, `The square acts on everything in the brackets. So ${b} turns into ${b * b}.`, bar([{ title: 'what each change does', bars: [['mass', (0.8 * n) / d / (b * b), 'qf-acc'], ['distance', 0.8, 'qf-net']] }], 'The change of the distance has a much bigger effect than the change of the mass.')),
        W('Multiply.', `$I_{new} = ${A} \\times ${b * b} \\times mr^2 = ${big === d ? '' : big % d ? fr(big, d) : big / d}I$`, 'What is left, $mr^2$, is just the old rotational inertia.', bar([{ title: 'rotational inertia', bars: [['before', Math.max(0.04, 0.8 / norm), 'qf-acc2'], ['after', (0.8 * big) / d / norm, 'qf-net']] }], 'The new bar is much taller than the old one.')),
      ],
      check: `Use numbers: $m = ${d === 1 ? 1 : d}$ kg and $r = 1$ m give $I = ${d === 1 ? 1 : d}$. Then $${n}$ kg at $${b}$ m give $${n} \\times ${b}^2 = ${big}$. That is $${f3(big / d)}$ times as much.`,
      see: { kind: 'mass-spread', params: {}, say: 'Move the masses twice as far out. Then go back and make them twice as heavy. Compare the two.' },
      mistakes: [{ id: 'm-r-not-squared', text: '**Distance counts squared.** Three times as far is nine times as hard.' }, { id: 'm-square-both', text: '**Only r is squared.** The mass counts once.' }],
      more: `To get the old $I$ back with the long ${arm}, the mass would have to be $${b * b}$ times smaller than at the start.`,
    };
  },
};

const UNEVEN = [['baseball bat', 'bat'], ['tapered table leg', 'leg'], ['fishing rod', 'rod']];
const POW = ['', 'x', 'x^2', 'x^3'];
const integral = {
  id: 'mech-l14-integral', ref: null, lesson: 14, unit: 5, topic: '5.4', concept: 'Rotational inertia of an uneven rod', difficulty: 4, format: 'expression',
  gold: { n: 1, o: 1 },
  params: (r) => ({ n: pick(r, [1, 2, 3]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (p.n + 1) / (p.n + 3),
  traps: ({ n }) => ({ 'm-rod-uniform': [1 / 3], 'm-inertia-one-x': [(n + 1) / (n + 2)], 'm-density-mass': [1 / (n + 3)] }),
  make(p) {
    const { n } = p, [it, w] = UNEVEN[p.o], g = (more, alt) => F('beam', { wedge: true, y: 104, dy: 168, ...more }, alt), axis = { cm: 0.0 }, ml = 'ML^2';
    const s = (f, name, alt) => F('plot', { x: [0, 1, 0.25], y: [0, 1.2, 0.2], blank: true, xl: 'x', yl: name, curves: [{ pts: Array.from({ length: 25 }, (_, i) => [i / 24, f(i / 24)]) }], shade: [Array.from({ length: 25 }, (_, i) => [i / 24, f(i / 24)])] }, alt);
    return {
      idea: 'Cut the rod into tiny slices, find the share of each slice, and add them all up.',
      simple: 'You want to know how hard a bat is to swing. The thick end is far from your hands, so it counts the most. Cut the bat into thin slices in your mind. Ask how much each slice adds.',
      concepts: ['m-inertia', 'm-density', 'm-integral'],
      figure: g({ ...axis, dims: [{ a: 0, b: 1, label: 'L' }] }, `A ${it} that is thin at the left and thick at the right. The axis is at the thin end.`),
      stem: `A ${it} of length $L$ and mass $M$ gets thicker toward one end, as shown. Its mass per length is $\\lambda = b${POW[n]}$, where $x$ is measured from the thin end and $b$ is a constant. What is its rotational inertia about an axis through the thin end?`,
      hint: `One slice at $x$ has the mass $\\lambda\\,dx$. How much does it add to $I$? And how can you get rid of $b$?`,
      ...mixed([
        C(of(n + 1, n + 3, ml), integral.solve(p), null, 'Add up every slice, then swap the constant for the mass.', `Right. $I = \\int_0^L x^2\\,b${POW[n]}\\,dx = \\frac{bL^{${n + 3}}}{${n + 3}}$, and $M = \\frac{bL^{${n + 1}}}{${n + 1}}$. Dividing gives $I = ${fr(n + 1, n + 3)}ML^2$.`, `It is more than the $\\frac{1}{3}ML^2$ of an even rod, because more of the mass sits far from the axis.`),
        C(of(1, 3, ml), 1 / 3, 'm-rod-uniform', 'That is the formula for an even rod.', `$\\frac{1}{3}ML^2$ holds when each centimeter has the same mass. This ${w} has most of its mass far from the axis, so $I$ has to be bigger.`, 'Use it as a check, not as the answer. An uneven rod that is heavy at the far end always has more than one third.'),
        C(of(n + 1, n + 2, ml), (n + 1) / (n + 2), 'm-inertia-one-x', 'This adds up x instead of x squared.', `$\\int x\\,dm$ is what you need for the center of mass. For the rotational inertia it is $\\int x^2\\,dm$.`, `In fact, the center of mass of this ${w} is at $${fr(n + 1, n + 2)}L$. It is the right number for a different question.`),
        C(of(1, n + 3, ml), 1 / (n + 3), 'm-density-mass', 'The constant b is not the mass.', `The integral gives $\\frac{bL^{${n + 3}}}{${n + 3}}$. Here $bL^{${n + 1}}$ was swapped for $M$. But the total mass is $\\frac{bL^{${n + 1}}}{${n + 1}}$, so $bL^{${n + 1}} = ${n + 1}M$.`, 'Always find the mass with its own integral first. It takes one line, and it shows exactly what to put in for b.'),
      ]),
      steps: [
        W('Cut out one thin slice.', `A slice at the distance $x$ has the length $dx$. Its mass is $dm = \\lambda\\,dx = b${POW[n]}\\,dx$.`, 'In a thin slice, all of the mass has the same distance from the axis. Then the simple formula works.', g({ ...axis, slice: 0.62 }, 'A thin slice of the rod is marked.')),
        W('Write what the slice adds.', `$dI = x^2\\,dm = b${POW[n + 2] || `x^${n + 2}`}\\,dx$`, 'For a tiny piece, the rotational inertia is its mass times the distance squared.', g({ ...axis, slice: 0.62, lever: { a: 0, b: 0.6, label: 'x' } }, 'The slice at distance x from the axis.')),
        W('Add up all the slices.', `$I = \\int_0^L bx^{${n + 2}}\\,dx = \\frac{bL^{${n + 3}}}{${n + 3}}$`, 'The integral adds up the slices from the thin end to the thick end. Raise the power by one and divide by it.', s((x) => x ** (n + 2), 'dI/dx', 'A curve that rises steeply. The area below it is the rotational inertia.')),
        W('Find the total mass the same way.', `$M = \\int_0^L b${POW[n]}\\,dx = \\frac{bL^{${n + 1}}}{${n + 1}}$`, `The answer choices have $M$ in them, not $b$. So you need a link between the two.`, s((x) => x ** n, 'λ', 'The mass per length grows along the rod. The area below it is the total mass.')),
        W('Swap b for M.', `$b = \\frac{${n + 1}M}{L^{${n + 1}}}$, so $I = \\frac{${n + 1}M}{L^{${n + 1}}}\\cdot\\frac{L^{${n + 3}}}{${n + 3}} = ${fr(n + 1, n + 3)}ML^2$`, `$L^{${n + 3}}$ over $L^{${n + 1}}$ leaves $L^2$. That is what a rotational inertia needs.`, F('bars', { panels: [{ title: 'I, as a share of ML²', bars: [['even', 0.8 * (1 / 3), 'qf-acc2'], ['this', 0.8 * ((n + 1) / (n + 3)), 'qf-net'], ['at end', 0.8, 'qf-mut']] }] }, 'This rod is between an even rod and all of the mass at the far end.')),
      ],
      check: `An even rod has $\\frac{1}{3}ML^2$. With all of the mass at the far end it would be $ML^2$. The result $${fr(n + 1, n + 3)}ML^2$ lies between the two, as it should.`,
      mistakes: [{ id: 'm-inertia-one-x', text: '**x² for rotational inertia, x for the center of mass.**' }, { id: 'm-density-mass', text: '**b is not M.** Find M with its own integral.' }],
      more: `Around the thick end it would be much smaller. The mass would then be close to the axis. That is why you hold a ${p.o === 0 ? 'bat' : 'hammer'} at the thin end to hit hard, but near the thick end to swing it quickly.`,
    };
  },
};

const ROUND = [['solid disk', 'disk', 'disk', [1, 2], 'R', [[1, 2], [1, 3], [2, 3]]], ['solid ball', 'ball', 'sphere', [2, 5], 'R', [[1, 2], [1, 3], [2, 3]]], ['thin, even rod', 'rod', 'rod', [1, 12], 'L', [[1, 4], [1, 3], [1, 6]]]];
const shift = {
  id: 'mech-l14-shift', ref: null, lesson: 14, unit: 5, topic: '5.4', concept: 'Moving the axis', difficulty: 3, format: 'expression',
  gold: { s: 0, k: 0 },
  params: (r) => ({ s: pick(r, [0, 1, 2]), k: pick(r, [0, 1, 2]) }),
  parts: (p) => { const [, , , [a, b], , ks] = ROUND[p.s], [n, d] = ks[p.k]; return { a, b, n, d }; },
  solve: (p) => { const { a, b, n, d } = shift.parts(p); return a / b + (n / d) ** 2; },
  traps: (p) => { const { a, b, n, d } = shift.parts(p); return { 'm-axis-only-shift': [(n / d) ** 2], 'm-axis-same': [a / b], 'm-axis-not-squared': [a / b + n / d] }; },
  make(p) {
    const { a, b, n, d } = shift.parts(p), [name, w, shape, , r] = ROUND[p.s], k = n / d, ex = (x, y) => of(x, y, `M${r}^2`), rod = shape === 'rod', R = rod ? 96 : 66, ax = [rod ? 2 * k : k, 0], dl = n === 1 ? `${r}/${d}` : `${n}${r}/${d}`, num = a * d * d + b * n * n, den = b * d * d;
    const g = (more, alt, top = {}) => F('shapes', { cy: 96, panels: [{ shape, R, ...more }], ...top }, alt);
    const c = fr(a, b), sq = fr(n * n, d * d);
    return {
      idea: 'Away from the center of mass, everything is harder to spin. The extra part is the mass times the distance squared.',
      simple: 'Spin a plate on your finger, right at its middle. That is easy. Now try to swing the whole plate around a point near its edge. The plate has to move as well as spin, so it is harder.',
      concepts: ['m-parallel', 'm-inertia'],
      figure: g({ ax, d: 'd' }, `A ${name} with its axis moved away from the center. The distance is marked.`),
      stem: `A ${name} has mass $M$ and ${rod ? 'length $L$' : 'radius $R$'}. About its center, its rotational inertia is $${c}M${r}^2$. A thin hole is now drilled through it at the distance $d = ${fr(n, d)}${r}$ from the center, as shown, and it is put on an axle through this hole. The new axis is parallel to the old one. What is its rotational inertia about the new axis?`,
      hint: 'Two parts add up: spinning around its own center, and moving the center around the axle.',
      ...mixed([
        C(ex(num, den), shift.solve(p), null, 'The old part plus the part for the moved axis.', `Right. $I = I_{cm} + Md^2 = ${c}M${r}^2 + M\\left(${fr(n, d)}${r}\\right)^2 = ${fr(num, den)}M${r}^2$.`, `The new value is bigger than the old one. That is always so: the axis through the center of mass gives the smallest value.`),
        C(ex(n * n, d * d), k * k, 'm-axis-only-shift', `This is only the new part. The ${w} also spins around its own center.`, `$Md^2 = ${sq}M${r}^2$ would be right for a tiny object at that distance. This ${w} is big, so add $I_{cm} = ${c}M${r}^2$.`, 'Think of the moon. It moves around the earth, and it also turns around itself. Both count.'),
        C(ex(a, b), a / b, 'm-axis-same', 'The axis has moved, so the value changes too.', `$${c}M${r}^2$ belongs to an axis through the center. Rotational inertia depends on the axis. Now one side of the ${w} is much farther away from it.`, 'An object has no single rotational inertia. Always say about which axis.'),
        C(ex(a * d + b * n, b * d), a / b + k, 'm-axis-not-squared', 'The distance has to be squared.', `This adds $M \\cdot ${fr(n, d)}${r}^2$. But $d = ${fr(n, d)}${r}$, and $d^2 = ${sq}${r}^2$. The fraction is squared as well.`, `Put brackets around the distance before you square it: $\\left(${fr(n, d)}${r}\\right)^2$.`),
      ]),
      steps: [
        W('Start with the center.', `$I_{cm} = ${c}M${r}^2$ is given. It belongs to the axis through the center of mass.`, 'The theorem works only if you start from the center of mass. So check first that the given value belongs to it.', g({}, `The ${w} with its axis at the center.`)),
        W('Find how far the axis moves.', `$d = ${fr(n, d)}${r}$`, 'This is the distance between the two parallel axes. Measure it from the center of mass, not from the edge.', g({ ax, d: dl }, 'The old and the new axis with the distance between them.')),
        W('Write the parallel axis theorem.', `$I = I_{cm} + Md^2$`, 'The first part is the spin around its own center. The second part moves the center in a circle around the axle.', F('shapes', { cy: 92, panels: [{ shape, R: rod ? 56 : 40, name: 'spin' }, { shape: 'points', R: 44, ax: [-0.8, 0], pts: [[0.8, 0, 10]], joins: [['axis', 0]], name: 'move' }] }, 'On the left it spins around its center. On the right the whole mass moves around the axle like a small ball.')),
        W('Put in the distance and square it.', `$Md^2 = M\\left(${fr(n, d)}${r}\\right)^2 = ${sq}M${r}^2$`, 'Square the number and the letter. Forgetting the number is the most common slip here.', F('bars', { panels: [{ title: 'two parts', bars: [['spin', (0.8 * a) / b / shift.solve(p), 'qf-acc'], ['move', (0.8 * k * k) / shift.solve(p), 'qf-acc2'], ['total', 0.8, 'qf-net']] }] }, 'The bars for the two parts add up to the total.')),
        W('Add the two parts.', `$I = \\left(${c} + ${sq}\\right)M${r}^2 = ${fr(num, den)}M${r}^2$`, `Use the same denominator for both: $${a * d * d}$ and $${b * n * n}$ over $${den}$.`, g({ ax, name: 'new axis' }, `The ${w} turns around the new axis.`)),
      ],
      check: `The result has to be bigger than $${c}$. It is: $${fr(num, den)} \\approx ${f3(num / den)}$ against $${f3(a / b)}$.`,
      mistakes: [{ id: 'm-axis-only-shift', text: '**Two parts.** Never drop the one around its own center.' }, { id: 'm-axis-not-squared', text: '**Square the whole distance,** with its number.' }],
      more: rod ? 'Move the axis all the way to the end, $d = \\frac{L}{2}$. Then you get $\\frac{1}{12} + \\frac{1}{4} = \\frac{1}{3}$, the formula for a rod about its end.' : `Out at the edge, $d = R$, it would be $\\left(${c} + 1\\right)MR^2$.`,
    };
  },
};

const CARTS = [['wheel of an old cart', 'wheel', 'wooden rim', 'spoke'], ['steering wheel of a ship', 'wheel', 'ring', 'bar'], ['small wind wheel', 'wheel', 'ring', 'arm']];
const spokes = {
  id: 'mech-l14-spokes', ref: null, lesson: 14, unit: 5, topic: '5.4', concept: 'A wheel made of a ring and rods', difficulty: 3, format: 'number with units',
  gold: { M: 4, m: 0.6, n: 5, R: 0.5, o: 0 },
  params: (r) => ({ M: pick(r, [2, 3, 4, 5, 6]), m: pick(r, [0.3, 0.6, 0.9, 1.2]), n: pick(r, [3, 4, 5, 6]), R: pick(r, [0.4, 0.5, 1]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => ok(spokes, p) && Object.values(spokes.traps(p)).flat().every((x) => Math.abs(x / spokes.solve(p) - 1) > 0.04),
  solve: (p) => p.M * p.R ** 2 + (p.n * p.m * p.R ** 2) / 3,
  traps: (p) => ({ 'm-spoke-rim': [(p.M + p.n * p.m) * p.R ** 2], 'm-spoke-center': [p.M * p.R ** 2 + (p.n * p.m * p.R ** 2) / 12], 'm-spoke-one': [p.M * p.R ** 2 + (p.m * p.R ** 2) / 3] }),
  make(p) {
    const { M, m, n, R } = p, [it, w, rim, sp] = CARTS[p.o], a = M * R * R, b = (m * R * R) / 3, v = spokes.solve(p), T = spokes.traps(p), x = (k) => +k.toPrecision(3);
    const g = (more, alt) => F('shapes', { cy: 98, panels: [{ shape: 'spokes', n, R: 70, ...more }] }, alt);
    return {
      idea: 'Take a wheel apart, find the rotational inertia of each piece, and add them up.',
      simple: 'You want the price of a toy made of blocks. You add up the price of every block. Rotational inertia works the same way, as long as all pieces turn around the same axis.',
      concepts: ['m-inertia'],
      figure: g({}, `A wheel with a ring and ${n} straight pieces from the center to the ring.`),
      stem: `The ${it} is made of a thin ${rim} of mass $${one(M)}$ kg and radius $${one(R)}$ m, and ${['', '', '', 'three', 'four', 'five', 'six'][n]} thin ${sp}s, as shown. Each ${sp} has a mass of $${f3(m)}$ kg and reaches from the center to the ${rim.split(' ').pop()}. A thin rod of length $L$ has $I = \\frac{1}{3}mL^2$ about one end and $I = \\frac{1}{12}mL^2$ about its middle. What is the rotational inertia of the ${w} about its center?`,
      hint: `Around which point does one ${sp} turn: its middle or its end?`,
      ...mixed([
        C(I2(v), v, null, `The ring plus all ${n} rods, each around its end.`, `Right. The ${rim} gives $(${one(M)})(${one(R)})^2 = ${f3(a)}$. Each ${sp} gives $\\frac{1}{3}(${f3(m)})(${one(R)})^2 = ${f3(b)}$, and there are ${n} of them. The sum is $${f3(v)}\\ \\text{kg}\\cdot\\text{m}^2$.`, `The ${n} ${sp}s together weigh $${f3(n * m)}$ kg, but they count only like $${f3((n * m) / 3)}$ kg at the rim. Most of their mass is closer to the center.`),
        C(I2(T['m-spoke-rim'][0]), T['m-spoke-rim'][0], 'm-spoke-rim', 'This puts all of the mass at the rim.', `$MR^2$ is right for the ${rim}, because all of it is $${one(R)}$ m away. But a ${sp} reaches from the center to the rim, so most of it is closer.`, 'Ask for each piece: is all of it at the same distance? If yes, use mass times distance squared. If not, use the formula for its shape.'),
        C(I2(T['m-spoke-center'][0]), T['m-spoke-center'][0], 'm-spoke-center', 'This lets each rod turn around its own middle.', `The axis of the ${w} is at the <b>end</b> of each ${sp}. So use $\\frac{1}{3}mL^2$, not $\\frac{1}{12}mL^2$.`, 'The formula with one twelfth is for a stick that spins around its middle, like a propeller with two blades.'),
        C(I2(T['m-spoke-one'][0]), T['m-spoke-one'][0], 'm-spoke-one', `This counts only one ${sp}.`, `There are ${n} ${sp}s, and each one adds $${f3(b)}$. So multiply this part by ${n}.`, 'Make a little list of all the pieces with how many there are. Then you cannot leave any out.'),
      ]),
      steps: [
        W('Take it apart.', `One ${rim} and ${n} ${sp}s. They all turn around the center of the ${w}.`, 'You may add rotational inertias only if they belong to the same axis. Here they do.', F('shapes', { cy: 92, panels: [{ shape: 'hoop', R: 52, name: 'ring' }, { shape: 'rod', R: 48, ax: [-1, 0], name: `${n} of these` }] }, 'The ring alone, and one rod with its axis at the end.')),
        W('Find the part of the ring.', `$I_{ring} = MR^2 = (${one(M)})(${one(R)})^2 = ${f3(a)}\\ \\text{kg}\\cdot\\text{m}^2$`, 'Every bit of a thin ring has the same distance from the center. So it is simply mass times distance squared.', F('shapes', { cy: 98, panels: [{ shape: 'hoop', R: 70, rl: 'R', ra: 35 }] }, 'The ring with its radius.')),
        W('Find the part of one rod.', `$I_{rod} = \\frac{1}{3}mR^2 = \\frac{1}{3}(${f3(m)})(${one(R)})^2 = ${f3(b)}\\ \\text{kg}\\cdot\\text{m}^2$`, 'The rod turns around its end, and its length is the radius of the ring.', F('shapes', { cy: 98, panels: [{ shape: 'rod', R: 70, ax: [-1, 0], name: 'L = R' }] }, 'One rod with its axis at the left end.')),
        W('Add everything.', `$I = ${f3(a)} + ${n}(${f3(b)}) = ${f3(v)}\\ \\text{kg}\\cdot\\text{m}^2$`, `Multiply the part of one rod by ${n} before you add.`, F('bars', { panels: [{ title: 'parts', bars: [['ring', (0.8 * a) / v, 'qf-acc'], [`${n} rods`, Math.max(0.02, (0.8 * n * b) / v), 'qf-acc2'], ['all', 0.8, 'qf-net']] }] }, 'The bars of the ring and the rods add up to the whole.')),
      ],
      check: `The whole ${w} weighs $${f3(x(M + n * m))}$ kg. If all of it were at the rim, you would get $${f3(T['m-spoke-rim'][0])}$. The result has to be smaller than that and bigger than $${f3(a)}$ for the ring alone. It is.`,
      mistakes: [{ id: 'm-spoke-rim', text: '**Only the ring is all at distance R.**' }, { id: 'm-spoke-center', text: '**A spoke turns around its end:** one third, not one twelfth.' }],
      more: 'This is why racing wheels have light rims. A gram saved at the rim counts three times as much as a gram saved on a spoke.',
    };
  },
};

// ===== Lesson 15: balance =======================================================================================
const PLANKS = [['A worker', 'a bag of cement', 'bag', 'a log'], ['A painter', 'a box of paint', 'box', 'a trestle'], ['A child', 'a crate of apples', 'crate', 'a big rock']];
const seesaw = {
  id: 'mech-l15-seesaw', ref: null, lesson: 15, unit: 5, topic: '5.5', concept: 'Balancing a heavy plank', difficulty: 3, format: 'number with units',
  gold: { m1: 60, mb: 20, m2: 40, side: 1, o: 0 },
  params: (r) => ({ m1: pick(r, [40, 45, 50, 55, 60, 70]), mb: pick(r, [10, 15, 20, 25, 30]), m2: pick(r, [25, 30, 40, 50]), side: pick(r, [1, -1]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const x = seesaw.solve(p); return ok(seesaw, p) && x >= 1.2 && seesaw.traps(p)['m-beam-wrong-side'][0] <= 4 && Math.abs(x * 20 - Math.round(x * 20)) < 1e-9; },
  solve: (p) => (p.m1 * 2 - p.mb * 1) / p.m2,
  traps: (p) => ({ 'm-beam-weightless': [(p.m1 * 2) / p.m2], 'm-balance-distance': [2], 'm-beam-wrong-side': [(p.m1 * 2 + p.mb) / p.m2] }),
  make(p) {
    const { m1, mb, m2, side } = p, [who, thing, it, on] = PLANKS[p.o], x = seesaw.solve(p), T = seesaw.traps(p), X = (d) => (side > 0 ? (2 + d) / 6 : 1 - (2 + d) / 6), [L, R] = side > 0 ? ['left', 'right'] : ['right', 'left'], who2 = who.toLowerCase().replace('a ', 'the ');
    const man = { x: X(-1.75), label: `${m1} kg`, w: 46, h: 34 }, box = (d) => ({ x: X(d), label: `${m2} kg`, w: 44, h: 26 });
    const g = (more, alt) => F('beam', { sup: [{ x: X(0), kind: 'pivot' }], y: 92, dy: 176, ...more }, alt), span = (a, b) => (side > 0 ? { a: X(a), b: X(b) } : { a: X(b), b: X(a) });
    const off = { anchor: 'end', lx: -8 };
    const fs = [{ x: X(-2), deg: -90, len: 50, label: 'm_{1}g', cls: 'qf-neg' }, { x: X(1), deg: -90, len: 26, label: 'm_{b}g', cls: 'qf-acc2', ...(side > 0 ? { anchor: 'end', lx: 3 } : { anchor: 'start', lx: -3 }), ly: 17 }, { x: X(x), deg: -90, len: 40, label: 'm_{2}g', cls: 'qf-acc', ...(side > 0 ? {} : off) }];
    return {
      idea: 'A plank balances when the torques on both sides of the support are equally big.',
      simple: 'A heavy child sits close to the middle of a seesaw. A light child sits far out. They can still balance. But if the board itself is longer on one side, that side has extra weight too.',
      concepts: ['m-rot-equilibrium', 'm-torque', 'm-cm'],
      figure: g({ loads: [man, box(x * 0.6 + 1.2)], dims: [{ ...span(-2, 0), label: '2.0 m' }, { ...span(0, 4), label: '4.0 m' }] }, `A plank on a support that is closer to its ${L} end. A heavy load is at the ${L} end and a lighter one is on the ${R} part.`),
      stem: `An even plank of mass $${mb}$ kg and length $6.0$ m lies across ${on}, $2.0$ m from its ${L} end, with $4.0$ m on the other side, as shown. ${who} of mass $${m1}$ kg stands right at the ${L} end. Where should ${thing} of mass $${m2}$ kg be put on the ${R} part, so that the plank stays level? Give the distance from the support.`,
      hint: 'Three weights pull down on the plank, not two. Where does the weight of the plank itself act?',
      ...mixed([
        C(M1(x), x, null, 'The plank helps, because its middle is on the longer side.', `Right. $(${m1})(2.0) = (${mb})(1.0) + (${m2})x$. So $x = \\frac{${2 * m1} - ${mb}}{${m2}} = ${f3(x)}$ m. The $g$ cancels everywhere.`, `The middle of the plank is $3.0$ m from each end. The support is $2.0$ m from the ${L} end, so the middle is $1.0$ m to the ${R} of it.`),
        C(M1(T['m-beam-weightless'][0]), T['m-beam-weightless'][0], 'm-beam-weightless', 'This leaves out the weight of the plank.', `This balances only $${m1}$ kg against $${m2}$ kg. But the plank weighs something too, and more of it is on the ${R} side. It already helps to hold up ${who2}.`, 'You may leave out the weight of a board only if it is very light, or if the support is exactly at its middle.'),
        C(M1(2), 2, 'm-balance-distance', 'Equal distances balance only equal weights.', `At $2.0$ m, the ${it} would twist with $(${m2})(2.0) = ${2 * m2}$, and ${who2} with $(${m1})(2.0) = ${2 * m1}$, each times $g$. That does not match, even with the plank.`, 'Balance is not about distances and not about weights alone. The product of both has to match.'),
        C(M1(T['m-beam-wrong-side'][0]), T['m-beam-wrong-side'][0], 'm-beam-wrong-side', `This puts the weight of the plank on the ${L} side.`, `The support is closer to the ${L} end, so more of the plank is on the ${R} side. Its weight helps the ${it}. It does not help ${who2}.`, `Mark the middle of the plank first. It is $3.0$ m from the ${L} end, and that is past the support.`),
      ]),
      steps: [
        W('Pick the support as the turning point.', 'The support pushes up on the plank right there, so its torque is zero.', 'You can choose any point when nothing turns. Choose the one where an unknown force acts, and it drops out.', g({}, 'Only the plank and its support.')),
        W('Mark the middle of the plank.', `The middle is $3.0$ m from each end. So it is $3.0 - 2.0 = 1.0$ m to the ${R} of the support.`, 'The plank is even. Its whole weight acts as if it were at the middle.', g({ cm: X(1), dims: [{ ...span(0, 1), label: '1.0 m' }] }, `The center of mass of the plank is 1 meter to the ${R} of the support.`)),
        W('Draw all three weights.', `On the ${L}: ${who2} at $2.0$ m. On the ${R}: the plank at $1.0$ m and the ${it} at $x$.`, 'Every force away from the support twists the plank. If you miss one, the balance is wrong.', g({ forces: fs }, 'Three arrows down: one on the short side and two on the long side.')),
        W('Make both sides twist equally.', `$m_1g(2.0) = m_bg(1.0) + m_2gx$`, 'Level and at rest means that the net torque is zero. So the twist to one side is as big as the twist to the other.', F('bars', { panels: [{ title: `${L} side`, bars: [['person', 0.8, 'qf-neg']] }, { title: `${R} side`, bars: [['plank', (0.8 * mb) / (2 * m1), 'qf-acc2'], [it, (0.8 * (2 * m1 - mb)) / (2 * m1), 'qf-acc']] }] }, 'One tall bar on one side. Two bars on the other side add up to the same height.')),
        W('Solve for the distance.', `$x = \\frac{(${m1})(2.0) - (${mb})(1.0)}{${m2}} = \\frac{${2 * m1 - mb}}{${m2}} = ${f3(x)}$ m`, 'The $g$ is in every part, so it cancels. Take away what the plank already does, and the rest is the job of the last weight.', g({ loads: [man, box(x)], dims: [{ ...span(0, x), label: `${f3(x)} m` }] }, 'The plank is level with both loads in place.')),
      ],
      check: `${L === 'left' ? 'Left' : 'Right'} side: $${m1} \\times 2.0 = ${2 * m1}$. Other side: $${mb} \\times 1.0 + ${m2} \\times ${f3(x)} = ${f3(mb + m2 * x)}$. They match.`,
      mistakes: [{ id: 'm-beam-weightless', text: '**The plank has weight too.** It acts at its middle.' }, { id: 'm-beam-wrong-side', text: '**Mark the middle first.** Then you see which side it helps.' }],
      more: `The support carries everything: $${m1} + ${mb} + ${m2} = ${m1 + mb + m2}$ kg times $g$. You find that by balancing the forces, after the torques.`,
    };
  },
};

const BOOMS = [['shop sign', 'sign', 'A level beam sticks out of the wall of a shop'], ['lantern', 'lantern', 'A level beam sticks out of the wall of an inn'], ['flower pot', 'pot', 'A level beam sticks out of the wall of a house']];
const cord = {
  id: 'mech-l15-cord', ref: null, lesson: 15, unit: 5, topic: '5.5', concept: 'A beam held by a slanted cord', difficulty: 3, format: 'number with units',
  gold: { M: 8, m: 6, th: 30, o: 0 },
  params: (r) => ({ M: pick(r, [4, 6, 8, 10, 12]), m: pick(r, [2, 3, 4, 5, 6, 8, 10]), th: pick(r, [30, 37]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => ok(cord, p),
  solve: (p) => ((p.M / 2 + p.m) * 10) / SIN[p.th][0],
  traps: (p) => ({ 'm-cord-no-angle': [(p.M / 2 + p.m) * 10], 'm-cord-cosine': [((p.M / 2 + p.m) * 10) / SIN[p.th][1]], 'm-beam-end': [((p.M + p.m) * 10) / SIN[p.th][0]] }),
  make(p) {
    const { M, m, th } = p, [, it, story] = BOOMS[p.o], [sn, cs] = SIN[th], v = cord.solve(p), T = cord.traps(p), need = (M / 2 + m) * 10, len = th === 30 ? 176 : 132, name = BOOMS[p.o][0];
    const g = (more, alt) => F('beam', { y: 122, x0: 84, len, dy: 188, ...more }, alt), sup = [{ x: 0, kind: 'hinge' }, { x: 1, kind: 'slant', deg: th, ang: `${th}°` }], load = { x: 1, label: `${m} kg`, under: true, w: 42, h: 24 };
    const wg = [{ x: 0.5, deg: -90, len: 36, label: 'Mg', cls: 'qf-neg' }, { x: 1, deg: -90, len: 44, label: 'mg', cls: 'qf-neg' }], pull = { x: 1, deg: 180 - th, len: 78, label: 'T', cls: 'qf-acc', ly: -4 };
    return {
      idea: 'The part of the cord that pulls up has to hold everything, so a slanted cord has to pull harder.',
      simple: 'Lift a bucket straight up, and you need a certain pull. Now pull on it at a slant. Part of your pull goes sideways and does not lift. So you have to pull harder to get the same lift.',
      concepts: ['m-rot-equilibrium', 'm-torque', 'm-tension'],
      figure: g({ sup, loads: [load], m: `${M} kg`, mx: 0.45 }, `A level beam on a hinge at the wall. A cord goes from its far end up to the wall at ${th} degrees. A load hangs from the far end.`),
      stem: `${story}. It turns freely on a hinge at the wall. A light cord runs from its far end up to the wall and makes an angle of ${th}° with the beam. A ${name} of mass $${m}$ kg hangs from the far end, as shown. The even beam has a mass of $${M}$ kg. What is the tension in the cord? ${G10.slice(0, -1)}, $\\sin ${th}° = ${sn.toFixed(2)}$ and $\\cos ${th}° = ${cs.toFixed(2)}$.`,
      hint: 'Use the hinge as the turning point. Then only three forces can twist the beam.',
      ...mixed([
        C(N(v), v, null, 'Half of the beam plus the load, divided by the sine.', `Right. $T\\sin ${th}° \\cdot L = Mg\\frac{L}{2} + mgL$. So $T = \\frac{\\left(\\frac{${M}}{2} + ${m}\\right)(10)}{${sn.toFixed(2)}} = \\frac{${need}}{${sn.toFixed(2)}} = ${f3(v)}$ N.`, `The length $L$ cancels. A beam twice as long would need the same tension, as long as the angle and the masses stay the same.`),
        C(N(T['m-cord-no-angle'][0]), T['m-cord-no-angle'][0], 'm-cord-no-angle', 'This is only the upward part of the pull.', `$${need}$ N is what has to pull <b>straight up</b> at the end. The cord pulls at a slant, so only $T\\sin ${th}°$ points up. The whole tension is bigger.`, 'The rest of the pull presses the beam against the wall. The hinge has to push back.'),
        C(N(T['m-cord-cosine'][0]), T['m-cord-cosine'][0], 'm-cord-cosine', 'The cosine gives the part along the beam, which holds nothing up.', `The angle is measured from the beam. So $T\\cos ${th}°$ points along the beam and goes through the hinge. It makes no torque. You need $T\\sin ${th}°$.`, 'Make the angle very small in your mind. A cord that lies almost flat can hardly hold anything up, so the tension must get huge. Dividing by the sine does that.'),
        C(N(T['m-beam-end'][0]), T['m-beam-end'][0], 'm-beam-end', 'This puts the weight of the beam at its far end.', `The beam is even, so its weight acts at its middle. Its torque is $Mg\\frac{L}{2}$, not $MgL$. Only half of its weight counts here.`, 'The hinge carries the other half of the beam. You can see it if you balance the forces that point up and down.'),
      ]),
      steps: [
        W('Pick the hinge as the turning point.', 'The hinge pushes on the beam in a way you do not know. But it acts right at the turning point, so its torque is zero.', 'This trick removes the unknown force. You can find it later, if the question asks for it.', g({ sup: [sup[0]], turn: { x: 0, r: 46, tr: [-28, 28], label: '+', ly: -14 } }, 'The beam with only its hinge, and a curved arrow for the positive way.')),
        W('Draw the forces that can twist it.', `Down: $Mg$ at the middle, and $mg$ at the end. Along the cord: $T$ at the end.`, 'Each force is drawn where it really acts. For the even beam, that is its middle.', g({ sup: [sup[0]], forces: [...wg, pull] }, 'The weight of the beam at its middle, the load at the end, and the slanted tension at the end.')),
        W('Split the tension.', `Across the beam: $T\\sin ${th}°$, pointing up. Along the beam: $T\\cos ${th}°$, pointing into the wall.`, 'Only the part across the beam can turn it. The angle is measured from the beam, so that is the sine.', g({ sup: [sup[0]], forces: [{ ...pull, cls: 'qf-mut' }, { x: 1, deg: 90, len: 78 * Math.sin((th * Math.PI) / 180), label: 'T sin', cls: 'qf-acc' }, { x: 1, deg: 180, len: 78 * Math.cos((th * Math.PI) / 180), label: '', cls: 'qf-mut' }] }, 'The tension split into a part that points up and a part along the beam.')),
        W('Balance the torques.', `$T\\sin ${th}° \\cdot L = Mg\\frac{L}{2} + mgL$`, 'The beam does not turn, so the twist upward is as big as the two twists downward together.', F('bars', { panels: [{ title: 'up', bars: [['cord', 0.8, 'qf-acc']] }, { title: 'down', bars: [['beam', (0.8 * M * 5) / need, 'qf-neg'], ['load', (0.8 * m * 10) / need, 'qf-neg']] }] }, 'One bar for the cord. The bars of the beam and the load add up to the same height.')),
        W('Solve for the tension.', `$T = \\frac{(${f3(M / 2)} + ${m})(10)}{${sn.toFixed(2)}} = ${f3(v)}$ N`, '$L$ is in every part, so it cancels. Then divide by the sine.', g({ sup, loads: [load] }, 'The beam at rest with its cord and its load.')),
      ],
      check: `Everything together weighs $${(M + m) * 10}$ N. The cord holds up $${f3(v)} \\times ${sn.toFixed(2)} = ${f3(need)}$ N, and the hinge holds up the other $${f3(M * 5)}$ N.`,
      mistakes: [{ id: 'm-cord-no-angle', text: '**Only the part across the beam holds it up.**' }, { id: 'm-beam-end', text: '**The weight of the beam acts at its middle.**' }],
      more: `If the cord snaps, the beam swings down. To find how fast it starts, use $\\sum\\tau = I\\alpha$. That is the next lesson.`,
    };
  },
};

const LEVERS = [[1, 1, 2], [1, 1, 4], [1, 1, 5], [2, 1, 3], [2, 1, 4], [3, 1, 3], [3, 1, 4], [3, 1, 2]];
const TAPERS = [['surfboard', 'board', 'A small camera'], ['paddle', 'paddle', 'A small metal grip'], ['carved wooden shelf', 'shelf', 'A small vase']];
const wedge = {
  id: 'mech-l15-wedge', ref: null, lesson: 15, unit: 5, topic: '5.5', concept: 'Balance point of an uneven board', difficulty: 4, format: 'expression',
  gold: { l: 0, o: 2 },
  params: (r) => ({ l: pick(r, [0, 1, 2, 3, 4, 5, 6, 7]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => ok(wedge, p),
  solve: (p) => { const [n, a, d] = LEVERS[p.l]; return (n + 1) / (n + 2) / (1 + a / d); },
  traps: (p) => { const [n] = LEVERS[p.l]; return { 'm-cm-middle': [1 / 2], 'm-ball-ignored': [(n + 1) / (n + 2)], 'm-cm-wrong-end': [1 - wedge.solve(p)] }; },
  make(p) {
    const [n, a, d] = LEVERS[p.l], [it, w, thing] = TAPERS[p.o], th = thing.toLowerCase().replace('a small ', ''), num = (n + 1) * d, den = (n + 2) * (d + a), s = num / den, cm = (n + 1) / (n + 2), sup = [{ x: s, kind: 'pivot' }], load = { x: 0.03, r: 8, label: '' };
    const g = (more, alt) => F('beam', { wedge: true, wh: 30, y: 96, dy: 178, ...more }, alt), sm = `\\frac{M}{${d}}`;
    return {
      idea: 'Everything balances at one point: the center of mass of all parts together.',
      simple: 'Put a spoon across your finger. It balances near the heavy end, not in the middle. Now stick some clay on the thin end. You have to move your finger toward the clay.',
      concepts: ['m-cm', 'm-density', 'm-rot-equilibrium', 'm-integral'],
      figure: g({ loads: [load], sup: [{ x: 0.55, kind: 'pivot' }], dims: [{ a: 0, b: 1, label: 'L' }] }, `A ${it} that gets thicker to the right rests on a support. A small object sits at its thin end.`),
      stem: `A ${it} of mass $M$ and length $L$ gets heavier toward its thick end. Its mass per length is $\\lambda = b${POW[n]}$, where $x$ is the distance from the thin end and $b$ is a constant. ${thing} of mass $${sm}$ sits right at the thin end, as shown. At what distance from the thin end should a single support be placed, so that the ${w} stays level?`,
      hint: `First find where the ${w} alone would balance. Then add the ${th}.`,
      ...mixed([
        C(of(num, den, 'L'), s, null, 'The average place of all the mass, with the extra object at zero.', `Right. Alone, the ${w} balances at $${fr(n + 1, n + 2)}L$. With the ${th}, $x = \\frac{M \\cdot ${fr(n + 1, n + 2)}L + ${sm} \\cdot 0}{M + ${sm}} = ${fr(num, den)}L$.`, `The ${th} pulls the balance point toward the thin end. It adds nothing on top, because it sits at $x = 0$. But it does add mass on the bottom.`),
        C(of(1, 2, 'L'), 1 / 2, 'm-cm-middle', 'The middle works only for an even board.', `The ${w} is not even, and there is a ${th} at one end. So there is no reason why it should balance at the middle.`, 'The middle of the length and the center of mass are the same only if the mass is spread evenly.'),
        C(of(n + 1, n + 2, 'L'), cm, 'm-ball-ignored', `This is the balance point without the ${th}.`, `$${fr(n + 1, n + 2)}L$ is right for the ${w} alone. But the ${th} at the thin end also pulls down. So the support has to move toward it.`, `Try it on the torques. With the support at this point, the ${w} makes no torque, but the ${th} does. It would tip to the thin end.`),
        C(of(den - num, den, 'L'), 1 - s, 'm-cm-wrong-end', 'This is measured from the thick end.', `$${fr(den - num, den)}L$ is the distance from the thick end to the support. The question asks for the distance from the thin end.`, 'Mark the zero point in your drawing before you start. Then it is easy to see from which end your answer counts.'),
      ]),
      steps: [
        W('Find the mass of the board.', `$M = \\int_0^L b${POW[n]}\\,dx = \\frac{bL^{${n + 1}}}{${n + 1}}$`, 'A slice at x has the mass density times dx. Adding up all slices gives the whole mass.', g({ slice: 0.62 }, 'A thin slice of the board.')),
        W('Find its center of mass.', `$x_{cm} = \\frac{1}{M}\\int_0^L x\\,b${POW[n]}\\,dx = \\frac{${n + 1}}{bL^{${n + 1}}}\\cdot\\frac{bL^{${n + 2}}}{${n + 2}} = ${fr(n + 1, n + 2)}L$`, 'The center of mass is the average place of the mass. Each slice counts with its own mass.', g({ cm, dims: [{ a: 0, b: cm, label: n === 1 ? '2L/3' : n === 2 ? '3L/4' : '4L/5' }] }, 'The center of mass of the board is closer to the thick end.')),
        W('Draw the two weights.', `$${sm}g$ acts at $x = 0$, and $Mg$ acts at $${fr(n + 1, n + 2)}L$. The support is at $x_s$, between them.`, 'For balance, the whole board can be treated like one weight at its center of mass.', g({ sup, forces: [{ x: 0.01, deg: -90, len: 30, label: a === 1 ? `Mg/${d}` : '', cls: 'qf-acc2' }, { x: cm, deg: -90, len: 52, label: 'Mg', cls: 'qf-neg' }] }, 'A small weight at the thin end and a big one near the thick end, with the support between them.')),
        W('Balance the torques about the support.', `$${sm}g \\cdot x_s = Mg\\left(${fr(n + 1, n + 2)}L - x_s\\right)$`, 'On each side, multiply the weight by its distance from the support. At rest, both sides are equal.', F('bars', { panels: [{ title: 'thin side', bars: [[th.split(' ').pop(), 0.6, 'qf-acc2']] }, { title: 'thick side', bars: [[w, 0.6, 'qf-neg']] }] }, 'The torques on both sides are equally big.')),
        W('Solve for the place of the support.', `$x_s\\left(1 + \\frac{1}{${d}}\\right) = ${fr(n + 1, n + 2)}L$, so $x_s = ${fr(num, den)}L$`, 'Cancel $Mg$ on both sides. Collect the unknown on one side, then divide.', g({ sup, loads: [load], dims: [{ a: 0, b: s, label: `${num / gcd(num, den)}L/${den / gcd(num, den)}` }] }, 'The board is level on its support.')),
      ],
      check: `The support has to be between the ${th} at $0$ and the center of mass at $${fr(n + 1, n + 2)}L$. $${fr(num, den)} \\approx ${f3(s)}$ is less than $${f3(cm)}$, so it fits.`,
      mistakes: [{ id: 'm-ball-ignored', text: '**Every object counts,** also the small one at the end.' }, { id: 'm-cm-wrong-end', text: '**Check where x = 0 is.**' }],
      more: `A very heavy object at the thin end would pull the balance point all the way to $x = 0$. A very light one would leave it at $${fr(n + 1, n + 2)}L$.`,
    };
  },
};
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

export const MECH_L14 = [net, rank, length, shift, spokes, integral].map(withIdeas);
export const MECH_L15 = [seesaw, cord, wedge].map(withIdeas);
