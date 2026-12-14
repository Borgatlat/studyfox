// AP Physics C: Mechanics, Unit 6 question templates for lesson 18 (angular momentum). Lesson 17 is in unit6.js, lesson 19 in
// unit6-rolling.js, lesson 20 in unit6-orbits.js. Same shape as js/content/em/templates.js, with the full explanation. All of these are
// StudyFox's own questions. DOM-free.
import { pick, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, one, withIdeas } from './unit2.js';
import { W, barsOf } from './unit3.js';
import { mixed } from './unit5-twostep.js';
import { factor } from './unit6.js';

const RS = (x) => `$${f3(x)}$ rad/s`, LU = (x) => `$${f3(x)}\\ \\text{kg·m}^2/\\text{s}$`, Up = (s) => s[0].toUpperCase() + s.slice(1);
const L = (v, t = 'L') => [t, v, 'qf-acc2'], KE = (v, t = 'K') => [t, v, 'qf-net'];

// ===== Lesson 18: angular momentum ===============================================================================
const PASSERS = [['skater', 'skater', 'pole'], ['drone', 'drone', 'tree'], ['bike rider', 'rider', 'lamppost']];
const line = {
  id: 'mech-l18-line', ref: null, lesson: 18, unit: 6, topic: '6.3', concept: 'Angular momentum on a straight path', difficulty: 2, format: 'number with units',
  gold: { m: 50, v: 4, t: [3, 4, 5], o: 0 },
  params: (r) => ({ m: pick(r, [2, 4, 5, 40, 50, 60]), v: pick(r, [2, 3, 4, 5, 6]), t: pick(r, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => (p.o === 1 ? p.m < 10 : p.m > 10),
  solve: (p) => p.m * p.v * p.t[0],
  traps: (p) => ({ 'm-L-full-r': [p.m * p.v * p.t[2]], 'm-L-along': [p.m * p.v * p.t[1]], 'm-L-line-zero': [0] }),
  make(p) {
    const { m, v } = p, [d, s, r] = p.t, [full, it, post] = PASSERS[p.o], x = line.solve(p), at = 0.45 + (0.45 * s) / Math.max(s, d), N = { O: 'P', d: `${d}.0 m`, r: `${r}.0 m`, v: `${one(v)} m/s` };
    const g = (more, alt) => F('passby', { at, names: N, ...more }, alt);
    return {
      idea: 'Even something on a straight path has angular momentum about a point. Only its closest distance to the point counts.',
      simple: `Stand by a road and watch a ${it} go by. You have to turn your head to follow. So from where you stand, the ${it} does turn a little. The farther away the road is, the bigger the arm of that motion.`,
      concepts: ['m-angmom', 'm-momentum', 'm-vector'],
      figure: g({}, `Seen from above: a ${it} moves in a straight line past a ${post} at P. The closest distance is ${d} meters, and the distance right now is ${r} meters.`),
      stem: `A ${full} of mass $${one(m)}$ kg moves in a straight line at a steady $${one(v)}$ m/s past a ${post} $P$, as seen from above. The line passes the ${post} at a closest distance of $${d}.0$ m. Right now the ${it} is $${r}.0$ m away from the ${post}. What is the size of the angular momentum of the ${it} about $P$ at this moment?`,
      hint: 'Only the part of the distance that is perpendicular to the velocity counts.',
      ...mixed([
        C(LU(x), x, null, 'Mass times speed times the closest distance of the line.', `Right. $L = mvr\\sin\\theta$, and $r\\sin\\theta$ is the closest distance of $${d}.0$ m. So $L = (${m})(${v})(${d}) = ${f3(x)}\\ \\text{kg·m}^2/\\text{s}$.`, `It has the same value at every moment of the trip. The ${it} gets farther away, but the closest distance of the line stays the same.`),
        C(LU(m * v * r), m * v * r, 'm-L-full-r', 'This uses the whole distance and forgets the angle.', `The distance of $${r}.0$ m is slanted. Part of it points along the motion, and that part does not count. Only the part across the motion does: $${d}.0$ m.`, 'The full distance counts only when it makes a right angle with the velocity, as in a circle.'),
        C(LU(m * v * s), m * v * s, 'm-L-along', 'This uses the part of the distance along the path.', `The part along the path is $\\sqrt{${r}^2 - ${d}^2} = ${s}.0$ m. It points the same way as the velocity, so it gives no turning about $P$.`, `It works like the lever arm of a force. A force that points straight at a hinge does not twist the door, and neither does motion straight at $P$.`),
        C(LU(0), 0, 'm-L-line-zero', 'Something does not have to move in a circle to have angular momentum.', `Zero is right only if the line goes straight through $P$. This line misses the ${post} by $${d}.0$ m, so the direction from $P$ to the ${it} keeps turning.`, `Imagine that the ${it} grabs the ${post} on the way by. It would swing around it. That turning motion was there before the grab.`),
      ]),
      steps: [
        W('Write down the formula.', '$L = rp\\sin\\theta = mvr\\sin\\theta$, where $r$ goes from $P$ to the moving object.', 'Angular momentum is momentum with a lever arm. It works just like torque, which is force with a lever arm.', g({ show: ['r'] }, `A line from P to the ${it}, and an arrow for its velocity.`)),
        W('Find the lever arm.', `$r\\sin\\theta$ is the closest distance from $P$ to the line of motion. Here it is $${d}.0$ m.`, 'Only the part of the distance across the motion makes a turn. Draw the line of motion and go from the point straight to it.', g({ show: ['d'] }, `A line from P straight to the path, at a right angle. It is ${d} meters long.`)),
        W('Put in the numbers.', `$L = (${m}\\ \\text{kg})(${v}\\ \\text{m/s})(${d}\\ \\text{m}) = ${f3(x)}\\ \\text{kg·m}^2/\\text{s}$`, 'Momentum times lever arm. The distance right now is not needed at all.', barsOf([['what counts', [`${d} m`, (0.9 * d) / r, 'qf-pos']], ['what does not', [`${r} m`, 0.9, 'qf-mut']]], 'The lever arm is shorter than the whole distance.')),
        W('Check another moment.', `A second later the ${it} is somewhere else, but the closest distance is still $${d}.0$ m. So $L$ is the same.`, 'No force acts sideways on it, so there is no torque about $P$. Without a torque, angular momentum cannot change.', g({ show: ['d'], names: { O: 'P', v: N.v }, sweep: [[-0.75, -0.4], [0.2, 0.55]], at: 0.55 }, 'Two triangles of equal area, drawn for two equal times.')),
      ],
      check: `Test two extreme cases. If the line went right through $P$, the lever arm and $L$ would both be zero. If it were twice as far away, $L$ would be twice as big.`,
      mistakes: [{ id: 'm-L-line-zero', text: '**Straight paths count too.** Only a path through the point itself gives zero.' }, { id: 'm-L-full-r', text: '**Use the closest distance.** Not the distance right now.' }],
      more: 'Angular momentum always belongs to a point. About a different point, the same motion has a different angular momentum. So always say which point you use.',
    };
  },
};

const PUSHED = [['playground ride', 'ride'], ['big drum', 'drum'], ['flywheel', 'flywheel']];
const push = {
  id: 'mech-l18-push', ref: null, lesson: 18, unit: 6, topic: '6.3', concept: 'Angular impulse from a graph', difficulty: 3, format: 'number with units',
  gold: { P: 12, a: 1, T: 4, I: 8, o: 0 },
  params: (r) => ({ P: pick(r, [4, 6, 8, 10, 12]), a: pick(r, [1, 2, 3, 4]), T: pick(r, [3, 4, 5, 6]), I: pick(r, [0.5, 3, 4, 5, 6, 8, 10]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.a < p.T && p.a !== p.T / 2 && distinct([push.solve(p), ...Object.values(push.traps(p)).flat()]),
  solve: (p) => (p.P * p.T) / 2 / p.I,
  traps: (p) => ({ 'm-angimp-box': [(p.P * p.T) / p.I], 'm-angimp-gave-L': [(p.P * p.T) / 2], 'm-impulse-part': [(p.P * p.a) / 2 / p.I] }),
  make(p) {
    const { P, a, T, I } = p, [full, it] = PUSHED[p.o], J = (P * T) / 2, w = push.solve(p), tr = push.traps(p), bx = tr['m-angimp-box'][0], pt = tr['m-impulse-part'][0], pts = [[0, 0], [a, P], [T, 0]];
    const g = (more, alt) => F('plot', { x: [0, T, 1], y: [0, P > 10 ? 12 : 10, 2], xl: 't (s)', yl: 'torque (N·m)', curves: [{ pts }], ...more }, alt);
    return {
      idea: 'The area under a torque graph is the angular momentum that the torque adds. Divide by the rotational inertia to get the spin.',
      simple: `A twist that lasts longer adds more spin. A stronger twist adds more spin too. The area under the graph counts both at once. A heavy ${it} then gets less spin out of it than a light one.`,
      concepts: ['m-angimp', 'm-angmom', 'm-torque', 'm-inertia', 'm-omega'],
      figure: g({}, `A graph of torque against time. It rises in a straight line to ${P} newton meters at ${a} seconds and falls in a straight line to zero at ${T} seconds.`),
      stem: `A ${full} with rotational inertia $${one(I)}\\ \\text{kg·m}^2$ is at rest. It can turn about a fixed axis without friction. Then a torque acts on it that changes with time, as the graph shows. What is the angular speed of the ${it} at $t = ${one(T)}$ s?`,
      hint: 'What does the area under a torque graph tell you?',
      ...mixed([
        C(RS(w), w, null, 'The area is the angular momentum, and the inertia turns it into a spin.', `Right. The area is $\\frac{1}{2}(${T})(${P}) = ${f3(J)}$ N·m·s. It started at rest, so $I\\omega = ${f3(J)}$ and $\\omega = \\frac{${f3(J)}}{${f3(I)}} = ${f3(w)}$ rad/s.`, 'It does not matter where the peak is. Any triangle with this base and this height gives the same area.'),
        C(RS(bx), bx, 'm-angimp-box', 'This uses a rectangle, as if the torque had its top value the whole time.', `The torque reaches $${one(P)}$ N·m only for a moment. The shape is a triangle, so its area is half of base times height: $${f3(J)}$ N·m·s.`, 'A rectangle would be right for a flat graph. Look at the shape before you find its area.'),
        C(RS(J), J, 'm-angimp-gave-L', 'This is the angular momentum, not the angular speed.', `The area has the unit N·m·s, which is the same as $\\text{kg·m}^2/\\text{s}$. That is $L = I\\omega$. Divide by $I = ${one(I)}\\ \\text{kg·m}^2$ to get $\\omega$.`, 'For a push on a cart it is the same. The area gives the momentum, and you still have to divide by the mass.'),
        C(RS(pt), pt, 'm-impulse-part', 'This counts only the time until the torque peaks.', `After $t = ${one(a)}$ s the torque gets smaller, but it still twists the ${it} the same way. So the spin keeps growing until the torque is zero at $t = ${one(T)}$ s.`, 'A smaller torque still speeds up the spin. Only a torque the other way would slow it down.'),
      ]),
      steps: [
        W('Know what the area means.', '$\\int\\tau\\,dt = \\Delta L$. The area under a torque graph is the change in angular momentum.', 'This is the same rule as for force: the area under a force graph is the change in momentum. Torque just takes the place of force.', g({ shade: [pts] }, 'The whole area under the torque graph is shaded.')),
        W('Find the area.', `It is a triangle: $\\frac{1}{2}(${T}\\ \\text{s})(${P}\\ \\text{N·m}) = ${f3(J)}$ N·m·s.`, 'Half of the base times the height. Both parts of the graph, rising and falling, belong to it.', barsOf([['rectangle', ['', 0.9, 'qf-mut']], ['triangle', ['', 0.45, 'qf-acc2']]], 'The triangle has half the area of the rectangle around it.')),
        W('Add it to the start.', `It was at rest, so $L$ goes from $0$ to $${f3(J)}\\ \\text{kg·m}^2/\\text{s}$.`, 'The area is only the change. If it had been turning already, you would have to add that angular momentum.', barsOf([['before', L(0)], ['after', L(0.9)]], 'No angular momentum before, and all of it after.')),
        W('Turn it into a spin.', `$L = I\\omega$, so $\\omega = \\frac{${f3(J)}}{${f3(I)}} = ${f3(w)}$ rad/s.`, 'The same angular momentum gives a slow spin to something with a lot of rotational inertia, and a fast spin to something with little.', F('wheels', { disks: [{ cx: 160, cy: 104, R: 58, turn: 'ccw', tl: 'ω' }] }, `The ${it} turns with angular speed omega.`)),
      ],
      check: `Use the average torque. For a triangle it is half of the top value: $${f3(P / 2)}$ N·m. Then $\\alpha = \\frac{${f3(P / 2)}}{${f3(I)}}$, and after $${one(T)}$ s the spin is $${f3(w)}$ rad/s again.`,
      mistakes: [{ id: 'm-angimp-gave-L', text: '**The area is angular momentum.** Divide by $I$ to get the spin.' }, { id: 'm-angimp-box', text: '**Look at the shape.** A triangle has half the area of the box around it.' }],
      more: 'Compare the two areas of this unit. The area under torque against time gives angular momentum. The area under torque against angle gives work.',
    };
  },
};

const PULLERS = [['A figure skater spins on the ice with both arms stretched out. The skater then pulls both arms in close.', 'skater', 'the skater pulls the arms in', 'arms out', 'arms in', false], ['A student sits on a stool that turns freely and holds a weight in each outstretched hand. The student then pulls both weights in close.', 'student', 'the student pulls the weights in', 'weights out', 'weights in', true]];
const skater = {
  id: 'mech-l18-skater', ref: null, lesson: 18, unit: 6, topic: '6.4', concept: 'Pulling the arms in', difficulty: 3, format: 'table',
  gold: { o: 0, n: 2 },
  params: (r) => ({ o: pick(r, [0, 1]), n: pick(r, [2, 3, 4, 5]) }),
  solve: () => 'same more',
  traps: () => ({ 'm-skater-energy': ['same same'], 'm-skater-both': ['more more'], 'm-skater-less': ['same less'] }),
  make(p) {
    const [story, it, act, t1, t2, weights] = PULLERS[p.o], n = p.n, frac = fr(1, n), g = (panels, alt) => F('skater', { panels: panels.map((q) => ({ weights, ...q })) }, alt), both = [{ arms: 1, w: 'ω', turn: 80, title: t1 }, { arms: 0, w: 'ω′', turn: 150, title: t2 }];
    return {
      idea: 'Nothing outside twists the spin, so the angular momentum stays. But pulling in takes work, so the energy grows.',
      simple: 'Pull your arms in on a spinning chair, and you whip around faster. You can feel that you have to pull hard. That pulling is work, and it ends up as extra energy in the spin.',
      concepts: ['m-angmom', 'm-lconserve', 'm-krot', 'm-inertia'],
      figure: g(both.map(({ arms, turn, title }) => ({ arms, turn, title })), `The ${it} with ${t1} on the left, and with ${t2} on the right.`),
      stem: `${story} This makes the rotational inertia of the ${it} drop to $${frac}$ of what it was. Friction and air resistance are so small that you can ignore them. What happens to the angular momentum and to the rotational kinetic energy while ${act}?`,
      hint: 'Does anything outside twist the spin? And does anything do work?',
      heads: ['Angular momentum', 'Kinetic energy'],
      ...mixed([
        C('The angular momentum stays the same, and the kinetic energy increases.', 'same more', null, 'No twist from outside, but the arms do work on the way in.', `Right. $I\\omega$ stays the same, so the spin gets $${n}$ times as fast. Then $K = \\frac{1}{2}I\\omega^2$ changes by $${frac}\\cdot${n}^2 = ${n}$. The muscles did that work.`, 'The short formula $K = \\frac{L^2}{2I}$ shows it at once. With the same $L$ and a smaller $I$, the energy has to be bigger.', { cells: ['stays the same', 'increases'] }),
        C('The angular momentum stays the same, and the kinetic energy stays the same.', 'same same', 'm-skater-energy', 'The angular momentum is right, but the muscles add energy.', `If the energy stayed the same too, $\\omega$ could grow by only $\\sqrt{${n}}$. But the angular momentum needs a factor of $${n}$. Both cannot stay the same while $I$ changes.`, 'Energy is kept only if no work is done. Here the arms are pulled inward and they move inward, so the pull does positive work.', { cells: ['stays the same', 'stays the same'] }),
        C('The angular momentum increases, and the kinetic energy increases.', 'more more', 'm-skater-both', 'A faster spin does not mean more angular momentum.', `The spin is faster, but $I$ is smaller by the same factor. So $I\\omega$ does not change. Only a torque from outside could change it, and there is none.`, `The pull of the arms points straight at the axis. It has no lever arm, so it cannot change the angular momentum.`, { cells: ['increases', 'increases'] }),
        C('The angular momentum stays the same, and the kinetic energy decreases.', 'same less', 'm-skater-less', 'A smaller inertia does not mean less energy, because the spin grows.', `In $\\frac{1}{2}I\\omega^2$ the $I$ falls to $${frac}$, but $\\omega^2$ grows by $${n}^2$. The square wins, so the energy goes up.`, 'Energy would go down if the arms went out again. Then the arms do negative work, and the spin slows down.', { cells: ['stays the same', 'decreases'] }),
      ]),
      steps: [
        W('Look for a torque from outside.', `The weight and the push of the ground act along the axis. So nothing outside twists the ${it}, and $L$ stays the same.`, 'Only a torque from outside the system can change the angular momentum. The pull of the arms is inside the system.', barsOf([[t1, L(0.6)], [t2, L(0.6)]], 'The two bars for angular momentum are equally tall.')),
        W('Find the new spin.', `$I\\omega = I'\\omega'$ with $I' = ${frac}I$, so $\\omega' = ${n}\\omega$.`, 'The product has to stay the same. If one factor gets smaller, the other one has to get bigger by just as much.', g(both, `With ${t2}, the spin arrow is longer.`)),
        W('Compare the energies.', `$K' = \\frac{1}{2}I'\\omega'^2 = \\frac{1}{2}\\cdot${frac}I\\cdot(${n}\\omega)^2 = ${n}K$`, 'The spin is squared in the energy, but the rotational inertia is not. So the faster spin counts more.', barsOf([[t1, KE(0.9 / n)], [t2, KE(0.9)]], 'The bar for kinetic energy is taller at the end.')),
        W('Find where the energy comes from.', `The arms pull inward while they move inward. So the muscles do positive work, and the energy grows by $${n === 2 ? '' : n - 1}K$.`, 'Energy cannot come from nowhere. If it grows, something did work. Here it was the pull of the arms.', g([{ arms: 1, w: 'ω', turn: 80, title: 'pulls in' }], 'The arms are out and are about to be pulled in.')),
      ],
      check: `Put in easy numbers. Start with $I = ${n}$ and $\\omega = 1$. Then $L = ${n}$ and $K = ${f3(n / 2)}$. At the end $I = 1$ and $\\omega = ${n}$, so $L = ${n}$ again, but $K = ${f3((n * n) / 2)}$.`,
      see: { kind: 'skater-spin', params: { r: 0.8 }, say: 'Pull the weights in and out. One bar never changes, and the other one does.' },
      mistakes: [{ id: 'm-skater-energy', text: '**Conserved momentum is not conserved energy.** Check each one by itself.' }, { id: 'm-skater-both', text: '**A faster spin is not more angular momentum.** The inertia got smaller.' }],
      more: 'A diver does the same with a tuck. Curled up, the diver spins fast. Stretched out before the water, the diver spins slowly again.',
    };
  },
};

const STARS = [['star', 'star'], ['gas cloud', 'cloud'], ['planet that is still forming', 'planet']];
const star = {
  id: 'mech-l18-star', ref: null, lesson: 18, unit: 6, topic: '6.4', concept: 'A shrinking star', difficulty: 3, format: 'number with units',
  gold: { T: 36, n: 3, o: 0 },
  params: (r) => ({ T: pick(r, [12, 18, 24, 36, 48, 72, 90]), n: pick(r, [2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.T / p.n ** 2,
  traps: (p) => ({ 'm-r-not-squared': [p.T / p.n], 'm-star-same': [p.T], 'm-star-backward': [p.T * p.n ** 2] }),
  make(p) {
    const { T, n } = p, [full, it] = STARS[p.o], x = star.solve(p), D = (v) => `$${f3(v)}$ days`, big = 60, small = Math.max(13, 60 / n), pic = (more, alt) => F('wheels', { disks: [{ cx: 96, cy: 96, R: big, name: 'before', turn: 'ccw', tr: [60, 110], ...more[0] }, { cx: 244, cy: 96, R: small, name: 'after', turn: 'ccw', tr: [0, 200], ...more[1] }] }, alt);
    return {
      idea: 'A star that shrinks keeps its angular momentum. Its rotational inertia drops with the radius squared, so it spins much faster.',
      simple: `It works like a skater who pulls the arms in. The ${it} pulls all of its mass closer to the middle. The mass then has a shorter way around, so each turn takes less time.`,
      concepts: ['m-angmom', 'm-lconserve', 'm-inertia', 'm-omega'],
      figure: pic([{}, {}], `A big ball before and a small ball after. Both turn.`),
      stem: `A ${full} acts like a uniform solid ball with $I = \\frac{2}{5}MR^2$. It turns once every $${T}$ days. Then gravity makes it shrink, until its radius is $\\frac{1}{${n}}$ of what it was. It loses no mass, and nothing outside twists it. It is still a uniform ball. The drawing shows it before and after. How long does one turn take now?`,
      hint: 'Nothing twists it from outside. So what stays the same?',
      ...mixed([
        C(D(x), x, null, 'The inertia drops with the radius squared, and the time for a turn drops with it.', `Right. $I$ falls to $\\frac{1}{${n}^2} = \\frac{1}{${n * n}}$, so $\\omega$ grows by $${n * n}$. One turn then takes $\\frac{${T}}{${n * n}} = ${f3(x)}$ days.`, `The mass and the $\\frac{2}{5}$ are the same before and after, so they cancel.`),
        C(D(T / n), T / n, 'm-r-not-squared', 'This forgets that the radius is squared.', `The rotational inertia goes with $R^2$. So a radius of $\\frac{1}{${n}}$ gives an inertia of $\\frac{1}{${n * n}}$, not $\\frac{1}{${n}}$.`, 'There are two reasons for the square. The mass has a shorter way around, and it also has a shorter lever arm.'),
        C(D(T), T, 'm-star-same', 'The angular momentum stays the same, but the spin does not.', `If the spin stayed the same, $L = I\\omega$ would drop along with $I$. But nothing twists the ${it} from outside, so $L$ cannot change.`, 'Ask which quantity is kept. It is the product $I\\omega$, not $\\omega$ alone.'),
        C(D(T * n * n), T * n * n, 'm-star-backward', 'This goes the wrong way: a smaller one spins faster.', `A faster spin means less time for each turn. The spin grows by $${n * n}$, so the time is divided by $${n * n}$.`, 'Think of a skater. Arms in means a faster spin, so each turn is over sooner.'),
      ]),
      steps: [
        W('Find what stays the same.', 'Nothing twists it from outside, so $I\\omega = I\'\\omega\'$.', 'Gravity pulls every part straight toward the middle. Such a pull has no lever arm, so it cannot change the angular momentum.', barsOf([['before', L(0.6)], ['after', L(0.6)]], 'The bars for angular momentum are equally tall.')),
        W('Compare the rotational inertias.', `$I = \\frac{2}{5}MR^2$. With the radius at $\\frac{1}{${n}}$, $I' = \\frac{1}{${n * n}}I$.`, 'The mass is the same. Only the radius changes, and it is squared.', barsOf([['before', ['I', 0.9, 'qf-acc2']], ['after', ['I', 0.9 / (n * n), 'qf-acc2']]], 'The inertia is much smaller after it has shrunk.')),
        W('Find the new spin.', `$\\omega' = \\frac{I}{I'}\\omega = ${n * n}\\omega$`, 'The product stays the same. So the spin has to grow by the same factor by which the inertia fell.', pic([{}, { turn: 'ccw', tr: [-50, 220] }], 'The small ball has a much longer spin arrow.')),
        W('Turn the spin into a time.', `One turn takes $T = \\frac{2\\pi}{\\omega}$. So $T' = \\frac{${T}}{${n * n}} = ${f3(x)}$ days.`, `If it spins $${n * n}$ times as fast, a turn takes $${n * n}$ times less time.`, barsOf([['time for one turn', ['before', 0.9, 'qf-acc'], ['after', 0.9 / (n * n), 'qf-acc']]], 'A tall bar before and a short bar after.')),
      ],
      check: `Put the numbers back in. In the same units, $L$ goes with $\\frac{R^2}{T}$. Before: $\\frac{${n * n}}{${T}}$. After: $\\frac{1}{${f3(x)}}$. Both are $${f3((n * n) / T)}$.`,
      mistakes: [{ id: 'm-r-not-squared', text: '**The radius is squared.** Half the radius means a quarter of the inertia.' }, { id: 'm-star-backward', text: '**A faster spin means a shorter time for each turn.**' }],
      more: `Its kinetic energy grows by $${n * n}$. That energy comes from gravity, which does work while it pulls the mass inward.`,
    };
  },
};

const DROPPED = [['lump of clay', 'clay', 'lump'], ['beanbag', 'beanbag', 'lump'], ['wooden block', 'block', 'block']];
const drop = {
  id: 'mech-l18-drop', ref: null, lesson: 18, unit: 6, topic: '6.4', concept: 'Something dropped on a turntable', difficulty: 3, format: 'number with units',
  gold: { I: 0.04, m: 0.5, r: 0.2, w: 6, o: 0 },
  params: (r) => ({ I: pick(r, [0.02, 0.03, 0.04, 0.05, 0.06, 0.08]), m: pick(r, [0.2, 0.4, 0.5, 0.8, 1]), r: pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), w: pick(r, [3, 4, 5, 6, 8, 9, 10]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.m * p.r ** 2 > 0.15 * p.I && p.m * p.r ** 2 < 2.5 * p.I && distinct([drop.solve(p), ...Object.values(drop.traps(p)).flat()]),
  solve: (p) => (p.I * p.w) / (p.I + p.m * p.r ** 2),
  traps: (p) => ({ 'm-drop-energy': [p.w * Math.sqrt(p.I / (p.I + p.m * p.r ** 2))], 'm-drop-same': [p.w], 'm-r-not-squared': [(p.I * p.w) / (p.I + p.m * p.r)] }),
  make(p) {
    const { I, m, r, w } = p, [full, it, shape] = DROPPED[p.o], add = m * r * r, x = drop.solve(p), T = drop.traps(p), e = T['m-drop-energy'][0], q = T['m-r-not-squared'][0], k = I / (I + add), J = { shape, at: 0.55, w: 26 };
    return {
      idea: `The ${it} brings no spin of its own. So the same angular momentum now has to turn more, and the spin gets slower.`,
      simple: `A friend jumps straight onto the edge of a playground ride while it turns. The ride has to carry the friend around too. It slows down, even though nobody used a brake.`,
      concepts: ['m-angmom', 'm-lconserve', 'm-inertia', 'm-omega'],
      figure: F('table', { drop: { ...J, label: it }, spin: 'ω', r: 'r' }, `A ${it} falls straight down onto a turntable that spins, at a distance r from the axis.`),
      stem: `A turntable with rotational inertia $I = ${I}\\ \\text{kg·m}^2$ turns freely at $\\omega = ${one(w)}$ rad/s. A ${full} of mass $${one(m)}$ kg falls straight down onto it and sticks at a distance $r = ${f3(r)}$ m from the axis, as shown. The ${it} is so small that you can treat it as a point. How fast does the turntable spin after that?`,
      hint: `Does the ${it} have any angular momentum about the axis before it lands?`,
      ...mixed([
        C(RS(x), x, null, 'The same angular momentum, shared by more rotational inertia.', `Right. $I\\omega = (I + mr^2)\\omega'$. Here $mr^2 = ${f3(add)}$, so $\\omega' = \\frac{(${I})(${w})}{${f3(I + add)}} = ${f3(x)}$ rad/s.`, `The pushes between the ${it} and the turntable are inside the system. They can trade angular momentum, but the total stays the same.`),
        C(RS(e), e, 'm-drop-energy', 'This keeps the kinetic energy, but sticking turns some of it into heat.', `The ${it} has to be dragged along until it turns with the table. That rubbing makes heat. So the kinetic energy drops, and only the angular momentum is kept.`, 'It is a sticky collision, only for turning. In Unit 4, the energy was not kept in a sticky collision either.'),
        C(RS(w), w, 'm-drop-same', `This ignores the ${it}, but it has to be spun up too.`, `The ${it} falls straight down, so it has no spin at first. The turntable has to give it some. What the ${it} gains, the turntable loses.`, `The spin would stay the same only if the ${it} landed right on the axis. There, $mr^2$ would be zero.`),
        C(RS(q), q, 'm-r-not-squared', 'This forgets to square the distance.', `The rotational inertia of a small object is $mr^2$, not $mr$. Here that is $(${f3(m)})(${f3(r)})^2 = ${f3(add)}\\ \\text{kg·m}^2$.`, 'Check the units. Only $mr^2$ has the unit $\\text{kg·m}^2$, so only that can be added to $I$.'),
      ]),
      steps: [
        W('Choose the system.', `Take the turntable and the ${it} together. Nothing outside twists them about the axis.`, `Gravity and the push of the stand point up and down, along the axis. They cannot change a spin about that axis.`, F('table', { drop: { ...J, label: it }, spin: 'ω' }, `The turntable and the falling ${it} are the system.`)),
        W('Write the angular momentum before.', `$L = I\\omega = (${I})(${w}) = ${f3(I * w)}\\ \\text{kg·m}^2/\\text{s}$. The ${it} adds nothing.`, `The ${it} falls along the direction of the axis. It does not move around the axis, so it has no angular momentum about it.`, barsOf([['before', L(0.8, 'table'), L(0, it)]], `Only the turntable has angular momentum at first.`)),
        W('Find the new rotational inertia.', `$I' = I + mr^2 = ${I} + (${f3(m)})(${f3(r)})^2 = ${f3(I + add)}\\ \\text{kg·m}^2$`, `Now the ${it} goes around as well, at the distance $r$. Rotational inertias about the same axis simply add.`, F('table', { on: { ...J }, spin: 'ω′', r: 'r' }, `The ${it} sits on the turntable and goes around with it.`)),
        W('Set them equal.', `$${f3(I * w)} = ${f3(I + add)}\\omega'$, so $\\omega' = ${f3(x)}$ rad/s.`, 'The total angular momentum is the same before and after. More inertia means a slower spin.', barsOf([['before', L(0.8, 'table'), L(0, it)], ['after', L(0.8 * k, 'table'), L(0.8 * (1 - k), it)]], `After the landing, the turntable and the ${it} share the same total.`)),
      ],
      check: `The spin got slower, as it should. Energy before: $${f3(0.5 * I * w * w)}$ J. Energy after: $${f3(0.5 * (I + add) * x * x)}$ J. Some energy is lost, as in every collision where things stick.`,
      mistakes: [{ id: 'm-drop-energy', text: '**Things that stick lose kinetic energy.** Use angular momentum.' }, { id: 'm-r-not-squared', text: '**A small object adds $mr^2$.** Square the distance.' }],
      more: `If the ${it} fell off again later, the turntable would not speed up. The ${it} would take its share of the angular momentum along.`,
    };
  },
};

const HITS = [['ball of clay', 'clay'], ['lump of putty', 'putty'], ['sticky dart', 'dart']];
const rodhit = {
  id: 'mech-l18-rodhit', ref: null, lesson: 18, unit: 6, topic: '6.4', concept: 'Clay hits a rod on a pivot', difficulty: 4, format: 'expression',
  gold: { k: 6, o: 0 },
  params: (r) => ({ k: pick(r, [1, 2, 3, 4, 5, 6, 9, 12]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => 3 / (p.k + 3),
  traps: (p) => ({ 'm-hit-linear': [1 / (p.k + 1)], 'm-hit-rod-only': [3 / p.k], 'm-hit-energy': [Math.sqrt(3 / (p.k + 3))] }),
  make(p) {
    const k = p.k, [full, it] = HITS[p.o], x = rodhit.solve(p), Mk = `${k === 1 ? '' : k}m`, ex = (n, d) => `$${factor(n / d, '')}\\frac{v}{L}$`, N = { M: 'M', L: 'L', m: 'm', v: 'v', P: 'P' };
    const g = (more, alt) => F('rodhit', { names: N, ...more }, alt);
    return {
      idea: `The pivot pushes on the rod, so ordinary momentum is not kept. But angular momentum about the pivot is.`,
      simple: `Throw a snowball at the edge of an open door. The door swings. The hinge holds the door in place and pushes back, but it cannot stop the door from turning. So the turning motion is what carries over.`,
      concepts: ['m-angmom', 'm-lconserve', 'm-inertia', 'm-link'],
      figure: g({}, `Seen from above: a rod is fixed at P at its upper end. A ${it} moves to the right toward its lower end.`),
      stem: `A uniform rod of length $L$ and mass $M = ${Mk}$ lies on a smooth table, as seen from above. It can turn freely around a fixed pivot $P$ at one end, with $I = \\frac{1}{3}ML^2$. A ${full} of mass $m$ slides at speed $v$, at a right angle to the rod, and sticks to its free end. What is the angular speed right after the hit?`,
      hint: `The pivot pushes on the rod during the hit. About which point does that push have no lever arm?`,
      ...mixed([
        C(ex(3, k + 3), x, null, `The angular momentum of the ${it} about the pivot is shared by the rod and the ${it}.`, `Right. Before: $mvL$. After: $(\\frac{1}{3}ML^2 + mL^2)\\omega = ${fr(k + 3, 3)}mL^2\\omega$. So $\\omega = ${factor(x, '')}\\frac{v}{L}$.`, `The rod counts like a mass of $\\frac{1}{3}M = ${factor(k / 3, 'm')}$ at its end. Most of it sits closer to the pivot and moves slower.`),
        C(ex(1, k + 1), 1 / (k + 1), 'm-hit-linear', 'This keeps the ordinary momentum, but the pivot pushes on the rod.', `This comes from $mv = (m + M)v'$. That would be right for two free objects. But the pivot pushes on the rod during the hit, and that push comes from outside.`, 'Also, the parts of the rod move at different speeds. So $(m + M)v\'$ is not even the right momentum after the hit.'),
        C(ex(3, k), 3 / k, 'm-hit-rod-only', `This leaves the ${it} out of the rotational inertia.`, `The ${it} sticks to the end, so it goes around too. It adds $mL^2$ to the rod, and the total is $${fr(k + 3, 3)}mL^2$.`, `The ${it} sits at the far end, where mass counts the most. So it makes a real difference.`),
        C(`$${k === 0 ? '' : `\\sqrt{${fr(3, k + 3)}}`}\\frac{v}{L}$`, Math.sqrt(3 / (k + 3)), 'm-hit-energy', 'This keeps the kinetic energy, but things that stick lose some.', `This comes from $\\frac{1}{2}mv^2 = \\frac{1}{2}I\\omega^2$. But the ${it} gets squashed and sticks. That turns energy into heat.`, 'Use energy only after the hit, for what happens next. For the hit itself, use angular momentum.'),
      ]),
      steps: [
        W('Pick what is kept.', 'Take the angular momentum about $P$. The push $F$ of the pivot acts right at $P$, so it has no lever arm there.', 'The pivot is fixed to the table, so it pushes hard during the hit. By choosing $P$ as the point, that unknown push drops out.', g({ F: 1, names: { P: 'P', F: 'F', v: 'v' } }, 'A force F acts on the rod right at the pivot P.')),
        W('Find the angular momentum before.', `Only the ${it} moves. It is at the distance $L$ and moves at a right angle, so $L_{before} = mvL$.`, 'Something on a straight path has angular momentum too: momentum times the closest distance of its line.', g({}, `The line of the ${it} passes the pivot at a distance L.`)),
        W('Find the rotational inertia after.', `$I = \\frac{1}{3}ML^2 + mL^2 = ${fr(k, 3)}mL^2 + mL^2 = ${fr(k + 3, 3)}mL^2$`, `The rod and the ${it} turn together around $P$. So add both, each about the same point $P$.`, barsOf([['rotational inertia', ['rod', (0.9 * k) / (k + 3), 'qf-acc2'], [it, 2.7 / (k + 3), 'qf-net']]], `The rod and the ${it} both add to the rotational inertia.`)),
        W('Set them equal and solve.', `$mvL = ${fr(k + 3, 3)}mL^2\\omega$, so $\\omega = ${factor(x, '')}\\frac{v}{L}$.`, 'The mass and one length cancel. What is left has the unit of a speed divided by a length, which is an angular speed.', g({ after: true, names: { P: 'P', w: 'ω' } }, `The rod turns around P with the ${it} at its end.`)),
      ],
      check: `The end now moves at $L\\omega = ${factor(x, 'v')}$. That is slower than $v$, because the ${it} had to get the rod moving. If the rod had no mass, the answer would be exactly $\\frac{v}{L}$.`,
      mistakes: [{ id: 'm-hit-linear', text: '**A pivot pushes.** So ordinary momentum is not kept.' }, { id: 'm-hit-rod-only', text: `**What sticks also turns.** Add its $mL^2$.` }],
      more: `Where it hits matters. Closer to the pivot, the ${it} brings less angular momentum, and the rod turns more slowly.`,
    };
  },
};

const KEEPS = [
  { it: 'dart', body: 'door', stem: 'A dart flies straight into an open wooden door and sticks near its free edge. The hinges are free of friction, and the door begins to swing.', sys: 'the dart and the door', pin: 'hinges', P: 'the line of the hinges' },
  { it: 'clay', body: 'rod', stem: 'A ball of clay slides over a smooth table and sticks to the free end of a rod. The other end of the rod is held by a pivot without friction, and the rod begins to turn.', sys: 'the clay and the rod', pin: 'pivot', P: 'the pivot' },
  { it: 'snowball', body: 'gate', stem: 'A snowball hits a garden gate near its free edge and sticks to it. The hinges are free of friction, and the gate begins to swing.', sys: 'the snowball and the gate', pin: 'hinges', P: 'the line of the hinges' },
];
const kept = {
  id: 'mech-l18-kept', ref: null, lesson: 18, unit: 6, topic: '6.4', concept: 'What is kept when something hits a door', difficulty: 3, format: 'statement',
  gold: { o: 0 },
  params: (r) => ({ o: pick(r, [0, 1, 2]), s: pick(r, [0.8, 0.85, 0.9]) }),
  solve: () => 'L',
  traps: () => ({ 'm-kept-both': ['both'], 'm-kept-linear': ['p'], 'm-kept-energy': ['K'] }),
  make(p) {
    const Q = KEEPS[p.o], s = p.s || 0.9, push1 = Q.pin === 'pivot' ? 'pushes' : 'push', has = Q.pin === 'pivot' ? 'has' : 'have', N = { P: 'P' }, g = (more, alt) => F('rodhit', { hit: s, names: { v: 'v' }, ...more }, alt);
    return {
      idea: `The ${Q.pin} ${push1} back during the hit, but that push cannot twist. So only the angular momentum is kept.`,
      simple: `Push a door near its edge, and it turns. Nobody sees how hard the ${Q.pin === 'pivot' ? 'hinges push' : 'hinges push'} back, but they do, or the whole door would fly away. A push right at the turning point cannot stop the turning.`,
      concepts: ['m-angmom', 'm-lconserve', 'm-momentum', 'm-system'],
      figure: g({}, `Seen from above: something small moves toward a ${Q.body} that is fixed at one end.`),
      stem: `${Q.stem} The drawing shows this from above, just before the hit at speed $v$. Look at the system of ${Q.sys} during the short time of the hit. Which of these stay the same?`,
      hint: `Which forces from outside act on the system during the hit? Where do they act?`,
      ...mixed([
        C(`Only the angular momentum about ${Q.P}, because the push there has no lever arm.`, 'L', null, `The ${Q.pin} ${push1} on the ${Q.body}, but with no lever arm there is no twist.`, `Right. The force from the ${Q.pin} is an outside force, so it changes the momentum. But it acts at distance zero from the turning point, so its torque is zero.`, `This works only for the point where the ${Q.body} is held. About any other point, the push does have a lever arm.`),
        C('Both the linear momentum and the angular momentum, because no outside force acts.', 'both', 'm-kept-both', `There is an outside force: the ${Q.pin} ${push1} on the ${Q.body}.`, `Without that force, the whole ${Q.body} would fly away with the ${Q.it}. It stays in place, so something holds it. That force is big during the hit and changes the momentum.`, `Put the ${Q.body} on ice with nothing holding it. Then both would be kept.`),
        C('Only the linear momentum, because it is conserved in every collision.', 'p', 'm-kept-linear', 'Momentum is kept only when no outside force acts during the hit.', `The ${Q.pin} ${has} to hold the ${Q.body} in place, and that takes a force from outside the system. So the linear momentum changes during the hit.`, 'Two carts on a track have nothing that holds them. That is why momentum was kept in Unit 4.'),
        C(`The kinetic energy, because the ${Q.pin} ${has} no friction.`, 'K', 'm-kept-energy', 'Sticking turns kinetic energy into heat, even without friction at the turning point.', `The ${Q.it} gets stopped and pressed into the ${Q.body}. That bends and warms both of them. So kinetic energy is lost during the hit.`, `After the hit, while the ${Q.body} swings freely, the kinetic energy does stay the same. The question is about the hit itself.`),
      ]),
      steps: [
        W('List the outside forces.', `During the hit, the ${Q.pin} ${push1} on the ${Q.body}. The push between the ${Q.it} and the ${Q.body} is inside the system.`, `Only forces from outside can change the total momentum. The ${Q.pin} ${has === 'has' ? 'is' : 'are'} fixed to the world outside.`, g({ F: 1, names: { v: 'v', F: 'push' } }, `An arrow at the fixed end of the ${Q.body} shows the push from outside.`)),
        W('Check the linear momentum.', 'An outside force acts, so the linear momentum is **not** kept.', 'The hit is short, but the push is very big. Their product is an impulse that you cannot ignore.', barsOf([['before', ['p', 0.5, 'qf-net']], ['after', ['p', 0.72, 'qf-net']]], 'The bars for momentum are not equal.')),
        W('Check the angular momentum.', `The push acts right at the turning point. Its lever arm is zero, so it makes no torque. The angular momentum **is** kept.`, 'The torque is force times lever arm. A force at the axis cannot twist, no matter how big it is.', barsOf([['before', L(0.6)], ['after', L(0.6)]], 'The bars for angular momentum are equal.')),
        W('Check the kinetic energy.', `The ${Q.it} sticks, so some energy turns into heat. The kinetic energy is **not** kept.`, 'Whenever two things stick, they are squashed or bent. That takes energy out of the motion.', barsOf([['before', KE(0.8)], ['after', KE(0.4)]], 'The bar for kinetic energy is shorter after the hit.')),
      ],
      check: `Try an extreme case. Hit the ${Q.body} right at the place where it is held. It does not turn at all, and the ${Q.it} simply stops. All of the linear momentum is gone, but the angular momentum was zero before and is zero after.`,
      mistakes: [{ id: 'm-kept-both', text: '**Anything that is held in place feels an outside force.**' }, { id: 'm-kept-energy', text: '**Sticking costs kinetic energy.** Always.' }],
      more: 'For every hit, ask three questions. Is there an outside force? Is there an outside torque? Do things stick or bend? Each answer settles one quantity.',
    };
  },
};

export const MECH_L18 = [line, push, skater, star, drop, rodhit, kept].map(withIdeas);
