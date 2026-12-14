// AP Physics C: Mechanics, Unit 5 question templates for lesson 16 (Newton's second law for rotation: the "two-step" method). Lesson 13
// is in unit5.js, lessons 14 and 15 in unit5-more.js. Same shape as js/content/em/templates.js, with the full explanation. Every step
// here has its own drawing (tests/mech.test.js checks that). `ref` names the private question an exam-style twin shares a skill with;
// everything else about it (situation, numbers, wording, drawing) is StudyFox's own. DOM-free.
import { pick, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, one, withIdeas } from './unit2.js';
import { W } from './unit3.js';

export const A2 = (x) => `$${f3(x)}\\ \\text{m/s}^2$`;
export const G10 = 'Use $g = 10\\ \\text{m/s}^2$.';
/** Choices with the right one first; finish() and remix() shuffle them, so its place doesn't give it away. */
export const mixed = (choices) => ({ choices, answer: 0 });
/** A drawing of one of the two-step machines (figures-rotation.js). */
const sp = (mode, show, alt, more = {}) => F('spool', { mode, show, ...more, ...(mode === 'table' ? { tall: 215 } : {}) }, alt);

// ===== Lesson 16: the two-step ==================================================================================
const SPOOLS = [['A thin hollow ball', 'ball', 2, 3], ['A solid ball', 'ball', 2, 5], ['A wooden reel', 'reel', 3, 4], ['A plastic spool', 'spool', 4, 5]];
const LIFTERS = [['small drone', 'drone'], ['toy helicopter', 'helicopter'], ['camera drone', 'drone']];
const pull = {
  id: 'mech-l16-pull', ref: 'm71', lesson: 16, unit: 5, topic: '5.6', concept: 'A string pulled off a hovering wheel', difficulty: 4, format: 'expression',
  gold: { k: 2, o: 0 },
  params: (r) => ({ k: pick(r, [0, 1, 2, 3]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => SPOOLS[p.k][3] / SPOOLS[p.k][2],
  traps: (p) => ({ 'm-twostep-free': [1], 'm-twostep-upside': [SPOOLS[p.k][2] / SPOOLS[p.k][3]], 'm-hover-still': [0] }),
  make(p) {
    const [A, it, n, d] = SPOOLS[p.k], [lift, short] = LIFTERS[p.o], c = fr(n, d), inv = fr(d, n), big = `A ${short} pulls up the string of a ${it}.`;
    return {
      idea: 'Balanced forces give you the tension. The twist of that tension then tells you how fast the string comes off.',
      simple: `Think of a yo-yo that hovers while you lift your hand. Its middle stays in place, but it spins faster and faster. All the string that comes off has to go up with your hand.`,
      concepts: ['m-torque', 'm-inertia', 'm-link', 'm-tension'],
      figure: sp('drone', [], `A round object hangs from a string that is wound around it. The string goes straight up to a ${short}.`, { names: { M: 'm', R: 'R' } }),
      stem: `${A} of mass $m$ and radius $R$ has a light string wrapped many times around its middle. Its rotational inertia about the center is $${c}mR^2$. A ${lift} holds the free end and speeds straight up. It does this in just the right way, so the ${it} spins but its center stays at the same height, as shown. What is the acceleration of the ${short}?`,
      hint: `The center of the ${it} does not move. What does that say about the two forces on it?`,
      ...mixed([
        C(`$${inv}g$`, d / n, null, 'The tension equals the weight, and its twist sets how fast the string comes off.', `Right. The center stays in place, so $T = mg$. The twist gives $mgR = ${c}mR^2\\alpha$. So the edge, and the string, speed up at $R\\alpha = ${inv}g$.`, `Neither $m$ nor $R$ is in the answer. A bigger or heavier ${it} of the same kind needs exactly the same pull upward.`),
        C('$g$', 1, 'm-twostep-free', 'This is for free fall, and nothing falls here.', `The center of the ${it} stays at one height, so it is not falling. The end of the string gets its acceleration from the spin: $R\\alpha = ${inv}g$.`, `The string end and the center of the ${it} move in different ways. First ask which point the question is about.`),
        C(`$${c}g$`, n / d, 'm-twostep-upside', 'The fraction is upside down.', `From $TR = I\\alpha$ you get $\\alpha = \\frac{TR}{I}$. The rotational inertia is in the bottom, so the fraction flips to $${inv}$.`, 'Test it with an extreme case. With almost no rotational inertia, a tiny pull would spin it up wildly. So less inertia has to give more acceleration.'),
        C('$0$', 0, 'm-hover-still', 'Only the center stays still. The string does not.', `The center of the ${it} does not move, because the two forces on it cancel. But the twist of the string does not cancel. The ${it} spins up, and the string that comes off has to go somewhere.`, `If the ${short} stopped speeding up, the ${it} would start to fall.`),
      ]),
      steps: [
        W('Look at the forces first.', `Two forces act on the ${it}: the tension $T$ up at its edge, and its weight $mg$ down at its center.`, 'Always draw one object by itself. Nothing else touches it, so nothing else can push or pull on it.', sp('drone', ['TD', 'w'], `The ${it} alone: T points up at the right edge, and mg points down at the center.`, { fade: 'blocks' })),
        W('Step one: forces on the center.', `The center stays at the same height, so $T - mg = 0$ and $T = mg$.`, 'If the center does not speed up, the net force is zero. That tells us the tension without any other numbers.', F('fbd', { shape: 'dot', forces: [{ deg: 90, len: 60, label: 'T', cls: 'qf-acc' }, { deg: -90, len: 60, label: 'mg', cls: 'qf-neg' }] }, 'Two equally long arrows, T up and mg down.')),
        W('Step two: the twist.', `Only the string twists the ${it}. Its weight acts at the center, at distance zero. So $\\tau = TR = mgR$.`, 'A force that points through the axis has no lever arm. So the weight cannot change the spin.', sp('drone', ['TD', 'al'], `T pulls up at the edge, a distance R from the center, and the ${it} turns.`, { fade: 'blocks', names: { R: 'R' } })),
        W('Use the second law for rotation.', `$\\sum\\tau = I\\alpha$ gives $mgR = ${c}mR^2\\alpha$. Cancel $m$ and one $R$: $g = ${c}R\\alpha$.`, 'Torque changes the spin the way force changes the motion. Rotational inertia takes the place of mass.', F('bars', { panels: [{ title: 'twist', bars: [['mgR', 0.8, 'qf-acc']] }, { title: 'I times α', bars: [['Iα', 0.8, 'qf-net']] }] }, 'Two equal bars: the twist mgR on one side and I times alpha on the other.')),
        W('Connect the spin to the string.', `The string does not slip on the edge. So it comes off with $a = R\\alpha = ${inv}g$.`, `The edge of the ${it} and the string move together. The center stands still, so the ${short} has to speed up exactly as the edge does.`, sp('drone', ['al', 'a'], `The ${it} spins with alpha, and the ${short} goes up with a.`)),
      ],
      check: `The more the mass sits near the edge, the slower it spins up. A thin hoop with $mR^2$ would give exactly $g$. This ${it} has less inertia than a hoop, so the answer has to be more than $g$.`,
      mistakes: [{ id: 'm-hover-still', text: '**A still center can have a fast spin.** Forces and twists are two separate checks.' }, { id: 'm-twostep-upside', text: '**Inertia goes in the bottom.** More inertia means less acceleration.' }],
      more: `The ${short} also has to carry the weight of the ${it}. So it feels exactly $mg$ on the string, as if the ${it} just hung there.`,
    };
  },
};

const HANG = [['block', 'disk'], ['bucket', 'drum'], ['lantern', 'wheel']];
const oneBlock = {
  id: 'mech-l16-one', ref: null, lesson: 16, unit: 5, topic: '5.6', concept: 'One block on a heavy pulley', difficulty: 3, format: 'number with units',
  gold: { m: 4, M: 2, R: 0.2, o: 0 },
  params: (r) => ({ m: pick(r, [1, 2, 3, 4, 5, 6]), M: pick(r, [2, 4, 6, 8, 10]), R: pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([oneBlock.solve(p), ...Object.values(oneBlock.traps(p)).flat()]) && !(p.m === 2 && p.M === 4) && oneBlock.traps(p)['m-tension-weight'][0] < 70,
  solve: (p) => (p.m * 10) / (p.m + p.M / 2),
  traps: (p) => ({ 'm-pulley-light': [10], 'm-disk-half': [(p.m * 10) / (p.m + p.M)], 'm-tension-weight': [(p.m * 10) / (p.M / 2)] }),
  make(p) {
    const { m, M, R } = p, [it, wh] = HANG[p.o], a = oneBlock.solve(p), T = oneBlock.traps(p), ten = m * (10 - a), N = { m: `${one(m)} kg`, M: `${one(M)} kg` };
    const g = (show, alt, more = {}) => sp('one', show, alt, { names: { m: 'm', M: 'M' }, ...more });
    return {
      idea: `Gravity has two jobs: it speeds up the ${it}, and it spins up the ${wh}. So the ${it} falls slower than it would alone.`,
      simple: `Picture a bucket that drops into a well while the rope spins a heavy drum. The drum does not want to start turning. It holds the bucket back, so the bucket comes down more gently.`,
      concepts: ['m-torque', 'm-inertia', 'm-link', 'm-tension'],
      figure: sp('one', [], `A ${it} hangs from a string that is wrapped around a ${wh} on a fixed axle.`, { names: N }),
      stem: `A $${one(m)}$ kg ${it} hangs from a light string. The string is wrapped around a solid ${wh} of mass $${one(M)}$ kg and radius $${f3(R)}$ m that turns on a fixed axle without friction, as shown. The rotational inertia of the ${wh} is $\\frac{1}{2}MR^2$. The ${it} is let go from rest, and the string does not slip. What is the acceleration of the ${it}? ${G10}`,
      hint: `Write one equation for the ${it} and one for the ${wh}. The tension is in both.`,
      ...mixed([
        C(A2(a), a, null, `Gravity moves the ${it} and half of the mass of the ${wh}.`, `Right. The ${wh} acts like $\\frac{1}{2}M = ${f3(M / 2)}$ kg of extra mass. So $a = \\frac{(${m})(10)}{${m} + ${f3(M / 2)}} = ${f3(a)}\\ \\text{m/s}^2$.`, `The radius is not in the answer. A bigger ${wh} has a longer lever arm for the string, but it also has more rotational inertia and turns more slowly. All of that cancels.`),
        C(A2(10), 10, 'm-pulley-light', `This is free fall. It ignores the mass of the ${wh}.`, `This would be right if the ${wh} had no mass, or if the string were cut. But the ${wh} has $${one(M)}$ kg, and the string has to spin it up. That takes away from the fall.`, `If $a$ were $10\\ \\text{m/s}^2$, the tension would be zero. Then nothing would turn the ${wh}, and it would stay at rest.`),
        C(A2(T['m-disk-half'][0]), T['m-disk-half'][0], 'm-disk-half', `This counts the full mass of the ${wh}, not half of it.`, `This is $\\frac{(${m})(10)}{${m} + ${M}}$. The mass near the middle of the ${wh} moves slowly. So a solid ${wh} counts like only $\\frac{1}{2}M$.`, `The full $M$ would be right for a thin hoop, because all of its mass is at the rim: $I = MR^2$.`),
        C(A2(T['m-tension-weight'][0]), T['m-tension-weight'][0], 'm-tension-weight', 'This sets the tension equal to the weight.', `With $T = mg$, the two forces on the ${it} would cancel. Then it could not speed up at all. The tension here is only $${f3(ten)}$ N, less than the weight of $${m * 10}$ N.`, 'The tension equals the weight only for something that hangs still or moves at a steady speed.'),
      ]),
      steps: [
        W('Pick one positive direction.', `Let "${it} moves down" be plus. Then the ${wh} turns the way the string pulls it, and that is plus too.`, `Both move together. If each one gets the direction that goes with the other, no minus sign sneaks in later.`, g(['a', 'al'], `The ${it} moves down and the ${wh} turns along with it.`)),
        W(`Draw the ${it} alone.`, `The weight $mg$ pulls down. The tension $T$ pulls up.`, `Only two things act on it: gravity and the string. The ${wh} does not touch it.`, g(['T', 'w'], `The ${it} alone, with T up and mg down.`, { fade: 'disk' })),
        W(`Step one: forces on the ${it}.`, `$mg - T = ma$, so $(${m})(10) - T = ${m === 1 ? '' : m}a$.`, `Down is plus, so the weight is plus and the tension is minus. The ${it} speeds up down, so $mg$ has to be bigger than $T$.`, F('fbd', { shape: 'box', item: 'm', forces: [{ deg: 90, len: 44, off: [0, -15], label: 'T', cls: 'qf-acc' }, { deg: -90, len: 64, off: [0, 15], label: 'mg', cls: 'qf-neg' }] }, `The weight arrow is longer than the tension arrow.`)),
        W(`Draw the ${wh} alone.`, `The string pulls down at the rim with the same $T$. The axle pushes at the center, so it has no lever arm.`, `The string is light, so it pulls equally hard at both of its ends. Gravity and the axle both act at the center and cannot twist the ${wh}.`, g(['TD', 'al'], `The ${wh} alone. T pulls down at its rim.`, { fade: 'blocks', names: { M: 'M', R: 'R' } })),
        W(`Step two: torque on the ${wh}.`, `$TR = I\\alpha = \\frac{1}{2}MR^2\\alpha$`, 'This is the second law for rotation. The force $T$ acts at distance $R$ and at a right angle, so the torque is simply $TR$.', F('bars', { panels: [{ title: 'twist', bars: [['TR', 0.7, 'qf-acc']] }, { title: 'result', bars: [['Iα', 0.7, 'qf-net']] }] }, 'The twist TR equals I times alpha.')),
        W('Connect the two.', `The string does not slip, so $\\alpha = \\frac{a}{R}$. Then $TR = \\frac{1}{2}MR^2\\cdot\\frac{a}{R}$, and $T = \\frac{1}{2}Ma = ${f3(M / 2)}a$.`, `Every centimeter that the ${it} falls is a centimeter of string that leaves the rim. Trade $\\alpha$ for $a$, and $R$ cancels.`, g(['a', 'al'], `The rim and the ${it} move equally fast.`, { names: { m: 'm', M: 'M', R: 'R' } })),
        W('Put them together.', `$${m * 10} - ${f3(M / 2)}a = ${m === 1 ? '' : m}a$, so $${m * 10} = ${f3(m + M / 2)}a$ and $a = ${f3(a)}\\ \\text{m/s}^2$.`, `Put $T$ from step two into step one. One equation is left, with one unknown.`, F('bars', { panels: [{ title: 'what pulls', bars: [['mg', 0.9, 'qf-neg']] }, { title: 'what it moves', bars: [[it, (0.9 * m) / (m + M / 2), 'qf-net'], [wh, (0.45 * M) / (m + M / 2), 'qf-acc']] }] }, `The pull of gravity is shared between the ${it} and the ${wh}.`)),
      ],
      check: `The answer is less than $10\\ \\text{m/s}^2$, so the ${wh} did hold the ${it} back. With $M = 0$ the same formula gives exactly $10$. Both make sense.`,
      see: { kind: 'two-step', params: { a: 1, b: 5, M: 4 }, say: 'Make the pulley heavier and lighter. Watch how the acceleration and the tensions change.' },
      mistakes: [{ id: 'm-tension-weight', text: `**The tension is not the weight.** If it were, the ${it} would not speed up.` }, { id: 'm-disk-half', text: '**A solid disk counts like half of its mass.** Only a hoop counts in full.' }],
      more: `You can check with energy. After a fall of height $h$, $mgh = \\frac{1}{2}mv^2 + \\frac{1}{2}I\\omega^2$. With $\\omega = \\frac{v}{R}$ this gives the same $a$.`,
    };
  },
};

const PAIRS = [['sandbags', 'sandbag'], ['blocks', 'block'], ['buckets of paint', 'bucket']];
const tensions = {
  id: 'mech-l16-tensions', ref: null, lesson: 16, unit: 5, topic: '5.6', concept: 'Two tensions on a heavy pulley', difficulty: 3, format: 'statement',
  gold: { a: 3, b: 5, o: 0 },
  params: (r) => ({ a: pick(r, [1, 2, 3, 4, 5, 6, 7, 8]), b: pick(r, [1, 2, 3, 4, 5, 6, 7, 8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => Math.abs(p.a - p.b) >= 2,
  solve: () => 'heavy',
  traps: () => ({ 'm-tension-same-heavy': ['same'], 'm-tension-swap': ['light'], 'm-tension-weight': ['weights'] }),
  make(p) {
    const { a, b } = p, [them, it] = PAIRS[p.o], right = b > a, hv = right ? 'right' : 'left', lt = right ? 'left' : 'right', H = right ? 'T_2' : 'T_1', L = right ? 'T_1' : 'T_2', mH = right ? 'm_2' : 'm_1', mL = right ? 'm_1' : 'm_2';
    const N = { m1: `${one(a)} kg`, m2: `${one(b)} kg`, M: '' };
    const g = (show, alt, more = {}) => sp('two', show, alt, { names: {}, ...more });
    // The kit's machine speeds up toward the right block. For a heavier left block, draw the turning force diagram with plain arrows.
    const forces = (item, up, down, t) => ({ title: t, shape: 'box', item, sym: true, forces: [{ deg: 90, len: up, off: [0, -15], label: item === mH ? H : L, cls: 'qf-acc' }, { deg: -90, len: down, off: [0, 15], label: `${item}g`, cls: 'qf-neg' }] });
    const rim = (tl, tr, alt, turn = true, pull = true) => F('wheels', { disks: [{ cx: 160, cy: 84, R: 52, ...(turn ? { turn: right ? 'cw' : 'ccw' } : {}), pts: pull ? [{ at: 180, arrows: [{ deg: -90, len: tl, label: 'T_1', cls: 'qf-acc', lx: -9, anchor: 'end' }], r: 3 }, { at: 0, arrows: [{ deg: -90, len: tr, label: 'T_2', cls: 'qf-acc' }], r: 3 }] : [] }] }, alt);
    return {
      idea: 'A heavy pulley speeds up only if one side of the string pulls harder than the other.',
      simple: 'Two friends pull down on opposite sides of a big wheel. If they pull equally hard, the wheel does not start to turn. It starts to turn toward the one who pulls harder.',
      concepts: ['m-torque', 'm-inertia', 'm-tension', 'm-pulley'],
      figure: sp('two', [], `Two ${them} hang on the two sides of a pulley.`, { names: N }),
      stem: `Two ${them} hang from a light cord that runs over a pulley, as shown. The left one has a mass of $${one(a)}$ kg, and the right one has a mass of $${one(b)}$ kg. The pulley has <b>a mass of its own</b>, and it turns on its axle without friction. The cord does not slip on it. They are let go from rest. While they move, how does the tension $T_1$ in the left part of the cord compare with the tension $T_2$ in the right part?`,
      hint: 'What has to twist the pulley, so that it spins faster and faster?',
      choices: [
        C(`$${H} > ${L}$, because the pulley speeds up toward the ${hv} side.`, 'heavy', null, `The pulley turns faster and faster toward the ${hv}, so that side must pull harder.`, `Right. The two parts of the cord twist the pulley in opposite ways. Its spin grows toward the heavier ${it}, so there has to be a net torque that way: $(${H} - ${L})R = I\\alpha$.`, `The difference between the two tensions goes into spinning up the pulley. Without mass in the pulley, $I = 0$ and the two would be equal.`),
        C('$T_1 = T_2$, because it is one cord.', 'same', 'm-tension-same-heavy', 'That is true only for a pulley with no mass.', 'With equal tensions, the two twists on the pulley cancel. Then it would keep its spin of zero. But the cord moves and does not slip, so the pulley has to spin up.', 'In Unit 2 the pulleys had no mass, so one tension was enough. Look for words like "a mass of its own" or a given rotational inertia. They tell you to use two tensions.'),
        C(`$${L} > ${H}$, because the lighter ${it} has to be pulled up.`, 'light', 'm-tension-swap', 'This would spin the pulley the wrong way.', `The lighter ${it} is pulled up, and its tension is bigger than its own weight. But if its side pulled harder on the pulley, the pulley would turn toward the lighter side.`, `Follow the pull. The heavier ${it} pulls the cord, the cord turns the pulley, and what is left of the pull lifts the lighter ${it}.`),
        C(`Each tension equals the weight of the ${it} that hangs from it.`, 'weights', 'm-tension-weight', 'Then neither of them could speed up.', `If the tension matched the weight, the net force on each ${it} would be zero. They would stay at rest. But they were let go, and they speed up.`, `The heavier side moves down, so its tension is less than its weight. The lighter side moves up, so its tension is more than its weight.`),
      ],
      answer: 0,
      steps: [
        W('See which way it goes.', `The ${hv} ${it} is heavier. So it moves down, the other one moves up, and the pulley turns toward the ${hv}.`, 'Gravity pulls harder on more mass. Nothing else here could change which side wins.', rim(0, 0, `The pulley turns toward the ${hv}.`, true, false)),
        W('Draw the pulley alone.', `$T_1$ pulls down on its left edge and $T_2$ pulls down on its right edge. They twist in opposite ways.`, 'The two edges are equally far from the axle, on opposite sides. So the same pull on each side would twist equally hard, but the opposite way.', rim(40, 40, 'The pulley with one pull down at each edge.', false)),
        W('Step two: the torque on the pulley.', `The spin grows toward the ${hv}, so that twist has to win: $${H}R - ${L}R = I\\alpha$.`, 'By the second law for rotation, a spin that gets faster needs a net torque. This pulley has mass, so $I$ is not zero.', rim(right ? 26 : 54, right ? 54 : 26, `The pull on the ${hv} edge is longer, and the pulley turns that way.`)),
        W('Read off the answer.', `$I\\alpha$ is bigger than zero, so $${H} > ${L}$.`, 'Both sides have the same $R$. So the bigger twist has to come from the bigger pull.', F('bars', { panels: [{ title: 'left', bars: [['T_1', right ? 0.5 : 0.85, 'qf-acc']] }, { title: 'right', bars: [['T_2', right ? 0.85 : 0.5, 'qf-acc']] }] }, `The bar for the tension on the ${hv} is taller.`)),
        W('Check with the two that hang.', `The heavy one moves down: $${mH}g > ${H}$. The light one moves up: $${L} > ${mL}g$. So $${mH}g > ${H} > ${L} > ${mL}g$.`, 'Step one of the method, the forces on each hanging object, has to agree with what the pulley says. It does.', F('fbd', { panels: right ? [forces('m_1', 52, 36, 'left'), forces('m_2', 44, 64, 'right')] : [forces('m_1', 44, 64, 'left'), forces('m_2', 52, 36, 'right')] }, 'The heavy one has a longer weight arrow than tension arrow. For the light one it is the other way around.')),
      ],
      check: `Try numbers. With a solid pulley of $4.0$ kg and $g = 10\\ \\text{m/s}^2$, the heavier side gets $${f3(Math.max(a, b) * (10 - (Math.abs(b - a) * 10) / (a + b + 2)))}$ N and the lighter side $${f3(Math.min(a, b) * (10 + (Math.abs(b - a) * 10) / (a + b + 2)))}$ N.`,
      see: { kind: 'two-step', params: { a: Math.min(5, a), b: Math.min(5, b), M: 4 }, say: 'Set the pulley to 0 kg. The two tensions become equal. Then make it heavier and watch them split.' },
      mistakes: [{ id: 'm-tension-same-heavy', text: '**One cord does not mean one tension.** Not if the pulley has mass.' }, { id: 'm-tension-weight', text: '**Tension equals weight only without acceleration.**' }],
      more: 'The cord can have two tensions because the pulley grips it. Friction between the cord and the rim takes up the difference.',
    };
  },
};

const TABLES = [['block', 'bench'], ['book', 'desk'], ['sled', 'smooth deck']];
const table = {
  id: 'mech-l16-table', ref: null, lesson: 16, unit: 5, topic: '5.6', concept: 'Block on a table and a heavy pulley', difficulty: 4, format: 'number with units',
  gold: { a: 3, b: 4, M: 2, o: 0 },
  params: (r) => ({ a: pick(r, [1, 2, 3, 4, 5, 6]), b: pick(r, [1, 2, 3, 4, 5, 6]), M: pick(r, [2, 4, 6, 8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.a !== p.b && distinct([table.solve(p), ...Object.values(table.traps(p)).flat()]),
  solve: (p) => (p.b * 10) / (p.a + p.b + p.M / 2),
  traps: (p) => ({ 'm-pulley-light': [(p.b * 10) / (p.a + p.b)], 'm-disk-half': [(p.b * 10) / (p.a + p.b + p.M)], 'm-forgot-table': [(p.b * 10) / (p.b + p.M / 2)] }),
  make(p) {
    const { a, b, M } = p, [it, on] = TABLES[p.o], x = table.solve(p), T = table.traps(p), all = a + b + M / 2, w = b * 10;
    const g = (show, alt, more = {}) => sp('table', show, alt, { names: { M: 'M' }, ...more });
    return {
      idea: 'One hanging weight has to speed up three things: both blocks and the pulley.',
      simple: 'One child pulls a rope tied to two wagons. With one wagon it would be quick. With two wagons and a heavy wheel to turn, the same pull gets everything going more slowly.',
      concepts: ['m-torque', 'm-inertia', 'm-link', 'm-tension', 'm-pulley'],
      figure: g([], `A ${it} on a ${on} is tied to a hanging block by a cord that runs over a pulley at the edge.`, { names: { m1: `${one(a)} kg`, m2: `${one(b)} kg`, M: '' } }),
      stem: `A $${one(a)}$ kg ${it} rests on a level ${on} without friction. A light cord runs from it over a pulley to a hanging block of mass $${one(b)}$ kg, as shown. The pulley is a solid disk of mass $${one(M)}$ kg with rotational inertia $\\frac{1}{2}MR^2$. It turns freely, and the cord does not slip on it. The blocks are let go from rest. What is their acceleration? ${G10}`,
      hint: 'There are three objects that move, so write three equations. The two tensions are not equal.',
      ...mixed([
        C(A2(x), x, null, 'The hanging weight moves both blocks and half of the mass of the pulley.', `Right. $a = \\frac{m_2g}{m_1 + m_2 + \\frac{1}{2}M} = \\frac{${w}}{${a} + ${b} + ${f3(M / 2)}} = ${f3(x)}\\ \\text{m/s}^2$.`, 'Read the formula as a sentence. On top is what pulls. On the bottom is everything that has to be sped up.'),
        C(A2(T['m-pulley-light'][0]), T['m-pulley-light'][0], 'm-pulley-light', 'This leaves out the pulley, as if it had no mass.', `This is $\\frac{${w}}{${a} + ${b}}$, the answer for a pulley with no mass. This one has $${one(M)}$ kg, and some of the pull goes into spinning it.`, 'The question gives a rotational inertia for the pulley. Numbers like that are there for a reason.'),
        C(A2(T['m-disk-half'][0]), T['m-disk-half'][0], 'm-disk-half', 'This counts the whole mass of the pulley instead of half.', `This is $\\frac{${w}}{${a} + ${b} + ${M}}$. A solid disk has $I = \\frac{1}{2}MR^2$, and $\\frac{I}{R^2} = \\frac{1}{2}M = ${f3(M / 2)}$ kg.`, 'The middle of the disk moves slowly, so it is easier to speed up than the rim. On average the disk counts like half of its mass.'),
        C(A2(T['m-forgot-table'][0]), T['m-forgot-table'][0], 'm-forgot-table', `This leaves out the ${it} on the ${on}.`, `This is $\\frac{${w}}{${b} + ${f3(M / 2)}}$. The ${it} of $${one(a)}$ kg is on the cord too. It has no friction, but it still has mass that needs to be sped up.`, 'No friction means that nothing holds it back. It does not mean that it is free to move. A heavy thing is slow to get going, even on ice.'),
      ]),
      steps: [
        W('Pick one positive direction.', `Plus is along the cord: the ${it} goes right, the pulley turns clockwise, and the hanging block goes down.`, 'The cord ties all three together. So all of them share one $a$, and the pulley has $\\alpha = \\frac{a}{R}$.', g(['a', 'al'], `The ${it} moves right, the pulley turns clockwise, and the block moves down.`)),
        W('Draw the forces on both blocks.', `On the ${it}, only $T_1$ points along the motion. On the hanging block, $m_2g$ points down and $T_2$ up.`, `The weight of the ${it} and the push of the ${on} cancel. They point up and down, and it moves sideways.`, g(['T', 'w', 'N'], 'The forces on the two blocks.', { names: { M: '' } })),
        W('Step one: forces on each block.', `$T_1 = m_1a = ${a === 1 ? '' : a}a$ and $m_2g - T_2 = m_2a$, so $T_2 = ${w} - ${b === 1 ? '' : b}a$.`, 'Each block gets its own second law. The two parts of the cord have different tensions, because the pulley has mass.', F('fbd', { panels: [{ title: 'm₁', shape: 'box', forces: [{ deg: 0, len: 50, off: [23, 0], label: 'T_1', cls: 'qf-acc' }] }, { title: 'm₂', shape: 'box', forces: [{ deg: 90, len: 36, off: [0, -15], label: 'T_2', cls: 'qf-acc' }, { deg: -90, len: 60, off: [0, 15], label: 'm_{2}g', cls: 'qf-neg' }] }] }, 'The first block has one arrow to the right. The second one has a short arrow up and a long arrow down.')),
        W('Draw the pulley alone.', '$T_2$ pulls down on the side and turns it clockwise. $T_1$ pulls left at the top and turns it back.', 'The cord pulls on the pulley the opposite way it pulls on each block. Both pulls act at the rim, at distance $R$.', g(['TD', 'al'], 'The pulley alone, with one pull to the left at the top and one pull down at the side.', { fade: 'blocks', names: { M: '' } })),
        W('Step two: torque on the pulley.', `$T_2R - T_1R = \\frac{1}{2}MR^2\\alpha$. With $\\alpha = \\frac{a}{R}$ this becomes $T_2 - T_1 = \\frac{1}{2}Ma = ${f3(M / 2)}a$.`, 'This is the second law for rotation. Trade $\\alpha$ for $\\frac{a}{R}$, and every $R$ cancels.', F('bars', { panels: [{ title: 'pull', bars: [['T_2', 0.85, 'qf-acc']] }, { title: 'splits into', bars: [['T_1', (0.85 * a) / (a + M / 2), 'qf-acc'], ['spin', (0.425 * M) / (a + M / 2), 'qf-net']] }] }, 'T2 is as tall as T1 and the part for the spin together.')),
        W('Put all three together.', `$(${w} - ${b === 1 ? '' : b}a) - ${a === 1 ? '' : a}a = ${f3(M / 2)}a$, so $${w} = ${f3(all)}a$ and $a = ${f3(x)}\\ \\text{m/s}^2$.`, 'Put both tensions from step one into the pulley equation. They are gone, and only $a$ is left.', F('bars', { panels: [{ title: 'what pulls', bars: [['m₂g', 0.9, 'qf-neg']] }, { title: 'what it moves', bars: [['m₁', (0.9 * a) / all, 'qf-net'], ['m₂', (0.9 * b) / all, 'qf-acc2'], ['½M', (0.45 * M) / all, 'qf-acc']] }] }, 'The pull of gravity is shared by three things: both blocks and half of the pulley.')),
      ],
      check: `Find the tensions: $T_1 = ${f3(a * x)}$ N and $T_2 = ${f3(w - b * x)}$ N. The difference is $${f3(w - b * x - a * x)}$ N, which matches $\\frac{1}{2}Ma$.`,
      mistakes: [{ id: 'm-tension-same-heavy', text: '**Use two tensions.** A heavy pulley needs a difference to spin up.' }, { id: 'm-pulley-light', text: '**A given mass for the pulley is a hint.** It belongs in the answer.' }],
      more: 'The short way works too. Put everything that pulls on top, and everything that moves on the bottom, with $\\frac{I}{R^2}$ for each pulley. On a free-response question, still write the separate equations, because they earn points.',
    };
  },
};

const BOARDS = [['sign', 'lamp'], ['shelf', 'plant'], ['plank', 'paint can']];
const cut = {
  id: 'mech-l16-cut', ref: null, lesson: 16, unit: 5, topic: '5.6', concept: 'A board just after a cord is cut', difficulty: 4, format: 'expression',
  gold: { n: 1, d: 2, o: 2 },
  params: (r) => { const [n, d] = pick(r, [[1, 1], [1, 2], [1, 3], [2, 1], [1, 4], [3, 1]]); return { n, d, o: pick(r, [0, 1, 2]) }; },
  solve: (p) => (p.n / p.d + 1 / 2) / (p.n / p.d + 1 / 3),
  traps: (p) => { const k = p.n / p.d; return { 'm-inertia-missing-mass': [(k + 1 / 2) / (1 / 3)], 'm-torque-missing-mass': [1 / 2 / (k + 1 / 3)], 'm-beam-end': [(k + 1) / (k + 1 / 3)] }; },
  make(p) {
    const { n, d } = p, [bd, th] = BOARDS[p.o], mm = `${n === 1 && d === 1 ? '' : fr(n, d)}M`, mLab = `${n === 1 ? '' : n}M${d === 1 ? '' : `/${d}`}`;
    // Everything over 6d: torque (3d + 6n)/6d, inertia (2d + 6n)/6d.
    const tq = [3 * d + 6 * n, 6 * d], I = [2 * d + 6 * n, 6 * d], ex = (a, b) => `$${fr(a, b)}\\frac{g}{L}$`.replace(/^\$1\\frac/, '$\\frac');
    const g = (more, alt) => F('beam', { y: 92, dy: 172, ...more }, alt), hooks = (k) => [{ x: 0.02, kind: 'cord', label: 'P' }, { x: 0.98, kind: k, label: 'Q', lx: k === 'cut' ? 12 : 9 }], load = [{ x: 0.98, label: mLab, under: true, w: 44, h: 26 }];
    return {
      idea: 'Right after the cut, the weights twist the board around the cord that is left.',
      simple: 'A seat hangs from two ropes, and one rope snaps. The seat does not just drop. It swings down around the rope that still holds. Things at the far end make it swing harder, but they also have to be sped up.',
      concepts: ['m-torque', 'm-inertia'],
      figure: g({ sup: hooks('cord'), loads: load, dims: [{ a: 0.02, b: 0.98, label: 'L' }] }, `A level ${bd} hangs from two cords at its ends. A ${th} hangs from its right end.`),
      stem: `Two light cords hold an even ${bd} level: cord $P$ at its left end and cord $Q$ at its right end. The ${bd} has length $L$ and mass $M$. By itself, it has $I = \\frac{1}{3}ML^2$ about one end. A small ${th} of mass $${mLab}$ is fixed under the right end, as shown. Someone snips cord $Q$. How big is the angular acceleration of the ${bd} in that very first moment?`,
      hint: `Two weights twist the ${bd}. And two things have to be sped up.`,
      ...mixed([
        C(ex(tq[0], I[0]), cut.solve(p), null, `Both weights twist, and both the ${bd} and the ${th} count as inertia.`, `Right. The torque is $MgL\\left(\\frac{1}{2} + ${fr(n, d)}\\right) = ${fr(tq[0], tq[1])}MgL$. The inertia is $ML^2\\left(\\frac{1}{3} + ${fr(n, d)}\\right) = ${fr(I[0], I[1])}ML^2$. Divide them.`, `The mass $M$ cancels. So a ${bd} of steel and one of wood would swing the same way, as long as the ${th} is the same share of its mass.`),
        C(ex(3 * (d + 2 * n), 2 * d), cut.traps(p)['m-inertia-missing-mass'][0], 'm-inertia-missing-mass', `The ${th} is in the torque, but not in the inertia.`, `This divides by $\\frac{1}{3}ML^2$ only. The ${th} is fixed to the ${bd}, so it has to speed up too. It adds $${fr(n, d)}ML^2$ to the inertia.`, `The ${th} does two jobs. It pulls the ${bd} down, and it also has to be moved itself. Check that each object shows up in both places.`),
        C(ex(3 * d, I[0]), cut.traps(p)['m-torque-missing-mass'][0], 'm-torque-missing-mass', `The ${th} is in the inertia, but not in the torque.`, `This uses only the torque of the ${bd}, $\\frac{1}{2}MgL$. The ${th} has weight as well, and it pulls at the full distance $L$.`, `This would be right for something without weight, like a part that another cord still holds up.`),
        C(ex(6 * (n + d), I[0]), cut.traps(p)['m-beam-end'][0], 'm-beam-end', `This puts the weight of the ${bd} at its far end.`, `This uses $MgL$ for the ${bd}. But it is even, so its weight acts at its middle, at distance $\\frac{L}{2}$. Its torque is $\\frac{1}{2}MgL$.`, `For the torque of a weight, use the center of mass. For the inertia, use the formula that comes with the shape.`),
      ]),
      steps: [
        W('Find what it turns around.', `Only cord P is left. So the ${bd} starts to turn around its left end. Let that way be plus.`, 'At the first moment, the left end is held in place by the cord. Choose it as the axis, and the pull of cord P drops out.', g({ sup: hooks('cut'), loads: load, turn: { x: 0.02, cw: true, r: 60, tr: [-6, -40] } }, `Cord Q is cut. The ${bd} starts to swing down around its left end.`)),
        W('Draw the weights where they act.', `$Mg$ acts at the middle of the ${bd}, at $\\frac{L}{2}$. The weight of the ${th} acts at $L$.`, 'An even board has its center of mass in the middle. For torque, its whole weight acts there.', g({ forces: [{ x: 0, deg: 90, len: 34, label: 'T', cls: 'qf-acc' }, { x: 0.5, deg: -90, len: 44, label: 'Mg', cls: 'qf-neg' }, { x: 0.98, deg: -90, len: 44, label: d === 1 ? `${mLab}g` : `${mLab}·g`, cls: 'qf-neg', anchor: 'end', lx: -8 }], dims: [{ a: 0, b: 0.5, label: 'L/2' }], cm: 0.5 }, `The weight of the ${bd} at its middle and the weight of the ${th} at the right end.`)),
        W('Add up the torques.', `$\\sum\\tau = Mg\\frac{L}{2} + ${mm}gL = ${fr(tq[0], tq[1])}MgL$`, 'Both weights twist the same way, so they add. Right after the cut the board is still level, so each force makes a right angle with it.', F('bars', { panels: [{ title: 'torques', bars: [[bd, 0.36, 'qf-acc'], [th, Math.min(0.5, (0.72 * n) / d), 'qf-acc2']] }] }, `Two torque bars, one for the ${bd} and one for the ${th}.`)),
        W('Add up the rotational inertia.', `$I = \\frac{1}{3}ML^2 + ${mm}L^2 = ${fr(I[0], I[1])}ML^2$`, `The ${th} is small, so all of its mass sits at distance $L$. It adds $mr^2$.`, F('shapes', { panels: [{ shape: 'rod', ax: [-1, 0], R: 60, name: `${bd}: ⅓ML²` }, { shape: 'points', ax: [-1, 0], R: 60, pts: [[1, 0, 9]], joins: [['axis', 0]], name: `${th}: mL²` }] }, `The ${bd} around its end, and the ${th} as a small ball at distance L.`)),
        W('Use the second law for rotation.', `$\\alpha = \\frac{\\sum\\tau}{I} = \\frac{${fr(tq[0], tq[1])}MgL}{${fr(I[0], I[1])}ML^2} = ${fr(tq[0], I[0])}\\frac{g}{L}$`, 'The whole thing turns as one piece. So divide all of the torque by all of the inertia.', g({ loads: load, sup: hooks('cut'), turn: { x: 0.02, cw: true, r: 60, tr: [-6, -40], label: 'α', ly: 46 } }, `The ${bd} swings down with angular acceleration alpha.`)),
      ],
      check: `Without the ${th}, it would be $\\frac{3}{2}\\frac{g}{L}$. If the ${th} were far heavier than the ${bd}, it would be $\\frac{g}{L}$, because the end would fall freely. The answer lies between the two.`,
      mistakes: [{ id: 'm-inertia-missing-mass', text: '**Everything that turns counts in the inertia.** Not only the board.' }, { id: 'm-beam-end', text: '**The weight of a board acts at its middle.**' }],
      more: `The far end of the ${bd} starts down at $\\alpha L = ${fr(tq[0], I[0])}g$. That is more than $g$, because the board drags the end along.`,
    };
  },
};

const DRIVES = {
  drive: [['a car that speeds up on a level road', 'one of the wheels that the engine turns', 'engine'], ['a bicycle whose rider starts to pedal hard on a level path', 'the back wheel, which the chain turns', 'chain'], ['a farm tractor that speeds up on level ground', 'one of the back wheels, which the engine turns', 'engine']],
  pull: [['a suitcase that someone pulls faster and faster across a level floor', 'one of its small wheels, which turns freely on its axle', 'axle'], ['a trailer behind a car that speeds up on a level road', 'one of its wheels, which turns freely on its axle', 'axle'], ['a bicycle that speeds up on a level path', 'the front wheel, which no chain turns', 'axle']],
};
const friction = {
  id: 'mech-l16-friction', ref: null, lesson: 16, unit: 5, topic: '5.6', concept: 'Which way friction points on a wheel', difficulty: 3, format: 'statement',
  gold: { kind: 'drive', o: 1, dir: 1 },
  params: (r) => ({ kind: pick(r, ['drive', 'pull']), o: pick(r, [0, 1, 2]), dir: pick(r, [1, -1]) }),
  solve: (p) => (p.kind === 'drive' ? 'forward' : 'backward'),
  traps: (p) => ({ ...(p.kind === 'drive' ? { 'm-friction-always-back': ['backward'] } : { 'm-friction-always-forward': ['forward'] }), 'm-friction-none-roll': ['zero'], 'm-friction-kinetic-roll': ['kinetic'] }),
  make(p) {
    const drv = p.kind === 'drive', [what, which, by] = DRIVES[p.kind][p.o], k = p.dir, way = k > 0 ? 'right' : 'left', back = k > 0 ? 'left' : 'right', fw = drv ? k : -k, fd = fw > 0 ? 'right' : 'left', od = fw > 0 ? 'left' : 'right';
    const r = (more, alt) => F('roll', { dir: k, ...more }, alt);
    const right = C(`Static friction, pointing to the ${fd}`, drv ? 'forward' : 'backward', null,
      drv ? `Without grip the bottom of the wheel would slip to the ${back}, so the road pushes it to the ${way}.` : `Without grip the wheel would slide along to the ${way} without turning, so the ground pushes back to the ${back}.`,
      drv ? `Right. The ${by} turns the wheel. Without friction, it would spin in place, and its bottom point would slip to the ${back}. Static friction stops that slip, so it points to the ${way}.` : `Right. The axle ${p.o === 2 ? 'pushes' : 'pulls'} the wheel to the ${way}. Without friction, the wheel would slide along without turning. Static friction at the bottom points to the ${back}, and its torque makes the wheel turn.`,
      drv ? 'This friction is the force that moves the whole thing forward. An engine alone cannot push a car. On perfect ice, the wheels would only spin.' : 'This friction has a job too: it spins the wheel up. On perfect ice, the wheel would glide along without turning.');
    const wrong = drv
      ? C(`Static friction, pointing to the ${od}`, 'backward', 'm-friction-always-back', 'Friction fights the slip at the road, not the motion of the whole thing.', `Friction to the ${back} would slow everything down. But the question says that the speed grows. Something outside has to push to the ${way}, and only the road can do it.`, `The rule "friction points backward" works for a box that slides. For a wheel, look only at the spot that touches the road.`)
      : C(`Static friction, pointing to the ${od}`, 'forward', 'm-friction-always-forward', 'That is for a wheel that an engine or a chain turns.', `Friction to the ${way} at the bottom would turn this wheel backward. But it has to spin faster in the forward sense. Only a push to the ${back} at the bottom does that.`, 'No engine turns this wheel. Its axle takes it along, and the ground makes it turn.');
    const vb = p.o === 2 ? 'push' : 'pull';
    const move = drv ? { turn: true } : { push: { dir: k, label: vb } };
    return {
      idea: 'Ask how the touching point would slip without friction. Static friction points the other way.',
      simple: drv ? 'Try to run on ice. Your foot slips backward, and you go nowhere. On dry ground, your foot cannot slip back. The ground holds it and pushes you forward.' : 'Drag a toy car with locked wheels over ice, and the wheels just slide forward. On a rug, the rug holds the bottom of each wheel back. That is what makes the wheels turn.',
      concepts: ['m-friction', 'm-torque', 'm-rolling'],
      figure: r({ go: 'motion' }, `A wheel on level ground. It moves to the ${way}.`),
      stem: `Look at ${what}. It moves to the ${way}. The figure shows ${which}. The wheel rolls without slipping. Which of these describes the friction force of the ground on this wheel?`,
      hint: 'Imagine the ground turns to perfect ice. Which way would the bottom of the wheel slip?',
      choices: [
        right, wrong,
        C('No friction, because the wheel does not slip', 'zero', 'm-friction-none-roll', 'It does not slip because friction holds it.', `A wheel can roll without friction only if nothing changes: a steady speed and a steady spin. Here the wheel speeds up. ${drv ? 'The road has to push it along.' : 'Its spin has to grow, and only friction can twist it.'}`, 'No slipping tells you the kind of friction, static. It does not tell you that friction is zero.'),
        C(`Kinetic friction, pointing to the ${back}`, 'kinetic', 'm-friction-kinetic-roll', 'Kinetic friction needs surfaces that slide. Here nothing slides.', 'The spot of the wheel that touches the ground stands still for a moment. Then the next spot takes over. Nothing rubs, so the friction is static.', 'You get kinetic friction when the wheels are locked or spin in place. Then you see skid marks.'),
      ],
      answer: 0,
      steps: [
        W('Find out what drives the wheel.', drv ? `The ${by} twists this wheel. Nothing pushes it along at its axle to speed it up.` : `The axle ${vb === 'push' ? 'pushes' : 'pulls'} this wheel to the ${way}. No engine and no chain twists it.`, 'A wheel can get its motion in two ways: from a twist, or from a push or pull at its axle. The direction of the friction depends on which one it is.', r(move, drv ? 'The wheel is twisted by an engine or a chain.' : `The axle is ${vb}ed, and the wheel goes along.`)),
        W('Take the friction away.', drv ? `On perfect ice, the wheel would only spin in place. Its bottom point would slip to the ${back}.` : `On perfect ice, the wheel would glide along and not turn. Its bottom point would slip to the ${way}.`, 'This is the trick for every problem with static friction. Without friction, you can see what it has to stop.', r({ ...move, slip: { dir: drv ? -k : k, label: 'would slip' } }, `A dashed arrow at the ground shows that the bottom would slip to the ${drv ? back : way}.`)),
        W('Point friction the other way.', `Static friction stops that slip. So it points to the ${fd}.`, 'Static friction does whatever it takes to keep the two surfaces from sliding over each other.', r({ ...move, slip: { dir: drv ? -k : k, label: 'would slip' }, f: { dir: fw, label: 'f' } }, `The friction arrow points to the ${fd}, against the slip.`)),
        W('Check with the motion.', drv ? `The whole thing speeds up to the ${way}. The road is the only thing outside that can push it that way, so $f$ has to point to the ${way}.` : `The wheel has to spin faster while it rolls to the ${way}. A force to the ${back} at the bottom twists it exactly that way.`, drv ? 'A force from inside, like an engine, cannot move the car as a whole. Only a force from outside can.' : `The ${vb} at the axle goes through the center, so it has no lever arm. Friction is the only force that can twist this wheel.`, r({ turn: true, f: { dir: fw, label: 'f' }, go: 'motion' }, `The wheel moves to the ${way} and turns along. Friction at the bottom points to the ${fd}.`)),
      ],
      check: drv ? `Think of a car on ice. The wheels spin, and nothing happens. So it must be the friction that moves the car, and it has to point the way the car speeds up.` : `Look at the torque. Around the center, a force to the ${back} at the bottom turns the wheel the way it rolls. A force to the ${way} would turn it backward.`,
      see: { kind: 'rolling-points', params: { deg: 180 }, say: 'Set the point to 180°. Its speed is zero, so the tire does not slide on the road there.' },
      mistakes: [{ id: drv ? 'm-friction-always-back' : 'm-friction-always-forward', text: drv ? '**Friction can point forward.** For a wheel that is twisted by an engine, it does.' : '**Not every wheel is pushed forward by friction.** A wheel that is only taken along is held back.' }, { id: 'm-friction-kinetic-roll', text: '**Rolling means static friction.** The touching point does not slide.' }],
      more: drv ? 'The wheels of the same vehicle that no engine turns feel friction the other way. It is smaller, because it only has to spin them up.' : 'On the same road, the wheels that the engine turns feel friction the other way, forward. That one is bigger, because it moves everything.',
    };
  },
};

export const MECH_L16 = [pull, oneBlock, tensions, table, cut, friction].map(withIdeas);
