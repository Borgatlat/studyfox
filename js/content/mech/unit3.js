// AP Physics C: Mechanics, Unit 3 question templates for lesson 8 (work and kinetic energy) and lesson 9 (potential energy and its
// graphs). Lesson 10 is in unit3-more.js. Same shape as js/content/em/templates.js, with the full explanation: a reason on every step
// (why), a check of the answer (check) and, where one fits, a slider (see). `ref` names the private question an exam-style twin
// shares a skill with; everything else about it is StudyFox's own. DOM-free.
import { pick, ordered, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { curve } from './figures.js';
import { C, aN, rad, one, withIdeas } from './unit2.js';

/** A step: title, what we do, why we can do it, drawing. */
export const W = (title, text, why, figure = null) => ({ title, text, why, figure });
export const J = (x) => `$${f3(x)}$ J`, MS = (x) => `$${f3(x)}$ m/s`;
/** A number times a letter: 9W, W. */
export const times = (k, s) => `$${k === 1 ? '' : f3(k)}${s}$`;
export const K = (v, t = 'K') => [t, v, 'qf-net'], U = (v, t = 'U') => [t, v, 'qf-neg'], LOST = (v, t = 'lost') => [t, v, 'qf-pos'];
export const barsOf = (panels, alt) => F('bars', { panels: panels.map(([title, ...bars]) => ({ title, bars })) }, alt);

// ===== Lesson 8: work and kinetic energy =======================================================================
const PAIRS = [['bumper cars', 'car', 'rink'], ['toy boats', 'boat', 'pond'], ['cleaning robots', 'robot', 'gym floor'], ['ice skaters', 'skater', 'rink']];
const total = {
  id: 'mech-l8-total', ref: 'm81', lesson: 8, unit: 3, topic: '3.1', concept: 'Kinetic energy of two objects', difficulty: 1, format: 'number with units',
  gold: { a: 2, u: 5, b: 6, w: 2, o: 1 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 5]), u: pick(r, [2, 3, 4, 5, 6]), b: pick(r, [4, 6, 8, 10]), w: pick(r, [1, 2, 3]), o: pick(r, [0, 1, 2, 3]) }),
  valid: (p) => p.a !== p.b && p.u !== p.w && distinct([total.solve(p), ...Object.values(total.traps(p)).flat()]),
  solve: (p) => (p.a * p.u ** 2 + p.b * p.w ** 2) / 2,
  traps: (p) => { const A = (p.a * p.u ** 2) / 2, B = (p.b * p.w ** 2) / 2; return { 'm-ke-arrow': [Math.hypot(A, B)], 'm-ke-half': [2 * (A + B)], 'm-ke-square': [(p.a * p.u + p.b * p.w) / 2], 'm-ke-lump': [((p.a + p.b) * ((p.u + p.w) / 2) ** 2) / 2] }; },
  make(p) {
    const { a, u, b, w } = p, [them, it, place] = PAIRS[p.o], A = (a * u * u) / 2, B = (b * w * w) / 2, T = total.traps(p), t = total.solve(p), big = Math.max(A, B, 1);
    const fig = (x = {}) => F('movers', { movers: [{ x: 62, y: 56, r: 12 + a, m: x.a || `${one(a)} kg`, deg: 0, len: 22 + 6 * u, v: `${one(u)} m/s` }, { x: 214, y: 146, r: 12 + b, m: x.b || `${one(b)} kg`, deg: 90, len: 22 + 6 * w, v: `${one(w)} m/s` }] }, `Seen from above, one ${it} moves to the right and the other moves up the page.`);
    return {
      idea: 'Kinetic energy has no direction, so find it for each object and just add.',
      simple: `Energy is like money in two pockets. It does not matter which way each person walks. To know how much there is in all, add what is in each pocket.`,
      concepts: ['m-ke', 'm-system'],
      figure: fig(),
      stem: `Two ${them} glide across a smooth ${place} toward the same spot, as seen from above in the figure. One ${it} has a mass of $${one(a)}$ kg and heads east at $${one(u)}$ m/s. The other has a mass of $${one(b)}$ kg and heads north at $${one(w)}$ m/s. How much kinetic energy do they have altogether?`,
      hint: 'Does kinetic energy have a direction? Find it for each one first.',
      ...ordered([
        C(J(t), t, null, 'Find each kinetic energy, then add the two plain numbers.', `Right. $\\frac{1}{2}(${a})(${u})^2 = ${f3(A)}$ J and $\\frac{1}{2}(${b})(${w})^2 = ${f3(B)}$ J. Together that is $${f3(t)}$ J.`, 'The directions, east and north, did not matter at all. They would matter for momentum, which is an arrow.'),
        C(J(T['m-ke-arrow'][0]), T['m-ke-arrow'][0], 'm-ke-arrow', 'This combines the energies like the sides of a right triangle.', `This is $\\sqrt{${f3(A)}^2 + ${f3(B)}^2}$. That rule is for arrows at a right angle. Kinetic energy is not an arrow, so $${f3(A)} + ${f3(B)} = ${f3(t)}$ J.`, 'The right angle in the picture is tempting. Ask first: does this quantity have a direction? Velocity does. Energy does not.'),
        C(J(T['m-ke-half'][0]), T['m-ke-half'][0], 'm-ke-half', 'The one half is missing, so this is twice too big.', `This adds $mv^2$ for each ${it}. The formula is $\\frac{1}{2}mv^2$, so the total is half of this, $${f3(t)}$ J.`, 'The one half comes from an integral. Speeding up from rest, the object moves at less than its final speed, so less work is needed.'),
        C(J(T['m-ke-square'][0]), T['m-ke-square'][0], 'm-ke-square', 'The speeds were not squared.', `This uses $\\frac{1}{2}mv$. Kinetic energy has $v^2$ in it: $\\frac{1}{2}(${a})(${u})^2$, not $\\frac{1}{2}(${a})(${u})$.`, 'Check the units. A joule is kg·m²/s². You need the square of the speed to get m²/s².'),
        C(J(T['m-ke-lump'][0]), T['m-ke-lump'][0], 'm-ke-lump', 'This treats them as one big object with the average speed.', `This uses $\\frac{1}{2}(${a + b})(${f3((u + w) / 2)})^2$. Each ${it} has its own speed, so each one needs its own calculation.`, 'Squaring and averaging do not mix. The square of an average is not the average of the squares.'),
      ]),
      steps: [
        W('See what you have.', `There are two moving things. Each one has its own mass and its own speed.`, 'The question asks about both together. So you need a number for each one, and then a way to combine them.', fig()),
        W('Find the first energy.', `$K = \\frac{1}{2}mv^2 = \\frac{1}{2}(${a})(${u})^2 = \\frac{1}{2}(${a})(${u * u}) = ${f3(A)}$ J.`, 'Only the speed goes into the formula. Squaring comes first, then the multiplying.', barsOf([[it + ' going east', K(A / big)], [it + ' going north', K(0)]], 'One bar for the first kinetic energy.')),
        W('Find the second energy.', `$K = \\frac{1}{2}(${b})(${w})^2 = \\frac{1}{2}(${b})(${w * w}) = ${f3(B)}$ J.`, A > B && b > a ? 'This one is heavier, but it still has less energy. Speed counts more, because it is squared.' : 'It is the same formula with the other mass and the other speed. Do not mix the two up.', barsOf([[it + ' going east', K(A / big)], [it + ' going north', K(B / big)]], 'Two bars, one for each kinetic energy.')),
        W('Add them.', `$${f3(A)} + ${f3(B)} = ${f3(t)}$ J. No triangle is needed.`, 'Energy is an amount, like money or water. It has no direction, so amounts just add up.', barsOf([['together', K(A / (A + B), 'first'), K(B / (A + B), 'second'), K(1, 'total')]], 'The two energies and their total, side by side.')),
      ],
      check: 'The total must be bigger than each energy alone. It must also be exactly their sum, whatever the angle between the paths is.',
      see: { kind: 'curve-slide', params: { curve: 'cup', t: 3 }, say: 'Think of this curve as energy against speed. It starts almost flat and then climbs faster and faster.' },
      mistakes: [{ id: 'm-ke-arrow', text: '**Energy is not an arrow.** Never use a right triangle to add it.' }, { id: 'm-ke-square', text: '**Square only the speed,** not the mass and not the one half.' }],
      more: 'A total like this is useful in collisions. If the total kinetic energy is smaller afterward, some of it turned into heat, sound and bent metal.',
    };
  },
};

const RIDES = [['cart', 'track'], ['scooter', 'path'], ['sled', 'frozen lake']], NTH = { 3: 'three', 4: 'four', 5: 'five', 6: 'six' };
const again = {
  id: 'mech-l8-more', ref: null, lesson: 8, unit: 3, topic: '3.1', concept: 'Work to reach a higher speed', difficulty: 2, format: 'expression',
  gold: { k: 3, o: 0 },
  params: (r) => ({ k: pick(r, [3, 4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.k ** 2 - 1,
  traps: (p) => ({ 'm-ke-start': [p.k ** 2], 'm-ke-linear': [p.k - 1], 'm-ke-change-square': [(p.k - 1) ** 2] }),
  make(p) {
    const { k } = p, [it, on] = RIDES[p.o], w = NTH[k], s = k * k - 1, b = (v, t) => [t, v, 'qf-net'];
    return {
      idea: 'The work equals the change in kinetic energy, and kinetic energy goes with the square of the speed.',
      simple: 'Pushing a toy car from rest to a slow roll is easy. Making a fast car even faster is hard. The same gain in speed costs more and more energy.',
      concepts: ['m-ke', 'm-work'],
      figure: F('tow', { item: '', v: 'v', deg: 0, F: 'F' }, `A ${it} pushed forward by a force F, moving with speed v.`),
      stem: `A force $F$ pushes a ${it} along a level ${on} with no friction. Starting from rest, the ${it} reaches a speed $v$ after the force has done work $W$ on it. How much <b>more</b> work must the force do to take the ${it} from speed $v$ to speed $${k}v$?`,
      hint: `Compare the kinetic energy at $${k}v$ with the kinetic energy at $v$. Then subtract.`,
      ...ordered([
        C(times(s, 'W'), s, null, 'The energy at the end minus the energy it already had.', `Right. At $v$ the energy is $W$. At $${k}v$ it is $${k}^2 = ${k * k}$ times as much, $${k * k}W$. The extra work is $${k * k}W - W = ${s}W$.`, `Going from rest to $v$ costs $W$. Every later step of the same size in speed costs more than the one before.`),
        C(times(k * k, 'W'), k * k, 'm-ke-start', 'This is the total from rest, not the extra work.', `$${k * k}W$ is the kinetic energy at $${k}v$. But $W$ of it was already there at speed $v$. The question asks only for what is added.`, 'Watch for the word "more" in a question. It means a change, so you have to subtract the start.'),
        C(times(k - 1, 'W'), k - 1, 'm-ke-linear', 'This treats energy as if it grew in step with speed.', `This would be right if the same gain in speed always cost the same work. But energy goes with $v^2$, so later gains cost more.`, 'While the object moves faster, it covers more distance in each second. So the same push does more work in each second.'),
        C(times((k - 1) ** 2, 'W'), (k - 1) ** 2, 'm-ke-change-square', 'This squares the change in speed.', `The speed changes by $${k - 1}v$, and this squares that. Square each speed first and then subtract: $${k}^2 - 1^2 = ${s}$.`, `Try it with numbers. $${k}^2 - 1^2 = ${s}$, but $(${k} - 1)^2 = ${(k - 1) ** 2}$. The order of the two moves matters.`),
      ]),
      steps: [
        W('Connect work and speed.', 'With no friction, all of the work goes into kinetic energy. So $W = \\frac{1}{2}mv^2$.', 'Work is energy handed over. Nothing else takes any of it here, so all of it shows up as motion.', barsOf([['rest', b(0, 'K')], ['speed v', b(1 / (k * k), 'K')]], 'No energy at rest, and a small bar at speed v.')),
        W('Find the energy at the higher speed.', `$\\frac{1}{2}m(${k}v)^2 = ${k * k}\\cdot\\frac{1}{2}mv^2 = ${k * k}W$.`, `The $${k}$ is inside the square, so it gets squared too. That turns $${k}$ into $${k * k}$.`, barsOf([['speed v', b(1 / (k * k), 'K')], [`speed ${k}v`, b(1, 'K')]], 'The energy bar at the higher speed is much taller.')),
        W('Subtract what it already had.', `$${k * k}W - W = ${s}W$.`, `The ${it} does not start this part from rest. It already carries $W$, and nobody has to pay for that again.`, barsOf([['had', b(1 / (k * k), 'K')], ['added', ['W', 1 - 1 / (k * k), 'qf-acc']], ['has now', b(1, 'K')]], 'The energy it had, plus the added work, gives the energy it has now.')),
        W('Say what it means.', `Going from $v$ to $${k}v$ takes $${s}$ times the work of the first part, not $${k - 1}$ times.`, 'That is why speeding is dangerous. A bit more speed means a lot more energy to get rid of in a crash.'),
      ],
      check: 'Add the first part to your answer. You should get the whole energy at the higher speed, which is a perfect square times $W$.',
      see: { kind: 'work-area', params: { a: 6, b: 6, x: 2 }, say: 'Drag the box to the right with a steady force. The energy grows evenly with distance, but the speed grows more and more slowly.' },
      mistakes: [{ id: 'm-ke-start', text: '**"How much more" means subtract the start.**' }, { id: 'm-ke-linear', text: `**${k} times the speed is ${k * k} times the energy.**` }],
      more: 'The force is the same in both parts. So the second part needs a longer distance: work is force times distance, and it takes more of it.',
    };
  },
};

const PULLS = [['sled', 'snow', 'rope'], ['wagon', 'ground', 'handle'], ['suitcase', 'ground', 'strap']];
const slant = {
  id: 'mech-l8-slant', ref: null, lesson: 8, unit: 3, topic: '3.2', concept: 'Work by a slanted pull', difficulty: 1, format: 'number with units',
  gold: { F: 50, th: 30, d: 8, o: 0 },
  params: (r) => ({ F: pick(r, [20, 30, 40, 50, 60, 80]), th: pick(r, [25, 30, 35, 40, 50, 55]), d: pick(r, [3, 4, 5, 6, 8, 10]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([slant.solve(p), ...Object.values(slant.traps(p)).flat()]),
  solve: (p) => p.F * p.d * Math.cos(rad(p.th)),
  traps: (p) => ({ 'm-full-size': [p.F * p.d], 'm-sin-cos': [p.F * p.d * Math.sin(rad(p.th))], 'm-work-divide': [(p.F * p.d) / Math.cos(rad(p.th))] }),
  make(p) {
    const { F: P, th, d } = p, [it, on, by] = PULLS[p.o], c = Math.cos(rad(th)), t = slant.solve(p), T = slant.traps(p), g = (x, alt) => F('tow', { deg: th, ...x }, alt);
    return {
      idea: 'Only the part of the pull that points along the motion does work.',
      simple: `Pull a wagon by its handle. Some of your pull drags it forward and some of it lifts a little. Only the forward part helps it along.`,
      concepts: ['m-work', 'm-vector'],
      figure: g({ F: `F = ${P} N`, theta: `${th}°`, d: `${d} m`, ghost: true }, `A ${it} pulled along level ground by a force at an angle above the ground.`),
      stem: `A child pulls a ${it} over level ${on} with a ${by}. The pull is $F = ${P}$ N, at an angle of $${th}°$ above the ground, as shown. How much work does this pull do while the ${it} moves $${d}$ m?`,
      hint: 'Split the pull into a part along the ground and a part straight up. Which part does work?',
      ...ordered([
        C(J(t), t, null, 'It uses only the part of the pull along the ground.', `Right. Only the part of the pull along the ground counts: $W = Fd\\cos\\theta = (${P})(${d})\\cos ${th}° = ${f3(t)}$ J.`, `The weight, the normal force and friction may act too. Each one does its own work. This question asks only about the pull.`),
        C(J(T['m-full-size'][0]), T['m-full-size'][0], 'm-full-size', 'This uses the whole pull, as if it were level.', `$Fd = (${P})(${d}) = ${f3(P * d)}$ J is the work of a level pull. Here part of the pull points up, and the ${it} does not move up.`, `The most work you can get from $${P}$ N over $${d}$ m is $${f3(P * d)}$ J. Any angle makes it less.`),
        C(J(T['m-sin-cos'][0]), T['m-sin-cos'][0], 'm-sin-cos', 'This uses the upward part of the pull, which does no work.', `The sine gives the part of the pull that points straight up. The ${it} moves along the ground. The part along the ground touches the angle, so it uses cosine.`, `Test it with a level pull. At an angle of zero, sine gives no work at all, and that cannot be right.`),
        C(J(T['m-work-divide'][0]), T['m-work-divide'][0], 'm-work-divide', 'This divides by the cosine, so it gives more than the whole pull could.', `Dividing by $\\cos ${th}°$ makes the number bigger than $Fd$. But a slanted pull wastes some of its force, so it must do less work.`, 'A quick test for any answer here: it has to be smaller than force times distance.'),
      ]),
      steps: [
        W('Look at the two directions.', `The ${it} moves along the ground. The pull points $${th}°$ above the ground.`, 'Work depends on both the force and the way the object moves. When they do not line up, you need the angle between them.', g({ F: 'F', theta: 'θ', d: 'd', ghost: true }, 'The slanted pull F, its angle, and the distance moved.')),
        W('Split the pull.', `Along the ground: $F\\cos\\theta = ${P}\\cos ${th}° = ${f3(P * c)}$ N. Straight up: $F\\sin\\theta$.`, 'One slanted pull does the same job as two pulls: one forward and one up. Now you can look at each one alone.', g({ F: 'F', parts: ['F cos θ', 'F sin θ'] }, 'The pull drawn as a forward part and an upward part.')),
        W('Keep the part that does work.', `It never moves up, so the upward part does no work. Only $${f3(P * c)}$ N counts.`, 'Work is force times the distance moved in the direction of the force. The distance moved upward is zero.', g({ deg: 0, F: 'F cos θ', d: 'd', ghost: true }, 'Only the forward part of the pull and the distance are left.')),
        W('Multiply by the distance.', `$W = (${f3(P * c)})(${d}) = ${f3(t)}$ J.`, `One newton over one meter is one joule. The ${it} covers $${d}$ m, so each newton gives $${d}$ joules.`),
      ],
      check: `A level pull would do $${f3(P * d)}$ J. A slanted one has to do less than that, but more than zero.`,
      mistakes: [{ id: 'm-full-size', text: '**Use only the part along the motion.**' }, { id: 'm-sin-cos', text: '**The part that touches the angle uses cosine.**' }],
      more: 'This is called the dot product: $W = \\vec{F}\\cdot\\vec{d} = Fd\\cos\\theta$. At $90°$ it is zero, and past $90°$ it turns negative, because the force then points partly backward.',
    };
  },
};

// Which forces do work. Each scene has its own four statements.
const JOBS = {
  slide: { who: [['crate', 'warehouse floor'], ['book', 'table'], ['chair', 'classroom floor']], topicLine: 'The forces on it are its weight, the normal force and friction.',
    stem: (o) => `A ${o[0]} was given a push. Now nobody touches it. It slides to the right across a rough, level ${o[1]} and slows down, as shown by its velocity $v$. Which statement about the work done on the ${o[0]} is true?`,
    fig: ['tow', { v: 'v' }, 'An object sliding to the right on a level floor with velocity v.'],
    ok: ['Friction does negative work. The weight and the normal force do no work.', 'Only friction lies along the motion, and it points backward.', 'Right. Friction points left while the motion is to the right, so its work is negative. The other two forces are at a right angle to the motion, so they do no work.', 'Negative work means energy is taken away. That is why it slows down, and why the floor gets a little warmer.'],
    bad: [['m-work-every', 'All three forces do negative work.', 'The weight and the normal force neither help nor slow the sliding.', 'The weight points down and the normal force points up. The motion is sideways, so $\\cos 90° = 0$ and their work is zero.', 'It slows down because of one force only. Slowing down does not mean that every force is slowing it.'],
      ['m-work-sign', 'Friction does positive work. The weight and the normal force do no work.', 'Friction acts along the floor, but it points against the motion.', 'The angle between friction and the motion is $180°$, and $\\cos 180° = -1$. Positive work would make it speed up.', 'Use the speed as a test. It slows down, so the total work has to be negative. Friction is the only force that can do that.'],
      ['m-work-steady', 'None of the forces does any work, because nothing pushes it anymore.', 'The push is over, but friction still acts on it.', 'If no force did any work, the kinetic energy would stay the same. It would keep the same speed forever.', 'Work can take energy away as well as give it. Friction does that with no hand or motor in sight.']],
    steps: [['Name the forces.', 'The weight points down, the normal force points up, and friction points left.', 'Each force does its own work. So list them all first, and then check them one by one.', ['fbd', { shape: 'box', ground: true, cy: 100, forces: [{ deg: 90, len: 46, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: 46, label: 'mg', cls: 'qf-neg' }, { deg: 180, len: 52, label: 'f', cls: 'qf-pos' }] }, 'The weight, the normal force, and friction pointing left.']],
      ['Draw the motion.', 'It moves to the right.', 'Work compares two directions: the force and the motion. You need both arrows in the picture.', ['tow', { v: 'v', f: 'f', d: 'd', ghost: true }, 'The motion to the right and friction to the left.']],
      ['Check the up and down forces.', 'They are at $90°$ to the motion, and $\\cos 90° = 0$. Their work is zero.', 'They push neither forward nor backward. A push like that cannot change how fast it goes.', ['fbd', { shape: 'box', ground: true, cy: 100, forces: [{ deg: 90, len: 46, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: 46, label: 'mg', cls: 'qf-neg' }] }, 'Only the weight and the normal force.']],
      ['Check friction.', 'It points exactly backward, at $180°$, and $\\cos 180° = -1$. Its work is negative.', 'A backward force takes energy out of the motion. Negative work is the name for that.', ['bars', { panels: [{ title: 'before', bars: [K(0.9)] }, { title: 'after', bars: [K(0.4)] }] }, 'The kinetic energy is smaller afterward.']]],
    check: 'It slows down, so its kinetic energy drops. The total work has to be negative, and at least one force must do negative work.',
    more: 'Friction can also do positive work. Put a box on a truck that speeds up: friction from the truck bed pushes the box forward, and gives it energy.' },
  lift: { who: [['piano', 'crane'], ['bucket', 'rope'], ['beam', 'crane']],
    stem: (o) => `A ${o[1]} lifts a ${o[0]} straight up at a steady speed $v$. Air resistance is too small to matter. Which statement about the work done on the ${o[0]} is true?`,
    fig: ['fbd', { shape: 'box', cy: 120, forces: [{ deg: 90, len: 62, label: 'v', off: [44, -10], cls: 'qf-net' }] }, 'An object moving straight up with velocity v.'],
    ok: ['The upward pull does positive work, and the weight does the same amount of negative work.', 'One force gives energy and the other takes the same amount away.', 'Right. The pull points along the motion and the weight points against it. The speed is steady, so the two forces are equal and their works cancel.', 'The total work is zero because the kinetic energy does not change. That does not mean each force does zero work.'],
    bad: [['m-work-steady', 'Neither force does any work, because the speed does not change.', 'Only the total work is zero. Each force still does work.', 'The pull points up and the motion is up, so it does positive work. The weight does negative work. They cancel, and the kinetic energy stays the same.', 'Somebody has to pay for the fuel of the motor. That energy goes into the pull, so its work cannot be zero.'],
      ['m-work-sign', 'Both forces do positive work, and the weight does less of it.', 'The weight points down while the motion is up, so its work is negative.', 'A force against the motion has an angle of $180°$ with it, and $\\cos 180° = -1$. If both did positive work, it would go faster and faster.', 'Use the speed to check the signs. A steady speed needs a total of zero, so you need one plus and one minus.'],
      ['m-ke-start', 'Only the upward pull does work, and that work becomes kinetic energy.', 'The kinetic energy does not change at a steady speed.', 'The work of the pull does not become extra speed, because gravity takes the same amount away. It is stored as potential energy.', 'If all of that work became kinetic energy, the speed would have to grow. The question says that it is steady.']],
    steps: [['Name the forces.', 'The pull points up and the weight $mg$ points down.', 'These are the only two forces, so the whole story of energy has to come from them.', ['fbd', { shape: 'box', cy: 104, forces: [{ deg: 90, len: 52, label: 'T', cls: 'qf-acc' }, { deg: -90, len: 52, label: 'mg', cls: 'qf-neg' }] }, 'An upward pull T and an equal weight mg.']],
      ['Compare their sizes.', 'The speed is steady, so the forces balance: $T = mg$.', 'A steady speed in a straight line means no acceleration. Then there is no net force.', ['fbd', { panels: [{ shape: 'dot', title: 'forces', cy: 104, forces: [{ deg: 90, len: 48, label: 'T', cls: 'qf-acc' }, { deg: -90, len: 48, label: 'mg', cls: 'qf-neg' }] }, { shape: 'dot', title: 'motion', cy: 120, forces: [{ deg: 90, len: 56, label: 'v', cls: 'qf-net' }] }] }, 'Two equal forces on one side and the upward motion on the other.']],
      ['Find the sign for each force.', 'The pull is along the motion, so its work is $+Tv\\Delta t$. The weight is against it, so its work is negative.', 'A force that helps the motion gives energy. A force that fights it takes energy away.', ['bars', { panels: [{ title: 'pull gives', bars: [['+W', 0.8, 'qf-net']] }, { title: 'weight takes', bars: [['−W', 0.8, 'qf-pos']] }] }, 'Two equal bars, one given and one taken.']],
      ['Add them up.', 'Equal sizes and opposite signs add to zero. The kinetic energy stays the same.', 'This is the work and energy rule: the total work equals the change in kinetic energy. No change, so no total work.', ['bars', { panels: [{ title: 'lower', bars: [K(0.3), U(0.3)] }, { title: 'higher', bars: [K(0.3), U(0.9)] }] }, 'The kinetic energy is the same, and the stored energy is larger.']]],
    check: 'Steady speed means the kinetic energy does not change. So all the works must add up to zero, and that needs at least one plus and one minus.',
    more: 'The work of the pull is not lost. It is stored as gravitational potential energy, $mgh$. Cut the cable and you get it back as speed.' },
  carry: { who: [['backpack', 'hallway'], ['bag of books', 'hallway'], ['box', 'level sidewalk']],
    stem: (o) => `A student holds a heavy ${o[0]} and carries it along a level ${o[1]} at a steady velocity $v$. The student lifts it with an upward force $F$, and its height does not change. Which statement about the work done on the ${o[0]} by the force $F$ is true?`,
    fig: ['tow', { deg: 90, F: 'F', v: 'v' }, 'An object held up by an upward force F while it moves to the right with velocity v.'],
    ok: ['The work is zero, because the force is at a right angle to the motion.', 'The force points up and the motion is sideways.', 'Right. The angle between $F$ and the motion is $90°$, and $\\cos 90° = 0$. So $F$ does no work, however long the trip is.', 'Muscles use energy just to stay tight, so the student gets tired. But none of that energy goes into what is being carried.'],
    bad: [['m-work-tired', 'The work is positive, because it takes effort to hold it up.', 'Effort is not work. No energy goes into the object.', 'It gets no faster and no higher, so its energy does not change. The energy your body uses turns into heat in your muscles.', 'A table can hold up the same weight all day. It uses no energy at all, and it does no work either.'],
      ['m-full-size', 'The work is the force times the distance walked.', 'Force times distance is only right when both point the same way.', '$W = Fd\\cos\\theta$. Here the force is up and the motion is level, so $\\theta = 90°$ and the cosine is zero.', 'The formula $W = Fd$ is a shortcut for one case. Always look at the angle first.'],
      ['m-work-sign', 'The work is negative, because the force points against gravity.', 'Compare the force with the motion, not with gravity.', 'Work is negative only when a force points partly against the motion. The motion is level, and $F$ points straight up.', 'Gravity also does zero work here. It points straight down, at a right angle to the motion.']],
    steps: [['Draw the force.', 'The student pushes up with $F$, and it balances the weight.', 'Work belongs to one force at a time. The question names the force, so draw that one.', ['tow', { deg: 90, F: 'F' }, 'An upward force F on the object.']],
      ['Draw the motion.', 'It moves level, to the right.', 'You need the direction it really moves, not the direction you are pushing.', ['tow', { deg: 90, F: 'F', v: 'v', d: 'd', ghost: true }, 'The upward force and the level motion to the right.']],
      ['Find the angle between them.', 'Up and sideways make a right angle: $\\theta = 90°$, and $\\cos 90° = 0$.', 'The cosine tells you how much of the force points along the motion. At a right angle, none of it does.', ['vectors', { arrows: [{ from: [0, 0], to: [0, 3], label: 'F', cls: 'qf-acc' }, { from: [0, 0], to: [4, 0], label: 'd', cls: 'qf-net' }], angle: { a: 0, b: 90, r: 26, label: '90°' } }, 'The force up and the motion to the right, at a right angle.']],
      ['Check with energy.', 'Its speed and its height stay the same. So no energy was added.', 'Work is energy handed over. If nothing changed about the object, nothing was handed over.', ['bars', { panels: [{ title: 'start', bars: [K(0.3), U(0.6)] }, { title: 'end', bars: [K(0.3), U(0.6)] }] }, 'The same energies at the start and at the end.']]],
    check: 'Ask if it is faster or higher at the end. If it is neither, no energy was given to it.',
    more: 'The student did do work at two moments: when lifting it from the floor, and when starting to walk. In between, nothing.' },
};
const jobs = {
  id: 'mech-l8-signs', ref: null, lesson: 8, unit: 3, topic: '3.2', concept: 'Positive, negative and zero work', difficulty: 2, format: 'statements',
  gold: { k: 'slide', o: 0 },
  params: (r) => ({ k: pick(r, Object.keys(JOBS)), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: (p) => Object.fromEntries(JOBS[p.k].bad.map(([id]) => [id, [id]])),
  make(p) {
    const s = JOBS[p.k], o = s.who[p.o], [t, short, why, more] = s.ok;
    return {
      idea: 'A force along the motion gives energy. One against it takes energy away. One at a right angle does neither.',
      simple: 'Push a friend on a swing as they move away, and they go higher. Push against them, and they slow down. Push down on their head, and nothing changes.',
      concepts: ['m-work', 'm-ke', 'm-force'],
      figure: F(...s.fig), stem: s.stem(o), hint: 'For each force, compare its direction with the direction of the motion.',
      choices: [C(t, 'ok', null, short, why, more), ...s.bad.map(([id, text, sh, w, m]) => C(text, id, id, sh, w, m))], answer: 0,
      steps: s.steps.map(([a, b, c, f]) => W(a, b, c, F(...f))),
      check: s.check,
      see: { kind: 'work-area', params: { a: -4, b: -4, x: 2 }, say: 'Here the force is negative, so it points against the motion. Watch the energy go down.' },
      mistakes: [{ id: 'm-work-sign', text: '**Against the motion means negative work.**' }, { id: 'm-work-every', text: '**At a right angle, a force does no work.**' }],
      more: s.more,
    };
  },
};

const area = {
  id: 'mech-l8-graph', ref: null, lesson: 8, unit: 3, topic: '3.2', concept: 'Speed from a force and position graph', difficulty: 2, format: 'number with units',
  gold: { f: 6, a: 2, b: 6, m: 2, v: 3, o: 0 },
  params: (r) => ({ f: pick(r, [4, 5, 6, 8]), a: pick(r, [1, 2, 3]), b: pick(r, [4, 5, 6]), m: pick(r, [1, 2, 3, 4]), v: pick(r, [1, 2, 3, 4]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.b - p.a >= 2 && distinct([area.solve(p), ...Object.values(area.traps(p)).flat()]),
  solve: (p) => Math.sqrt(p.v ** 2 + (p.f * (p.a + p.b)) / p.m),
  traps: (p) => { const w = (p.f * (p.a + p.b)) / 2; return { 'm-ke-start': [Math.sqrt((2 * w) / p.m)], 'm-area-box': [Math.sqrt(p.v ** 2 + (2 * p.f * p.b) / p.m)], 'm-speed-root': [p.v ** 2 + (2 * w) / p.m] }; },
  make(p) {
    const { f, a, b, m, v } = p, it = ['toy truck', 'cart', 'model train car'][p.o], A1 = f * a, A2 = (f * (b - a)) / 2, w = A1 + A2, k0 = (m * v * v) / 2, t = area.solve(p), T = area.traps(p);
    const ys = f > 5 ? 2 : 1, ax = { x: [0, 7, 1], y: [0, f + ys - (f % ys), ys], xl: 'x (m)', yl: 'F (N)' }, line = [{ pts: [[0, f], [a, f], [b, 0]] }], g = (x, alt) => F('plot', { ...ax, curves: line, ...x }, alt);
    return {
      idea: 'The area under a force and position graph is the work, and that work is added to the kinetic energy.',
      simple: 'Push a cart for a few steps with all your strength, then ease off little by little. Every bit of push over every bit of floor adds some energy. The area counts all of it.',
      concepts: ['m-work', 'm-ke', 'm-force'],
      figure: g({}, 'A graph of force against position: level at first, then a straight line down to zero.'),
      stem: `${aN(m)} $${one(m)}$ kg ${it} rolls along a straight, level track. At $x = 0$ its speed is $${one(v)}$ m/s. From there, the net force on it along the track is as graphed. What is its speed at $x = ${b}$ m?`,
      hint: 'What does the area under this graph tell you? And what did it already have at the start?',
      ...ordered([
        C(MS(t), t, null, 'Work from the area, plus the energy it had, gives the final energy.', `Right. The area is $${f3(A1)} + ${f3(A2)} = ${f3(w)}$ J. It started with $${f3(k0)}$ J, so it ends with $${f3(k0 + w)}$ J. Then $v = \\sqrt{\\frac{2(${f3(k0 + w)})}{${m}}} = ${f3(t)}$ m/s.`, 'Time never came up. When you know the force by position, work and energy is the fast way.'),
        C(MS(T['m-ke-start'][0]), T['m-ke-start'][0], 'm-ke-start', 'This forgets that it was already moving.', `This is right for a start from rest. It already had $\\frac{1}{2}(${m})(${v})^2 = ${f3(k0)}$ J, and the work is added to that.`, 'Adding the speeds does not work either. Energies add, speeds do not.'),
        C(MS(T['m-area-box'][0]), T['m-area-box'][0], 'm-area-box', 'This acts as if the force stayed at its highest value.', `This uses the whole rectangle, $${f} \\times ${b} = ${f * b}$ J. But the force drops to zero after $x = ${a}$ m, so the last part is a triangle.`, 'Split an area at each corner of the graph. Then every piece is a rectangle or a triangle.'),
        C(MS(T['m-speed-root'][0]), T['m-speed-root'][0], 'm-speed-root', 'This is the speed squared. Take the square root.', `The number $${f3(t * t)}$ is $v^2$, in m²/s², and not yet a speed. The speed is its root: $\\sqrt{${f3(t * t)}} = ${f3(t)}$ m/s.`, 'Write the units next to the number. If they say m²/s², you are not done yet.'),
      ]),
      steps: [
        W('Know what the graph gives you.', 'Force times distance is work. On this graph, that is height times width: an area.', 'The force changes along the way. The area adds up every little piece of force times distance for you.', g({ shade: [[[0, f], [a, f], [b, 0]]] }, 'The whole area under the force graph is shaded.')),
        W('Find the area in two pieces.', `Rectangle: $${f} \\times ${a} = ${f3(A1)}$ J. Triangle: $\\frac{1}{2}(${b - a})(${f}) = ${f3(A2)}$ J. Total: $${f3(w)}$ J.`, `The graph has a corner at $x = ${a}$ m. Cut it there, and both pieces are shapes you know.`, g({ shade: [[[0, f], [a, f]]], guides: [[a, f]] }, 'The rectangle is shaded, and a dashed line marks where the triangle starts.')),
        W('Add the energy it already had.', `At the start $K = \\frac{1}{2}(${m})(${v})^2 = ${f3(k0)}$ J. At the end $K = ${f3(k0)} + ${f3(w)} = ${f3(k0 + w)}$ J.`, 'Work is the **change** in kinetic energy. It comes on top of what was there before.', barsOf([['start', K(k0 / (k0 + w))], ['added', ['W', w / (k0 + w), 'qf-acc']], ['end', K(1)]], 'The starting energy, the work, and the final energy.')),
        W('Turn the energy into a speed.', `$\\frac{1}{2}(${m})v^2 = ${f3(k0 + w)}$, so $v = \\sqrt{\\frac{2(${f3(k0 + w)})}{${m}}} = ${f3(t)}$ m/s.`, 'Undo the formula backward: multiply by two, divide by the mass, and take the root.'),
      ],
      check: `The force pushes forward the whole way. So the answer has to be more than the starting $${one(v)}$ m/s.`,
      see: { kind: 'work-area', params: { a: Math.min(10, f), b: 0, x: 2 }, say: 'This force fades to zero, like the end of the graph in the question. Drag the position and watch the area fill up.' },
      mistakes: [{ id: 'm-ke-start', text: '**Work is the change in energy.** Add the energy it started with.' }, { id: 'm-area-box', text: '**A slanted line makes a triangle,** not a rectangle.' }],
      more: 'If a part of the graph is below the axis, the force points backward there. That area counts as negative work, and the object slows down.',
    };
  },
};

const integral = {
  id: 'mech-l8-integral', ref: null, lesson: 8, unit: 3, topic: '3.2', concept: 'Work by a changing force', difficulty: 2, format: 'number with units',
  gold: { b: 4, c: 3, L: 2, o: 0 },
  params: (r) => ({ b: pick(r, [1, 2, 4, 5, 6]), c: pick(r, [1.5, 3, 6, 9]), L: pick(r, [2, 3, 4]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([integral.solve(p), ...Object.values(integral.traps(p)).flat()]),
  solve: (p) => p.b * p.L + (p.c * p.L ** 3) / 3,
  traps: (p) => ({ 'm-work-end-force': [(p.b + p.c * p.L ** 2) * p.L], 'm-area-triangle': [((2 * p.b + p.c * p.L ** 2) / 2) * p.L], 'm-derivative-instead': [2 * p.c * p.L] }),
  make(p) {
    const { b, c, L } = p, o = ['winch pulls a crate', 'motor pulls a cart', 'fan pushes a glider'][p.o], it = o.split(' ').pop(), t = integral.solve(p), T = integral.traps(p), top = b + c * L * L, f = (x) => b + c * x * x, cs = c === 1 ? '' : f3(c);
    const st = [1, 2, 5, 10, 20, 50].find((s) => top / s <= 6), ax = { x: [0, L + 1, 1], y: [0, Math.ceil(top / st) * st, st], xl: 'x (m)', yl: 'F (N)' }, pts = curve(f, 0, L), g = (x, alt) => F('plot', { ...ax, curves: [{ pts }], ...x }, alt);
    return {
      idea: 'When the force changes with position, add up the tiny bits of work with an integral.',
      simple: 'Imagine a hill of snow that gets deeper as you walk. Each step is harder than the one before. To know the whole effort, add up every single step.',
      concepts: ['m-work', 'm-integral', 'm-force'],
      figure: g({}, 'A graph of force against position that curves upward.'),
      stem: `A ${o} along a straight, level track. The force points along the track and depends on the position $x$ of the ${it}: $F(x) = ${b} + ${cs}x^2$, with $F$ in newtons and $x$ in meters, as graphed. How much work does this force do as the ${it} moves from $x = 0$ to $x = ${L}$ m?`,
      hint: 'The force is different at every place. Which tool adds up something that keeps changing?',
      ...ordered([
        C(J(t), t, null, 'The integral adds up the work over every bit of the path.', `Right. $W = \\int_0^{${L}} (${b} + ${cs}x^2)\\,dx = \\left[${b}x + ${f3(c / 3) === '1' ? '' : f3(c / 3)}x^3\\right]_0^{${L}} = ${f3(b * L)} + ${f3((c * L ** 3) / 3)} = ${f3(t)}$ J.`, 'Check the integral by taking its derivative. You should get the force back.'),
        C(J(T['m-work-end-force'][0]), T['m-work-end-force'][0], 'm-work-end-force', 'This uses the last force for the whole trip.', `At $x = ${L}$ m the force is $${f3(top)}$ N, but it was smaller everywhere before that. So $${f3(top)} \\times ${L}$ counts too much.`, 'On the graph this is the whole rectangle around the curve. The real area is only the part under the curve.'),
        C(J(T['m-area-triangle'][0]), T['m-area-triangle'][0], 'm-area-triangle', 'This averages the two ends, and that works only for a straight line.', `The average of $${b}$ N and $${f3(top)}$ N is right for a straight graph. This one sags below the straight line, so the real work is less.`, 'Draw a straight line between the two ends of the curve. The gap between them is the extra work this answer counts by mistake.'),
        C(J(T['m-derivative-instead'][0]), T['m-derivative-instead'][0], 'm-derivative-instead', 'This takes a derivative. Work needs an integral.', `$\\frac{dF}{dx} = ${f3(2 * c)}x$ tells how quickly the force grows. Its units are newtons per meter, not joules.`, 'Derivatives divide the units and integrals multiply them. Work is in newtons times meters, so you need an integral.'),
      ]),
      steps: [
        W('Notice that the force changes.', `It starts at $${b}$ N and reaches $${f3(top)}$ N. So $W = Fd$ does not work here.`, 'Force times distance needs one value for the force. This force has a new value at every place.', g({ dots: [[0, b], [L, top]] }, 'The force curve with its first and last value marked.')),
        W('Cut the path into thin slices.', 'Over a tiny bit $dx$, the force hardly changes. The work there is $F\\,dx$, one thin strip.', 'In a slice that thin, the simple rule is true again. That is the trick behind every integral.', g({ shade: [curve(f, L * 0.55, L * 0.68, 4)] }, 'One thin strip under the force curve is shaded.')),
        W('Add up all the slices.', `$W = \\int_0^{${L}} (${b} + ${cs}x^2)\\,dx$. This is the whole area under the curve.`, 'The integral sign is a stretched letter S, for "sum." It adds every strip from the start to the end.', g({ shade: [pts] }, 'The whole area under the curve is shaded.')),
        W('Work it out.', `$${b}x + \\frac{${f3(c)}}{3}x^3$ from $0$ to $${L}$ is $${f3(b * L)} + ${f3((c * L ** 3) / 3)} = ${f3(t)}$ J.`, 'To integrate a power, add one to the exponent and divide by the new exponent. At $x = 0$ everything is zero.'),
      ],
      check: `The answer must be between $${f3(b * L)}$ J, with the smallest force all the way, and $${f3(top * L)}$ J, with the largest.`,
      see: { kind: 'work-area', params: { a: 2, b: 10, x: 3, shape: 'curve' }, say: 'This force grows along a curve too. Drag the position and compare the shaded area with a straight line.' },
      mistakes: [{ id: 'm-work-end-force', text: '**$W = Fd$ is only for a steady force.**' }, { id: 'm-area-triangle', text: '**A curve is not a straight line,** so do not just average the ends.' }],
      more: 'In two or three dimensions it becomes $W = \\int \\vec{F}\\cdot d\\vec{r}$. You still add up tiny bits. In each one, only the force along the path counts.',
    };
  },
};

const CARS = [['car', 'wet road'], ['bicycle', 'path'], ['truck', 'highway']];
const stop = {
  id: 'mech-l8-stop', ref: null, lesson: 8, unit: 3, topic: '3.2', concept: 'Stopping distance and speed', difficulty: 2, format: 'expression',
  gold: { n: 3, o: 0 },
  params: (r) => ({ n: pick(r, [3, 4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.n ** 2,
  traps: (p) => ({ 'm-ke-linear': [p.n], 'm-times-not-power': [2 * p.n], 'm-stop-same': [1] }),
  make(p) {
    const { n } = p, [it, on] = CARS[p.o], w = NTH[n], q = n * n;
    return {
      idea: 'The stopping force has to take away all of the kinetic energy, and that grows with the square of the speed.',
      simple: 'Roll a ball slowly over grass and it stops soon. Roll it much faster and it goes much, much farther. The grass slows both the same way, but the fast one has far more energy to lose.',
      concepts: ['m-ke', 'm-work', 'm-friction'],
      figure: F('tow', { v: 'v', f: 'f', d: 'd', ghost: true }, `A ${it} with velocity v, a friction force f against it, and the stopping distance d.`),
      stem: `The driver of a ${it} brakes hard on a level ${on}. The ${it} skids to a stop with a friction force $f$ that stays the same. From a speed $v$ it stops in a distance $d$, as shown. How far does it skid if it starts braking from a speed of $${n}v$ and the friction force is the same?`.replace('The driver of a bicycle', 'The rider of a bicycle'),
      hint: 'The work done by friction has to equal all of the kinetic energy. How does that energy change?',
      ...ordered([
        C(times(q, 'd'), q, null, `It has ${q} times the energy, so it takes ${q} times the distance.`, `Right. $fd = \\frac{1}{2}mv^2$. With $${n}v$ the right side is $${n}^2 = ${q}$ times as big. The force is the same, so the distance must be $${q}$ times as big.`, 'This is why a small change in speed makes such a big change in safety. The road you need grows with the square of the speed.'),
        C(times(n, 'd'), n, 'm-ke-linear', 'This forgets that energy goes with the square of the speed.', `The ${it} does take $${n}$ times as long to stop. But it also moves $${n}$ times as fast on average. Together that makes $${n} \\times ${n} = ${q}$ times the distance.`, 'Time and distance grow differently here. The stopping time is in step with the speed, and the distance is not.'),
        C(times(2 * n, 'd'), 2 * n, 'm-times-not-power', 'This multiplies by two instead of squaring.', `Squaring $${n}$ means $${n} \\times ${n} = ${q}$. Doubling it gives $${2 * n}$, which is something else.`, 'This slip is common under time pressure. Write the multiplication out once, and it goes away.'),
        C(times(1, 'd'), 1, 'm-stop-same', 'The same force does not mean the same distance.', 'The friction takes away the same energy in each meter. A faster object has more energy to lose, so it needs more meters.', 'Think of emptying a bucket with a cup. The same cup needs longer for a bigger bucket.'),
      ]),
      steps: [
        W('Say what stopping means.', `To stop, the ${it} has to lose all of its kinetic energy. Friction takes it away by doing negative work.`, 'Energy does not vanish. The skidding tires turn it into heat, a bit for every meter.', F('tow', { v: 'v', f: 'f', d: 'd', ghost: true }, 'Friction acts against the motion over the distance d.')),
        W('Write it as an equation.', 'Energy at the start equals the work to stop it: $\\frac{1}{2}mv^2 = fd$.', 'The left side is what it has. The right side is what friction takes. At the stop, nothing is left.', barsOf([['start', K(0.85)], ['taken', LOST(0.85, 'fd')]], 'The kinetic energy at the start equals the energy taken by friction.')),
        W('Change the speed.', `$\\frac{1}{2}m(${n}v)^2 = ${q}\\cdot\\frac{1}{2}mv^2$. It has $${q}$ times the energy.`, `The $${n}$ is inside the square, so it counts twice: $${n} \\times ${n} = ${q}$.`, barsOf([['speed v', K(1 / q)], [`speed ${n}v`, K(1)]], 'The energy at the higher speed is much bigger.')),
        W('Find the new distance.', `The force $f$ has not changed. So $${q}$ times the energy needs $${q}$ times the distance: $${q}d$.`, 'Each meter takes the same amount of energy. More energy simply needs more meters.'),
      ],
      check: `Use the other way to check. The average speed is $${n}$ times as big and the time is $${n}$ times as long. Distance is speed times time.`,
      see: { kind: 'work-area', params: { a: -4, b: -4, x: 1 }, say: 'This steady force points backward. Each meter takes away the same amount of energy.' },
      mistakes: [{ id: 'm-ke-linear', text: `**${n} times the speed means ${q} times the distance.**` }, { id: 'm-stop-same', text: '**The same brakes do not mean the same distance.**' }],
      more: 'On a level road $f = \\mu_kmg$, so $d = \\frac{v^2}{2\\mu_kg}$. The mass cancels. A heavy truck and a small car skid equally far if their tires grip the same.',
    };
  },
};

// ===== Lesson 9: potential energy and its graphs ===============================================================
const SHAPES = { // what the stored energy looks like, as points
  cup: [(x) => (x / 3) ** 2, 'U starts at zero and rises, getting steeper and steeper'], line: [(x) => x / 3, 'U starts at zero and rises in a straight line'],
  level: [(x) => 1 - (1 - x / 3) ** 2, 'U starts at zero and rises, getting less and less steep'], fall: [(x) => 1 - x / 3, 'U starts high and falls in a straight line to zero'], flat: [() => 0.6, 'U has the same value at every x'],
};
const PADS = {
  soft: { F: (x) => 1 - Math.exp(-1.6 * x), say: 'rises quickly at first and then levels off', ok: 'cup', bad: { 'm-u-is-force': 'level', 'm-u-line': 'line', 'm-u-down': 'fall' }, steep: 'The force keeps growing, so $U$ has to get steeper and steeper.', now: 'small at first and larger later' },
  fade: { F: (x) => 1 - x / 3, say: 'starts large and drops steadily to zero', ok: 'level', bad: { 'm-u-is-force': 'fall', 'm-u-line': 'line', 'm-u-grow': 'cup' }, steep: 'The force keeps shrinking, so $U$ still rises but gets less and less steep.', now: 'large at first and smaller later' },
  flat: { F: () => 0.6, say: 'has the same value at every point', ok: 'line', bad: { 'm-u-is-force': 'flat', 'm-u-grow': 'cup', 'm-u-down': 'fall' }, steep: 'The force never changes, so $U$ has the same steepness everywhere: a straight line.', now: 'the same everywhere' },
};
const PADWHY = {
  'm-u-is-force': ['This copies the force graph. The force is the steepness of the energy graph, not its height.', 'The force at a point tells you how steep $U$ is there. It does not tell you how high $U$ is. Read the force, then draw that slope.', 'It is the same link as between velocity and position. A position graph does not look like its velocity graph either.'],
  'm-u-line': ['A straight line means a force that never changes.', 'The slope of a straight line is the same everywhere. But the force in the graph is different at different points, so the slope has to change too.', 'Each small squeeze stores a different amount of energy here. Equal steps in $x$ do not give equal steps in $U$.'],
  'm-u-down': ['Squeezing stores energy, so the graph has to go up.', 'You push it in, and you do work on it. That work is stored, so $U$ grows with every bit of squeeze.', 'The pushback points out of the pad, against the squeeze. Let go, and that stored energy is given back.'],
  'm-u-grow': ['A graph that gets steeper means a force that grows, and this force does not.', 'This shape belongs to an ordinary spring, where the force grows with $x$. Here the graph shows something else, so the steepness has to follow that graph.', 'Do not go by memory of a spring. Look at the force at the start and at the end, and compare the two slopes.'],
};
const pads = {
  id: 'mech-l9-pads', ref: 'm78', lesson: 9, unit: 3, topic: '3.3', concept: 'Energy graph from a force graph', difficulty: 2, format: 'graph choices',
  gold: { k: 'soft', o: 0 },
  params: (r) => ({ k: pick(r, ['soft', 'soft', 'fade', 'flat']), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: (p) => Object.fromEntries(Object.keys(PADS[p.k].bad).map((id) => [id, [id]])),
  make(p) {
    const s = PADS[p.k], [who, pad] = [['go-kart', 'foam barrier'], ['shopping cart', 'rubber pad'], ['bumper boat', 'soft cushion']][p.o], xs = [0, 0.5, 1, 1.5, 2, 2.5, 3];
    const dots = (f, y, alt, more = {}) => F('sketches', { panels: [{ y, xn: 'x', left: 70, dots: true, pts: xs.map((x) => [x, +f(x).toFixed(4)]), range: [0, 1.05], ...more }] }, alt), Uok = SHAPES[s.ok][0];
    const start = dots(s.F, 'F', `Points for the force F against the squeeze x. The force ${s.say}.`);
    return {
      idea: 'The force tells you how steep the energy graph is at each point.',
      simple: 'Squeeze a cushion and you store energy in it. If it pushes back hard, each bit of squeeze stores a lot. If it pushes back gently, each bit stores only a little.',
      concepts: ['m-pe', 'm-slope', 'm-work'],
      figure: start,
      stem: `A ${who} rolls into a ${pad} and squeezes it. Sensors record how hard the ${pad} pushes back. The points give the size of that force, $F$, for each squeeze distance $x$. All of the energy the ${pad} takes in can be given back. Which graph could show the potential energy $U$ stored at each $x$?`,
      hint: 'Where the force is big, what does that say about the steepness of $U$?',
      choices: [C(SHAPES[s.ok][1], 'ok', null, 'The steepness of the energy graph follows the size of the force.', `Right. The size of the force is the slope of $U$. The force is ${s.now}, and so is the slope of this graph.`, 'You can also see it as an area. $U$ at some point is the area under the force graph up to that point.', { figure: dots(Uok, 'U', SHAPES[s.ok][1]) }),
        ...Object.entries(s.bad).map(([id, sh]) => C(SHAPES[sh][1], id, id, ...PADWHY[id], { figure: dots(SHAPES[sh][0], 'U', SHAPES[sh][1]) }))], answer: 0,
      steps: [
        W('Read the force graph.', `The force ${s.say}.`, 'Read the graph you were given before you look at the choices. Then the wrong shapes cannot tempt you.', start),
        W('Link force and energy.', '$F = -\\frac{dU}{dx}$. So the size of the force is the **steepness** of the graph of $U$.', 'Move it in by a tiny bit, and the energy grows by force times that bit. Growth for each bit of distance is exactly what a slope is.', F('sketches', { panels: [{ y: 'F', xn: 'x', pts: curve(s.F, 0, 3), range: [0, 1.05], tags: [[1.5, 0.12, 'how big']] }, { y: 'U', xn: 'x', pts: curve(Uok, 0, 3), range: [0, 1.05], tags: [[1.9, 0.12, 'how steep']] }] }, 'The force graph next to the energy graph. The size of one is the steepness of the other.')),
        W('Decide up or down.', `Squeezing it takes work, and that work is stored. So $U$ starts at zero and goes **up**.`, `The ${pad} pushes back out, so you have to push in. The energy you put in is kept inside.`, F('bumper', { squeeze: 0.85, bumper: true, x: 'x', F: 'push' }, 'An object pushed into a pad, squeezing it by x.')),
        W('Follow the steepness.', s.steep, 'Go from left to right and ask at every point: is the force bigger or smaller than before? The slope has to do the same.', dots(Uok, 'U', `The energy graph: ${SHAPES[s.ok][1]}.`)),
      ],
      check: 'Pick the first and the last point. Compare the size of the force there with the steepness of your graph at the same places.',
      see: { kind: 'work-area', params: p.k === 'flat' ? { a: 6, b: 6, x: 2 } : p.k === 'fade' ? { a: 10, b: 0, x: 2 } : { a: 1, b: 9, x: 2 }, say: 'The shaded area is the energy stored so far. Drag slowly and watch how fast it grows.' },
      mistakes: [{ id: 'm-u-is-force', text: '**Do not copy the force graph.** Its height becomes the slope of $U$.' }, { id: 'm-u-down', text: '**Squeezing stores energy.** The graph goes up.' }],
      more: 'The minus sign in $F = -\\frac{dU}{dx}$ gives the direction. $U$ grows as it is squeezed in, so the force points back out.',
    };
  },
};

const POWS = [[3, 2], [1, 2], [5, 2], [2, 3], [5, 3], [1, 3]]; // the power of x, as [top, bottom]; 4/3 is left out on purpose
const xp = (a, b) => (b === 1 ? (a === 1 ? '' : `^{${a}}`) : `^{${a}/${b}}`);
const stretchy = {
  id: 'mech-l9-strap', ref: 'm79', lesson: 9, unit: 3, topic: '3.3', concept: 'Energy from a force formula', difficulty: 2, format: 'expression',
  gold: { i: 0, o: 0 },
  params: (r) => ({ i: pick(r, [0, 1, 2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => { const n = POWS[p.i][0] / POWS[p.i][1]; return 1.7 ** (n + 1) / (n + 1); }, // with b = 1 and L = 1.7
  traps: (p) => { const n = POWS[p.i][0] / POWS[p.i][1]; return { 'm-spring-formula': [1.7 ** 2 / 2], 'm-square-force': [1.7 ** (2 * n) / 2], 'm-derivative-instead': [n * 1.7 ** (n - 1)] }; },
  make(p) {
    const [a, b] = POWS[p.i], n = a / b, it = ['bungee strap', 'fitness band', 'rubber cord'][p.o], T = stretchy.traps(p), coef = fr(b, a + b), red = (q) => { const g = (x, y) => (y ? g(y, x % y) : x), d = g(q[0], q[1]); return [q[0] / d, q[1] / d]; }, dbl = red([2 * a, b]), less = red([Math.abs(a - b), b]);
    const ok = `$${coef}bL${xp(a + b, b)}$`, f = (x) => x ** n, top = 3 ** n, g = (x, alt) => F('sketches', { panels: [{ y: 'F', xn: 'x', left: 70, pts: curve(f, 0, 3, 24), range: [0, top * 1.05], ...x }] }, alt);
    const pl = (x, alt) => F('plot', { x: [0, 4, 1], y: [0, 4, 1], blank: true, xl: 'x', yl: 'F', curves: [{ pts: curve((u) => 3.6 * (u / 3) ** n, 0, 3, 24) }], ...x }, alt), area2 = curve((u) => 3.6 * (u / 3) ** n, 0, 3, 24);
    const der = less[0] === 0 ? '' : a < b ? `L^{-${less[0]}/${less[1]}}` : `L${xp(...less)}`;
    return {
      idea: 'Stored energy is the integral of the force, so raise the power by one and divide by the new power.',
      simple: 'Stretch a rubber band a little bit at a time. Each bit takes some work, and all of it is kept in the band. Add up all the bits and you have the stored energy.',
      concepts: ['m-pe', 'm-integral', 'm-spring'],
      figure: F('tow', { F: 'F', deg: 0, d: 'L', ghost: true }, `The end of a ${it} pulled out by a distance L with a force F.`),
      stem: `A ${it} does not behave like an ideal spring. When its end is pulled out by a distance $x$, it pulls back with a force $F = -bx${xp(a, b)}$, where $b$ is a positive constant. Someone holds it stretched by a distance $L$. Which expression gives the energy stored in the ${it}? Take the energy to be zero when it is relaxed.`,
      hint: 'The formula $\\frac{1}{2}kx^2$ is for ideal springs only. Where does it come from?',
      choices: [
        C(ok, stretchy.solve(p), null, 'Add one to the power, then divide by the new power.', `Right. $U = \\int_0^L bx${xp(a, b)}\\,dx$. The power goes from $${fr(a, b)}$ to $${fr(a + b, b)}$. Dividing by $${fr(a + b, b)}$ is the same as multiplying by $${coef}$.`, 'The minus sign is gone because you pull against the force. Your work is positive, and it is stored.'),
        C('$\\frac{1}{2}bL^2$', T['m-spring-formula'][0], 'm-spring-formula', 'This is the formula for an ideal spring, and this is not one.', `$\\frac{1}{2}kx^2$ comes from integrating $kx$, with a power of one. Here the power is $${fr(a, b)}$, so the integral gives something else.`, 'Formulas for special cases are handy, but check that your case fits. An ideal spring has a force in step with the stretch.'),
        C(`$\\frac{1}{2}bL${xp(...dbl)}$`, T['m-square-force'][0], 'm-square-force', 'This squares the force part, as if every energy were one half of a square.', `Squaring $x${xp(a, b)}$ doubles the power to $${fr(2 * a, b)}$. Integrating adds one to the power instead, so you get $${fr(a + b, b)}$.`, 'For an ideal spring both ways give a power of two. That is why this slip is easy to miss.'),
        C(`$${fr(a, b)}b${der}$`, T['m-derivative-instead'][0], 'm-derivative-instead', 'This is the derivative of the force. Energy needs the integral.', `Taking a derivative lowers the power by one. Force is the slope of $U$, so to go back from force to energy you have to integrate.`, 'Check the units. Force times distance is energy, so the answer needs one more factor of length than the force has.'),
      ], answer: 0,
      steps: [
        W('Check which kind of spring it is.', `An ideal spring has $F = -kx$. Here $x$ has the power $${fr(a, b)}$, so you cannot use $\\frac{1}{2}kx^2$.`, 'That famous formula was worked out for one kind of force only. For any other force, work it out from the start.', g({ pts2: [[0, 0], [3, top]] }, 'The force of the strap as a curve, with a dashed straight line for an ideal spring.')),
        W('Think of the work you do.', 'To stretch it, you pull with the same size of force the other way. Over a tiny bit $dx$ you do work $bx' + xp(a, b) + '\\,dx$.', 'It pulls back, so you have to pull out. All of your work is stored, because it can all be given back.', pl({ shade: [area2.slice(13, 16)] }, 'One thin strip under the force curve.')),
        W('Add up all the bits.', `$U = \\int_0^L bx${xp(a, b)}\\,dx$. This is the area under the force graph.`, 'It starts relaxed, at $0$, and ends at $L$. So those are the limits of the integral.', pl({ shade: [area2] }, 'The whole area under the force curve.')),
        W('Do the integral.', `The power becomes $${fr(a, b)} + 1 = ${fr(a + b, b)}$. Divide by it: $U = ${coef}bL${xp(a + b, b)}$.`, `Dividing by a fraction means multiplying by it upside down. So $${fr(a + b, b)}$ turns into $${coef}$.`),
      ],
      check: `Take the derivative of your answer with respect to $L$. You should get the size of the force, $bL${xp(a, b)}$.`,
      see: { kind: 'work-area', params: { a: 0, b: 9, x: 3, shape: 'curve' }, say: 'The area under the curve is the stored energy. Drag the position and watch it build up.' },
      mistakes: [{ id: 'm-spring-formula', text: '**$\\frac{1}{2}kx^2$ is only for $F = -kx$.**' }, { id: 'm-derivative-instead', text: '**From force to energy you integrate.**' }],
      more: 'In general, for a force of size $bx^n$ the stored energy is $\\frac{b}{n + 1}x^{n + 1}$. Put in $n = 1$ and you get $\\frac{1}{2}bx^2$, the ideal spring.',
    };
  },
};

const slopeU = {
  id: 'mech-l9-slope', ref: null, lesson: 9, unit: 3, topic: '3.3', concept: 'Force from an energy formula', difficulty: 2, format: 'number with units',
  gold: { a: 1, b: 6, x: 2, o: 0 },
  params: (r) => ({ a: pick(r, [1, 2, 3]), b: pick(r, [4, 5, 6, 8, 9, 10]), x: pick(r, [1, 2, 3]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const v = [slopeU.solve(p), ...Object.values(slopeU.traps(p)).flat()]; return distinct(v) && v.every((q) => q !== 0) && Math.abs(v[0]) < 80; },
  solve: (p) => p.b - 3 * p.a * p.x ** 2,
  traps: (p) => ({ 'm-force-sign': [3 * p.a * p.x ** 2 - p.b], 'm-force-value': [p.b - p.a * p.x ** 2], 'm-lost-term': [-3 * p.a * p.x ** 2] }),
  make(p) {
    const { a, b, x } = p, it = ['bead on a wire', 'small magnet on a track', 'glider on an air track'][p.o], s = it.split(' on ')[0], t = slopeU.solve(p), T = slopeU.traps(p), as = a === 1 ? '' : a, d = 3 * a, f = (u) => a * u ** 3 - b * u, N = (v) => `$${f3(v)}$ N`, sl = -t;
    const hi = Math.max(x + 1, Math.ceil(Math.sqrt(b / a)) + 1), pts = curve(f, 0, hi, 30), lo = Math.min(...pts.map((q) => q[1])), top = Math.max(f(hi), 5), st = [5, 10, 20, 50, 100].find((q) => (top - lo) / q <= 6), ax = { x: [0, hi, 1], y: [Math.floor(lo / st) * st, Math.ceil(top / st) * st, st], xl: 'x (m)', yl: 'U (J)', curves: [{ pts }] };
    const g = (m, alt) => F('plot', { ...ax, ...m }, alt), tan = [[x - 0.6, f(x) - 0.6 * sl], [x + 0.6, f(x) + 0.6 * sl]].map(([u, v]) => [u, Math.max(ax.y[0], Math.min(ax.y[1], v))]);
    return {
      idea: 'The force is minus the slope of the potential energy, so it points downhill on the graph.',
      simple: 'Put a marble on a hilly track. It always starts to roll downhill, and on a steeper part it is pushed harder. An energy graph works like that track.',
      concepts: ['m-pe', 'm-derivative', 'm-slope'],
      figure: g({ dots: [[x, f(x)]] }, 'A graph of potential energy against position that dips into a valley and then climbs. One point is marked.'),
      stem: `The potential energy of a ${it} depends on its position $x$ along a line: $U(x) = ${as}x^3 - ${b}x$, with $U$ in joules and $x$ in meters, as graphed. What is the force on the ${s} along the line at $x = ${x}$ m, marked by the dot? A positive answer means toward larger $x$.`,
      hint: 'How are force and the slope of $U$ connected? Watch the sign.',
      ...ordered([
        C(N(t), t, null, 'The force is minus the derivative of the energy.', `Right. $\\frac{dU}{dx} = ${d}x^2 - ${b}$. At $x = ${x}$ this is $${f3(sl)}$. The force is minus that: $${f3(t)}$ N.`, `Check the graph at the dot. It slopes ${sl > 0 ? 'up to the right, so downhill is to the left' : 'down to the right, so downhill is to the right'}. The sign fits.`),
        C(N(-t), -t, 'm-force-sign', 'This is the slope itself. The minus sign is missing.', `$\\frac{dU}{dx} = ${f3(sl)}$ is how steep the graph is. The force points the other way, toward lower energy: $F = -\\frac{dU}{dx} = ${f3(t)}$ N.`, `The size is right, but the direction is backward. This force would push the ${s} uphill, and things never roll uphill by themselves.`),
        C(N(T['m-force-value'][0]), T['m-force-value'][0], 'm-force-value', 'This divides the energy by the position. The force is the slope, not that.', `$-\\frac{U}{x}$ at $x = ${x}$ gives $${f3(T['m-force-value'][0])}$ N. That would be right only for a straight line through zero. This graph is curved, so use the derivative.`, 'Height divided by distance gives an average steepness from zero. The force depends on the steepness right at the dot.'),
        C(N(T['m-lost-term'][0]), T['m-lost-term'][0], 'm-lost-term', `The term with a plain x was lost in the derivative.`, `The derivative of $-${b}x$ is $-${b}$, not zero. With the minus sign in front of the slope, it becomes $+${b}$ in the force.`, 'Only a number with no $x$ next to it disappears in a derivative. Every term with an $x$ leaves something behind.'),
      ]),
      steps: [
        W('Know the link.', '$F = -\\frac{dU}{dx}$. The force is minus the slope of the energy graph.', 'Slide a little way downhill and the energy drops. The force is what does that work, so it points to lower energy.', g({ dots: [[x, f(x)]] }, 'The energy graph with the point marked.')),
        W('Take the derivative.', `$\\frac{dU}{dx} = ${d}x^2 - ${b}$.`, `The derivative gives the slope at every place at once. The power comes down in front: $x^3$ turns into $3x^2$.`, g({ curves: [{ pts }, { pts: tan, cls: 'qf-neg' }], dots: [[x, f(x)]] }, 'The energy graph with a straight line that touches it at the marked point.')),
        W('Put in the position.', `At $x = ${x}$: $${d}(${x})^2 - ${b} = ${f3(d * x * x)} - ${b} = ${f3(sl)}$ J/m.`, `Put the number in only now. Doing it before the derivative would turn $U$ into one plain number with no slope.`, g({ curves: [{ pts }, { pts: tan, cls: 'qf-neg' }], marks: [[x, f(x), `slope ${f3(sl).replace('-', '−')}`, ...(f(x) < 0 && -f(x) / (ax.y[1] - ax.y[0]) < 0.2 ? ['middle', true] : [x > hi / 2 ? 'end' : 'start'])]] }, 'The marked point with the value of its slope.')),
        W('Flip the sign.', `$F = -(${f3(sl)}) = ${f3(t)}$ N. It points toward ${t > 0 ? 'larger' : 'smaller'} $x$.`, 'A joule per meter is a newton, so the units work out. The minus sign turns "uphill" into "downhill."'),
      ],
      check: 'Picture a ball at the dot on the graph. Which way would it roll? The sign of the force has to match.',
      see: { kind: 'energy-valley', params: { shape: 'valley', E: 6, x: x > 2 ? 4 : 3 }, say: 'Drag the ball along the curve. The force arrow always points downhill, and it grows where the curve is steep.' },
      mistakes: [{ id: 'm-force-sign', text: '**Do not lose the minus sign.** The force points downhill.' }, { id: 'm-force-value', text: '**The force is the slope,** not the height divided by $x$.' }],
      more: `Where the slope is zero, the force is zero. Here that is at $x = \\sqrt{\\frac{${b}}{${d}}} = ${f3(Math.sqrt(b / d))}$ m, the bottom of the valley. It is a point of stable equilibrium.`,
    };
  },
};

const valley = {
  id: 'mech-l9-valley', ref: null, lesson: 9, unit: 3, topic: '3.3', concept: 'Top speed from an energy graph', difficulty: 2, format: 'number with units',
  gold: { m: 2, u: 2, E: 11, c: 3, o: 0 },
  params: (r) => ({ m: pick(r, [0.5, 1, 2, 4]), u: pick(r, [1, 2, 3, 4]), E: pick(r, [6, 8, 9, 10, 11, 12]), c: pick(r, [2, 3, 4]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.E - p.u >= 4 && distinct([valley.solve(p), ...Object.values(valley.traps(p)).flat()]),
  solve: (p) => Math.sqrt((2 * (p.E - p.u)) / p.m),
  traps: (p) => ({ 'm-valley-total': [Math.sqrt((2 * p.E) / p.m)], 'm-speed-root': [(2 * (p.E - p.u)) / p.m], 'm-ke-half': [Math.sqrt((p.E - p.u) / p.m)] }),
  make(p) {
    const { m, u, E, c } = p, it = ['block', 'glider', 'bead'][p.o], t = valley.solve(p), T = valley.traps(p), kk = (E - u) / 2.2 ** 2 * 1.15, f = (x) => u + kk * (x - c) ** 2, r = Math.sqrt(13 / kk), a0 = Math.max(0, c - Math.sqrt((13.6 - u) / kk)), b0 = Math.min(7, c + Math.sqrt((13.6 - u) / kk)), pts = curve(f, a0, b0, 30), tr = Math.sqrt((E - u) / kk);
    const g = (x, alt) => F('plot', { x: [0, 7, 1], y: [0, 14, 2], xl: 'x (m)', yl: 'U (J)', curves: [{ pts }, { pts: [[0, E], [7, E]], dash: true, cls: 'qf-pos' }], ...x }, alt);
    return {
      idea: 'Kinetic energy is the gap between the total energy and the potential energy, so it is biggest at the lowest point.',
      simple: 'A skateboarder rolls back and forth in a bowl. Near the edges they slow down and stop. At the very bottom they are fastest.',
      concepts: ['m-pe', 'm-ke', 'm-conserve', 'm-turning'],
      figure: g({ marks: [[c === 4 ? 1 : 6, E, 'E', 'middle']] }, 'A valley-shaped graph of potential energy, with a dashed level line E for the total energy.'),
      stem: `${aN(m)} $${one(m)}$ kg ${it} moves back and forth along the $x$-axis. The graph shows its potential energy $U$ at each position. The dashed line $E$ is its total mechanical energy, $${E}$ J. The lowest value of $U$ is $${u}$ J. What is the greatest speed of the ${it}?`,
      hint: 'Where is the gap between the dashed line and the curve the largest? What does that gap stand for?',
      ...ordered([
        C(MS(t), t, null, 'The biggest gap is at the bottom, and that gap is the kinetic energy.', `Right. $K = E - U = ${E} - ${u} = ${E - u}$ J at the bottom. Then $v = \\sqrt{\\frac{2(${E - u})}{${f3(m)}}} = ${f3(t)}$ m/s.`, 'You did not need to know what makes this energy. It could be springs, magnets or gravity. The graph is enough.'),
        C(MS(T['m-valley-total'][0]), T['m-valley-total'][0], 'm-valley-total', 'This uses all of the energy, but some is still stored at the bottom.', `The bottom of the curve is at $${u}$ J, not at zero. So only $${E} - ${u} = ${E - u}$ J is kinetic there.`, 'Many textbook valleys touch zero, and this one does not. Always read the value at the lowest point.'),
        C(MS(T['m-speed-root'][0]), T['m-speed-root'][0], 'm-speed-root', 'This is the speed squared. Take the square root.', `$\\frac{2K}{m} = ${f3(t * t)}$ is $v^2$. The speed is its square root, $${f3(t)}$ m/s.`, 'Put it back into the energy formula to check. With this speed, the kinetic energy would be far bigger than the gap.'),
        C(MS(T['m-ke-half'][0]), T['m-ke-half'][0], 'm-ke-half', 'The one half in the energy formula is missing.', `This sets $mv^2 = ${E - u}$. With $\\frac{1}{2}mv^2 = ${E - u}$, you multiply by two before you take the root.`, 'Put the answer back in to test it. Half of the mass times the speed squared has to give the gap again.'),
      ]),
      steps: [
        W('Read the two lines.', `The curve is the stored energy $U$. The dashed line is the total, $E = ${E}$ J, and it never changes.`, 'No friction takes energy away. So the total stays the same at every position, and its line is level.', g({ marks: [[c === 4 ? 1 : 6, E, 'E', 'middle']] }, 'The energy valley with the dashed line for the total energy.')),
        W('See the kinetic energy as a gap.', '$K = E - U$. It is the distance from the curve up to the dashed line.', 'The total is shared between two pockets. Whatever is not stored has to be motion.', g({ curves: [{ pts }, { pts: [[0, E], [7, E]], dash: true, cls: 'qf-pos' }, { pts: [[c, u], [c, E]], cls: 'qf-net' }], dots: [[c, u], [c, E]] }, 'A line from the bottom of the valley up to the dashed line shows the largest gap.')),
        W('Find the biggest gap.', `It is at the bottom, $x = ${c}$ m: $K = ${E} - ${u} = ${E - u}$ J.`, 'The lowest stored energy leaves the most for motion. At the two turning points the gap is zero, so it stops there.', g({ curves: [{ pts }, { pts: [[0, E], [7, E]], dash: true, cls: 'qf-pos' }], dots: [[c, u], ...[c - tr, c + tr].filter((q) => q >= a0 && q <= b0).map((q) => [q, E])] }, 'The bottom of the valley and the turning points are marked.')),
        W('Turn it into a speed.', `$\\frac{1}{2}mv^2 = ${E - u}$, so $v = \\sqrt{\\frac{2(${E - u})}{${f3(m)}}} = ${f3(t)}$ m/s.`, 'Multiply by two, divide by the mass, and take the root. That undoes the formula step by step.'),
      ],
      check: `Put your speed back: $\\frac{1}{2}(${f3(m)})(${f3(t)})^2$ should give about $${E - u}$ J, the gap in the graph.`,
      see: { kind: 'energy-valley', params: { shape: 'valley', E: 6, x: 3 }, say: 'Drag the ball to the bottom and watch the gap. Then raise the total energy and see where it can go.' },
      mistakes: [{ id: 'm-valley-total', text: '**The bottom of the valley may not be at zero.** Read the graph.' }, { id: 'm-ke-half', text: '**Keep the one half** in the kinetic energy.' }],
      more: `The ${it} can never be where the curve is above the dashed line. It would need negative kinetic energy there, and that is not possible.`,
    };
  },
};

const HILLY = (x) => 2 + 1.5 * Math.cos((x - 1) * 1.257), PT = { P: 1, Q: 2.25, R: 3.5, S: 4.75 }; // a hilltop at P, a valley at R
const ASKS = {
  stable: { q: (o) => `At which labeled point is the ${o} in stable equilibrium?`, ok: 'R', bad: { P: 'm-eq-swap', Q: 'm-eq-slope', S: 'm-eq-slope' }, idea: 'Stable equilibrium is at the bottom of a valley in the energy graph.', last: 'Nudge it away from R and the force points back to R. So R is stable.', hint: 'Where is the graph flat? And where would a ball roll back after a small push?' },
  unstable: { q: (o) => `At which labeled point is the ${o} in unstable equilibrium?`, ok: 'P', bad: { R: 'm-eq-swap', Q: 'm-eq-slope', S: 'm-eq-slope' }, idea: 'Unstable equilibrium is at the top of a hill in the energy graph.', last: 'Nudge it away from P and the force pushes it farther away. So P is unstable.', hint: 'Where is the graph flat? And where would a ball roll away after a small push?' },
  right: { q: (o) => `At which labeled point does the force on the ${o} point to the right, toward larger $x$?`, ok: 'Q', bad: { S: 'm-force-uphill', P: 'm-force-flat', R: 'm-force-flat' }, idea: 'The force points downhill on the energy graph.', last: 'Downhill is to the right only at Q. So the force points to the right there.', hint: 'Imagine a ball on the curve. Which way would it roll at each point?' },
  left: { q: (o) => `At which labeled point does the force on the ${o} point to the left, toward smaller $x$?`, ok: 'S', bad: { Q: 'm-force-uphill', P: 'm-force-flat', R: 'm-force-flat' }, idea: 'The force points downhill on the energy graph.', last: 'Downhill is to the left only at S. So the force points to the left there.', hint: 'Imagine a ball on the curve. Which way would it roll at each point?' },
};
const PTWHY = {
  P: ['a hilltop', 'The graph is flat at P, so the force is zero there. It is the top of a hill, so a small push sends it rolling away.'], Q: ['a slope that goes down to the right', 'The graph goes down to the right at Q. So the force is not zero, and it points to the right.'],
  R: ['the bottom of a valley', 'The graph is flat at R, so the force is zero there. It is the bottom of a valley, so after a small push it comes back.'], S: ['a slope that goes up to the right', 'The graph goes up to the right at S. Downhill is to the left, so the force points to the left.'],
};
const points = {
  id: 'mech-l9-points', ref: null, lesson: 9, unit: 3, topic: '3.3', concept: 'Force and equilibrium on an energy graph', difficulty: 2, format: 'point on a graph',
  gold: { k: 'right', o: 0 },
  params: (r) => ({ k: pick(r, Object.keys(ASKS)), o: pick(r, [0, 1, 2]) }),
  solve: (p) => ASKS[p.k].ok,
  traps: (p) => { const t = {}; for (const [pt, id] of Object.entries(ASKS[p.k].bad)) (t[id] ||= []).push(pt); return t; },
  make(p) {
    const s = ASKS[p.k], o = ['particle', 'bead', 'small cart'][p.o], eq = p.k === 'stable' || p.k === 'unstable', pts = curve(HILLY, 0, 6, 40);
    const g = (x, alt) => F('plot', { x: [0, 6, 1], y: [0, 4, 1], blank: true, xl: 'x', yl: 'U', curves: [{ pts }], marks: Object.entries(PT).map(([n, x]) => [x, HILLY(x), n, n === 'Q' ? 'start' : n === 'S' ? 'end' : 'middle']), ...x }, alt), only = (ns) => ns.map((n) => [PT[n], HILLY(PT[n]), n, n === 'Q' ? 'start' : n === 'S' ? 'end' : 'middle']);
    const no = { 'm-eq-swap': 'It is flat there, but it is the other kind of balance.', 'm-eq-slope': 'The graph is not flat there, so the forces are not balanced.', 'm-force-uphill': 'The force there points the other way, downhill.', 'm-force-flat': 'The graph is flat there, so there is no force at all.' };
    return {
      idea: s.idea,
      simple: 'Pretend the graph is a hilly track and put a marble on it. On a slope it rolls down. At the bottom of a valley it stays, and on a hilltop it can just barely balance.',
      concepts: ['m-pe', 'm-equilibrium', 'm-slope'],
      figure: g({}, 'A graph of potential energy with a hilltop at P, a slope at Q, a valley at R and a slope at S.'),
      stem: `The graph shows the potential energy $U$ of a ${o} at each position $x$ on a line. No other force acts on it along the line. Four points are labeled $P$, $Q$, $R$ and $S$. ${s.q(o)}`,
      hint: s.hint,
      choices: ['P', 'Q', 'R', 'S'].map((n) => C(`Point ${n}`, n, n === s.ok ? null : s.bad[n], n === s.ok ? `Point ${n} is ${PTWHY[n][0]}.` : no[s.bad[n]], `${n === s.ok ? 'Right. ' : ''}${PTWHY[n][1]}`, n === 'P' || n === 'R' ? 'A flat spot means zero slope, and zero slope means zero force. Look at the curve on both sides to see which kind of balance it is.' : 'The steepness gives the size of the force, and downhill gives its direction. The height of the point on the graph does not matter.')), answer: ['P', 'Q', 'R', 'S'].indexOf(s.ok), ordered: true,
      steps: [
        W('Picture a marble on the graph.', 'The curve is the track. The force always points **downhill**.', 'This works because $F = -\\frac{dU}{dx}$. The minus sign means the force points to lower energy, just like rolling down.', g({}, 'The energy graph with all four points.')),
        W('Find the flat spots.', 'The curve is flat at P and at R. The force is zero at both.', 'No slope means nothing pushes it either way. A place with no net force is called equilibrium.', g({ marks: only(['P', 'R']) }, 'Only the two flat points P and R are marked.')),
        W('Look at the slopes.', 'At Q, downhill is to the right. At S, downhill is to the left.', 'Put your finger on the curve and let it slide down. The way it goes is the direction of the force.', g({ marks: only(['Q', 'S']) }, 'Only the two points on the slopes, Q and S, are marked.')),
        W(eq ? 'Give it a small push.' : 'Answer the question.', s.last, eq ? 'Equilibrium comes in two kinds. After a small push, a stable one comes back and an unstable one runs away.' : 'The question asks only for a direction. How high the point is on the graph makes no difference.', g({ marks: only([s.ok]) }, `Only point ${s.ok} is marked.`)),
      ],
      check: 'Put a real marble on a track like this in your mind, at the point you chose. Does it do what the question says?',
      see: { kind: 'energy-valley', params: { shape: 'hill', E: 7, x: 2 }, say: 'Drag the ball past a hilltop and a valley. The force arrow disappears at both and flips its direction.' },
      mistakes: eq ? [{ id: 'm-eq-swap', text: '**Valley: stable. Hilltop: unstable.**' }, { id: 'm-eq-slope', text: '**Equilibrium needs a flat spot.**' }] : [{ id: 'm-force-uphill', text: '**The force points downhill,** to lower energy.' }, { id: 'm-force-flat', text: '**Flat means no force,** even at the highest point.' }],
      more: 'With calculus: at a flat spot $\\frac{dU}{dx} = 0$. If $\\frac{d^2U}{dx^2}$ is positive, the curve is shaped like a cup and the point is stable. If it is negative, it is unstable.',
    };
  },
};

const raise = {
  id: 'mech-l9-raise', ref: null, lesson: 9, unit: 3, topic: '3.3', concept: 'Gravitational energy far from a planet', difficulty: 3, format: 'expression',
  gold: { k: 2, o: 0 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.k / (p.k + 1),
  traps: (p) => ({ 'm-mgh-far': [p.k], 'm-grav-one-end': [1 / (p.k + 1)], 'm-height-not-radius': [1 - 1 / p.k] }),
  make(p) {
    const { k } = p, n = k + 1, it = ['probe', 'satellite', 'space telescope'][p.o], pr = Math.min(62, 250 / n), tx = (a, b) => `$${a === b ? '' : a % b ? '' : a / b}\\frac{GMm}{R}$`, q = (a, b) => (b === 1 ? `$\\frac{${a === 1 ? '' : a}GMm}{R}$` : `$\\frac{${a === 1 ? '' : a}GMm}{${b}R}$`);
    const g = (x, alt) => F('planet', { R: 'R', h: `${k}R`, pr, hpx: k * pr, ...x }, alt), Ug = (x) => 1 - 1 / x, pl = (x, alt) => F('sketches', { panels: [{ y: 'U', xn: 'r', left: 70, pts: curve((u) => -1 / (u + 0.45), 0, 5, 30), range: [-2.3, 0.15], ...x }] }, alt);
    return {
      idea: 'Far from a planet, find the energy at both distances from the center and subtract.',
      simple: 'Climbing away from a planet is like climbing out of a deep pit. It is steep at the bottom and gets easier near the top. So the far part of the climb costs less.',
      concepts: ['m-pe', 'm-gravitation'],
      figure: g({}, `A planet of radius R with a point at a height of ${k} R above the surface.`),
      stem: `A planet has mass $M$ and radius $R$. A ${it} of mass $m$ is moved from the surface to a height of $${k}R$ above the surface, as shown. By how much does the gravitational potential energy of the planet and the ${it} increase?`,
      hint: 'Can you use $mgh$ when the height is bigger than the planet? Measure both distances from the center.',
      choices: [
        C(q(k, n), k / n, null, 'The energy at the end minus the energy at the start, both measured from the center.', `Right. $\\Delta U = -\\frac{GMm}{${n}R} - \\left(-\\frac{GMm}{R}\\right) = \\frac{GMm}{R}\\left(1 - \\frac{1}{${n}}\\right) = \\frac{${k}GMm}{${n}R}$.`, 'Even a trip to infinity costs only $\\frac{GMm}{R}$. So this answer has to be less than that.'),
        C(q(k, 1), k, 'm-mgh-far', 'This is mgh. It treats gravity as equally strong all the way up.', `With $g = \\frac{GM}{R^2}$, $mgh$ gives $m\\frac{GM}{R^2}(${k}R) = \\frac{${k}GMm}{R}$. But gravity gets much weaker on the way, so the real cost is lower.`, 'The formula $mgh$ is fine for a ladder, a mountain or an airplane. There the height is tiny next to the radius.'),
        C(q(1, n), 1 / n, 'm-grav-one-end', 'This is the size of the energy at the end only.', `$\\frac{GMm}{${n}R}$ is the size of $U$ at the final distance. The question asks for a change, so you also need $U$ at the surface.`, `Try an extreme case. Going farther away would make this number smaller. But a longer climb has to cost more.`),
        C(k === 2 ? '$\\frac{GMm}{2R}$' : q(k - 1, k), 1 - 1 / k, 'm-height-not-radius', 'This uses the height as the distance to the center.', `At a height of $${k}R$, the distance to the center is $R + ${k}R = ${n}R$. This answer uses $${k}R$ and forgets the radius of the planet.`, 'The $r$ in $-\\frac{GMm}{r}$ always starts at the center. On the surface it is already $R$, not zero.'),
      ], answer: 0,
      steps: [
        W('Decide which formula fits.', `The height $${k}R$ is bigger than the planet. So $mgh$ does not work, and you need $U = -\\frac{GMm}{r}$.`, `$mgh$ is built on a gravity that never changes. This far up, gravity is only $\\frac{1}{${n * n}}$ as strong as on the surface.`, g({}, 'The planet and the height, drawn to the same scale.')),
        W('Measure from the center.', `Start: $r = R$. End: $r = R + ${k}R = ${n}R$.`, 'Gravity pulls toward the center, as if the whole planet were there. So that is where the distance starts.', g({ sum: `${n}R` }, `The distance from the center to the end point is ${n} R.`)),
        W('Find the energy at both places.', `At the surface: $-\\frac{GMm}{R}$. Up there: $-\\frac{GMm}{${n}R}$.`, 'The minus sign says that it is stuck in a pit. Zero is at the top of the pit, infinitely far away.', pl({ at: [] }, 'The potential energy against distance: a deep pit that climbs toward zero.')),
        W('Subtract.', `End minus start: $\\frac{GMm}{R}\\left(1 - \\frac{1}{${n}}\\right) = \\frac{${k}GMm}{${n}R}$.`, 'Taking away a negative number means adding it. The result is positive, because it climbed out of part of the pit.'),
      ],
      check: 'The answer has to be positive, and less than $\\frac{GMm}{R}$. That is the cost of leaving the planet forever.',
      mistakes: [{ id: 'm-mgh-far', text: '**Use $mgh$ only near the ground.**' }, { id: 'm-height-not-radius', text: '**Add the radius to the height** before you use $r$.' }],
      more: 'To leave the planet forever, an object needs a kinetic energy of $\\frac{GMm}{R}$ at the surface. That gives the escape speed, $v = \\sqrt{\\frac{2GM}{R}}$.',
    };
  },
};

export const MECH_L8 = [total, again, slant, jobs, area, integral, stop].map(withIdeas);
export const MECH_L9 = [pads, stretchy, slopeU, valley, points, raise].map(withIdeas);
