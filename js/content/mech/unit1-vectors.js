// AP Physics C: Mechanics, Unit 1 question templates for lesson 2 (vectors, projectiles and relative motion).
// Same shape as js/content/em/templates.js. Written by StudyFox, not modeled on any exam question. DOM-free.
import { pick, ordered } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';

const rad = (d) => (d * Math.PI) / 180;
const parts = {
  id: 'mech-l2-parts', ref: null, lesson: 2, unit: 1, topic: '1.1', concept: 'Splitting a vector into parts', difficulty: 1, format: 'number with units',
  gold: { V: 20, th: 30, from: 'v', o: 0 },
  params: (r) => ({ V: pick(r, [10, 12, 20, 25, 40]), th: pick(r, [20, 25, 30, 35, 40, 55, 60, 65]), from: pick(r, ['h', 'v']), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.V * (p.from === 'h' ? Math.cos(rad(p.th)) : Math.sin(rad(p.th))),
  traps: (p) => ({ 'm-sin-cos': [p.V * (p.from === 'h' ? Math.sin(rad(p.th)) : Math.cos(rad(p.th)))], 'm-full-size': [p.V], 'm-tan-part': [p.V * Math.tan(rad(p.th))] }),
  make(p) {
    const { V, th } = p, h = p.from === 'h', c = Math.cos(rad(th)), s = Math.sin(rad(th)), good = V * (h ? c : s), bad = V * (h ? s : c), deg = h ? th : 90 - th;
    const x = Math.cos(rad(deg)), y = Math.sin(rad(deg)), fn = h ? 'cos' : 'sin', [fw, gw] = h ? ['cosine', 'sine'] : ['sine', 'cosine'];
    const what = ['plane flies', 'ball is kicked', 'boat moves'][p.o], ax = h ? 'the $x$-axis' : 'the $y$-axis', axp = h ? 'the x-axis' : 'the y-axis';
    const ang = h ? { a: 0, b: th, label: `${th}°`, r: 34 } : { a: 90 - th, b: 90, label: `${th}°`, r: 34 };
    const fg = (show, alt) => F('vectors', { axes: true, arrows: [{ from: [0, 0], to: [x, y], label: 'v' }, ...(show ? [{ from: [0, 0], to: [x, 0], label: 'v_x', cls: 'qf-neg' }, { from: [x, y], to: [x, 0], dash: true }] : [])], angle: ang }, alt);
    const choices = [
      { text: `$${f3(good)}$ m/s`, val: good, mistake: null, short: `The ${h ? 'sideways part is next to the angle, so use cosine' : 'sideways part is across from the angle, so use sine'}.`, why: `Right. The angle is measured from ${ax}, so the $x$ part is ${h ? 'next to' : 'across from'} it. $v_x = ${V}\\${fn} ${th}° = ${f3(good)}$ m/s.`, more: h ? 'Check with a simple case. If the angle were 0°, the arrow would lie along the x-axis and the x part would be all of it. The cosine of 0° is 1, so it fits.' : 'Check with a simple case. If the angle were 0°, the arrow would lie along the y-axis with no x part at all. The sine of 0° is 0, so it fits.' },
      { text: `$${f3(bad)}$ m/s`, val: bad, mistake: 'm-sin-cos', short: 'This is the up-and-down part, because sine and cosine are swapped.', why: `This uses ${gw}, which gives the $y$ part here. The angle is measured from ${ax}, so the $x$ part is ${h ? 'next to' : 'across from'} it and needs ${fw}.`, more: 'Do not memorize "x means cosine." Look at where the angle sits. Next to the angle is cosine. Across from it is sine.' },
      { text: `$${V}$ m/s`, val: V, mistake: 'm-full-size', short: 'This is the whole arrow. The sideways part must be shorter.', why: `$${V}$ m/s is the full speed along the slanted arrow. Only part of it points along $x$, so the answer has to be smaller.`, more: 'Think of the sun straight overhead. A slanted stick casts a shadow on the ground, and the shadow is shorter than the stick.' },
      { text: `$${f3(V * Math.tan(rad(th)))}$ m/s`, val: V * Math.tan(rad(th)), mistake: 'm-tan-part', short: 'Tangent compares the two parts with each other, not with the whole arrow.', why: `This uses $${V}\\tan ${th}°$. Tangent is one short side divided by the other. Here you know the long side, so you need ${fw}.`, more: 'In a right triangle, sine and cosine use the long slanted side. Tangent does not use it at all.' },
    ];
    return {
      idea: 'To split an arrow, look at where its angle is measured from, then use cosine for the side next to it.',
      simple: 'Walking diagonally across a field moves you sideways and forward at once. Splitting an arrow finds how much is sideways. Each part is shorter than the whole walk.',
      concepts: ['m-vector', 'm-velocity'],
      figure: fg(false, `A velocity arrow v that makes an angle of ${th} degrees with ${axp}.`),
      stem: `A ${what} at $${V}$ m/s. Its velocity $\\vec{v}$ makes an angle of $${th}°$ with ${h ? 'the $+x$ axis' : 'the $+y$ axis'}, as shown. What is the size of $v_x$, the $x$ component of $v$?`,
      hint: 'Is the x part next to the marked angle, or across from it?',
      ...ordered(choices),
      steps: [
        { title: 'Draw the parts as a triangle.', text: 'The arrow is the long side. The $x$ part and the $y$ part are the two short sides, and they meet at a right angle.', figure: fg(true, 'The velocity arrow with its x part drawn along the axis.') },
        { title: 'Find where the angle is.', text: `The angle is measured from ${ax}. That puts the $x$ part ${h ? 'next to' : 'across from'} the angle, so use ${fw}.`, figure: fg(true, 'The same triangle with the angle marked.') },
        { title: 'Calculate.', text: `$v_x = ${V}\\${fn} ${th}° = ${f3(good)}$ m/s. It is smaller than $${V}$ m/s, as it should be.`, figure: null },
      ],
      mistakes: [{ id: 'm-sin-cos', text: '**Cosine goes with the side next to the angle,** whichever axis that is.' }, { id: 'm-full-size', text: '**A part is never bigger than the whole arrow.**' }],
      more: 'Check with the Pythagorean theorem: the two parts squared and added should give the speed squared. Calculators must be in degree mode here.',
    };
  },
};

const table = {
  id: 'mech-l2-table', ref: null, lesson: 2, unit: 1, topic: '1.5', concept: 'Rolling off a table', difficulty: 2, format: 'number with units',
  gold: { v: 3, h: 1.25, o: 0 },
  params: (r) => ({ v: pick(r, [2, 3, 4, 5, 6]), h: pick(r, [0.45, 0.8, 1.25, 1.8, 3.2]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const t = Math.sqrt(p.h / 5); return distinct([p.v * t, p.v * Math.sqrt(p.h / 10), (p.v * p.h) / 5, p.v * t + p.h]); },
  solve: (p) => p.v * Math.sqrt((2 * p.h) / 10),
  traps: (p) => ({ 'm-drop-half': [p.v * Math.sqrt(p.h / 10)], 'm-no-root': [(p.v * 2 * p.h) / 10], 'm-sideways-g': [p.v * Math.sqrt((2 * p.h) / 10) + p.h] }),
  make(p) {
    const { v, h } = p, t = Math.sqrt(h / 5), R = v * t, [ob, pl] = [['ball', 'shelf'], ['marble', 'table'], ['toy car', 'ledge']][p.o];
    const fg = (more, alt) => F('launch', { h, vx: v, ledge: true, names: { h: 'h', v: 'v' }, ...more }, alt);
    const choices = [
      { text: `$${f3(R)}$ m`, val: R, mistake: null, short: 'The fall sets the time, and the steady sideways speed sets the distance.', why: `Right. Falling $${h}$ m takes $t = \\sqrt{\\frac{2(${h})}{10}} = ${f3(t)}$ s. In that time it moves sideways $(${v})(${f3(t)}) = ${f3(R)}$ m.`, more: `A ${ob} dropped straight down from the same height would land at the same moment. Moving sideways does not change how long the fall takes.` },
      { text: `$${f3(v * Math.sqrt(h / 10))}$ m`, val: v * Math.sqrt(h / 10), mistake: 'm-drop-half', short: 'The one half in the falling formula was left out.', why: `This uses $h = gt^2$. A fall from rest is $h = \\frac{1}{2}gt^2$, so the real fall takes longer: $${f3(t)}$ s.`, more: 'The half is there because the object starts falling from zero speed. Its average speed on the way down is half of its final falling speed.' },
      { text: `$${f3((v * h) / 5)}$ m`, val: (v * 2 * h) / 10, mistake: 'm-no-root', short: 'This uses the time squared as if it were the time.', why: `$\\frac{2h}{g} = ${f3(h / 5)}$ is $t^2$, in seconds squared. Take the square root to get the time, $${f3(t)}$ s.`, more: 'The units give it away. Meters divided by m/s² leaves s², not s. A square root is still missing.' },
      { text: `$${f3(R + h)}$ m`, val: R + h, mistake: 'm-sideways-g', short: 'This lets gravity push it sideways too.', why: `This adds $\\frac{1}{2}gt^2$ to the sideways motion. Gravity points straight down, so the sideways velocity stays at $${v}$ m/s the whole time.`, more: 'Nothing pushes it sideways once it leaves the edge. With no push, it just keeps the sideways velocity it had.' },
    ];
    return {
      idea: 'The height decides how long it falls. The sideways speed decides how far it gets in that time.',
      simple: 'Roll one ball off a table and drop another at the same moment. They land together. The rolling one just lands farther away.',
      concepts: ['m-projectile', 'm-freefall', 'm-velocity'],
      figure: fg({}, `A ${ob} leaving the edge of a ${pl} of height h with a sideways velocity v, following a curved path to the floor.`),
      stem: `A ${ob} rolls off the edge of a ${pl} of height $h = ${h}$ m. It leaves the edge moving sideways at $v = ${v}$ m/s, as shown. How far from the base of the ${pl} does it land? Ignore air resistance and use $g = 10\\ \\text{m/s}^2$.`,
      hint: 'Use only the up-and-down motion to find the time. Then use only the sideways motion.',
      ...ordered(choices),
      steps: [
        { title: 'Split the motion in two.', text: `Sideways it moves at a steady $${v}$ m/s. Up and down it starts from zero and speeds up because of gravity.`, figure: fg({ parts: true, t: [0, 0.5, 0.95], names: {} }, 'The sideways arrow stays the same length while the downward arrow grows.') },
        { title: 'Use the fall to find the time.', text: `$h = \\frac{1}{2}gt^2$ gives $t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2(${h})}{10}} = ${f3(t)}$ s.`, figure: fg({}, 'The fall covers the height h.') },
        { title: 'Use the time to find the distance.', text: `Sideways distance is speed times time: $(${v})(${f3(t)}) = ${f3(R)}$ m.`, figure: null },
      ],
      mistakes: [{ id: 'm-sideways-g', text: '**Gravity only pulls down.** The sideways speed never changes.' }, { id: 'm-drop-half', text: '**Keep the one half:** a fall from rest is $h = \\frac{1}{2}gt^2$.' }],
      more: 'This is projectile motion with no upward start. The two directions share only the time. Doubling the sideways speed doubles the distance. Doubling the height only multiplies it by about 1.4.',
    };
  },
};

const top = {
  id: 'mech-l2-top', ref: null, lesson: 2, unit: 1, topic: '1.5', concept: 'Velocity and acceleration at the top of a path', difficulty: 1, format: 'claim',
  gold: { o: 0, vx: 5, vy: 7 },
  params: (r) => ({ o: pick(r, [0, 1, 2, 3, 4]), vx: pick(r, [4, 5, 6]), vy: pick(r, [6, 7, 8]) }),
  solve: () => 'h|down',
  traps: () => ({ 'm-top-stops': ['0|down', '0|0'], 'm-top-no-accel': ['h|0'] }),
  make(p) {
    const o = ['A soccer ball is kicked', 'A water balloon is tossed', 'A basketball is thrown', 'A stone is thrown', 'A tennis ball is hit'][p.o], b = { vx: p.vx, vy: p.vy };
    const fg = (more, alt) => F('launch', { ...b, ...more }, alt);
    const choices = [
      { text: 'Velocity: sideways. Acceleration: straight down.', val: 'h|down', mistake: null, short: 'It is still drifting sideways, and gravity is still pulling down.', why: 'Right. At the top only the up-and-down part of the velocity is zero. The sideways part never changed, and gravity pulls down with $g$ the whole time.', more: 'If the velocity were really zero at the top, the object would fall straight down from there. Real paths curve smoothly over the top.' },
      { text: 'Velocity: zero. Acceleration: straight down.', val: '0|down', mistake: 'm-top-stops', short: 'Only the up-and-down part of the velocity is zero at the top.', why: 'The acceleration is right. But the sideways velocity stays the same for the whole flight, so the total velocity at the top is sideways, not zero.', more: 'An object thrown straight up does stop for an instant. One thrown at a slant keeps moving sideways the whole time.' },
      { text: 'Velocity: sideways. Acceleration: zero.', val: 'h|0', mistake: 'm-top-no-accel', short: 'Gravity does not switch off at the top.', why: 'The velocity is right. But if the acceleration stayed zero, the object would keep going sideways in a straight line and never come down.', more: 'Just before the top it is rising. Just after, it is falling. The velocity is changing, so the acceleration cannot be zero.' },
      { text: 'Velocity: zero. Acceleration: zero.', val: '0|0', mistake: 'm-top-stops', short: 'With both zero, it would hang in the air forever.', why: 'Something with no velocity and no acceleration stays where it is. At the top the object still moves sideways, and gravity still pulls it down.', more: 'Cartoons show people hanging in the air before they fall. Real objects never pause like that.' },
    ];
    return {
      idea: 'At the top of its path, a thrown object still moves sideways, and gravity still pulls it down.',
      simple: 'A thrown ball never stops in mid-air. At the top it stops going up, but it keeps gliding sideways. Gravity keeps pulling the whole time.',
      concepts: ['m-velocity', 'm-acceleration', 'm-freefall'],
      figure: fg({ marks: [[0.5, 'P']], t: [] }, 'A curved path with its highest point labeled P.'),
      stem: `${o} into the air at a slant. Point $P$ is the highest point of its path, as shown. Ignoring air resistance, what are the directions of its velocity and acceleration at point $P$?`,
      hint: 'Which part of the velocity does gravity change, and which part does it leave alone?',
      choices, answer: 0,
      steps: [
        { title: 'Split the velocity into two parts.', text: 'One part points sideways and one part points up. They change in different ways.', figure: fg({ parts: true, t: [0] }, 'At launch the velocity has a sideways part and an upward part.') },
        { title: 'Follow each part to the top.', text: 'Gravity shrinks the upward part until it is zero at the top. Nothing changes the sideways part, so it is still there.', figure: fg({ parts: true, t: [0, 0.25, 0.5] }, 'The upward arrow shrinks to nothing at the top while the sideways arrow stays the same.') },
        { title: 'Ask what gravity is doing.', text: 'Gravity pulls straight down at every point of the flight. So the acceleration is $g$ downward, at the top too.', figure: null },
      ],
      mistakes: [{ id: 'm-top-stops', text: '**It does not stop at the top.** Only the upward part is zero.' }, { id: 'm-top-no-accel', text: '**Gravity never switches off** during the flight.' }],
      more: 'This is also where the object is slowest, because only the sideways part is left. At that instant, velocity and acceleration are at a right angle to each other.',
    };
  },
};

const LAUNCH = [[15, 20, 25], [20, 15, 25], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]; // v_x, v_y, speed
const range = {
  id: 'mech-l2-range', ref: null, lesson: 2, unit: 1, topic: '1.5', concept: 'How far a launched object goes', difficulty: 2, format: 'number with units',
  gold: { i: 0, o: 0 },
  params: (r) => ({ i: Math.floor(r() * LAUNCH.length), o: pick(r, [0, 1, 2, 3]) }),
  valid: (p) => { const [x, y, s] = LAUNCH[p.i]; return distinct([(2 * x * y) / 10, (x * y) / 10, (2 * s * y) / 10, (y * y) / 20]); },
  solve: (p) => { const [x, y] = LAUNCH[p.i]; return (2 * x * y) / 10; },
  traps: (p) => { const [x, y, s] = LAUNCH[p.i]; return { 'm-half-trip': [(x * y) / 10], 'm-total-speed': [(2 * s * y) / 10], 'm-height-range': [(y * y) / 20] }; },
  make(p) {
    const [x, y, s] = LAUNCH[p.i], t = (2 * y) / 10, R = x * t, o = [['golf ball', 'hit'], ['soccer ball', 'kicked'], ['stone', 'thrown'], ['toy rocket', 'launched']][p.o];
    const fg = (more, alt) => F('launch', { vx: x, vy: y, ...more }, alt);
    const choices = [
      { text: `$${f3(R)}$ m`, val: R, mistake: null, short: 'Full time in the air times the sideways part of the velocity.', why: `Right. Going up takes $\\frac{${y}}{10} = ${f3(t / 2)}$ s and coming down takes the same, so it is in the air for $${f3(t)}$ s. It moves sideways $(${x})(${f3(t)}) = ${f3(R)}$ m.`, more: 'The upward part of the velocity sets the time. The sideways part sets the distance covered in that time. Neither one changes the other.' },
      { text: `$${f3(R / 2)}$ m`, val: R / 2, mistake: 'm-half-trip', short: 'This stops the clock at the top of the path.', why: `$${f3(t / 2)}$ s is only the time to reach the top. It still has to come down, which takes the same time again.`, more: 'The path is a mirror image on both sides of the top. Half the time gets it only halfway across.' },
      { text: `$${f3(s * t)}$ m`, val: (2 * s * y) / 10, mistake: 'm-total-speed', short: 'This uses the whole launch speed instead of the sideways part.', why: `The launch speed is $\\sqrt{${x}^2 + ${y}^2} = ${s}$ m/s, but part of that points up. Only the sideways part, $${x}$ m/s, carries it across.`, more: 'A ball thrown almost straight up can be very fast and still land close to you. Only its sideways motion takes it away from you.' },
      { text: `$${f3((y * y) / 20)}$ m`, val: (y * y) / 20, mistake: 'm-height-range', short: 'This is how high it goes, not how far.', why: `$\\frac{v_y^2}{2g} = ${f3((y * y) / 20)}$ m is the greatest height. The question asks for the distance across the ground.`, more: 'Height uses only the upward part. Distance across uses the sideways part and the time. Sketch the path and label both.' },
    ];
    return {
      idea: 'Use the upward part of the velocity to find the time, and the sideways part to find the distance.',
      simple: 'Jump while riding a skateboard. How high you jump decides how long you stay up. How fast you roll decides how far you go before you land.',
      concepts: ['m-velocity', 'm-vector', 'm-projectile', 'm-freefall'],
      figure: fg({ parts: true, t: [0], names: { R: 'R', vx: 'v_x', vy: 'v_y' } }, 'A curved path from level ground and back, with sideways and upward velocity arrows at the start and the distance R along the ground.'),
      stem: `A ${o[0]} is ${o[1]} from level ground. At launch its velocity has components $v_x = ${x}$ m/s and $v_y = ${y}$ m/s. It lands a distance $R$ away at the same level, as shown. Ignoring air resistance and using $g = 10\\ \\text{m/s}^2$, what is $R$?`,
      hint: 'How long does gravity take to use up the upward velocity? Then how long to come back down?',
      ...ordered(choices),
      steps: [
        { title: 'Find the time to the top.', text: `Gravity takes away $10$ m/s of upward velocity every second. So $${y}$ m/s is gone after $${f3(t / 2)}$ s.`, figure: fg({ parts: true, t: [0, 0.5] }, 'At the top only the sideways arrow is left.') },
        { title: 'Double it for the whole flight.', text: `Coming back down to the same level takes just as long. The total time is $${f3(t)}$ s.`, figure: fg({ parts: true, t: [0, 0.5, 0.97] }, 'Landing mirrors the launch, with the vertical arrow pointing down.') },
        { title: 'Use the steady sideways motion.', text: `$R = v_xt = (${x})(${f3(t)}) = ${f3(R)}$ m.`, figure: null },
      ],
      mistakes: [{ id: 'm-half-trip', text: '**The top is only halfway.** Double the time if it lands at the same level.' }, { id: 'm-total-speed', text: '**Use only the sideways part** for the distance across.' }],
      more: 'This is projectile motion. The doubling trick works only when it lands at the height it started from. If it lands lower or higher, write $y = v_yt - \\frac{1}{2}gt^2$ and solve for the time.',
    };
  },
};

const RIV = [[4, 3, 5], [8, 6, 10], [12, 5, 13], [3, 4, 5], [6, 8, 10]]; // boat, current, speed over the ground
const river = {
  id: 'mech-l2-river', ref: null, lesson: 2, unit: 1, topic: '1.4', concept: 'Crossing a river with a current', difficulty: 2, format: 'number with units',
  gold: { i: 0, w: 60, o: 0 },
  params: (r) => ({ i: Math.floor(r() * RIV.length), w: pick(r, [60, 120, 180, 240]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const [b, c, s] = RIV[p.i]; return distinct([(c * p.w) / b, (c * p.w) / s, (b * p.w) / c, (c * p.w) / (b + c)]); },
  solve: (p) => { const [b, c] = RIV[p.i]; return (c * p.w) / b; },
  traps: (p) => { const [b, c, s] = RIV[p.i]; return { 'm-current-slows': [(c * p.w) / s], 'm-swap-speeds': [(b * p.w) / c], 'm-add-speeds': [(c * p.w) / (b + c)] }; },
  make(p) {
    const [b, c, s] = RIV[p.i], w = p.w, t = w / b, d = c * t, o = ['boat', 'ferry', 'canoe'][p.o];
    const fg = (more, alt) => F('river', { boat: `${b} m/s`, stream: `${c} m/s`, width: `${w} m`, ...more }, alt);
    const tri = F('vectors', { arrows: [{ from: [0, 0], to: [0, b], label: `${b} m/s`, cls: 'qf-net', off: [-38, 0] }, { from: [0, b], to: [c, b], label: `${c} m/s`, cls: 'qf-neg' }, { from: [0, 0], to: [c, b], label: `${s} m/s`, off: [14, 0] }] }, 'The boat arrow and the current arrow meet at a right angle, and the slanted arrow is the motion over the ground.');
    const choices = [
      { text: `$${f3(d)}$ m`, val: d, mistake: null, short: 'The time comes from the width. The drift is current times that time.', why: `Right. Crossing $${w}$ m at $${b}$ m/s takes $${f3(t)}$ s. During that time the current carries it $(${c})(${f3(t)}) = ${f3(d)}$ m downstream.`, more: 'The two motions happen at once without getting in each other\'s way, just like the sideways and falling motions of a thrown ball.' },
      { text: `$${f3((c * w) / s)}$ m`, val: (c * w) / s, mistake: 'm-current-slows', short: 'This uses the slanted speed with the straight-across width.', why: `$${s}$ m/s is the speed along the slanted path. The width points straight across, so the time uses only the part of the velocity that points across: $${b}$ m/s.`, more: 'Going faster along the slant does not get it across sooner, because the slanted path is also longer. The crossing time stays the same.' },
      { text: `$${f3((b * w) / c)}$ m`, val: (b * w) / c, mistake: 'm-swap-speeds', short: 'The two speeds are swapped.', why: `This divides the width by the current. But the current points along the river, not across it. Use the ${o}'s own speed, $${b}$ m/s, for the width.`, more: 'Pair up each distance with the velocity that points the same way. Width goes with the boat. Drift goes with the current.' },
      { text: `$${f3((c * w) / (b + c))}$ m`, val: (c * w) / (b + c), mistake: 'm-add-speeds', short: 'Speeds at a right angle do not add like plain numbers.', why: `This uses $${b} + ${c} = ${b + c}$ m/s to cross. The two velocities point in different directions, so they cannot be added that way, and only $${b}$ m/s points across.`, more: 'Adding sizes works only when two arrows point the same way, like walking forward on a moving sidewalk.' },
    ];
    return {
      idea: 'The boat\'s own speed gets it across. The current only carries it downstream while that happens.',
      simple: 'Walk across a moving sidewalk. You reach the other side just as quickly as on a still floor. But the sidewalk carries you along while you cross.',
      concepts: ['m-velocity', 'm-vector', 'm-relative'],
      figure: fg({}, `A river ${w} m wide seen from above. A ${o} points straight across at ${b} m/s while the current flows to the right at ${c} m/s.`),
      stem: `A ${o} points straight across a river that is $${w}$ m wide. It moves at $${b}$ m/s relative to the water, and the current flows at $${c}$ m/s, as shown. How far downstream does it land?`,
      hint: 'First find how long it takes to cross. Which speed points across the river?',
      ...ordered(choices),
      steps: [
        { title: 'Keep the two directions apart.', text: `Across the river it moves at $${b}$ m/s. Along the river it moves at $${c}$ m/s. Neither one changes the other.`, figure: tri },
        { title: 'Find the crossing time.', text: `$t = \\frac{${w}}{${b}} = ${f3(t)}$ s.`, figure: fg({}, 'The boat crosses the full width of the river.') },
        { title: 'Find the drift in that time.', text: `The current carries it $(${c})(${f3(t)}) = ${f3(d)}$ m downstream.`, figure: fg({ path: true, drift: `${f3(d)} m` }, 'The slanted path of the boat and its drift downstream.') },
      ],
      mistakes: [{ id: 'm-current-slows', text: '**The current does not change the crossing time.** It points along the river, not across.' }, { id: 'm-swap-speeds', text: '**Match each distance with the speed that points the same way.**' }],
      more: `Someone on the bank sees the ${o} move at $\\sqrt{${b}^2 + ${c}^2} = ${s}$ m/s along the slant. To land straight across instead, it would have to point partly upstream.`,
    };
  },
};

export const MECH_L2 = [parts, table, top, range, river];
