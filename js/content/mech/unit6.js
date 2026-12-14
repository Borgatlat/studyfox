// AP Physics C: Mechanics, Unit 6 question templates for lesson 17 (energy and work of turning). Lesson 18 is in unit6-momentum.js,
// lesson 19 in unit6-rolling.js, lesson 20 in unit6-orbits.js. Same shape as js/content/em/templates.js, with the full explanation.
// `ref` names the private question an exam-style twin shares a skill with; everything else about it is StudyFox's own. DOM-free.
import { pick, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, one, withIdeas } from './unit2.js';
import { W, barsOf } from './unit3.js';
import { mixed, G10 } from './unit5-twostep.js';
import { MPS } from './unit6-rolling.js';

/** The fraction n/d in front of something in math, left out when it is 1. */
export const by = (n, d, s) => `${n === d ? '' : fr(n, d)}${s}`;
/** A plain factor such as 12, 2.25 or 1/9 as [top, bottom]. */
export const parts = (x) => { for (let d = 1; d <= 900; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return [Math.round(x * d), d]; return [x, 1]; };
export const factor = (x, s) => by(...parts(x), s);
/** A factor alone, and a factor squared. */
export const num = (x) => factor(x, '') || '1';
export const squared = (x) => (x < 1 ? `\\left(${num(x)}\\right)^2` : `${num(x)}^2`);
export const TIMES = { 2: 'twice', 3: 'three times', 4: 'four times', 0.5: 'half', [1 / 3]: 'one third of' };
const JN = (x) => `$${f3(x)}$ J`, Up = (s) => s[0].toUpperCase() + s.slice(1);

// ===== Lesson 17: energy and work of turning =====================================================================
const spin = {
  id: 'mech-l17-spin', ref: null, lesson: 17, unit: 6, topic: '6.1', concept: 'Comparing rotational kinetic energy', difficulty: 2, format: 'expression',
  gold: { r: 2, w: 3, o: 0 },
  params: (r) => ({ r: pick(r, [0.5, 2, 3]), w: pick(r, [0.5, 1 / 3, 2, 3, 4]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([spin.solve(p), ...Object.values(spin.traps(p)).flat()]),
  solve: (p) => p.r ** 2 * p.w ** 2,
  traps: (p) => ({ 'm-krot-no-square': [p.r ** 2 * p.w], 'm-r-not-squared': [p.r * p.w ** 2], 'm-krot-linear': [p.r * p.w] }),
  make(p) {
    const [it, them, full] = [['flywheel', 'flywheels', 'solid disks'], ['grinding wheel', 'grinding wheels', 'solid disks'], ['ring', 'rings', 'thin hoops']][p.o], x = spin.solve(p), T = spin.traps(p), K = (v) => `$${factor(v, 'K_0')}$`, r2 = p.r ** 2, w2 = p.w ** 2;
    const shape = p.o === 2 ? 'hoop' : 'disk', big = Math.max(1, p.r), pic = (alt) => F('shapes', { panels: [{ shape, R: Math.max(16, 54 / big), name: 'A' }, { shape, R: (54 * p.r) / big, name: 'B' }] }, alt), two = (title, v, cls, alt) => barsOf([[title, ['A', 0.9 / Math.max(1, v), cls], ['B', (0.9 * v) / Math.max(1, v), cls]]], alt);
    return {
      idea: 'Spin energy depends on the size squared and on the spin squared. Work out each change by itself, then multiply.',
      simple: 'A big fan is harder to stop than a small one. A fast fan is harder to stop than a slow one. The size and the spin both matter, and each one counts twice.',
      concepts: ['m-krot', 'm-inertia', 'm-omega'],
      figure: pic(`Two ${them}, A and B, of different size.`),
      stem: `Two ${them} A and B are ${full} of equal mass that spin around their centers. The radius of B is ${TIMES[p.r]} the radius of A. The angular speed of B is ${TIMES[p.w]} the angular speed of A. ${Up(it)} A has rotational kinetic energy $K_0$. What is the rotational kinetic energy of ${it} B?`,
      hint: 'Use $K = \\frac{1}{2}I\\omega^2$. First ask what happens to $I$, then what happens to $\\omega^2$.',
      ...mixed([
        C(K(x), x, null, 'The size gives one factor and the spin gives another one.', `Right. The radius changes $I$ by a factor of $${num(r2)}$, and the spin changes $\\omega^2$ by a factor of $${num(w2)}$. Together $${num(r2)}\\cdot${num(w2)} = ${num(x)}$.`, 'The $\\frac{1}{2}$ and the fraction in $I$ are the same for both, so they drop out of the comparison.'),
        C(K(T['m-krot-no-square'][0]), T['m-krot-no-square'][0], 'm-krot-no-square', 'This forgets to square the angular speed.', `In $K = \\frac{1}{2}I\\omega^2$ the spin is squared. So a factor of $${num(p.w)}$ in $\\omega$ gives a factor of $${num(w2)}$ in $K$.`, 'It works just like $\\frac{1}{2}mv^2$. Twice the speed gives four times the energy.'),
        C(K(T['m-r-not-squared'][0]), T['m-r-not-squared'][0], 'm-r-not-squared', 'This forgets to square the radius.', `For ${full}, $I$ goes with $mR^2$. So a factor of $${num(p.r)}$ in the radius gives a factor of $${num(r2)}$ in $I$.`, 'Mass that is farther out has a longer way around. It moves faster, and the energy needs the speed squared.'),
        C(K(T['m-krot-linear'][0]), T['m-krot-linear'][0], 'm-krot-linear', 'This squares neither the radius nor the angular speed.', `This only multiplies $${num(p.r)}$ by $${num(p.w)}$. But the radius is squared inside $I$, and the spin is squared in $K$.`, 'Write the formula first and mark every square. Then put in the factors.'),
      ]),
      steps: [
        W('Write down the formula.', '$K = \\frac{1}{2}I\\omega^2$, with $I$ in the place of mass and $\\omega$ in the place of speed.', 'Every bit of a spinning object moves, so it has kinetic energy. This formula adds up all the bits.', pic(`${Up(it)} A and ${it} B.`)),
        W('See what the radius does.', `$I$ goes with $mR^2$. The radius changes by a factor of $${num(p.r)}$, so $I$ changes by $${squared(p.r)} = ${num(r2)}$.`, 'The masses are equal, so only the radius matters here. It is squared.', two('rotational inertia', r2, 'qf-acc2', 'Two bars that compare the rotational inertia of A and B.')),
        W('See what the spin does.', `The spin changes by a factor of $${num(p.w)}$, so $\\omega^2$ changes by $${squared(p.w)} = ${num(w2)}$.`, 'The angular speed is squared in the formula for the energy. So its change counts twice.', two('spin squared', w2, 'qf-net', 'Two bars that compare the angular speed squared of A and B.')),
        W('Multiply the two factors.', `$K_B = ${num(r2)}\\cdot${num(w2)}\\cdot K_0 = ${factor(x, 'K_0')}$`, 'Both changes act at the same time on one product. So multiply them, and do not add them.', two('energy', x, 'qf-acc', 'Two bars that compare the energy of A and B.')),
      ],
      check: `Try easy numbers. Give A a mass of $1$ kg, a radius of $1$ m and a spin of $1$ rad/s. Then $mR^2\\omega^2$ is $1$ for A and $${squared(p.r)}\\cdot${squared(p.w)} = ${num(x)}$ for B.`,
      mistakes: [{ id: 'm-krot-no-square', text: '**The spin is squared.** Just like the speed in $\\frac{1}{2}mv^2$.' }, { id: 'm-r-not-squared', text: '**The radius is squared too.** It hides inside $I$.' }],
      more: 'Rotational kinetic energy is not a new kind of energy. It is the ordinary kinetic energy of all the small pieces, added up.',
    };
  },
};

const TURNERS = [["potter's wheel", 'wheel'], ['merry-go-round', 'ride'], ['circus ball on a pole', 'ball'], ['grindstone', 'stone']];
const graph = {
  id: 'mech-l17-graph', ref: 'm68', lesson: 17, unit: 6, topic: '6.2', concept: 'Work from a graph of the spin', difficulty: 3, format: 'statement',
  gold: { t: 5, a: 2, b: 8, T: 4, o: 0 },
  params: (r) => ({ t: pick(r, [3, 4, 5, 6, 8]), a: pick(r, [0, 2, 3, 4]), b: pick(r, [6, 8, 9, 10]), T: pick(r, [2, 4, 5, 6]), o: pick(r, [0, 1, 2, 3]) }),
  valid: (p) => distinct([graph.solve(p), ...Object.values(graph.traps(p)).flat()]),
  solve: (p) => (p.t * p.T * (p.a + p.b)) / 2,
  traps: (p) => ({ 'm-work-tau-time': [p.t * p.T], 'm-work-area-only': [(p.T * (p.a + p.b)) / 2], 'm-work-slope': [(p.t * p.T) / (p.b - p.a)] }),
  make(p) {
    const [full, it] = TURNERS[p.o], { t, a, b, T } = p, ar = (T * (a + b)) / 2, w = graph.solve(p), pts = [[0, a], [T, b]], inertia = f3((t * T) / (b - a));
    const g = (more, alt) => F('plot', { x: [0, T, 1], y: [0, 10, 2], xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts }], ...more }, alt);
    return {
      idea: 'The area under this graph is how far it turned. A steady torque times that angle is the work.',
      simple: 'Work is a push times how far you push. For turning, it is a twist times how far you turn. The graph can tell you how far it turned, and you already know the twist.',
      concepts: ['m-rotwork', 'm-torque', 'm-omega', 'm-integral'],
      figure: g({}, `A straight line on a graph of angular velocity against time. It rises from ${a} to ${b} radians per second in ${T} seconds.`),
      stem: `A steady net torque of $${one(t)}$ N·m acts on a ${full} that turns about a fixed axis. The graph shows its angular velocity $\\omega$ from $t = 0$ to $t = ${one(T)}$ s, while the torque acts. Which of these is a correct way to find the work that the torque does on the ${it} in this time?`,
      hint: 'Work for turning is torque times angle. Where can you see the angle on this graph?',
      ...mixed([
        C('Find the area between the line and the time axis, and multiply it by the torque.', w, null, 'The area is the angle, and torque times angle is work.', `Right. The area under an $\\omega$ graph is the angle $\\Delta\\theta = ${f3(ar)}$ rad. Then $W = \\tau\\Delta\\theta = (${one(t)})(${f3(ar)}) = ${f3(w)}$ J.`, 'You can check it with energy. This work is exactly how much the rotational kinetic energy grows.'),
        C('Multiply the torque by the time for which it acts.', t * T, 'm-work-tau-time', 'Torque times time tells you about angular momentum, not work.', `This gives $${f3(t * T)}$ N·m·s. That is the angular impulse, which is the change in angular momentum. Work needs the angle, not the time.`, 'It is the same for pushing a cart. Force times time is impulse, and force times distance is work.'),
        C('Find the area between the line and the time axis. That number is the work.', ar, 'm-work-area-only', 'That area is the angle, and the torque is still missing.', `The area has the unit rad/s times s, which is rad. So $${f3(ar)}$ is how far the ${it} turned. Work has the unit joule, so multiply by the torque.`, 'Check the units of an area before you use it. Multiply the unit on the side axis by the unit on the bottom axis.'),
        C('Find the slope of the line, and divide the torque by it.', (t * T) / (b - a), 'm-work-slope', 'That gives the rotational inertia, not the work.', `The slope is the angular acceleration $\\alpha$. From $\\tau = I\\alpha$, dividing the torque by $\\alpha$ gives $I = ${inertia}\\ \\text{kg·m}^2$. That is not an energy.`, 'You could go on from here. With $I$ you can find the change in $\\frac{1}{2}I\\omega^2$, and that equals the work too.'),
      ]),
      steps: [
        W('Write down what work means for turning.', '$W = \\int\\tau\\,d\\theta$. For a steady torque this is $W = \\tau\\Delta\\theta$.', 'It is the same idea as force times distance. Torque takes the place of force, and the angle takes the place of distance.', F('wheels', { disks: [{ cx: 160, cy: 106, R: 62, pts: [{ at: 0, arrows: [{ deg: 90, len: 46, label: 'push', cls: 'qf-acc' }] }], tr: [80, 150], turn: 'ccw' }] }, 'A wheel with a push at its edge that turns it.')),
        W('Find the angle on the graph.', `The area under the line is $\\Delta\\theta = \\int\\omega\\,dt = \\frac{${a} + ${b}}{2}\\cdot${T} = ${f3(ar)}$ rad.`, 'The angular velocity says how many radians go by each second. Adding up all the seconds gives the whole angle.', g({ shade: [pts] }, 'The area between the line and the time axis is shaded.')),
        W('Multiply by the torque.', `$W = \\tau\\Delta\\theta = (${one(t)}\\ \\text{N·m})(${f3(ar)}\\ \\text{rad}) = ${f3(w)}$ J`, 'The torque is steady, so one product is enough. If it changed, you would need a graph of the torque against the angle.', F('plot', { x: [0, 4, 1], y: [0, 4, 1], blank: true, xl: 'angle', yl: 'torque', curves: [{ pts: [[0, 2.6], [3.4, 2.6]] }], shade: [[[0, 2.6], [3.4, 2.6]]] }, 'A flat line on a graph of torque against angle. The area below it is a rectangle: the work.')),
        W('Check it with energy.', `The slope gives $\\alpha = ${fr(b - a, T)}\\ \\text{rad/s}^2$, so $I = \\frac{\\tau}{\\alpha} = ${inertia}\\ \\text{kg·m}^2$. Then $\\frac{1}{2}I(${b}^2 - ${a}^2) = ${f3(w)}$ J.`, 'The work of the net torque has to equal the change in rotational kinetic energy. Two different ways give the same number.', barsOf([['start', ['K', (0.9 * a * a) / (b * b), 'qf-net']], ['end', ['K', 0.9, 'qf-net']]], 'The kinetic energy at the end is bigger than at the start.')),
      ],
      check: 'Look at the units. Torque in N·m times an angle in rad gives N·m, which is a joule. A radian is only a ratio of two lengths, so it has no unit of its own.',
      mistakes: [{ id: 'm-work-tau-time', text: '**Torque times time is not work.** It is angular impulse.' }, { id: 'm-work-area-only', text: '**Name the area before you use it.** Here it is an angle.' }],
      more: 'The power of a torque is $P = \\tau\\omega$. Here the torque is steady while the spin grows, so the power grows too.',
    };
  },
};

const STOPS = [['fan', 'A friction torque'], ['bicycle wheel', 'A brake'], ['saw blade', 'A brake']];
const stop = {
  id: 'mech-l17-stop', ref: 'm69', lesson: 17, unit: 6, topic: '6.2', concept: 'Work to stop a spinning wheel', difficulty: 3, format: 'number with units',
  gold: { I: 0.06, n: 5, o: 1 },
  params: (r) => ({ I: pick(r, [0.02, 0.03, 0.05, 0.06, 0.08, 0.12, 0.15]), n: pick(r, [2, 3, 4, 5, 6, 8, 12]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([stop.solve(p), ...Object.values(stop.traps(p)).flat()]),
  solve: (p) => -2 * Math.PI ** 2 * p.I * p.n ** 2,
  traps: (p) => ({ 'm-brake-positive': [2 * Math.PI ** 2 * p.I * p.n ** 2], 'm-rev-not-rad': [-0.5 * p.I * p.n ** 2], 'm-ke-square': [-Math.PI * p.I * p.n] }),
  make(p) {
    const { I, n } = p, [it, who] = STOPS[p.o], w = 2 * Math.PI * n, x = stop.solve(p), T = stop.traps(p), rv = T['m-rev-not-rad'][0], sq = T['m-ke-square'][0], KE = f3(-x);
    const wh = (more, alt) => F('wheels', { spokes: p.o === 1, disks: [{ cx: 160, cy: 104, R: 60, turn: 'ccw', ...more }] }, alt);
    return {
      idea: 'To stop it, the brake has to take away all of the spin energy. Taking energy away is negative work.',
      simple: `A spinning ${it} carries energy. To stop it, something has to take all of that energy out. So find the energy first. Then put a minus sign in front, because it is taken away.`,
      concepts: ['m-krot', 'm-rotwork', 'm-inertia', 'm-radian'],
      figure: wh({}, `A ${it} that spins.`),
      stem: `A ${it} has rotational inertia $${I}\\ \\text{kg·m}^2$ and radius $0.30$ m. It makes $${one(n)}$ revolutions every second. ${who} then brings it to rest. Find the work that this torque does on the ${it}.`,
      hint: 'The work equals the change in rotational kinetic energy. The angular speed has to be in rad/s.',
      ...mixed([
        C(JN(x), x, null, 'The torque takes away all of the spin energy, so its work is negative.', `Right. $\\omega = 2\\pi(${n}) = ${f3(w)}$ rad/s, and $K = \\frac{1}{2}(${I})(${f3(w)})^2 = ${KE}$ J. At the end $K = 0$, so $W = 0 - ${KE}$ J.`, 'The radius is not needed. It is already hidden inside the rotational inertia.'),
        C(JN(-x), -x, 'm-brake-positive', 'The size is right, but the torque takes energy away.', `The torque acts against the spin. So its work is negative, because the ${it} ends with less energy than it had. $W = 0 - ${KE}$ J.`, 'Positive work would make it spin faster. Use that as a quick check for the sign.'),
        C(JN(rv), rv, 'm-rev-not-rad', 'This puts in turns per second instead of radians per second.', `The formula $\\frac{1}{2}I\\omega^2$ needs $\\omega$ in rad/s. One turn is $2\\pi$ rad, so $${n}$ turns per second are $${f3(w)}$ rad/s.`, 'The factor $2\\pi$ is squared, so this slip makes the answer almost $40$ times too small.'),
        C(JN(sq), sq, 'm-ke-square', 'This forgets to square the angular speed.', `This is $-\\frac{1}{2}I\\omega$. The spin has to be squared: $\\frac{1}{2}(${I})(${f3(w)})^2 = ${KE}$ J.`, 'Check the units. Only with $\\omega^2$ do you get $\\text{kg·m}^2/\\text{s}^2$, which is a joule.'),
      ]),
      steps: [
        W('Change turns into radians.', `$\\omega = ${n}\\ \\frac{\\text{rev}}{\\text{s}}\\cdot 2\\pi\\ \\frac{\\text{rad}}{\\text{rev}} = ${f3(w)}$ rad/s`, 'All the formulas for turning are built on radians. One full turn is $2\\pi$ radians.', wh({ tr: [-250, 80] }, 'One full turn is two pi radians.')),
        W('Find the energy at the start.', `$K = \\frac{1}{2}I\\omega^2 = \\frac{1}{2}(${I})(${f3(w)})^2 = ${KE}$ J`, `This is all the energy that the ${it} has. Its center stays in place, so there is only the energy of the spin.`, barsOf([['start', ['K', 0.9, 'qf-net']], ['end', ['K', 0, 'qf-net']]], 'A tall energy bar at the start and an empty one at the end.')),
        W('Use work and energy.', `$W = K_{end} - K_{start} = 0 - ${KE}\\ \\text{J} = ${f3(x)}$ J`, 'The work of the net torque is the change in kinetic energy. It ends at rest, so all of the energy has to go.', F('ebars', { panels: [{ title: 'start', bars: [['K', 0.78, 'qf-net']] }, { title: 'work', bars: [['W', -0.78, 'qf-pos']] }, { title: 'end', bars: [['K', 0, 'qf-net']] }] }, 'The work is a bar below zero, as long as the energy at the start. Together they give zero at the end.')),
        W('Check the sign.', `The torque twists against the spin. So its work is negative, and the ${it} slows down.`, 'Torque and turning point opposite ways. It is the same as a force that pulls backward on a moving cart.', wh({ pts: [{ at: 0, arrows: [{ deg: -90, len: 50, label: 'brake', cls: 'qf-pos' }] }] }, 'It spins counterclockwise, and the force of the brake at the edge points the other way.')),
      ],
      check: `The energy turns into heat where the surfaces rub. $${KE}$ J is as much as a $1$ kg book gains when you lift it by about $${f3(-x / 10)}$ m, so you can picture the size.`,
      mistakes: [{ id: 'm-rev-not-rad', text: '**Turns are not radians.** Multiply by $2\\pi$ first.' }, { id: 'm-brake-positive', text: '**Slowing down means negative work.**' }],
      more: 'You do not need to know how strong the torque is or how long it takes. A weak brake does the same work over more turns.',
    };
  },
};

const MOTORS = [['grinding wheel', 'wheel'], ['winch drum', 'drum'], ['washing machine drum', 'drum']];
const slotOf = (t) => 2 * Math.floor(t / 2), down = (p) => 10 - (7 * p.n * p.f) / p.P, low = (p) => 10 - (7 * p.f) / p.P;
const motor = {
  id: 'mech-l17-motor', ref: 'm72', lesson: 17, unit: 6, topic: '6.2', concept: 'Motor against friction', difficulty: 4, format: 'statement',
  gold: { n: 4, f: 2, P: 12, s: 4, o: 0 },
  params: (r) => ({ n: pick(r, [3, 4, 5, 6, 8]), f: pick(r, [0.5, 1, 1.5, 2]), P: pick(r, [8, 10, 12]), s: pick(r, [2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const e = p.n * p.f, inside = (t) => t - slotOf(t) > 0.3 && slotOf(t) + 2 - t > 0.3, u = (3 * (e - p.s)) / (p.P - p.s); return p.s > p.f && p.s < e && e < p.P && u > 0.3 && u < 1.7 && down(p) > 4 && down(p) < 8 && inside(down(p)) && low(p) > 8.3 && low(p) < 9.7; },
  solve: (p) => slotOf(down(p)),
  traps: (p) => ({ 'm-lever-ignored': [slotOf(low(p))], 'm-k-peak-force': [2], 'm-k-turn-backward': [0] }),
  make(p) {
    const { n, f, P, s } = p, [full, it] = MOTORS[p.o], x = motor.solve(p), d = down(p), e = n * f, lo = slotOf(low(p)), slot = (a) => `$${a}$ s to $${a + 2}$ s`;
    const pts = [[0, s], [3, P], [10, 0]], line = { pts: [[0, e], [10, e]], dash: true, cls: 'qf-pos' }, g = (more, alt) => F('plot', { x: [0, 10, 2], y: [0, P > 10 ? 12 : 10, 2], xl: 't (s)', yl: 'F (N)', curves: [{ pts }], ...more }, alt);
    const wheel = F('wheels', { disks: [{ cx: 160, cy: 96, R: 74, pts: [{ at: 180, r: 3, arrows: [{ deg: 90, len: 30, label: 'f', cls: 'qf-pos' }] }] }, { cx: 160, cy: 96, R: 22, pts: [{ at: 180, r: 3, arrows: [{ deg: -90, len: 66, label: 'F', cls: 'qf-acc' }] }] }] }, 'A big wheel with a small shaft. The motor force F acts at the edge of the shaft, and the small friction force f acts at the rim.');
    return {
      idea: 'The motor and friction twist against each other. The energy stops growing when the two twists are equal, not when the forces are.',
      simple: 'Two kids turn a big wheel in opposite ways. One pushes hard but very close to the middle. The other one pushes softly at the edge. The soft push can win, because it has a longer arm.',
      concepts: ['m-torque', 'm-rotwork', 'm-krot', 'm-friction'],
      figure: g({}, `A graph of the motor force against time. It rises from ${s} newtons to ${P} newtons at 3 seconds and then falls in a straight line to zero at 10 seconds.`),
      stem: `A motor turns a ${full} of radius $R$ by pulling on a thin shaft at its center. The shaft has a radius of only $\\frac{R}{${n}}$. The graph shows how the force $F$ of the motor on the edge of the shaft changes. All the while, a steady friction force of $${one(f)}$ N acts at the rim of the ${it}, against the spin. The ${it} turns the same way the whole time. In which time interval does its rotational kinetic energy first grow and then shrink?`,
      hint: 'Compare torques, not forces. How big does $F$ have to be to match friction at the rim?',
      ...mixed([
        C(slot(x), x, null, 'Here the twist of the motor drops below the twist of friction.', `Right. The motor has to pull with $${n}$ times the friction force, because its arm is $${n}$ times as short. That is $${f3(e)}$ N. The force drops below it at about $t = ${f3(d)}$ s.`, 'Before that moment the net torque does positive work, and the energy grows. After it, the net torque is against the spin, and the energy shrinks.'),
        C(slot(lo), lo, 'm-lever-ignored', 'This compares the two forces and forgets the two arms.', `Around $t = ${f3(low(p))}$ s the motor force drops to $${one(f)}$ N, the same as friction. But the motor pulls at $\\frac{R}{${n}}$ and friction at $R$. Equal forces do not give equal twists here.`, `At that time the twist of the motor is only $\\frac{1}{${n}}$ of the twist of friction. The ${it} has been slowing down for a while.`),
        C(slot(2), 2, 'm-k-peak-force', 'The motor force peaks here, but the energy keeps growing.', 'At $t = 3$ s the force is biggest. After that the energy still grows, only more slowly, as long as the motor twists harder than friction.', 'Think of a car. When you ease off the gas a little, it still speeds up. It only gains speed more slowly.'),
        C(slot(0), 0, 'm-k-turn-backward', 'Here the energy first shrinks and then grows, which is the other way around.', `At the start $F$ is only $${one(s)}$ N, less than the $${f3(e)}$ N that it needs. So the energy shrinks at first. It grows once the force has passed $${f3(e)}$ N.`, 'Read the order in the question. Growing first and shrinking later means that the graph passes the limit on its way down.'),
      ]),
      steps: [
        W('Find both twists.', `The motor gives $\\tau_m = F\\cdot\\frac{R}{${n}}$. Friction $f$ gives $\\tau_f = (${one(f)})R$, the other way around.`, 'A twist is force times lever arm. The shaft is thin, so the motor has a short arm. Friction acts at the rim and has the full radius.', wheel),
        W('Ask when the energy changes over.', 'The net torque does positive work while $\\tau_m > \\tau_f$. It does negative work while $\\tau_m < \\tau_f$.', 'Net torque with the spin adds energy, and net torque against the spin takes it away. So the change comes when the two are equal.', barsOf([['energy grows', ['motor', 0.8, 'qf-acc'], ['friction', 0.45, 'qf-pos']], ['energy shrinks', ['motor', 0.25, 'qf-acc'], ['friction', 0.45, 'qf-pos']]], 'When the twist of the motor is bigger, the energy grows. When it is smaller, the energy shrinks.')),
        W('Find the force that just balances.', `$F\\cdot\\frac{R}{${n}} = (${one(f)})R$, so $F = ${n}(${one(f)}) = ${f3(e)}$ N.`, `The arm of the motor is $${n}$ times as short. So its force has to be $${n}$ times as big. The radius cancels.`, g({ curves: [{ pts }, line] }, `A dashed line at ${f3(e)} newtons crosses the graph twice.`)),
        W('Read the graph.', `The force rises past $${f3(e)}$ N once, and it falls past $${f3(e)}$ N at about $t = ${f3(d)}$ s. On the way down, the energy first grows and then shrinks.`, 'Above the dashed line the motor wins, and below it friction wins. So look for the place where the graph goes from above to below.', g({ curves: [{ pts }, line], dots: [[d, e]], guides: [[d, e]] }, `A dot marks the place where the falling graph crosses ${f3(e)} newtons.`)),
      ],
      check: `Test one moment before and one after. At $t = 3$ s: $${P} > ${f3(e)}$, so the motor wins. At $t = 10$ s: $0 < ${f3(e)}$, so friction wins. The change has to be in between.`,
      see: { kind: 'motor-friction', params: { n: Math.min(6, n), f: Math.max(1, Math.round(f)) }, say: 'Drag the time. Watch the two twists, and see when the energy stops growing.' },
      mistakes: [{ id: 'm-lever-ignored', text: '**Compare torques, not forces.** The arms are different.' }, { id: 'm-k-peak-force', text: '**The biggest force is not the biggest energy.** The energy grows as long as the net torque helps.' }],
      more: `If the motor pulled at the rim too, it would only need $${one(f)}$ N to match friction. The thin shaft makes the job $${n}$ times as hard for it.`,
    };
  },
};

const DROPS = [['bucket', 'drum', 'bucket'], ['crate', 'winch wheel', 'crate'], ['bag of sand', 'wheel', 'bag']];
const drop = {
  id: 'mech-l17-drop', ref: null, lesson: 17, unit: 6, topic: '6.1', concept: 'A falling load that spins a wheel', difficulty: 3, format: 'number with units',
  gold: { m: 2, M: 6, h: 1.5, o: 0 },
  params: (r) => ({ m: pick(r, [1, 2, 3, 4, 5]), M: pick(r, [2, 4, 6, 8, 10, 12]), h: pick(r, [0.5, 0.8, 1, 1.2, 1.5, 1.8, 2, 2.5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([drop.solve(p), ...Object.values(drop.traps(p)).flat()]),
  solve: (p) => Math.sqrt((20 * p.m * p.h) / (p.m + p.M / 2)),
  traps: (p) => ({ 'm-pulley-light': [Math.sqrt(20 * p.h)], 'm-disk-half': [Math.sqrt((20 * p.m * p.h) / (p.m + p.M))], 'm-ke-only-spin': [Math.sqrt((20 * p.m * p.h) / (p.M / 2))] }),
  make(p) {
    const { m, M } = p, [full, wh, it] = DROPS[p.o], h = f3(p.h), v = drop.solve(p), T = drop.traps(p), U = 10 * m * p.h, part = m / (m + M / 2), [a, b, c] = [T['m-pulley-light'][0], T['m-disk-half'][0], T['m-ke-only-spin'][0]];
    const g = (show, alt, names = { m: 'm', M: 'M' }) => F('spool', { mode: 'one', show, names }, alt);
    return {
      idea: `The ${it} pays with height. The payment is split between its own motion and the spin of the ${wh}.`,
      simple: `The ${it} falls and loses height. That lost height is like money. Part of it buys speed for the ${it}, and the rest buys spin for the ${wh}.`,
      concepts: ['m-krot', 'm-inertia', 'm-pe', 'm-conserve', 'm-link'],
      figure: g([], `A ${full} hangs from a string that is wound around a ${wh}.`, { m: `${one(m)} kg`, M: `${one(M)} kg` }),
      stem: `A $${one(m)}$ kg ${full} hangs from a light string that is wrapped around a ${wh}, as shown. The ${wh} is a solid disk of mass $${one(M)}$ kg that turns freely on a fixed axle, with $I = \\frac{1}{2}MR^2$. The ${it} is let go from rest, and the string does not slip. How fast does the ${it} move after it has dropped by $${h}$ m? ${G10}`,
      hint: 'Both of them have kinetic energy at the end. Where did all of that energy come from?',
      ...mixed([
        C(MPS(v), v, null, `The lost height pays for the ${it} and for the spin of the ${wh}.`, `Right. $mgh = \\frac{1}{2}mv^2 + \\frac{1}{4}Mv^2$ gives $v = \\sqrt{\\frac{${f3(2 * U)}}{${m} + ${f3(M / 2)}}} = ${f3(v)}$ m/s.`, `The radius is not needed. The rim of the ${wh} moves as fast as the string, whatever its size.`),
        C(MPS(a), a, 'm-pulley-light', `This is free fall. It leaves out the energy of the ${wh}.`, `$\\sqrt{2gh} = ${f3(a)}$ m/s is right only if the ${wh} has no mass. Here it spins at the end, so it took part of the energy.`, `The given mass of the ${wh} is a hint. If it did not matter, the question would call it light.`),
        C(MPS(b), b, 'm-disk-half', `This counts the full mass of the ${wh}, not half of it.`, `A solid disk has $I = \\frac{1}{2}MR^2$. So its energy is $\\frac{1}{2}\\cdot\\frac{1}{2}Mv^2$, and it acts like only $${f3(M / 2)}$ kg. This answer uses $${one(M)}$ kg.`, 'The mass near the middle moves slowly and needs little energy. Only a thin hoop would count in full.'),
        C(MPS(c), c, 'm-ke-only-spin', `This gives all of the energy to the ${wh} and none to the ${it}.`, `The ${it} moves too, so it has $\\frac{1}{2}mv^2$ of its own. Leaving that out makes the speed too big.`, 'Before you write the energy equation, list everything that moves at the end. Each one needs its own kinetic energy.'),
      ]),
      steps: [
        W('Pick the system and the two moments.', `Take the ${it}, the ${wh} and the Earth together. Start: at rest. End: the ${it} is $${h}$ m lower.`, 'Then the string is inside the system. Its two pulls do equal and opposite work, so the tension drops out.', g(['a', 'al'], `The ${it} goes down while the ${wh} turns.`)),
        W('Write the energy equation.', '$mgh = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$', 'The lost height turns into two kinds of motion. Nothing rubs or slips, so no energy is lost.', barsOf([['before', ['height', 0.9, 'qf-neg']], ['after', [it, 0.9 * part, 'qf-net'], ['spin', 0.9 * (1 - part), 'qf-acc2']]], `The energy of height is split into the motion of the ${it} and the spin of the ${wh}.`)),
        W('Trade the spin for the speed.', '$\\omega = \\frac{v}{R}$, so $\\frac{1}{2}I\\omega^2 = \\frac{1}{2}\\cdot\\frac{1}{2}MR^2\\cdot\\frac{v^2}{R^2} = \\frac{1}{4}Mv^2$.', `The string does not slip. So the rim moves exactly as fast as the ${it}, and $R$ cancels.`, g(['a', 'al'], `The rim of the ${wh} and the ${it} move equally fast.`, { m: 'm', M: 'M', R: 'R' })),
        W('Put in the numbers.', `$(${m})(10)(${h}) = \\frac{1}{2}(${m} + ${f3(M / 2)})v^2$, so $v^2 = ${f3(v * v)}$ and $v = ${f3(v)}$ m/s.`, 'Both parts have $v^2$, so they can be added. Take the root at the end.', barsOf([['what moves', [it, 0.9 * part, 'qf-net'], ['½M', 0.9 * (1 - part), 'qf-acc2']]], `The ${it} counts in full, and the ${wh} counts like half of its mass.`)),
      ],
      check: `Use the two-step as a second way. $a = \\frac{mg}{m + \\frac{1}{2}M} = ${f3((10 * m) / (m + M / 2))}\\ \\text{m/s}^2$, and then $v = \\sqrt{2ah} = ${f3(v)}$ m/s. It is the same.`,
      mistakes: [{ id: 'm-pulley-light', text: `**The ${wh} takes a share of the energy.** Its mass is given for a reason.` }, { id: 'm-ke-only-spin', text: '**List everything that moves.** Each one has its own kinetic energy.' }],
      more: 'Energy is the faster way when a question gives a height and asks for a speed. Use the two-step when it asks for a tension or an acceleration.',
    };
  },
};

const RODS = [['rod', 'a pivot'], ['trapdoor', 'a hinge'], ['drawbridge', 'a hinge']];
// Where it starts: k = [n, d] in ω² = (n/d)(g/L), and h = how far the center of mass drops, in L.
const FROM = [{ k: [3, 1], deg: 0, h: [1, 2], say: 'It is held level and let go from rest.', from: 'level' }, { k: [9, 2], deg: -30, h: [3, 4], say: 'It is held at $30°$ above level and let go from rest.', from: '$30°$ above level' }, { k: [6, 1], deg: -90, h: [1, 1], say: 'It stands straight up and tips over from rest.', from: 'straight up' }];
const swing = {
  id: 'mech-l17-swing', ref: null, lesson: 17, unit: 6, topic: '6.1', concept: 'A rod that swings down', difficulty: 4, format: 'expression',
  gold: { k: 0, e: 0, o: 0 },
  params: (r) => ({ k: pick(r, [0, 1, 2]), e: pick(r, [0, 1]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => { const [n, d] = FROM[p.k].k; return Math.sqrt(n / d) / (p.e ? 2 : 1); },
  traps: (p) => { const [n, d] = FROM[p.k].k, q = p.e ? 2 : 1; return { 'm-rod-point': [Math.sqrt(n / d) / (p.e ? 1 : 2)], 'm-rod-as-ball': [Math.sqrt((2 * n) / (3 * d)) / q], 'm-rod-cm-drop': [Math.sqrt((2 * n) / d) / q] }; },
  make(p) {
    const B = FROM[p.k], [it, hinge] = RODS[p.o], [n, d] = B.k, mid = p.e === 1, [hn, hd] = B.h, T = swing.traps(p), where = mid ? 'middle' : 'free end', r = mid ? '\\frac{L}{2}' : 'L';
    const root = (a, b, half) => `${half ? '\\frac{1}{2}' : ''}\\sqrt{${by(a, b, '')}gL}`, hL = by(hn, hd, 'L'), tip = by(2 * hn, hd, 'L'), place = B.deg === 0 ? {} : { bare: true, px: 150, py: 100, len: 84 };
    const g = (deg, more, alt) => F('swingrod', { deg, shape: 'bar', pivot: 'P', ...place, ...more }, alt);
    return {
      idea: 'Its center of mass comes down, and that lost height turns into spin. The free end moves twice as fast as the middle.',
      simple: 'Let a ruler swing from your fingers. It drops, and the dropping turns into swinging. The tip has the longest way to go, so it moves the fastest.',
      concepts: ['m-krot', 'm-inertia', 'm-cm', 'm-pe', 'm-link'],
      figure: g(B.deg, { ghost: [90], L: 'L' }, `The ${it} starts ${['level', '30 degrees above level', 'straight up'][p.k]}. Its lowest position is drawn faded.`),
      stem: `A ${it} is a thin uniform board of length $L$ and mass $M$. It turns freely around ${hinge} $P$ at one end. Its rotational inertia about $P$ is $\\frac{1}{3}ML^2$. ${B.say} How fast does its ${where} move at the moment when the ${it} points straight down?`,
      hint: 'How far does the center of mass come down? That height pays for the spin.',
      ...mixed([
        C(`$${root(n, d, mid)}$`, swing.solve(p), null, 'The center of mass drops, and all of that energy goes into the spin.', `Right. $Mg(${hL}) = \\frac{1}{2}\\cdot\\frac{1}{3}ML^2\\omega^2$ gives $\\omega = \\sqrt{${by(n, d, '')}\\frac{g}{L}}$. The ${where} is at $r = ${r}$ from $P$, so $v = r\\omega = ${root(n, d, mid)}$.`, 'The mass has cancelled. A heavy board and a light one of the same length swing down equally fast.'),
        C(`$${root(n, d, !mid)}$`, T['m-rod-point'][0], 'm-rod-point', `This is the speed of the ${mid ? 'free end' : 'middle'}, not of the ${where}.`, `The angular speed is the same for the whole ${it}. But $v = r\\omega$, and the ${where} is at $r = ${r}$ from $P$.`, 'Every point on it turns at the same rate, but the ones farther out have a longer way to go. Read again which point the question asks about.'),
        C(`$${root(2 * n, 3 * d, mid)}$`, T['m-rod-as-ball'][0], 'm-rod-as-ball', 'This treats the board as if all of its mass were at the end.', `With all the mass at the end, it would drop by $${tip}$ and have $I = ML^2$. But the mass is spread out. So it drops by only $${hL}$ on average, and $I$ is $\\frac{1}{3}ML^2$.`, 'This would be right for a small ball on a light rod. For a board, use the center of mass and the rotational inertia that is given.'),
        C(`$${root(2 * n, d, mid)}$`, T['m-rod-cm-drop'][0], 'm-rod-cm-drop', 'This uses how far the free end drops, not the center of mass.', `The free end drops by $${tip}$. But the weight acts at the center of mass, and that drops by only half as much: $${hL}$.`, 'For potential energy, only the height of the center of mass matters. For a uniform board, that is its middle.'),
      ]),
      steps: [
        W('Find how far the center of mass drops.', `It is in the middle, at $\\frac{L}{2}$ from $P$. From ${B.from} to straight down, it drops by $${hL}$.`, 'The potential energy depends on the height of the center of mass. Where the ends are does not matter.', g(B.deg, { ghost: [90], w: { at: 0.5, label: 'Mg', len: 34 } }, 'The weight Mg acts at the middle of the board.')),
        W('Write the energy equation.', `$Mg(${hL}) = \\frac{1}{2}I\\omega^2$`, 'The pivot does not move, so it does no work. All of the lost height turns into the energy of the spin.', barsOf([['start', ['height', 0.9, 'qf-neg']], ['straight down', ['spin', 0.9, 'qf-acc2']]], 'The energy of height turns into the energy of the spin.')),
        W('Solve for the angular speed.', `$Mg(${hL}) = \\frac{1}{2}\\cdot\\frac{1}{3}ML^2\\omega^2$, so $\\omega^2 = ${by(n, d, '')}\\frac{g}{L}$.`, 'The rotational inertia has to be the one about the pivot $P$, because it turns around $P$. The mass cancels.', F('swingrod', { deg: 90, shape: 'bar', pivot: 'P', px: 190, py: 40, len: 118, turn: 'ω', tr: 132 }, 'The board points straight down and turns around P.')),
        W('Go from the spin to the speed.', `$v = r\\omega$ with $r = ${r}$, so $v = ${root(n, d, mid)}$.`, 'All points share one $\\omega$, but each has its own distance from $P$. The free end is farthest away, so it is the fastest.', F('swingrod', { deg: 90, shape: 'bar', pivot: 'P', px: 190, py: 40, len: 118, v: [[0.5, 46], [1, 92]] }, 'The arrow at the free end is twice as long as the arrow at the middle.')),
      ],
      check: `Compare with a ball that falls freely from the same height as the free end. It would move at $\\sqrt{${by(4 * hn, hd, '')}gL}$ at the bottom. The free end of the board is even faster, because the rest of the board helps to pull it along.`,
      mistakes: [{ id: 'm-rod-cm-drop', text: '**Use the drop of the center of mass.** Not the drop of the tip.' }, { id: 'm-rod-point', text: '**One spin, many speeds.** Check which point is asked for.' }],
      more: 'You cannot use a steady angular acceleration here. The twist of the weight changes on the way down, so energy is the right tool.',
    };
  },
};

export const MECH_L17 = [spin, graph, stop, motor, drop, swing].map(withIdeas);
