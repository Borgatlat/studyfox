// AP Physics C: Mechanics question templates for lesson 21 (height, slope or area?). They mix graphs from Units 2 to 6, so each one carries the
// official topic of its graph. Same shape as js/content/em/templates.js, with the full explanation. All of these are StudyFox's own
// questions. What every slope and area means is in graphs.js. Only graphs that the exam really uses get a question: the list and the
// reason are in docs/courses/AP_PHYSICS_C_MECH.md ("Graphs"). DOM-free.
import { pick } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { C, withIdeas } from './unit2.js';
import { W } from './unit3.js';
import { mixed } from './unit5-twostep.js';

const plot = (params, alt) => F('plot', params, alt);
/** The rise-over-run triangle between two points, as an extra curve for a plot. */
const tri = (a, b) => ({ pts: [a, [b[0], a[1]], b], cls: 'qf-pos' });
/** A grid step that gives about five lines up to this value. */
const gap = (v) => [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].find((s) => v / s <= 6.01) || 100;
const upTo = (v) => { const s = gap(v); return [0, +(Math.ceil(v / s - 1e-9) * s).toFixed(6), s]; };
const num = (x, u) => (u ? `$${f3(x)}$ ${u}` : `$${f3(x)}$`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ===== 1. What does an area stand for? ============================================================================
const WAVES = [[[0, 1], [1.5, 3.4], [4, 1.6]], [[0, 3.4], [2, 2.4], [4, 0.8]], [[0, 0], [1, 1.6], [3, 3.2], [4, 3.4]]];
const AREAS = [
  { who: ['a sled', 'a go-kart', 'a toy boat'], y: 'net force', yl: 'F', xl: 't', x: 'time', right: 'change in momentum', twin: 'change in kinetic energy', other: 'position', rate: 'force', end: 'momentum', law: '\\int F\\,dt = \\Delta p', u: 'N·s = kg·m/s', bit: 'A short push $F\\,dt$ adds a little momentum $dp$.' },
  { who: ['a sled', 'a go-kart', 'a toy boat'], y: 'net force', yl: 'F', xl: 'x', x: 'position', right: 'change in kinetic energy', twin: 'change in momentum', other: 'time', rate: 'force', end: 'kinetic energy', law: '\\int F\\,dx = \\Delta K', u: 'N·m = J', bit: 'A short step $F\\,dx$ adds a little kinetic energy $dK$.' },
  { who: ['a flywheel', 'a ceiling fan', 'a turntable'], y: 'net torque', yl: 'τ', xl: 't', x: 'time', right: 'change in angular momentum', twin: 'change in kinetic energy', other: 'angle', rate: 'torque', end: 'angular momentum', law: '\\int\\tau\\,dt = \\Delta L', u: 'N·m·s', bit: 'A short twist $\\tau\\,dt$ adds a little angular momentum $dL$.' },
];
const areaQ = {
  id: 'mech-l21-area', ref: null, lesson: 21, unit: 6, topic: '6.3', concept: 'What an area under a graph means', difficulty: 2, format: 'statement',
  gold: { k: 0, o: 0, w: 0 },
  params: (r) => ({ k: pick(r, [0, 1, 2]), o: pick(r, [0, 1, 2]), w: pick(r, [0, 1, 2]) }),
  solve: () => 'right',
  traps: () => ({ 'm-gr-twin': ['twin'], 'm-gr-slope-for-area': ['rate'], 'm-gr-start': ['end'] }),
  make(p) {
    const a = AREAS[p.k], who = a.who[p.o], the = who.replace(/^an? /, 'the '), pts = WAVES[p.w], g = (more, alt) => plot({ x: [0, 4, 1], y: [0, 4, 1], xl: a.xl, yl: a.yl, blank: true, curves: [{ pts }], ...more }, alt);
    const all = g({ shade: [pts] }, `${cap(a.y)} against ${a.x}. The area below the line is shaded.`);
    return {
      idea: 'An area adds up height times width. So multiply the two units, and you can see what the area is.',
      simple: 'You earn money every hour. Some hours pay more than others. Multiply the pay by the hours, add it all up, and you know how much you earned. An area does the same.',
      concepts: ['m-integral', 'm-slope', p.k < 2 ? 'm-force' : 'm-torque', 'm-momentum', 'm-ke', ...(p.k < 2 ? [] : ['m-angmom'])],
      figure: all,
      stem: `A sensor follows ${who}. It plots the ${a.y} $${a.yl === 'τ' ? '\\tau' : a.yl}$ against the ${a.x} $${a.xl}$, as drawn here. What does the shaded area stand for?`,
      hint: `Multiply the unit on the upright axis by the unit on the level axis.`,
      ...mixed([
        C(`The ${a.right} of ${the}`, 'right', null, 'Height times width gives exactly this.', `Right. Each thin strip is a ${a.rate} times a bit of ${a.x}. Add up all the strips and you get $${a.law}$.`, `The units agree: ${a.u}. If you ever forget a rule like this one, the units bring it back.`),
        C(`The ${a.twin} of ${the}`, 'twin', 'm-gr-twin', `This would need ${a.other} on the level axis.`, `The graph would look just the same, but the level axis would have to be ${a.other}. Here it is ${a.x}. So read the name of the level axis before you use an area.`, `Both rules add up the same ${a.rate}. One adds it up over time and the other one adds it up along the way. They give two different things, with two different units.`),
        C(`How quickly the ${a.rate} on ${the} changes`, 'rate', 'm-gr-slope-for-area', 'That is the slope, not the area.', `How quickly something changes is always a slope: rise over run. The shaded part is not about steepness. It is height times width.`, `A level line has no slope at all, but it has plenty of area below it. So the two can never mean the same thing.`),
        C(`The ${a.end} of ${the} at the end`, 'end', 'm-gr-start', 'The area is only the change, not the final value.', `The area tells how much the ${a.end} grew. ${cap(the)} may have had some already at the start, and the graph does not show that.`, `It is like a bank account. The area is what you paid in. To know the balance, you also need the amount that was there before.`),
      ]),
      steps: [
        W('Read both axes.', `The upright axis is the ${a.y}. The level axis is the ${a.x}.`, 'The same curve can mean very different things. Only the names of the axes tell you which graph it is.', g({}, `${cap(a.y)} against ${a.x}, with nothing shaded.`)),
        W('Look at one thin strip.', a.bit, `A strip is as tall as the ${a.rate} and as wide as a small bit of ${a.x}. Its area is the two multiplied.`, g({ shade: [[[2, at(pts, 2)], [2.3, at(pts, 2.3)]]] }, 'One thin strip below the curve is shaded.')),
        W('Add up all the strips.', `$${a.law}$`, 'All the small changes together make the whole change. That is what an integral does, and on a graph it is the area.', all),
        W('Check the units.', `Multiply the units of the two axes: ${a.u}. That is the unit of the ${a.right}.`, 'Units cannot lie. If the units do not fit, the meaning is wrong too.', g({ shade: [pts], marks: [[1.7, 0.7, 'height × width']] }, 'The shaded area with the words height times width.')),
      ],
      check: `Think of the simplest case, a steady ${a.rate}. The area is a rectangle, so it is the ${a.rate} times the ${a.x}. That is the first formula you learned for the ${a.right}.`,
      see: { kind: 'graph-pair', params: { pair: ['p-F', 'K-F', 'L-tau'][p.k], shape: 'rise', u: 2 }, say: 'Drag the point. The shaded area on one graph is the height that the other graph gains.' },
      mistakes: [{ id: 'm-gr-twin', text: '**Read the level axis first.** Time and distance give two different areas.' }, { id: 'm-gr-start', text: '**An area is a change.** Add what was there at the start.' }],
      more: 'This works for every graph in physics. Slope: divide the units. Area: multiply the units. Then ask which quantity has that unit.',
    };
  },
};
/** The height of a line through these points at x. */
function at(pts, x) { const i = Math.max(1, pts.findIndex((q) => q[0] >= x)), [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); }

// ===== 2. What does a slope stand for? ============================================================================
const SLOPES = [
  { who: ['a cart', 'a skater', 'a model train'], y: 'momentum', yl: 'p', xl: 't', x: 'time', right: 'net force', mass: 'acceleration', by: 'mass', total: 'distance covered so far', law: '\\frac{dp}{dt} = F_{net}', u: '(kg·m/s) ÷ s = N', more: 'the area divided by the mass', ids: ['m-momentum', 'm-acceleration'] },
  { who: ['a wheel', 'a fan', 'a spinning platform'], y: 'angular momentum', yl: 'L', xl: 't', x: 'time', right: 'net torque', mass: 'angular acceleration', by: 'rotational inertia', total: 'angle turned so far', law: '\\frac{dL}{dt} = \\tau_{net}', u: '(N·m·s) ÷ s = N·m', more: 'the area divided by the rotational inertia', ids: ['m-angmom', 'm-torque', 'm-inertia', 'm-alpha'] },
  { who: ['a cart', 'a skater', 'a model train'], y: 'kinetic energy', yl: 'K', xl: 'x', x: 'position', right: 'net force', mass: 'acceleration', by: 'mass', total: 'work done so far', law: '\\frac{dK}{dx} = F_{net}', u: 'J ÷ m = N', more: 'the height gained since the start', ids: ['m-ke', 'm-acceleration', 'm-work'] },
];
const BENDS = [(u) => 0.6 + 0.17 * u * u, (u) => 0.4 + 1.55 * Math.sqrt(u), (u) => 3.5 - 0.15 * u * u];
const bend = (f) => Array.from({ length: 21 }, (_, i) => [i / 5, +f(i / 5).toFixed(3)]);
const slopeQ = {
  id: 'mech-l21-slope', ref: null, lesson: 21, unit: 6, topic: '6.3', concept: 'What the slope of a graph means', difficulty: 2, format: 'statement',
  gold: { k: 0, o: 0, w: 0 },
  params: (r) => ({ k: pick(r, [0, 1, 2]), o: pick(r, [0, 1, 2]), w: pick(r, [0, 1, 2]) }),
  solve: () => 'right',
  traps: () => ({ 'm-gr-height': ['height'], 'm-gr-mass': ['mass'], 'm-gr-total': ['total'] }),
  make(p) {
    const s = SLOPES[p.k], who = s.who[p.o], the = who.replace(/^an? /, 'the '), f = BENDS[p.w], q = 2.4, m = (f(q + 0.01) - f(q - 0.01)) / 0.02, tan = [[q - 1.3, f(q) - 1.3 * m], [q + 1.3, f(q) + 1.3 * m]], when = s.x === 'time' ? 'moment' : 'place';
    const g = (more, alt) => plot({ x: [0, 4, 1], y: [0, 4, 1], xl: s.xl, yl: s.yl, blank: true, ...more, curves: [{ pts: bend(f) }, ...(more.curves || [])] }, alt), main = g({ curves: [{ pts: tan, cls: 'qf-pos' }], marks: [[q, f(q), 'P', p.w === 2 ? 'start' : 'end']] }, `${cap(s.y)} against ${s.x}, a curved line. A straight line touches it at the point P.`);
    return {
      idea: 'A slope divides the rise by the run. So divide the two units, and you can see what the slope is.',
      simple: 'Watch a bathtub fill up. The water level is one thing. How fast the level climbs is another thing, and it tells you how far the tap is open. The slope is that second thing.',
      concepts: ['m-slope', 'm-derivative', p.k === 1 ? 'm-torque' : 'm-force', ...s.ids],
      figure: main,
      stem: `The graph shows the ${s.y} $${s.yl}$ of ${who} as a function of ${s.x} $${s.xl === 'θ' ? '\\theta' : s.xl}$. The straight line touches the curve at the point $P$. What does the slope of the straight line tell you about ${the} at $P$?`,
      hint: 'Divide the unit on the upright axis by the unit on the level axis.',
      ...mixed([
        C(`The ${s.right} on it`, 'right', null, 'Rise over run gives exactly this.', `Right. The slope says how quickly the ${s.y} changes with ${s.x}, and $${s.law}$.`, `The units agree: ${s.u}. A steep spot means a large ${s.right}, and a downhill spot means that it points backward.`),
        C(`Its ${s.y}`, 'height', 'm-gr-height', 'That is the height of the point, not the slope.', `You read the ${s.y} straight from the upright axis, with no slope at all. The slope tells how quickly it changes there.`, `Think of a hill. The height tells how far up you are. The slope tells how hard it is to climb right there.`),
        C(`Its ${s.mass}`, 'mass', 'm-gr-mass', `This is one step too far. You would still have to divide by the ${s.by}.`, `The slope is the ${s.right}. Only when you divide that by the ${s.by} do you get the ${s.mass}.`, `The graph of a heavy object and of a light one can look the same. Then the ${s.right} is the same too, but the ${s.mass} is not.`),
        C(`The ${s.total}`, 'total', 'm-gr-total', 'That is something that adds up along the way. A slope belongs to one point.', `A total like this one is ${s.more}. A slope does not add anything up. It only says how steep the curve is at $P$.`, `Words like "so far" point to a total. Words like "right now" or "at this ${when}" point to a slope or to a height.`),
      ]),
      steps: [
        W('Read both axes.', `The upright axis is the ${s.y}. The level axis is the ${s.x}.`, 'You cannot say what a slope means before you know what is on both axes.', g({}, `${cap(s.y)} against ${s.x}.`)),
        W('Say what the slope is.', `Slope is rise over run. Here that is a change in ${s.y} divided by a change in ${s.x}.`, 'The straight line has the same steepness as the curve at that one point. So its slope is the derivative there.', g({ curves: [{ pts: tan, cls: 'qf-pos' }, tri(...tan)], marks: [[q, f(q), 'P', p.w === 2 ? 'start' : 'end']] }, 'A triangle below the straight line shows the rise and the run.')),
        W('Find the law with that fraction.', `$${s.law}$`, `The ${s.right} is the thing that makes the ${s.y} change. So how quickly it changes shows how big the ${s.right} is.`, main),
        W('Check the units.', `Divide the units of the two axes: ${s.u}. That is the unit of the ${s.right}.`, 'If the units fit, you most likely have the right meaning. If they do not fit, you surely have the wrong one.', g({ curves: [{ pts: tan, cls: 'qf-pos' }, tri(...tan)] }, 'The triangle of rise and run again.')),
      ],
      check: `Think of a flat part of the graph. There the ${s.y} does not change, so nothing pushes or twists overall. The slope is zero and the ${s.right} is zero. It fits.`,
      see: { kind: 'graph-pair', params: { pair: ['p-F', 'L-tau', 'K-F'][p.k], shape: 'fall', u: 2 }, say: 'Drag the point. The slope of the lower graph is always the height of the upper one.' },
      mistakes: [{ id: 'm-gr-height', text: '**High is not steep.** The height is what is there now. The slope is how quickly it changes.' }, { id: 'm-gr-mass', text: `**Stop at the right place.** The slope is the ${s.right}, not the ${s.mass}.` }],
      more: 'On a curved graph the slope is different at every point. That is why a line that touches the curve is drawn at the one point you care about.',
    };
  },
};

// ===== 3. Kinetic energy against position =========================================================================
const RIDERS = [['hockey puck', 'puck'], ['shopping cart', 'cart'], ['curling stone', 'stone']];
const energyX = {
  id: 'mech-l21-kx', ref: null, lesson: 21, unit: 3, topic: '3.2', concept: 'Net force from a kinetic energy graph', difficulty: 3, format: 'number with units',
  gold: { a: 2, b: 14, x1: 2, x2: 6, o: 0 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 5, 6, 10]), b: pick(r, [8, 10, 12, 14, 16, 18, 20, 24]), x1: pick(r, [1, 2, 3]), x2: pick(r, [4, 5, 6, 7, 8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.b - p.a >= 4 && (p.x1 + p.x2) % 2 === 0 && p.x2 - p.x1 >= 2 && Number.isInteger((p.b - p.a) * 2 / (p.x2 - p.x1)) && distinct([energyX.solve(p), ...Object.values(energyX.traps(p)).flat()]),
  solve: (p) => (p.b - p.a) / (p.x2 - p.x1),
  traps: (p) => { const m = (p.x1 + p.x2) / 2, K = (p.a + p.b) / 2; return { 'm-gr-origin': [K / m], 'm-gr-height': [K], 'm-gr-upside': [(p.x2 - p.x1) / (p.b - p.a)] }; },
  make(p) {
    const { a, b, x1, x2 } = p, [full, it] = RIDERS[p.o], m = (x1 + x2) / 2, K = (a + b) / 2, s = energyX.solve(p), end = x2 + (x2 < 8 ? 1 : 0), pts = [[0, a], [x1, a], [x2, b]];
    const g = (more, alt) => plot({ x: [0, end, 1], y: upTo(b), xl: 'x (m)', yl: 'K (J)', ...more, curves: [{ pts }, ...(more.curves || [])] }, alt), main = g({ dots: [[x1, a], [x2, b]] }, `Kinetic energy against position. It stays at ${a} joules up to ${x1} meters. Then it rises in a straight line to ${b} joules at ${x2} meters.`);
    return {
      idea: 'Work changes kinetic energy. So how quickly the energy grows along the path is the net force.',
      simple: 'Push a cart down a hall. Every step you take adds some energy. If each step adds a lot, you push hard. If a step adds nothing, nobody pushes.',
      concepts: ['m-ke', 'm-slope', 'm-work', 'm-force', 'm-derivative'],
      figure: main,
      stem: `A ${full} moves along a straight line. Its kinetic energy $K$ is plotted here against its position $x$. How large is the net force on the ${it} at $x = ${m}$ m?`,
      hint: 'Work is force times distance. So which number on this graph is energy divided by distance?',
      ...mixed([
        C(num(s, 'N'), s, null, 'The rise divided by the run of that straight part.', `Right. The net force is the slope: $\\frac{${b} - ${a}}{${x2} - ${x1}} = \\frac{${b - a}}{${x2 - x1}} = ${f3(s)}$ N.`, `The slope is the same along that whole straight part. So the force is $${f3(s)}$ N everywhere between $${x1}$ m and $${x2}$ m.`),
        C(num(K / m, 'N'), K / m, 'm-gr-origin', 'This divides the height by the position, as if the line started at zero.', `At $${m}$ m the graph reads $${f3(K)}$ J, and $\\frac{${f3(K)}}{${m}} = ${f3(K / m)}$. But the ${it} already had $${a}$ J at the start. Only the **change** in energy comes from the force.`, 'Dividing one height by one position works only for a straight line through the corner of the graph. Always use two points on the line.'),
        C(num(K, 'N'), K, 'm-gr-height', 'This is the height of the graph there. That is an energy, not a force.', `The graph does read $${f3(K)}$ there, but in joules. It tells how much energy the ${it} has, not how hard something pushes.`, `On the flat part it also has energy, but there is no net force at all. So the height cannot be the force.`),
        C(num(1 / s, 'N'), 1 / s, 'm-gr-upside', 'This is the fraction upside down: run over rise.', `$\\frac{${x2 - x1}}{${b - a}} = ${f3(1 / s)}$ has the unit meters per joule. A force needs joules per meter.`, 'Rise goes on top: the upright axis first, then the level axis. Writing the units into the fraction shows a flip at once.'),
      ]),
      steps: [
        W('Link the graph to the force.', 'The net work is the change in kinetic energy, so $F\\,\\Delta x = \\Delta K$ and $F = \\frac{\\Delta K}{\\Delta x}$.', 'Change in height over change in position is the slope. So on this graph, the slope is the net force.', main),
        W('Find the right part of the graph.', `$x = ${m}$ m lies between $${x1}$ m and $${x2}$ m, on the slanted part.`, `Each straight part has its own slope. The flat part before $${x1}$ m says nothing about the force here.`, g({ marks: [[m, K, 'here', 'end']] }, `A dot marks the point at ${m} meters on the slanted part.`)),
        W('Take two points and divide.', `$F = \\frac{${b}\\ \\text{J} - ${a}\\ \\text{J}}{${x2}\\ \\text{m} - ${x1}\\ \\text{m}} = ${f3(s)}$ N`, 'The two ends of the straight part are easy to read. Points far apart also make reading errors smaller.', g({ curves: [tri([x1, a], [x2, b])] }, `A triangle shows the rise of ${b - a} joules and the run of ${x2 - x1} meters.`)),
        W('Say which way it points.', 'The graph goes up, so the energy grows. The net force points the same way the object moves.', 'A force along the motion adds energy. If the graph went down, the force would point against the motion.', g({ curves: [{ pts: [[x1, a], [x2, b]], cls: 'qf-net' }] }, 'The rising part of the graph is drawn in green.')),
      ],
      check: `Work backward. A force of $${f3(s)}$ N over $${x2 - x1}$ m gives $${b - a}$ J. Add the $${a}$ J from the start, and you get $${b}$ J. That is what the graph shows.`,
      see: { kind: 'graph-pair', params: { pair: 'K-F', shape: 'rise', u: 2 }, say: 'The lower graph is the kinetic energy. Watch its slope while the net force on the upper graph changes.' },
      mistakes: [{ id: 'm-gr-height', text: '**Much energy is not much force.** A flat line high up means no net force.' }, { id: 'm-gr-origin', text: '**Use two points on the line.** One point is enough only if the line starts at zero.' }],
      more: 'Potential energy works almost the same way, but with a minus sign: $F = -\\frac{dU}{dx}$. The energy that one gains, the other one loses.',
    };
  },
};

// ===== 4. Spring force against length =============================================================================
const PULLS = [['student', 'a spring'], ['engineer', 'a spring from a bicycle seat'], ['student', 'a spring from a toy']];
const springQ = {
  id: 'mech-l21-spring', ref: null, lesson: 21, unit: 2, topic: '2.8', concept: 'Spring constant from a graph', difficulty: 3, format: 'number with units',
  gold: { L: 10, d: 4, F: 12, o: 0 },
  params: (r) => ({ L: pick(r, [5, 8, 10, 12, 15, 20]), d: pick(r, [2, 4, 5, 6, 8, 10]), F: pick(r, [4, 6, 8, 10, 12, 16, 20]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => Number.isInteger((100 * p.F) / p.d) && (p.L + p.d) % 2 === 0 && distinct([springQ.solve(p), ...Object.values(springQ.traps(p)).flat()]),
  solve: (p) => p.F / (p.d / 100),
  traps: (p) => ({ 'm-gr-cm': [p.F / p.d], 'm-gr-origin': [p.F / ((p.L + p.d) / 100)], 'm-gr-upside': [p.d / 100 / p.F] }),
  make(p) {
    const { L, d, F: T } = p, [who, what] = PULLS[p.o], k = springQ.solve(p), e = L + d, [, X, step] = upTo(e), g = (more, alt) => plot({ x: [0, X, step], y: upTo(T), xl: 'length (cm)', yl: 'F (N)', ...more, curves: [{ pts: [[L, 0], [e, T]] }, ...(more.curves || [])] }, alt);
    const main = g({ dots: [[L, 0], [e, T]] }, `Pull against the length of the spring. The line starts at ${L} centimeters with no pull and reaches ${T} newtons at ${e} centimeters.`);
    return {
      idea: 'The spring constant says how much more pull each extra meter needs. That is the slope of the line.',
      simple: 'Pull on a soft spring and it gets long easily. A stiff one fights back right away. On the graph, the stiff spring makes a steep line and the soft one a lazy line.',
      concepts: ['m-spring', 'm-slope'],
      figure: main,
      stem: `A ${who} pulls on ${what} and measures the length of the whole spring each time. The graph shows the pull $F$ as a function of this length. The line starts at $${L}$ cm and reaches $${T}$ N at $${e}$ cm. What is the spring constant?`,
      hint: 'With no pull, the spring is already this long. How much longer does it get?',
      ...mixed([
        C(num(k, 'N/m'), k, null, 'The pull divided by the extra length, in meters.', `Right. The spring gets $${d}$ cm $= ${f3(d / 100)}$ m longer, so the slope is $\\frac{${T}}{${f3(d / 100)}} = ${f3(k)}$ N/m.`, `It does not matter that the line starts at $${L}$ cm. That only moves the line to the side. Its steepness stays the same.`),
        C(num(T / d, 'N/m'), T / d, 'm-gr-cm', 'This forgets to change centimeters to meters.', `$\\frac{${T}}{${d}} = ${f3(T / d)}$ is right in newtons per **centimeter**. The question wants newtons per meter, and a meter is a hundred times as long.`, 'Always look at the unit on the axis before you read a slope. Many graphs use centimeters or milliseconds just to catch this.'),
        C(num(T / (e / 100), 'N/m'), T / (e / 100), 'm-gr-origin', 'This uses the whole length, but the spring was not at zero at the start.', `$${e}$ cm is the whole spring. It was $${L}$ cm long before anybody pulled. Only the stretch of $${d}$ cm belongs to the pull of $${T}$ N.`, 'A slope is a change over a change. Dividing one height by one position works only if the line goes through the corner of the graph.'),
        C(num(d / 100 / T, 'N/m'), d / 100 / T, 'm-gr-upside', 'This is the fraction upside down: stretch over pull.', `$\\frac{${f3(d / 100)}}{${T}} = ${f3(d / 100 / T)}$ has the unit meters per newton. It tells how far the spring gives way for each newton.`, 'Some graphs have the stretch on the upright axis. Then the slope really is one divided by the spring constant. So check which axis is which.'),
      ]),
      steps: [
        W('See where the line starts.', `With no pull, the spring is $${L}$ cm long. That is its relaxed length.`, 'The spring law counts the stretch from the relaxed length. The graph shows the whole length, so the line does not start at zero.', g({ marks: [[L, 0, 'relaxed', 'end', true]] }, `A dot marks the start of the line at ${L} centimeters.`)),
        W('Find the rise and the run.', `Rise: $${T}$ N. Run: $${e} - ${L} = ${d}$ cm.`, 'Take the two ends of the line. The run is how much longer the spring gets, and the rise is the pull it takes.', g({ curves: [tri([L, 0], [e, T])] }, `A triangle shows the run of ${d} centimeters and the rise of ${T} newtons.`)),
        W('Change to meters.', `$${d}$ cm $= ${f3(d / 100)}$ m`, 'The spring constant is in newtons per meter. One centimeter is only one hundredth of a meter.', g({ curves: [{ pts: [[L, 0], [e, 0]], cls: 'qf-pos' }] }, 'The run is drawn along the level axis.')),
        W('Divide.', `$k = \\frac{${T}\\ \\text{N}}{${f3(d / 100)}\\ \\text{m}} = ${f3(k)}$ N/m`, 'In $F = k\\,\\Delta x$, the spring constant is the number in front of the stretch. On a straight-line graph, that number is the slope.', main),
      ],
      check: `Test it: stretch the spring by $${f3(d / 100)}$ m. The pull is $${f3(k)} \\times ${f3(d / 100)} = ${T}$ N, just as in the graph.`,
      mistakes: [{ id: 'm-gr-origin', text: '**Length is not stretch.** Take away the relaxed length first.' }, { id: 'm-gr-cm', text: '**Watch the unit on the axis.** Centimeters make the answer a hundred times too small.' }],
      more: 'The area below this line has a meaning too. It is the energy stored in the spring, a triangle of half the pull times the stretch.',
    };
  },
};

// ===== 5. Power against time ======================================================================================
const MOTORS = [['An electric scooter', 'scooter'], ['A winch', 'winch'], ['An electric boat motor', 'motor']];
const powerQ = {
  id: 'mech-l21-power', ref: null, lesson: 21, unit: 3, topic: '3.5', concept: 'Work from a power graph', difficulty: 3, format: 'number with units',
  gold: { P: 200, a: 2, b: 6, o: 0 },
  params: (r) => ({ P: pick(r, [60, 80, 100, 120, 150, 200, 240, 300, 400]), a: pick(r, [1, 2, 3, 4]), b: pick(r, [4, 5, 6, 7, 8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.b > p.a + 1 && distinct([powerQ.solve(p), ...Object.values(powerQ.traps(p)).flat()]),
  solve: (p) => p.P * p.a + (p.P * (p.b - p.a)) / 2,
  traps: (p) => ({ 'm-gr-box': [p.P * p.b], 'm-gr-part': [p.P * p.a], 'm-gr-slope-for-area': [p.P / (p.b - p.a)] }),
  make(p) {
    const { P, a, b } = p, [full, it] = MOTORS[p.o], w = powerQ.solve(p), box = P * a, t = (P * (b - a)) / 2, pts = [[0, P], [a, P], [b, 0]], N = (x) => num(x, 'J');
    const g = (more, alt) => plot({ x: [0, b, 1], y: upTo(P), xl: 't (s)', yl: 'P (W)', ...more, curves: [{ pts }, ...(more.curves || [])] }, alt), main = g({}, `Power against time. It stays at ${P} watts until ${a} seconds. Then it falls in a straight line to zero at ${b} seconds.`);
    return {
      idea: 'Power is energy per second. So power times time, the area under the line, is the energy.',
      simple: 'A tap fills a bucket. How open the tap is tells how much water comes each second. To know how full the bucket is, add up the water of every second. Power is the tap, and work is the bucket.',
      concepts: ['m-power', 'm-work', 'm-integral', 'm-slope'],
      figure: main,
      stem: `${full} is switched off slowly. The graph shows the power $P$ that the ${it} supplies as a function of time $t$. How much work does the ${it} do from $t = 0$ to $t = ${b}$ s?`,
      hint: 'A watt is a joule for each second. What do you get when you multiply watts by seconds?',
      ...mixed([
        C(N(w), w, null, 'The rectangle plus the triangle below the line.', `Right. The work is the area: $(${P})(${a}) + \\frac{1}{2}(${P})(${b - a}) = ${box} + ${f3(t)} = ${f3(w)}$ J.`, `The units agree: a watt times a second is a joule. Work is $\\int P\\,dt$, and on a graph that is the area.`),
        C(N(P * b), P * b, 'm-gr-box', `This counts the full power for all $${b}$ seconds.`.replace(/\$/g, ''), `$(${P})(${b}) = ${f3(P * b)}$ J would be right if the power stayed at $${P}$ W the whole time. But after $${a}$ s it gets weaker and weaker.`, 'Draw the rectangle for the full power. Its top right corner sticks out above the line. That part was never supplied.'),
        C(N(box), box, 'm-gr-part', 'This counts only the part with the steady power.', `$(${P})(${a}) = ${box}$ J is the work in the first $${a}$ s. After that the ${it} still supplies some power, so it still does some work.`, 'A line that falls is not a line at zero. The work stops growing only when the power reaches zero.'),
        C(N(P / (b - a)), P / (b - a), 'm-gr-slope-for-area', 'This is the steepness of the falling part, not the area.', `$\\frac{${P}}{${b - a}} = ${f3(P / (b - a))}$ has the unit watts per second. It tells how quickly the power drops, and nothing about the work.`, 'Divide and you get a slope. Multiply and you get an area. The unit you want tells you which one to use.'),
      ]),
      steps: [
        W('Decide: slope or area?', 'The question wants joules. A watt times a second is a joule, so multiply. That means area.', 'The slope would give watts per second, which is not work. The units make the choice for you.', main),
        W('Cut the area into simple shapes.', `A rectangle up to $${a}$ s, and a triangle from $${a}$ s to $${b}$ s.`, 'You know the area of a rectangle and of a triangle by heart. So cut where the line changes direction.', g({ shade: [[[0, P], [a, P]]], curves: [{ pts: [[a, 0], [a, P]], cls: 'qf-pos', dash: true }] }, 'The rectangle is shaded, and a dashed line shows the cut.')),
        W('Work out each piece.', `Rectangle: $(${P})(${a}) = ${box}$ J. Triangle: $\\frac{1}{2}(${P})(${b - a}) = ${f3(t)}$ J.`, 'A triangle is half of a rectangle. While the power falls evenly to zero, its average is half of the starting power.', g({ shade: [[[a, P], [b, 0]]] }, 'The triangle is shaded.')),
        W('Add them.', `$W = ${box} + ${f3(t)} = ${f3(w)}$ J`, 'Work adds up over time. Every bit of area counts, also where the power is already small.', g({ shade: [pts] }, 'The whole area below the line is shaded.')),
      ],
      check: `The answer has to be more than the first part alone, $${box}$ J. And it has to be less than full power all the time, $${f3(P * b)}$ J. It lies in between.`,
      see: { kind: 'graph-pair', params: { pair: 'W-P', shape: 'fall', u: 2 }, say: 'The upper graph is the power and the lower one is the work. The work grows as long as there is any power.' },
      mistakes: [{ id: 'm-gr-slope-for-area', text: '**Which one fits the unit?** Joules come from watts times seconds.' }, { id: 'm-gr-box', text: '**A falling line has less area.** Use a triangle where the line slants.' }],
      more: 'Backward it is a slope: if you have a graph of work against time, its slope is the power. The two graphs always belong together.',
    };
  },
};

// ===== 6. When is the momentum the greatest? =====================================================================
const MOVERS = [['toy car', 'car'], ['small robot', 'robot'], ['model train', 'train']];
const mostQ = {
  id: 'mech-l21-most', ref: null, lesson: 21, unit: 4, topic: '4.2', concept: 'When the momentum is greatest', difficulty: 3, format: 'which time',
  gold: { t: [2, 5, 7, 8], a: 6, b: 4, o: 0 },
  params: (r) => ({ t: pick(r, [[1, 4, 6, 7], [2, 4, 6, 8], [1, 5, 6, 8], [3, 5, 6, 7], [2, 6, 7, 8], [3, 6, 7, 9], [2, 5, 6, 8]]), a: pick(r, [4, 6, 8, 10]), b: pick(r, [2, 3, 4]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.b < p.a,
  solve: (p) => p.t[1],
  traps: (p) => ({ 'm-gr-peak': [p.t[0]], 'm-gr-flat': [p.t[2]], 'm-gr-below': [p.t[3]] }),
  make(p) {
    const { t, a, b } = p, [full, it] = MOVERS[p.o], pts = [[0, 0], [t[0], a], [t[1], 0], [t[2], -b], [t[3], 0]], up = pts.slice(0, 3), dn = pts.slice(2), A = (a * t[1]) / 2, D = (b * (t[3] - t[1])) / 2, S = (x) => `$t = ${x}$ s`;
    const g = (more, alt) => plot({ x: [0, t[3], 1], y: [-4, a, 2], xl: 't (s)', yl: 'F (N)', ...more, curves: [{ pts }, ...(more.curves || [])] }, alt), main = g({}, `Net force against time. It rises to ${a} newtons at ${t[0]} seconds, falls through zero at ${t[1]} seconds, reaches minus ${b} newtons at ${t[2]} seconds, and is back at zero at ${t[3]} seconds.`);
    const list = [
      C(S(t[0]), t[0], 'm-gr-peak', 'Here the force is the greatest, but the momentum still grows after that.', `At $${t[0]}$ s the push is at its strongest. After that it gets weaker, but it still pushes forward until $${t[1]}$ s. So the momentum keeps growing.`, 'Think of a swing. Even a small push in the right direction still makes it go faster. Only a push in the other direction slows it down.'),
      C(S(t[1]), t[1], null, 'Up to here every push was forward. After this, the push is backward.', `Right. The momentum grows while the force is positive, up to $${t[1]}$ s. After that the force is negative and takes momentum away.`, `Up to then the area is $${f3(A)}$ N·s. After that, $${f3(D)}$ N·s are taken away again.`),
      C(S(t[2]), t[2], 'm-gr-flat', 'Here the force has its lowest value. That is not the top of the momentum.', `At $${t[2]}$ s the net force points backward and is at its strongest. The ${it} loses momentum here faster than at any other time nearby.`, 'A turning point of the force graph does not show a turning point of the momentum graph. The momentum turns where the **force is zero**.'),
      C(S(t[3]), t[3], 'm-gr-below', 'This counts the part below the axis as a gain, but it is a loss.', `The area below the axis counts as negative. From $${t[1]}$ s to $${t[3]}$ s the ${it} loses $${f3(D)}$ N·s. So it has less momentum at the end than it had before.`, 'Area below the axis is like money that you spend. It does not matter how big the pile looks. It makes the total smaller.'),
    ];
    return {
      idea: 'As long as the net force points forward, the momentum grows. It is greatest when the force crosses zero.',
      simple: 'Pour water into a bucket. At first you pour fast, and then slower, but the bucket still gets fuller. It is fullest at the moment when you stop pouring and the leak takes over.',
      concepts: ['m-momentum', 'm-impulse', 'm-integral', 'm-force'],
      figure: main,
      stem: `A ${full} waits on a straight track, and then its motor starts. The net force $F$ is plotted here against time $t$, with forward as positive. When does the ${it} have the most momentum?`,
      hint: 'Do not look for the highest point. Ask when the force stops adding momentum.',
      choices: list, answer: 1, ordered: true,
      steps: [
        W('Link force and momentum.', 'The area under a graph of force against time is the change in momentum.', 'A force adds a bit of momentum in every small bit of time. Force times time, added up, is the area.', main),
        W('Find where momentum is added.', `From $0$ to $${t[1]}$ s the line is above the axis. The area is $+${f3(A)}$ N·s.`, 'Above the axis the net force points forward. It does not matter whether the line rises or falls there.', g({ shade: [up] }, 'The area above the axis is shaded.')),
        W('Find where it is taken away.', `From $${t[1]}$ s to $${t[3]}$ s the line is below the axis. The area is $-${f3(D)}$ N·s.`, 'Below the axis the net force points backward, against the motion. It slows the object down.', g({ shade: [dn] }, 'The area below the axis is shaded.')),
        W('Pick the moment in between.', `The momentum grows until $${t[1]}$ s and shrinks after that. So it is greatest at $t = ${t[1]}$ s.`, 'Something is at its greatest when it stops growing and starts to shrink. Here that happens when the force changes its sign.', g({ dots: [[t[1], 0]] }, `A dot marks the place where the force crosses zero, at ${t[1]} seconds.`)),
      ],
      check: `Compare the totals. At $${t[1]}$ s the momentum is $${f3(A)}$ kg·m/s. At the end it is only $${f3(A)} - ${f3(D)} = ${f3(A - D)}$ kg·m/s.`,
      see: { kind: 'graph-pair', params: { pair: 'p-F', shape: 'cross', u: 2 }, say: 'Drag the point across the place where the force is zero. The momentum graph is at its top right there.' },
      mistakes: [{ id: 'm-gr-peak', text: '**Biggest push is not biggest momentum.** A weaker push forward still adds more.' }, { id: 'm-gr-below', text: '**Area below the axis is a loss.** Subtract it.' }],
      more: 'You can also say it with slopes. The force is the slope of the momentum graph. At the top of a smooth hill the slope is zero, so the force is zero.',
    };
  },
};

// ===== 7. Which feature gives which answer? ======================================================================
const H = 'height', SL = 'slope', AR = 'area';
const PAIRS = [
  { y: 'velocity', yl: 'v', u: ['m/s', 's'], xl: 't', x: 'time', who: 'a train', a: ['acceleration', SL, 'how quickly the velocity changes'], b: ['displacement', AR, 'velocity times time, added up'], ids: ['m-velocity', 'm-acceleration', 'm-displacement'] },
  { y: 'acceleration', yl: 'a', u: ['m/s²', 's'], xl: 't', x: 'time', who: 'a lift', a: ['acceleration', H, 'the value on the upright axis'], b: ['change in velocity', AR, 'acceleration times time, added up'], ids: ['m-acceleration', 'm-velocity'] },
  { y: 'net force', yl: 'F', u: ['N', 's'], xl: 't', x: 'time', who: 'a golf ball', a: ['net force', H, 'the value on the upright axis'], b: ['change in momentum', AR, 'force times time, added up'], ids: ['m-force', 'm-momentum', 'm-impulse'] },
  { y: 'net force', yl: 'F', u: ['N', 'm'], xl: 'x', x: 'position', who: 'a crate', a: ['net force', H, 'the value on the upright axis'], b: ['change in kinetic energy', AR, 'force times distance, added up'], ids: ['m-force', 'm-ke', 'm-work'] },
  { y: 'kinetic energy', yl: 'K', u: ['J', 'm'], xl: 'x', x: 'position', who: 'a crate', a: ['kinetic energy', H, 'the value on the upright axis'], b: ['net force', SL, 'how quickly the energy changes along the path'], ids: ['m-ke', 'm-force', 'm-work'] },
  { y: 'momentum', yl: 'p', u: ['kg·m/s', 's'], xl: 't', x: 'time', who: 'a hockey player', a: ['momentum', H, 'the value on the upright axis'], b: ['net force', SL, 'how quickly the momentum changes'], ids: ['m-momentum', 'm-force'] },
];
const OPTS = { [SL + AR]: [[AR + SL, 'm-gr-swap'], [H + AR, 'm-gr-height'], [SL + H, 'm-gr-height']], [H + AR]: [[AR + H, 'm-gr-swap'], [H + SL, 'm-gr-slope-for-area'], [SL + AR, 'm-gr-slope-for-height']], [H + SL]: [[SL + H, 'm-gr-swap'], [H + AR, 'm-gr-area-for-slope'], [SL + SL, 'm-gr-slope-for-height']] };
const split = (s) => [H, SL, AR].flatMap((a) => [H, SL, AR].map((b) => [a, b])).find(([a, b]) => a + b === s);
const threeQ = {
  id: 'mech-l21-three', ref: null, lesson: 21, unit: 4, topic: '4.2', concept: 'Choosing height, slope or area', difficulty: 2, format: 'table',
  gold: { k: 0, w: 0, t: 3 },
  params: (r) => ({ k: pick(r, [0, 1, 2, 3, 4, 5]), w: pick(r, [0, 1]), t: pick(r, [2, 3, 4]) }),
  solve: (p) => PAIRS[p.k].a[1] + PAIRS[p.k].b[1],
  traps: (p) => { const out = {}; for (const [v, m] of OPTS[PAIRS[p.k].a[1] + PAIRS[p.k].b[1]]) (out[m] ||= []).push(v); return out; },
  make(p) {
    const q = PAIRS[p.k], t = p.t, [a, b] = [q.a, q.b], P = q.x === 'time' ? `$t = ${t}$ s` : `$x = ${t}$ m`, to = q.x === 'time' ? 'the first' : 'the first', un = q.x === 'time' ? 's' : 'm', key = a[1] + b[1], f = p.w ? (u) => 1 + 0.09 * u * u : (u) => 0.5 + 1.35 * Math.sqrt(u), pts = Array.from({ length: 26 }, (_, i) => [i / 5, +f(i / 5).toFixed(3)]), m = (f(t + 0.01) - f(t - 0.01)) / 0.02;
    const g = (more, alt) => plot({ x: [0, 5, 1], y: [0, 4, 1], xl: `${q.xl} (${q.u[1]})`, yl: `${q.yl} (${q.u[0]})`, ...more, curves: [{ pts }, ...(more.curves || [])] }, alt), show = { [H]: g({ guides: [[t, f(t)]], dots: [[t, f(t)]] }, 'Dashed lines lead from the point to both axes.'), [SL]: g({ curves: [{ pts: [[t - 1.2, f(t) - 1.2 * m], [Math.min(5, t + 1.2), f(t) + Math.min(5 - t, 1.2) * m]], cls: 'qf-pos' }], dots: [[t, f(t)]] }, 'A straight line touches the curve at the point.'), [AR]: g({ shade: [pts.filter((z) => z[0] <= t)] }, 'The area below the curve is shaded up to the point.') };
    const second = b[1] === AR ? `the ${b[0]} over ${to} $${t}$ ${un}` : `the ${b[0]} at ${P}`, text = ([x, y]) => `For the ${a[0]}, use the ${x}. For the ${b[0]}, use the ${y}.`;
    const trick = { [H]: (n) => `The ${n} is on the upright axis itself, so you just read it.`, [SL]: (n) => `The ${n} is a "how quickly" quantity, so it is a slope.`, [AR]: (n) => `The ${n} adds up along the way, so it is an area.` }, unit = { [H]: `${q.u[0]}`, [SL]: `${q.u[0]} divided by ${q.u[1]}`, [AR]: `${q.u[0]} times ${q.u[1]}` };
    const wrong = (v, id) => { const [x, y] = split(v), bad1 = x !== a[1], bad2 = y !== b[1], n = bad1 ? a : b, used = bad1 ? x : y;
      return C(text([x, y]), v, id, bad1 && bad2 ? 'Both answers are wrong here.' : `The ${bad1 ? 'second' : 'first'} part is right, but the ${n[0]} is not the ${used}.`,
        `The ${used} gives ${unit[used]}. But the ${n[0]} is measured in ${unit[n[1]]}. So you need the ${n[1]} for it.`,
        bad1 && bad2 ? `${trick[a[1]](a[0])} ${trick[b[1]](b[0])}` : `${trick[n[1]](n[0])} That is ${n[2]}.`, { cells: [cap(x), cap(y)] }); };
    return {
      idea: 'Every graph holds three facts: how high, how steep, and how much area. Units tell you which one you need.',
      simple: 'Look at a hill. You can ask how high you are. You can ask how steep the path is. And you can ask how much earth lies below you. Those are three different questions about one picture.',
      concepts: ['m-slope', 'm-integral', ...q.ids],
      figure: g({}, `${cap(q.y)} against ${q.x}, a curved line that rises.`),
      stem: `The graph shows the ${q.y} $${q.yl}$ of ${q.who} as a function of ${q.x} $${q.xl}$. You need the ${a[0]} at ${P}, and also ${second}. What do you use for each one: a height, a slope or an area?`,
      hint: 'Write down the unit of each answer. Then compare it with the units on the axes.',
      heads: [cap(a[0]), cap(b[0])],
      ...mixed([
        C(text([a[1], b[1]]), key, null, 'Each one fits the units on the axes.', `Right. The ${a[0]} is ${a[2]}. The ${b[0]} is ${b[2]}.`, `Check the units: the ${a[1]} gives ${unit[a[1]]}, and the ${b[1]} gives ${unit[b[1]]}. Both fit what you want to know.`, { cells: [cap(a[1]), cap(b[1])] }),
        ...OPTS[key].map(([v, id]) => wrong(v, id)),
      ]),
      steps: [
        W('Read both axes and their units.', `Up: the ${q.y} in ${q.u[0]}. Along: the ${q.x} in ${q.u[1]}.`, 'The units decide everything that comes next. So write them down before you do anything else.', g({}, `${cap(q.y)} against ${q.x}.`)),
        W('Find the first one.', trick[a[1]](a[0]), `The ${a[1]} gives ${unit[a[1]]}. That is the unit of the first thing you want.`, show[a[1]]),
        W('Find the second one.', trick[b[1]](b[0]), `The ${b[1]} gives ${unit[b[1]]}. That is the unit of the second thing you want.`, show[b[1]]),
        W('Check with the words.', '"How much is there now" is a height. "How quickly it changes" is a slope. "How much in all" is an area.', 'The words in a question often tell you which one it wants. The units then prove it.', show[b[1]]),
      ],
      check: `Use the units one more time. Height: ${unit[H]}. Slope: ${unit[SL]}. Area: ${unit[AR]}. Only one of the three fits each answer.`,
      see: { kind: 'graph-pair', params: { pair: ['v-a', 'v-a', 'p-F', 'K-F', 'K-F', 'p-F'][p.k], shape: 'rise', u: 2 }, say: 'Look at the height, the slope and the area at the same point. They are three different numbers.' },
      mistakes: [{ id: 'm-gr-height', text: '**Ask what the question wants.** The value now, how quickly it changes, or how much in all?' }, { id: 'm-gr-swap', text: '**Divide for a slope, multiply for an area.** Let the units check you.' }],
      more: 'With a curved graph you draw a line that touches the curve for the slope. For the area you count boxes, or you integrate if you have a formula.',
    };
  },
};

export const MECH_L21 = [threeQ, areaQ, slopeQ, springQ, energyX, powerQ, mostQ].map(withIdeas);
