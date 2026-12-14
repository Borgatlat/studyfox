// AP Physics C: Mechanics, Unit 4 question templates for lesson 12 (collisions): conservation of momentum, pushing apart, and elastic
// and inelastic collisions. Lesson 11 is in unit4.js. Same shape and rules as there. DOM-free.
import { pick, ordered, fr, cap } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, one, withIdeas } from './unit2.js';
import { W, K, LOST, barsOf, MS } from './unit3.js';
import { P, KGMS } from './unit4.js';

// ===== Lesson 12: collisions ===================================================================================
const STONES = [['curling stones', 'stone', 'the ice'], ['air hockey disks', 'disk', 'an air table'], ['toy hovercraft', 'craft', 'a gym floor']];
const CROSS = [{ a: 3, u: 2, b: 4, w: 2 }, { a: 2, u: 4, b: 3, w: 2 }, { a: 5, u: 1, b: 4, w: 3 }, { a: 2, u: 6, b: 3, w: 3 }, { a: 3, u: 4, b: 1, w: 5 }, { a: 3, u: 5, b: 5, w: 4 }, { a: 3, u: 5, b: 2, w: 4 }, { a: 4, u: 4, b: 6, w: 2 }];
const right = {
  id: 'mech-l12-right', ref: 'm80', lesson: 12, unit: 4, topic: '4.3', concept: 'Total momentum at a right angle', difficulty: 1, format: 'number with units',
  gold: { i: 3, o: 0 },
  params: (r) => ({ i: pick(r, [0, 1, 2, 3, 4, 5, 6, 7]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => { const { a, u, b, w } = CROSS[p.i]; return Math.hypot(a * u, b * w); },
  traps: (p) => { const { a, u, b, w } = CROSS[p.i], x = a * u, y = b * w; return { 'm-p-add-sizes': [x + y], 'm-p-subtract-sizes': [Math.abs(x - y)], 'm-p-biggest': [Math.max(x, y)] }; },
  make(p) {
    const { a, u, b, w } = CROSS[p.i], [them, it, on] = STONES[p.o], x = a * u, y = b * w, t = right.solve(p), X = right.traps(p);
    const fig = (o = {}) => F('meet', { at: [214, 84], ins: [{ from: 180, r: 10 + 1.5 * a, m: `${one(a)} kg`, len: 24 + 4 * u, v: `${one(u)} m/s`, far: 130 }, { from: 270, r: 10 + 1.5 * b, m: `${one(b)} kg`, mx: 26, my: 5, ma: 'start', len: 16 + 4 * w, v: `${one(w)} m/s`, vx: 10, vy: 5, va: 'start', far: 82 }], ...o }, `Seen from above, one ${it} moves right and the other one moves up the page toward the same spot.`);
    const tri = (n) => F('vectors', { out: true, arrows: [{ from: [0, 0], to: [x, 0], label: `${f3(x)}`, cls: 'qf-net' }, ...(n > 1 ? [{ from: [x, 0], to: [x, y], label: `${f3(y)}`, cls: 'qf-pos' }] : []), ...(n > 2 ? [{ from: [0, 0], to: [x, y], label: 'total', cls: 'qf-acc' }] : [])] }, n > 2 ? 'The two momentum arrows tip to tail, with the total from start to end.' : 'Momentum arrows tip to tail.');
    return {
      idea: 'The total momentum stays the same in the collision, so find it before. Add the arrows, not the sizes.',
      simple: 'Walk a few steps east and then a few steps north. You end up closer to the start than the number of steps you took. Momentum arrows add up like that walk.',
      concepts: ['m-momentum', 'm-pconserve', 'm-vector'],
      figure: fig(),
      stem: `Two ${them} glide without friction over ${on} and are about to hit each other, as seen from above. One has a mass of $${one(a)}$ kg and heads east at $${one(u)}$ m/s. The other has a mass of $${one(b)}$ kg and heads north at $${one(w)}$ m/s. They bump and then glide apart in new directions. How large is their combined momentum at the end?`,
      hint: 'You do not know how they bounce, and you do not need to. What stays the same?',
      ...ordered([
        C(KGMS(t), t, null, 'The same total as before, with the two arrows added at a right angle.', `Right. The two parts are $${f3(x)}$ east and $${f3(y)}$ north. $\\sqrt{${f3(x)}^2 + ${f3(y)}^2} = ${f3(t)}$ kg·m/s. No outside force pushes sideways, so it stays the same.`, 'It does not matter whether they stick, bounce or spin. The forces between them come in equal and opposite pairs, so they cannot change the total.'),
        C(KGMS(X['m-p-add-sizes'][0]), X['m-p-add-sizes'][0], 'm-p-add-sizes', 'This adds the sizes as if both moved the same way.', `$${f3(x)} + ${f3(y)} = ${f3(x + y)}$ would be right if both headed east. They move at a right angle, so use a right triangle.`, 'Momentum has a direction. Kinetic energy does not. That is why you add energies like plain numbers, but not momentum.'),
        C(KGMS(X['m-p-subtract-sizes'][0]), X['m-p-subtract-sizes'][0], 'm-p-subtract-sizes', 'Subtracting works only when they move in opposite directions.', `$${f3(Math.max(x, y))} - ${f3(Math.min(x, y))} = ${f3(Math.abs(x - y))}$ would fit a head-on collision. East and north do not cancel each other at all.`, 'Neither arrow has any part that points against the other one, so nothing cancels.'),
        C(KGMS(X['m-p-biggest'][0]), X['m-p-biggest'][0], 'm-p-biggest', 'This counts only one of the two.', `One of them has $${f3(Math.max(x, y))}$ kg·m/s, but the other one brings $${f3(Math.min(x, y))}$ kg·m/s as well. The slanted arrow is longer than either side.`, 'In a right triangle the long side is always longer than each short side. So the total must be bigger than both.'),
      ]),
      steps: [
        W('Choose before or after.', 'The total momentum is the same before and after. So work it out before, where you know everything.', 'The only forces sideways are the ones between the two. They are equal and opposite, so they cannot change the total.', fig()),
        W('Find the first arrow.', `$p = (${a})(${u}) = ${f3(x)}$ kg·m/s, toward the east.`, 'Momentum is mass times velocity, so it points the way the object moves.', tri(1)),
        W('Find the second arrow.', `$p = (${b})(${w}) = ${f3(y)}$ kg·m/s, toward the north.`, 'Put the start of this arrow at the tip of the first one. That is how arrows are added.', tri(2)),
        W('Find the total.', `$\\sqrt{${f3(x)}^2 + ${f3(y)}^2} = \\sqrt{${f3(x * x + y * y)}} = ${f3(t)}$ kg·m/s.`, 'East and north meet at a right angle, so the total is the long side of a right triangle.', tri(3)),
      ],
      check: `The total must lie between $${f3(Math.max(x, y))}$ (the longer side) and $${f3(x + y)}$ (both sides added). $${f3(t)}$ does.`,
      see: { kind: 'puck-collision', params: {}, say: 'Change one mass or one speed, and watch how the total arrow turns and grows.' },
      mistakes: [{ id: 'm-p-add-sizes', text: '**Add arrows, not sizes.** At a right angle, use the Pythagorean theorem.' }, { id: 'm-p-biggest', text: '**Both count.** The total arrow is longer than each part.' }],
      more: 'The same total also tells you which way the two would go if they stuck together: along the slanted arrow.',
    };
  },
};

const SKATE = [['ice skaters', 'skater', 'push off from each other'], ['rowboats', 'boat', 'are pushed apart by the people in them'], ['rolling chairs', 'chair', 'are pushed apart by the people on them']];
const apart = {
  id: 'mech-l12-apart', ref: null, lesson: 12, unit: 4, topic: '4.3', concept: 'Pushing apart from rest', difficulty: 1, format: 'number with units',
  gold: { a: 80, b: 50, u: 2, o: 0 },
  params: (r) => ({ a: pick(r, [60, 70, 80, 90, 100]), b: pick(r, [40, 50, 60, 75]), u: pick(r, [1, 1.5, 2, 2.5, 3]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.a !== p.b && distinct([apart.solve(p), ...Object.values(apart.traps(p)).flat()]),
  solve: (p) => (p.a * p.u) / p.b,
  traps: (p) => ({ 'm-recoil-same': [p.u], 'm-recoil-swap': [(p.b * p.u) / p.a], 'm-recoil-lump': [(p.a * p.u) / (p.a + p.b)] }),
  make(p) {
    const { a, b, u } = p, [them, it, how] = SKATE[p.o], t = apart.solve(p), X = apart.traps(p), pa = a * u, q = 76 / Math.max(u, t);
    const row = (v) => [{ x: v ? 112 : 128, w: 58, m: 'A', name: v ? '' : `${a} kg`, v: v > 0 ? -Math.max(20, q * u) : 0, vl: v > 0 ? `${f3(u)} m/s` : '' }, { x: v ? 214 : 186, w: 44, m: 'B', name: v ? '' : `${b} kg`, v: v > 1 ? Math.max(20, q * t) : 0, vl: v > 1 ? `${f3(t)} m/s` : '' }];
    const fig = (v) => F('carts', { rows: [{ title: 'before', carts: row(0) }, { title: 'after', carts: row(v) }], tall: 220, block: true }, v > 1 ? 'Two bodies at rest, and then moving apart in opposite directions.' : 'Two bodies at rest that then move apart. Only the speed of A is given.');
    return {
      idea: 'They start with zero momentum, so in the end the two momentum arrows must cancel.',
      simple: 'Two kids on skates push off from each other. They slide apart in opposite directions. The smaller kid slides away faster, because the same push moves less mass.',
      concepts: ['m-pconserve', 'm-momentum', 'm-thirdlaw'],
      figure: fig(1),
      stem: `Two ${them}, A and B, rest next to each other on a surface with almost no friction. They ${how}. ${cap(it)} A has a total mass of $${a}$ kg and moves off at $${f3(u)}$ m/s to the left. ${cap(it)} B has a total mass of $${b}$ kg. How fast does B move off to the right?`,
      hint: 'How much momentum did the two have together at the start?',
      ...ordered([
        C(MS(t), t, null, 'The two momentum arrows are equally long and point opposite ways.', `Right. The total was zero and stays zero. So $(${b})v = (${a})(${f3(u)}) = ${f3(pa)}$, and $v = ${f3(t)}$ m/s.`, `B has ${b < a ? 'less' : 'more'} mass, so it needs ${b < a ? 'more' : 'less'} speed to have the same amount of momentum.`),
        C(MS(X['m-recoil-same'][0]), X['m-recoil-same'][0], 'm-recoil-same', 'The pushes are equal, but the speeds are not.', `Each ${it} feels the same force for the same time, so both get the same amount of momentum. The masses are different, so the speeds must be different.`, 'Equal speeds happen only when the masses are equal. Then everything about the two is the same.'),
        C(MS(X['m-recoil-swap'][0]), X['m-recoil-swap'][0], 'm-recoil-swap', 'The masses are in each other’s place.', `This uses $\\frac{${b}}{${a}} \\times ${f3(u)}$. It would make the lighter one the slower one, and that cannot be. Check: $${b} \\times ${f3(X['m-recoil-swap'][0])}$ is not $${f3(pa)}$.`, 'Test your answer by multiplying mass and speed for each one. The two products have to match.'),
        C(MS(X['m-recoil-lump'][0]), X['m-recoil-lump'][0], 'm-recoil-lump', 'Dividing by both masses is for things that move as one.', `This uses $\\frac{${f3(pa)}}{${a} + ${b}}$. That formula fits two things that stick together. These two move apart, so use only the mass of B.`, 'Draw the picture for "after" first. One thing that moves means one total mass. Two things that move mean two separate terms.'),
      ]),
      steps: [
        W('Find the total before.', 'Both are at rest, so the total momentum is $0$.', 'Momentum needs motion. Nothing moves yet, so there is none.', F('carts', { rows: [{ title: 'before', carts: [{ x: 132, w: 58, m: 'A' }, { x: 190, w: 44, m: 'B' }] }], block: true }, 'Two bodies at rest that touch each other.')),
        W('Say what stays the same.', 'The total is still $0$ afterward.', 'They push on each other with equal and opposite forces for the same time. With almost no friction, nothing outside changes the total.', barsOf([['before', P(0, 'A'), P(0, 'B')], ['after', ['A', -0.3, 'qf-neg'], ['B', 0.3, 'qf-net']]], 'No bars before. After, one bar down and one equally tall bar up.')),
        W('Write it as an equation.', `Right is plus: $(${b})v - (${a})(${f3(u)}) = 0$`, 'A moves left, so it gets a minus sign. The two parts have to cancel each other.', fig(1)),
        W('Solve for the speed.', `$v = \\frac{(${a})(${f3(u)})}{${b}} = ${f3(t)}$ m/s.`, 'Divide the momentum by the mass of the one that you want to know about.', fig(2)),
      ],
      check: `Multiply back: $${a} \\times ${f3(u)} = ${f3(pa)}$ and $${b} \\times ${f3(t)} \\approx ${f3(pa)}$. The two sides match.`,
      mistakes: [{ id: 'm-recoil-same', text: '**Equal momentum, not equal speed.** The lighter one is faster.' }, { id: 'm-recoil-lump', text: '**They move apart.** So do not use the total mass.' }],
      more: 'Kinetic energy is not zero afterward, even though the momentum is. It came from the muscles that did the pushing.',
    };
  },
};

// Two sticky things that meet at the same angle from a line; the light one is k times as fast, so the sideways parts cancel.
const TOYS = [['toy boats', 'boat', 'a calm pond', 'hook-and-loop tape'], ['magnet cars', 'car', 'a smooth floor', 'strong magnets'], ['sleds', 'sled', 'a frozen lake', 'sticky snow']];
const meetFig = (x = {}, alt = 'Seen from above, two things come in from the upper left and the lower left, and then move together straight to the right.') => F('meet', { at: [176, 100], left: 136, right: 84, up: 0, down: 0, axis: ['east', ''], ins: [{ from: 127, r: 10, m: 'P', mx: -20, my: 5, len: 40, v: '', far: 92 }, { from: 233, r: 16, m: 'Q', mx: -26, my: 5, len: 20, v: '', far: 92 }], angles: [{ a: 127, b: 180, r: 28, label: '53°' }, { a: 180, b: 233, r: 28, label: '53°' }], ...x }, alt);
const lump = (o = {}, alt = 'One lump that moves straight to the right.') => meetFig({ ins: [], angles: [], lump: 18, outs: [{ deg: 0, len: 50, ...o }], axis: ['', ''] }, alt);
const angle = {
  id: 'mech-l12-angle', ref: 'm47', lesson: 12, unit: 4, topic: '4.4', concept: 'Sticking together in two dimensions', difficulty: 3, format: 'expression',
  gold: { k: 4, o: 0 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 5, 7, 9]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (1.2 * p.k) / (1 + p.k),
  traps: (p) => ({ 'm-p-one-only': [(0.6 * p.k) / (1 + p.k)], 'm-angle-full': [(2 * p.k) / (1 + p.k)], 'm-stick-no-mass': [1.2] }),
  make(p) {
    const { k } = p, [them, it, on, glue] = TOYS[p.o], n = k + 1, X = angle.traps(p), t = angle.solve(p), e = (x) => `$${x.toFixed(2)}v$`, c = 0.6, d = 0.8, k6 = f3(0.6 * k), k12 = f3(1.2 * k);
    const vec = (n2) => F('vectors', { arrows: n2 === 1 ? [{ from: [0, 2], to: [c, 2 - d], cls: 'qf-net' }, { from: [0, 2], to: [c, 2], cls: 'qf-neg', dash: true }, { from: [c, 2], to: [c, 2 - d], cls: 'qf-neg', dash: true }, { from: [0, 0], to: [c, d], cls: 'qf-pos' }, { from: [0, 0], to: [c, 0], cls: 'qf-neg', dash: true }, { from: [c, 0], to: [c, d], cls: 'qf-neg', dash: true }] : [{ from: [0, 0], to: [c, d], cls: 'qf-net' }, { from: [c, d], to: [2 * c, 0], cls: 'qf-pos' }, { from: [0, 0], to: [2 * c, 0], cls: 'qf-acc' }] }, n2 === 1 ? 'Two equally long arrows, each split into a sideways part and a part to the east.' : 'The two arrows tip to tail. The sideways parts cancel, and the total points straight east.');
    return {
      idea: 'The sideways momentum cancels. Add the forward parts and divide by the total mass.',
      simple: 'Two people pull a sled with ropes, one to the left and one to the right. The sideways pulls cancel. The sled goes straight ahead, because both also pull forward a little.',
      concepts: ['m-pconserve', 'm-momentum', 'm-vector', 'm-inelastic'],
      figure: meetFig(),
      stem: `Two ${them} slide over ${on} without friction, as seen from above. ${cap(it)} P has mass $m$. ${cap(it)} Q has mass $${k}m$ and speed $v$. Their paths make angles of $53°$ with a line that points east, one on each side of it. They are covered with ${glue}, so they cling to each other when they touch, and then they head exactly east. How fast do they go now? Use $\\cos 53° = 0.60$.`,
      hint: 'Why do they head exactly east? What does that say about the momentum of P?',
      ...ordered([
        C(e(t), t, null, 'Both bring the same forward part. Divide by the total mass.', `Right. Each one has momentum $${k}mv$, and $0.60$ of it points east. So $2(0.60)(${k}mv) = ${k12}mv$. Divide by the total mass $${n}m$ to get $${t.toFixed(2)}v$.`, 'The sideways motion is gone after the hit. The kinetic energy that went with it turned into heat and sound.'),
        C(e(X['m-p-one-only'][0]), X['m-p-one-only'][0], 'm-p-one-only', 'This counts the forward part of Q only. P brings just as much.', `The forward part of Q is $0.60(${k}mv) = ${k6}mv$. P is lighter, but it is faster, and it brings the same amount. Add both.`, 'You know that P brings the same amount, because the sideways parts cancel exactly. If P had less, they would not head straight east.'),
        C(e(X['m-angle-full'][0]), X['m-angle-full'][0], 'm-angle-full', 'This uses the whole momentum, but only a part of it points east.', `$${k}mv + ${k}mv = ${2 * k}mv$ would be right if both moved straight east. At $53°$ from east, only $\\cos 53° = 0.60$ of each arrow points east.`, 'The other part of each arrow points sideways. One of them points left of the path and the other one right, so they cancel.'),
        C(e(1.2), 1.2, 'm-stick-no-mass', 'This divides by the mass of Q only. P moves along too.', `The total momentum to the east is $${k12}mv$. But now P and Q move as one thing of mass $${n}m$, so divide by $${n}m$, not by $${k}m$.`, 'Once they cling together, there is one speed and one mass: the sum of both.'),
      ]),
      steps: [
        W('Use the final direction.', 'They end up going exactly east. So the total momentum to the side is zero.', 'With no outside force, the total momentum is the same before and after. After, it has no sideways part.', lump()),
        W('Find the momentum of P.', `The sideways parts cancel, and both angles are $53°$. So the two arrows are equally long: $p_P = p_Q = ${k}mv$.`, 'Sideways means $p\\sin 53°$ for each one. Equal angles and equal sideways parts mean equal arrows.', vec(1)),
        W('Add the parts to the east.', `Each one gives $${k}mv\\cos 53° = ${k6}mv$. Together that is $${k12}mv$.`, 'The angle is measured from the east line, so the part along east uses the cosine.', vec(2)),
        W('Divide by the total mass.', `$(m + ${k}m)V = ${k12}mv$, so $V = \\frac{${k12}}{${n}}v = ${t.toFixed(2)}v$.`, 'They cling together, so they move as one thing with the mass of both.', lump({ label: 'V' }, 'One lump that moves straight to the right with speed V.')),
      ],
      check: `Multiply back: $${n}m \\times ${t.toFixed(2)}v \\approx ${k12}mv$. That is the sum of two equal forward parts of $${k6}mv$.`,
      see: { kind: 'puck-collision', params: {}, say: 'Make the two arrows mirror each other. The sideways parts cancel, and the pair goes straight ahead.' },
      mistakes: [{ id: 'm-angle-full', text: '**Use only the part that points along the final path.**' }, { id: 'm-p-one-only', text: '**Both bring momentum,** also the light one, because it is faster.' }],
      more: `From $mu = ${k}mv$ you can also find the speed of P: $u = ${k}v$. A light thing needs a high speed to balance a heavy one.`,
    };
  },
};

const FRAC = { 2: ['half', 'twice'], 3: ['one third', 'three times'], 4: ['one fourth', 'four times'], 5: ['one fifth', 'five times'] };
const swap = {
  id: 'mech-l12-replace', ref: 'm48', lesson: 12, unit: 4, topic: '4.3', concept: 'Same momentum, same direction', difficulty: 2, format: 'claim with a reason',
  gold: { k: 3, way: 'light', o: 1 },
  params: (r) => ({ k: pick(r, [3, 4, 5]), way: pick(r, ['light', 'heavy']), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: () => ({ 'm-replace-mass': ['m-replace-mass'], 'm-replace-speed': ['m-replace-speed'], 'm-replace-energy': ['m-replace-energy'] }),
  make(p) {
    const { k } = p, light = p.way === 'light', [them, it, on, glue] = TOYS[p.o], [part, times] = FRAC[k], mass = light ? part : times, speed = light ? times : part, m = light ? fr(1, k) : String(k), s = light ? String(k) : fr(1, k);
    const bars = (n) => barsOf([['mass', P(light ? 0.85 : 0.85 / k, 'P'), P(light ? 0.85 / k : 0.85, 'R')], ['speed', ['P', light ? 0.85 / k : 0.85, 'qf-net'], ['R', light ? 0.85 : 0.85 / k, 'qf-net']], ...(n > 2 ? [['mass × speed', ['P', 0.6, 'qf-pos'], ['R', 0.6, 'qf-pos']]] : [])], n > 2 ? 'Bars for mass, speed and their product. The products are equal.' : 'Bars for the mass and the speed of P and R.');
    const same = () => meetFig({ angles: [] }), R = (o = {}) => meetFig({ angles: [], ins: [{ from: 127, r: light ? 8 : 18, m: 'R', mx: light ? -18 : -28, my: 5, len: light ? 50 : 14, v: '', far: 92 }, { from: 233, r: 16, m: 'Q', mx: -26, my: 5, len: 20, v: '', far: 92 }], ...o }, 'The same picture with R in the place of P.');
    return {
      idea: 'Only the total momentum sets the direction. Same momentum in, same direction out.',
      simple: 'A small fast kid and a big slow kid can bump you equally hard. If the bump is the same, you stumble the same way. You could not even tell who it was.',
      concepts: ['m-pconserve', 'm-momentum', 'm-inelastic'],
      figure: same(),
      stem: `In a first test, two ${them} P and Q slide over ${on} toward the same spot. Their paths make equal angles with a line that points east, one on each side of it. They hold on to each other because of ${glue}, and they head exactly east. In a second test, R takes the place of P. R has ${mass} ${light ? 'of ' : ''}the mass of P, but ${speed} ${light ? '' : 'of '}its speed, and it uses the same path. Q does the same as before. Which way do R and Q go after they touch?`,
      hint: 'Work out mass times speed for R and compare it with P.',
      choices: [
        C('Exactly east again, because R brings the same momentum as P.', 'ok', null, 'Mass times speed came out the same, so the total arrow is the same.', `Right. $${m}m \\times ${s}u = mu$. R comes along the same path with the same momentum, so the total momentum did not change at all.`, `The direction is the same, but the speed is not. R and Q together have a ${light ? 'smaller' : 'bigger'} mass than P and Q, so they go ${light ? 'faster' : 'slower'}.`),
        C(`Turned toward the side that ${light ? 'R' : 'Q'} came from, because R is ${light ? 'lighter' : 'heavier'} than P.`, 'm-replace-mass', 'm-replace-mass', 'This looks at the mass and forgets the speed.', `R has ${mass} ${light ? 'of ' : ''}the mass, that is true. But it also has ${speed} ${light ? '' : 'of '}the speed. The two changes cancel in $mv$.`, `If R had the same speed as P, this would be a good answer. Always check both numbers before you decide.`),
        C(`Turned toward the side that ${light ? 'Q' : 'R'} came from, because R is ${light ? 'faster' : 'slower'} than P.`, 'm-replace-speed', 'm-replace-speed', 'This looks at the speed and forgets the mass.', `R has ${speed} ${light ? '' : 'of '}the speed, that is true. But it also has ${mass} ${light ? 'of ' : ''}the mass. The two changes cancel in $mv$.`, 'If R had the same mass as P, this would be a good answer. Momentum needs both, the mass and the speed.'),
        C('Exactly east again, because R brings the same kinetic energy as P.', 'm-replace-energy', 'm-replace-energy', 'The direction is right, but the reason is wrong.', `The energy is not the same. $\\frac{1}{2}(${m}m)(${s}u)^2 = ${light ? k : fr(1, k)} \\times \\frac{1}{2}mu^2$. Also, energy has no direction, so it cannot tell you where they go.`, 'On the exam, a right answer with a wrong reason gets no credit. Directions come from arrows, so look for a reason with momentum.'),
      ], answer: 0,
      steps: [
        W('Ask what sets the direction.', 'After they hold on, they move along the total momentum.', 'The two move as one thing. Its velocity points the same way as the total momentum, because $\\vec{p} = M\\vec{V}$.', lump()),
        W('Compare P and R.', `The mass of R is ${mass} ${light ? 'of ' : ''}that of P. The speed is ${speed} ${light ? '' : 'of '}that of P.`, 'Look at both changes. One goes up and the other one goes down.', bars(2)),
        W('Multiply.', `$p_R = \\left(${m}m\\right)(${s}u) = mu = p_P$`, 'One factor undoes the other one. The path is the same too, so it is the very same arrow.', bars(3)),
        W('Draw the conclusion.', 'The momentum of R is the same, and the momentum of Q is the same. So the total is the same, and it points east.', 'Nothing that goes into the sum has changed, so the sum cannot change.', R({ outs: [{ deg: 0, len: 50 }] })),
      ],
      check: 'Try numbers: 6 kg at 1 m/s and 2 kg at 3 m/s both have 6 kg·m/s. A change in mass can be undone by a change in speed.',
      see: { kind: 'puck-collision', params: {}, say: 'Make one mass smaller and its speed larger. If mass times speed stays the same, the path does not turn.' },
      mistakes: [{ id: 'm-replace-mass', text: '**Check both numbers.** Momentum is mass times speed.' }, { id: 'm-replace-energy', text: '**A direction needs a reason with arrows.** Energy has no direction.' }],
      more: 'The kinetic energy that is lost is different in the two tests. The momentum does not care about that.',
    };
  },
};

// Before and after data for two carts; B starts at rest. [mA, mB, u, vA, vB]
const DATA = [[2, 1, 6, 3, 6], [1, 1, 6, 2, 4], [1, 3, 4, -2, 2], [3, 1, 8, 5, 9], [1, 2, 6, -2, 4], [3, 1, 4, 2, 6], [1, 3, 8, -1, 3], [2, 3, 5, -1, 4]];
const kind = {
  id: 'mech-l12-kind', ref: null, lesson: 12, unit: 4, topic: '4.4', concept: 'Elastic or inelastic?', difficulty: 2, format: 'claim with a reason',
  gold: { i: 0 },
  params: (r) => ({ i: pick(r, [0, 1, 2, 3, 4, 5, 6, 7]) }),
  solve: () => 'ok',
  traps: () => ({ 'm-kind-momentum': ['m-kind-momentum'], 'm-kind-apart': ['m-kind-apart'], 'm-kind-one': ['m-kind-one'] }),
  make(p) {
    const [a, b, u, x, y] = DATA[p.i], k0 = (a * u * u) / 2, ka = (a * x * x) / 2, kb = (b * y * y) / 2, k1 = ka + kb, el = Math.abs(k0 - k1) < 1e-9, sg = (v) => (v < 0 ? `-${f3(-v)}` : `+${f3(v)}`), mm = Math.max(k0, k1);
    const fig = F('carts', { rows: [{ title: 'before', carts: [{ x: 74, w: 42 + 8 * a, m: `${one(a)} kg`, v: 16 + 10 * u, vl: `${one(u)} m/s` }, { x: 236, w: 42 + 8 * b, m: `${one(b)} kg` }] }, { title: 'after', carts: [{ x: x < 0 ? 132 : 96, w: 42 + 8 * a, v: Math.sign(x) * (14 + 9 * Math.abs(x)), vl: `${one(Math.abs(x))} m/s` }, { x: 214, w: 42 + 8 * b, v: 6 + 6 * y, vl: `${one(y)} m/s` }] }], tall: 220 }, 'Two carts before and after a collision. Before, only the left one moves. After, both move.');
    return {
      idea: 'Momentum always stays the same. To tell the kind of collision, compare the total kinetic energy.',
      simple: 'Every crash keeps the total momentum. So that tells you nothing about the kind of crash. Count the energy of motion before and after. If some is missing, it turned into heat or sound.',
      concepts: ['m-elastic', 'm-inelastic', 'm-ke', 'm-pconserve'],
      figure: fig,
      stem: `A cart of mass $${one(a)}$ kg rolls right at $${one(u)}$ m/s and hits a cart of mass $${one(b)}$ kg that stands still. Afterward the first cart moves ${x < 0 ? 'left' : 'right'} at $${one(Math.abs(x))}$ m/s and the second one moves right at $${one(y)}$ m/s. Friction is too small to matter. Which statement about this collision is right?`,
      hint: 'Work out the total kinetic energy before and after.',
      choices: [
        C(el ? 'It is elastic, because the total kinetic energy is the same before and after.' : 'It is inelastic, because some of the total kinetic energy is gone afterward.', 'ok', null, el ? 'The two totals match, so nothing was lost.' : 'The total kinetic energy went down, so it is inelastic.', `Right. Before: $${f3(k0)}$ J. After: $${f3(ka)} + ${f3(kb)} = ${f3(k1)}$ J. ${el ? 'The totals are equal.' : `So $${f3(k0 - k1)}$ J turned into heat, sound and bent parts.`}`, el ? `There is a second test in one dimension. They come together at $${u}$ m/s, and they move apart at $${f3(y - x)}$ m/s. Equal speeds mean elastic.` : `There is a second test in one dimension. They come together at $${u}$ m/s, but they move apart at only $${f3(y - x)}$ m/s. For an elastic collision the two would be equal.`),
        C('It is elastic, because the total momentum is the same before and after.', 'm-kind-momentum', 'm-kind-momentum', 'Momentum stays the same in every collision, so this is no test.', `The momentum is $${f3(a * u)}$ kg·m/s before and after, that is true. But it would be the same in an ${el ? 'inelastic' : 'elastic'} collision too. So it cannot tell the two kinds apart.`, 'To sort things into two groups, you need something that is different between the groups. Here that is the kinetic energy.'),
        C('It is elastic, because the carts do not stick together.', 'm-kind-apart', 'm-kind-apart', 'Bouncing apart is not enough. Energy can still get lost.', 'Sticking together means the most energy is lost. Between that and a perfect bounce there are many collisions that bounce and lose some energy.', 'A basketball bounces, but each bounce is lower than the one before. It does not stick, and still it loses energy.'),
        C('It is inelastic, because the first cart loses kinetic energy.', 'm-kind-one', 'm-kind-one', 'This looks at one cart only. The second one gained energy.', `The first cart went from $${f3(k0)}$ J to $${f3(ka)}$ J. But the second one went from $0$ to $${f3(kb)}$ J. Only the total tells the kind of collision.`, 'The first cart always loses energy when it hits something at rest. That happens in elastic collisions as well.'),
      ], answer: 0,
      steps: [
        W('Check the momentum.', `Before: $(${a})(${u}) = ${f3(a * u)}$. After: $(${a})(${sg(x)}) + (${b})(${sg(y)}) = ${f3(a * x + b * y)}$ kg·m/s.`, 'It has to match, whatever kind of collision it is. This only tells you that the numbers are possible.', fig),
        W('Find the energy before.', `$\\frac{1}{2}(${a})(${u})^2 = ${f3(k0)}$ J. The second cart is at rest, so it has none.`, 'Kinetic energy uses the speed squared. It has no direction, so no signs are needed.', barsOf([['before', K((0.85 * k0) / mm, 'first'), K(0, 'second')]], 'One energy bar for the first cart before the collision.')),
        W('Find the energy after.', `$\\frac{1}{2}(${a})(${f3(Math.abs(x))})^2 + \\frac{1}{2}(${b})(${f3(y)})^2 = ${f3(ka)} + ${f3(kb)} = ${f3(k1)}$ J.`, 'Both carts move now, so both have kinetic energy. Add the two plain numbers.', barsOf([['after', K((0.85 * ka) / mm, 'first'), K((0.85 * kb) / mm, 'second')]], 'Two energy bars after the collision.')),
        W('Compare the totals.', el ? `$${f3(k0)}$ J before and $${f3(k1)}$ J after. It is elastic.` : `$${f3(k0)}$ J before, but only $${f3(k1)}$ J after. It is inelastic.`, 'Elastic means that the total kinetic energy does not change. If any of it is missing, the collision is inelastic.', barsOf([['total', K((0.85 * k0) / mm, 'before'), K((0.85 * k1) / mm, 'after'), ...(el ? [] : [LOST((0.85 * (k0 - k1)) / mm)])]], el ? 'Two bars of equal height, before and after.' : 'A tall bar before, a shorter one after, and a bar for what was lost.')),
      ],
      check: `Compare the speeds: they come together at $${u}$ m/s and separate at $${f3(y)} - (${f3(x)}) = ${f3(y - x)}$ m/s. ${el ? 'Equal means elastic.' : 'Slower means inelastic.'}`,
      see: { kind: 'collision-carts', params: {}, say: 'Switch between elastic and sticking. The momentum bars always match, but the energy bars do not.' },
      mistakes: [{ id: 'm-kind-momentum', text: '**Momentum cannot tell the kind.** It stays the same every time.' }, { id: 'm-kind-one', text: '**Compare totals,** not just one of the carts.' }],
      more: 'The total kinetic energy can even go up, if a spring or an explosion between the two gives energy. Then it is not elastic either.',
    };
  },
};

const TRAIN = [['clay ball', 'block of wood', 'a smooth table'], ['train car', 'line of parked train cars', 'a level track'], ['snowball', 'sled', 'smooth ice']];
const stick = {
  id: 'mech-l12-stick', ref: null, lesson: 12, unit: 4, topic: '4.4', concept: 'Energy lost when things stick', difficulty: 2, format: 'fraction',
  gold: { k: 3, o: 0 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 5, 7, 8, 9]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.k / (p.k + 1),
  traps: (p) => ({ 'm-energy-kept': [1 / (p.k + 1)], 'm-stick-energy': [0], 'm-stick-one-mass': [1 - 1 / (p.k + 1) ** 2] }),
  make(p) {
    const { k } = p, n = k + 1, [it, big, on] = TRAIN[p.o], T = stick.traps(p);
    const fig = (after) => F('carts', { rows: [{ title: 'before', carts: [{ x: 66, w: 40, m: 'm', v: 84, vl: 'v' }, { x: 226, w: 84, m: `${k}m` }] }, { title: 'after', carts: [{ x: 120, w: 40, m: 'm' }, { x: 182, w: 84, m: `${k}m`, v: 34, vl: after }] }], tall: 220, block: true }, `A small ${it} flies toward a heavy ${big} at rest. Afterward both move together, slowly.`);
    return {
      idea: 'When things stick, momentum stays the same, but most of the kinetic energy can be lost.',
      simple: 'One kid runs and jumps onto a sled full of friends. The sled starts to move, but only slowly. The motion got shared, and a lot of the energy turned into heat and noise.',
      concepts: ['m-inelastic', 'm-pconserve', 'm-ke'],
      figure: fig('?'),
      stem: `A ${it} of mass $m$ moves at speed $v$ over ${on} and hits a ${big} of mass $${k}m$ that is at rest. They stick together and move on without friction. What fraction of the kinetic energy is lost?`,
      hint: 'First find the speed afterward with momentum. Then compare the two energies.',
      ...ordered([
        C(`$${fr(k, n)}$`, k / n, null, 'The speed drops a lot, but more mass moves. That part of the energy is lost.', `Right. The speed afterward is $\\frac{v}{${n}}$. The energy is $\\frac{1}{2}(${n}m)\\frac{v^2}{${n * n}} = \\frac{1}{${n}} \\times \\frac{1}{2}mv^2$. So $\\frac{1}{${n}}$ is left and $${fr(k, n)}$ is lost.`, 'The heavier the thing at rest is, the more is lost. If you throw clay at a wall, nearly everything is lost.'),
        C(`$\\frac{1}{${n}}$`, 1 / n, 'm-energy-kept', 'This is the part that is left, not the part that is lost.', `$\\frac{1}{${n}}$ of the energy is still there afterward. The question asks for the rest: $1 - \\frac{1}{${n}} = ${fr(k, n)}$.`, 'Underline the last sentence of a question. "Lost" and "left" are easy to mix up under time pressure.'),
        C('$0$', 0, 'm-stick-energy', 'Things that stick always lose kinetic energy.', `If no kinetic energy were lost, the speed would be $\\frac{v}{\\sqrt{${n}}}$. Then the momentum would go up from $mv$ to $\\sqrt{${n}}\\,mv$, and nothing could make that happen.`, 'Energy as a whole is still conserved. But part of it is now heat, sound and bent material, and that is no longer kinetic energy.'),
        C(`$${fr(n * n - 1, n * n)}$`, T['m-stick-one-mass'][0], 'm-stick-one-mass', 'This squares the speed, but it forgets that more mass moves now.', `The speed is $\\frac{1}{${n}}$ as large, so $v^2$ is $\\frac{1}{${n * n}}$ as large. But the moving mass is $${n}$ times as large. That makes $\\frac{1}{${n}}$ left, not $\\frac{1}{${n * n}}$.`, 'Two things changed, the mass and the speed. Put both into $\\frac{1}{2}mv^2$ before you compare.'),
      ]),
      steps: [
        W('Use momentum for the hit.', `$mv = (m + ${k}m)V$`, 'There is no outside force along the motion, so the total momentum stays the same. Kinetic energy does not, because they stick.', fig('V')),
        W('Find the new speed.', `$V = \\frac{mv}{${n}m} = \\frac{v}{${n}}$`, `The same momentum is now spread over $${n}$ times the mass, so the speed is $${n}$ times smaller.`, barsOf([['mass', P(0.9 / n, 'before'), P(0.9, 'after')], ['speed', ['before', 0.9, 'qf-net'], ['after', 0.9 / n, 'qf-net']]], 'The moving mass goes up and the speed goes down.')),
        W('Find the new energy.', `$\\frac{1}{2}(${n}m)\\left(\\frac{v}{${n}}\\right)^2 = \\frac{1}{${n}} \\times \\frac{1}{2}mv^2$`, 'Use the total mass and the new speed. The speed is squared, so one factor is left over.', barsOf([['before', K(0.9)], ['after', K(0.9 / n)]], 'A tall energy bar before and a short one after.')),
        W('Subtract from the whole.', `Lost: $1 - \\frac{1}{${n}} = ${fr(k, n)}$.`, 'What is not there anymore has turned into heat, sound and bent material.', barsOf([['before', K(0.9)], ['after', ['left', 0.9 / n, 'qf-net'], LOST((0.9 * k) / n)]], 'The energy before, and the two parts after: a small part left and a big part lost.')),
      ],
      check: `Try numbers: $m = 2$ kg and $v = ${n}$ m/s give $${f3(n * n)}$ J before. After: $\\frac{1}{2}(${2 * n})(1)^2 = ${n}$ J. So $\\frac{1}{${n}}$ is left.`,
      see: { kind: 'collision-carts', params: { kind: 'stick' }, say: 'Make the second cart heavier. The energy bar after the hit gets shorter.' },
      mistakes: [{ id: 'm-energy-kept', text: '**Lost or left?** Read the question again before you answer.' }, { id: 'm-stick-one-mass', text: '**More mass moves afterward.** Use the total mass.' }],
      more: 'Sticking together is the collision that loses the most kinetic energy. It can never lose all of it, unless the total momentum is zero.',
    };
  },
};

const TIMES = [[1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]];
const PAIR = [['gliders', 'glider', 'an air track', 'strong magnets on their ends'], ['steel carts', 'cart', 'a level rail', 'springy bumpers'], ['ice blocks', 'block', 'a wet glass table', 'rubber tips']];
const graphs = {
  id: 'mech-l12-graphs', ref: 'm46', lesson: 12, unit: 4, topic: '4.4', concept: 'Energy graphs of an elastic collision', difficulty: 3, format: 'pick the graphs',
  gold: { i: 1, o: 0 },
  params: (r) => ({ i: pick(r, [0, 1, 2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: () => ({ 'm-elastic-keep': ['m-elastic-keep'], 'm-elastic-share': ['m-elastic-share'], 'm-elastic-gone': ['m-elastic-gone'] }),
  make(p) {
    const [a, b] = TIMES[p.i], [them, it, on, tips] = PAIR[p.o], A = a * a, B = b * b, mid = (A + B) / 2, top = Math.max(A, B) * 1.12, v = (n) => `${n === 1 ? '' : n}v`, E = (n) => `$${n === 1 ? '' : n}K$`;
    const step = (x0, x1) => (x0 === x1 ? [[0, x0], [2, x0]] : [[0, x0], [1, x0], [1, x1], [2, x1]]);
    const g = (a1, b1, alt) => F('sketches', { panels: [{ y: 'K_C', pts: step(A, a1), range: [0, top] }, { y: 'K_D', pts: step(B, b1), range: [0, top] }], at: [[1, '']] }, alt);
    const up = (x, y) => (y > x ? 'jumps up' : 'drops');
    const ch = (a1, b1, text, id, short, why, more) => C(text, id || 'ok', id, short, why, more, { figure: g(a1, b1, text) });
    const row = (title, cc, dd) => ({ title, carts: [{ x: 96, m: 'C', v: cc * 15, vl: cc ? v(Math.abs(cc)) : '' }, { x: 224, m: 'D', v: dd * 15, vl: dd ? v(Math.abs(dd)) : '' }] });
    const before = row('before', a, -b), after = row('after', -b, a);
    return {
      idea: 'Equal masses in an elastic head-on collision swap their velocities, so they swap their energies.',
      simple: 'Two equal toy cars with perfect bumpers meet. Each one leaves the way the other one came, with the speed of the other one. It looks as if they had passed right through each other.',
      concepts: ['m-elastic', 'm-ke', 'm-pconserve'],
      figure: F('carts', { rows: [{ carts: before.carts }] }, `Two ${them} of the same mass that move toward each other, one faster than the other.`),
      stem: `Two ${them}, C and D, have the same mass and glide on ${on} with no friction. C moves right with speed $${v(a)}$, and D moves left with speed $${v(b)}$. They have ${tips}, so the collision is perfectly elastic. Which graphs show the kinetic energies $K_C$ and $K_D$ over time? The dashed line marks the collision.`,
      hint: 'What happens to the velocities when equal masses collide elastically? Then square the speeds.',
      choices: [
        ch(B, A, `The two trade places: $K_C$ ${up(A, B)} to the old height of $K_D$, and $K_D$ ${up(B, A)} to the old height of $K_C$.`.replace(/\$/g, ''), null, 'Equal masses swap velocities, so they swap energies.', `Right. Before, the energies are ${E(A)} and ${E(B)}. After, C has speed $${v(b)}$ and D has speed $${v(a)}$, so the energies are ${E(B)} and ${E(A)}.`, `The total is $${A + B}K$ before and after. Elastic means that only the total stays the same. Each one by itself can change a lot.`),
        ch(A, B, 'Nothing changes: both graphs stay flat the whole time.', 'm-elastic-keep', 'The total stays the same, but each one changes.', `This would need C to keep speed $${v(a)}$ and D to keep speed $${v(b)}$, only backward. The momentum would then flip from $${a > b ? '' : '-'}${v(Math.abs(a - b)).replace('v', 'mv')}$ to the opposite sign, and that is not allowed.`, 'Flat graphs would be right if both had the same speed at the start. Then each one just turns around.'),
        ch(mid, mid, 'Both jump to the same height, halfway between the two.', 'm-elastic-share', 'They trade energies. They do not share them evenly.', `Equal energies would mean equal speeds afterward. For two equal masses that bounce apart, the momentum would then be zero. It was not zero before, so this cannot happen.`, 'Sharing evenly sounds fair, but collisions are not about fair. They follow the two rules: same momentum and, if elastic, same energy.'),
        ch(Math.min(A, B) * 0.35, Math.min(A, B) * 0.35, 'Both drop to a low height.', 'm-elastic-gone', 'An elastic collision does not lose kinetic energy.', `The total before is $${A + B}K$. If both dropped, the total would be much smaller. That fits a collision in which things get hot or bent, but this one is elastic.`, 'For a moment, while the two touch, the energy is stored in the bumpers or magnets. It all comes back right away.'),
      ], answer: 0,
      steps: [
        W('Find the energies before.', `Call $K = \\frac{1}{2}mv^2$. C has speed $${v(a)}$, so $K_C = ${A === 1 ? '' : A}K$. D has speed $${v(b)}$, so $K_D = ${B === 1 ? '' : B}K$.`, 'The speed is squared. So twice the speed gives four times the energy, and three times the speed gives nine times the energy.', barsOf([['before', K((0.85 * A) / Math.max(A, B), 'C'), K((0.85 * B) / Math.max(A, B), 'D')]], 'Two energy bars before the collision, one much taller than the other.')),
        W('Write down the two rules.', 'Elastic means two things stay the same: the total momentum and the total kinetic energy.', 'The momentum stays the same in every collision. The kinetic energy stays the same only because this one is elastic.', F('carts', { rows: [before, { title: 'after', carts: [{ x: 96, m: 'C', vl: '?' }, { x: 224, m: 'D', vl: '?' }] }], tall: 220 }, 'The two before the collision, and question marks for the velocities after it.')),
        W('Use the equal masses.', `The only way to keep both totals is to swap. C leaves with $${v(b)}$ to the left, and D leaves with $${v(a)}$ to the right.`, 'With equal masses, the mass cancels. Then $v_C + v_D$ and $v_C^2 + v_D^2$ both stay the same, so the pair of numbers has to stay the same.', F('carts', { rows: [before, after], tall: 220 }, 'Before and after: the two velocity arrows have changed owners.')),
        W('Check the momentum.', `Right is plus. Before: $${a} - ${b} = ${a - b}$, in units of $mv$. After: $-${b} + ${a} = ${a - b}$.`, 'A swap leaves the sum the same, because it has the same two numbers in it. Only the owners are different.', barsOf([['before', ['C', a / 9, 'qf-acc'], ['D', -b / 9, 'qf-neg']], ['after', ['C', -b / 9, 'qf-neg'], ['D', a / 9, 'qf-acc']]], 'Momentum bars before and after. The same two bars have changed owners.')),
        W('Find the energies after.', `Now $K_C = ${B === 1 ? '' : B}K$ and $K_D = ${A === 1 ? '' : A}K$. They have traded places.`, 'The energies follow the speeds. If the speeds are swapped, the energies are swapped too.', barsOf([['before', K((0.85 * A) / Math.max(A, B), 'C'), K((0.85 * B) / Math.max(A, B), 'D')], ['after', K((0.85 * B) / Math.max(A, B), 'C'), K((0.85 * A) / Math.max(A, B), 'D')]], 'Energy bars before and after. The tall one and the short one have traded places.')),
        W('Draw the graphs.', `$K_C$ is flat, ${up(A, B)} at the collision, and is flat again. $K_D$ does the opposite.`, 'With no friction, the speeds stay the same except at the collision. So both graphs are flat with one sudden step.', g(B, A, 'Two graphs. One steps up and the other one steps down, and they trade heights.')),
      ],
      check: `Add the two heights in the graph, before and after. Both times you must get $${A + B}K$.`,
      see: { kind: 'collision-carts', params: { kind: 'elastic' }, say: 'Set the two masses equal. Watch the first cart hand its motion over to the second one.' },
      mistakes: [{ id: 'm-elastic-keep', text: '**Elastic keeps the total,** not the energy of each one.' }, { id: 'm-elastic-share', text: '**Equal masses swap.** They do not meet in the middle.' }],
      more: 'A row of hanging steel balls on a desk works this way. The ball that hits stops, and the last one flies off with its speed.',
    };
  },
};

const SPRING = [['loaded shopping cart', 'empty shopping cart', 'a store floor'], ['big bumper car', 'small bumper car', 'a smooth rink'], ['heavy steel ball', 'light steel ball', 'a straight groove']];
const carts = {
  id: 'mech-l12-carts', ref: 'm73', lesson: 12, unit: 4, topic: '4.4', concept: 'Elastic collision with unequal masses', difficulty: 2, format: 'describe the motion',
  gold: { k: 4, way: 'light', o: 0 },
  params: (r) => ({ k: pick(r, [3, 4, 5]), way: pick(r, ['light', 'heavy', 'light']), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (p.way === 'light' ? 'back' : 'both'),
  traps: (p) => ({ [p.way === 'light' ? 'm-elastic-through' : 'm-elastic-back']: [p.way === 'light' ? 'both' : 'back'], 'm-elastic-stop': ['stop'], 'm-elastic-stuck': ['stuck'] }),
  make(p) {
    const { k } = p, li = p.way === 'light', [hv, lt, on] = SPRING[p.o], hit = li ? lt : hv, rest = li ? hv : lt, art = (s) => (/^[aeiou]/.test(s) ? 'An' : 'A'), low = (s) => art(s).toLowerCase(), m1 = li ? 1 : k, m2 = li ? k : 1, x = (m1 - m2) / (m1 + m2), y = (2 * m1) / (m1 + m2), M = (q) => (q === 1 ? 'm' : `${q}m`), n = k === 3 ? 2 : k === 5 ? 3 : 5, n1 = k === 3 ? 1 : k === 5 ? 2 : 3, n2 = ((2 * m1) * n) / (m1 + m2), w1 = li ? 42 : 78, w2 = li ? 78 : 42;
    const fx = fr(n1, n), fy = n2 % n ? fr(n2, n) : String(n2 / n);
    const bef = { title: 'before', carts: [{ x: 70, w: w1, m: M(m1), v: 62, vl: 'u' }, { x: 220, w: w2, m: M(m2) }] }, aft = (a, b) => ({ title: 'after', carts: [{ x: li ? 130 : 96, w: w1, m: M(m1), v: 62 * x, vl: a }, { x: 214, w: w2, m: M(m2), v: 50 * y, vl: b }] });
    const fig = F('carts', { rows: [{ carts: bef.carts }] }, `${li ? 'A light' : 'A heavy'} one moves toward ${li ? 'a heavy' : 'a light'} one that is at rest.`);
    const say = { both: 'Both move forward, and the one that was hit is faster.', back: 'The first one bounces back, and the one that was hit moves forward.', stop: 'The first one stops, and the one that was hit moves forward.', stuck: 'Both move forward side by side at the same speed.' };
    const other = li
      ? C(say.both, 'both', 'm-elastic-through', 'A light one cannot push a heavy one along. It bounces off.', `For that, the first one would need more mass than the second one. Here $v_1 = \\frac{m - ${k}m}{m + ${k}m}u$, and $m - ${k}m$ is negative. So it moves backward.`, 'Think of a tennis ball that hits a parked truck. The ball does not keep rolling forward.')
      : C(say.back, 'back', 'm-elastic-back', 'A heavy one does not bounce off a light one. It keeps going.', `To bounce back, the first one would need less mass than the second one. Here $v_1 = \\frac{${k}m - m}{${k}m + m}u$, and $${k}m - m$ is positive. So it still moves forward.`, 'Think of a bowling ball that hits a pin. The ball hardly slows down, and it never comes back.');
    return {
      idea: 'In an elastic hit, a light one bounces back, a heavy one keeps going, and equal ones swap.',
      simple: li ? 'Throw a small bouncy ball at a big heavy one. The small ball jumps back at you. The big one rolls away slowly, because it is hard to get moving.' : 'Roll a bowling ball into a small ball. The bowling ball hardly notices and keeps rolling. The small ball shoots ahead, faster than the bowling ball was.',
      concepts: ['m-elastic', 'm-pconserve', 'm-ke'],
      figure: fig,
      stem: `${art(hit)} ${hit} of mass $${M(m1)}$ rolls at speed $u$ along ${on} and bumps into ${low(rest)} ${rest} of mass $${M(m2)}$ that stands still. The bump is head-on and perfectly elastic, and friction plays no role. How do the two move right after the bump?`,
      hint: 'Compare the two masses. Is the one that moves the lighter or the heavier one?',
      choices: [
        C(say[li ? 'back' : 'both'], li ? 'back' : 'both', null, li ? 'It is lighter than the one it hits, so it bounces back.' : 'It is heavier than the one it hits, so it keeps going, only slower.', `Right. $v_1 = \\frac{m_1 - m_2}{m_1 + m_2}u = ${li ? '-' : ''}${fx}u$ and $v_2 = \\frac{2m_1}{m_1 + m_2}u = ${fy}u$. The ${li ? 'minus sign means backward' : 'first one is still moving forward'}.`, `Check the speeds. They came together at $u$ and they separate at $${fy}u ${li ? '+' : '-'} ${fx}u = u$. That is the sign of an elastic collision.`),
        other,
        C(say.stop, 'stop', 'm-elastic-stop', 'It stops only when both have the same mass.', `Put equal masses into $v_1 = \\frac{m_1 - m_2}{m_1 + m_2}u$ and you get zero. Here the masses are $${M(m1)}$ and $${M(m2)}$, so it does not stop.`, 'You may have seen this with pool balls. They all have the same mass, so the white ball can stop dead when it hits head-on.'),
        C(say.stuck, 'stuck', 'm-elastic-stuck', 'Moving on together loses energy, so it is not elastic.', 'The same speed means that they move as if stuck together. That is the kind of collision that loses the most kinetic energy. This one loses none.', `In an elastic collision the two must separate as fast as they came together. So their speeds cannot be equal afterward.`),
      ], answer: 0,
      steps: [
        W('Write down both rules.', `Momentum: $m_1u = m_1v_1 + m_2v_2$. Elastic: $v_2 - v_1 = u$, so they separate as fast as they came together.`, 'Both totals stay the same in an elastic collision. The second equation is a short form of the energy rule that has no squares in it.', fig),
        W('Solve for the first one.', `$v_1 = \\frac{m_1 - m_2}{m_1 + m_2}u = \\frac{${m1} - ${m2}}{${m1} + ${m2}}u = ${li ? '-' : ''}${fx}u$`, 'Put $v_2 = u + v_1$ into the momentum equation and solve for $v_1$. The sign depends only on which mass is bigger.', F('carts', { rows: [bef, aft('v_1', '')].map((r, i) => (i ? { ...r, carts: [r.carts[0], { ...r.carts[1], v: 0 }] } : r)), tall: 220 }, `After the bump, the first one moves ${li ? 'backward' : 'forward, slower'}.`)),
        W('Solve for the second one.', `$v_2 = u + v_1 = u ${li ? '-' : '+'} ${fx}u = ${fy}u$`, 'It was pushed forward, so it has to move forward. The answer is positive, as expected.', F('carts', { rows: [bef, aft('v_1', 'v_2')], tall: 220 }, 'Before and after, with arrows for both velocities.')),
        W('Say it in words.', say[li ? 'back' : 'both'], li ? 'A light thing cannot push a heavy one out of its way. It gets thrown back.' : 'A heavy thing has plenty of momentum. The light one can take only a part of it.', barsOf([['momentum before', P(0.42, 'first'), P(0, 'second')], ['momentum after', ['first', 0.42 * x, li ? 'qf-neg' : 'qf-acc'], P((0.42 * y * m2) / m1, 'second')]], 'Momentum bars of the two before and after the bump.')),
      ],
      check: `Momentum, in units of $mu$: before $${m1}$, after $${li ? '-' : ''}${m1 === 1 ? '' : `${m1} \\times `}${fx} + ${m2 === 1 ? '' : `${m2} \\times `}${fy} = ${m1}$. The two match.`,
      see: { kind: 'collision-carts', params: { kind: 'elastic' }, say: 'Make the first cart lighter, then heavier than the second one. Look for the moment when it stops.' },
      mistakes: [{ id: 'm-elastic-stop', text: '**It stops only with equal masses.**' }, { id: 'm-elastic-stuck', text: '**Elastic means they bounce apart.** They never move on together.' }],
      more: 'Remember the three cases: light hits heavy and bounces back, equal masses swap, and heavy hits light and keeps going.',
    };
  },
};

const THROW = [['lump of clay', 'wooden block', 'floor'], ['wet snowball', 'cardboard box', 'porch'], ['ball of dough', 'cutting board', 'kitchen counter']];
const slide = {
  id: 'mech-l12-slide', ref: null, lesson: 12, unit: 4, topic: '4.4', concept: 'A sticky hit, then a slide', difficulty: 3, format: 'number with units',
  gold: { m: 0.2, M: 1.8, mu: 0.4, d: 0.5, o: 0 },
  params: (r) => ({ m: pick(r, [0.1, 0.2, 0.3]), M: pick(r, [0.9, 1.2, 1.5, 1.8, 2.1]), mu: pick(r, [0.2, 0.3, 0.4, 0.5]), d: pick(r, [0.2, 0.3, 0.5, 0.8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([slide.solve(p), ...Object.values(slide.traps(p)).flat()]) && slide.solve(p) < 45,
  solve: (p) => ((p.m + p.M) / p.m) * Math.sqrt(2 * p.mu * 9.8 * p.d),
  traps: (p) => { const V = Math.sqrt(2 * p.mu * 9.8 * p.d); return { 'm-stick-after': [V], 'm-hit-energy': [Math.sqrt((p.m + p.M) / p.m) * V], 'm-stick-ratio': [(p.M / p.m) * V] }; },
  make(p) {
    const { m, M, mu, d } = p, [it, big, sf] = THROW[p.o], V = Math.sqrt(2 * mu * 9.8 * d), t = slide.solve(p), X = slide.traps(p), sum = +(m + M).toFixed(2);
    const fig = (o = {}) => F('carts', { rows: [{ title: 'just before', carts: [{ x: 60, w: 26, m: '', name: `${f3(m)} kg`, v: 66, vl: 'v' }, { x: 220, w: 66, m: `${one(M)} kg` }] }, { title: 'after', carts: [{ x: 84, w: 26, m: '' }, { x: 130, w: 66, m: '', v: 48, vl: o.V || '' }] }], tall: 220, block: true }, `A small ${it} flies toward a ${big} at rest. Afterward both slide together.`);
    return {
      idea: 'Two parts, two tools: momentum for the sticky hit, energy for the slide.',
      simple: 'Watch the movie backward. From how far they slid, find how fast they started to slide. From that, find how fast the clay came in. Each part has its own rule.',
      concepts: ['m-inelastic', 'm-pconserve', 'm-work', 'm-friction'],
      figure: fig(),
      stem: `A ${it} of mass $${f3(m)}$ kg is thrown straight at a ${big} of mass $${one(M)}$ kg that rests on a level ${sf}. It sticks, and the two slide $${f3(d)}$ m together before they stop. The coefficient of kinetic friction is $${f3(mu)}$. With what speed $v$ did the ${it} hit? Use $g = 9.8\\ \\text{m/s}^2$.`,
      hint: 'Work backward. First use the slide to find the speed right after the hit.',
      ...ordered([
        C(MS(t), t, null, 'Energy for the slide, then momentum for the hit.', `Right. The slide started at $\\sqrt{2(${f3(mu)})(9.8)(${f3(d)})} = ${f3(V)}$ m/s. Momentum gives $v = \\frac{${f3(sum)}}{${f3(m)}} \\times ${f3(V)} = ${f3(t)}$ m/s.`, 'Notice that friction hardly matters during the hit itself. The hit is so short that friction has no time to change the momentum.'),
        C(MS(X['m-hit-energy'][0]), X['m-hit-energy'][0], 'm-hit-energy', 'This keeps the kinetic energy through the hit. Sticking loses most of it.', `This sets $\\frac{1}{2}mv^2$ equal to all of the friction work. But only a small part of that energy is left after the hit. The rest became heat right away.`, `Compare: the real energy before the hit was $${f3(0.5 * m * t * t)}$ J. Friction took only $${f3(0.5 * sum * V * V)}$ J. The difference was lost in the hit.`),
        C(MS(X['m-stick-after'][0]), X['m-stick-after'][0], 'm-stick-after', 'This is the speed right after the hit, not before it.', `$\\sqrt{2\\mu gd} = ${f3(V)}$ m/s is how fast the two start to slide. The ${it} was much faster, because it alone had all of the momentum.`, 'You are halfway there. One more step back in time, with momentum, gives the speed before the hit.'),
        C(MS(X['m-stick-ratio'][0]), X['m-stick-ratio'][0], 'm-stick-ratio', `This leaves out the mass of the ${it} after the hit.`, `This uses $\\frac{${f3(M)}}{${f3(m)}}$. The ${it} moves along with the ${big}, so the moving mass is $${f3(sum)}$ kg.`, `It is close, because the ${it} is light. But on a test the close number is there to catch exactly this.`),
      ]),
      steps: [
        W('Split the story in two.', 'Part 1 is the hit. Part 2 is the slide. The speed $V$ right after the hit links them.', 'In the hit, kinetic energy is lost, so only momentum helps. In the slide, friction acts from outside, so use energy and work.', fig({ V: 'V' })),
        W('Do the slide first.', `$\\frac{1}{2}(m + M)V^2 = \\mu(m + M)gd$, so $V = \\sqrt{2\\mu gd}$.`, 'All of the kinetic energy after the hit goes into work against friction. The mass cancels on both sides.', barsOf([['start of the slide', K(0.8), LOST(0)], ['end', K(0), LOST(0.8)]], 'All kinetic energy at the start of the slide, and all of it lost to friction at the end.')),
        W('Put in the numbers.', `$V = \\sqrt{2(${f3(mu)})(9.8)(${f3(d)})} = ${f3(V)}$ m/s`, 'This is the speed of the two together, right after the hit and right before the slide.'),
        W('Go back through the hit.', `$mv = (m + M)V$, so $v = \\frac{${f3(sum)}}{${f3(m)}}(${f3(V)}) = ${f3(t)}$ m/s.`, 'During the short hit, the momentum stays the same. Before, only the small one was moving.', barsOf([['momentum', P(0.8, 'before'), P(0.8, 'after')], ['energy', K(0.9, 'before'), K((0.9 * m) / sum, 'after')]], 'The momentum bars are equal, but the energy bar gets much shorter.')),
      ],
      check: `Go forward once: $\\frac{${f3(m)} \\times ${f3(t)}}{${f3(sum)}} = ${f3((m * t) / sum)}$ m/s after the hit, the same number as from the slide.`,
      mistakes: [{ id: 'm-hit-energy', text: '**Never use energy through a sticky hit.** Use momentum there.' }, { id: 'm-stick-after', text: '**Two parts, two speeds.** Do not stop after the first one.' }],
      more: 'The same two steps find the speed of a bullet. Shoot it into a hanging block and see how high the block swings.',
    };
  },
};

export const MECH_L12 = [right, apart, angle, swap, graphs, carts, kind, stick, slide].map(withIdeas);
