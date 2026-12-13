// AP Physics C: Mechanics, Unit 1 question templates for lesson 1 (motion with calculus). Lesson 2 is in unit1-vectors.js.
// Same shape as js/content/em/templates.js. Written by StudyFox, not modeled on any exam question. DOM-free.
import { pick, ordered } from '../em/templates.js';
import { curve } from './figures.js';

export const f3 = (x) => String(+x.toPrecision(3));
const num = (x) => (x < 0 ? '-' : '') + f3(Math.abs(x)); // inside math
const term = (c, t, first) => `${c < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(c) === 1 && t ? '' : f3(Math.abs(c))}${t}`;
export const distinct = (vals) => new Set(vals.map((v) => v.toPrecision(3))).size === vals.length;
export const F = (kind, params, alt) => ({ kind, params, alt });
/** A tidy axis [min, max, step] that covers lo..hi with about 4 to 6 steps. */
function axis(lo, hi) {
  const raw = (hi - lo || 1) / 5, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].map((k) => k * p).find((x) => x >= raw - 1e-9);
  return [+(Math.floor(lo / s + 1e-9) * s).toFixed(6), +(Math.ceil(hi / s - 1e-9) * s).toFixed(6), s];
}
const plotOf = (f, t, yl, more = {}) => { const pts = curve(f, 0, t, 24), ys = pts.map((q) => q[1]); return { x: axis(0, t), y: axis(Math.min(0, ...ys), Math.max(0, ...ys)), xl: 't (s)', yl, curves: [{ pts }], ...more }; };
const THINGS = ['toy car', 'robot', 'drone', 'cart', 'model train'];

const derive = {
  id: 'mech-l1-derive', ref: null, lesson: 1, unit: 1, topic: '1.2', concept: 'Acceleration from a position function', difficulty: 1, format: 'number with units',
  gold: { A: 2, B: 3, t: 2, o: 0 },
  params: (r) => ({ A: pick(r, [1, 2, 3, 4]), B: pick(r, [2, 3, 4, 5]), t: pick(r, [2, 3]), o: pick(r, [0, 1, 2, 3, 4]) }),
  valid: (p) => { const { A, B, t } = p; return distinct([6 * A * t - 2 * B, 3 * A * t * t - 2 * B * t, 3 * A * t - 2 * B, 6 * A * t]); },
  solve: (p) => 6 * p.A * p.t - 2 * p.B,
  traps: (p) => ({ 'm-one-derivative': [3 * p.A * p.t ** 2 - 2 * p.B * p.t], 'm-divide-by-t': [3 * p.A * p.t - 2 * p.B], 'm-lost-term': [6 * p.A * p.t] }),
  make(p) {
    const { A, B, t } = p, o = THINGS[p.o], v = 3 * A * t * t - 2 * B * t, a = 6 * A * t - 2 * B;
    const X = `${term(A, 't^3', true)}${term(-B, 't^2')}`, Vt = `${term(3 * A, 't^2', true)}${term(-2 * B, 't')}`, At = `${term(6 * A, 't', true)}${term(-2 * B, '')}`;
    const g = (f, yl, alt) => F('plot', plotOf(f, t + 1, yl), alt);
    const choices = [
      { text: `$${num(a)}\\ \\text{m/s}^2$`, val: a, mistake: null, short: 'Two derivatives of position give acceleration.', why: `Right. $v = ${Vt}$, and then $a = ${At}$. At $t = ${t}$ s that is $${num(a)}\\ \\text{m/s}^2$.`, more: 'Each derivative asks "how fast is this changing?" Position changes at a rate called velocity. Velocity changes at a rate called acceleration.' },
      { text: `$${num(v)}\\ \\text{m/s}^2$`, val: v, mistake: 'm-one-derivative', short: 'This is the velocity, because only one derivative was taken.', why: `One derivative gives $v = ${Vt}$, which is $${num(v)}$ m/s at $t = ${t}$ s. The question asks for acceleration, so differentiate once more.`, more: 'A quick check is the units. Each derivative with respect to time adds one more "per second", from meters to m/s to m/s².' },
      { text: `$${num(v / t)}\\ \\text{m/s}^2$`, val: v / t, mistake: 'm-divide-by-t', short: 'Dividing velocity by time only works for steady acceleration from rest.', why: `This takes the velocity, $${num(v)}$ m/s, and divides it by $${t}$ s. That is an average over the trip. The acceleration here keeps changing, so it needs a derivative.`, more: 'An average speed on a car trip does not tell you what the speedometer says right now. The derivative is the reading right now.' },
      { text: `$${num(6 * A * t)}\\ \\text{m/s}^2$`, val: 6 * A * t, mistake: 'm-lost-term', short: 'The second term still leaves a number behind when you differentiate.', why: `This keeps $${term(6 * A, 't', true)}$ but drops the other term. The derivative of $${term(-2 * B, 't', true)}$ is $${-2 * B}$, not zero.`, more: 'Only a plain number with no t in it disappears. A number times t changes steadily, so its rate of change is that number.' },
    ];
    return {
      idea: 'Differentiate position once to get velocity, and a second time to get acceleration.',
      simple: 'Position tells you where something is. How fast that changes is its velocity. How fast the velocity changes is its acceleration.',
      concepts: ['m-velocity', 'm-acceleration', 'm-derivative'],
      figure: g((x) => A * x ** 3 - B * x * x, 'x (m)', 'A curved graph of position against time.'),
      stem: `A ${o} moves along a straight track. Its position is $x(t) = ${X}$, with $x$ in meters and $t$ in seconds, as graphed. What is its acceleration at $t = ${t}$ s?`,
      hint: 'How many derivatives does it take to get from position to acceleration?',
      ...ordered(choices),
      steps: [
        { title: 'Differentiate position to get velocity.', text: `Bring each power down in front, then lower it by one. $v = \\frac{dx}{dt} = ${Vt}$.`, figure: g((x) => 3 * A * x * x - 2 * B * x, 'v (m/s)', 'A curved graph of velocity against time.') },
        { title: 'Differentiate again to get acceleration.', text: `$a = \\frac{dv}{dt} = ${At}$.`, figure: g((x) => 6 * A * x - 2 * B, 'a (m/s²)', 'A straight-line graph of acceleration against time.') },
        { title: 'Put in the time last.', text: `At $t = ${t}$ s, $a = ${6 * A}(${t}) - ${2 * B} = ${num(a)}\\ \\text{m/s}^2$.`, figure: null },
      ],
      mistakes: [{ id: 'm-one-derivative', text: '**One derivative is velocity.** Acceleration takes two.' }, { id: 'm-divide-by-t', text: '**Do not divide by time.** That gives an average, not the value at one instant.' }],
      more: 'Put the time in only at the end. If you put the number in first, there is nothing left to differentiate. **Units check:** each derivative adds one "per second".',
    };
  },
};

const turn = {
  id: 'mech-l1-turn', ref: null, lesson: 1, unit: 1, topic: '1.3', concept: 'When an object turns around', difficulty: 2, format: 'number with units',
  gold: { k: 2, c: 1, o: 1 },
  params: (r) => ({ k: pick(r, [2, 3, 4]), c: pick(r, [1, 2, 0.5]), o: pick(r, [0, 1, 2, 3, 4]) }),
  solve: (p) => p.k,
  traps: (p) => ({ 'm-turn-accel': [0], 'm-turn-origin': [p.k * Math.sqrt(3)], 'm-skip-root': [p.k ** 2] }),
  make(p) {
    const { k, c } = p, o = THINGS[p.o], lin = 3 * c * k * k, X = `${f3(lin)}t${term(-c, 't^3')}`, V = `${f3(lin)}${term(-3 * c, 't^2')}`, T = k * 1.9;
    const x = (t) => lin * t - c * t ** 3;
    const gx = F('plot', plotOf(x, T, 'x (m)', { marks: [[k, 2 * c * k ** 3, 'turns here']] }), 'Position rises to a highest point, then falls back through zero.');
    const gx0 = F('plot', plotOf(x, T, 'x (m)'), 'Position rises from zero to a highest point, then falls back through zero.');
    const gv = F('plot', plotOf((t) => lin - 3 * c * t * t, T, 'v (m/s)', { marks: [[k, 0, 'v = 0', 'start']] }), 'Velocity starts positive, falls faster and faster, crosses zero and becomes negative.');
    const choices = [
      { text: `$${k}$ s`, val: k, mistake: null, short: 'The velocity is zero here and changes from positive to negative.', why: `Right. $v = ${V}$ is zero when $t^2 = ${k * k}$, so $t = ${k}$ s. Before that the velocity is positive, and after it is negative, so the direction changes.`, more: 'On the position graph this is the top of the curve. The slope there is flat for one instant, and the slope is the velocity.' },
      { text: '$0$ s', val: 0, mistake: 'm-turn-accel', short: 'The acceleration is zero here, but the object is moving at full speed.', why: `At $t = 0$ the acceleration $a = ${num(-6 * c)}t$ is zero, but the velocity is $${f3(lin)}$ m/s. An object turns around when its velocity is zero.`, more: 'Throw a ball straight up. At the top it stops and turns around, yet it is still accelerating. Zero acceleration is not what makes a turn.' },
      { text: `$${f3(k * Math.sqrt(3))}$ s`, val: k * Math.sqrt(3), mistake: 'm-turn-origin', short: 'This is when it gets back to the start, after it already turned.', why: `This solves $x = 0$, which gives $t = ${f3(k * Math.sqrt(3))}$ s. That is when it passes its starting point again. It must have turned around before then.`, more: 'Think of a round trip to the store. You turn around at the store, not when you get home.' },
      { text: `$${k * k}$ s`, val: k * k, mistake: 'm-skip-root', short: 'This is the time squared. The square root was left out.', why: `Setting $v = 0$ gives $t^2 = ${k * k}$. Taking the square root gives $t = ${k}$ s, not $${k * k}$ s.`, more: 'Put your answer back into the velocity to check it. If the velocity is not zero, something went wrong in the algebra.' },
    ];
    return {
      idea: 'An object turns around when its velocity passes through zero and changes sign.',
      simple: 'To turn around, you first have to stop. You stop for just an instant. Then you go the other way.',
      concepts: ['m-velocity', 'm-acceleration', 'm-derivative', 'm-slope'],
      figure: gx0,
      stem: `A ${o} moves along the $x$-axis with position $x(t) = ${X}$, in meters, for $t \\ge 0$ in seconds. The graph shows its motion. When does it turn around?`,
      hint: 'What is the velocity at the instant something turns around?',
      ...ordered(choices),
      steps: [
        { title: 'Find the velocity.', text: `Take the derivative of position: $v = ${V}$.`, figure: gv },
        { title: 'Set the velocity to zero.', text: `$${V} = 0$ gives $t^2 = ${k * k}$. Time starts at zero, so keep the positive root, $t = ${k}$ s.`, figure: null },
        { title: 'Check that the direction really changes.', text: `Just before $${k}$ s the velocity is positive. Just after, it is negative. On the position graph, this is the top of the curve.`, figure: gx },
      ],
      mistakes: [{ id: 'm-turn-accel', text: '**Zero acceleration is not a turn.** Look for zero velocity.' }, { id: 'm-turn-origin', text: '**Turning around is not the same as coming back.** The turn comes first.' }],
      more: 'A zero velocity is needed but is not always enough. If the velocity touches zero and stays the same sign, the object pauses and keeps going the same way. Always check the sign on both sides.',
    };
  },
};

const area = {
  id: 'mech-l1-area', ref: null, lesson: 1, unit: 1, topic: '1.3', concept: 'Displacement and distance from a velocity graph', difficulty: 2, format: 'number with units',
  gold: { v0: 6, d: 2, ask: 'disp', o: 3 },
  params: (r) => ({ v0: pick(r, [4, 6, 8]), d: pick(r, [1, 2, 3]), ask: pick(r, ['disp', 'dist']), o: pick(r, [0, 1, 2, 3, 4]) }),
  valid: (p) => { const u = p.v0 ** 2 / 4, b = p.d ** 2; return distinct([u - b, u + b, p.v0 * (p.v0 / 2 + p.d), -2 * p.d]) && u - b > 0; },
  solve: (p) => p.v0 ** 2 / 4 + (p.ask === 'disp' ? -1 : 1) * p.d ** 2,
  traps: (p) => ({ 'm-distance': [p.v0 ** 2 / 4 + (p.ask === 'disp' ? 1 : -1) * p.d ** 2], 'm-rectangle': [p.v0 * (p.v0 / 2 + p.d)], 'm-read-height': [-2 * p.d] }),
  make(p) {
    const { v0, d } = p, o = THINGS[p.o], t1 = v0 / 2, t2 = t1 + d, w = 2 * d, up = v0 ** 2 / 4, dn = d * d, disp = p.ask === 'disp', good = disp ? up - dn : up + dn, other = disp ? up + dn : up - dn;
    const base = { x: [0, Math.max(t2, 5), 1], y: axis(-w, v0), xl: 't (s)', yl: 'v (m/s)', curves: [{ pts: [[0, v0], [t2, -w]] }] };
    const g = (shade, alt) => F('plot', { ...base, shade }, alt);
    const A = [[0, v0], [t1, 0]], B = [[t1, 0], [t2, -w]];
    const choices = [
      { text: `$${num(good)}$ m`, val: good, mistake: null, short: disp ? 'Forward area minus backward area.' : 'Forward area plus backward area.', why: `Right. It goes forward $\\frac{1}{2}(${t1})(${v0}) = ${f3(up)}$ m, then backward $\\frac{1}{2}(${d})(${w}) = ${f3(dn)}$ m. ${disp ? `Displacement is $${f3(up)} - ${f3(dn)} = ${num(good)}$ m.` : `Distance counts both: $${f3(up)} + ${f3(dn)} = ${num(good)}$ m.`}`, more: 'Area works because velocity times time is how far it goes. Each thin strip under the graph is one tiny step of the trip.' },
      { text: `$${num(other)}$ m`, val: other, mistake: 'm-distance', short: disp ? 'This is the total distance, with the backward part added.' : 'This takes the backward part away instead of adding it.', why: disp ? `This adds the two areas, which gives the distance covered. The second part of the trip is backward, so displacement subtracts it: $${f3(up)} - ${f3(dn)} = ${num(good)}$ m.` : `This subtracts the backward part, which gives the displacement. Distance is the whole path, so add both parts: $${f3(up)} + ${f3(dn)} = ${num(good)}$ m.`, more: 'Distance is what a step counter reads. Displacement is how far you ended up from where you started.' },
      { text: `$${num(v0 * t2)}$ m`, val: v0 * t2, mistake: 'm-rectangle', short: 'The starting velocity does not last the whole time.', why: `This multiplies the starting velocity by the whole time, as if it always moved at $${v0}$ m/s. The velocity drops steadily, so each area is a triangle.`, more: 'A rectangle is right only for a flat velocity graph. For a slanted line, use half of base times height.' },
      { text: `$${num(-w)}$ m`, val: -w, mistake: 'm-read-height', short: 'This reads the final velocity, not how far it went.', why: `The graph ends at $-${w}$, but that is a velocity in m/s. To get a length in meters, find the area between the line and the time axis.`, more: 'The height of a velocity graph says how fast. The area says how far. The units tell them apart.' },
    ];
    return {
      idea: 'On a velocity graph, area is how far the object went. Area below the axis means it went backward.',
      simple: 'Walk forward, then walk part of the way back. Your step counter adds every step. How far you are from the start is less.',
      concepts: ['m-velocity', 'm-displacement'],
      figure: g(undefined, `A straight line that falls from ${v0} m/s at 0 s, crosses zero at ${t1} s and reaches minus ${w} m/s at ${t2} s.`),
      stem: `The graph shows the velocity of a ${o} on a straight track from $t = 0$ to $t = ${t2}$ s. What is its ${disp ? 'displacement' : 'total distance traveled'} during this time?`,
      hint: 'Find the two triangles. Which one is the backward part?',
      ...ordered(choices),
      steps: [
        { title: 'Find where it changes direction.', text: `The velocity is zero at $t = ${t1}$ s. Before that it moves forward. After that it moves backward.`, figure: g([A, B], 'The area above the axis and the area below the axis are both shaded.') },
        { title: 'Find the forward area.', text: `The triangle above the axis has area $\\frac{1}{2}(${t1})(${v0}) = ${f3(up)}$ m.`, figure: g([A], 'Only the triangle above the axis is shaded.') },
        { title: 'Find the backward area.', text: `The triangle below the axis has area $\\frac{1}{2}(${d})(${w}) = ${f3(dn)}$ m.`, figure: g([B], 'Only the triangle below the axis is shaded.') },
        { title: 'Put them together.', text: disp ? `Displacement subtracts the backward part: $${f3(up)} - ${f3(dn)} = ${num(good)}$ m.` : `Distance adds both parts: $${f3(up)} + ${f3(dn)} = ${num(good)}$ m.`, figure: null },
      ],
      mistakes: [{ id: 'm-distance', text: '**Displacement or distance?** Subtract the part below the axis for displacement. Add it for distance.' }, { id: 'm-read-height', text: '**Height is how fast. Area is how far.**' }],
      more: 'In symbols, displacement is $\\int v\\,dt$ and distance is $\\int |v|\\,dt$. They match only when the object never turns around.',
    };
  },
};

const integrate = {
  id: 'mech-l1-integrate', ref: null, lesson: 1, unit: 1, topic: '1.2', concept: 'Velocity from a changing acceleration', difficulty: 2, format: 'number with units',
  gold: { k: 3, v0: 4, T: 2, o: 2 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 6]), v0: pick(r, [2, 3, 4, 5, 7]), T: pick(r, [2, 3, 4]), o: pick(r, [0, 1, 2, 3, 4]) }),
  valid: (p) => distinct([p.v0 + p.k * p.T ** 2 / 2, p.v0 + p.k * p.T ** 2, p.k * p.T ** 2 / 2, p.v0 + p.k]),
  solve: (p) => p.v0 + (p.k * p.T ** 2) / 2,
  traps: (p) => ({ 'm-constant-a': [p.v0 + p.k * p.T ** 2], 'm-forget-start': [(p.k * p.T ** 2) / 2], 'm-wrong-way': [p.v0 + p.k] }),
  make(p) {
    const { k, v0, T } = p, o = THINGS[p.o], dv = (k * T * T) / 2, v = v0 + dv;
    const ga = (more, alt) => F('plot', plotOf((t) => k * t, T, 'a (m/s²)', more), alt);
    const choices = [
      { text: `$${num(v)}$ m/s`, val: v, mistake: null, short: 'Starting velocity plus the area under the acceleration graph.', why: `Right. The velocity changes by $\\int_0^{${T}} ${k}t\\,dt = \\frac{1}{2}(${k})(${T})^2 = ${f3(dv)}$ m/s. It started at $${v0}$ m/s, so it ends at $${num(v)}$ m/s.`, more: 'The area under the graph is a triangle with base in seconds and height in m/s². Seconds times m/s² is m/s, so the area is a change in velocity.' },
      { text: `$${num(v0 + k * T * T)}$ m/s`, val: v0 + k * T * T, mistake: 'm-constant-a', short: 'This acts as if the final acceleration lasted the whole time.', why: `This uses $v = v_0 + at$ with the final acceleration, $${k * T}\\ \\text{m/s}^2$. The acceleration was smaller than that for the whole trip, so the result is too big.`, more: 'The equation v = v₀ + at is for a steady acceleration. On the graph it would be a full rectangle, but the real area is a triangle, half as big.' },
      { text: `$${num(dv)}$ m/s`, val: dv, mistake: 'm-forget-start', short: 'This is only the change. The starting velocity was left out.', why: `$${f3(dv)}$ m/s is how much velocity it gained. It was already moving at $${v0}$ m/s, so add that.`, more: 'Getting paid 20 dollars does not mean you have 20 dollars. You also have what was in your wallet before.' },
      { text: `$${num(v0 + k)}$ m/s`, val: v0 + k, mistake: 'm-wrong-way', short: 'This differentiates the acceleration. It should be integrated.', why: `This uses the derivative of $${k}t$, which is $${k}$. Going from acceleration back to velocity is the opposite of a derivative, so it takes an integral.`, more: 'Position to velocity to acceleration uses derivatives. Coming back the other way uses integrals.' },
    ];
    return {
      idea: 'When acceleration changes, add it up with an integral to find how much the velocity changed.',
      simple: 'Imagine pressing the gas pedal harder and harder. You gain a little speed at first and a lot later. Add up all the little gains.',
      concepts: ['m-velocity', 'm-acceleration', 'm-integral', 'm-derivative'],
      figure: ga({}, `A straight line from zero acceleration at 0 s up to ${k * T} m/s² at ${T} s.`),
      stem: `At $t = 0$ a ${o} moves at $${v0}$ m/s along a straight line. Its acceleration grows as $a(t) = ${k}t$, in $\\text{m/s}^2$, as graphed. How fast is it moving at $t = ${T}$ s?`,
      hint: 'Is the acceleration steady? If not, which tool adds up something that changes?',
      ...ordered(choices),
      steps: [
        { title: 'Notice that the acceleration changes.', text: 'It depends on time, so the constant-acceleration equations do not work. Use $\\Delta v = \\int a\\,dt$.', figure: ga({}, 'The acceleration graph is a slanted line, not a flat one.') },
        { title: 'Find the change in velocity.', text: `$\\Delta v = \\int_0^{${T}} ${k}t\\,dt = \\frac{1}{2}(${k})(${T})^2 = ${f3(dv)}$ m/s. That is the shaded area.`, figure: ga({ shade: [[[0, 0], [T, k * T]]] }, 'The triangle under the acceleration line is shaded.') },
        { title: 'Add the starting velocity.', text: `$v = ${v0} + ${f3(dv)} = ${num(v)}$ m/s.`, figure: F('plot', plotOf((t) => v0 + (k * t * t) / 2, T, 'v (m/s)'), 'The velocity starts above zero and curves upward.') },
      ],
      mistakes: [{ id: 'm-constant-a', text: '**Check if a is steady first.** If it has a t in it, integrate.' }, { id: 'm-forget-start', text: '**The integral is the change.** Add the starting value.' }],
      more: 'You can also keep a constant of integration: $v = \\frac{1}{2}kt^2 + C$, and $v(0)$ tells you what $C$ is. Both ways give the same answer.',
    };
  },
};

const signs = {
  id: 'mech-l1-signs', ref: null, lesson: 1, unit: 1, topic: '1.2', concept: 'What the signs of velocity and acceleration mean', difficulty: 1, format: 'claim',
  gold: { sv: -1, sa: -1, v: 5, a: 2, o: 3 },
  params: (r) => ({ sv: pick(r, [-1, 1]), sa: pick(r, [-1, 1]), v: pick(r, [3, 4, 5, 6, 8]), a: pick(r, [1, 2, 3]), o: pick(r, [0, 1, 2, 3, 4]) }),
  valid: (p) => p.sv < 0 || p.sa < 0,
  solve: (p) => `${p.sv > 0 ? 'right' : 'left'}|${p.sv === p.sa ? 'up' : 'down'}`,
  traps: (p) => { const D = p.sv > 0 ? 'right' : 'left', O = p.sv > 0 ? 'left' : 'right', s = p.sv === p.sa ? 'up' : 'down', n = s === 'up' ? 'down' : 'up'; return { 'm-negative-slows': [`${D}|${n}`], 'm-accel-direction': [`${O}|${s}`, `${O}|${n}`] }; },
  make(p) {
    const { sv, sa } = p, o = THINGS[p.o], D = sv > 0 ? 'right' : 'left', O = sv > 0 ? 'left' : 'right', s = sv === sa ? 'up' : 'down', n = s === 'up' ? 'down' : 'up', sg = (x, m) => `${x < 0 ? '-' : '+'}${m}`;
    const say = (d, x) => `It is moving ${d} and ${x === 'up' ? 'speeding up' : 'slowing down'}.`;
    const fg = (v, a, alt) => F('track', { range: [-4, 4, 1], at: 0, ...(v ? { v: { dir: sv, label: 'v' } } : {}), ...(a ? { a: { dir: sa, label: 'a' } } : {}) }, alt);
    const both = fg(1, 1, `A cart with a velocity arrow v pointing ${D} and an acceleration arrow a pointing ${sa > 0 ? 'right' : 'left'}.`);
    const cmp = s === 'up' ? 'the same way' : 'opposite ways';
    const choices = [
      { text: say(D, s), val: `${D}|${s}`, mistake: null, short: `The velocity points ${D}, and the two arrows point ${cmp}.`, why: `Right. The sign of $v$ gives the direction: ${D}. The arrows for $v$ and $a$ point ${cmp}, so the speed goes ${s}.`, more: `A moment later, a little of the acceleration has been added to the velocity. Here that makes the velocity arrow ${s === 'up' ? 'longer' : 'shorter'}.` },
      { text: say(D, n), val: `${D}|${n}`, mistake: 'm-negative-slows', short: `The direction is right, but arrows pointing ${cmp} mean the speed goes ${s}.`, why: `The direction is right. But the speed depends on both signs together. Here $v$ and $a$ point ${cmp}, so it is ${s === 'up' ? 'speeding up' : 'slowing down'}.`, more: 'A minus sign only means "to the left." A car going left that presses the gas has a negative acceleration and goes faster and faster.' },
      { text: say(O, s), val: `${O}|${s}`, mistake: 'm-accel-direction', short: 'The velocity, not the acceleration, tells you which way it moves.', why: `The velocity is $${sg(sv, p.v)}$ m/s, so it is moving ${D} right now. The acceleration only tells you how that velocity is changing.`, more: 'Think of braking on a bike. The push from the brakes points backward, but you are still rolling forward.' },
      { text: say(O, n), val: `${O}|${n}`, mistake: 'm-accel-direction', short: 'Read the direction from the velocity first, then compare the two arrows.', why: `The direction comes from the velocity, $${sg(sv, p.v)}$ m/s, so it is moving ${D}. Then compare the arrows. They point ${cmp}, so it is ${s === 'up' ? 'speeding up' : 'slowing down'}.`, more: 'Two separate questions help here. Which way is it going? Look at the velocity. Is it getting faster? Compare the two signs.' },
    ];
    return {
      idea: 'Same signs for velocity and acceleration mean speeding up. Opposite signs mean slowing down.',
      simple: 'Push a swing the way it is already going and it speeds up. Push against it and it slows down. Which way you call "minus" does not matter.',
      concepts: ['m-velocity', 'm-acceleration'],
      figure: both,
      stem: `A ${o} on a straight track has velocity $v = ${sg(sv, p.v)}$ m/s and acceleration $a = ${sg(sa, p.a)}\\ \\text{m/s}^2$ at one instant. Right is positive. What is it doing at that instant?`,
      hint: 'Draw one arrow for velocity and one for acceleration. Do they point the same way?',
      choices, answer: 0,
      steps: [
        { title: 'Read the direction from the velocity.', text: `The velocity is ${sv > 0 ? 'positive' : 'negative'}, so it is moving ${D}.`, figure: fg(1, 0, `A cart with a velocity arrow pointing ${D}.`) },
        { title: 'Add the acceleration arrow.', text: `The acceleration is ${sa > 0 ? 'positive, so it points right' : 'negative, so it points left'}.`, figure: both },
        { title: 'Compare the two arrows.', text: `They point ${cmp}, so the speed is going ${s}.`, figure: null },
      ],
      mistakes: [{ id: 'm-negative-slows', text: '**Negative does not mean slowing down.** Compare the two signs.' }, { id: 'm-accel-direction', text: '**Acceleration is not the direction of motion.** Velocity is.' }],
      more: 'Here is why it works. Speed is the size of $v$. When $v$ and $a$ have the same sign, $v$ moves farther from zero, so its size grows. With opposite signs it moves toward zero.',
    };
  },
};

export const MECH_L1 = [derive, turn, area, integrate, signs];
