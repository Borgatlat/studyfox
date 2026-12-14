// AP Physics C: Mechanics, Unit 5 question templates for lesson 13 (rotational motion, and linking it to motion along a line). Lessons 14
// and 15 are in unit5-more.js, lesson 16 in unit5-twostep.js. Same shape as js/content/em/templates.js, with the full explanation. `ref`
// names the private question an exam-style twin shares a skill with; everything else about it (situation, numbers, wording, drawing) is
// StudyFox's own. DOM-free.
import { pick, ordered } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { curve } from './figures.js';
import { C, one, withIdeas } from './unit2.js';
import { W } from './unit3.js';
import { mixed } from './unit5-twostep.js';

const RAD = (x) => `$${f3(x)}$ rad`, RADS = (x) => `$${f3(x)}$ rad/s`;
/** A tidy axis [0, top, step] that covers 0 to hi. */
const axisTo = (hi) => { const p = 10 ** Math.floor(Math.log10(hi / 4)), s = [1, 2, 5, 10].map((k) => k * p).find((x) => x * 6 >= hi); return [0, +(Math.ceil(hi / s - 1e-9) * s).toFixed(6), s]; };

// ===== Lesson 13: rotational motion ============================================================================
const STANDS = ['display stand in a shop window', 'ceiling fan', 'slow stage platform'];
const grow = {
  id: 'mech-l13-grow', ref: 'm63', lesson: 13, unit: 5, topic: '5.1', concept: 'Spin from a changing angular acceleration', difficulty: 3, format: 'statement',
  gold: { s: 1, ccw: 1, o: 0 },
  params: (r) => ({ s: pick(r, [1, -1]), ccw: pick(r, [1, -1]), o: pick(r, [0, 1, 2]) }),
  solve: () => 'peak',
  traps: (p) => ({ 'm-rot-alpha-stop': ['stop'], 'm-rot-direction': ['other'], ...(p.s > 0 ? { 'm-rot-falling-alpha': ['slow'] } : { 'm-rot-negative-slow': ['slow'] }) }),
  make(p) {
    const { s } = p, it = STANDS[p.o], word = ['stand', 'fan', 'platform'][p.o], pos = p.ccw > 0 ? 'counterclockwise' : 'clockwise', neg = p.ccw > 0 ? 'clockwise' : 'counterclockwise', D = s > 0 ? pos : neg, O = s > 0 ? neg : pos;
    const al = (t) => s * (4 - 2 * t), om = (t) => s * (4 * t - t * t), sign = s > 0 ? 'positive' : 'negative';
    const pa = (more, alt) => F('plot', { x: [0, 4, 1], y: [-5, 5, 5], blank: true, xl: 't', yl: 'α', curves: [{ pts: curve(al, 0, 4) }], marks: [[2, 0, 't_1', 'start']], ...more }, alt);
    const pw = (more, alt) => F('plot', { x: [0, 4, 1], y: [-5, 5, 5], blank: true, xl: 't', yl: 'ω', curves: [{ pts: curve(om, 0, 4), cls: 'qf-net' }], marks: [[2, 0, 't_1', 'start']], ...more }, alt);
    const face = (more, alt) => F('wheels', { disks: [{ cx: 160, R: 62, turn: D === 'counterclockwise' ? 'ccw' : 'cw', ...more }] }, alt);
    return {
      idea: 'From rest, an object keeps spinning faster as long as its angular acceleration points the same way.',
      simple: 'You push a swing again and again in the same direction, but each push is a bit weaker. The swing still gets faster with every push. It is fastest right when your pushes stop.',
      concepts: ['m-alpha', 'm-omega', 'm-integral'],
      figure: pa({}, `A straight line of angular acceleration against time. It starts ${sign} and crosses zero at the marked time.`),
      stem: `A motor turns a ${it}. At $t = 0$ it is at rest. After that, its angular acceleration follows $\\alpha(t) = ${s > 0 ? 'P - Qt' : 'Qt - P'}$, where $P$ and $Q$ are positive constants, as graphed. A positive sign means ${pos}. The line crosses zero at the time $t_1$. What can you say about the ${word} at that instant?`,
      hint: `Look only at the part of the graph before $t_1$. What sign does $\\alpha$ have there the whole time?`,
      choices: [
        C(`It turns ${D}, faster than at any moment before.`, 'peak', null, 'All of the angular acceleration so far pointed this way, so the spin kept growing.', `Right. From $0$ to $t_1$, $\\alpha$ is ${sign}, which is ${D}. The ${word} starts at rest, so it spins up ${D} the whole time.`, `Right after $t_1$, $\\alpha$ changes its sign and the spin starts to get slower. So $t_1$ is the moment of the fastest spin.`),
        C('It is at rest, because its angular acceleration is zero.', 'stop', 'm-rot-alpha-stop', 'Zero angular acceleration means a steady spin, not no spin.', `$\\alpha = 0$ only says that the spin does not change at that instant. The ${word} has been speeding up since $t = 0$, so by now it spins fast.`, 'Compare it with a car. When you take your foot off the gas, the acceleration drops to zero. The car is still moving.'),
        C(`It turns ${O}, faster than at any moment before.`, 'other', 'm-rot-direction', 'This uses the sign that comes later, not the one so far.', `The angular acceleration becomes ${s > 0 ? 'negative' : 'positive'} only after $t_1$. Up to $t_1$ it was ${sign} all the time, and that set the direction of the spin.`, `The spin is the sum of everything that has happened so far. What the graph does afterward cannot change that yet.`),
        C(`It turns ${D}, and it has been slowing down until now.`, 'slow', s > 0 ? 'm-rot-falling-alpha' : 'm-rot-negative-slow', s > 0 ? 'The angular acceleration drops, but it still adds spin.' : 'A minus sign gives the direction. It does not mean slower.', s > 0 ? `The line for $\\alpha$ goes down, so the spin grows more and more slowly. But as long as $\\alpha$ is positive, it still grows.` : `The ${word} started at rest, and $\\alpha$ was negative. So $\\omega$ became negative too. Both have the same sign, and then the spin gets faster.`, 'Slowing down needs opposite signs for $\\omega$ and $\\alpha$. Before $t_1$, both signs are the same.'),
      ],
      answer: 0,
      steps: [
        W('Read the sign before the crossing.', `From $t = 0$ to $t_1$, the line is ${s > 0 ? 'above' : 'below'} the axis. So $\\alpha$ is ${sign}, which means ${D}.`, 'The spin at one moment depends on everything that happened before it. So look at that whole part of the graph.', pa({ shade: [curve(al, 0, 2)] }, `The area between the line and the axis before t1 is shaded. It is ${sign}.`)),
        W('Add it up.', `$\\omega(t_1) = 0 + \\int_0^{t_1}\\alpha\\,dt$. Every bit of this area is ${sign}, so $\\omega$ is ${sign} too.`, 'Angular acceleration is the rate of change of the spin. So the area under its graph is the change of the spin.', pw({}, `The graph of omega starts at zero and gets more and more ${sign} until t1.`)),
        W('See what changes at the crossing.', `Before $t_1$ the spin grows. After $t_1$ it shrinks. So the spin is greatest exactly at $t_1$.`, `At $t_1$ the slope of the $\\omega$ graph is zero. A curve is flat at its highest or lowest point.`, pw({ dots: [[2, s * 4]] }, 'The graph of omega has its turning point at t1.')),
        W('Turn the sign into a direction.', `${s > 0 ? 'Positive' : 'Negative'} means ${D}. So it turns ${D}, at its greatest speed so far.`, `The question says that positive is ${pos}. Always check this last, because it differs from problem to problem.`, face({}, `Seen from above, the ${word} turns ${D}.`)),
      ],
      check: `Put in numbers: $P = 4$ and $Q = 2$. Then $t_1 = 2$ s, and $\\omega = ${s > 0 ? '4t - t^2' : 't^2 - 4t'}$ gives $${s * 4}$ rad/s there. At $t = 1$ s it was only $${s * 3}$ rad/s.`,
      see: { kind: 'spin-graphs', params: { w0: 0, al: s * 2, t: 2 }, say: 'Start from rest and drag the time. The sign of α decides which way the wheel spins up.' },
      mistakes: [{ id: 'm-rot-alpha-stop', text: '**Zero α is not zero ω.** It only means that the spin does not change right now.' }, { id: 'm-rot-direction', text: '**The past sets the spin.** Add up α from the start.' }],
      more: `The ${word} stops for a moment at $2t_1$. By then, the area after $t_1$ has canceled the area before it.`,
    };
  },
};

const SPINNERS = ['The blade of a wind turbine spins up in a rising wind', 'A sprinkler on a lawn spins up as the water is turned on', 'The radar dish on a ship spins up after it is switched on'];
const average = {
  id: 'mech-l13-average', ref: 'm66', lesson: 13, unit: 5, topic: '5.1', concept: 'Average angular velocity', difficulty: 2, format: 'expression',
  gold: { a: 3, b: 2, t1: 2, t2: 6, o: 0 },
  params: (r) => ({ a: pick(r, [2, 3, 5, 6]), b: pick(r, [1, 2, 3, 4]), t1: pick(r, [0, 1, 2]), t2: pick(r, [4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([average.solve(p), ...Object.values(average.traps(p)).flat()]),
  solve: (p) => average.sum(p) / (p.t2 - p.t1),
  sum: ({ a, b, t1, t2 }) => (a * (t2 ** 3 - t1 ** 3)) / 3 + (b * (t2 ** 2 - t1 ** 2)) / 2,
  traps: (p) => { const w = (t) => p.a * t * t + p.b * t; return { 'm-avg-ends': [(w(p.t1) + w(p.t2)) / 2], 'm-avg-no-divide': [average.sum(p)], 'm-avg-middle': [w((p.t1 + p.t2) / 2)] }; },
  make(p) {
    const { a, b, t1, t2 } = p, it = SPINNERS[p.o], T = t2 - t1, w = (t) => a * t * t + b * t, fn = `${a}t^2 + ${b === 1 ? '' : b}t`, tr = average.traps(p), v = average.solve(p), end = w(t2), Y = axisTo(end);
    const g = (more, alt) => F('plot', { x: [0, t2, 1], y: Y, xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts: curve(w, 0, t2, 24), cls: 'qf-net' }], ...more }, alt), all = curve(w, t1, t2, 20);
    return {
      idea: 'An average over time is the whole angle turned, divided by the time it took.',
      simple: 'You walk slowly at first and then you run. Your average speed is the whole distance divided by the whole time. The middle between your slowest and your fastest speed is usually wrong.',
      concepts: ['m-omega', 'm-integral'],
      figure: g({ dots: [[t1, w(t1)], [t2, end]] }, 'A curve of angular velocity against time that gets steeper. Two points are marked.'),
      stem: `${it}. Its angular velocity grows as $\\omega(t) = ${fn}$, in rad/s, with $t$ in seconds. You want its average angular velocity between $t = ${t1}$ s and $t = ${t2}$ s, the two dots on the graph. Which calculation gives it?`,
      hint: 'What is the area under this graph? What do you have to do with it to get an average?',
      ...mixed([
        C(`$\\frac{1}{${T}}\\int_{${t1}}^{${t2}}\\left(${fn}\\right)dt$`, v, null, 'The whole angle, divided by the time.', `Right. The integral is the angle turned, $${f3(tr['m-avg-no-divide'][0])}$ rad. Divide by $${T}$ s to get $${f3(v)}$ rad/s.`, 'This works for any curve. The average height of a graph is always its area divided by its width.'),
        C(`$\\frac{1}{2}\\left[\\omega(${t1}) + \\omega(${t2})\\right]$`, tr['m-avg-ends'][0], 'm-avg-ends', 'Halfway between the two ends works only for a straight line.', `This gives $${f3(tr['m-avg-ends'][0])}$ rad/s. That would be right if $\\omega$ grew at a steady rate. This curve sags below the straight line between the two dots, so the true average is lower.`, 'The shortcut comes from constant angular acceleration. Check the formula first: here $\\omega$ has a $t^2$ in it, so $\\alpha$ is not constant.'),
        C(`$\\int_{${t1}}^{${t2}}\\left(${fn}\\right)dt$`, tr['m-avg-no-divide'][0], 'm-avg-no-divide', 'This is the angle, not the average.', `This gives $${f3(tr['m-avg-no-divide'][0])}$, and its unit is rad, not rad/s. You still have to divide by the $${T}$ s that it took.`, 'Units catch this one. Adding up rad/s over seconds gives radians, which is an angle.'),
        C(`$\\omega\\left(${f3((t1 + t2) / 2)}\\right)$`, tr['m-avg-middle'][0], 'm-avg-middle', 'This is the value at the middle time, not the average value.', `This gives $${f3(tr['m-avg-middle'][0])}$ rad/s. On a curve that bends up, the late part counts for more than the middle. So the true average is higher.`, 'For a straight line, the middle time does give the average. A bent line breaks that rule too.'),
      ]),
      steps: [
        W('Say what an average means.', `$\\omega_{avg} = \\frac{\\Delta\\theta}{\\Delta t}$. So we need the angle turned and the time.`, 'This is the definition, the same as for velocity: the change in position divided by the time.', g({ dots: [[t1, w(t1)], [t2, end]] }, 'The curve with both ends of the time stretch marked.')),
        W('Get the angle from the area.', `$\\Delta\\theta = \\int_{${t1}}^{${t2}}\\omega\\,dt$`, 'In each tiny bit of time, it turns by omega times that bit. Add up all of these and you have the area under the curve.', g({ shade: [all] }, `The area under the curve from ${t1} to ${t2} seconds is shaded.`)),
        W('Divide by the time.', `$\\omega_{avg} = \\frac{1}{${t2} - ${t1}}\\int_{${t1}}^{${t2}}\\omega\\,dt$, and $${t2} - ${t1} = ${T}$ s.`, 'The area is the whole angle. Spread it evenly over the time, and you get one steady value.', g({ shade: [[[t1, v], [t2, v]]], curves: [{ pts: curve(w, 0, t2, 24), cls: 'qf-net' }, { pts: [[t1, v], [t2, v]], dash: true }] }, 'A rectangle with the same width and the same area as the region under the curve.')),
        W('Work it out to be sure.', `$\\frac{1}{${T}}\\left[${a === 3 ? '' : a === 6 ? '2' : `\\frac{${a}}{3}`}t^3 + ${b === 2 ? '' : b === 4 ? '2' : `\\frac{${b}}{2}`}t^2\\right]_{${t1}}^{${t2}} = \\frac{${f3(tr['m-avg-no-divide'][0])}}{${T}} = ${f3(v)}$ rad/s`, 'The question asks only for the method. A quick number shows that it lands between the smallest and the biggest value, as it should.', g({ guides: [], dots: [[t1, w(t1)], [t2, end]], curves: [{ pts: curve(w, 0, t2, 24), cls: 'qf-net' }, { pts: [[0, v], [t2, v]], dash: true }] }, 'A dashed level line at the average, between the lowest and the highest value.')),
      ],
      check: `The average has to lie between $\\omega(${t1}) = ${w(t1)}$ and $\\omega(${t2}) = ${end}$ rad/s. The value $${f3(v)}$ does.`,
      mistakes: [{ id: 'm-avg-ends', text: '**Halfway between the ends is only for straight lines.**' }, { id: 'm-avg-no-divide', text: '**An integral of ω is an angle.** Divide by the time to get an average.' }],
      more: 'The same idea gives the average force from an impulse: the area under the graph, divided by the time.',
    };
  },
};

const STILL = [['A hamster jumps into its wheel. The wheel was at rest, and now it', 'the wheel'], ['Someone starts to turn the handle of a salad spinner. The basket was at rest, and now it', 'the basket'], ['The blade of a food mixer is switched on. It was at rest, and now it', 'the blade']];
const rest = {
  id: 'mech-l13-rest', ref: 'm67', lesson: 13, unit: 5, topic: '5.1', concept: 'Angle turned from rest', difficulty: 1, format: 'number with units',
  gold: { a: 2.5, t: 6, o: 0 },
  params: (r) => ({ a: pick(r, [1.5, 2, 2.5, 4, 5, 6, 8]), t: pick(r, [3, 4, 5, 6, 8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([rest.solve(p), ...Object.values(rest.traps(p)).flat()]),
  solve: (p) => 0.5 * p.a * p.t ** 2,
  traps: (p) => ({ 'm-rot-omega-for-theta': [p.a * p.t], 'm-rot-no-half': [p.a * p.t ** 2], 'm-rot-t-square': [0.5 * p.a * p.t] }),
  make(p) {
    const { a, t } = p, [story, it] = STILL[p.o], th = rest.solve(p), end = a * t, Y = axisTo(end);
    const g = (more, alt) => F('plot', { x: [0, t, 1], y: Y, xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts: [[0, 0], [t, end]], cls: 'qf-net' }], ...more }, alt);
    return {
      idea: 'Spinning follows the same rules as moving in a line. Only the letters change.',
      simple: 'A car that starts from a stop goes a little way in the first second, and more in every second after that. A wheel that starts from a stop does the same. It turns a little at first, and then more and more.',
      concepts: ['m-alpha', 'm-omega', 'm-radian'],
      figure: F('wheels', { disks: [{ cx: 160, R: 66, turn: 'ccw' }], spokes: true }, 'A wheel with an arrow that shows which way it starts to turn.'),
      stem: `${story} spins up with a steady angular acceleration of $${f3(a)}\\ \\text{rad/s}^2$, as shown by the arrow. Through what angle does ${it} turn in the first $${one(t)}$ s?`,
      hint: `If a car had this acceleration and started from rest, how would you find the distance?`,
      ...ordered([
        C(RAD(th), th, null, 'One half times the angular acceleration times the time squared.', `Right. $\\theta = \\frac{1}{2}\\alpha t^2 = \\frac{1}{2}(${f3(a)})(${t})^2 = ${f3(th)}$ rad.`, `One full turn is $2\\pi \\approx 6.28$ rad. So this is about $${f3(th / (2 * Math.PI))}$ turns.`),
        C(RAD(end), end, 'm-rot-omega-for-theta', 'This is how fast it spins at the end, in rad/s.', `$\\alpha t = (${f3(a)})(${t}) = ${f3(end)}$ is the angular velocity at the end. It is not an angle.`, 'Check the units. Multiply rad/s² by seconds once, and you get rad/s. You need the seconds twice to get radians.'),
        C(RAD(a * t * t), a * t * t, 'm-rot-no-half', 'The one half is missing.', `This is $\\alpha t^2$. It would be the angle if ${it} had its final speed the whole time. But it started from rest, so it turned only half as far.`, 'On the graph, this is the area of the whole rectangle. The area under the line is only half of it.'),
        C(RAD(0.5 * a * t), 0.5 * a * t, 'm-rot-t-square', 'The time has to be squared.', `This is $\\frac{1}{2}\\alpha t$, which is the average angular velocity. Multiply it by the time once more to get the angle.`, 'Twice the time gives four times the angle. It spins for twice as long, and on average it is twice as fast.'),
      ]),
      steps: [
        W('Swap the letters.', '$x$ becomes $\\theta$, $v$ becomes $\\omega$, and $a$ becomes $\\alpha$. All the rules for steady acceleration still hold.', 'The math of "how fast does it change" does not care what is changing. It can be a place or an angle.', g({}, 'A straight line of angular velocity against time that starts at zero.')),
        W('Write down what you know.', `$\\omega_0 = 0$, $\\alpha = ${f3(a)}\\ \\text{rad/s}^2$, $t = ${t}$ s. We want $\\theta$.`, 'The words "at rest" hide a number: the starting angular velocity is zero. Listing everything shows which rule fits.', g({ dots: [[0, 0], [t, end]] }, `The line from zero up to ${f3(end)} rad/s.`)),
        W('Pick the rule without the final speed.', '$\\theta = \\omega_0t + \\frac{1}{2}\\alpha t^2$', 'This rule links the angle, the time and the angular acceleration. We do not know the final speed, and we do not need it.', g({ shade: [[[0, 0], [t, end]]] }, 'The triangle under the line is shaded. Its area is the angle.')),
        W('Put in the numbers.', `$\\theta = 0 + \\frac{1}{2}(${f3(a)})(${t})^2 = ${f3(th)}$ rad`, 'Square the time first. Then multiply by the angular acceleration and by one half.', F('wheels', { disks: [{ cx: 160, R: 62, turn: 'ccw', tr: [35, 325] }] }, 'A wheel with a long curved arrow that shows how far it has turned.')),
      ],
      check: `Use the average. It goes from $0$ to $${f3(end)}$ rad/s, so on average $${f3(end / 2)}$ rad/s. Times $${t}$ s gives $${f3(th)}$ rad. It matches.`,
      see: { kind: 'spin-graphs', params: { w0: 0, al: 2, t: 3 }, say: 'Set the starting spin to 0. Then drag the time and watch the angle curve get steeper.' },
      mistakes: [{ id: 'm-rot-omega-for-theta', text: '**αt is a speed, not an angle.**' }, { id: 'm-rot-no-half', text: '**Do not lose the one half.** It started from rest.' }],
      more: 'Every rule you know from Unit 1 has a twin for spinning. If you know one set, you know both.',
    };
  },
};

const BELTS = [['a sewing machine, a big foot wheel and a small wheel', 'belt'], ['a workshop, a motor wheel and the wheel of a saw', 'belt'], ['an exercise bike, the pedal wheel and the flywheel', 'belt']];
const belt = {
  id: 'mech-l13-belt', ref: 'm64', lesson: 13, unit: 5, topic: '5.2', concept: 'Two wheels joined by a belt', difficulty: 2, format: 'table',
  gold: { big: 'left', o: 0, at: 0 },
  params: (r) => ({ big: pick(r, ['left', 'right']), o: pick(r, [0, 1, 2]), at: pick(r, [0, 1, 2]) }),
  solve: () => 'diff-same',
  traps: () => ({ 'm-belt-omega-same': ['same-same'], 'm-belt-swap': ['same-diff'], 'm-belt-none': ['diff-diff'] }),
  make(p) {
    const left = p.big === 'left', [where] = BELTS[p.o], aP = [140, 110, 160][p.at], aQ = [50, 70, 30][p.at];
    const ds = (more = [{}, {}]) => [{ cx: left ? 104 : 72, R: left ? 56 : 26, ...more[0] }, { cx: left ? 240 : 208, R: left ? 26 : 56, ...more[1] }];
    const pt = (at, label, arrows = []) => ({ pts: [{ at, label, arrows }] });
    const v = (len, label = 'v') => [{ deg: 'tan', len, label, cls: 'qf-acc' }];
    const g = (a, b, alt) => F('wheels', { belt: true, disks: ds([a, b]) }, alt);
    const row = (x, y) => ({ cells: [x, y] }), T = (x, y) => `Angular speeds: ${x.toLowerCase()}. Linear speeds: ${y.toLowerCase()}.`;
    const small = left ? 'Q' : 'P', bigP = left ? 'P' : 'Q';
    return {
      idea: 'A belt gives both edges the same speed. The smaller wheel then has to turn more often.',
      simple: 'Walk next to a small child and hold hands. You both move equally fast. But the child has short legs and has to take more steps. The small wheel is the child.',
      concepts: ['m-link', 'm-omega'],
      figure: g(pt(aP, 'P'), pt(aQ, 'Q'), `Two wheels of different sizes joined by a belt, with point P on the ${left ? 'big' : 'small'} one and point Q on the ${left ? 'small' : 'big'} one.`),
      stem: `In ${where} are joined by a tight belt that never slips. The wheels have different sizes, as shown. Point $P$ sits on the edge of one wheel, and point $Q$ sits on the edge of the other. While the machine runs, compare how fast the two points go around, and how fast they move along. Which row of the table is right?`,
      hint: 'Follow one spot on the belt. How fast does it move when it touches each wheel?',
      heads: ['Angular speeds', 'Linear speeds'],
      choices: [
        C(T('Different', 'Same'), 'diff-same', null, 'One belt, one speed. But the small wheel needs more turns.', `Right. The belt moves at one speed, and both edges move with it. Since $v = r\\omega$, the wheel with the smaller $r$ needs the bigger $\\omega$.`, `Point $${small}$ goes around more often than point $${bigP}$. But each trip is shorter, so both cover the same distance each second.`, row('Different', 'Same')),
        C(T('Same', 'Same'), 'same-same', 'm-belt-omega-same', 'Both can be the same only if the wheels have the same size.', `The speeds are the same, that part is right. But $\\omega = \\frac{v}{r}$, and the two radii are different. So the angular speeds cannot be equal.`, 'Picture a huge wheel and a tiny one. While the huge one turns once, a lot of belt goes by. The tiny one has to spin many times to keep up.', row('Same', 'Same')),
        C(T('Same', 'Different'), 'same-diff', 'm-belt-swap', 'That is the rule for two points on one wheel.', `Two points on <b>one</b> solid wheel share the same $\\omega$. These points are on two different wheels. The belt links their edges, so they share the same speed.`, 'Ask what holds the two together. A solid wheel keeps the angle the same. A belt keeps the edge speed the same.', row('Same', 'Different')),
        C(T('Different', 'Different'), 'diff-diff', 'm-belt-none', 'The belt does link the two, so something has to match.', `The belt does not slip and does not stretch. So every spot on it moves equally fast, and each edge moves exactly with the belt.`, 'If the edges had different speeds, the belt would pile up on one side or tear on the other.', row('Different', 'Different')),
      ],
      answer: 0,
      steps: [
        W('Follow the belt.', 'The belt is one loop that does not stretch. So every part of it moves at the same speed $v$.', 'If one part were faster, the belt would bunch up somewhere. A tight belt cannot do that.', g({}, {}, 'The two wheels with the belt around them.')),
        W('Link the belt to the edges.', 'The belt does not slip. So $P$ and $Q$ both move at the speed of the belt: $v_P = v_Q$.', 'No slipping means that the edge and the belt move together where they touch. All points on one edge are equally fast.', g(pt(aP, 'P', v(44)), pt(aQ, 'Q', v(44)), 'Equally long speed arrows at P and at Q.')),
        W('Use the link between speed and spin.', `$v = r\\omega$, so $\\omega = \\frac{v}{r}$. The same $v$ with a smaller $r$ gives a bigger $\\omega$.`, 'A point on the edge travels one circumference in each turn. A small wheel has a short one, so it needs more turns.', F('bars', { panels: [{ title: 'speed', bars: [[bigP, 0.6, 'qf-acc'], [small, 0.6, 'qf-acc']] }, { title: 'angular speed', bars: [[bigP, 0.35, 'qf-net'], [small, 0.75, 'qf-net']] }] }, `Equal bars for the speeds of P and Q, but a taller angular speed bar for ${small}.`)),
        W('Answer both questions.', `The speeds are the same. The angular speeds are different, and $${small}$ has the bigger one.`, 'The question asks for two things. Answer each one by itself, so that they do not get mixed up.', g({ ...pt(aP, 'P'), turn: 'ccw', tr: left ? [175, 215] : [175, 260] }, { ...pt(aQ, 'Q'), turn: 'ccw', tr: left ? [-75, 10] : [-35, 5] }, `The curved arrow at the small wheel is longer, because it turns faster.`)),
      ],
      check: `Try radii of $20$ cm and $10$ cm with a belt at $2$ m/s. Then $\\omega = \\frac{2}{0.2} = 10$ rad/s for the big one and $\\frac{2}{0.1} = 20$ rad/s for the small one.`,
      see: { kind: 'belt-wheels', params: {}, say: 'Change one radius. The green arrows stay equally long, but the number of turns changes.' },
      mistakes: [{ id: 'm-belt-omega-same', text: '**A belt shares the speed, not the spin.**' }, { id: 'm-belt-swap', text: '**One wheel shares ω. One belt shares v.**' }],
      more: 'Gears and bicycle chains work the same way. That is why a small gear at the back wheel makes the bike fast.',
    };
  },
};

const RIDES = [['An old-time bicycle has a huge front wheel and a tiny back wheel', 'bicycle', 'front'], ['A farm tractor has big back wheels and small front wheels', 'tractor', 'back'], ['A wheelchair has big back wheels and small front wheels', 'wheelchair', 'back']];
const wheels = {
  id: 'mech-l13-wheels', ref: 'm65', lesson: 13, unit: 5, topic: '5.2', concept: 'Big and small wheels on one vehicle', difficulty: 2, format: 'statement',
  gold: { o: 0, dir: 1 },
  params: (r) => ({ o: pick(r, [0, 1, 2]), dir: pick(r, [1, -1]) }),
  solve: () => 'small',
  traps: () => ({ 'm-wheel-same-spin': ['same'], 'm-wheel-big-faster': ['big'], 'm-wheel-way': ['way'] }),
  make(p) {
    const [story, it, bigAt] = RIDES[p.o], k = p.dir, way = k > 0 ? 'right' : 'left', cw = k > 0 ? 'clockwise' : 'counterclockwise', ccw = k > 0 ? 'counterclockwise' : 'clockwise', bike = p.o === 0;
    const bx = (bigAt === 'front' ? k > 0 : k < 0) ? 200 : 100, sx = bx === 200 ? 76 : 244;
    const g = (b, s, alt, more = {}) => F('wheels', { ground: 172, spokes: true, frame: bike, go: way, gx: bike ? (bx === 200 ? 280 : 40) : 160, gy: 24, disks: [{ cx: bx, cy: 114, R: 58, name: bigAt === 'front' ? 'front' : 'back', ...b }, { cx: sx, cy: 148, R: 24, name: bigAt === 'front' ? 'back' : 'front', ...s }], ...more }, alt);
    const spins = (bl, sl) => [k > 0 ? { turn: 'cw', tr: [90 + bl / 2, 90 - bl / 2] } : { turn: 'ccw', tr: [90 - bl / 2, 90 + bl / 2] }, k > 0 ? { turn: 'cw', tr: [90 + sl / 2, 90 - sl / 2] } : { turn: 'ccw', tr: [90 - sl / 2, 90 + sl / 2] }];
    return {
      idea: 'Both wheels cover the same road. The small one needs more turns for it.',
      simple: 'You and your little brother walk the same road side by side. He has shorter legs, so he takes many more steps. A small wheel is like short legs.',
      concepts: ['m-omega', 'm-link', 'm-rolling'],
      figure: g({}, {}, `A ${it} with a big ${bigAt} wheel and a small one. An arrow shows that it moves to the ${way}.`),
      stem: `${story}, as shown. It rolls to the ${way} at a steady speed along a straight, level road. None of its wheels slip. How do the front wheel and the back wheel turn, as you see them in the figure?`,
      hint: 'How far does each wheel get in one full turn? How far do both have to get in one second?',
      choices: [
        C(`Both turn ${cw}, and the small one has the greater angular speed.`, 'small', null, 'They share the speed along the road, and the small one needs more turns for it.', `Right. Both axles move at the same $v$. With $\\omega = \\frac{v}{R}$, the smaller $R$ gives the greater $\\omega$. The top of each wheel moves to the ${way}, so both turn ${cw}.`, `In one turn a wheel covers $2\\pi R$ of road. If $R$ is three times smaller, it needs three times as many turns.`),
        C(`Both turn ${cw}, with the same angular speed.`, 'same', 'm-wheel-same-spin', 'They move along equally fast, but they do not spin equally fast.', `The speed along the road is the same for both. The angular speed is not: $\\omega = \\frac{v}{R}$, and the two radii are different.`, 'Equal angular speeds would mean equal numbers of turns. Then the big wheel would roll much farther and leave the small one behind.'),
        C(`Both turn ${cw}, and the big one has the greater angular speed.`, 'big', 'm-wheel-big-faster', 'This is the wrong way around.', 'A big wheel covers a lot of road in one turn. So it can turn slowly and still keep up with the small one.', `Look at the formula $\\omega = \\frac{v}{R}$. The radius is on the bottom, so a bigger $R$ makes $\\omega$ smaller.`),
        C(`Both turn ${ccw}, and the small one has the greater angular speed.`, 'way', 'm-wheel-way', 'The sizes are right, but the wheels would roll the other way.', `A wheel that turns ${ccw} here would roll to the ${k > 0 ? 'left' : 'right'}. Look at the top of a wheel: it has to move the way the ${it} goes.`, `Roll a coin on the table to the ${way} and watch its top. You can see which way it turns.`),
      ],
      answer: 0,
      steps: [
        W('Find what both wheels share.', `They are parts of one ${it}. So both axles move to the ${way} at the same speed $v$.`, 'If one axle were faster, the vehicle would be torn apart or pushed together.', g({ pts: [{ at: 0, q: 0, arrows: [{ deg: k > 0 ? 0 : 180, len: 40, label: 'v', cls: 'qf-acc' }] }] }, { pts: [{ at: 0, q: 0, arrows: [{ deg: k > 0 ? 0 : 180, len: 40, label: 'v', cls: 'qf-acc' }] }] }, 'Both axles have an equally long speed arrow.', { frame: false })),
        W('Link the speed to the spin.', 'The wheels do not slip, so $v = R\\omega$. That means $\\omega = \\frac{v}{R}$.', 'Rolling without slipping means: for each bit of road, the same length of the rim goes by.', F('bars', { panels: [{ title: 'road in one turn', bars: [['big', 0.85, 'qf-acc'], ['small', 0.35, 'qf-acc']] }] }, 'In one turn, the big wheel covers much more road than the small one.')),
        W('Compare the two sizes.', `The same $v$ with a smaller $R$ gives a greater $\\omega$. So the small ${bigAt === 'front' ? 'back' : 'front'} wheel spins faster.`, 'A fraction with the same top gets bigger when its bottom gets smaller.', F('bars', { panels: [{ title: 'speed v', bars: [['big', 0.6, 'qf-acc'], ['small', 0.6, 'qf-acc']] }, { title: 'angular speed', bars: [['big', 0.32, 'qf-net'], ['small', 0.8, 'qf-net']] }] }, 'Equal speeds, but the small wheel has a taller angular speed bar.')),
        W('Find the way they turn.', `The ${it} goes to the ${way}, so the top of each wheel moves to the ${way}. That is ${cw}.`, `The bottom of a rolling wheel grips the road and stands still for a moment. The top swings over it, the way the ${it} goes.`, g(...spins(46, 110), `Both wheels turn ${cw}. The arrow at the small wheel is longer.`, { frame: false })),
      ],
      check: 'Try radii of $0.60$ m and $0.20$ m at $v = 3$ m/s. The big wheel has $\\omega = 5$ rad/s, and the small one has $15$ rad/s. Three times smaller, three times faster.',
      see: { kind: 'belt-wheels', params: { a: 24, b: 8 }, say: 'A road links two wheels just like a belt does. Make one wheel small and count its turns.' },
      mistakes: [{ id: 'm-wheel-same-spin', text: '**Same speed on the road is not same spin.**' }, { id: 'm-wheel-way', text: '**Look at the top of the wheel.** It moves the way the vehicle goes.' }],
      more: 'This is why small wheels wear out their bearings faster. On the same trip, they turn many more times.',
    };
  },
};

const DISKS = [['two fans', 'fan'], ['two record players', 'record player'], ['two grinding wheels', 'wheel']];
const graphs = {
  id: 'mech-l13-graphs', ref: null, lesson: 13, unit: 5, topic: '5.1', concept: 'Angle from two graphs of ω', difficulty: 2, format: 'statement',
  gold: { h: 12, c: 8, T: 5, o: 0 },
  params: (r) => ({ h: pick(r, [8, 10, 12, 14, 16]), c: pick(r, [4, 5, 6, 7, 8, 9, 10]), T: pick(r, [4, 5, 6]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.c < p.h - 1 && (p.c * 2 === p.h || p.c * 2 > p.h + 2),
  solve: (p) => (p.c * 2 === p.h ? 'equal' : 'B'),
  traps: (p) => ({ 'm-omega-end': ['end'], 'm-omega-slope': ['slope'], ...(p.c * 2 === p.h ? { 'm-omega-start': ['start'] } : { 'm-omega-cross': ['cross'] }) }),
  make(p) {
    const { h, c, T } = p, [them, it] = DISKS[p.o], A = (h * T) / 2, B = c * T, eq = A === B, X = (c * T) / h;
    const g = (more, alt) => F('plot', { x: [0, T, 1], y: [0, h + 2, 2], xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts: [[0, 0], [T, h]] }, { pts: [[0, c], [T, c]], cls: 'qf-net' }], marks: [[T, h, 'A', 'end'], [0, c, 'B', 'start']], ...more }, alt);
    return {
      idea: 'The angle that something turns is the area under its graph of angular velocity.',
      simple: 'Two friends walk for five minutes. One starts slowly and gets faster. The other keeps a brisk pace from the start. Who got farther? You have to look at the whole walk, not only at the finish.',
      concepts: ['m-omega', 'm-integral', 'm-slope'],
      figure: g({}, 'Two lines of angular velocity against time. Line A rises from zero, and line B is level. They cross.'),
      stem: `A test bench compares ${them}, $A$ and $B$, for $${T}$ s. The graph shows the angular velocity of each one. ${it === 'fan' ? 'Fan' : it === 'wheel' ? 'Wheel' : 'Player'} $A$ starts from rest, and $B$ already spins at a steady rate. Which of them turns through the larger angle during this time, and why?`,
      hint: 'What does the area between a line and the time axis stand for?',
      choices: [
        eq ? C('Neither. Both turn through the same angle, because the two areas are equal.', 'equal', null, 'The triangle and the rectangle have the same area.', `Right. The area for $A$ is a triangle: $\\frac{1}{2}(${T})(${h}) = ${f3(A)}$ rad. The area for $B$ is a rectangle: $(${T})(${c}) = ${f3(B)}$ rad.`, `The average of $A$ is half of $${h}$, which is $${c}$ rad/s. That is just the steady rate of $B$.`)
          : C('$B$, because the area under its line is larger.', 'B', null, 'The rectangle has more area than the triangle.', `Right. $B$ turns through $(${T})(${c}) = ${f3(B)}$ rad. $A$ turns through $\\frac{1}{2}(${T})(${h}) = ${f3(A)}$ rad.`, `The average of $A$ is only $${f3(h / 2)}$ rad/s, half of its final value. $B$ runs at $${c}$ rad/s the whole time.`),
        C('$A$, because it spins faster at the end.', 'end', 'm-omega-end', 'This looks only at the last moment.', `$A$ is faster after $${f3(X)}$ s. But for the first $${f3(X)}$ s it was slower, and $B$ got far ahead. $A$ cannot win in the time that is left.`, 'A fast finish does not make up for a slow start by itself. Compare the whole areas.'),
        C('$A$, because its line is steeper.', 'slope', 'm-omega-slope', 'The steepness is the angular acceleration, not the angle.', `The slope says how quickly the spin changes. $A$ has the greater angular acceleration. But the angle is the area, not the slope.`, 'On an $\\omega$ graph, the slope gives $\\alpha$ and the area gives $\\theta$. On a velocity graph it is the same with $a$ and $x$.'),
        eq ? C('$B$, because it spins faster at the start.', 'start', 'm-omega-start', 'This looks only at the beginning.', `$B$ is ahead for the first $${f3(X)}$ s. After that, $A$ is faster and catches up. At $${T}$ s the two areas are exactly equal.`, 'Cut the two areas apart at the crossing. The triangle that $B$ gains first is just as big as the one that $A$ gains later.')
          : C('Neither. Both turn through the same angle, because the lines cross.', 'cross', 'm-omega-cross', 'Where they cross, they spin equally fast. That says nothing about the angle.', `At $${f3(X)}$ s both spin at $${c}$ rad/s. By then, $A$ has turned through a small triangle, and $B$ through a rectangle twice as big.`, 'Crossing lines on an $\\omega$ graph mean equal spin. For equal angles you would need crossing lines on a $\\theta$ graph.'),
      ],
      answer: 0,
      steps: [
        W('Say what the area means.', '$\\Delta\\theta = \\int\\omega\\,dt$. So the angle is the area under the line.', 'Angular velocity is the angle per second. Times seconds gives the angle, and that is height times width on this graph.', g({}, 'The two lines on the graph.')),
        W('Find the area for the rising line.', `$\\theta_A = \\frac{1}{2}(${T}\\ \\text{s})(${h}\\ \\text{rad/s}) = ${f3(A)}$ rad`, 'The region under $A$ is a triangle. Its area is half of the base times the height.', g({ shade: [[[0, 0], [T, h]]] }, 'The triangle under line A is shaded.')),
        W('Find the area for the level line.', `$\\theta_B = (${T}\\ \\text{s})(${c}\\ \\text{rad/s}) = ${f3(B)}$ rad`, 'The region under $B$ is a rectangle. Its area is the base times the height.', g({ shade: [[[0, c], [T, c]]] }, 'The rectangle under line B is shaded.')),
        W('Compare the two.', eq ? `$${f3(A)} = ${f3(B)}$. Both turn through the same angle.` : `$${f3(B)} > ${f3(A)}$. So $B$ turns through the larger angle.`, 'Only now, with both areas, can you say who turned farther. The end points and the slopes do not decide it.', F('bars', { panels: [{ title: 'angle turned', bars: [['A', (0.85 * A) / Math.max(A, B), 'qf-acc'], ['B', (0.85 * B) / Math.max(A, B), 'qf-net']] }] }, eq ? 'Two bars of the same height.' : 'The bar for B is taller than the one for A.')),
      ],
      check: `Use averages. $A$ goes steadily from $0$ to $${h}$, so its average is $${f3(h / 2)}$ rad/s. $B$ has $${c}$ rad/s. Both run for the same time, so ${eq ? 'they tie' : 'the higher average wins'}.`,
      mistakes: [{ id: 'm-omega-end', text: '**The end is not the whole story.** Use the whole area.' }, { id: 'm-omega-slope', text: '**Slope gives α. Area gives θ.**' }],
      more: eq ? `If both kept going, $A$ would pull ahead after $${T}$ s.` : `If both kept going, $A$ would catch up later, at $${f3((2 * c * T) / h)}$ s. Then the two areas are equal.`,
    };
  },
};

const ARMS = [['arm of a factory robot', 'arm'], ['dish of a telescope', 'dish'], ['boom of a crane', 'boom']];
const theta = {
  id: 'mech-l13-theta', ref: null, lesson: 13, unit: 5, topic: '5.1', concept: 'Angular velocity from an angle function', difficulty: 2, format: 'number with units',
  gold: { a: 0.5, b: 1, c: 2, t: 4, o: 0 },
  params: (r) => ({ a: pick(r, [0.2, 0.5, 1]), b: pick(r, [0.5, 1, 1.5, 2]), c: pick(r, [1, 2, 3, 4]), t: pick(r, [2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const v = [theta.solve(p), ...Object.values(theta.traps(p)).flat()]; return v.every((x) => x > 0.2) && distinct(v) && theta.solve(p) > 1; },
  solve: (p) => 3 * p.a * p.t ** 2 - 2 * p.b * p.t,
  traps: (p) => ({ 'm-theta-over-t': [(p.a * p.t ** 3 - p.b * p.t ** 2 + p.c) / p.t], 'm-theta-second': [6 * p.a * p.t - 2 * p.b], 'm-theta-constant': [3 * p.a * p.t ** 2 - 2 * p.b * p.t + p.c] }),
  make(p) {
    const { a, b, c, t } = p, [it, word] = ARMS[p.o], k = (x, s) => `${x === 1 ? '' : f3(x)}${s}`, th = (x) => a * x ** 3 - b * x * x + c, om = (x) => 3 * a * x * x - 2 * b * x, w = om(t), T = theta.traps(p);
    const fn = `${k(a, 't^3')} - ${k(b, 't^2')} + ${c}`, d1 = `${k(3 * a, 't^2')} - ${k(2 * b, 't')}`, top = axisTo(Math.max(th(t + 1), 1)), low = Math.min(...curve(th, 0, t + 1, 30).map((q) => q[1]));
    const g = (more, alt) => F('plot', { x: [0, t + 1, 1], y: [low < 0 ? -top[2] : 0, top[1], top[2]], xl: 't (s)', yl: 'θ (rad)', curves: [{ pts: curve(th, 0, t + 1, 30) }], dots: [[t, th(t)]], ...more }, alt);
    const tl = [[t - 0.7, th(t) - 0.7 * w], [t + 0.7, th(t) + 0.7 * w]];
    return {
      idea: 'The angular velocity is how fast the angle changes: the slope of the angle graph.',
      simple: 'A clock hand that swings quickly changes its angle a lot in each second. A slow one changes it only a little. How fast it swings right now is like the number on a speedometer.',
      concepts: ['m-omega', 'm-derivative', 'm-radian'],
      figure: g({}, 'A graph of angle against time that curves upward, with one point marked.'),
      stem: `A computer steers the ${it}, which swings around its base. The curve shows the rule it follows, $\\theta(t) = ${fn}$ (radians and seconds). How fast is the ${word} turning at the dot, where $t = ${t}$ s?`,
      hint: 'How do you get a velocity from a position function? Do the same with the angle.',
      ...ordered([
        C(RADS(w), w, null, 'One derivative of the angle, at the right time.', `Right. $\\omega = \\frac{d\\theta}{dt} = ${d1}$. At $t = ${t}$ s this is $${f3(3 * a * t * t)} - ${f3(2 * b * t)} = ${f3(w)}$ rad/s.`, `On the graph, this is the slope of the curve at the dot. It is steeper than the line from the start to the dot.`),
        C(RADS(T['m-theta-over-t'][0]), T['m-theta-over-t'][0], 'm-theta-over-t', 'This divides the angle by the time.', `At $t = ${t}$ s the angle is $${f3(th(t))}$ rad, and $\\frac{${f3(th(t))}}{${t}} = ${f3(th(t) / t)}$. Dividing is right only for a steady spin that starts at angle zero.`, 'The question asks for one moment. For one moment, you need the slope right there, and that is a derivative.'),
        C(RADS(T['m-theta-second'][0]), T['m-theta-second'][0], 'm-theta-second', 'This takes two derivatives, which gives the angular acceleration.', `The second derivative is $${k(6 * a, 't')} - ${f3(2 * b)}$, and that is $\\alpha$. Its unit would be rad/s².`, 'From angle to angular velocity is one step. From there to angular acceleration is one more.'),
        C(RADS(T['m-theta-constant'][0]), T['m-theta-constant'][0], 'm-theta-constant', 'This keeps the plain number, which should disappear.', `The $${c}$ in the formula is only the angle at the start. It never changes, so its derivative is zero.`, `If the ${word} had started at a different angle, it would swing just as fast. So the starting angle cannot matter here.`),
      ]),
      steps: [
        W('Name the link.', '$\\omega = \\frac{d\\theta}{dt}$. On the graph, that is the slope.', 'Angular velocity is defined as how fast the angle changes. For one moment, "how fast it changes" is a derivative.', g({ curves: [{ pts: curve(th, 0, t + 1, 30) }, { pts: tl, cls: 'qf-net' }] }, 'The curve with a straight line that just touches it at the dot.')),
        W('Take the derivative, term by term.', `$\\omega(t) = ${d1}$`, `Bring the power down to the front and lower it by one. The plain number $${c}$ does not change with time, so it drops out.`, F('sketches', { panels: [{ y: 'θ', pts: curve(th, 0, t + 1, 20) }, { y: 'ω', pts: curve(om, 0, t + 1, 20) }] }, 'A small graph of the angle and next to it one of the angular velocity.')),
        W('Put in the time.', `$\\omega(${t}) = ${f3(3 * a)}(${t})^2 - ${f3(2 * b)}(${t}) = ${f3(3 * a * t * t)} - ${f3(2 * b * t)}$`, 'Take the derivative first and put in the number afterward. The other way around, you would differentiate a plain number and get zero.', g({ guides: [[t, th(t)]] }, 'Dashed lines from the dot to both axes.')),
        W('Finish with the unit.', `$\\omega = ${f3(w)}$ rad/s`, 'The angle is in rad and the time in s. A slope is one divided by the other, so the unit is rad/s.', F('wheels', { disks: [{ cx: 160, R: 62, turn: 'ccw', pts: [{ at: 0, label: '', line: true }] }] }, 'It turns counterclockwise, the positive way.')),
      ],
      check: `Check with two close points. $\\theta(${f3(t + 0.1)}) - \\theta(${t}) = ${f3(th(t + 0.1) - th(t))}$ rad in $0.1$ s. That is about $${f3((th(t + 0.1) - th(t)) * 10)}$ rad/s, close to $${f3(w)}$.`,
      mistakes: [{ id: 'm-theta-over-t', text: '**Dividing gives an average.** One moment needs a derivative.' }, { id: 'm-theta-constant', text: '**A plain number has no slope.** It drops out.' }],
      more: `It turns around when $\\omega = 0$. Here that happens at $t = \\frac{${f3(2 * b)}}{${f3(3 * a)}} = ${f3((2 * b) / (3 * a))}$ s.`,
    };
  },
};

const ROLLERS = [['A bicycle rides along a level path at a steady speed $v$', 'front wheel'], ['A bus drives along a straight road at a steady speed $v$', 'wheel'], ['A stroller is pushed along a level path at a steady speed $v$', 'back wheel']];
const PLACE = { top: ['at the very top of', 2], side: ['level with the center of', Math.SQRT2], bottom: ['where the road touches', 0] };
const roll = {
  id: 'mech-l13-roll', ref: null, lesson: 13, unit: 5, topic: '5.2', concept: 'Speed of a point on a rolling wheel', difficulty: 3, format: 'expression',
  gold: { at: 'top', o: 0, dir: 1 },
  params: (r) => ({ at: pick(r, ['top', 'side', 'bottom']), o: pick(r, [0, 1, 2]), dir: pick(r, [1, -1]) }),
  solve: (p) => PLACE[p.at][1],
  traps: (p) => ({ 'm-roll-center': [1], 'm-roll-place': [0, Math.SQRT2, 2].filter((x) => x !== PLACE[p.at][1]) }),
  make(p) {
    const [story, wh] = ROLLERS[p.o], k = p.dir, way = k > 0 ? 'right' : 'left', key = { top: 'top', side: 'front', bottom: 'bottom' }[p.at], ans = PLACE[p.at][1];
    const r = (more, alt) => F('roll', { dir: k, ...more }, alt), T = { 0: '$0$', 1: '$v$', [Math.SQRT2]: '$\\sqrt{2}\\,v$', 2: '$2v$' };
    const spot = { top: 'At the top', side: 'At the side', bottom: 'At the road' }[p.at], rule = { top: 'Both parts point the same way. They add to $2v$.', side: `One part points to the ${way} and the other one points straight down. They make a right angle, so the total is $\\sqrt{v^2 + v^2} = \\sqrt{2}\\,v$.`, bottom: 'The two parts point in opposite ways and are equally long. They cancel, and the point stands still for a moment.' }[p.at];
    const why = { 0: ['bottom', 'Only the point at the road stands still. There the two parts cancel.'], [Math.SQRT2]: ['side', 'That is the speed of a point at the side, where the two parts make a right angle.'], 2: ['top', 'That is the speed at the very top, where both parts point the same way.'] };
    const c = (val) => (val === ans
      ? C(T[val], val, null, { top: 'The forward part and the spin part add up there.', side: 'The two parts make a right angle there.', bottom: 'The forward part and the spin part cancel there.' }[p.at], `Right. Every point has two motions: forward with the center at $v$, and around the center at $R\\omega = v$. ${rule}`, { top: 'So the top of a wheel always moves twice as fast as the vehicle. Mud that flies off the top is really quick.', side: 'This holds for both sides. The front point moves forward and down, and the back point moves forward and up.', bottom: 'That is why a tire that rolls leaves no skid marks. It is also why the friction is static.' }[p.at])
      : val === 1 ? C(T[1], 1, 'm-roll-center', 'Only the center moves at exactly this speed.', `The center of the wheel moves at $v$. The point $P$ also goes around the center, so there is a second part to add. ${rule}`, 'A wheel that slides with locked brakes would have the same speed everywhere. A wheel that rolls does not.')
        : C(T[val], val, 'm-roll-place', `This fits another place on the wheel, not this one.`, `${why[val][1]} The point $P$ is ${{ top: 'at the top', side: 'at the side', bottom: 'at the road' }[p.at]}. ${rule}`, 'Draw the two arrows at the point itself: one forward, and one along the circle. Then add them like any two arrows.'));
    return {
      idea: 'Every point of a rolling wheel moves forward with the wheel and also around its center. Add the two.',
      simple: 'Walk forward on a moving walkway, and you are extra fast. Walk backward on it, and you stay in place. A point on a wheel does both, over and over.',
      concepts: ['m-rolling', 'm-link', 'm-vector'],
      figure: r({ marks: { [key]: 'P' }, go: 'v' }, `A wheel on a road. Point P is ${{ top: 'at the top', side: 'at the side, level with the center', bottom: 'at the road' }[p.at]}. An arrow shows that the wheel moves to the ${way}.`),
      stem: `${story}. Its ${wh} rolls without slipping to the ${way}, as shown. Look at the point $P$ ${PLACE[p.at][0]} the ${wh}${p.at === 'side' ? ', on its front edge' : ''}. How fast does $P$ move at that moment, as seen by someone who stands next to the road?`,
      hint: 'Split the motion in two: what if the wheel only slid forward? What if it only turned?',
      ...ordered([c(ans), ...[0, 1, Math.SQRT2, 2].filter((x) => x !== ans).map(c)]),
      steps: [
        W('First motion: the whole wheel moves forward.', `Imagine that the wheel does not turn. Then every point moves to the ${way} at $v$.`, 'A hard motion gets easy when you split it into two simple ones. This is the first one.', r({ layer: 'slide', names: { top: 'v', front: 'v', bottom: 'v' } }, 'Equal arrows at every point, all pointing the way the wheel goes.')),
        W('Second motion: the wheel turns.', 'Now imagine that the wheel only turns in place. Every point on its edge moves along the circle at $R\\omega$.', 'All points on the edge are equally far from the center. So they are equally fast, but each one points in its own direction.', r({ layer: 'spin', turn: true, names: { top: 'Rω', front: 'Rω', bottom: 'Rω' }, pts: ['top', 'front', 'bottom'] }, 'Arrows along the circle: forward at the top, down at the front, and backward at the road.')),
        W('Compare the two speeds.', 'Without slipping, $v = R\\omega$. So the two parts are <b>equally long</b> at every point on the edge.', 'For each bit of road, the same length of the edge rolls by. That is what "without slipping" means.', F('bars', { panels: [{ title: 'two parts', bars: [['forward', 0.6, 'qf-acc'], ['spin', 0.6, 'qf-pos']] }] }, 'Two equal bars, one for the forward part and one for the spin.')),
        W('Add the two arrows at the point.', `${spot}: ${rule[0].toLowerCase()}${rule.slice(1)}`, 'Velocities are arrows, so add them as arrows. The directions decide how big the total is.', r({ layer: 'sum', parts: true, pts: [key, 'center'], names: { [key]: { top: '2v', side: '√2 v', bottom: '0' }[p.at], center: 'v' } }, `The total velocity at point P, next to the velocity of the center.`)),
      ],
      check: 'Test all the places: $0$ at the road, $v$ at the center, $2v$ at the top. The speed grows evenly from the bottom to the top, as if the wheel swung around the point at the road.',
      see: { kind: 'rolling-points', params: { deg: { top: 0, side: 90, bottom: 180 }[p.at] }, say: 'Drag the point all the way around. Watch the green arrow grow and shrink.' },
      mistakes: [{ id: 'm-roll-center', text: '**Only the center moves at v.** Add the spin for every other point.' }, { id: 'm-roll-place', text: '**The place matters.** Zero at the road, 2v at the top.' }],
      more: 'A photo of a moving bike shows this. The spokes near the road look sharp, and the ones at the top are blurred.',
    };
  },
};

const RIDERS = [['A child sits near the edge of a merry-go-round', 'child', 'The ride'], ['A bug sits near the edge of a turntable', 'bug', 'The turntable'], ['A small magnet sticks near the edge of a spinning disk', 'magnet', 'The disk']];
const arrowQ = {
  id: 'mech-l13-arrow', ref: null, lesson: 13, unit: 5, topic: '5.2', concept: 'Acceleration of a point in a circle', difficulty: 3, format: 'diagram',
  gold: { d: 1, sg: 1, at: 330, o: 0 },
  params: (r) => ({ d: pick(r, [1, -1]), sg: pick(r, [1, -1]), at: pick(r, [0, 30, 90, 150, 180, 210, 270, 330]), o: pick(r, [0, 1, 2]) }),
  solve: () => 'both',
  traps: () => ({ 'm-arrow-only-in': ['in'], 'm-arrow-only-along': ['along'], 'm-arrow-out': ['out'] }),
  make(p) {
    const { d, sg, at } = p, [story, it, ride] = RIDERS[p.o], s = d * sg, up = sg > 0, f = up ? 'forward' : 'backward', way = d > 0 ? 'counterclockwise' : 'clockwise';
    const g = (arrows, alt, label = '') => F('wheels', { disks: [{ cx: 160, R: 60, turn: d > 0 ? 'ccw' : 'cw', tr: d > 0 ? [at + 150, at + 210] : [at + 210, at + 150], tc: 'qf-mut', pts: [{ at, label, arrows }] }] }, alt);
    const tan = at + 90 * s, inn = at + 180, both = at + 135 * s, out = at + 45 * s, big = (deg) => [{ deg, len: 52, cls: 'qf-acc' }];
    const t = { both: `An arrow that points inward and ${f}`, in: 'An arrow that points straight to the center', along: `An arrow that points straight ${f} along the path`, out: `An arrow that points outward and ${f}` };
    const c = (key, deg, ...rest) => C(t[key], key, ...rest, { figure: g(big(deg), t[key]) });
    return {
      idea: 'A point in a circle always accelerates inward. If its speed changes too, there is a second part along the path.',
      simple: 'Sit in a car that goes around a curve. You feel the turn. If the driver also steps on the gas, you feel that as well. Both happen at once, so the two pushes add up.',
      concepts: ['m-acceleration', 'm-centripetal', 'm-alpha', 'm-vector'],
      figure: g([], `Seen from above, a disk that turns ${way}, with a point P near its edge.`, 'P'),
      stem: `${story}, at point $P$ in the figure, which shows it from above. ${ride} turns ${way}, and it spins ${up ? 'faster and faster' : 'more and more slowly'}. Which arrow could show the acceleration of the ${it} at this moment?`,
      hint: 'There are two reasons for an acceleration here. Find the direction of each one.',
      choices: [
        c('both', both, null, `One part bends the path inward, and one part ${up ? 'speeds it up' : 'slows it down'}.`, `Right. The inward part is $\\frac{v^2}{r}$, because the path bends. The part along the path is $r\\alpha$, because the speed changes. It points ${f}, and the total lies between the two.`, 'The two parts make a right angle. So the size of the total is $\\sqrt{\\left(\\frac{v^2}{r}\\right)^2 + (r\\alpha)^2}$.'),
        c('in', inn, 'm-arrow-only-in', 'This is right only when the spin is steady.', `The inward part is there. But ${ride.toLowerCase()} spins ${up ? 'faster' : 'slower'} all the time, so the speed of the ${it} changes too. That needs a part that points ${f}.`, 'Remember the two jobs. The inward part changes only the direction. The part along the path changes only the speed.'),
        c('along', tan, 'm-arrow-only-along', 'This forgets that the path is a circle.', `This arrow would change the speed, but not the direction. Then the ${it} would fly off in a straight line. To stay on the circle, it needs an inward part as well.`, 'Only at the very first moment from rest does the arrow point straight along the path. Then the speed is zero, and so is the inward part.'),
        c('out', out, 'm-arrow-out', 'The inward part points the wrong way here.', `The velocity turns toward the inside of the circle. So the change of the velocity points inward, never outward.`, 'You feel pressed outward on a ride, but that is only your body trying to go straight. The seat pushes you inward.'),
      ],
      answer: 0,
      steps: [
        W('The path bends.', `The ${it} moves in a circle. So it has an acceleration straight to the center, $\\frac{v^2}{r}$.`, 'Velocity is an arrow. To turn the arrow, you need an acceleration toward the inside of the curve.', g([{ deg: inn, len: 40, label: '', cls: 'qf-pos' }], 'An arrow from the point straight to the center.')),
        W('The speed changes.', `It spins ${up ? 'faster' : 'slower'} and ${up ? 'faster' : 'slower'}. So there is also a part along the path, $r\\alpha$, and it points ${f}.`, up ? 'To get faster, you need an acceleration the way you move.' : 'To get slower, you need an acceleration against the way you move.', g([{ deg: tan, len: 40, label: '', cls: 'qf-net' }], `An arrow along the path that points ${f}.`)),
        W('Put both arrows at the point.', `One points inward, and one points ${f}. They make a right angle.`, 'A radius always meets the circle at a right angle. So the two parts never overlap.', g([{ deg: inn, len: 40, cls: 'qf-pos' }, { deg: tan, len: 40, cls: 'qf-net' }], 'Both arrows at the same point, at a right angle.')),
        W('Add them.', `The total points between the two: inward and ${f}.`, 'Add arrows tip to tail. The sum of one arrow inward and one along the path leans to both sides.', g([{ deg: inn, len: 40, cls: 'qf-mut' }, { deg: tan, len: 40, cls: 'qf-mut' }, { deg: both, len: 56, cls: 'qf-acc' }], `The total acceleration points inward and ${f}.`)),
      ],
      check: `Take one part away at a time. With a steady spin, the arrow points straight in. On a straight road, it points straight ${f}. Here both happen, so it points between them.`,
      mistakes: [{ id: 'm-arrow-only-in', text: '**"To the center" is only for a steady speed.**' }, { id: 'm-arrow-out', text: '**Never outward.** The path bends in, so the acceleration does too.' }],
      more: up ? 'As it gets faster, $\\frac{v^2}{r}$ grows. So the arrow leans more and more toward the center.' : 'As it gets slower, $\\frac{v^2}{r}$ shrinks. So the arrow leans less and less toward the center.',
    };
  },
};

export const MECH_L13 = [rest, theta, average, grow, graphs, belt, wheels, roll, arrowQ].map(withIdeas);
