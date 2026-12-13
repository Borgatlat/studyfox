// AP Physics C: Mechanics, Unit 1: nine question templates in the style of AP Classroom checks (graphs, tables, "which reason").
// `ref` names the private question each one shares a skill with. The situations, numbers, wording and drawings are StudyFox's own;
// node tools/qcheck/run.mjs js/content/mech/all.js --ref ../mech-reference/mcq.json compares them (the file is private). Same shape as js/content/em/templates.js. DOM-free.
import { pick, ordered } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { curve } from './figures.js';

const flip = (x, a, b) => (x === a ? b : a);
const one = (panel, more, alt) => F('sketches', { panels: [panel], ...more }, alt);

// ---- 1. Position graph: directions of v and a at two times -----------------------------------------------------
// Height is h = 3 + 2 sin(u), so the slope goes with cos(u) and the bend with -sin(u). Each pair is [u at t1, u at t2].
const TIMES = [[0.75, 2.4], [2.45, 3.95], [0.8, 4.0], [2.4, 5.5], [-0.85, 0.85], [3.9, 5.5]];
const DRONES = [['A small drone', 'flies straight up and down'], ['An elevator', 'moves up and down its shaft'], ['A crane hook', 'moves straight up and down'], ['A bird', 'hovers over a pond, moving only up and down']];
const twoTimes = {
  id: 'mech-l1-two-times', ref: 'm44', lesson: 1, unit: 1, topic: '1.3', concept: 'Velocity and acceleration from the shape of a position graph', difficulty: 2, format: 'two-column table',
  gold: { i: 0, o: 0 },
  params: (r) => ({ i: Math.floor(r() * TIMES.length), o: Math.floor(r() * DRONES.length) }),
  solve: (p) => { const [a, b] = TIMES[p.i], s = (f) => (Math.sign(f(a)) === Math.sign(f(b)) ? 'Same' : 'Opposite'); return `${s(Math.cos)}|${s((u) => -Math.sin(u))}`; },
  traps(p) { const [v, a] = this.solve(p).split('|'), V = flip(v, 'Same', 'Opposite'), A = flip(a, 'Same', 'Opposite'); return { 'm-curve-accel': [`${v}|${A}`], 'm-height-not-slope': [`${V}|${a}`, `${V}|${A}`] }; },
  make(p) {
    const [u1, u2] = TIMES[p.i], [who, does] = DRONES[p.o], from = u1 - 1.15, to = u2 + 1.15;
    const up = (u) => Math.cos(u) > 0, cup = (u) => Math.sin(u) < 0, [v, a] = twoTimes.solve(p).split('|'), V = flip(v, 'Same', 'Opposite'), A = flip(a, 'Same', 'Opposite');
    const h = (t) => 3 + 2 * Math.sin(from + t), T = to - from, at = [[u1 - from, 't_1'], [u2 - from, 't_2']];
    const g = (more, alt) => one({ y: 'h', pts: curve(h, 0, T, 48), ...more }, { at }, alt);
    const tan = (u) => { const t = u - from, m = Math.cos(u) * 2, d = 0.62; return [[t - d, h(t) - m * d], [t + d, h(t) + m * d]]; };
    const slopeWord = (u) => (up(u) ? 'up' : 'down'), bendWord = (u) => (cup(u) ? 'up, like a cup' : 'down, like a hill');
    const vs = `The graph slopes ${slopeWord(u1)} at $t_1$ and ${slopeWord(u2)} at $t_2$`, as = `It bends ${bendWord(u1)}, at $t_1$ and ${bendWord(u2)}, at $t_2$`;
    const say = (x, y) => `Velocity: ${x.toLowerCase()}. Acceleration: ${y.toLowerCase()}.`;
    const ch = (x, y, more) => ({ text: say(x, y), cells: [x, y], val: `${x}|${y}`, ...more });
    const choices = [
      ch(v, a, { mistake: null, short: 'The slope gives the velocity, and the way the graph bends gives the acceleration.', why: `Right. ${vs}, so the velocities point ${v === 'Same' ? 'the same way' : 'opposite ways'}. ${as}, so the accelerations point ${a === 'Same' ? 'the same way' : 'opposite ways'}.`, more: 'You never need numbers for this. Slope up or down answers the first column. Cup or hill answers the second one.' }),
      ch(v, A, { mistake: 'm-curve-accel', short: 'The velocities are right, but look again at which way the graph bends.', why: `The velocities are right. For the acceleration, look at the bend. ${as}.`, more: 'A cup shape means the slope is increasing, so the acceleration is positive. A hill shape means the slope is decreasing, so it is negative.' }),
      ch(V, a, { mistake: 'm-height-not-slope', short: 'The accelerations are right, but velocity comes from the slope, not the height.', why: `The accelerations are right. But velocity is the slope of this graph, not its height. ${vs}.`, more: 'Being high up does not tell you which way you are moving. A bird can be high and still be on its way down.' }),
      ch(V, A, { mistake: 'm-height-not-slope', short: 'Use the slope for velocity and the bend for acceleration.', why: `Both columns are flipped. ${vs}. ${as}.`, more: 'Lay a pencil along the curve at each time. Its tilt shows the velocity. Slide it along, and how the tilt changes shows the acceleration.' }),
    ];
    return {
      idea: 'On a position graph, the slope shows the velocity and the bend shows the acceleration.',
      simple: 'Imagine walking along the line of the graph. Going uphill means moving up. If the path keeps getting steeper upward, something is pushing upward.',
      concepts: ['m-velocity', 'm-acceleration', 'm-slope', 'm-bend', 'm-derivative'],
      figure: g({}, `A smooth curve of height against time. It slopes ${slopeWord(u1)} and bends ${bendWord(u1)}, at the first time. It slopes ${slopeWord(u2)} and bends ${bendWord(u2)}, at the second time.`),
      stem: `${who} ${does}. Its height $h$ is graphed against time $t$, with two times, $t_1$ and $t_2$, marked. Do its velocities at those two times point the same way or opposite ways? What about its accelerations?`,
      hint: 'Draw a short tangent line at each time. Then ask whether the curve is shaped like a cup or a hill there.',
      heads: ['Velocity', 'Acceleration'], choices, answer: 0,
      steps: [
        { title: 'Get each velocity from the slope.', text: `${vs}. So the velocity is ${up(u1) ? 'positive' : 'negative'} first and ${up(u2) ? 'positive' : 'negative'} later.`, figure: g({ pts2: tan(u1) }, 'The height graph with a dashed tangent line at the first time.') },
        { title: 'Compare the two slopes.', text: `${v === 'Same' ? 'The signs match, so the two velocities point the same way' : 'The signs differ, so the two velocities point opposite ways'}.`, figure: g({ pts2: tan(u2) }, 'The height graph with a dashed tangent line at the second time.') },
        { title: 'Get each acceleration from the bend.', text: `${as}. A cup means positive acceleration and a hill means negative. So the accelerations point ${a === 'Same' ? 'the same way' : 'opposite ways'}.`, figure: null },
      ],
      mistakes: [{ id: 'm-height-not-slope', text: '**Height is where it is. Slope is how it moves.**' }, { id: 'm-curve-accel', text: '**Cup shape: positive acceleration. Hill shape: negative.**' }],
      more: 'In calculus words, velocity is the derivative of height and acceleration is the second derivative. A positive second derivative is called concave up, and a negative one is called concave down.',
    };
  },
};

// ---- 2. Which graph shows the gap between two carts? -----------------------------------------------------------
const GAP = {
  rush: { v: [[0, 0], [4, 1]], d: (t) => 1 - (t / 4) ** 2, shape: 'late', how: 'Both start from rest and speed up', kind: 'gets steeper', sum: 'starts at zero and keeps growing' },
  ease: { v: [[0, 1], [4, 0]], d: (t) => (1 - t / 4) ** 2, shape: 'early', how: 'Both slow down steadily and stop just as they meet', kind: 'levels off', sum: 'starts large and shrinks to zero' },
  even: { v: [[0, 0.7], [4, 0.7]], d: (t) => 1 - t / 4, shape: 'line', how: 'Both keep a steady speed', kind: 'stays just as steep', sum: 'never changes' },
};
const SHAPES = {
  late: ['The gap shrinks slowly at first, then faster and faster, until it is zero.', (t) => 1 - (t / 4) ** 2],
  early: ['The gap shrinks quickly at first, then more and more slowly, until it is zero.', (t) => (1 - t / 4) ** 2],
  line: ['The gap shrinks in a straight line until it is zero.', (t) => 1 - t / 4],
  flat: ['The gap stays the same the whole time.', () => 0.75],
};
const PAIRS = [['carts', 'Cart'], ['toy trains', 'Train'], ['robots', 'Robot'], ['skaters', 'Skater']];
const gap = {
  id: 'mech-l1-gap', ref: 'm54', lesson: 1, unit: 1, topic: '1.3', concept: 'The gap between two moving objects', difficulty: 3, format: 'graph choices',
  gold: { k: 'rush', o: 0 },
  params: (r) => ({ k: pick(r, ['rush', 'ease', 'even']), o: Math.floor(r() * PAIRS.length) }),
  solve: (p) => { const g = GAP[p.k], q = (1 - g.d(1)) * 4; return Math.abs(q - 1) < 1e-9 ? 'line' : q < 1 ? 'late' : 'early'; },
  traps: (p) => ({ 'm-gap-line': p.k === 'even' ? [] : ['line'], 'm-gap-bend': { rush: ['early'], ease: ['late'], even: ['early', 'late'] }[p.k], 'm-gap-flat': ['flat'] }),
  make(p) {
    const g = GAP[p.k], [many, N] = PAIRS[p.o], neg = g.v.map(([t, v]) => [t, -v]), tagY = p.k === 'rush' ? [2.1, 0.86] : [p.k === 'ease' ? 1.9 : 2, p.k === 'ease' ? 0.78 : 0.86];
    const vg = (alt) => one({ y: 'v', pts: g.v, pts2: neg, range: [-1.15, 1.15], tags: [[tagY[0], tagY[1], `${N} 1`], [tagY[0], -tagY[1] - 0.06, `${N} 2`]] }, { at: [[4, '']] }, alt);
    const dg = (k, alt) => one({ y: 'd', pts: curve(SHAPES[k][1], 0, 4, 24), range: [0, 1.1] }, {}, alt);
    const ch = (k, more) => ({ text: SHAPES[k][0], figure: dg(k, SHAPES[k][0]), val: k, ...more });
    const right = g.shape, bend = (k) => (k === 'early' ? 'That needs a high closing speed at the start that dies away' : 'That needs a low closing speed at the start that keeps growing');
    const line = ch('line', { mistake: 'm-gap-line', short: 'A straight line needs a steady closing speed, but these speeds change.', why: `A straight line means the gap closes by the same amount every second. Here the closing speed ${g.sum}, so the slope has to change.`, more: 'A straight velocity graph does not give a straight position graph. Straight velocity means steady acceleration, and then position is a curve.' });
    const bent = (k) => ch(k, { mistake: 'm-gap-bend', short: 'This graph bends as if the speeds changed in a different way.', why: `${bend(k)}. Here the closing speed ${g.sum}, so the gap graph ${g.kind}.`, more: 'Check the two ends of the gap graph. It should be steep when the objects are moving fast and flat when they are hardly moving.' });
    const choices = [
      ch(right, { mistake: null, short: 'The steepness of the gap graph matches the closing speed at every moment.', why: `Right. The gap closes at the two speeds added together. That closing speed ${g.sum}, so the gap graph ${g.kind}.`, more: 'Think of yourself riding on one of them. The other one comes at you at the closing speed, and the gap is simply its distance from you.' }),
      ...['line', 'early', 'late'].filter((k) => k !== right).map((k) => (k === 'line' ? line : bent(k))),
      ch('flat', { mistake: 'm-gap-flat', short: 'Opposite velocities do not cancel. Both bring the two objects together.', why: `A flat line would mean the gap never changes. But each ${N.toLowerCase()} moves toward the other, so both motions shrink the gap.`, more: 'The gap stays the same only when both move the same way at the same speed, like two cars side by side on a highway.' }),
    ];
    return {
      idea: 'The steepness of a gap graph is how fast the two objects close in on each other.',
      simple: 'Two friends walk toward each other down a hallway. Each step either one takes makes the space smaller. If both walk faster and faster, the space between them shrinks slowly at first, then very quickly.',
      concepts: ['m-velocity', 'm-slope', 'm-acceleration'],
      figure: vg(`Two straight velocity lines that mirror each other, one above the time axis and one below. ${g.how}.`),
      stem: `Two ${many} roll toward each other along one straight track and meet at the end of the time shown. The graph gives the velocity $v$ of ${N} 1 (solid) and ${N} 2 (dashed). Which graph could show the distance $d$ separating them?`,
      hint: 'How fast is the gap closing at the start? How fast at the end?',
      choices, answer: 0,
      steps: [
        { title: 'Add the two speeds.', text: `They move toward each other, so the gap closes at the two speeds added together.`, figure: vg('The two mirrored velocity lines.') },
        { title: 'See how that closing speed changes.', text: `${g.how}. So the closing speed ${g.sum}.`, figure: one({ y: 'v', pts: g.v.map(([t, v]) => [t, 2 * v]), range: [0, 2.2] }, {}, 'A graph of the closing speed, which is twice the speed of either one.') },
        { title: 'Draw a gap graph with that steepness.', text: `The gap starts large and ends at zero. Its slope is minus the closing speed, so the graph ${g.kind}.`, figure: dg(right, SHAPES[right][0]) },
      ],
      mistakes: [{ id: 'm-gap-line', text: '**A changing speed gives a curved graph,** not a straight line.' }, { id: 'm-gap-bend', text: '**Steep means fast.** Check the start and the end of the curve.' }],
      more: 'In symbols, $d = x_2 - x_1$, so $\\frac{dd}{dt} = v_2 - v_1$. Here $v_2$ is negative and $v_1$ is positive, so the two speeds add up and the gap shrinks.',
    };
  },
};

// ---- 3. How many times does it turn around? --------------------------------------------------------------------
// v = k (t - turn)(t - rest)^2: it turns at `turn` and only pauses at `rest`.
const FLAT = [{ turn: 1, rest: 3, k: 1, x0: 3, T: 4.2 }, { turn: 1, rest: 3, k: -1, x0: -3, T: 4.2 }, { turn: 3, rest: 1, k: -1, x0: -1.6, T: 3.9 }];
const flatX = (c, t) => { const A = (u) => u ** 4 / 4 - ((c.turn + 2 * c.rest) * u ** 3) / 3 + ((2 * c.turn * c.rest + c.rest ** 2) * u * u) / 2 - c.turn * c.rest ** 2 * u; return c.x0 + c.k * A(t); };
const crossings = (c) => { let n = 0; for (let i = 0; i < 400; i++) if (flatX(c, (c.T * i) / 400) * flatX(c, (c.T * (i + 1)) / 400) < 0) n++; return n; };
const COUNT = ['Never', 'One time', 'Two times', 'Three times'];
const flatSpot = {
  id: 'mech-l1-flatspot', ref: 'm53', lesson: 1, unit: 1, topic: '1.3', concept: 'A turn or only a pause?', difficulty: 3, format: 'claim with a reason',
  gold: { i: 1, o: 0 },
  params: (r) => ({ i: Math.floor(r() * FLAT.length), o: pick(r, [0, 1, 2, 3, 4]) }),
  solve: (p) => { const c = FLAT[p.i], v = (t) => c.k * (t - c.turn) * (t - c.rest) ** 2; const n = [c.turn, c.rest].filter((t) => v(t - 0.01) * v(t + 0.01) < 0).length; return `${n}|sign`; },
  traps: (p) => ({ 'm-pause-turn': ['2|zero', '1|rest'], 'm-turn-origin': [`${crossings(FLAT[p.i])}|cross`] }),
  make(p) {
    const c = FLAT[p.i], o = ['robot vacuum', 'model train', 'toy car', 'crab', 'warehouse robot'][p.o], n = crossings(c), pts = curve((t) => flatX(c, t), 0, c.T, 48), ys = pts.map((q) => q[1]);
    const lo = Math.floor(Math.min(...ys)), hi = Math.ceil(Math.max(...ys));
    const g = (marks, alt) => F('plot', { x: [0, 5, 1], y: [lo, hi, 1], xl: 't (s)', yl: 'x (m)', curves: [{ pts }], marks }, alt);
    const V = (t) => c.k * (t - c.turn) * (t - c.rest) ** 2, vp = curve(V, Math.max(0, Math.min(c.turn, c.rest) - 0.7), c.T, 40), vy = vp.map((q) => q[1]);
    const turns = c.turn, rest = c.rest, first = c.k * -c.turn * c.rest ** 2 > 0 ? 'forward' : 'backward', then = first === 'forward' ? 'backward' : 'forward', around = rest > turns ? then : first;
    const choices = [
      { text: 'One time, because the slope changes sign at only one point.', val: '1|sign', mistake: null, short: 'Direction flips only where the slope goes from one sign to the other.', why: `Right. At $t = ${turns}$ s the slope changes sign, so it goes from ${first} to ${then}. At $t = ${rest}$ s the slope is zero, but it has the same sign before and after.`, more: 'Think of a car at a stop sign. It stops for a moment, then keeps going the same way. Stopping is not the same as turning around.' },
      { text: 'Two times, because the slope is zero at two points.', val: '2|zero', mistake: 'm-pause-turn', short: 'At one of those points it only pauses, then keeps going the same way.', why: `The slope is zero at $t = ${turns}$ s and at $t = ${rest}$ s. But around $t = ${rest}$ s it moves ${around} before and ${around} after. That is a pause, not a turn.`, more: 'Zero slope means it is stopped for an instant. To know whether it turned, always compare the slope just before with the slope just after.' },
      { text: `${COUNT[n]}, because the graph crosses $x = 0$ at ${n === 2 ? 'two points' : 'that many points'}.`, val: `${n}|cross`, mistake: 'm-turn-origin', short: 'Crossing zero only means passing the starting mark, not turning.', why: `Where the graph crosses the axis, the ${o} passes the point $x = 0$. It drives right through without changing direction.`, more: 'The zero mark is only a place you picked on the floor. Walking past it does not turn you around.' },
      { text: 'One time, because the graph is flattest where it levels off in the middle.', val: '1|rest', mistake: 'm-pause-turn', short: 'One turn is right, but it does not happen at the level part.', why: `The level part near $t = ${rest}$ s is a pause. The slope has the same sign on both sides of it. The real turn is at $t = ${turns}$ s.`, more: 'The number is right, but on the AP exam the reason has to be right too. Point to where the slope changes sign.' },
    ];
    return {
      idea: 'An object turns around only where the slope of its position graph changes sign.',
      simple: 'Walk down a hall, stop to tie your shoe, and keep walking. You stopped, but you did not turn around. Turning means you go back the way you came.',
      concepts: ['m-velocity', 'm-slope', 'm-acceleration'],
      figure: g(undefined, `A position graph that has one ${c.k > 0 ? 'lowest' : 'highest'} point at ${turns} s and one level spot at ${rest} s where it pauses.`),
      stem: `The graph shows the position $x$ of a ${o} that moves along a straight hallway. How many times does it reverse direction in the time shown, and which part of the graph proves it?`,
      hint: 'Find every place where the slope is zero. Then compare the slope just before with the slope just after.',
      choices, answer: 0,
      steps: [
        { title: 'Find where it stops for an instant.', text: `The slope is zero at $t = ${Math.min(turns, rest)}$ s and at $t = ${Math.max(turns, rest)}$ s.`, figure: g([[turns, flatX(c, turns), '', 'middle'], [rest, flatX(c, rest), '', 'middle']], 'The position graph with a dot at both places where the slope is zero.') },
        { title: 'Check the slope on both sides of each one.', text: `At $t = ${turns}$ s the slope changes sign. At $t = ${rest}$ s the sign is the same before and after.`, figure: F('sketches', { panels: [{ y: 'v', pts: vp.map(([t, y]) => [t - vp[0][0], y]), range: [Math.min(...vy, -0.4) * 1.1, Math.max(...vy, 0.4) * 1.1] }], at: [[turns - vp[0][0], 'turns'], [rest - vp[0][0], 'pauses']] }, 'The velocity graph crosses zero at the turn, but only touches zero at the pause.') },
        { title: 'Count only the sign changes.', text: `There is one sign change, so it turns around one time.`, figure: null },
      ],
      mistakes: [{ id: 'm-pause-turn', text: '**A pause is not a turn.** The slope has to change sign.' }, { id: 'm-turn-origin', text: '**Crossing the axis is not a turn.** It only passes $x = 0$.' }],
      more: 'A common shortcut says that zero velocity with nonzero acceleration means a turn. That works most of the time, but the sign change is the test that always works.',
    };
  },
};

// ---- 4. Speed graph of something falling through air -----------------------------------------------------------
const FALLERS = [['toy parachute', 'is let go from a balcony'], ['paper cupcake liner', 'is dropped from a ladder'], ['beach ball', 'is dropped from a rooftop'], ['maple seed', 'falls from a tall tree'], ['feather', 'is dropped down a stairwell']];
const chute = {
  id: 'mech-l1-chute', ref: 'm55', lesson: 1, unit: 1, topic: '1.3', concept: 'Speed and acceleration from a speed graph', difficulty: 1, format: 'two-column table',
  gold: { k: 'level', o: 0, b: 1.1 },
  params: (r) => ({ k: pick(r, ['level', 'level', 'steep']), o: pick(r, [0, 1, 2, 3, 4]), b: pick(r, [0.8, 1, 1.3]) }),
  solve: (p) => { const f = p.k === 'level' ? (t) => 1 - Math.exp(-p.b * t) : (t) => 0.08 * t * t + 0.1 * t, w = (a, b) => (b > a + 1e-9 ? 'Increasing' : b < a - 1e-9 ? 'Decreasing' : 'Constant'); return `${w(f(1), f(2))}|${w(f(1) - f(0), f(3) - f(2))}`; },
  traps: (p) => (p.k === 'level' ? { 'm-accel-follows-speed': ['Increasing|Increasing'], 'm-slope-steady': ['Increasing|Constant'], 'm-flat-is-slow': ['Decreasing|Decreasing'] } : { 'm-curve-accel': ['Increasing|Decreasing'], 'm-slope-steady': ['Increasing|Constant'], 'm-flat-is-slow': ['Constant|Increasing'] }),
  make(p) {
    const lev = p.k === 'level', [o, how] = FALLERS[p.o], T = 4.2, f = lev ? (t) => 1 - Math.exp(-p.b * t) : (t) => (0.08 * t * t + 0.1 * t) / 1.85;
    const g = (more, alt) => one({ y: 'v', pts: curve(f, 0, T, 30), range: [0, 1.1], ...more }, {}, alt);
    const tan = (t) => { const m = (f(t + 0.01) - f(t)) / 0.01, d = lev && t < 1 ? 0.5 : 0.8, a = Math.max(0, t - d); return [[a, f(t) + m * (a - t)], [t + d, f(t) + m * d]]; };
    const ch = (a, b, more) => ({ text: `Speed: ${a.toLowerCase()}. Size of acceleration: ${b.toLowerCase()}.`, cells: [a, b], val: `${a}|${b}`, ...more });
    const steady = ch('Increasing', 'Constant', { mistake: 'm-slope-steady', short: 'A constant acceleration would make this graph a straight line.', why: 'Constant acceleration means the same slope all the way, which is a straight line. This graph bends, so the acceleration is changing.', more: 'A hammer dropped in a vacuum would give a straight line. Air, or an engine that pushes harder and harder, makes it bend.' });
    const choices = lev ? [
      ch('Increasing', 'Decreasing', { mistake: null, short: 'The graph keeps rising, but it gets less and less steep.', why: 'Right. The height of this graph is the speed, and it keeps going up. The slope is the acceleration, and it shrinks toward zero.', more: 'Both can be true at once. A car still gains speed when the driver eases off the gas, just by less each second.' }),
      ch('Increasing', 'Increasing', { mistake: 'm-accel-follows-speed', short: 'The speed does grow, but the acceleration is the slope, and that shrinks.', why: 'The speed is increasing. But the acceleration is the slope of this graph, and the graph gets flatter. More speed does not mean more acceleration.', more: 'A plane cruising at top speed is very fast with zero acceleration. A plane starting down the runway is slow with a large one.' }),
      steady,
      ch('Decreasing', 'Decreasing', { mistake: 'm-flat-is-slow', short: 'A graph that gets flatter is still rising, so the speed still grows.', why: 'The acceleration is right. But the line never turns downward, so the speed never drops. It only grows more slowly.', more: 'Your height still increases as you walk up a hill that gets less steep. You go down only when the hill goes down.' }),
    ] : [
      ch('Increasing', 'Increasing', { mistake: null, short: 'The graph rises, and it gets steeper and steeper.', why: 'Right. The height of this graph is the speed, and it goes up. The slope is the acceleration, and it goes up too.', more: 'This is what happens when the forward push stays the same while the mass goes down as fuel burns away.' }),
      ch('Increasing', 'Decreasing', { mistake: 'm-curve-accel', short: 'The speed is right, but this graph gets steeper, not flatter.', why: 'The speed is increasing. But the slope is the acceleration, and this graph gets steeper and steeper, so the acceleration is increasing.', more: 'A graph that levels off has a shrinking slope. This one does the opposite: it curves upward.' }),
      steady,
      ch('Constant', 'Increasing', { mistake: 'm-flat-is-slow', short: 'A constant speed would be a flat line, and this line rises.', why: 'On a speed graph, constant speed is a flat horizontal line. This one climbs the whole time, so the speed is increasing.', more: 'If the speed were constant, the acceleration would have to be zero. The two columns of this row cannot both be true.' }),
    ];
    return {
      idea: 'On a speed graph, the height is the speed and the steepness is the acceleration.',
      simple: 'Look at the line like a hill. How high you are is how fast it goes. How steep the hill is tells you how quickly it is getting faster.',
      concepts: ['m-weight', 'm-velocity', 'm-acceleration', 'm-slope'],
      figure: g({}, lev ? 'A graph of speed against time that rises steeply at first and then levels off.' : 'A graph of speed against time that rises slowly at first and then gets steeper.'),
      stem: lev ? `A ${o} ${how}, and a camera tracks it all the way down. The graph shows its speed $v$ against time $t$. What happens to its speed, and to the size of its acceleration, on the way down?`
        : `A small rocket sled starts from rest and burns its fuel on a level track. The graph shows its speed $v$ against time $t$. What happens to its speed, and to the size of its acceleration, as the fuel burns?`,
      hint: 'One answer is the height of the graph. The other is its slope.',
      heads: ['Speed', 'Size of acceleration'], choices, answer: 0,
      steps: [
        { title: 'Read the speed from the height.', text: 'The line goes up the whole time, so the speed is increasing.', figure: g({}, 'The speed graph.') },
        { title: 'Find the slope early on.', text: `Near the start, the tangent line is ${lev ? 'steep' : 'nearly flat'}. So the acceleration is ${lev ? 'large' : 'small'}.`, figure: g({ pts2: tan(0.5) }, 'The speed graph with a dashed tangent line near the start.') },
        { title: 'Compare it with the slope later.', text: `Later, the tangent line is ${lev ? 'nearly flat' : 'much steeper'}. So the size of the acceleration is ${lev ? 'decreasing' : 'increasing'}.`, figure: g({ pts2: tan(3.2) }, 'The speed graph with a dashed tangent line near the end.') },
      ],
      mistakes: [lev ? { id: 'm-accel-follows-speed', text: '**Fast does not mean a big acceleration.** Look at the slope.' } : { id: 'm-curve-accel', text: '**Curving upward means the slope is growing.**' }, { id: 'm-flat-is-slow', text: '**Getting flatter is not slowing down.** Slowing down means the line goes down.' }],
      more: lev ? 'The acceleration shrinks because the air pushes up harder as it falls faster. When that push matches the weight, the speed stops changing. Unit 2 works out that top speed.' : 'On a graph like this, the area under the line is still the distance covered, even though no simple formula fits the curve.',
    };
  },
};

// ---- 5. Size of the change between two velocity vectors --------------------------------------------------------
const WHO = [['A toy boat', 'turns around a bend'], ['A go-kart', 'goes around a corner'], ['A remote-control car', 'swings around a cone'], ['A hockey puck', 'bounces off the boards'], ['A bee', 'swerves around a flower']];
const size = (deg, sign) => { const r = Math.hypot(1 + sign * Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)); return r < 1e-6 ? 'zero' : r < 1 - 1e-6 ? 'less' : r > 1 + 1e-6 ? 'more' : 'equal'; };
const minus = {
  id: 'mech-l2-minus', ref: 'm45', lesson: 2, unit: 1, topic: '1.1', concept: 'The size of a vector difference', difficulty: 2, format: 'compare',
  gold: { deg: 120, o: 0 },
  params: (r) => ({ deg: pick(r, [60, 90, 120, 180]), o: Math.floor(r() * WHO.length) }),
  solve: (p) => size(p.deg, -1),
  traps: (p) => ({ 'm-speed-only': ['zero'], 'm-minus-smaller': ['less', 'equal'].filter((x) => x !== size(p.deg, -1)), 'm-add-arrows': [size(p.deg, 1)] }),
  make(p) {
    const { deg } = p, [who, does] = WHO[p.o], c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), good = size(deg, -1), R = { 60: 'u', 90: '\\sqrt{2}\\,u', 120: '\\sqrt{3}\\,u', 180: '2u' }[deg], about = { 60: 1, 90: 1.41, 120: 1.73, 180: 2 }[deg];
    const back = deg === 180, V = F('vectors', { out: true, arrows: [{ from: [0, 0], to: [1, 0], label: 'v_1', cls: 'qf-neg' }, { from: back ? [1, 0.45] : [1.9, 0], to: back ? [0, 0.45] : [1.9 + c, s], label: 'v_2', cls: 'qf-pos' }] }, `Two velocity arrows of the same length. The second one is turned ${deg} degrees from the first.`);
    const D = F('vectors', { out: true, arrows: [{ from: [0, 0], to: [1, 0], label: 'v_1', cls: 'qf-neg' }, { from: [0, 0], to: [c, s], label: 'v_2', cls: 'qf-pos' }, { from: [1, back ? 0.35 : 0], to: [c, back ? 0.35 : s], label: 'change', cls: 'qf-net' }] }, 'Both arrows start from the same point. The change is the arrow from the tip of the first to the tip of the second.');
    const txt = { zero: 'It is zero.', less: 'It is more than zero but less than $u$.', equal: 'It is equal to $u$.', more: 'It is greater than $u$.' };
    const ch = (k, more) => ({ text: txt[k], val: k, ...more });
    const all = {
      zero: ch('zero', { mistake: 'm-speed-only', short: 'The speed stays the same, but the direction changes, so the velocity changes.', why: 'The change is zero only if both arrows have the same length and the same direction. Here the direction is different.', more: 'Velocity is speed with a direction. Going around a corner at a steady speed still changes your velocity. You can feel it push you sideways.' }),
      less: ch('less', { mistake: 'm-minus-smaller', short: 'Subtracting arrows does not always give a shorter arrow.', why: `Draw both arrows from one point and measure from tip to tip. For a turn of ${deg}° that arrow has length $${R}$.`, more: 'With plain numbers, taking away makes things smaller. With arrows, the minus sign flips an arrow around, and the flipped arrow can add length.' }),
      equal: ch('equal', { mistake: 'm-minus-smaller', short: 'That happens only when the arrows are 60 degrees apart.', why: `Tip to tip, the arrow is as long as the others only when all three make a triangle with equal sides. Here the turn is ${deg}°, and the length is $${R}$.`, more: 'A triangle with three equal sides has 60 degree corners. A bigger turn spreads the tips farther apart.' }),
      more: ch('more', { mistake: size(deg, 1) === 'more' ? 'm-add-arrows' : null, short: 'This is the size of the two arrows added, not subtracted.', why: `Adding these two arrows tip to tail gives something longer than $u$. Subtracting them gives the arrow from tip to tip, which has length $${R}$.`, more: 'To subtract, draw both from the same point and go from the first tip to the second tip. To add, put them tip to tail.' }),
    };
    const right = { ...all[good], mistake: null, short: 'The arrow from tip to tip is the change, and this is how long it is.', why: `Right. Draw both arrows from the same point. The change goes from the tip of the first to the tip of the second, and its length is $${R}$${deg === 90 || deg === 120 ? `, about $${about}u$` : ''}.`, more: 'You can check by adding. The first velocity plus the change must land exactly on the tip of the second velocity.' };
    const choices = [right, ...['zero', 'less', 'equal', 'more'].filter((k) => k !== good).map((k) => all[k])];
    return {
      idea: 'To subtract two arrows, draw them from the same point and measure from tip to tip.',
      simple: 'You and a friend start at the same spot. You each walk ten steps, but in different directions. The gap between you is like the difference of two arrows.',
      concepts: ['m-velocity', 'm-vector', 'm-acceleration'],
      figure: V,
      stem: `${who} ${does}. Its velocity is $\\vec{v}_1$ going in and $\\vec{v}_2$ coming out, as drawn. Its speed is $u$ both times, and the turn is ${deg}°. How big is the change in velocity, $|\\vec{v}_2 - \\vec{v}_1|$?`,
      hint: 'Draw both arrows starting at the same point. Which arrow takes you from one tip to the other?',
      choices, answer: 0,
      steps: [
        { title: 'Draw both arrows from one point.', text: 'The change is whatever you add to the first velocity to get the second. So it goes from the first tip to the second tip.', figure: D },
        { title: 'Split each velocity into parts.', text: deg === 90 ? 'Call the first direction $x$. Then $\\vec{v}_1 = u\\,\\hat{i}$ and $\\vec{v}_2 = u\\,\\hat{j}$.' : deg === 180 ? 'Call the first direction $x$. Then $\\vec{v}_1 = u\\,\\hat{i}$ and $\\vec{v}_2 = -u\\,\\hat{i}$.' : `Call the first direction $x$. Then $\\vec{v}_1 = u\\,\\hat{i}$ and $\\vec{v}_2 = ${c < 0 ? '-' : ''}\\frac{1}{2}u\\,\\hat{i} + \\frac{\\sqrt{3}}{2}u\\,\\hat{j}$.`, figure: V },
        { title: 'Subtract the parts and find the length.', text: deg === 90 ? `$\\vec{v}_2 - \\vec{v}_1 = -u\\,\\hat{i} + u\\,\\hat{j}$, so the length is $\\sqrt{u^2 + u^2} = ${R}$.` : deg === 180 ? `$\\vec{v}_2 - \\vec{v}_1 = -2u\\,\\hat{i}$, so the length is $${R}$.` : `$\\vec{v}_2 - \\vec{v}_1 = -${c < 0 ? '\\frac{3}{2}' : '\\frac{1}{2}'}u\\,\\hat{i} + \\frac{\\sqrt{3}}{2}u\\,\\hat{j}$, so the length is $${R}$.`, figure: null },
      ],
      mistakes: [{ id: 'm-speed-only', text: '**Same speed is not the same velocity.** Direction counts.' }, { id: 'm-minus-smaller', text: '**A difference can be longer than both arrows.** Draw it tip to tip.' }],
      more: 'This is why turning takes a force. If the velocity changes, there is an acceleration, $\\vec{a} = \\frac{\\Delta \\vec{v}}{\\Delta t}$, even when the speed stays the same.',
    };
  },
};

// ---- 6. A table of positions -----------------------------------------------------------------------------------
const VID = { toss: { what: 'a ball tossed across a gym', x: (p, i) => p.dx * i, y: (p, i) => p.y0 + p.vy * i - i * i * 0.2 }, climb: { what: 'a kite pulled along by a runner', x: (p, i) => 0.2 * i * i + 0.3 * i, y: (p, i) => p.y0 + p.dx * i } };
const d1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('-0.0', '0.0');
const video = {
  id: 'mech-l2-video', ref: 'm51', lesson: 2, unit: 1, topic: '1.5', concept: 'Two directions of motion from a data table', difficulty: 2, format: 'claim from data',
  gold: { k: 'toss', dx: 0.6, y0: 1.5, vy: 1 },
  params: (r) => ({ k: pick(r, ['toss', 'toss', 'climb']), dx: pick(r, [0.4, 0.5, 0.7, 0.8]), y0: pick(r, [1.2, 1.6, 2]), vy: pick(r, [0.8, 1, 1.2]) }),
  solve: (p) => { const f = VID[p.k], kind = (g) => (Math.abs(g(p, 2) - 2 * g(p, 1) + g(p, 0)) < 1e-9 ? 'c' : 'v'); return kind(f.x) + kind(f.y); },
  traps(p) { const s = this.solve(p); return { 'm-moving-changing': ['vv'], 'm-skip-steps': ['cc'], 'm-mix-directions': [s[1] + s[0]] }; },
  make(p) {
    const f = VID[p.k], N = 6, t = [...Array(N).keys()], X = t.map((i) => f.x(p, i)), Y = t.map((i) => f.y(p, i)), good = video.solve(p), swap = good[1] + good[0];
    const table = (alt) => F('data-table', { heads: ['t (s)', 'x (m)', 'y (m)'], rows: t.map((i) => [d1(i * 0.2), d1(X[i]), d1(Y[i])]), tall: 30 + 22 * N + 10 }, alt);
    const steps = (a) => a.slice(1).map((v, i) => d1(v - a[i])), sx = steps(X), sy = steps(Y), even = good[0] === 'c' ? 'x' : 'y', odd = even === 'x' ? 'y' : 'x', se = even === 'x' ? sx : sy, so = even === 'x' ? sy : sx;
    const name = { x: 'horizontal', y: 'vertical' }, W = { c: 'stays constant', v: 'changes' };
    const say = (s) => (s === 'vv' ? 'Both its horizontal velocity and its vertical velocity change.' : s === 'cc' ? 'Both its horizontal velocity and its vertical velocity stay constant.' : `Its horizontal velocity ${W[s[0]]}, and its vertical velocity ${W[s[1]]}.`);
    const list = (a) => `$${a.slice(0, 4).join(',\\ ')}$`;
    const choices = [
      { text: say(good), val: good, mistake: null, short: 'Equal steps mean a steady velocity. Unequal steps mean a changing one.', why: `Right. The $${even}$ column changes by $${se[0]}$ m every time, so the ${name[even]} velocity is constant. The $${odd}$ column changes by ${list(so)} m, so the ${name[odd]} velocity is not.`, more: 'Every row is the same amount of time after the last one. So comparing steps in position is the same as comparing velocities.' },
      { text: say('vv'), val: 'vv', mistake: 'm-moving-changing', short: 'A changing position is not the same as a changing velocity.', why: `Both positions change, but that only means it is moving in both directions. The $${even}$ column grows by the same $${se[0]}$ m each time, so that velocity is constant.`, more: 'A car on cruise control has a new position every second, yet its speed never changes. Look at the size of the steps.' },
      { text: say('cc'), val: 'cc', mistake: 'm-skip-steps', short: 'One of the columns does not change by equal steps.', why: `The $${odd}$ column changes by ${list(so)} m from row to row. Those steps are not equal, so the ${name[odd]} velocity is changing.`, more: 'Write the change next to each pair of rows. It takes a few seconds and shows at once which column is steady.' },
      { text: say(swap), val: swap, mistake: 'm-mix-directions', short: 'The two directions are switched.', why: `The steady steps of $${se[0]}$ m are in the $${even}$ column, which is the ${name[even]} direction. The uneven steps are in the $${odd}$ column.`, more: 'Say which column you are reading before you subtract: $x$ is horizontal and $y$ is vertical.' },
    ];
    return {
      idea: 'Equal steps in equal times mean a constant velocity. Unequal steps mean the velocity is changing.',
      simple: 'Count your steps every minute. If you take the same number each minute, you walk at a steady speed. If the number changes, your speed changes.',
      concepts: ['m-velocity', 'm-acceleration', 'm-vector'],
      figure: table(`A table of time, horizontal position and vertical position. ${t.map((i) => `At ${d1(i * 0.2)} s, x is ${d1(X[i])} m and y is ${d1(Y[i])} m.`).join(' ')}`),
      stem: `A phone films ${f.what}. The table lists its horizontal position $x$ and vertical position $y$ every $0.2$ s. Which statement about its velocity do the numbers support?`,
      hint: 'Subtract each row from the next one. Are the steps equal?',
      choices, answer: 0,
      steps: [
        { title: 'Find the steps in each column.', text: `The $x$ steps are ${list(sx)} m. The $y$ steps are ${list(sy)} m.`, figure: table('The same table of positions.') },
        { title: 'Equal steps: constant velocity.', text: `The $${even}$ steps are all $${se[0]}$ m in $0.2$ s. So the ${name[even]} velocity is a steady $${f3(+se[0] / 0.2)}$ m/s.`, figure: one({ y: even, pts: t.map((i) => [i, (even === 'x' ? X : Y)[i]]) }, {}, 'A straight-line graph, which means a constant velocity.') },
        { title: 'Unequal steps: changing velocity.', text: `The $${odd}$ steps keep changing, so there is an acceleration in the ${name[odd]} direction.`, figure: one({ y: odd, pts: t.map((i) => [i, (odd === 'x' ? X : Y)[i]]) }, {}, 'A curved graph, which means a changing velocity.') },
      ],
      mistakes: [{ id: 'm-moving-changing', text: '**Moving is not the same as accelerating.** Compare the steps.' }, { id: 'm-mix-directions', text: '**Keep the columns apart.** Each direction gets its own answer.' }],
      more: 'The steps themselves form a velocity table. Subtract those from each other and you get a table of changes in velocity, which shows the acceleration.',
    };
  },
};

// ---- 7. One drone seen from another ---------------------------------------------------------------------------
const TRI = [[5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]]; // first, second, size
const CRAFT = [['drones', 'Drone'], ['ferries', 'Ferry'], ['ice boats', 'Boat'], ['swans', 'Swan']];
const drones = {
  id: 'mech-l2-drones', ref: 'm52', lesson: 2, unit: 1, topic: '1.4', concept: 'One moving object seen from another', difficulty: 3, format: 'size and direction',
  gold: { i: 1, ns: 'south', ew: 'east', o: 0 },
  params: (r) => ({ i: Math.floor(r() * TRI.length), ns: pick(r, ['north', 'south']), ew: pick(r, ['east', 'west']), o: Math.floor(r() * CRAFT.length) }),
  solve: (p) => { const [a, b] = TRI[p.i], y = p.ns === 'north' ? a : -a, x = -(p.ew === 'east' ? b : -b); return `${Math.round(Math.hypot(x, y))}|${Math.round((Math.atan2(Math.abs(y), Math.abs(x)) * 180) / Math.PI)}|${y > 0 ? 'north' : 'south'} of ${x > 0 ? 'east' : 'west'}`; },
  traps: (p) => { const [a, b, c] = TRI[p.i], d = Math.round((Math.atan2(a, b) * 180) / Math.PI); return { 'm-add-frames': [`${c}|${d}|${p.ns} of ${p.ew}`], 'm-subtract-sizes': [`${Math.abs(a - b)}|0|${a > b ? p.ns : p.ew}`], 'm-add-speeds': [`${a + b}|0|${a > b ? p.ns : p.ew}`] }; },
  make(p) {
    const [a, b, c] = TRI[p.i], [many, N] = CRAFT[p.o], opp = flip(p.ew, 'east', 'west'), d = Math.round((Math.atan2(a, b) * 180) / Math.PI), y = p.ns === 'north' ? a : -a, x = p.ew === 'east' ? b : -b, big = a > b ? p.ns : p.ew;
    const qy = y > 0 ? a * 0.2 : -a * 0.2, qx = a * 0.9 + 4, given = F('vectors', { out: true, arrows: [{ from: [0, 0], to: [0, y], label: `P: ${a} m/s`, cls: 'qf-net' }, { from: [x > 0 ? qx : qx - x, qy], to: [x > 0 ? qx + x : qx, qy], label: `Q: ${b} m/s`, cls: 'qf-neg' }] }, `Seen from above, P moves ${p.ns} at ${a} m/s and Q moves ${p.ew} at ${b} m/s.`);
    const tri = F('vectors', { out: true, arrows: [{ from: [0, 0], to: [0, y], label: `${a} m/s`, cls: 'qf-net' }, { from: [0, y], to: [-x, y], label: `${b} m/s`, cls: 'qf-neg' }, { from: [0, 0], to: [-x, y], label: `${c} m/s` }] }, `The ${p.ns} velocity of P, then the reversed velocity of Q pointing ${opp}. The slanted arrow is how P moves as seen from Q.`);
    const choices = [
      { text: `$${c}$ m/s, $${d}°$ ${p.ns} of ${opp}`, val: `${c}|${d}|${p.ns} of ${opp}`, mistake: null, short: 'Take the velocity of P and subtract the velocity of Q.', why: `Right. $\\vec{v}_P - \\vec{v}_Q$ has a part of $${a}$ m/s ${p.ns} and a part of $${b}$ m/s ${opp}. Its size is $\\sqrt{${a}^2 + ${b}^2} = ${c}$ m/s.`, more: `Imagine riding on Q, moving ${p.ew}. Everything that is not moving seems to slide ${opp}. P seems to do that too, on top of its own motion ${p.ns}.` },
      { text: `$${c}$ m/s, $${d}°$ ${p.ns} of ${p.ew}`, val: `${c}|${d}|${p.ns} of ${p.ew}`, mistake: 'm-add-frames', short: 'This adds the velocity of Q. It should be subtracted.', why: `The size is right, but the direction comes from adding the two velocities. Seen from Q, P seems to drift ${opp}, the opposite of the way Q is going.`, more: 'Look out of a car window. The trees seem to go backward, not forward. Your own motion gets subtracted from everything you see.' },
      { text: `$${Math.abs(a - b)}$ m/s ${big}`, val: `${Math.abs(a - b)}|0|${big}`, mistake: 'm-subtract-sizes', short: 'You can subtract plain numbers only when both move along the same line.', why: `This does $${Math.max(a, b)} - ${Math.min(a, b)}$. But the two velocities are at a right angle, so you have to subtract them as arrows.`, more: 'Subtracting the numbers works for two cars on the same road. Here one moves along the other street.' },
      { text: `$${a + b}$ m/s ${big}`, val: `${a + b}|0|${big}`, mistake: 'm-add-speeds', short: 'Speeds at a right angle do not add like plain numbers.', why: `This does $${a} + ${b}$. That would be right for two objects heading straight at each other. These move at a right angle.`, more: 'Walk 3 steps east and 4 steps north. You end up 5 steps from where you started, not 7.' },
    ];
    return {
      idea: 'To see motion from a moving viewer, subtract the velocity of the viewer.',
      simple: 'Sit in a moving car and look outside. A parked bike seems to go backward. Whatever you are doing gets taken away from everything you see.',
      concepts: ['m-velocity', 'm-vector', 'm-relative'],
      figure: given,
      stem: `Two ${many}, P and Q, cross open ${p.o === 0 ? 'sky' : p.o === 2 ? 'ice' : 'water'} on a calm day. Measured from the ground, P: $${a}$ m/s ${p.ns} and Q: $${b}$ m/s ${p.ew}. A camera rides on Q. What velocity does the camera measure for P?`,
      hint: 'Subtract the viewer\'s velocity. What does that minus sign do to an arrow?',
      choices, answer: 0,
      steps: [
        { title: 'Write what you want.', text: 'The velocity of P seen from Q is $\\vec{v}_P - \\vec{v}_Q$. Both are measured from the ground.', figure: given },
        { title: 'Flip the velocity of Q and add it.', text: `Minus $${b}$ m/s ${p.ew} is the same as $${b}$ m/s ${opp}. So P seems to move ${p.ns} and ${opp} at the same time.`, figure: tri },
        { title: 'Find the size and the angle.', text: `The size is $\\sqrt{${a}^2 + ${b}^2} = ${c}$ m/s. The angle from the ${opp} direction is $\\tan^{-1}\\left(\\frac{${a}}{${b}}\\right) = ${d}°$.`, figure: null },
      ],
      mistakes: [{ id: 'm-add-frames', text: '**Subtract the viewer.** Do not add their velocity.' }, { id: 'm-subtract-sizes', text: '**Subtract arrows, not just numbers,** unless both move along one line.' }],
      more: 'The chain rule for viewers gives the same thing: P relative to Q equals P relative to the ground plus the ground relative to Q. And the ground relative to Q is $-\\vec{v}_Q$.',
    };
  },
};

// ---- 8. Which stream is in the air for less time? -------------------------------------------------------------
const jets = {
  id: 'mech-l2-jets', ref: 'm61', lesson: 2, unit: 1, topic: '1.5', concept: 'Comparing time in the air', difficulty: 2, format: 'claim with a reason',
  gold: { low: 1, ask: 'more', o: 0 },
  params: (r) => ({ low: pick(r, [1, 2]), ask: pick(r, ['less', 'more']), o: pick(r, [0, 1, 2, 3]) }),
  solve: (p) => { const J = { [p.low]: { vx: 8, vy: 5 }, [3 - p.low]: { vx: 2.6, vy: 8 } }, T = (j) => (2 * J[j].vy) / 10; return `${(T(1) < T(2)) === (p.ask === 'less') ? 1 : 2}|height`; },
  traps: (p) => { const low = p.low, tall = 3 - low; return p.ask === 'less' ? { 'm-range-time': [`${tall}|range`], 'm-speed-time': [`${tall}|speed`, `${low}|speed`] } : { 'm-range-time': [`${low}|range`], 'm-speed-time': [`${low}|speed`, `${tall}|speed`] }; },
  make(p) {
    const low = p.low, tall = 3 - low, less = p.ask === 'less', [thing, N] = [['Two jets of water leave a fountain', 'Jet'], ['Two frogs jump from the same spot', 'Frog'], ['A soccer player kicks the ball twice from the same spot', 'Kick'], ['A machine throws two tennis balls from the same spot', 'Throw']][p.o];
    const paths = [1, 2].map((j) => (j === low ? { vx: 8, vy: 5, name: `${N} ${j}`, at: 0.62, dx: 14 } : { vx: 2.6, vy: 8, name: `${N} ${j}`, at: 0.5 }));
    const g = (more, alt) => F('arcs', { paths, water: p.o === 0, ...more }, alt);
    const ans = less ? low : tall, oth = 3 - ans;
    const choices = [
      { text: `${N} ${ans}, because its highest point is ${less ? 'lower' : 'higher'}.`, val: `${ans}|height`, mistake: null, short: 'How high it goes decides how long it stays up.', why: `Right. ${N} ${ans} reaches a ${less ? 'lower' : 'greater'} height, so it started with ${less ? 'less' : 'more'} upward velocity. That takes ${less ? 'less' : 'more'} time to go up and come back down.`, more: 'Time in the air is all about the up-and-down motion. The sideways motion happens at the same time and does not change it.' },
      { text: `${N} ${oth}, because it lands ${less ? 'closer to' : 'farther from'} the start.`, val: `${oth}|range`, mistake: 'm-range-time', short: 'The distance across does not decide the time in the air.', why: `${N} ${oth} does land ${less ? 'closer' : 'farther away'}. But the distance also depends on the sideways speed, so it does not tell you the time.`, more: 'A tall, narrow path can take longer than a low, wide one. A ball thrown almost straight up lands near you after a long wait.' },
      { text: `${N} ${oth}, because it starts with a ${less ? 'lower' : 'higher'} speed.`, val: `${oth}|speed`, mistake: 'm-speed-time', short: 'Only the upward part of the speed matters for the time.', why: `The total speed mixes the sideways and upward parts. ${N} ${low} is faster overall, but most of that speed points sideways, and that part does not keep it up.`, more: 'Fire a ball sideways off a table as fast as you like. It hits the floor at the same time as one that just rolls off the edge.' },
      { text: `${N} ${ans}, because it starts with a ${less ? 'higher' : 'lower'} speed.`, val: `${ans}|speed`, mistake: 'm-speed-time', short: 'The pick is right, but the total speed is not the reason.', why: `${N} ${ans} is the right pick, but not for that reason. The time depends only on the upward part of the launch velocity, and the highest point shows that part.`, more: 'You could change the sideways speed as much as you like, and the time would stay the same. So the total speed cannot be the reason.' },
    ];
    return {
      idea: 'The higher something goes, the longer it stays in the air. Distance across does not matter.',
      simple: 'Jump straight up, then jump the same height while running. You land after the same time. Running only changes where you land.',
      concepts: ['m-velocity', 'm-projectile'],
      figure: g({}, `Two curved paths from the same spot on level ground. ${N} ${tall} is tall and narrow. ${N} ${low} is low and wide, and lands much farther away.`),
      stem: `${thing}. ${N} 1 and ${N} 2 follow the paths shown over level ground. ${N} ${low} starts with the higher speed. Ignore air resistance. Which one ${p.o === 0 ? 'keeps its water' : p.o === 1 ? 'is' : 'has its ball'} in the air for ${less ? 'less' : 'more'} time, and why?`,
      hint: 'Which part of the velocity has to run out before something starts to come down?',
      choices, answer: 0,
      steps: [
        { title: 'Compare the highest points.', text: `${N} ${tall} goes higher than ${N} ${low}.`, figure: g({ tops: true }, 'The two paths with a dashed line down from the highest point of each.') },
        { title: 'Link the height to the upward velocity.', text: 'Going higher takes more upward velocity at the start, from $v_y^2 = 2gh$.', figure: F('launch', { vx: 4, vy: 8, parts: true, t: [0, 0.25, 0.5], names: { vy: 'v_y' } }, 'The upward arrow shrinks to nothing at the highest point.') },
        { title: 'Link the upward velocity to the time.', text: `The time in the air is $t = \\frac{2v_y}{g}$. So ${N} ${ans} is in the air for ${less ? 'less' : 'more'} time.`, figure: null },
      ],
      mistakes: [{ id: 'm-range-time', text: '**Landing farther away does not mean a longer flight.**' }, { id: 'm-speed-time', text: '**Use the upward part of the velocity,** not the total speed.' }],
      more: 'From the highest point, everything falls a height $h$ in a time $\\sqrt{\\frac{2h}{g}}$. So the greatest height alone fixes the whole flight time on level ground.',
    };
  },
};

// ---- 9. Dropping something in a vehicle that speeds up or brakes ----------------------------------------------
const RIDE = [['train', 'a set of keys'], ['school bus', 'a water bottle'], ['subway car', 'a phone'], ['tour bus', 'an orange']];
const ride = {
  id: 'mech-l2-ride', ref: 'm62', lesson: 2, unit: 1, topic: '1.4', concept: 'Falling, seen from a vehicle that speeds up', difficulty: 2, format: 'number with units',
  gold: { a: 3, dir: 1, ask: 'down', o: 0 },
  params: (r) => ({ a: pick(r, [2.5, 3, 5, 6]), dir: pick(r, [1, -1]), ask: pick(r, ['down', 'across']), o: Math.floor(r() * RIDE.length) }),
  valid: (p) => distinct([p.a, 10 - p.a, 10 + p.a, Math.hypot(10, p.a), 10]),
  solve: (p) => (p.ask === 'down' ? 10 : p.a),
  traps: (p) => (p.ask === 'down' ? { 'm-frame-adds': [10 - p.a, 10 + p.a], 'm-frame-total': [Math.hypot(10, p.a)] } : { 'm-frame-none': [0], 'm-mix-directions': [10], 'm-frame-total': [Math.hypot(10, p.a)] }),
  make(p) {
    const { a, dir } = p, [ride1, item] = RIDE[p.o], It = item.replace(/^(a set of|an?) /, ''), tot = Math.hypot(10, a), down = p.ask === 'down', U = '\\ \\text{m/s}^2', does = dir > 0 ? 'speeds up' : 'slows down', it = p.o === 0 ? 'them' : 'it';
    const g = (more, alt) => F('cabin', { a: 'a', dir, ...more }, alt), num = (x) => `$${f3(x)}${U}$`;
    const dn = { dx: 0, dy: 56, label: '10 m/s²', cls: 'qf-net', ...(dir < 0 ? { lx: -10, anchor: 'end' } : {}) }, ac = { dx: -dir * 40, dy: 0, label: `${f3(a)} m/s²`, cls: 'qf-neg', ly: -9 };
    const choices = down ? [
      { text: num(10), val: 10, mistake: null, short: 'The vehicle moves sideways only, so it cannot change the downward part.', why: `Right. Gravity gives the ${It} $10${U}$ downward. The ${ride1} accelerates sideways, so the passenger sees an extra sideways acceleration, but nothing extra up or down.`, more: 'Subtract the acceleration of the viewer as an arrow. A sideways arrow has no up-or-down part to take away.' },
      { text: num(10 - a), val: 10 - a, mistake: 'm-frame-adds', short: 'This takes a sideways number away from a downward one.', why: `This does $10 - ${f3(a)}$. The two accelerations point in different directions, so they do not subtract like plain numbers.`, more: 'It would be right in an elevator that accelerates downward, because then both accelerations lie along the same line.' },
      { text: num(tot), val: tot, mistake: 'm-frame-total', short: 'This is the total acceleration the passenger sees, not its downward part.', why: `$\\sqrt{10^2 + ${f3(a)}^2} = ${f3(tot)}${U}$ is the size of the whole acceleration the passenger sees. The question asks only for the vertical part.`, more: 'The whole arrow is slanted, so it is longer than either of its parts. Read carefully which one you are asked for.' },
      { text: num(10 + a), val: 10 + a, mistake: 'm-frame-adds', short: 'This adds a sideways number to a downward one.', why: `This does $10 + ${f3(a)}$, as if the ${ride1} were accelerating straight up. It accelerates along the road instead.`, more: 'It would be right in an elevator that accelerates upward. There, things really do seem to fall faster.' },
    ] : [
      { text: num(a), val: a, mistake: null, short: 'The vehicle changes speed and the falling object does not, so the passenger sees the difference.', why: `Right. Seen from the ground, the ${It} keep${p.o === 0 ? '' : 's'} the same sideways velocity. The ${ride1} does not. So the passenger sees $${f3(a)}${U}$, pointing ${dir > 0 ? 'backward' : 'forward'}.`, more: 'Nothing pushes on the object sideways. It only looks that way because the floor and the passenger are changing speed under it.' },
      { text: num(0), val: 0, mistake: 'm-frame-none', short: 'That is what someone standing by the road would see, not the passenger.', why: `From the ground, the sideways acceleration is zero. But the passenger is accelerating along with the ${ride1}, so you have to subtract that motion.`, more: 'Drop something in a vehicle moving at a steady speed and it falls straight down next to you. When the speed changes, it lands in a different place.' },
      { text: num(10), val: 10, mistake: 'm-mix-directions', short: 'This is the downward part, not the horizontal part.', why: `$10${U}$ is the acceleration from gravity, which points straight down. The question asks for the horizontal part.`, more: 'Keep two separate lists, one for horizontal and one for vertical. Gravity belongs only on the vertical list.' },
      { text: num(tot), val: tot, mistake: 'm-frame-total', short: 'This is the whole slanted acceleration, not its horizontal part.', why: `$\\sqrt{10^2 + ${f3(a)}^2} = ${f3(tot)}${U}$ combines both parts. The question asks only for the horizontal part, which is $${f3(a)}${U}$.`, more: 'The whole arrow is always longer than either of its parts. Check which part the question wants.' },
    ];
    return {
      idea: 'A vehicle that speeds up sideways changes only the sideways motion you see, never the falling part.',
      simple: 'Drop a toy in a car that is speeding up. It falls just as quickly as at home. But it lands a little behind where you dropped it.',
      concepts: ['m-acceleration', 'm-velocity', 'm-freefall', 'm-relative-accel'],
      figure: g({ item: It }, `A ${ride1} moving to the right. An arrow shows its acceleration of ${f3(a)} m/s² pointing to the ${dir > 0 ? 'right, so it speeds up' : 'left, so it slows down'}. ${item[0].toUpperCase()}${item.slice(1)} has just been dropped inside.`),
      stem: `A ${ride1} rolls along a level road. A passenger drops ${item}, and just then the ${ride1} ${does} at $a = ${f3(a)}${U}$, as shown. ${p.o === 0 ? 'While they fall' : 'While it falls'}, what is the size of the ${down ? 'vertical' : 'horizontal'} acceleration that the passenger sees? Use $g = 10${U}$ and ignore air.`.replace('level road', /train|subway/.test(ride1) ? 'level track' : 'level road'),
      hint: 'Think about the horizontal and vertical directions separately. Which one does the vehicle affect?',
      ...ordered(choices),
      steps: [
        { title: 'Start with someone standing outside.', text: `After the drop, only gravity acts on ${it}. From outside, the acceleration is $10${U}$ straight down, with nothing sideways.`, figure: g({ arrows: [dn], item: It }, 'Seen from outside, only the downward acceleration.') },
        { title: 'Subtract the acceleration of the vehicle.', text: `The passenger accelerates at $${f3(a)}${U}$ ${dir > 0 ? 'forward' : 'backward'}. So the passenger sees an extra $${f3(a)}${U}$ ${dir > 0 ? 'backward' : 'forward'}.`, figure: g({ arrows: [dn, ac], path: 'inside' }, 'Seen from inside, a downward arrow and a sideways arrow, and a slanted path.') },
        { title: 'Pick out the part you were asked for.', text: `The vertical part is $10${U}$ and the horizontal part is $${f3(a)}${U}$. Here you need the ${down ? 'vertical' : 'horizontal'} one.`, figure: null },
      ],
      mistakes: [down ? { id: 'm-frame-adds', text: '**Sideways does not mix with down.** Keep the two directions apart.' } : { id: 'm-frame-none', text: '**The viewer is accelerating too.** Subtract that.' }, { id: 'm-frame-total', text: '**One part or the whole arrow?** Read the question again.' }],
      more: `Seen from inside, the path is a straight slanted line, because both parts start from zero and stay constant. It lands $\\frac{${f3(a)}}{10}$ of the drop height to the ${dir > 0 ? 'back' : 'front'}.`,
    };
  },
};

export const MECH_L1_AP = [twoTimes, flatSpot, gap, chute];
export const MECH_L2_AP = [minus, video, drones, jets, ride];
