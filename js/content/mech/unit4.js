// AP Physics C: Mechanics, Unit 4 question templates for lesson 11 (momentum and impulse). Lesson 12 is in unit4-more.js. Same shape
// as js/content/em/templates.js, with the full explanation. `ref` names the private question an exam-style twin shares a skill with;
// everything else about it (situation, numbers, wording, drawing) is StudyFox's own. DOM-free.
import { pick, ordered } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { curve } from './figures.js';
import { C, aN, one, withIdeas } from './unit2.js';
import { W, barsOf, MS } from './unit3.js';

export const NS = (x) => `$${f3(x)}\\ \\text{N·s}$`, KGMS = (x) => `$${f3(x)}$ kg·m/s`;
/** A bar for momentum, next to K (kinetic energy) from unit3.js. */
export const P = (v, t = 'p') => [t, v, 'qf-acc'];
export const two = (x) => x.toFixed(2);

// ===== Lesson 11: momentum and impulse =========================================================================
const LOADS = [['wagon', 'garden path'], ['shopping cart', 'store floor'], ['mail cart', 'hallway']];
const energyP = {
  id: 'mech-l11-energy', ref: null, lesson: 11, unit: 4, topic: '4.1', concept: 'Momentum and kinetic energy', difficulty: 2, format: 'expression',
  gold: { k: 4, o: 0 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => 1 / p.k,
  traps: (p) => ({ 'm-p-energy-same': [1], 'm-p-energy-heavy': [p.k], 'm-p-energy-square': [1 / p.k ** 2] }),
  make(p) {
    const { k } = p, [it, on] = LOADS[p.o];
    const fig = (full, empty) => F('carts', { rows: [{ title: full, carts: [{ x: 90, w: 84, m: `${k}m`, v: 30, vl: 'v' }] }, { title: empty, carts: [{ x: 90, w: 46, m: 'm', v: 110, vl: 'u' }] }], tall: 210 }, `A heavy ${it} that moves slowly, and below it a light ${it} that moves fast.`);
    return {
      idea: 'With the same momentum, the lighter thing is faster, and it has more kinetic energy.',
      simple: 'Picture a slow truck and a fast bike that are equally hard to stop in one second. The bike has to be very fast for that. Speed counts twice in energy, so the bike carries more of it.',
      concepts: ['m-momentum', 'm-ke'],
      figure: fig('full', 'empty'),
      stem: `A full ${it} of mass $${k}m$ rolls slowly along a ${on} with speed $v$. An empty ${it} of mass $m$ rolls at a higher speed $u$, so that both have the <b>same momentum</b>. The empty one has kinetic energy $K$. What is the kinetic energy of the full one?`,
      hint: 'First find how the two speeds compare. Then use the energy formula for each one.',
      ...ordered([
        C(`$\\frac{K}{${k}}$`, 1 / k, null, 'Same momentum, more mass: it is slower, and it has less energy.', `Right. The full one has $${k}$ times the mass and $\\frac{1}{${k}}$ of the speed. So $\\frac{1}{2}mv^2$ changes by $${k} \\times \\frac{1}{${k * k}} = \\frac{1}{${k}}$.`, 'There is a short way. $K = \\frac{p^2}{2m}$. If $p$ is the same, the energy goes down when the mass goes up.'),
        C('$K$', 1, 'm-p-energy-same', 'Equal momentum does not mean equal energy.', `Momentum is $mv$ and energy is $\\frac{1}{2}mv^2$. The speed counts twice in the energy, so the fast one gets more.`, `Try numbers: $m = 1$ kg at $${k}$ m/s and $${k}$ kg at $1$ m/s. Both have $p = ${k}$. The energies are $${f3(k * k / 2)}$ J and $${f3(k / 2)}$ J.`),
        C(`$${k}K$`, k, 'm-p-energy-heavy', 'This looks only at the mass. The heavy one is much slower.', `The full one does have $${k}$ times the mass. But its speed is only $\\frac{1}{${k}}$ as large, and the speed is squared. The speed wins.`, 'This would be the answer if both had the same speed. Here they have the same momentum.'),
        C(`$\\frac{K}{${k * k}}$`, 1 / k ** 2, 'm-p-energy-square', 'This squares the speed, but it forgets the bigger mass.', `The speed is $\\frac{1}{${k}}$ as large, so its square is $\\frac{1}{${k * k}}$ as large. The mass is $${k}$ times as large, though. Together that gives $\\frac{1}{${k}}$.`, 'Two things changed, the mass and the speed. Write both into the formula before you compare.'),
      ]),
      steps: [
        W('Write down what is the same.', `Both have the same momentum, so $(${k}m)v = mu$.`, 'The question gives one fact that links the two. Turn it into an equation first.', fig('full', 'empty')),
        W('Compare the speeds.', `Divide by $${k}m$: $v = \\frac{u}{${k}}$. The full one is $${k}$ times slower.`, 'More mass with the same momentum has to mean less speed, because momentum is mass times speed.', barsOf([['mass', P(0.9, 'full'), P(0.9 / k, 'empty')], ['speed', ['full', 0.9 / k, 'qf-net'], ['empty', 0.9, 'qf-net']]], 'The full one has more mass, and the empty one has more speed.')),
        W('Put both into the energy formula.', `$K_{full} = \\frac{1}{2}(${k}m)\\left(\\frac{u}{${k}}\\right)^2 = \\frac{1}{2}(${k}m)\\frac{u^2}{${k * k}}$`, 'The speed is squared, so the factor in front of it is squared as well. The mass is not squared.'),
        W('Compare with K.', `$\\frac{${k}}{${k * k}} = \\frac{1}{${k}}$, and $K = \\frac{1}{2}mu^2$. So $K_{full} = \\frac{K}{${k}}$.`, 'One factor cancels. What is left over is a single factor, so the energy is smaller by the same number as the speed.', barsOf([['momentum', P(0.7, 'full'), P(0.7, 'empty')], ['energy', ['full', 0.9 / k, 'qf-net'], ['empty', 0.9, 'qf-net']]], 'Equal bars for momentum, but a much smaller energy bar for the full one.')),
      ],
      check: `Use the short formula $K = \\frac{p^2}{2m}$. The same $p$ with $${k}$ times the mass gives $\\frac{1}{${k}}$ of the energy.`,
      mistakes: [{ id: 'm-p-energy-same', text: '**Same momentum is not same energy.** The speed counts twice in the energy.' }, { id: 'm-p-energy-heavy', text: '**Heavier is not always more.** Check the speed too.' }],
      more: 'This is why a bullet does more damage than the kick of the gun. Both get the same momentum, but the light bullet gets almost all of the energy.',
    };
  },
};

const GLIDE = [['glider', 'air track'], ['magnet cart', 'level track'], ['toy train car', 'straight rail']];
const centerV = {
  id: 'mech-l11-center', ref: null, lesson: 11, unit: 4, topic: '4.1', concept: 'Velocity of the center of mass', difficulty: 2, format: 'number with units',
  gold: { a: 3, u: 4, b: 1, w: 2, o: 0 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 5, 6]), u: pick(r, [2, 3, 4, 5, 6]), b: pick(r, [1, 2, 3, 4]), w: pick(r, [1, 2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.a !== p.b && p.u !== p.w && centerV.solve(p) > 0.2 && p.u - p.w > 0 && distinct([centerV.solve(p), ...Object.values(centerV.traps(p)).flat()]),
  solve: (p) => (p.a * p.u - p.b * p.w) / (p.a + p.b),
  traps: (p) => ({ 'm-p-sign': [(p.a * p.u + p.b * p.w) / (p.a + p.b)], 'm-vcm-average': [(p.u - p.w) / 2], 'm-gave-momentum': [p.a * p.u - p.b * p.w] }),
  make(p) {
    const { a, u, b, w } = p, [it, on] = GLIDE[p.o], v = centerV.solve(p), T = centerV.traps(p), tot = a * u - b * w, M = a + b, E = (x) => `$${f3(x)}$ m/s to the right`;
    const fig = (extra = {}) => F('carts', { rows: [{ carts: [{ x: 84, w: 40 + 6 * a, m: `${one(a)} kg`, v: 14 + 10 * u, vl: `${one(u)} m/s` }, { x: 242, w: 40 + 6 * b, m: `${one(b)} kg`, v: -(14 + 8 * w), vl: `${one(w)} m/s` }] }], ...extra }, `Two ${it}s on a track that move toward each other.`);
    const big = Math.max(a * u, b * w);
    return {
      idea: 'The center of mass moves with the total momentum divided by the total mass.',
      simple: 'Two teams pull a wagon in opposite directions. The stronger team wins, but the wagon goes slower than that team could run. Add the two pushes with their directions, then share the result over everyone.',
      concepts: ['m-momentum', 'm-cm'],
      figure: fig(),
      stem: `Two ${it}s move toward each other on a smooth ${on}. The one on the left has a mass of $${one(a)}$ kg and moves right at $${one(u)}$ m/s. The one on the right has a mass of $${one(b)}$ kg and moves left at $${one(w)}$ m/s. What is the velocity of their center of mass?`,
      hint: 'Pick right as plus. Find the momentum of each one with its sign.',
      ...ordered([
        C(E(v), v, null, 'Total momentum with signs, divided by the total mass.', `Right. The total momentum is $${a * u} - ${b * w} = ${f3(tot)}$ kg·m/s. Divide by $${M}$ kg to get $${f3(v)}$ m/s.`, 'This stays the same during and after the collision, whatever kind it is. No outside force pushes the pair sideways.'),
        C(E(T['m-p-sign'][0]), T['m-p-sign'][0], 'm-p-sign', 'This adds both, as if they moved the same way.', `This uses $${a * u} + ${b * w}$. The right one moves left, so its momentum is $-${b * w}$ kg·m/s.`, 'Momentum is an arrow. On a line, the two directions are plus and minus. Write the signs down before you add.'),
        C(E(T['m-vcm-average'][0]), T['m-vcm-average'][0], 'm-vcm-average', 'This is the plain average, as if the masses were equal.', `This uses $\\frac{${u} - ${w}}{2}$. The two do not have the same mass, so the heavier one counts more.`, `Think of one velocity for each kilogram: ${a} kilograms go right at $${u}$ m/s, and only ${b} ${b === 1 ? 'goes' : 'go'} left at $${w}$ m/s.`),
        C(E(T['m-gave-momentum'][0]), T['m-gave-momentum'][0], 'm-gave-momentum', 'This is the total momentum, not a velocity.', `$${f3(tot)}$ is in kg·m/s. You still have to divide by the total mass of $${M}$ kg.`, 'A quick check on the size helps. The center of mass can never be faster than the fastest part.'),
      ]),
      steps: [
        W('Pick a plus direction.', `Call right plus. Then the velocities are $+${u}$ m/s and $-${w}$ m/s.`, 'They move in opposite directions. The sign carries the direction, so you cannot forget it later.', fig()),
        W('Find each momentum.', `Left one: $(${a})(+${u}) = +${a * u}$ kg·m/s. Right one: $(${b})(-${w}) = -${b * w}$ kg·m/s.`, 'Momentum is mass times velocity, and it keeps the sign of the velocity.', barsOf([['momentum', P((0.85 * a * u) / big, 'left'), ['right', (-0.2 * b * w) / big - 0.02, 'qf-neg']]], 'A tall bar up for the left one and a small bar down for the right one.')),
        W('Add them.', `$p = ${a * u} - ${b * w} = ${f3(tot)}$ kg·m/s.`, 'The total is positive, so the pair as a whole moves to the right.', barsOf([['both together', P((0.85 * tot) / big, 'total')]], 'One bar for the total momentum.')),
        W('Divide by the total mass.', `$v_{cm} = \\frac{p}{M} = \\frac{${f3(tot)}}{${a} + ${b}} = ${f3(v)}$ m/s, to the right.`, 'The total momentum is the same as if all the mass moved together with the center of mass: $p = Mv_{cm}$.', F('carts', { rows: [{ carts: [{ x: 110, w: 130, m: `${M} kg`, v: 30 + 14 * v, vl: `${f3(v)} m/s` }] }] }, 'One big cart with the total mass that moves slowly to the right.')),
      ],
      check: `The answer must lie between $-${w}$ and $+${u}$ m/s. It must also be closer to the velocity of the heavier one.`,
      mistakes: [{ id: 'm-p-sign', text: '**Give the one that moves left a minus sign.**' }, { id: 'm-vcm-average', text: '**The heavier one counts more.** Do not just average the speeds.' }],
      more: 'If the two stick together when they meet, this is the speed they move on with. The center of mass does not notice the collision at all.',
    };
  },
};

const HITS = [['hockey puck', 'A stick'], ['soccer ball', 'A foot'], ['volleyball', 'A hand']];
const triangle = {
  id: 'mech-l11-triangle', ref: 'm49', lesson: 11, unit: 4, topic: '4.2', concept: 'Impulse from a force graph', difficulty: 1, format: 'number with units',
  gold: { f: 60, a: 0.04, T: 0.1, o: 0 },
  params: (r) => ({ f: pick(r, [40, 50, 60, 80, 90]), a: pick(r, [0.02, 0.04]), T: pick(r, [0.06, 0.08, 0.1]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (p.f * p.T) / 2,
  traps: (p) => ({ 'm-impulse-box': [p.f * p.T], 'm-impulse-part': [(p.f * p.a) / 2], 'm-impulse-divide': [p.f / p.T] }),
  make(p) {
    const { f, a, T } = p, [it, what] = HITS[p.o], t = triangle.solve(p), X = triangle.traps(p), pts = [[0, 0], [a, f], [T, 0]];
    const fig = (x = {}, alt = `A force graph that rises in a straight line to ${f} N and drops in a straight line back to zero.`) => F('plot', { x: [0, 0.1, 0.02], y: [0, 100, 20], minor: 2, xl: 't (s)', yl: 'F (N)', curves: [{ pts }], ...x }, alt);
    return {
      idea: 'The area under a force and time graph is the change in momentum.',
      simple: 'Think of water running from a tap into a bucket. How full it gets depends on how hard the tap runs and for how long. A push fills up an object with momentum in the same way.',
      concepts: ['m-impulse', 'm-momentum'],
      figure: fig(),
      stem: `${what} strikes a ${it} that rests on smooth ground. A sensor records the push: it climbs steadily to $${f}$ N at $t = ${two(a)}$ s and then falls steadily to zero at $t = ${two(T)}$ s. How much momentum does the ${it} gain?`,
      hint: 'What does the area under this graph stand for? What shape is it?',
      ...ordered([
        C(KGMS(t), t, null, 'The area of the triangle: half of base times height.', `Right. $\\frac{1}{2}(${two(T)}\\text{ s})(${f}\\text{ N}) = ${f3(t)}$ N·s, and 1 N·s is the same as 1 kg·m/s.`, 'It does not matter where the peak is. A triangle with the same base and height has the same area, even if it leans to one side.'),
        C(KGMS(X['m-impulse-box'][0]), X['m-impulse-box'][0], 'm-impulse-box', 'This is the area of a whole box. The graph fills only half of it.', `This uses $${f} \\times ${two(T)}$. That would be right if the push were $${f}$ N the whole time. It reaches that for only an instant.`, 'The average push of a triangle graph is half of the peak. So the impulse is half of the box, too.'),
        C(KGMS(X['m-impulse-part'][0]), X['m-impulse-part'][0], 'm-impulse-part', 'This counts only the part before the peak.', `This uses $\\frac{1}{2}(${two(a)})(${f})$. The push still acts from $${two(a)}$ s to $${two(T)}$ s. It is getting weaker, but it keeps adding momentum.`, 'A smaller push still speeds things up. The gain stops only when the force is zero.'),
        C(KGMS(X['m-impulse-divide'][0]), X['m-impulse-divide'][0], 'm-impulse-divide', 'This divides force by time. Impulse is force times time.', `This uses $\\frac{${f}}{${two(T)}}$, which has units of N/s. Momentum needs N·s, so you have to multiply.`, 'Dividing gives how fast the force changes, like a slope. The question asks for the area.'),
      ]),
      steps: [
        W('Say what the area means.', '$\\Delta p = \\int F\\,dt$. That is the area under the graph of force against time.', 'Force is how fast momentum changes. Adding up all the small changes, moment by moment, gives the whole change.', fig({ shade: [pts] }, 'The same graph with the area under it shaded.')),
        W('Name the shape.', `It is a triangle. The base is $${two(T)}$ s and the height is $${f}$ N.`, 'The push starts at zero, climbs to one peak, and comes back to zero in straight lines.', fig({ shade: [pts], marks: [[a, f, 'peak', 'start']], guides: [[a, f]] }, 'The shaded triangle with its peak marked.')),
        W('Find the area.', `$\\frac{1}{2} \\times ${two(T)} \\times ${f} = ${f3(t)}$ N·s.`, 'A triangle is half of the box around it. So multiply base and height, then take half.', fig({ shade: [pts], curves: [{ pts }, { pts: [[0, f], [T, f], [T, 0]], dash: true, cls: 'qf-neg' }] }, 'The triangle inside a dashed box that is twice as big.')),
        W('Turn it into momentum.', `The ${it} started with zero momentum. It ends with $${f3(t)}$ kg·m/s.`, 'One newton is one kg·m/s². Multiply by seconds and you get kg·m/s, the unit of momentum.', barsOf([['before', P(0)], ['after', P(0.8)]], 'No momentum before the hit, and some momentum after it.')),
      ],
      check: `The answer must be less than the full box, $${f} \\times ${two(T)} = ${f3(f * T)}$. Half of the box is exactly $${f3(t)}$.`,
      see: { kind: 'impulse-area', params: {}, say: 'Change how hard and how long the push is. Watch the area and the momentum grow together.' },
      mistakes: [{ id: 'm-impulse-box', text: '**A triangle is half of the box.** Do not use the peak force for the whole time.' }, { id: 'm-impulse-part', text: '**Count the whole push,** also while it gets weaker.' }],
      more: `To get the speed, divide by the mass. A short push like this one gives a light thing a high speed and a heavy thing a low one.`,
    };
  },
};

const BOUNCES = [['rubber ball', 'a brick wall', 'wall', 'left'], ['tennis ball', 'a garage door', 'door', 'right'], ['handball', 'a gym wall', 'wall', 'left'], ['bouncy ball', 'the ceiling', 'ceiling', 'up']];
const floor = {
  id: 'mech-l11-bounce', ref: 'm50', lesson: 11, unit: 4, topic: '4.2', concept: 'Impulse in a bounce', difficulty: 2, format: 'number with units',
  gold: { m: 0.2, u: 9, w: 6, o: 0 },
  params: (r) => ({ m: pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]), u: pick(r, [7, 8, 9, 10, 12]), w: pick(r, [4, 5, 6, 7]), o: pick(r, [0, 1, 2, 3]) }),
  valid: (p) => p.u > p.w && p.u !== 2 * p.w && distinct([floor.solve(p), ...Object.values(floor.traps(p)).flat()]),
  solve: (p) => p.m * (p.u + p.w),
  traps: (p) => ({ 'm-bounce-subtract': [p.m * (p.u - p.w)], 'm-bounce-one': [p.m * p.u], 'm-bounce-no-mass': [p.u + p.w] }),
  make(p) {
    const { m, u, w } = p, [it, at, sf, side] = BOUNCES[p.o], t = floor.solve(p), X = floor.traps(p), inDeg = { left: 180, right: 0, up: 90 }[side], away = { left: 'right', right: 'left', up: 'down' }[side], toward = { left: 'left', right: 'right', up: 'up' }[side];
    const fig = (x = {}) => F('bounce', { side, straight: true, before: { deg: inDeg, len: 40 + 5 * u, label: `${one(u)} m/s` }, after: { deg: inDeg + 180, len: 40 + 5 * w, label: `${one(w)} m/s` }, ...x }, `A ball that moves toward ${at} and then straight back, slower.`);
    const line = (k, names = ['before', 'after', 'change']) => F('pline', { from: -(0.9 * u) / u * 3, to: (0.9 * w) / u * 3, max: 4, step: k, names, ends: [toward, away] }, k === 1 ? 'A number line with an arrow from zero to the left for the velocity before.' : k === 2 ? 'The same line with a second arrow from zero to the right for the velocity after.' : 'The same line with a long arrow from the tip of the first one to the tip of the second one.');
    return {
      idea: 'In a bounce the ball turns around, so the two speeds add.',
      simple: 'Imagine a friend who runs at you. First you have to stop them. Next you have to push them back the other way. That is two jobs, so you add them.',
      concepts: ['m-impulse', 'm-momentum', 'm-vector'],
      figure: fig(),
      stem: `${cap1(aAn(it))} ${it} of mass $${two(m)}$ kg flies straight at ${at} with a speed of $${one(u)}$ m/s. It comes straight back with a speed of $${one(w)}$ m/s. How big is the impulse that the ${sf} gives to it${side === 'up' ? ' (ignore gravity during the short contact)' : ''}?`,
      hint: `Call "away from the ${sf}" plus. What is the sign of the velocity before? And after?`,
      ...ordered([
        C(NS(t), t, null, 'Stop it, then throw it back: the two speeds add.', `Right. The velocity goes from $-${u}$ to $+${w}$ m/s. That is a change of $${u + w}$ m/s. Times $${f3(m)}$ kg gives $${f3(t)}$ N·s.`, `The ${sf} does two jobs. It takes away $${f3(m * u)}$ N·s to stop the ball, and it gives $${f3(m * w)}$ N·s to send it back.`),
        C(NS(X['m-bounce-subtract'][0]), X['m-bounce-subtract'][0], 'm-bounce-subtract', 'This subtracts the speeds and forgets that the ball turned around.', `This uses $${u} - ${w} = ${u - w}$. That would fit a ball that breaks through the ${sf} and flies on slower. This one turned around, so one velocity is negative.`, `Write it with signs: $(+${w}) - (-${u})$. Two minus signs next to each other make a plus, so you get $${u + w}$.`),
        C(NS(X['m-bounce-one'][0]), X['m-bounce-one'][0], 'm-bounce-one', 'This only stops the ball. It still has to go back.', `$${f3(m)} \\times ${u} = ${f3(m * u)}$ N·s is enough to bring the ball to rest. To send it back at $${w}$ m/s, the ${sf} has to push some more.`, `A lump of clay that sticks to the ${sf} gets exactly this impulse. A ball that bounces always gets more.`),
        C(NS(X['m-bounce-no-mass'][0]), X['m-bounce-no-mass'][0], 'm-bounce-no-mass', 'This is the change in velocity. The mass is missing.', `$${u} + ${w} = ${u + w}$ is in m/s. Impulse is the change in momentum, so multiply by the mass, $${f3(m)}$ kg.`, 'Check the units at the end. N·s is the same as kg·m/s, so there has to be a mass in it.'),
      ]),
      steps: [
        W('Pick a plus direction.', `Call "away from the ${sf}" plus. The ball comes in the minus direction and leaves in the plus direction.`, 'The ball moves along one line, but it turns around. Signs are the safest way to keep track of that.', fig()),
        W('Draw the velocity before.', `Before: $v_i = -${u}$ m/s. The arrow points toward the ${sf}.`, `The minus sign does not mean slow. It only says which way: toward the ${sf}.`, line(1)),
        W('Draw the velocity after.', `After: $v_f = +${w}$ m/s. The arrow points the other way.`, 'Start this arrow at zero too. The two arrows lie on opposite sides of zero.', line(2)),
        W('Measure from tip to tip.', `$\\Delta v = v_f - v_i = (+${w}) - (-${u}) = ${w} + ${u} = ${u + w}$ m/s.`, `The change goes from the first tip to the second tip. It has to cross all of the first arrow, and then all of the second one. That is why the speeds add.`, line(3)),
        W('Multiply by the mass.', `$J = m\\,\\Delta v = (${f3(m)})(${u + w}) = ${f3(t)}$ N·s, away from the ${sf}.`, 'The impulse equals the change in momentum, and the mass stayed the same the whole time.', barsOf([['two jobs', P((0.9 * u) / (u + w), 'stop'), P((0.9 * w) / (u + w), 'return'), P(0.9, 'total')]], 'One bar to stop the ball, one bar to send it back, and the total.')),
      ],
      check: `The answer must be bigger than $${f3(m * u)}$ N·s, which would only stop the ball. A bounce always takes more than a stop.`,
      see: { kind: 'wall-bounce', params: {}, say: 'Drag the speed after the bounce from zero up. Watch the change arrow get longer.' },
      mistakes: [{ id: 'm-bounce-subtract', text: '**The direction flips, so the speeds add.**' }, { id: 'm-bounce-one', text: '**Stopping is only half of the job.** The ball also has to go back.' }],
      more: 'A floor works the same way. A ball that falls, hits the floor and jumps up again gets an impulse of mass times the sum of the two speeds.',
    };
  },
};
function aAn(w) { return /^[aeiou]/i.test(w) ? 'an' : 'a'; }
function cap1(s) { return s[0].toUpperCase() + s.slice(1); }

// Two equal time windows under one curve. `up`: which window has more area; the other one is where the curve is steeper.
const SHAPES = [
  { f: (t) => 8 - 0.5 * t * t, more: 1, say: 'stays high at first and then drops faster and faster', wins: [[0, 1, 3, 4], [0, 1, 2, 3], [0.5, 1.5, 3, 4]] },
  { f: (t) => 8 * (1 - Math.exp(-t)) / (1 - Math.exp(-4)), more: 2, say: 'shoots up at first and then levels off', wins: [[0, 1, 3, 4], [0, 1, 2, 3], [0.5, 1.5, 3, 4]] },
];
const ROLL = [['toy boat', 'wind'], ['sled', 'tow rope'], ['robot', 'motor']];
const compare = {
  id: 'mech-l11-compare', ref: 'm74', lesson: 11, unit: 4, topic: '4.2', concept: 'Comparing areas under a force graph', difficulty: 2, format: 'compare', short: false,
  gold: { c: 0, w: 0, o: 0 },
  params: (r) => ({ c: pick(r, [0, 1]), w: pick(r, [0, 1, 2]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (SHAPES[p.c].more === 1 ? 'early' : 'late'),
  traps: (p) => ({ 'm-impulse-slope': [SHAPES[p.c].more === 1 ? 'late' : 'early'], 'm-impulse-same-time': ['same'], 'm-impulse-need-mass': ['mass'] }),
  make(p) {
    const sh = SHAPES[p.c], [a, b, c, d] = sh.wins[p.w], [it, by] = ROLL[p.o], early = sh.more === 1, dt = b - a, mid = (u, v) => sh.f((u + v) / 2), s = (x) => String(x);
    const area = (u, v) => { let q = 0; for (let i = 0; i < 400; i++) q += (sh.f(u + ((i + 0.5) * (v - u)) / 400) * (v - u)) / 400; return q; }, A = area(a, b), B = area(c, d);
    const fig = (x = {}, alt = `A force graph that ${sh.say}.`) => F('plot', { x: [0, 4, 1], y: [0, 10, 2], minor: 2, xl: 't (s)', yl: 'F (N)', curves: [{ pts: curve(sh.f, 0, 4, 32) }], ...x }, alt), sl = (u, v) => curve(sh.f, u, v, 10);
    const say = { early: `It is larger from $${s(a)}$ s to $${s(b)}$ s.`, late: `It is larger from $${s(c)}$ s to $${s(d)}$ s.` }, good = early ? 'early' : 'late', bad = early ? 'late' : 'early';
    return {
      idea: 'The bigger area under the force graph means the bigger change in momentum.',
      simple: 'Two friends each push a swing for one second. The one who pushes harder changes the motion more. It does not matter whose push is growing or fading faster.',
      concepts: ['m-impulse', 'm-momentum', 'm-slope'],
      figure: fig(),
      stem: `The ${by} pushes a ${it} along a straight line. Its net force ${sh.say}, as graphed here. Look at two stretches of time: $${s(a)}$ s to $${s(b)}$ s, and $${s(c)}$ s to $${s(d)}$ s. During which of them does the momentum of the ${it} change more?`,
      hint: 'Shade the area under the graph for each stretch. Which area is bigger?',
      choices: [
        C(say[good], good, null, 'The force is bigger there for the same length of time, so the area is bigger.', `Right. Both stretches last $${s(dt)}$ s. The force is about $${f3(early ? mid(a, b) : mid(c, d))}$ N in this one and about $${f3(early ? mid(c, d) : mid(a, b))}$ N in the other one.`, `The areas are about $${f3(early ? A : B)}$ N·s and $${f3(early ? B : A)}$ N·s. You do not need the exact numbers, because one strip is clearly taller.`),
        C(say[bad], bad, 'm-impulse-slope', 'The graph is steeper there, but the force is smaller.', `The steepness tells how fast the force changes. The momentum does not care about that. It changes by $F\\,\\Delta t$, and here $F$ is smaller.`, 'A steep graph is eye-catching. Ask yourself what the question wants: the height, the slope or the area? For a change in momentum it is the area.'),
        C('It is the same in both, because they last equally long.', 'same', 'm-impulse-same-time', 'The times are equal, but the forces are not.', `Both stretches last $${s(dt)}$ s. The change in momentum is force times time, so the stretch with the larger force still wins.`, 'This would be true for a steady force, where the graph is a flat line. Then equal times do give equal areas.'),
        C(`You cannot tell without the mass of the ${it}.`, 'mass', 'm-impulse-need-mass', 'The mass matters for the velocity, not for the momentum.', `The area under the graph gives $\\Delta p$ directly. A heavy ${it} and a light one would both gain the same momentum from this push.`, `You would need the mass to find how much the velocity changes: $\\Delta v = \\frac{\\Delta p}{m}$. That is a different question.`),
      ], answer: 0,
      steps: [
        W('Say what the area means.', '$\\Delta p = \\int F\\,dt$, the area under the graph of net force against time.', 'The net force is the rate at which momentum changes. So the area between two times is the change during that time.', fig()),
        W('Shade both stretches.', `One strip goes from $${s(a)}$ s to $${s(b)}$ s. The other one goes from $${s(c)}$ s to $${s(d)}$ s. Both are $${s(dt)}$ s wide.`, 'Equal widths make it easy. Now only the heights can make a difference.', fig({ shade: [sl(a, b), sl(c, d)] }, 'The force graph with two shaded strips of the same width.')),
        W('Compare the heights.', `The force in the middle of the strips is about $${f3(mid(a, b))}$ N and $${f3(mid(c, d))}$ N.`, 'For strips of the same width, the one that is taller on average has more area.', fig({ shade: [sl(a, b), sl(c, d)], guides: [[(a + b) / 2, mid(a, b)], [(c + d) / 2, mid(c, d)]] }, 'Dashed lines that mark the height in the middle of each strip.')),
        W('Answer the question.', say[good].replace('It is', 'The change in momentum is'), 'The mass never came up, because the force gives the change in momentum directly.', barsOf([['change in momentum', P((0.85 * A) / Math.max(A, B), 'first'), P((0.85 * B) / Math.max(A, B), 'second')]], 'Two bars for the two changes in momentum, one of them taller.')),
      ],
      check: 'Cover the graph except for the two strips. The bigger patch of color is the bigger change in momentum.',
      see: { kind: 'impulse-area', params: {}, say: 'Make the push taller, then make it longer. Both make the area grow.' },
      mistakes: [{ id: 'm-impulse-slope', text: '**Area, not slope.** A steep part is not a strong part.' }, { id: 'm-impulse-need-mass', text: '**No mass needed.** The area is the change in momentum.' }],
      more: 'If the force went below zero, that part of the area would count as negative. The momentum would go down during that time.',
    };
  },
};

// A ball that comes in at an angle and loses some speed along the surface. u, n: speeds along and into the surface; a, k: after.
const TURN = { down: (x, y) => [x, y], up: (x, y) => [x, -y], left: (x, y) => [y, x], right: (x, y) => [-y, x] }; // along, away -> x, y
const WORD = { down: ['floor', 'up', 'to the right', 'to the left'], up: ['ceiling', 'down', 'to the right', 'to the left'], left: ['wall', 'to the right', 'up', 'down'], right: ['wall', 'to the left', 'up', 'down'] };
const deg = ([x, y]) => (Math.atan2(y, x) * 180) / Math.PI;
const slant = {
  id: 'mech-l11-slant', ref: 'm75', lesson: 11, unit: 4, topic: '4.2', concept: 'Direction of the force in a bounce', difficulty: 3, format: 'pick the arrow',
  gold: { s: 'down', u: 6, n: 4, a: 3, k: 3 },
  params: (r) => ({ s: pick(r, ['down', 'up', 'left', 'right']), u: pick(r, [5, 6, 7]), n: pick(r, [4, 5]), a: pick(r, [2, 3]), k: pick(r, [3, 4]) }),
  solve: () => 'ok',
  traps: () => ({ 'm-bounce-straight': ['m-bounce-straight'], 'm-bounce-along': ['m-bounce-along'], 'm-bounce-into': ['m-bounce-into'] }),
  make(p) {
    const { s, u, n, a, k } = p, T = TURN[s], [sf, away, along, back] = WORD[s], into = { down: 'down', up: 'up', left: 'to the left', right: 'to the right' }[s];
    const vi = T(u, -n), vf = T(a, k), dv = T(a - u, k + n), vec = ([x, y], q = 10) => ({ deg: deg([x, y]), len: 12 + q * Math.hypot(x, y) });
    const fig = (x = {}) => F('bounce', { side: s, before: { ...vec(vi, 7), label: '' }, after: { ...vec(vf, 7), label: '' }, ...x }, `A ball that hits the ${sf} at an angle and leaves on the other side of the straight line, slower.`);
    const arr = (v) => ({ figure: F('fbd', { shape: 'dot', cy: 100, forces: [{ deg: deg(v), len: 66, label: '' }] }, '') });
    const ch = (text, v, id, short, why, more) => { const f = arr(v); f.figure.alt = text; return C(text, id || 'ok', id, short, why, more, f); };
    const j = (x, y) => `${x} and ${y}`, V = (arrows) => F('vectors', { arrows }, 'Velocity arrows of the ball, drawn to scale.');
    return {
      idea: 'The force points along the change in velocity: after minus before.',
      simple: 'Look at what changed. The ball got turned around, and it also got slower along the surface. So something pushed it away from the surface, and also a bit backward.',
      concepts: ['m-impulse', 'm-vector', 'm-friction'],
      figure: fig(),
      stem: `A dusty ball hits a rough ${sf}. Just before, it moves $${u}$ m/s ${along} and $${n}$ m/s ${into}. Just after, it moves $${a}$ m/s ${along} and $${k}$ m/s ${away}. Gravity is far too weak to matter in such a short time. Which arrow could show the average force of the ${sf} on the ball?`,
      hint: 'Find the change in each direction by itself. After minus before.',
      choices: [
        ch(`An arrow that points mostly ${away} and a little ${back}`, dv, null, `The ball was turned ${away}, and it was slowed down along the surface.`, `Right. Along the surface the velocity went from $${u}$ to $${a}$ m/s, so that change points ${back}. The other part changed by $${k + n}$ m/s ${away}.`, 'Force and change in velocity always point the same way, because $\\vec{F}_{avg}\\,\\Delta t = m\\,\\Delta\\vec{v}$, and both $m$ and $\\Delta t$ are positive.'),
        ch(`An arrow that points straight ${away}`, T(0, 1), 'm-bounce-straight', 'This would keep the speed along the surface the same. It got smaller.', `A force straight ${away} cannot change the motion along the ${sf}. But that speed dropped from $${u}$ to $${a}$ m/s, so there is a part that points ${back}.`, 'This is the right arrow for a very smooth surface. Then the ball leaves with the same speed along the surface.'),
        ch(`An arrow along the new path, ${away} and ${along}`, vf, 'm-bounce-along', 'This is the direction of the new velocity, not of the change.', `The ball leaves in this direction, but it already had a lot of speed ${along} before. A force that points ${along} would have made that part bigger, and it got smaller.`, 'Force tells how the motion changes. It does not tell where the object is heading.'),
        ch(`An arrow that points ${into}, into the ${sf}`, T(0, -1), 'm-bounce-into', `That is the push on the ${sf}, not on the ball.`, `A force that way would speed the ball up toward the ${sf}. The ball came back instead, so the force on it points ${away}.`, `The ball and the ${sf} push on each other with equal and opposite forces. The question asks for the one on the ball.`),
      ], answer: 0,
      steps: [
        W('List the velocity before and after.', `Along the surface: $${u}$ m/s, then $${a}$ m/s. At a right angle to it: $${n}$ m/s ${into}, then $${k}$ m/s ${away}.`, 'The two directions do not mix. So split the motion into a part along the surface and a part straight away from it.', fig()),
        W('Find the change along the surface.', `$${a} - ${u} = ${a - u}$ m/s. The minus sign means that this change points ${back}.`, `The ball still moves ${along}, but more slowly. Something pulled it back: friction with the rough ${sf}.`, V([{ from: [0, 0], to: T(u, 0), cls: 'qf-net' }, { from: T(0, -1.6), to: T(a, -1.6), cls: 'qf-pos' }, { from: T(u, -0.8), to: T(a, -0.8), cls: 'qf-acc' }])),
        W('Find the change away from the surface.', `Call ${away} plus: $${k} - (-${n}) = ${k + n}$ m/s, so this change points ${away}.`, 'The ball turned around in this direction. So the two speeds add, the same as in a straight bounce.', V([{ from: [0, 0], to: T(0, -n), cls: 'qf-net' }, { from: T(1.6, 0), to: T(1.6, k), cls: 'qf-pos' }, { from: T(3.2, -n), to: T(3.2, k), cls: 'qf-acc' }])),
        W('Put the two changes together.', `The change is $${k + n}$ m/s ${away} and $${u - a}$ m/s ${back}. The force points the same way.`, 'Impulse is average force times time, and it equals the change in momentum. Time and mass are positive, so the arrows line up.', V([{ from: [0, 0], to: T(a - u, 0), cls: 'qf-neg' }, { from: T(a - u, 0), to: T(a - u, k + n), cls: 'qf-neg' }, { from: [0, 0], to: dv, cls: 'qf-acc' }])),
      ],
      check: `Add the change arrow to the velocity before. You have to land on the velocity after: $${u} - ${u - a} = ${a}$ along the surface.`,
      see: { kind: 'wall-bounce', params: {}, say: 'Change the speed after the bounce. The change arrow always goes from the old tip to the new tip.' },
      mistakes: [{ id: 'm-bounce-along', text: '**The force follows the change,** not the new path.' }, { id: 'm-bounce-straight', text: '**Check the speed along the surface.** If it changed, the force has a part that way.' }],
      more: 'A soft surface does one more thing. It touches the ball for a longer time, so the same change in momentum needs a smaller average force.',
    };
  },
};

const CRAFT = [['rail cart', 'track'], ['ice boat', 'frozen lake'], ['cargo pod', 'level rail']];
const integral = {
  id: 'mech-l11-integral', ref: null, lesson: 11, unit: 4, topic: '4.2', concept: 'Impulse of a changing force', difficulty: 2, format: 'number with units',
  gold: { m: 4, v: 2, a: 6, T: 2, o: 0 },
  params: (r) => ({ m: pick(r, [2, 4, 5, 8]), v: pick(r, [1, 2, 3, 4, 5]), a: pick(r, [3, 6, 9, 12]), T: pick(r, [2, 3]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([integral.solve(p), ...Object.values(integral.traps(p)).flat()]) && integral.solve(p) < 60,
  solve: (p) => p.v + (p.a * p.T ** 3) / 3 / p.m,
  traps: (p) => ({ 'm-constant-force': [p.v + (p.a * p.T ** 3) / p.m], 'm-forget-start': [(p.a * p.T ** 3) / 3 / p.m], 'm-forget-mass': [p.v + (p.a * p.T ** 3) / 3] }),
  make(p) {
    const { m, v, a, T } = p, [it, on] = CRAFT[p.o], t = integral.solve(p), X = integral.traps(p), J = (a * T ** 3) / 3, top = a * T * T, st = [10, 20, 25, 50].find((q) => q * 5 >= top) || 25, g = (x) => a * x * x;
    const fig = (x = {}, alt = 'A force graph that starts at zero and curves upward.') => F('plot', { x: [0, T, T / 4], y: [0, Math.ceil(top / st) * st, st], xl: 't (s)', yl: 'F (N)', curves: [{ pts: curve(g, 0, T, 24) }], ...x }, alt);
    return {
      idea: 'Add up a changing force over time to get the gain in momentum.',
      simple: 'The push starts soft and gets stronger. You cannot use one number for it. So add up many small pushes, and then put the gain on top of what was there before.',
      concepts: ['m-impulse', 'm-integral', 'm-momentum'],
      figure: fig(),
      stem: `${cap1(aAn(it))} ${it} of mass $${one(m)}$ kg already glides along a ${on} at $${one(v)}$ m/s when its engine starts. From $t = 0$ on, the net force pushes it forward with $F(t) = ${a}t^2$, in newtons, with $t$ in seconds. How fast does it move at $t = ${one(T)}$ s?`,
      hint: 'Integrate the force over time. That gives the change in momentum, not the speed yet.',
      ...ordered([
        C(MS(t), t, null, 'Integrate the force, divide by the mass, and add the starting speed.', `Right. The impulse is $\\int_0^{${T}} ${a}t^2\\,dt = ${f3(J)}$ N·s. Divide by $${m}$ kg to get $${f3(J / m)}$ m/s more, so the speed is $${v} + ${f3(J / m)} = ${f3(t)}$ m/s.`, `Integrals of force over time give momentum. Integrals of force over distance give energy. Here the force depends on $t$, so use momentum.`),
        C(MS(X['m-constant-force'][0]), X['m-constant-force'][0], 'm-constant-force', 'This uses the last force for the whole time.', `At $t = ${T}$ s the force is $${top}$ N, and this multiplies it by $${T}$ s. But the force was smaller the whole time before that.`, `Look at the graph. The curve fills only one third of the box around it, because $\\int t^2\\,dt = \\frac{t^3}{3}$.`),
        C(MS(X['m-forget-start'][0]), X['m-forget-start'][0], 'm-forget-start', 'This is only the gain. It was already moving.', `$${f3(J / m)}$ m/s is how much faster it gets. It had $${v}$ m/s at the start, so add that.`, 'Impulse gives a change. A change always goes on top of what was there at the beginning.'),
        C(MS(X['m-forget-mass'][0]), X['m-forget-mass'][0], 'm-forget-mass', 'The impulse was added to a speed without dividing by the mass.', `$${f3(J)}$ is in N·s, and $${v}$ is in m/s. You cannot add them. Divide the impulse by $${m}$ kg first.`, 'Units would have shown it: momentum and speed are different kinds of things, like apples and hours.'),
      ]),
      steps: [
        W('Choose the right tool.', `The force depends on time, and you want a velocity. So use $\\int F\\,dt = \\Delta p$.`, 'The acceleration keeps changing, so the formulas for a constant acceleration do not work here.', fig()),
        W('Find the impulse.', `$\\int_0^{${T}} ${a}t^2\\,dt = \\left[\\frac{${a}t^3}{3}\\right]_0^{${T}} = \\frac{${a}(${T ** 3})}{3} = ${f3(J)}$ N·s.`, 'Add one to the power and divide by the new power. This is the area under the curve.', fig({ shade: [curve(g, 0, T, 24)] }, 'The same curve with the area under it shaded.')),
        W('Turn it into a change in speed.', `$\\Delta v = \\frac{\\Delta p}{m} = \\frac{${f3(J)}}{${m}} = ${f3(J / m)}$ m/s.`, 'Momentum is mass times velocity. The mass stays the same, so only the velocity can change.', barsOf([['speed', ['start', (0.85 * v) / t, 'qf-net'], ['gain', (0.85 * J) / m / t, 'qf-pos']]], 'A bar for the starting speed and a bar for the gain.')),
        W('Add the starting speed.', `$v = ${v} + ${f3(J / m)} = ${f3(t)}$ m/s.`, 'The push acts forward, the same way it was already moving, so the two add.', barsOf([['speed', ['start', (0.85 * v) / t, 'qf-net'], ['gain', (0.85 * J) / m / t, 'qf-pos'], ['end', 0.85, 'qf-net']]], 'The starting speed, the gain, and the speed at the end.')),
      ],
      check: `The average force is $\\frac{${f3(J)}}{${T}} = ${f3(J / T)}$ N. That lies between $0$ and $${top}$ N, as it should.`,
      see: { kind: 'impulse-area', params: {}, say: 'The shaded area is the impulse. Here the curve has a different shape, but the idea is the same.' },
      mistakes: [{ id: 'm-constant-force', text: '**The force was not the same the whole time.** Integrate it.' }, { id: 'm-forget-start', text: '**Add the starting speed.** An integral gives only the change.' }],
      more: 'If the force were given as a function of the position instead, you would use work and kinetic energy. Look at the letter in the parentheses to choose.',
    };
  },
};

const JUMPS = [['gymnast', 'a mat'], ['climber', 'a crash pad'], ['dancer', 'the stage']];
const landing = {
  id: 'mech-l11-landing', ref: null, lesson: 11, unit: 4, topic: '4.2', concept: 'Average force while landing', difficulty: 3, format: 'number with units',
  gold: { m: 50, v: 6, t: 0.3, o: 0 },
  params: (r) => ({ m: pick(r, [40, 50, 60, 70, 80]), v: pick(r, [3, 4, 5, 6]), t: pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => (p.m * p.v) / p.t > 1.3 * p.m * 9.8 && distinct([landing.solve(p), ...Object.values(landing.traps(p)).flat()]),
  solve: (p) => (p.m * p.v) / p.t + p.m * 9.8,
  traps: (p) => ({ 'm-avg-no-weight': [(p.m * p.v) / p.t], 'm-avg-minus-weight': [(p.m * p.v) / p.t - p.m * 9.8], 'm-avg-only-weight': [p.m * 9.8] }),
  make(p) {
    const { m, v, t } = p, [who, on] = JUMPS[p.o], sf = on.replace(/^(a|the) /, ''), N = landing.solve(p), X = landing.traps(p), net = (m * v) / t, w = m * 9.8, E = (x) => `$${f3(x)}$ N`, k = 92 / N;
    const fb = (f) => F('fbd', { shape: 'dot', cy: 124, forces: f }, 'The person who lands, drawn as a dot, with the forces as arrows.');
    return {
      idea: 'Find the net force from the change in momentum. Then remember that gravity pulls too.',
      simple: 'When you land, the ground has two jobs. It has to stop your fall, and it has to hold you up at the same time. So it pushes harder than you may think.',
      concepts: ['m-impulse', 'm-force', 'm-normal', 'm-weight'],
      figure: F('bounce', { side: 'down', before: { deg: -90, len: 80, label: `${one(v)} m/s` }, name: sf }, `A person, drawn as a ball, who moves straight down toward ${on}.`),
      stem: `${aN(m)} $${m}$ kg ${who} lands on ${on} with a speed of $${one(v)}$ m/s, straight down, and bends at the knees. It takes $${two(t)}$ s to come to rest. What average force does the ${sf} put on the ${who} during that time? Use $g = 9.8\\ \\text{m/s}^2$.`,
      hint: 'Change in momentum divided by time gives the net force. Which two forces make up the net force?',
      ...ordered([
        C(E(N), N, null, 'The push stops the fall and also holds up the weight.', `Right. The net force is $\\frac{${m} \\times ${v}}{${f3(t)}} = ${f3(net)}$ N upward. The ${sf} has to give that plus the weight: $${f3(net)} + ${f3(w)} = ${f3(N)}$ N.`, 'Bending the knees makes the time longer. A longer time makes the net force smaller, and that protects the body.'),
        C(E(X['m-avg-no-weight'][0]), X['m-avg-no-weight'][0], 'm-avg-no-weight', 'This is the net force. Gravity pulls down the whole time.', `$\\frac{${m} \\times ${v}}{${f3(t)}} = ${f3(net)}$ N is what is left after gravity has pulled down with $${f3(w)}$ N. So the push has to be bigger by that much.`, 'For a very short hit, like a bat on a ball, gravity is tiny next to the push and can be left out. Here it is not tiny.'),
        C(E(X['m-avg-minus-weight'][0]), X['m-avg-minus-weight'][0], 'm-avg-minus-weight', 'The weight was subtracted. Gravity does not help to stop a fall.', `Up is plus: $N - ${f3(w)} = ${f3(net)}$. Move the weight to the other side and it becomes a plus.`, 'Ask yourself: is it easier or harder to stop something that gravity keeps pulling down? It is harder, so the push must be bigger.'),
        C(E(X['m-avg-only-weight'][0]), X['m-avg-only-weight'][0], 'm-avg-only-weight', 'This only holds up someone who stands still.', `With just $${f3(w)}$ N the forces would be balanced. Then the ${who} would keep moving down at $${v}$ m/s and never stop.`, 'Balanced forces mean no change in momentum. Here the momentum has to drop to zero.'),
      ]),
      steps: [
        W('Find the change in momentum.', `Up is plus. Before: $p = (${m})(-${v}) = -${m * v}$ kg·m/s. After: $0$. So $\\Delta p = 0 - (-${m * v}) = +${m * v}$ kg·m/s.`, 'The fall is downward, so that momentum is negative. The change points up, against the fall.', F('pline', { from: -3, to: 0, names: ['before', 'after', 'change'], ends: ['down', 'up'] }, 'A number line with the momentum before on the minus side and a change arrow back to zero.')),
        W('Divide by the time.', `$F_{net} = \\frac{\\Delta p}{\\Delta t} = \\frac{${m * v}}{${f3(t)}} = ${f3(net)}$ N, upward.`, 'Impulse is the average net force times the time. So the average net force is the impulse divided by the time.', fb([{ deg: 90, len: net * k, label: 'net', cls: 'qf-net' }])),
        W('Draw the real forces.', `Two forces act: the push $N$ of the ${sf}, upward, and the weight $mg = (${m})(9.8) = ${f3(w)}$ N, downward.`, 'The net force is not a force of its own. It is what you get when you add up all the real ones.', fb([{ deg: 90, len: N * k, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: Math.max(18, Math.min(50, w * k)), label: 'mg', cls: 'qf-neg' }])),
        W('Solve for the push.', `$N - mg = F_{net}$, so $N = ${f3(net)} + ${f3(w)} = ${f3(N)}$ N.`, 'The weight works against the push. The push has to beat the weight and still have enough left to stop the fall.', barsOf([['the push has two jobs', ['stop', (0.85 * net) / N, 'qf-net'], ['hold', (0.85 * w) / N, 'qf-neg'], ['push', 0.85, 'qf-acc2']]], 'Two bars, for stopping the fall and for holding up the weight, next to their total.')),
      ],
      check: `The push must be bigger than the weight, $${f3(w)}$ N, or the ${who} would not stop. It is about $${f3(N / w)}$ times as big.`,
      see: { kind: 'impulse-area', params: {}, say: 'Make the time longer and the force smaller, so that the area stays the same. That is what bending your knees does.' },
      mistakes: [{ id: 'm-avg-no-weight', text: '**The impulse gives the net force.** The push of the ground is the net force plus the weight.' }, { id: 'm-avg-minus-weight', text: '**Add the weight, do not subtract it.** Gravity keeps pulling down.' }],
      more: 'Airbags, helmets and foam all use this idea. They cannot change how much momentum you lose, so they make the stop last longer.',
    };
  },
};

const MOVERS = [['drone', 'flies along a straight line'], ['speedboat', 'crosses a calm lake'], ['go-kart', 'drives along a straight road']];
const slope = {
  id: 'mech-l11-slope', ref: null, lesson: 11, unit: 4, topic: '4.2', concept: 'Force as the rate of change of momentum', difficulty: 1, format: 'number with units',
  gold: { a: 3, b: 4, T: 2, o: 0 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 5]), b: pick(r, [3, 4, 5, 6, 7, 8]), T: pick(r, [2, 3]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([slope.solve(p), ...Object.values(slope.traps(p)).flat()]),
  solve: (p) => 2 * p.a * p.T + p.b,
  traps: (p) => ({ 'm-p-over-t': [p.a * p.T + p.b], 'm-p-is-force': [p.a * p.T ** 2 + p.b * p.T], 'm-lost-term': [2 * p.a * p.T] }),
  make(p) {
    const { a, b, T } = p, [it, does] = MOVERS[p.o], f = (t) => a * t * t + b * t, v = slope.solve(p), X = slope.traps(p), top = f(4), st = [10, 20, 25, 30, 40].find((q) => q * 5 >= top) || 40, E = (x) => `$${f3(x)}$ N`;
    const fig = (x = {}, alt = 'A graph of momentum against time that curves upward.') => F('plot', { x: [0, 4, 1], y: [0, st * 5, st], xl: 't (s)', yl: 'p (kg·m/s)', curves: [{ pts: curve(f, 0, 4, 24) }], ...x }, alt);
    const tan = { pts: [[Math.max(0, T - 1.3), f(T) - (T - Math.max(0, T - 1.3)) * v], [T + 0.9, f(T) + 0.9 * v]].map(([x, y]) => [x, Math.max(0, y)]), cls: 'qf-net' };
    return {
      idea: 'The net force is how fast the momentum is changing right now: the slope.',
      simple: 'Look at how quickly a bathtub fills, not at how much water is in it. Momentum is the water. The force is how fast the water comes in.',
      concepts: ['m-force', 'm-momentum', 'm-derivative', 'm-slope'],
      figure: fig({ dots: [[T, f(T)]] }, 'A graph of momentum against time that curves upward, with one point marked.'),
      stem: `A ${it} ${does}. Its momentum grows as $p(t) = ${a}t^2 + ${b}t$, in kg·m/s, with $t$ in seconds. What net force acts on it at $t = ${one(T)}$ s?`,
      hint: 'Newton wrote his second law with momentum. Which operation turns $p$ into $F$?',
      ...ordered([
        C(E(v), v, null, 'Take the derivative of the momentum and put in the time.', `Right. $F = \\frac{dp}{dt} = ${2 * a}t + ${b}$. At $t = ${T}$ s that is $${2 * a * T} + ${b} = ${f3(v)}$ N.`, 'This form of the second law is the most general one. It becomes $F = ma$ when the mass stays the same.'),
        C(E(X['m-p-over-t'][0]), X['m-p-over-t'][0], 'm-p-over-t', 'This is the average force so far, not the force at that time.', `This uses $\\frac{p}{t} = \\frac{${f(T)}}{${T}}$. That is the average from the start. The force grows, so right now it is bigger than the average.`, 'On the graph, this is the line from zero to the point. The force is the slope of the curve at the point, which is steeper.'),
        C(E(X['m-p-is-force'][0]), X['m-p-is-force'][0], 'm-p-is-force', 'This is the momentum at that time, not the force.', `Putting $t = ${T}$ into $p(t)$ gives $${f(T)}$ kg·m/s. That tells how much momentum there is, not how fast it changes.`, 'Units help. A newton is one kg·m/s², so you have to divide by seconds once more.'),
        C(E(X['m-lost-term'][0]), X['m-lost-term'][0], 'm-lost-term', `The second term got lost. The derivative of ${b}t is ${b}, not zero.`.replace(/\$/g, ''), `The derivative of $${a}t^2$ is $${2 * a}t$, and the derivative of $${b}t$ is $${b}$. Only a plain number without $t$ would disappear.`, `The term $${b}t$ is a steady push of $${b}$ N that was there from the start. You can see it on the graph: the curve is not flat at $t = 0$.`),
      ]),
      steps: [
        W('Link force and momentum.', '$F_{net} = \\frac{dp}{dt}$', 'The net force is the rate at which momentum changes. That is the second law in the way Newton first wrote it.', fig({ dots: [[T, f(T)]] }, 'The momentum graph with the time in question marked.')),
        W('Take the derivative.', `$F(t) = \\frac{d}{dt}\\left(${a}t^2 + ${b}t\\right) = ${2 * a}t + ${b}$`, 'For each term, multiply by the power and lower the power by one. Do it term by term so that nothing gets lost.', fig({ curves: [{ pts: curve(f, 0, 4, 24) }, tan], dots: [[T, f(T)]] }, 'The momentum graph with a tangent line at the marked point.')),
        W('Put in the time.', `$F(${T}) = ${2 * a}(${T}) + ${b} = ${f3(v)}$ N.`, 'The derivative comes first and the number comes second. If you put the number in first, there is nothing left to differentiate.', F('plot', { x: [0, 4, 1], y: [0, 50, 10], xl: 't (s)', yl: 'F (N)', curves: [{ pts: [[0, b], [4, 8 * a + b]], cls: 'qf-net' }], guides: [[T, v]], dots: [[T, v]] }, 'A straight line for the force against time, with the value at the marked time.')),
        W('Check the units.', 'The slope is kg·m/s divided by s. That is kg·m/s², which is a newton.', 'The unit of a slope is always the unit on the upright axis divided by the unit on the level axis.'),
      ],
      check: `Compare two times close together: $p(${T}.01) - p(${T}) \\approx ${f3(f(T + 0.01) - f(T))}$ kg·m/s in $0.01$ s. That is about $${f3(Math.round((f(T + 0.01) - f(T)) * 100))}$ N.`,
      mistakes: [{ id: 'm-p-over-t', text: '**Dividing gives an average.** Use the derivative for one moment.' }, { id: 'm-p-is-force', text: '**How much is not how fast.** The force is the slope, not the height.' }],
      more: 'Go the other way and you are back at impulse. The area under the force graph gives the change in momentum.',
    };
  },
};

export const MECH_L11 = [energyP, centerV, triangle, floor, compare, slant, integral, landing, slope].map(withIdeas);
