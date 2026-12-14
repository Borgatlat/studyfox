// AP Physics C: Mechanics, Unit 6 question templates for lesson 20 (orbits). Lesson 17 is in unit6.js, lesson 18 in unit6-momentum.js,
// lesson 19 in unit6-rolling.js. Orbit speed and period are in Unit 2 (mech-l7-orbit). Same shape as js/content/em/templates.js, with the
// full explanation. All of these are StudyFox's own questions. DOM-free.
import { pick, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, one, withIdeas } from './unit2.js';
import { W, barsOf } from './unit3.js';
import { mixed } from './unit5-twostep.js';
import { by } from './unit6.js';

const E = (n, d) => `$${by(n, d, 'E_1')}$`, KMS = (x) => `$${f3(x)}$ km/s`;
const keu = (k) => [['K', k, 'qf-net'], ['U', -2 * k, 'qf-neg'], ['E', -k, 'qf-acc']];
const eb = (panels, alt) => F('ebars', { panels: panels.map(([title, ...bars]) => ({ title, bars })) }, alt);

// ===== Lesson 20: orbits =========================================================================================
const times = (k) => (k === 1 ? 'one Earth radius' : `${['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][k]} Earth radii`);
const energy = {
  id: 'mech-l20-energy', ref: null, lesson: 20, unit: 6, topic: '6.6', concept: 'Total energy of an orbit', difficulty: 3, format: 'expression',
  gold: { a: 1, b: 2, o: 0 },
  params: (r) => ({ a: pick(r, [1, 2, 3, 4, 5]), b: pick(r, [1, 2, 3, 4, 5, 6, 7]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.a !== p.b && !(p.a === 1 && p.b === 3) && distinct([energy.solve(p), ...Object.values(energy.traps(p)).flat()]),
  solve: (p) => (1 + p.a) / (1 + p.b),
  traps: (p) => { const x = (1 + p.a) / (1 + p.b); return { 'm-height-not-radius': [p.a / p.b], 'm-orbit-energy-upside': [1 / x], 'm-orbit-energy-square': [x * x] }; },
  make(p) {
    const { a, b } = p, n = 1 + a, d = 1 + b, it = ['weather satellite', 'space telescope', 'supply ship'][p.o].split(' ').pop(), full = ['weather satellite', 'space telescope', 'supply ship'][p.o], up = b > a, big = Math.max(n, d), R = (k) => 24 + (62 * (k - 1)) / (big - 1);
    const k1 = 0.45 * (n > d ? d / n : 1), k2 = (k1 * n) / d, orbits = (at, also, alt) => F('circle', { R: R(at), at: 40, item: 'sat', center: 'planet', cord: false, also, arrows: [] }, alt);
    return {
      idea: 'The total energy of a round orbit is negative and goes with one over the radius. Measure that radius from the center of the planet.',
      simple: 'Think of a ball in a deep well. Its energy is below the ground, so it is negative. Higher up in the well, it is closer to zero. An orbit works the same way.',
      concepts: ['m-orbit-energy', 'm-gravitation', 'm-ke', 'm-pe'],
      figure: orbits(n, [{ R: R(d), at: 150, label: '' }], 'A planet with two round orbits of different size.'),
      stem: `A ${full} circles the Earth in a round orbit at a height of ${times(a)} above the ground. The total energy of the ${it} and the Earth is $E_1$, with zero energy when they are very far apart. Engines then move the ${it} to a round orbit at a height of ${times(b)} above the ground. What is the total energy now?`,
      hint: 'How far is each orbit from the center of the Earth?',
      ...mixed([
        C(E(n, d), n / d, null, 'The energy goes with one over the distance to the center.', `Right. $E = -\\frac{GMm}{2r}$ with $r_1 = ${n}R$ and $r_2 = ${d}R$. So $\\frac{E_2}{E_1} = \\frac{r_1}{r_2} = ${fr(n, d)}$.`, `$E_1$ is negative. ${up ? 'So this energy is closer to zero, which means that it is higher. The engines had to add energy.' : 'So this energy is farther below zero, which means that it is lower. The engines had to take energy away.'}`),
        C(E(a, b), a / b, 'm-height-not-radius', 'This uses the heights above the ground, not the distances to the center.', `The $r$ in $E = -\\frac{GMm}{2r}$ starts at the center of the Earth. So add one Earth radius to each height: $${n}R$ and $${d}R$.`, 'Gravity acts as if all the mass of the Earth sat at its center. That is why every distance starts there.'),
        C(E(d, n), d / n, 'm-orbit-energy-upside', 'The fraction is upside down.', `The radius is on the bottom of $-\\frac{GMm}{2r}$. So a ${up ? 'bigger' : 'smaller'} radius gives an energy of ${up ? 'smaller' : 'bigger'} size.`, 'Test it with a very big orbit. Far away the energy has to get close to zero, so its size has to shrink as the radius grows.'),
        C(E(n * n, d * d), (n * n) / (d * d), 'm-orbit-energy-square', 'The square belongs to the force, not to the energy.', 'The force goes with $\\frac{1}{r^2}$. The potential energy is the integral of that force, so it goes with $\\frac{1}{r}$. The total energy of a round orbit does too.', 'A quick way to remember it: the integral takes one power of $r$ away.'),
      ]),
      steps: [
        W('Find the energy of a round orbit.', 'Gravity keeps it in the circle: $\\frac{GMm}{r^2} = \\frac{mv^2}{r}$. So $K = \\frac{1}{2}mv^2 = \\frac{GMm}{2r}$.', 'A round orbit needs just the right speed. That ties the kinetic energy to the radius.', F('circle', { R: 78, at: 40, item: 'sat', center: 'planet', cord: false, name: 'pull of gravity', nx: 14, arrows: [{ dir: 'in', len: 36, cls: 'qf-neg' }] }, 'Gravity pulls the satellite toward the planet and bends its path into a circle.')),
        W('Add the potential energy.', '$E = K + U = \\frac{GMm}{2r} - \\frac{GMm}{r} = -\\frac{GMm}{2r}$', 'The potential energy is negative and twice as big as the kinetic energy. So the sum is negative.', eb([['energy of an orbit', ...keu(0.5)]], 'K is a bar above zero. U is a bar below zero and twice as long. E is below zero, as long as K.')),
        W('Measure both radii from the center.', `$r_1 = R + ${a === 1 ? '' : a}R = ${n}R$ and $r_2 = R + ${b === 1 ? '' : b}R = ${d}R$.`, 'A height $h$ starts at the ground, but gravity counts from the center. So $r = R + h$, with one more Earth radius each time.', F('planet', { R: 'R', h: 'h', name: '' }, 'A planet of radius R with something at a height h above it.')),
        W('Compare the two energies.', `$\\frac{E_2}{E_1} = \\frac{r_1}{r_2} = \\frac{${n}R}{${d}R} = ${fr(n, d)}$, so $E_2 = ${by(n, d, 'E_1')}$.`, `Everything except $r$ cancels. The ${up ? 'bigger' : 'smaller'} orbit has the energy that is ${up ? 'closer to' : 'farther below'} zero.`, eb([['first orbit', ...keu(k1)], ['second orbit', ...keu(k2)]], `The bars of the ${up ? 'second' : 'first'} orbit are shorter.`)),
      ],
      check: `${up ? 'The new orbit is higher, so it should have more energy. Both are negative, and the size got smaller. So it did go up, toward zero.' : 'The new orbit is lower, so it should have less energy. Both are negative, and the size got bigger. So it did go down, away from zero.'}`,
      see: { kind: 'orbit-energy', params: { r: Math.min(6, n) }, say: 'Change the radius. Watch all three energies, and see how the total comes closer to zero.' },
      mistakes: [{ id: 'm-height-not-radius', text: '**Add the radius of the planet.** Every $r$ starts at the center.' }, { id: 'm-orbit-energy-square', text: '**Force has $r^2$ and energy has $r$.**' }],
      more: 'There is a handy rule for round orbits: $E = -K$ and $U = -2K$. If you know one of the three, you know them all.',
    };
  },
};

const change = {
  id: 'mech-l20-table', ref: null, lesson: 20, unit: 6, topic: '6.6', concept: 'Moving to another orbit', difficulty: 3, format: 'table',
  gold: { up: 1, o: 0 },
  params: (r) => ({ up: pick(r, [0, 1]), o: pick(r, [0, 1, 2]), k: pick(r, [1.5, 2, 2.5, 3]) }),
  solve: (p) => (p.up ? 'dec inc inc' : 'inc dec dec'),
  traps: (p) => (p.up ? { 'm-orbit-fast-high': ['inc inc inc'], 'm-orbit-minus': ['dec dec dec'], 'm-orbit-e-same': ['dec inc same'] } : { 'm-orbit-fast-high': ['dec dec dec'], 'm-orbit-minus': ['inc inc inc'], 'm-orbit-e-same': ['inc dec same'] }),
  make(p) {
    const up = p.up === 1, k = p.k || 2, [full, it] = [['communications satellite', 'satellite'], ['space station', 'station'], ['research probe', 'probe']][p.o], w = { inc: 'increases', dec: 'decreases', same: 'stays the same' }, big = 'bigger', hi = up ? 'higher' : 'lower';
    const row = (code, ...rest) => { const s = code.split(' ').map((x) => w[x]); return C(`The kinetic energy ${s[0]}, the potential energy ${s[1]}, and the total energy ${s[2]}.`, code, ...rest, { cells: s }); }, T = change.traps(p);
    const k1 = up ? 0.46 : 0.46 / k, k2 = up ? 0.46 / k : 0.46, orb = (arrows, alt) => F('circle', { R: up ? 40 : 80, at: 40, item: 'sat', center: 'planet', cord: false, also: [{ R: up ? 80 : 40, at: 150, label: '' }], arrows }, alt);
    return {
      idea: 'In a higher orbit, things move slower. But they have more potential energy, and more energy in total.',
      simple: 'Climbing costs energy. A higher orbit is farther up, so it took energy to get there. Out there gravity pulls less. So a slower speed is enough to stay in the circle.',
      concepts: ['m-orbit-energy', 'm-gravitation', 'm-ke', 'm-pe'],
      figure: orb([], `A planet with two round orbits. The ${it} starts in the ${up ? 'small' : 'big'} one.`),
      stem: `A ${full} moves around a planet in a round orbit. Its engines then bring it into another round orbit with a ${up ? big : 'smaller'} radius. Compare the two orbits. What happens to the kinetic energy of the ${it}, to the potential energy of the ${it} and the planet, and to the total energy? The potential energy is zero very far away.`,
      hint: 'Write all three energies with the radius $r$. Watch the minus signs.',
      heads: ['Kinetic', 'Potential', 'Total'],
      ...mixed([
        row(change.solve(p), null, `The ${hi} orbit is ${up ? 'slower' : 'faster'}, but its total energy is ${up ? 'higher' : 'lower'}.`, `Right. $K = \\frac{GMm}{2r}$ ${up ? 'gets smaller' : 'grows'}. $U = -\\frac{GMm}{r}$ and $E = -\\frac{GMm}{2r}$ are negative. ${up ? 'Their size shrinks, so they move up toward zero.' : 'Their size grows, so they move down, away from zero.'}`, `The potential energy changes twice as much as the kinetic energy, and the other way. So the potential energy decides what happens to the total.`),
        row(T['m-orbit-fast-high'][0], 'm-orbit-fast-high', `A ${up ? 'higher orbit is slower, not faster' : 'lower orbit is faster, not slower'}.`, `Gravity has to bend the path: $v^2 = \\frac{GM}{r}$. With a ${up ? 'bigger' : 'smaller'} $r$, the speed is ${up ? 'smaller' : 'bigger'}, and so is the kinetic energy.`, 'Compare two real cases. The Moon is far away and needs a month for one trip. The space station is close and needs about an hour and a half.'),
        row(T['m-orbit-minus'][0], 'm-orbit-minus', 'This forgets that the potential energy and the total energy are negative.', `The size of $U$ gets ${up ? 'smaller' : 'bigger'}, but $U$ is negative. So $U$ itself goes ${up ? 'up, toward zero' : 'down, away from zero'}. The same holds for $E$.`, `Think of money that you owe. If you owe $${up ? 5 : 10}$ dollars in place of $${up ? 10 : 5}$, you are ${up ? 'better' : 'worse'} off, even though the number got ${up ? 'smaller' : 'bigger'}.`),
        row(T['m-orbit-e-same'][0], 'm-orbit-e-same', 'The engines did work, so the total energy changed.', `The total energy stays the same only while gravity alone acts. To change from one round orbit to another, the engines have to ${up ? 'add' : 'take away'} energy.`, 'Put in the formula: $E = -\\frac{GMm}{2r}$ depends on $r$. A different radius means a different total energy.'),
      ]),
      steps: [
        W('Start with the speed.', `$\\frac{GMm}{r^2} = \\frac{mv^2}{r}$ gives $K = \\frac{GMm}{2r}$. With a ${up ? 'bigger' : 'smaller'} $r$, $K$ ${up ? 'decreases' : 'increases'}.`, `Farther out, gravity is weaker and the circle is wider. So a slower speed is enough. Closer in, it has to be faster.`, orb([{ dir: 'tan', len: 44, label: 'v', cls: 'qf-net' }], 'The satellite moves along its round orbit with the velocity v.')),
        W('Look at the potential energy.', `$U = -\\frac{GMm}{r}$. With a ${up ? 'bigger' : 'smaller'} $r$, it goes ${up ? 'up, closer to zero' : 'down, farther below zero'}.`, 'It is zero very far away and negative everywhere else. Moving away from a planet is like climbing out of a well.', eb([[up ? 'small orbit' : 'big orbit', ['U', -2 * k1, 'qf-neg']], [up ? 'big orbit' : 'small orbit', ['U', -2 * k2, 'qf-neg']]], 'Both bars hang below zero. The bar of the bigger orbit is shorter.')),
        W('Add the two.', `$E = K + U = -\\frac{GMm}{2r}$. It goes ${up ? 'up' : 'down'} too.`, 'The potential energy changes by twice as much as the kinetic energy. So the total follows the potential energy.', eb([[up ? 'small orbit' : 'big orbit', ...keu(k1)], [up ? 'big orbit' : 'small orbit', ...keu(k2)]], 'All three energies for both orbits. In the bigger orbit every bar is shorter.')),
        W('Check with the engines.', `The engines have to ${up ? 'do positive work to lift' : 'take energy away to lower'} the ${it}. So the total energy ${up ? 'increases' : 'decreases'}.`, 'This is the quick test for the total. Climbing costs energy, and coming down gives it back.', orb([], `The ${it} and both of its orbits.`)),
      ],
      check: `Try numbers. Say $GMm = 12$ and $r$ goes from $${up ? 1 : 2}$ to $${up ? 2 : 1}$. Then $K$ goes from $${up ? 6 : 3}$ to $${up ? 3 : 6}$, $U$ from $${up ? -12 : -6}$ to $${up ? -6 : -12}$, and $E$ from $${up ? -6 : -3}$ to $${up ? -3 : -6}$.`,
      see: { kind: 'orbit-energy', params: { r: up ? 2 : 4 }, say: 'Make the orbit bigger and smaller. Watch which bars go up and which go down.' },
      mistakes: [{ id: 'm-orbit-minus', text: '**Closer to zero is higher.** Mind the minus sign.' }, { id: 'm-orbit-fast-high', text: '**High orbits are slow orbits.**' }],
      more: `It sounds strange: the engines push ${up ? 'forward, and the satellite ends up slower' : 'backward, and the satellite ends up faster'}. Gravity does the rest while it ${up ? 'climbs' : 'falls closer'}.`,
    };
  },
};

const COMETS = [['comet', 'comet', 'the Sun', 'million km'], ['asteroid', 'asteroid', 'the Sun', 'million km'], ['space probe', 'probe', 'the Sun', 'million km']];
const ellipse = {
  id: 'mech-l20-ellipse', ref: null, lesson: 20, unit: 6, topic: '6.6', concept: 'Speed on an oval orbit', difficulty: 3, format: 'number with units',
  gold: { a: 100, k: 4, v: 48, o: 0 },
  params: (r) => ({ a: pick(r, [80, 90, 100, 120, 150]), k: pick(r, [2, 3, 4, 5]), v: pick(r, [30, 36, 40, 48]), o: pick(r, [0, 1, 2]), s: pick(r, [0, 1]) }),
  solve: (p) => (p.s ? p.v : p.v / p.k),
  traps: (p) => (p.s ? { 'm-orbit-oval-same': [p.v / p.k], 'm-orbit-oval-square': [p.v * p.k], 'm-orbit-oval-root': [(p.v / p.k) * Math.sqrt(p.k)] } : { 'm-orbit-oval-same': [p.v], 'm-orbit-oval-square': [p.v / p.k ** 2], 'm-orbit-oval-root': [p.v / Math.sqrt(p.k)] }),
  make(p) {
    const { a, k, v } = p, s = !!p.s, [full, it, sun, u] = COMETS[p.o], far = a * k, slow = v / k, x = ellipse.solve(p), T = ellipse.traps(p), given = s ? slow : v, [G, A] = s ? ['Q', 'P'] : ['P', 'Q'], [sm, sq, rt] = [T['m-orbit-oval-same'][0], T['m-orbit-oval-square'][0], T['m-orbit-oval-root'][0]];
    const g = (more, alt) => F('oval', { names: { near: 'P', far: 'Q' }, show: [], ...more }, alt), op = s ? `(${k})` : `\\frac{1}{${k}}`;
    return {
      idea: 'Gravity always points at the Sun, so it cannot twist the orbit. The angular momentum is the same at both ends.',
      simple: `Swing a ball on a string around your finger and let the string wind up. The ball gets faster as it comes closer. The ${it} does the same when it comes closer to the Sun.`,
      concepts: ['m-angmom', 'm-lconserve', 'm-gravitation', 'm-ellipse'],
      figure: g({}, `An oval orbit around the Sun. The point P is closest to the Sun, and the point Q is farthest away.`),
      stem: `${/^a/.test(full) ? 'An' : 'A'} ${full} moves around ${sun} on an oval orbit, as shown. At its closest point $P$ it is $${a}$ ${u} from the center of ${sun}. At its farthest point $Q$ it is $${far}$ ${u} away. At $${G}$ it moves at $${f3(given)}$ km/s. How fast does it move at $${A}$?`,
      hint: `Gravity points straight at ${sun}. What does that say about the torque on the ${it}?`,
      ...mixed([
        C(KMS(x), x, null, `The angular momentum is the same at both ends, so the ${s ? 'shorter' : 'longer'} distance goes with the ${s ? 'higher' : 'lower'} speed.`, `Right. $mv_Pr_P = mv_Qr_Q$. The distance at $Q$ is $${k}$ times as big, so the speed there is $${k}$ times as small. At $${A}$ it is $${f3(x)}$ km/s.`, `The mass cancels. A small stone on the same orbit would have exactly the same speeds.`),
        C(KMS(sm), sm, 'm-orbit-oval-same', 'That would be true for a round orbit, but this one is an oval.', `On an oval, the distance to ${sun} changes. With the same speed at both ends, $mvr$ would be different at $P$ and at $Q$. But no torque acts, so it has to stay the same.`, `Energy says the same thing. Closer to ${sun} the potential energy is lower, so the kinetic energy has to be higher.`),
        C(KMS(sq), sq, 'm-orbit-oval-square', 'This squares the distance, as in the law of gravity.', `The force of gravity goes with $\\frac{1}{r^2}$. But angular momentum is $mvr$, with a plain $r$. So the speed changes by a factor of $${op}$, not by its square.`, 'Ask which rule you are using. Here it is angular momentum, and it has only one power of $r$.'),
        C(KMS(rt), rt, 'm-orbit-oval-root', 'This compares two different round orbits, not two points of one oval.', `The rule $v = \\sqrt{\\frac{GM}{r}}$ is only for round orbits. It would give a factor of $\\sqrt{${k}}$. On one oval orbit, use $mvr$ at both ends.`, 'At the near end of an oval, the speed is higher than in a round orbit there. That is why it flies out again.'),
      ]),
      steps: [
        W('Check the torque.', `Gravity points straight at ${sun}. So it has no lever arm about ${sun}, and its torque is zero.`, 'A pull that points at the center cannot twist around that center. It can only bend the path.', g({ ends: false, at: 60, vel: true }, 'At a point of the oval, the pull points at the Sun and the velocity points along the path.')),
        W('Keep the angular momentum.', 'Without a torque, $L$ stays the same on the whole orbit. So $L_P = L_Q$.', 'Torque is the rate at which angular momentum changes. With zero torque, nothing can change it.', barsOf([['at P', ['L', 0.6, 'qf-acc2']], ['at Q', ['L', 0.6, 'qf-acc2']]], 'The bars for angular momentum at P and at Q are equally tall.')),
        W('Write it for both ends.', `At $P$ and $Q$ the velocity is at a right angle to the line from ${sun}. So $L = mvr$ there, and $v_Pr_P = v_Qr_Q$.`, 'Only at these two points is the full distance also the lever arm. In between, you would need the sine of the angle.', g({ show: ['v', 'r'] }, 'At P the velocity arrow is long and the distance is short. At Q it is the other way around.')),
        W('Put in the numbers.', s ? `$v_P = \\frac{(${f3(slow)})(${far})}{${a}} = ${f3(v)}$ km/s` : `$v_Q = \\frac{(${v})(${a})}{${far}} = ${f3(slow)}$ km/s`, 'The units of length cancel, as long as both distances use the same unit. So there is no need to change them into meters.', barsOf([['at P', ['r', 0.9 / k, 'qf-acc'], ['v', 0.9, 'qf-net']], ['at Q', ['r', 0.9, 'qf-acc'], ['v', 0.9 / k, 'qf-net']]], 'At P the distance is short and the speed is high. At Q the distance is long and the speed is low.')),
      ],
      check: `Multiply both pairs. At $P$: $(${v})(${a}) = ${v * a}$. At $Q$: $(${f3(slow)})(${far}) = ${f3(slow * far)}$. They match, and the ${it} is faster where it is closer.`,
      mistakes: [{ id: 'm-orbit-oval-root', text: '**Round-orbit formulas do not work on an oval.** Use angular momentum.' }, { id: 'm-orbit-oval-square', text: '**Angular momentum has a plain $r$.** The square belongs to the force.' }],
      more: `This is also why the line from ${sun} to the ${it} sweeps over equal areas in equal times. Near ${sun} the line is short but turns fast. Far away it is long but turns slowly.`,
    };
  },
};

const WORLDS = [['planet', 'planet'], ['moon', 'moon'], ['dwarf planet', 'world']];
const word = (x) => ({ 2: 'twice', 3: 'three times', 4: 'four times', 8: 'eight times', 9: 'nine times', 0.5: 'half', 0.25: 'one quarter of' }[x]);
const escape = {
  id: 'mech-l20-escape', ref: null, lesson: 20, unit: 6, topic: '6.6', concept: 'Escape speed', difficulty: 3, format: 'expression',
  gold: { k: 9, s: 4, o: 0 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 8, 9, 0.5]), s: pick(r, [2, 3, 4, 0.5, 0.25]), o: pick(r, [0, 1]) }),
  valid: (p) => distinct([escape.solve(p), ...Object.values(escape.traps(p)).flat()]),
  solve: (p) => Math.sqrt(p.k / p.s),
  traps: (p) => ({ 'm-escape-no-root': [p.k / p.s], 'm-escape-mass-only': [Math.sqrt(p.k)], 'm-escape-upside': [Math.sqrt(p.k * p.s)] }),
  make(p) {
    const { k, s } = p, [full, it] = WORLDS[p.o], x = escape.solve(p), top = (v) => { for (let d = 1; d < 20; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return [Math.round(v * d), d]; return [v, 1]; };
    const rt = (v) => { const [a, b] = top(Math.sqrt(v)), [n, d] = top(v); return Number.isInteger(a) ? by(a, b, 'v_0') : `\\sqrt{${fr(n, d)}}\\,v_0`; }, pl = (v) => by(...top(v), 'v_0'), N = (v) => fr(...top(v)), right = rt(k / s), big = Math.max(1, s), pic = (alt) => F('wheels', { disks: [{ cx: 96, cy: 96, R: 58 / big, name: 'A' }, { cx: 232, cy: 96, R: (58 * s) / big, name: 'B' }] }, alt);
    return {
      idea: 'To escape, the starting energy has to pay for the whole climb out of the well. Nothing has to be left at the end.',
      simple: `Throw a ball up, and it comes back. Throw it harder, and it goes higher. With one certain speed, it just never comes back. That speed depends on how heavy the ${it} is and how close you are to its middle.`,
      concepts: ['m-escape', 'm-gravitation', 'm-pe', 'm-ke'],
      figure: pic(`Two ${it === 'planet' ? 'planets' : 'moons'}, A and B, of different size.`),
      stem: `The escape speed from the surface of a ${full} A is $v_0$. A ${full} B has ${word(k)} the mass of A and ${word(s)} the radius of A. Neither one has air, and neither one spins. What is the escape speed from the surface of B?`,
      hint: 'To just escape, the total energy has to be zero. Solve that for the speed.',
      ...mixed([
        C(`$${right}$`, x, null, 'More mass makes it harder to escape, and a bigger radius makes it easier.', `Right. $v = \\sqrt{\\frac{2GM}{R}}$. The mass changes by $${N(k)}$ and the radius by $${N(s)}$, so $v$ changes by $\\sqrt{\\frac{${N(k)}}{${N(s)}}}$. That gives $${right}$.`, 'The mass of the thing that escapes is not in the formula. A pebble and a rocket need the same speed.'),
        C(`$${pl(k / s)}$`, k / s, 'm-escape-no-root', 'This is the change in the speed squared.', `The energy equation gives $v^2 = \\frac{2GM}{R}$. So $v^2$ changes by $${N(k / s)}$, and the speed changes by the square root of that.`, 'Kinetic energy has $v^2$. When you solve an energy equation for a speed, a root comes at the end.'),
        C(`$${rt(k)}$`, Math.sqrt(k), 'm-escape-mass-only', 'This leaves out the radius.', `The mass alone would give a factor of $\\sqrt{${N(k)}}$. But the surface of B is at a different distance from its center, and the energy of the climb depends on that: $\\frac{GMm}{R}$.`, `A bigger radius means that you start higher up in the well. Then less speed is enough.`),
        C(`$${rt(k * s)}$`, Math.sqrt(k * s), 'm-escape-upside', 'This puts the radius on top, but it belongs on the bottom.', `In $\\sqrt{\\frac{2GM}{R}}$ the radius divides. From a surface that is farther from the center, gravity is weaker, and it is easier to get away.`, `Squeeze a ${it} to a smaller size with the same mass. Its surface gets closer to the center, and it gets harder to leave.`),
      ]),
      steps: [
        W('Say what "just escape" means.', 'It gets very far away and has no speed left there. So at the end $K = 0$ and $U = 0$.', 'With less speed it would turn around and fall back. With more speed it would still be moving far away. Just escaping is the limit between the two.', eb([['at the surface', ['K', 0.75, 'qf-net'], ['U', -0.75, 'qf-neg']], ['far away', ['K', 0, 'qf-net'], ['U', 0, 'qf-neg']]], 'At the surface, K is as far above zero as U is below it. Far away both are zero.')),
        W('Write the energy equation.', '$\\frac{1}{2}mv^2 - \\frac{GMm}{R} = 0$', 'Only gravity acts, so the total energy stays the same. It is zero at the end, so it was zero at the start.', eb([['total', ['K', 0.75, 'qf-net'], ['U', -0.75, 'qf-neg'], ['E', 0, 'qf-acc']]], 'K and U have the same size, so their sum is zero.')),
        W('Solve for the speed.', '$v^2 = \\frac{2GM}{R}$, so $v = \\sqrt{\\frac{2GM}{R}}$.', `The small mass $m$ cancels. Only the mass and the radius of the ${it} are left.`, F('wheels', { disks: [{ cx: 160, cy: 100, R: 62, rl: 'R', ra: 20, rx: -4, ry: 20 }] }, `A ${it} of radius R.`)),
        W('Compare B with A.', `$\\frac{M}{R}$ changes by $\\frac{${N(k)}}{${N(s)}} = ${N(k / s)}$. The speed changes by the root of that: $v = ${right}$.`, 'The $2$ and the $G$ are the same for both, so they drop out. Take the root at the very end.', barsOf([['M divided by R', ['A', 0.9 / Math.max(1, k / s), 'qf-acc2'], ['B', (0.9 * (k / s)) / Math.max(1, k / s), 'qf-acc2']], ['escape speed', ['A', 0.9 / Math.max(1, x), 'qf-net'], ['B', (0.9 * x) / Math.max(1, x), 'qf-net']]], 'The escape speed changes less than M divided by R, because of the root.')),
      ],
      check: `Test extremes. A heavier ${it} holds on more tightly, so a bigger $M$ has to raise the speed. A bigger $R$ has to lower it. The formula does both.`,
      mistakes: [{ id: 'm-escape-no-root', text: '**Take the root.** The energy has the speed squared.' }, { id: 'm-escape-mass-only', text: '**Mass and radius both count.**' }],
      more: 'The escape speed is $\\sqrt{2}$ times the speed of a round orbit right at the surface. So a satellite close to the ground already has about $71\\%$ of the speed that it needs to get away.',
    };
  },
};

export const MECH_L20 = [energy, change, ellipse, escape].map(withIdeas);
