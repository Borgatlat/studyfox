// AP Physics C: Mechanics, Unit 6 question templates for lesson 19 (rolling). Lesson 17 is in unit6.js, lesson 18 in unit6-momentum.js,
// lesson 20 in unit6-orbits.js. Same shape as js/content/em/templates.js, with the full explanation, and every step has its own drawing.
// `ref` names the private question an exam-style twin shares a skill with; everything else about it is StudyFox's own. DOM-free.
import { pick, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, withIdeas } from './unit2.js';
import { W, barsOf } from './unit3.js';
import { mixed, G10 } from './unit5-twostep.js';

/** Round things: name with its material, short name, shape for the drawing, and I = (n/d)mR². */
export const ROUND = [
  { full: 'thin metal ring', it: 'ring', shape: 'hoop', n: 1, d: 1 },
  { full: 'solid wooden disk', it: 'disk', shape: 'disk', n: 1, d: 2 },
  { full: 'solid ball', it: 'solid ball', shape: 'ball', n: 2, d: 5 },
  { full: 'hollow ball', it: 'hollow ball', shape: 'shell', n: 2, d: 3 },
];
const c = (o) => o.n / o.d, I = (o) => `${o.n === o.d ? '' : fr(o.n, o.d)}mR^2`, KS = (o) => (o.n === o.d ? fr(1, 2) : fr(o.n, 2 * o.d));
const ramp = (params, alt) => F('ramp', params, alt);
const MOVE = (v, t = 'moving') => [t, v, 'qf-net'], SPIN = (v, t = 'spin') => [t, v, 'qf-acc2'], HIGH = (v, t = 'height') => [t, v, 'qf-neg'];
export const MPS = (x) => `$${f3(x)}$ m/s`;

// ===== Lesson 19: rolling ========================================================================================
const climb = {
  id: 'mech-l19-ramp', ref: 'm70', lesson: 19, unit: 6, topic: '6.5', concept: 'Who rolls higher', difficulty: 3, format: 'statement',
  gold: { a: 3, b: 1, o: 0 },
  params: (r) => ({ a: pick(r, [0, 1, 2, 3]), b: pick(r, [0, 1, 2, 3]), o: pick(r, [0, 1]) }),
  valid: (p) => p.a !== p.b,
  solve: () => 'more',
  traps: () => ({ 'm-climb-same': ['same'], 'm-climb-easy': ['easy'], 'm-roll-friction-loss': ['loss'] }),
  make(p) {
    const A = ROUND[p.a], B = ROUND[p.b], [H, L] = c(A) > c(B) ? [A, B] : [B, A], flip = !!p.o, hi = 0.86, lo = (hi * (1 + c(L))) / (1 + c(H)), u = 0.27;
    const two = (alt, more = {}) => ramp({ flat: true, flip, deg: 26, items: [{ shape: A.shape, floor: true, x: 28, R: 13, name: A.it, nx: flip ? -4 : 4, ny: -20 }, { shape: B.shape, floor: true, x: 66, R: 13 }], ...more }, alt);
    return {
      idea: 'Both move equally fast, but one carries more energy in its spin. More energy at the bottom means a higher climb.',
      simple: `Think of two kids who run at the same speed. One of them also carries a spinning top. That one brings extra energy to the hill. All of that energy can be turned into height.`,
      concepts: ['m-krot', 'm-inertia', 'm-rolling', 'm-pe'],
      figure: ramp({ flat: true, flip, deg: 26, items: [{ shape: A.shape, floor: true, x: 28, R: 13 }, { shape: B.shape, floor: true, x: 66, R: 13 }] }, `A ${A.it} and a ${B.it} on a level floor in front of a ramp.`),
      stem: `A ${A.full} and a ${B.full} have equal masses and equal radii. The ${A.it} has rotational inertia $${I(A)}$, and the ${B.it} has $${I(B)}$. Both roll without slipping across a level floor, and their centers move equally fast. Then each one rolls up the same ramp, still without slipping, until it stops for a moment. Which one gets higher, and why?`,
      hint: 'Each one has two kinds of kinetic energy at the bottom. Which kind is different?',
      ...mixed([
        C(`The ${H.it}, because at the same speed it has more rotational kinetic energy.`, 'more', null, 'Equal speeds give equal energy of moving, but not equal energy of spinning.', `Right. Rolling means $\\omega = \\frac{v}{R}$ for both. So the one with more rotational inertia has more energy in its spin. All of the energy turns into $mgh$ on the way up.`, `With numbers: the ${H.it} starts with $${fr(H.n + H.d, 2 * H.d)}mv^2$ and the ${L.it} with $${fr(L.n + L.d, 2 * L.d)}mv^2$. The heights have the same ratio.`),
        C('They get equally high, because they start at the same speed.', 'same', 'm-climb-same', 'That counts only the energy of moving and leaves out the spin.', 'This would be true if they slid without friction and without turning. Then only $\\frac{1}{2}mv^2$ would turn into height. But both of them spin, and the spin has energy too.', 'Equal speed does not mean equal energy. Ask about both kinds of kinetic energy each time something rolls.'),
        C(`The ${L.it}, because less rotational inertia makes it easier to keep turning.`, 'easy', 'm-climb-easy', 'Easy to turn also means that its spin holds less energy.', `The ${L.it} is easier to spin up. But it is also easier to stop, because its spin holds less energy. With less energy at the bottom, it cannot get as high.`, `The ${L.it} would win a race down the ramp from rest. Going up is different, because now both start with the same speed, not with the same energy.`),
        C(`The ${L.it}, because friction takes more energy from the ${H.it}.`, 'loss', 'm-roll-friction-loss', 'Static friction takes no energy from something that rolls without slipping.', 'The point that touches the ramp does not slide. So the static friction acts on a point at rest and does no work. No energy turns into heat.', 'Friction does change the spin here. It moves energy from the spin into the climb, but it does not take any away.'),
      ]),
      steps: [
        W('List the energy at the bottom.', 'Each one moves forward and also spins. So $K = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$.', 'A rolling object does two things at once, and each one needs energy. Leaving out the spin is the most common slip.', two('Both roll toward the ramp at the same speed.', { go: { dir: 'up', label: 'v', up: 26 } })),
        W('Trade the spin for the speed.', `Rolling without slipping gives $\\omega = \\frac{v}{R}$. For the ${A.it}, $\\frac{1}{2}I\\omega^2 = ${KS(A)}mv^2$. For the ${B.it}, it is $${KS(B)}mv^2$.`, 'Now both parts use the same $v$, so they can be compared. The radius cancels.', F('roll', { layer: 'sum', parts: true, pts: ['center', 'bottom'] }, 'A rolling wheel. Its center moves forward, and the point on the floor stands still.')),
        W('Compare the two totals.', `The energy of moving is the same. The ${H.it} has more energy of spinning, because $${I(H)}$ is more than $${I(L)}$.`, 'More of its mass sits far from the center. That mass has to move faster around, so the spin holds more energy.', barsOf([[H.it, MOVE(0.5 * 0.9), SPIN(0.5 * 0.9 * c(H))], [L.it, MOVE(0.5 * 0.9), SPIN(0.5 * 0.9 * c(L))]], `The bars for moving are equal. The spin bar of the ${H.it} is taller.`)),
        W('Turn all of it into height.', `At the top both have stopped, so $mgh = K$. The ${H.it} had more $K$, so it gets a bigger $h$.`, 'Static friction does no work here, and nothing else takes energy away. So all the energy of the motion ends up as height.', ramp({ flat: true, flip, deg: 26, items: [{ shape: H.shape, at: hi, R: 10, name: H.it, ny: -17 }, { shape: L.shape, at: lo, R: 10, name: L.it, nx: flip ? -16 : 16, ny: 32 }] }, `The ${H.it} has stopped higher on the ramp than the ${L.it}.`)),
      ],
      check: `Put in the numbers. The ${H.it} reaches $h = ${fr(H.n + H.d, 2 * H.d)}\\frac{v^2}{g}$ and the ${L.it} only $${fr(L.n + L.d, 2 * L.d)}\\frac{v^2}{g}$. Something that slides without spinning would reach $${fr(1, 2)}\\frac{v^2}{g}$, the least of all.`,
      see: { kind: 'ramp-roll', params: { c: H.shape, way: 'up' }, say: `Switch between the ${H.it} and the ${L.it}. Watch how high each one gets.` },
      mistakes: [{ id: 'm-climb-same', text: '**Same speed is not same energy.** Count the spin too.' }, { id: 'm-roll-friction-loss', text: '**Rolling without slipping loses no energy to friction.**' }],
      more: `The masses do not matter at all. A ${H.it} that is ten times as heavy has ten times the energy, but it also needs ten times the energy to climb.`,
    };
  },
};

const race = {
  id: 'mech-l19-race', ref: null, lesson: 19, unit: 6, topic: '6.5', concept: 'A race down a ramp', difficulty: 3, format: 'statement',
  gold: { s: [2, 0, 1], m: [1, 3, 2], R: [4, 5, 8], o: 0 },
  params: (r) => ({ s: pick(r, [[2, 0, 1], [1, 0, 3], [2, 3, 0], [2, 1, 3], [0, 2, 1], [3, 1, 0], [1, 3, 0], [3, 0, 2], [0, 1, 3]]), m: pick(r, [[1, 3, 2], [2, 1, 3], [3, 2, 1], [2, 3, 1], [1, 2, 4], [4, 1, 2]]), R: pick(r, [[4, 5, 8], [8, 4, 6], [5, 8, 4], [6, 5, 9], [9, 4, 6]]), o: pick(r, [0, 1]) }),
  valid: (p) => new Set([race.solve(p), ...Object.values(race.traps(p)).flat()]).size === 4,
  solve: (p) => p.s.indexOf(p.s.reduce((a, b) => (c(ROUND[b]) < c(ROUND[a]) ? b : a))),
  traps: (p) => ({ 'm-race-heavy': [p.m.indexOf(Math.max(...p.m))], 'm-race-big': [p.R.indexOf(Math.max(...p.R))], 'm-race-tie': [3] }),
  make(p) {
    const O = p.s.map((k) => ROUND[k]), w = race.solve(p), T = race.traps(p), hv = T['m-race-heavy'][0], bg = T['m-race-big'][0], win = O[w], flip = !!p.o, sizes = p.R.map((x) => 9 + x * 1.1), names = O.map((o) => o.it), order = [0, 1, 2].sort((x, y) => c(O[x]) - c(O[y]));
    const list = O.map((o, i) => `a ${o.full} ($${p.m[i]}.0$ kg, radius $${p.R[i]}.0$ cm, $I = ${I(o)}$)`);
    const bar = (i) => [O[i].it, MOVE(0.9 / (1 + c(O[i]))), SPIN((0.9 * c(O[i])) / (1 + c(O[i])))];
    return {
      idea: 'The one that puts the least energy into its spin has the most left for speed. Mass and size do not matter.',
      simple: 'Picture three shopping bags with the same money. Each one has to pay for two things: moving and spinning. The one that pays the least for spinning has the most left for moving.',
      concepts: ['m-krot', 'm-inertia', 'm-rolling', 'm-pe'],
      figure: ramp({ flip, deg: 24, items: O.map((o, i) => ({ shape: o.shape, at: 0.9 - i * 0.33, R: sizes[i], name: o.it })) }, `Three round things on a ramp: a ${names[0]}, a ${names[1]} and a ${names[2]}.`),
      stem: `Three round things are let go from rest on a ramp, one after the other, from the same height: ${list[0]}, ${list[1]}, and ${list[2]}. Each one rolls down without slipping. The drawing only shows what they look like. Which one takes the least time to reach the bottom?`,
      hint: 'Write the energy equation with $m$ and $R$ as letters. What cancels?',
      ...mixed([
        C(`The ${win.it}, because the smallest share of its energy goes into the spin.`, w, null, `Its rotational inertia is the smallest fraction of its mass times its radius squared.`, `Right. For $I = ${I(win)}$, a share of $${fr(win.n, win.n + win.d)}$ of the energy goes into the spin. That is the smallest share of the three, so its center moves fastest.`, `The order at the bottom is: ${order.map((i) => O[i].it).join(', then ')}. Only the fraction in front of $mR^2$ decides it.`),
        C(`The ${O[hv].it}, because it has the most mass.`, hv, 'm-race-heavy', 'More mass means more pull, but also more to speed up.', `Gravity does pull harder on $${p.m[hv]}.0$ kg. But more mass is also harder to speed up and harder to spin up. The mass cancels, just as it does for things that fall.`, `The ${O[hv].it} puts a share of $${fr(O[hv].n, O[hv].n + O[hv].d)}$ of its energy into the spin. That is more than the ${win.it} does, so it falls behind.`),
        C(`The ${O[bg].it}, because a bigger radius covers more ground in each turn.`, bg, 'm-race-big', 'A bigger one also turns more slowly, so the size cancels.', `A radius of $${p.R[bg]}.0$ cm gives more ground in each turn, but also fewer turns each second. In the energy equation $\\omega = \\frac{v}{R}$, so $R$ cancels.`, 'A small ball and a big ball of the same kind would reach the bottom together. You can test that with a marble and a bowling ball.'),
        C('All three tie, because they drop the same height.', 3, 'm-race-tie', 'The height gives each one energy, but they split it differently.', 'Equal heights mean equal energy for each kilogram. But part of it goes into the spin, and that part is different for each shape. So the speeds differ.', 'Three things that slide down without friction would tie. The spin makes the difference here.'),
      ]),
      steps: [
        W('Follow the energy.', '$mgh = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$', 'Each one starts at rest at the same height. Rolling without slipping loses no energy, so the height pays for both kinds of kinetic energy.', barsOf([['at the top', HIGH(0.9)], ['at the bottom', MOVE(0.55), SPIN(0.35)]], 'The energy of height at the top equals moving and spinning together at the bottom.')),
        W('Put in the shape.', 'Write $I = \\beta mR^2$, where $\\beta$ is the fraction in front. With $\\omega = \\frac{v}{R}$ the spin part is $\\frac{1}{2}\\beta mv^2$.', 'The fraction says how far out the mass sits. Nothing else about the shape matters for this race.', F('shapes', { panels: O.map((o) => ({ shape: { hoop: 'hoop', disk: 'disk', ball: 'sphere', shell: 'hoop' }[o.shape], R: 34, name: o.it })) }, 'The three shapes seen from the side.')),
        W('Cancel what you can.', '$mgh = \\frac{1}{2}mv^2(1 + \\beta)$, so $v^2 = \\frac{2gh}{1 + \\beta}$.', 'The mass is in every term, and the radius is gone already. So neither one can decide the race.', barsOf([bar(w), bar(hv), bar(bg)].slice(0, 3), 'Each one splits the same energy into moving and spinning, but in a different way.')),
        W('Pick the smallest fraction.', `The fractions are ${O.map((o) => `$${o.n === o.d ? '1' : fr(o.n, o.d)}$ for the ${o.it}`).join(', ')}. The smallest one wins: the ${win.it}.`, 'A small fraction on the bottom leaves a big speed. It is faster at every height on the way down, so it also needs the least time.', ramp({ flip, deg: 24, items: order.map((i, k) => ({ shape: O[i].shape, at: 0.16 + k * 0.28, R: sizes[i], name: O[i].it })) }, `The ${win.it} is ahead on the way down.`)),
      ],
      check: `Try $h = 1.0$ m with $g = 10\\ \\text{m/s}^2$. The speeds at the bottom are ${order.map((i) => `$${f3(Math.sqrt(20 / (1 + c(O[i]))))}$ m/s`).join(', ')}, in the same order as the fractions.`,
      see: { kind: 'ramp-roll', params: { c: win.shape, way: 'down' }, say: 'Try all four shapes. Then change the mass and watch what does not change.' },
      mistakes: [{ id: 'm-race-heavy', text: '**Mass cancels.** It is in the energy and in what has to be sped up.' }, { id: 'm-race-big', text: '**Size cancels too.** Only the shape decides.' }],
      more: 'From rest, less rotational inertia wins the way down. At the same starting speed, more rotational inertia wins the way up. The two fit together: more inertia is slower to start and slower to stop.',
    };
  },
};

const speed = {
  id: 'mech-l19-speed', ref: null, lesson: 19, unit: 6, topic: '6.5', concept: 'Speed after rolling down', difficulty: 3, format: 'number with units',
  gold: { s: 1, h: 1.2, o: 0 },
  params: (r) => ({ s: pick(r, [0, 1, 2, 3]), h: pick(r, [0.3, 0.45, 0.6, 0.75, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4]), o: pick(r, [0, 1]) }),
  valid: (p) => distinct([speed.solve(p), ...Object.values(speed.traps(p)).flat()]),
  solve: (p) => Math.sqrt((20 * p.h) / (1 + c(ROUND[p.s]))),
  traps: (p) => { const k = c(ROUND[p.s]), E = 20 * p.h; return { 'm-roll-no-spin': [Math.sqrt(E)], 'm-roll-subtract': [Math.sqrt(E * Math.abs(1 - k / 2))], 'm-ke-half': [Math.sqrt(E / 2 / (1 + k))] }; },
  make(p) {
    const O = ROUND[p.s], k = c(O), v = speed.solve(p), T = speed.traps(p), h = f3(p.h), flip = !!p.o, sum = fr(O.n + O.d, 2 * O.d), no = T['m-roll-no-spin'][0], sb = T['m-roll-subtract'][0], hf = T['m-ke-half'][0];
    const g = (more, alt) => ramp({ flip, deg: 26, h: 'h', items: [{ shape: O.shape, at: 0.82, R: 18 }], hat: 'item', ...more }, alt);
    return {
      idea: 'The height pays for two things: moving forward and spinning. So it is slower than something that only slides.',
      simple: `You have a fixed amount of money and two things to buy. What you spend on spinning, you cannot spend on moving. So the ${O.it} arrives slower than a sled on ice.`,
      concepts: ['m-krot', 'm-inertia', 'm-rolling', 'm-pe', 'm-conserve'],
      figure: g({}, `A ${O.it} on a ramp, at height h above the bottom.`),
      stem: `A ${O.full} of mass $m$ and radius $R$ is let go from rest on a ramp. It rolls down without slipping, and its center drops by $h = ${h}$ m, as shown. Its rotational inertia about the center is $${I(O)}$. How fast does its center move at the bottom? ${G10}`,
      hint: `At the bottom the ${O.it} has two kinds of kinetic energy. Use $\\omega = \\frac{v}{R}$ to write both with $v$.`,
      ...mixed([
        C(MPS(v), v, null, 'The height pays for the motion and for the spin.', `Right. $mgh = \\frac{1}{2}mv^2 + ${KS(O)}mv^2 = ${sum}mv^2$. So $v = \\sqrt{\\frac{gh}{${f3((1 + k) / 2)}}} = ${f3(v)}$ m/s.`, 'Neither the mass nor the radius is in the answer. A bigger one of the same shape arrives at exactly the same speed.'),
        C(MPS(no), no, 'm-roll-no-spin', 'This leaves out the energy of the spin.', `This is $\\sqrt{2gh}$, the speed of something that slides without friction. But the ${O.it} also spins, and a share of $${fr(O.n, O.n + O.d)}$ of the energy goes there.`, `So $\\sqrt{2gh} = ${f3(no)}$ m/s is an upper limit. Anything that rolls has to be slower than this.`),
        C(MPS(sb), sb, 'm-roll-subtract', 'This takes the spin off the wrong amount.', `This takes $${KS(O)}$ of $mgh$ away for the spin. But the spin gets $${KS(O)}mv^2$, not $${KS(O)}mgh$. Both parts depend on the speed that you do not know yet.`, 'Collect everything with $v^2$ on one side first. Then divide by what is in front of it.'),
        C(MPS(hf), hf, 'm-ke-half', 'This forgets the one half in both kinetic energies.', `Both $\\frac{1}{2}mv^2$ and $\\frac{1}{2}I\\omega^2$ have a one half. Without it, the energy at the bottom comes out twice as big as the energy at the top.`, `Check it: at $${f3(hf)}$ m/s the ${O.it} would have only half of the energy that the height gave it. The rest would have to go somewhere.`),
      ]),
      steps: [
        W('Pick the start and the end.', `Start: at rest, $${h}$ m up. End: at the bottom, moving and spinning.`, 'Energy only needs two moments. The way between them does not matter, and neither does the angle of the ramp.', g({ items: [{ shape: O.shape, at: 0.82, R: 18 }, { shape: O.shape, at: 0.1, R: 18, ghost: true }] }, `The ${O.it} at the top, and faded at the bottom.`)),
        W('Write the energy equation.', '$mgh = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$', 'Friction here is static and does no work. So all of the energy from the height is still there at the bottom.', barsOf([['at the top', HIGH(0.9)], ['at the bottom', MOVE(0.9 / (1 + k)), SPIN((0.9 * k) / (1 + k))]], 'One tall bar at the top, split into moving and spinning at the bottom.')),
        W('Trade the spin for the speed.', `$\\omega = \\frac{v}{R}$, so $\\frac{1}{2}I\\omega^2 = \\frac{1}{2}(${I(O)})\\frac{v^2}{R^2} = ${KS(O)}mv^2$.`, 'It rolls without slipping, so the spin and the speed are tied together. Then only one unknown is left.', F('roll', { layer: 'sum', parts: true, pts: ['center', 'bottom'] }, 'A rolling wheel. Its center moves at v, and the bottom point stands still.')),
        W('Collect and solve.', `$mgh = ${sum}mv^2$, so $v^2 = \\frac{(10)(${h})}{${f3((1 + k) / 2)}} = ${f3(v * v)}$ and $v = ${f3(v)}$ m/s.`, 'The mass is in every term, so it cancels. Take the root at the very end.', g({ items: [{ shape: O.shape, at: 0.1, R: 18 }], h: undefined, go: { dir: 'down', label: 'v' } }, `The ${O.it} at the bottom, moving at v.`)),
      ],
      check: `The answer has to be less than $\\sqrt{2gh} = ${f3(no)}$ m/s, the speed without spin. It also has to be more than zero. $${f3(v)}$ m/s fits.`,
      see: { kind: 'ramp-roll', params: { c: O.shape, way: 'down' }, say: 'Watch how the energy splits into moving and spinning, and how the split never changes on the way down.' },
      mistakes: [{ id: 'm-roll-no-spin', text: '**Rolling needs two kinetic energies.** One for moving, one for spinning.' }, { id: 'm-ke-half', text: '**Both of them have a one half.**' }],
      more: `For this shape the split is always the same: $${fr(O.d, O.n + O.d)}$ of the energy goes into moving and $${fr(O.n, O.n + O.d)}$ into the spin, at every moment.`,
    };
  },
};

const ROLLERS = [['solid disk', 'disk', 'disk', 1, 2], ['solid ball', 'ball', 'ball', 2, 5], ['thin hollow ball', 'ball', 'shell', 2, 3], ['spool', 'spool', 'disk', 3, 4], ['roll of tape', 'roll', 'disk', 4, 5]];
const accel = {
  id: 'mech-l19-accel', ref: null, lesson: 19, unit: 6, topic: '6.5', concept: 'Acceleration of something that rolls', difficulty: 4, format: 'expression',
  gold: { s: 0, o: 0 },
  params: (r) => ({ s: pick(r, [0, 1, 2, 3, 4]), o: pick(r, [0, 1]) }),
  solve: (p) => { const [, , , n, d] = ROLLERS[p.s]; return d / (n + d); },
  traps: (p) => { const [, , , n, d] = ROLLERS[p.s]; return { 'm-roll-slide': [1], 'm-roll-gave-friction': [n / (n + d)], 'm-roll-friction-guess': [1 - n / d] }; },
  make(p) {
    const [full, it, shape, n, d] = ROLLERS[p.s], k = n / d, flip = !!p.o, cc = fr(n, d), gs = 'g\\sin\\theta', J = { shape, at: 0.56, R: 26 };
    const g = (more, alt) => ramp({ flip, deg: 26, th: 'θ', items: [J], ...more }, alt);
    return {
      idea: 'Gravity pulls it down the ramp, and friction makes it spin. Write one equation for each and join them.',
      simple: `Gravity has two jobs on a ramp. It has to speed the ${it} up, and it has to get it spinning. Friction hands part of the pull over to the spin. So the ${it} speeds up more slowly than something that slides.`,
      concepts: ['m-torque', 'm-inertia', 'm-friction', 'm-rolling', 'm-link'],
      figure: g({ names: {} }, `A ${it} on a ramp with angle theta.`),
      stem: `A ${full} of mass $m$ and radius $R$ rolls down a ramp without slipping. The ramp makes an angle $\\theta$ with the floor, as shown. The rotational inertia of the ${it} about its center is $${cc}mR^2$. What is the acceleration of its center?`,
      hint: 'Use the two-step: first the forces along the ramp, then the torque about the center. The friction force is in both.',
      ...mixed([
        C(`$${fr(d, n + d)}${gs}$`, d / (n + d), null, 'Friction passes part of the pull on to the spin.', `Right. The forces give $mg\\sin\\theta - f = ma$, and the torque gives $f = ${cc}ma$. Together $mg\\sin\\theta = ${fr(n + d, d)}ma$.`, `Neither $m$ nor $R$ is left. So every ${full} gets the same acceleration on this ramp, big or small.`),
        C(`$${gs}$`, 1, 'm-roll-slide', 'This is for something that slides without friction.', `Without friction, nothing could twist the ${it}. It would slide down without turning. But it rolls, so friction has to pull up the ramp and slow the center down.`, 'The question says that it rolls without slipping. That tells you two things: friction acts, and $a = R\\alpha$.'),
        C(`$${fr(n, n + d)}${gs}$`, n / (n + d), 'm-roll-gave-friction', 'This is the share of the pull that friction takes.', `The friction force is $f = ${fr(n, n + d)}mg\\sin\\theta$. That is the part that goes into the spin. The acceleration of the center uses the rest: $mg\\sin\\theta - f$.`, `The two shares add up to the whole pull: $${fr(n, n + d)} + ${fr(d, n + d)} = 1$. Check which one the question asks for.`),
        C(`$${fr(d - n, d)}${gs}$`, 1 - k, 'm-roll-friction-guess', 'This works out the friction as if it slid freely.', `Here friction is taken as $${cc}mg\\sin\\theta$. But $f = ${cc}ma$, with the real $a$. And $a$ is smaller than $${gs}$, because friction is there.`, 'Keep $a$ as a letter in both equations. Then solve for it once at the end.'),
      ]),
      steps: [
        W('Pick one positive direction.', `Plus is down the ramp. The spin that goes with rolling down is plus too.`, `The ${it} moves down and turns that way at the same time. Giving both a plus keeps the signs simple.`, g({ go: { dir: 'down', label: 'a' }, spin: 'down' }, `The ${it} moves down the ramp and turns along with it.`)),
        W('Draw the forces.', `The weight $mg$ acts at the center. The normal force $N$ and the friction $f$ act where the ${it} touches the ramp.`, 'Each force has its own place. That matters as soon as you ask which of them can twist.', g({ w: 'mg', N: 'N', f: { dir: 'up', label: 'f' } }, `The weight points down from the center, N points away from the ramp, and f points up along the ramp.`)),
        W('Find the way friction points.', `Without friction, the ${it} would slide down the ramp. So static friction $f$ points up the ramp.`, 'Static friction always acts against the slide that would happen. Look at the touching point, not at the whole object.', g({ slip: { dir: 'down', label: 'would slide' }, f: { dir: 'up', label: 'f' } }, 'The touching point would slide down the ramp, so friction points up the ramp.')),
        W('Step one: forces along the ramp.', '$mg\\sin\\theta - f = ma$', 'Only the part of the weight along the ramp speeds it up. The normal force and the rest of the weight cancel.', g({ ws: 'mg sin θ', f: { dir: 'up', label: 'f' } }, 'One arrow down the ramp, mg sin theta, and one shorter arrow f up the ramp.')),
        W('Step two: torque about the center.', `Only friction twists it: $fR = I\\alpha = ${cc}mR^2\\alpha$.`, 'The weight acts at the center, and $N$ points straight at the center. Neither one has a lever arm. Friction has the lever arm $R$.', g({ f: { dir: 'up', label: 'f' }, spin: 'down' }, 'Friction at the edge turns it the way it rolls.')),
        W('Connect the two.', `It does not slip, so $\\alpha = \\frac{a}{R}$. Then $fR = ${cc}mR^2\\cdot\\frac{a}{R}$, and $f = ${cc}ma$.`, 'This is the same trade as for a string on a pulley. The ramp takes the place of the string, and $R$ cancels.', g({ go: { dir: 'down', label: 'a' }, f: { dir: 'up', label: 'f' } }, 'The center speeds up by a while friction acts at the edge.')),
        W('Put them together.', `$mg\\sin\\theta = ma + ${cc}ma = ${fr(n + d, d)}ma$, so $a = ${fr(d, n + d)}${gs}$.`, 'Put $f$ from step two into step one. The mass cancels, and one equation is left.', barsOf([['the pull', ['mg sin θ', 0.9, 'qf-neg']], ['what it does', ['speed up', 0.9 / (1 + k), 'qf-net'], ['spin up', (0.9 * k) / (1 + k), 'qf-acc2']]], 'The pull along the ramp is split into speeding up and spinning up.')),
      ],
      check: `The answer is less than $${gs}$, so friction did hold it back. With no rotational inertia at all, the same steps give exactly $${gs}$. Both make sense.`,
      see: { kind: 'ramp-roll', params: { c: shape === 'shell' ? 'shell' : shape, way: 'down' }, say: 'Change the angle and the shape. Watch the friction force and the acceleration.' },
      mistakes: [{ id: 'm-roll-slide', text: '**Rolling is not sliding.** Friction has to spin it up.' }, { id: 'm-roll-gave-friction', text: '**Two shares, two meanings.** One is friction, the other one is the acceleration.' }],
      more: `You can also use the shortcut $a = \\frac{g\\sin\\theta}{1 + \\beta}$, where $\\beta = ${cc}$ is the fraction in front of $mR^2$. On a free-response question, show both equations, because they earn the points.`,
    };
  },
};

const TRIPS = [['bowling ball', 'ball', 'ball'], ['toy wheel', 'wheel', 'disk'], ['hula hoop', 'hoop', 'hoop'], ['soccer ball', 'ball', 'shell']];
const friction = {
  id: 'mech-l19-friction', ref: null, lesson: 19, unit: 6, topic: '6.5', concept: 'Which way friction points on a ramp', difficulty: 3, format: 'statement',
  gold: { s: 0, o: 0, d: 24 },
  params: (r) => ({ s: pick(r, [0, 1, 2, 3]), o: pick(r, [0, 1]), d: pick(r, [18, 22, 26, 30]) }),
  solve: () => 'up',
  traps: () => ({ 'm-friction-against-motion': ['against'], 'm-friction-helps-motion': ['along'], 'm-friction-none-roll': ['zero'] }),
  make(p) {
    const [full, it, shape] = TRIPS[p.s], flip = !!p.o, J = { shape, at: 0.5, R: 24 };
    const g = (more, alt) => ramp({ flip, deg: p.d, items: [J], ...more }, alt);
    return {
      idea: 'Ask how the touching point would slide without friction. On a ramp that is always down, so friction always points up.',
      simple: `Gravity always pulls down the ramp, whichever way the ${it} happens to move. Without friction, its bottom would slip down the ramp. Friction stops that slip, so it has to push up the ramp.`,
      concepts: ['m-friction', 'm-rolling', 'm-torque'],
      figure: ramp({ flip, deg: p.d, flat: true, items: [{ shape, floor: true, x: 34, R: 20 }, { shape, at: 0.6, R: 20, ghost: true }] }, `A ${it} in front of a ramp, and the same ${it} faded part of the way up.`),
      stem: `A ${full} rolls toward a ramp. It rolls up the ramp without slipping, stops for a moment, and rolls back down without slipping. Nothing pushes or drives it. Which way does the static friction from the ramp point while the ${it} is on the ramp?`,
      hint: 'Pretend that the ramp suddenly turns to ice. Which way would the touching point slide?',
      ...mixed([
        C('Up the ramp on both trips.', 'up', null, 'The touching point would slip down the ramp each time, so friction points up.', 'Right. Gravity pulls the center down the ramp on both trips, and it cannot change the spin. So the touching point would slip down the ramp. Static friction points the other way: up.', 'Check it with the spin. On the way up the spin slows down, and on the way down it speeds up. A friction force up the ramp does both.'),
        C('Down the ramp on the way up, and up the ramp on the way down.', 'against', 'm-friction-against-motion', 'This points friction against the motion, but the touching point is not moving.', `Kinetic friction acts against sliding. Here nothing slides: the touching point is at rest for a moment. So look at how it would slide, not at how the ${it} moves.`, `Test the way up. Friction down the ramp would make the ${it} spin faster while its center slows down. Then it could not keep rolling without slipping.`),
        C('Up the ramp on the way up, and down the ramp on the way down.', 'along', 'm-friction-helps-motion', 'This lets friction drive the motion, as if there were an engine.', `An engine can do that for a car, because it twists the wheels. Nothing twists this ${it}. Only gravity acts along the ramp, and it always pulls down.`, `Test the way down. Friction down the ramp would twist against the spin. The ${it} would spin slower while it moves faster, and that is slipping.`),
        C(`There is no friction on either trip, because the ${it} does not slip.`, 'zero', 'm-friction-none-roll', 'It does not slip only because static friction holds it.', `The spin of the ${it} changes on both trips. Something has to twist it. The weight and the normal force have no lever arm about the center, so only friction can do it.`, 'On a level floor at a steady speed, the friction really is zero. There the spin does not have to change.'),
      ]),
      steps: [
        W('Find what pulls along the ramp.', `On both trips, gravity pulls the ${it} down the ramp. The way it moves does not change that.`, 'The weight is the only force that does not depend on the ramp or on the motion. So start with it.', g({ ws: 'mg sin θ' }, 'The part of the weight along the ramp points down the ramp.')),
        W('Take friction away for a moment.', `Then nothing could change the spin, but gravity would still pull the center down. The touching point would slip **down** the ramp.`, 'The weight acts at the center and the normal force points at the center. Neither one can twist it.', g({ slip: { dir: 'down', label: 'would slide' } }, 'An arrow at the touching point shows that it would slide down the ramp.')),
        W('Point friction the other way.', 'Static friction works against that slip. So it points **up** the ramp.', 'Static friction does whatever it takes to keep two surfaces from slipping. It does not care which way the whole object moves.', g({ slip: { dir: 'down', label: 'would slide' }, f: { dir: 'up', label: 'f' } }, 'Friction points up the ramp, opposite to the slide that would happen.')),
        W('Check the way up.', `The ${it} moves up and gets slower, so its spin has to get slower too. Friction up the ramp twists against that spin.`, 'In rolling, the spin always has to match the speed. So look at what the spin needs.', g({ go: { dir: 'up', label: 'v' }, spin: 'up', f: { dir: 'up', label: 'f' } }, 'It rolls up. The friction at the edge twists against the spin.')),
        W('Check the way down.', `The ${it} moves down and gets faster, so its spin has to get faster. Friction up the ramp twists along with that spin.`, 'It is the same force in the same direction. Only the spin has turned around, so now the twist helps it.', g({ go: { dir: 'down', label: 'v' }, spin: 'down', f: { dir: 'up', label: 'f' } }, 'It rolls down. The friction at the edge twists along with the spin.')),
      ],
      check: `Look at the top, where the ${it} stands still for a moment. It is about to roll down, so its spin is about to start. Only friction up the ramp can start it. Nothing jumps at that moment, so it points up just before and just after too.`,
      see: { kind: 'ramp-roll', params: { c: shape, way: 'up' }, say: 'Let it roll up and then down. The friction arrow never turns around.' },
      mistakes: [{ id: 'm-friction-against-motion', text: '**Static friction does not act against the motion.** It acts against the slip that would happen.' }, { id: 'm-friction-none-roll', text: '**No slip does not mean no friction.**' }],
      more: 'Use the same question every time: if friction were gone, which way would the touching point slide? Then point friction the other way.',
    };
  },
};

const SLIDERS = [['bowling ball', 'ball', 'ball', 2, 5, 'solid ball'], ['hockey puck on its edge', 'puck', 'disk', 1, 2, 'solid disk'], ['basketball', 'ball', 'shell', 2, 3, 'thin hollow ball']];
const slip = {
  id: 'mech-l19-slip', ref: null, lesson: 19, unit: 6, topic: '6.5', concept: 'From sliding to rolling', difficulty: 4, format: 'expression',
  gold: { s: 0, v: 7 },
  params: (r) => ({ s: pick(r, [0, 1, 2]), v: pick(r, [2, 3, 4, 5, 6, 7, 8, 9, 10]) }),
  valid: (p) => distinct([slip.solve(p), ...Object.values(slip.traps(p)).flat()]),
  solve: (p) => { const [, , , n, d] = SLIDERS[p.s]; return (p.v * d) / (n + d); },
  traps: (p) => { const [, , , n, d] = SLIDERS[p.s]; return { 'm-slip-keeps': [p.v], 'm-slip-energy': [p.v * Math.sqrt(d / (n + d))], 'm-slip-gave-lost': [(p.v * n) / (n + d)] }; },
  make(p) {
    const [full, it, shape, n, d, kind] = SLIDERS[p.s], v = p.v, u = slip.solve(p), T = slip.traps(p), e = T['m-slip-energy'][0], lost = T['m-slip-gave-lost'][0], cc = fr(n, d), V0 = `${v}.0`, L0 = 74, back = { dir: -1, label: 'f' };
    const g = (more, alt) => F('glide', { shape, ...more }, alt);
    return {
      idea: 'Friction slows the sliding and starts the spin. It rolls as soon as the edge keeps up with the center.',
      simple: `A ${it} that slides without turning scrapes over the floor. The scraping pulls back on it, so it gets slower. The same scraping turns it, so it spins faster and faster. When the two match, the scraping stops.`,
      concepts: ['m-friction', 'm-rolling', 'm-torque', 'm-inertia', 'm-link'],
      figure: g({ v: L0, names: { v: 'v₀' } }, `A ${it} slides to the right across a floor and does not turn.`),
      stem: `A ${full} of mass $m$ and radius $R$ is thrown onto a level floor. At first it slides at $v_0 = ${V0}$ m/s and does not spin at all, as shown. Friction then slows it down and makes it spin, until it rolls without slipping. Treat it as a ${kind} with $I = ${cc}mR^2$. How fast does it move once it rolls without slipping?`,
      hint: 'The same friction force changes the speed and the spin. It acts for the same time on both.',
      ...mixed([
        C(MPS(u), u, null, 'The friction takes away speed and gives spin until the two match.', `Right. Friction takes $\\Delta v$ from the speed, and gives the edge a speed of $R\\omega = ${fr(d, n)}\\Delta v$. They match when $v_0 - \\Delta v = ${fr(d, n)}\\Delta v$. That leaves $${fr(d, n + d)}v_0$.`, 'The friction coefficient is not in the answer. A rough floor only gets it there sooner.'),
        C(MPS(v), v, 'm-slip-keeps', 'This would mean that friction does not slow it down.', `While it slides, kinetic friction pulls backward on it. So its center has to slow down. Only a floor without friction would leave it at $${V0}$ m/s, and then it would never start to roll.`, 'It keeps a steady speed only after it rolls without slipping. From then on, a level floor needs no friction.'),
        C(MPS(e), e, 'm-slip-energy', 'This keeps all of the kinetic energy, but sliding loses some.', `This comes from $\\frac{1}{2}mv_0^2 = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$. But the ${it} scrapes over the floor first, and kinetic friction turns some of the energy into heat.`, `Energy is safe to use only while it rolls without slipping. Here it slips at first, so use forces and torques.`),
        C(MPS(lost), lost, 'm-slip-gave-lost', 'This is how much speed it lost, not what is left.', `The speed drops by $${fr(n, n + d)}v_0 = ${f3(lost)}$ m/s. What is left is $${V0} - ${f3(lost)} = ${f3(u)}$ m/s.`, `A quick test: the ${it} keeps most of its speed, because its rotational inertia is small and it spins up quickly.`),
      ]),
      steps: [
        W('Find the way friction points.', `At the start the ${it} does not spin, so its bottom slides forward over the floor. Kinetic friction $f$ points backward.`, 'This time the touching point really does slide. Kinetic friction acts against that slide.', g({ v: L0, f: back, names: { v: 'v₀' } }, `The ${it} slides right, and friction at the floor points left.`)),
        W('Step one: forces.', 'Friction is the only force along the floor. Over a time $t$ it takes away $\\Delta v = \\frac{ft}{m}$.', `The weight and the normal force cancel. So friction alone changes the speed of the center.`, g({ v: 54, f: back, names: { v: 'v' } }, 'The speed arrow is shorter now, and friction still points left.')),
        W('Step two: torque.', `Friction also twists it: $fR = ${cc}mR^2\\alpha$. After the time $t$, the edge moves around at $R\\omega = R\\alpha t = ${fr(d, n)}\\frac{ft}{m}$.`, `The lever arm of friction is $R$. Dividing by the rotational inertia flips the fraction $${cc}$ into $${fr(d, n)}$.`, g({ v: 54, w: 90, f: back, names: { v: 'v', w: 'ω' } }, 'It moves slower and has started to spin.')),
        W('Say when it starts to roll.', `It rolls when $v = R\\omega$. So $v_0 - \\Delta v = ${fr(d, n)}\\Delta v$, and $\\Delta v = ${fr(n, n + d)}v_0$.`, 'At that moment the bottom point stands still on the floor. Nothing slides any more, so kinetic friction ends.', g({ panels: [{ v: 60, f: back, title: 'sliding' }, { v: 50, w: 70, f: back, title: 'both' }, { v: 42, w: 150, title: 'rolling' }] }, 'Three moments: only sliding, sliding and turning, and rolling without friction.')),
        W('Put in the number.', `$v = v_0 - ${fr(n, n + d)}v_0 = ${fr(d, n + d)}(${V0}) = ${f3(u)}$ m/s`, 'The force, the time and the mass have all cancelled. Only the starting speed and the shape are left.', F('plot', { x: [0, 4, 1], y: [0, 4, 1], xl: 't', yl: 'speed', blank: true, curves: [{ pts: [[0, 3.6], [2, (3.6 * d) / (n + d)], [4, (3.6 * d) / (n + d)]] }, { pts: [[0, 0], [2, (3.6 * d) / (n + d)]], cls: 'qf-net', dash: true }], dots: [[2, (3.6 * d) / (n + d)]] }, 'The speed of the center falls and the speed of the edge rises, until the two lines meet. After that the speed stays the same.')),
      ],
      check: `Use angular momentum about a point on the floor. Friction acts along the floor, so it has no lever arm there. Before: $mv_0R$. After: $mvR + ${cc}mvR$. That gives $v = ${fr(d, n + d)}v_0$ again.`,
      mistakes: [{ id: 'm-slip-energy', text: '**Do not keep the energy while something slips.** Sliding makes heat.' }, { id: 'm-slip-keeps', text: '**Friction does two jobs at once.** It slows the center and speeds up the spin.' }],
      more: `The rule $v = R\\omega$ holds only once it stops slipping. Before that, the speed and the spin each follow their own equation.`,
    };
  },
};

export const MECH_L19 = [climb, race, speed, accel, friction, slip].map(withIdeas);
