// AP Physics C: Mechanics, Unit 3 question templates for lesson 10 (conservation of energy and power). Same shape and helpers as
// unit3.js. Exam-style twins name a private reference in `ref`. DOM-free.
import { pick, ordered } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { curve } from './figures.js';
import { C, aN, one, withIdeas, MS2 } from './unit2.js';
import { W, MS, times, K, U, LOST, barsOf } from './unit3.js';

const G = 9.8, NTH = { 2: 'twice', 4: 'four times', 5: 'five times' };

// Two throws from the same edge at the same speed. Down against level is left out on purpose (that is the reference question).
const THROWS = {
  level: { B: 0, say: 'straight out, level', a: 'goes up first, so it spends extra time in the air', b: 'starts to fall right away', first: 'A has to rise, stop, and come back before it even starts down past the edge.' },
  down: { B: -90, say: 'straight down', a: 'goes up first, so it spends extra time in the air', b: 'is already moving down', first: 'A goes up and comes back to the edge first. From there it repeats exactly what B did.' },
};
const throws = {
  id: 'mech-l10-throw', ref: 'm77', lesson: 10, unit: 3, topic: '3.4', concept: 'Same height, different throws', difficulty: 2, format: 'statements',
  gold: { k: 'level', o: 0 },
  params: (r) => ({ k: pick(r, ['level', 'down']), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: () => ({ 'm-fall-together': ['m-fall-together'], 'm-higher-faster': ['m-higher-faster'], 'm-first-faster': ['m-first-faster'] }),
  make(p) {
    const s = THROWS[p.k], [it, where] = [['tennis ball', 'roof of a school'], ['snowball', 'balcony'], ['orange', 'edge of a cliff']][p.o], two = it === 'orange' ? 'Two equal oranges' : `Two equal ${it}s`, a = { deg: 90, name: 'A' }, b = { deg: s.B, name: 'B' }, g = (x, alt) => F('bridge', { a, b, ...x }, alt);
    const Y = (v) => (t) => 2 + v * t - t * t / 2, Tf = (v) => v + Math.sqrt(v * v + 4), path = (v) => { const T = Tf(v); return curve(Y(v), 0, T, 24); }, vb = p.k === 'down' ? -1 : 0;
    return {
      idea: 'Height and starting speed decide the final speed. The direction of the throw decides only the time.',
      simple: 'Throw a ball up and it comes back to your hand just as fast as it left. So going up first wins nothing. It only takes longer.',
      concepts: ['m-conserve', 'm-ke', 'm-pe', 'm-projectile'],
      figure: g({}, `Two balls leave the edge of a roof. A goes straight up and B goes ${s.say}.`),
      stem: `${two} leave a student's hands at the same moment, from the same spot on the ${where}, and equally fast. The student throws ${it} A straight up and ${it} B ${s.say}. Later, both land on the level ground below. Ignore the air. How do their landings compare?`,
      hint: 'Ask two separate questions. Who spends more time in the air? And how much energy does each one have at the ground?',
      choices: [
        C('B lands before A, and both land with equal speeds.', 'ok', null, 'A needs extra time to go up and back. The energy at the ground is the same for both.', `Right. A ${s.a}. Both start with the same $\\frac{1}{2}mv^2$ and lose the same height, so both end with the same kinetic energy.`, 'Energy gives you the speed in one line, with no time and no angle. But it cannot tell you who lands first.'),
        C('They land together, and with equal speeds.', 'm-fall-together', 'm-fall-together', 'The speeds are right, but the times are not.', `Time in the air depends on the starting velocity up or down. A starts upward, while B ${s.b}. So they cannot land together.`, 'Things land together only if they start with the same velocity up or down. For example, a dropped ball and one rolled off the edge.'),
        C('B lands before A, and A lands with the greater speed.', 'm-higher-faster', 'm-higher-faster', 'A falls from higher up, but it was at rest up there.', 'When A comes back past the edge, it has the same speed it was thrown with. From there it gains exactly as much as B does.', 'Count the energy at the edge on the way down. It is the same amount as at the throw, because gravity gives back what it took.'),
        C('B lands before A, and B lands with the greater speed.', 'm-first-faster', 'm-first-faster', 'Landing first does not mean landing faster.', 'Both fall the same height from the edge to the ground with the same starting speed. So they end with the same kinetic energy.', 'The time and the final speed are two different questions. Do not let the answer to one decide the other.'),
      ], answer: 0,
      steps: [
        W('Split the question in two.', 'Who lands first? That is about time. How fast do they land? That is about energy.', 'Each question has its own tool. Mixing them up is what makes the wrong answers look good.', g({}, 'The two throws at the edge.')),
        W('Compare the times.', `${it[0].toUpperCase() + it.slice(1)} A ${s.a}. ${it[0].toUpperCase() + it.slice(1)} B ${s.b}. So B lands first.`, s.first, F('sketches', { panels: [{ y: 'height', pts: path(1), pts2: path(vb), range: [0, 2.7], tags: [[2.35, 2.1, 'A'], [0.75, 0.75, 'B']] }] }, 'Height against time. The curve for A rises first and reaches the ground later than the dashed curve for B.')),
        W('Compare the energy at the start.', 'Same mass, same speed, same height. So both have the same $\\frac{1}{2}mv^2$ and the same $mgh$.', 'Kinetic energy has no direction. Throwing up, out or down makes no difference to it.', barsOf([['A at the edge', K(0.35), U(0.6)], ['B at the edge', K(0.35), U(0.6)]], 'The same energies for both at the edge.')),
        W('Compare the energy at the ground.', 'All of the $mgh$ has become kinetic energy: $\\frac{1}{2}mv_f^2 = \\frac{1}{2}mv^2 + mgh$. It is the same for both.', 'Gravity is the only force that does work. It gives the same amount to both, because both end up lower by the same height.', barsOf([['A at the ground', K(0.95), U(0)], ['B at the ground', K(0.95), U(0)]], 'The same kinetic energy for both at the ground.')),
        W('Put the two answers together.', 'B lands before A, and both land with the same speed.', 'The directions at the ground can differ. The question asks about speed, which is only the size.'),
      ],
      check: 'Throw a ball straight up and catch it at the same height. It comes back with the same speed. So the trip up cannot change the landing speed.',
      see: { kind: 'throw-angle', params: { angle: 60, v: 12, h: 15 }, say: 'Change only the angle of the throw. The time changes a lot, but the landing speed does not move.' },
      mistakes: [{ id: 'm-higher-faster', text: '**Going up first adds time, not speed.**' }, { id: 'm-fall-together', text: '**Same height does not always mean same time.**' }],
      more: 'The final speed is $v_f = \\sqrt{v^2 + 2gh}$. There is no angle in it and no mass. With air resistance that would change, because a longer path loses more energy.',
    };
  },
};

const winch = {
  id: 'mech-l10-power', ref: 'm76', lesson: 10, unit: 3, topic: '3.5', concept: 'Power from a work formula', difficulty: 1, format: 'number with units',
  gold: { a: 2, b: 6, c: 4, T: 2, o: 0 },
  params: (r) => ({ a: pick(r, [1, 2, 3]), b: pick(r, [2, 4, 5, 6, 8]), c: pick(r, [3, 4, 6, 9]), T: pick(r, [2, 3, 4]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => distinct([winch.solve(p), ...Object.values(winch.traps(p)).flat()]),
  solve: (p) => 3 * p.a * p.T ** 2 + p.b,
  traps: (p) => { const w = p.a * p.T ** 3 + p.b * p.T + p.c; return { 'm-power-average': [w / p.T], 'm-power-is-work': [w], 'm-lost-term': [3 * p.a * p.T ** 2] }; },
  make(p) {
    const { a, b, c, T } = p, [who, what] = [['winch', 'boat'], ['electric motor', 'elevator car'], ['rower', 'boat']][p.o], as = a === 1 ? '' : a, w = (t) => a * t ** 3 + b * t + c, P = winch.solve(p), Q = winch.traps(p), num = (x) => `$${f3(x)}$ W`, hi = T + 1, st = [5, 10, 20, 50, 100].find((s) => w(hi) / s <= 7);
    const ax = { x: [0, hi, 1], y: [0, Math.ceil(w(hi) / st) * st, st], xl: 't (s)', yl: 'W (J)' }, pts = curve(w, 0, hi, 24), g = (x, alt) => F('plot', { ...ax, curves: [{ pts }], ...x }, alt), tan = [[T - 0.7, w(T) - 0.7 * P], [T + 0.7, w(T) + 0.7 * P]].map(([x, y]) => [x, Math.max(0, Math.min(ax.y[1], y))]);
    return {
      idea: 'Power is how fast the work is being done, so take the derivative of the work.',
      simple: 'Work is like the money you have earned so far. Power is how fast you are earning right now. To know that, you need to see how quickly the total is growing.',
      concepts: ['m-power', 'm-work', 'm-derivative'],
      figure: g({ dots: [[T, w(T)]] }, 'A graph of work against time that curves upward, with one point marked.'),
      stem: `${/^[aeiou]/.test(who) ? 'An' : 'A'} ${who} moves ${/^[aeiou]/.test(what) ? 'an' : 'a'} ${what}. By the time $t$, the total work done on the ${what} is $W(t) = ${as}t^3 + ${b}t + ${c}$, with $W$ in joules and $t$ in seconds, as graphed. At what rate is energy being given to the ${what} at the instant $t = ${T}$ s, marked by the dot?`,
      hint: 'A rate at one instant is a slope. Which graph has it?',
      ...ordered([
        C(num(P), P, null, 'The rate at one instant is the derivative of the work.', `Right. $P = \\frac{dW}{dt} = ${3 * a}t^2 + ${b}$. At $t = ${T}$ s this is $${3 * a}(${T})^2 + ${b} = ${f3(P)}$ W.`, `The plain number $${c}$ disappears. It is work that was done before the clock started, so it says nothing about the rate now.`),
        C(num(Q['m-power-average'][0]), Q['m-power-average'][0], 'm-power-average', 'This is the total divided by the time, an average from the start.', `$\\frac{W}{t} = \\frac{${f3(w(T))}}{${T}} = ${f3(w(T) / T)}$ W spreads the work evenly. But the graph gets steeper, so right now the rate is different.`, 'It also counts the work that was there at the start. An average over some time is $\\frac{\\Delta W}{\\Delta t}$, with a change on top.'),
        C(num(Q['m-power-is-work'][0]), Q['m-power-is-work'][0], 'm-power-is-work', 'This is the work so far, in joules, not a rate.', `$W(${T}) = ${f3(w(T))}$ J is the height of the graph at the dot. The power is its steepness there.`, 'Your distance from home is not your speed. In the same way, the work done so far is not the power.'),
        C(num(Q['m-lost-term'][0]), Q['m-lost-term'][0], 'm-lost-term', 'One term of the derivative is missing.', `The derivative of $${b}t$ is $${b}$, not zero. So the power is $${f3(3 * a * T * T)} + ${b}$ W.`, `Only the plain number $${c}$ turns into zero. The term $${b}t$ grows steadily, so it adds a steady $${b}$ W.`),
      ]),
      steps: [
        W('Say what is asked.', '"At what rate is energy being given" means **power**, in watts.', 'One watt is one joule each second. The word "rate" always tells you that something is divided by time.', g({ dots: [[T, w(T)]] }, 'The work graph with the moment marked.')),
        W('Link power and work.', 'Power at one instant is $P = \\frac{dW}{dt}$, the slope of this graph.', 'The graph shows the total so far. How steeply it climbs shows how fast the total is growing.', g({ curves: [{ pts }, { pts: tan, cls: 'qf-neg' }], dots: [[T, w(T)]] }, 'A straight line touches the work graph at the marked point. Its slope is the power.')),
        W('Take the derivative.', `$P(t) = ${3 * a}t^2 + ${b}$. The plain $${c}$ is gone.`, 'A number with no $t$ never changes, so it adds nothing to the rate. Each power of $t$ comes down in front.', F('plot', { x: [0, hi, 1], y: (() => { const top = 3 * a * hi * hi + b, s = [5, 10, 20, 50].find((q) => top / q <= 7); return [0, Math.ceil(top / s) * s, s]; })(), xl: 't (s)', yl: 'P (W)', curves: [{ pts: curve((t) => 3 * a * t * t + b, 0, hi, 24), cls: 'qf-acc2' }], dots: [[T, P]] }, 'A graph of the power against time, with the moment marked.')),
        W('Put in the time.', `$P(${T}) = ${3 * a}(${T})^2 + ${b} = ${f3(3 * a * T * T)} + ${b} = ${f3(P)}$ W.`, 'The time goes in last. If you put it in first, you get one number, and one number has no slope.'),
      ],
      check: `Work out $W$ a tenth of a second before and after $t = ${T}$ s. Divide the difference by $0.2$ s. You should get nearly the same power.`,
      see: { kind: 'curve-slide', params: { curve: 'cup', t: 4 }, say: 'Imagine this curve is the work done so far. The slope of the line that touches it is the power.' },
      mistakes: [{ id: 'm-power-average', text: '**$\\frac{W}{t}$ is an average.** At one instant, use a derivative.' }, { id: 'm-power-is-work', text: '**Joules are not watts.** Do not stop at $W$.' }],
      more: 'You can go back the other way too. The work between two times is the integral of the power, the area under the graph of $P$ against $t$.',
    };
  },
};

const SLIDES = [['child on a sled', 'snowy hill', 'sled'], ['skier', 'slope', 'skier'], ['crate', 'curved chute', 'crate']];
const rough = {
  id: 'mech-l10-friction', ref: null, lesson: 10, unit: 3, topic: '3.4', concept: 'Energy lost to friction', difficulty: 2, format: 'number with units',
  gold: { m: 20, h: 5, q: 300, o: 0 },
  params: (r) => ({ m: pick(r, [10, 20, 30, 40, 50]), h: pick(r, [2, 3, 4, 5, 6, 8]), q: pick(r, [100, 200, 300, 400, 500, 600]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const e = p.m * G * p.h; return p.q > 0.12 * e && p.q < 0.7 * e && distinct([rough.solve(p), ...Object.values(rough.traps(p)).flat()]); },
  solve: (p) => Math.sqrt((2 * (p.m * G * p.h - p.q)) / p.m),
  traps: (p) => ({ 'm-friction-missing': [Math.sqrt(2 * G * p.h)], 'm-friction-adds': [Math.sqrt((2 * (p.m * G * p.h + p.q)) / p.m)], 'm-speed-root': [(2 * (p.m * G * p.h - p.q)) / p.m] }),
  make(p) {
    const { m, h, q } = p, [who, on, it] = SLIDES[p.o], e = m * G * h, k = e - q, v = rough.solve(p), T = rough.traps(p), g = (x, alt) => F('hill', { h: 'h', ...x }, alt);
    return {
      idea: 'What is left of the stored energy after friction takes its share becomes kinetic energy.',
      simple: 'You start with ten coins and spend three on the way. You arrive with seven. Energy works the same way, and friction is the one taking coins.',
      concepts: ['m-conserve', 'm-pe', 'm-ke', 'm-friction'],
      figure: g({ at: 'top' }, `A ${it} at the top of a hill of height h.`),
      stem: `A ${who} with a total mass of $${m}$ kg starts from rest at the top of a ${on} of height $h = ${one(h)}$ m, as shown. On the way down, friction turns $${q}$ J of mechanical energy into heat. How fast is the ${it} moving at the bottom? Use $g = 9.8${MS2}$.`,
      hint: 'Start with the stored energy at the top. Who gets how much of it?',
      ...ordered([
        C(MS(v), v, null, 'Stored energy minus the heat leaves the kinetic energy.', `Right. $mgh = (${m})(9.8)(${h}) = ${f3(e)}$ J. Friction takes $${q}$ J, so $K = ${f3(k)}$ J. Then $v = \\sqrt{\\frac{2(${f3(k)})}{${m}}} = ${f3(v)}$ m/s.`, 'The shape of the hill never mattered, only its height and the energy that was lost.'),
        C(MS(T['m-friction-missing'][0]), T['m-friction-missing'][0], 'm-friction-missing', 'This is the speed with no friction at all.', `$\\sqrt{2gh} = ${f3(T['m-friction-missing'][0])}$ m/s needs all $${f3(e)}$ J. But $${q}$ J of it turned into heat on the way.`, 'It is still useful as an upper limit. With friction, the real speed has to come out lower.'),
        C(MS(T['m-friction-adds'][0]), T['m-friction-adds'][0], 'm-friction-adds', 'This adds the lost energy instead of taking it away.', `This uses $${f3(e)} + ${q}$ J. Friction cannot give it extra energy on the way down. Subtract the $${q}$ J.`, 'Compare it with the speed on a smooth hill. This one is even faster, so something has to be wrong.'),
        C(MS(T['m-speed-root'][0]), T['m-speed-root'][0], 'm-speed-root', 'This is the speed squared. Take the square root.', `$\\frac{2K}{m} = ${f3(v * v)}$ is $v^2$, in m²/s². Its square root is $${f3(v)}$ m/s.`, `That would be about ${Math.round(v * v * 2.237)} miles per hour at the bottom of a ${h} m hill. Does that sound right?`),
      ]),
      steps: [
        W('Find the energy at the top.', `It is at rest, so all of the energy is stored: $mgh = (${m})(9.8)(${h}) = ${f3(e)}$ J.`, 'You can choose where the height is zero. The bottom is the easiest place, because then nothing is stored there.', g({ at: 'top', ghost: 'floor' }, 'The object at the top, and the place where it will be at the bottom.')),
        W('Take away what friction gets.', `$${f3(e)} - ${q} = ${f3(k)}$ J is left.`, 'The snow and the surface get a bit warmer. That energy is not gone, but it is no longer energy of motion.', barsOf([['top', U(1, 'mgh')], ['bottom', K(k / e), LOST(q / e, 'heat')]], 'The stored energy splits into kinetic energy and heat.')),
        W('Say what the rest becomes.', `At the bottom nothing is stored. So the $${f3(k)}$ J is all kinetic energy: $\\frac{1}{2}mv^2 = ${f3(k)}$ J.`, 'Energy has only two pockets here, height and motion. One is empty at the bottom, so the rest is in the other.', g({ at: 'floor', v: 'v' }, 'The object at the bottom of the hill with speed v.')),
        W('Solve for the speed.', `$v = \\sqrt{\\frac{2(${f3(k)})}{${m}}} = ${f3(v)}$ m/s.`, 'With friction the mass does not cancel, because the heat was given in joules. So you need the mass here.'),
      ],
      check: `Without friction the speed would be $\\sqrt{2gh} = ${f3(Math.sqrt(2 * G * h))}$ m/s. Your answer must be a bit less than that.`,
      see: { kind: 'energy-ramp', params: { h: 3, friction: 0.1 }, say: 'Press play and watch the bars. A little heat appears each time, and the moving energy shrinks.' },
      mistakes: [{ id: 'm-friction-missing', text: '**Do not forget the energy that turned into heat.**' }, { id: 'm-friction-adds', text: '**Friction takes energy away.** Subtract it.' }],
      more: 'If you know the friction force instead, the energy lost is $f$ times the length of the path, not the height. A longer path loses more.',
    };
  },
};

const LOOPK = { 3: '3R', 3.5: '\\frac{7}{2}R', 4: '4R', 4.5: '\\frac{9}{2}R', 5: '5R', 6: '6R' };
const loop = {
  id: 'mech-l10-loop', ref: null, lesson: 10, unit: 3, topic: '3.4', concept: 'Force at the top of a loop', difficulty: 3, format: 'expression',
  gold: { k: 3, o: 0 },
  params: (r) => ({ k: pick(r, [3, 3.5, 4, 4.5, 5, 6]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => 2 * p.k - 5,
  traps: (p) => ({ 'm-loop-no-weight': [2 * p.k - 4], 'm-loop-plus': [2 * p.k - 3], 'm-loop-bottom': [2 * p.k - 1] }),
  make(p) {
    const { k } = p, it = ['small block', 'toy car', 'marble-sized cart'][p.o], h = LOOPK[k], s = it.split(' ').pop(), N = 2 * k - 5, d = f3(2 * k - 4), mg = (x) => times(x, 'mg'), g = (x, alt) => F('hill', { loop: 'R', hR: Math.min(4.3, k), h: 'h', ...x }, alt);
    return {
      idea: 'Use energy to get the speed at the top of the loop, and then use the forces toward the center.',
      simple: 'On a loop ride you feel pressed into your seat at the top. If the ride is fast, the track pushes hard. If it is too slow, you would fall out.',
      concepts: ['m-conserve', 'm-centripetal', 'm-normal', 'm-weight'],
      figure: g({ at: 'top' }, 'A track that runs down from a height h and then around a loop of radius R.'),
      stem: `A ${it} of mass $m$ is let go from rest at a height $h = ${h}$ on a smooth track. It slides down and then around the inside of a loop of radius $R$, as shown. How hard does the track push on the ${s} at the highest point of the loop?`,
      hint: 'First find $v^2$ at the top of the loop from energy. Then ask which forces point to the center there.',
      ...ordered([
        C(mg(N), N, null, 'Energy gives the speed, and then gravity and the track share the job.', `Right. The drop is $h - 2R = ${f3(k - 2)}R$, so $v^2 = ${d}gR$. At the top, $N + mg = \\frac{mv^2}{R} = ${d}mg$. So $N = ${f3(N)}mg$.`, 'This uses two tools, one after the other. Energy gives a speed, and the second law turns a speed into a force.'),
        C(mg(2 * k - 4), 2 * k - 4, 'm-loop-no-weight', 'This is the total force toward the center. Gravity supplies part of it.', `$\\frac{mv^2}{R} = ${d}mg$ is what both forces must add up to. Gravity already gives one $mg$ of it, so the track gives the rest.`, 'At the top, down is toward the center. So gravity helps, and the track has less to do.'),
        C(mg(2 * k - 3), 2 * k - 3, 'm-loop-plus', 'The weight has the wrong sign. This would be right if gravity pointed away from the center.', `This solves $N - mg = \\frac{mv^2}{R}$. At the top, both $N$ and $mg$ point down, toward the center. So it is $N + mg$.`, 'The car is on the inside of the loop, under the track. The track can only push it down there.'),
        C(mg(2 * k - 1), 2 * k - 1, 'm-loop-bottom', 'This uses the speed at the bottom of the loop.', `At the bottom $v^2 = 2gh = ${f3(2 * k)}gR$. Climbing to the top of the loop costs $mg(2R)$, so the speed there is lower.`, 'A common rule: the height in the energy equation is the **drop** from the start to the point you care about.'),
      ]),
      steps: [
        W('Plan the path.', `You want a force at the top of the loop. A circle needs $\\frac{mv^2}{R}$, so you need the speed there first.`, 'Work backward from what is asked. The force needs a speed, and the speed comes from energy.', g({ at: 'top', ghost: 'loop' }, 'The start at the top of the track, and the highest point of the loop.')),
        W('Find how far it drops.', `The top of the loop is $2R$ above the floor. So the drop is $h - 2R = ${f3(k - 2)}R$.`, 'The loop is a circle of radius $R$, so it is two radii tall. Only the difference in height counts for energy.', barsOf([['start', U(1), K(0)], ['top of loop', U(2 / k), K(1 - 2 / k)]], 'All the energy is stored at the start. At the top of the loop, part of it is kinetic.')),
        W('Use energy for the speed.', `$\\frac{1}{2}mv^2 = mg(${f3(k - 2)}R)$, so $v^2 = ${d}gR$.`, 'The track is smooth, and its push is always at a right angle to the motion. So only gravity does work.', g({ at: 'loop', arrows: [[180, 44, 'v', 'qf-net']] }, 'The object at the top of the loop, moving to the left.')),
        W('Draw the forces at the top.', `The weight and the push of the track both point down, toward the center: $N + mg = \\frac{mv^2}{R}$.`, 'It is on the inside, below the track. So the track is above it and can only push down.', F('circle', { at: 90, R: 66, center: 'dot', arrows: [{ dir: -90, len: 34, label: 'mg', cls: 'qf-neg', lx: -10, anchor: 'end' }, { dir: -90, len: 50, label: 'N', cls: 'qf-acc2', lx: 10 }] }, 'At the top of the loop both the weight and the normal force point down to the center.')),
        W('Solve for the push.', `$N = \\frac{m(${d}gR)}{R} - mg = ${d}mg - mg = ${f3(N)}mg$.`, 'The radius cancels. So a small loop and a big loop give the same answer, if the start is at the same number of radii.'),
      ],
      check: 'Try $h = \\frac{5}{2}R$. The push comes out as zero, and the object barely makes it around. Any higher start has to give a positive push.',
      see: { kind: 'circular', params: { r: 2, v: 6, m: 1 }, say: 'Change the speed. The pull toward the center has to grow with the square of the speed.' },
      mistakes: [{ id: 'm-loop-no-weight', text: '**Gravity helps at the top.** The track does only the rest.' }, { id: 'm-loop-bottom', text: '**Use the speed at the top,** not at the bottom.' }],
      more: 'At the lowest start that still works, $N = 0$ at the top. Then $mg = \\frac{mv^2}{R}$ gives $v^2 = gR$, and energy gives $h = \\frac{5}{2}R$.',
    };
  },
};

const launch = {
  id: 'mech-l10-spring', ref: null, lesson: 10, unit: 3, topic: '3.4', concept: 'From a spring to friction', difficulty: 2, format: 'number with units',
  gold: { m: 0.5, k: 200, x: 10, mu: 0.4, o: 0 },
  params: (r) => ({ m: pick(r, [0.2, 0.4, 0.5, 0.8, 1]), k: pick(r, [100, 150, 200, 250, 300, 400]), x: pick(r, [5, 8, 10, 12, 15]), mu: pick(r, [0.2, 0.25, 0.3, 0.4, 0.5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const d = launch.solve(p); return d > 0.2 && d < 4 && distinct([d, ...Object.values(launch.traps(p)).flat()]); },
  solve: (p) => (p.k * (p.x / 100) ** 2) / (2 * p.mu * p.m * G),
  traps: (p) => { const d = launch.solve(p); return { 'm-ke-half': [2 * d], 'm-force-not-energy': [(p.k * p.x) / 100 / (p.mu * p.m * G)], 'm-mu-missing': [d * p.mu] }; },
  make(p) {
    const { m, k, x, mu } = p, it = ['wooden block', 'game piece', 'box'][p.o], s = it.split(' ').pop(), xm = x / 100, e = (k * xm * xm) / 2, f = mu * m * G, d = launch.solve(p), T = launch.traps(p), M = (v) => `$${f3(v)}$ m`, g = (q, alt) => F('bumper', q, alt);
    return {
      idea: 'Friction has to take away exactly the energy that the spring had stored.',
      simple: 'A toy with a spring shoots a block across the floor. The spring gives it some energy, like a full tank. Rubbing on the floor uses it up, bit by bit, until the tank is empty.',
      concepts: ['m-spring', 'm-pe', 'm-work', 'm-mu', 'm-friction'],
      figure: g({ squeeze: 0.9, k: 'k', x: 'x', patch: 'd', stop: 238 }, 'A block presses a spring against a wall by x. To the right is a rough strip of floor, where the block stops after a distance d.'),
      stem: `A $${f3(m)}$ kg ${it} is pushed against a spring with spring constant $k = ${k}$ N/m, so that the spring is squeezed by $x = ${x}$ cm. The ${s} is let go. The floor under the spring is smooth, but then comes a rough part with a coefficient of kinetic friction of $${mu.toFixed(2)}$. What distance $d$ does the ${s} slide on the rough part before it stops? Use $g = 9.8${MS2}$.`,
      hint: 'At the start all of the energy is in the spring. At the end there is none left. Who took it?',
      ...ordered([
        C(M(d), d, null, 'The energy of the spring equals the work that friction does.', `Right. The spring stores $\\frac{1}{2}(${k})(${f3(xm)})^2 = ${f3(e)}$ J. Friction is $\\mu_kmg = ${f3(f)}$ N. So $d = \\frac{${f3(e)}}{${f3(f)}} = ${f3(d)}$ m.`, 'You never needed the speed in between. Energy lets you jump straight from the start to the end.'),
        C(M(T['m-ke-half'][0]), T['m-ke-half'][0], 'm-ke-half', 'The one half in the spring energy is missing.', `This uses $kx^2 = ${f3(2 * e)}$ J. A spring stores $\\frac{1}{2}kx^2$, because its push starts at zero and grows only bit by bit.`, 'On a graph of force against squeeze, the energy is a triangle. A triangle is half of its rectangle.'),
        C(M(T['m-force-not-energy'][0]), T['m-force-not-energy'][0], 'm-force-not-energy', 'This divides a force by a force. That gives a plain number, not a distance.', `$\\frac{kx}{\\mu_kmg}$ compares the push of the spring with friction. Its units cancel, so it cannot be a length in meters.`, 'Check the units before you trust a number. Energy in joules divided by a force in newtons gives meters.'),
        C(M(T['m-mu-missing'][0]), T['m-mu-missing'][0], 'm-mu-missing', 'This uses the whole weight as the friction.', `The friction is $\\mu_kmg = ${f3(f)}$ N, not $mg = ${f3(m * G)}$ N. A smaller force needs a longer distance to take the energy away.`, 'On a floor with a coefficient of one, this would be right. Most floors are more slippery than that.'),
      ]),
      steps: [
        W('Look at the start and the end.', `At the start the ${s} is at rest, and the spring holds all the energy. At the end it is at rest again.`, 'The middle is complicated: the push changes and the speed changes. Energy lets you skip all of that.', g({ squeeze: 0.9, k: 'k', x: 'x', patch: 'd', stop: 238 }, 'The squeezed spring at the start, and the place where the block stops.')),
        W('Find the stored energy.', `$x = ${x}$ cm $= ${f3(xm)}$ m. $U = \\frac{1}{2}kx^2 = \\frac{1}{2}(${k})(${f3(xm)})^2 = ${f3(e)}$ J.`, 'The spring constant is in newtons per meter. So the squeeze has to be in meters, or the units will not fit.', F('plot', { x: [0, 4, 1], y: [0, 4, 1], blank: true, xl: 'x', yl: 'F', curves: [{ pts: [[0, 0], [3.4, 3.4]] }], shade: [[[0, 0], [3.4, 3.4]]] }, 'The push of the spring against the squeeze. The shaded triangle is the stored energy.')),
        W('Find the friction.', `On a level floor $N = mg$. So $f = \\mu_kmg = (${mu.toFixed(2)})(${f3(m)})(9.8) = ${f3(f)}$ N.`, 'Friction is the only force along the rough part. It stays the same the whole way.', F('fbd', { shape: 'box', ground: true, cy: 100, forces: [{ deg: 90, len: 44, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: 44, label: 'mg', cls: 'qf-neg' }, { deg: 180, len: 50, label: 'f', cls: 'qf-pos' }] }, 'The block on the rough floor with its weight, the normal force, and friction to the left.')),
        W('Let friction take it all.', `$fd = U$, so $d = \\frac{${f3(e)}}{${f3(f)}} = ${f3(d)}$ m.`, `Friction takes $${f3(f)}$ joules for each meter. Divide to see how many meters it takes until nothing is left.`, barsOf([['start', U(0.85, 'spring')], ['sliding', K(0.5), LOST(0.35, 'heat')], ['end', LOST(0.85, 'heat')]], 'The spring energy turns into motion and then into heat.')),
      ],
      check: 'Squeeze the spring twice as far. It should store four times the energy, and the distance should be four times as long. Does your formula say that?',
      see: { kind: 'work-area', params: { a: 0, b: 8, x: 4 }, say: 'This force grows evenly, like the push of a spring. The area is a triangle, and that is where the one half comes from.' },
      mistakes: [{ id: 'm-ke-half', text: '**A spring stores $\\frac{1}{2}kx^2$,** not $kx^2$.' }, { id: 'm-force-not-energy', text: '**Set energy equal to energy,** never to a force.' }],
      more: 'The mass of the block changes the answer. A lighter block has less friction on it, so it slides farther with the same energy.',
    };
  },
};

const cruise = {
  id: 'mech-l10-cruise', ref: null, lesson: 10, unit: 3, topic: '3.5', concept: 'Power against air resistance', difficulty: 3, format: 'expression',
  gold: { n: 2, o: 0 },
  params: (r) => ({ n: pick(r, [2, 4, 5]), o: pick(r, [0, 1, 2]) }),
  solve: (p) => p.n ** 3,
  traps: (p) => ({ 'm-power-is-force': [p.n ** 2], 'm-power-linear': [p.n], 'm-times-not-power': [3 * p.n] }),
  make(p) {
    const { n } = p, [it, who] = [['electric car', 'motor'], ['cyclist', 'cyclist'], ['race car', 'engine']][p.o], A = /^[aeiou]/.test(it) ? 'An' : 'A', own = it === who ? 'the rider' : `the ${who}`, q = n ** 3;
    return {
      idea: 'Power is force times speed, so a drag that grows with the square of the speed needs a power that grows with the cube.',
      simple: 'Stick your hand out of a car window. Faster means a much harder push from the air. And you also cover more road each second, so you fight that push more often.',
      concepts: ['m-power', 'm-drag'],
      figure: F('tow', { v: 'v', f: 'F_D', deg: 0, F: 'F' }, 'An object moving right at speed v, with a forward push F and a drag force against it.'),
      stem: `${A} ${it} moves along a level road at a steady speed $v$. ${own[0].toUpperCase() + own.slice(1)} supplies a forward push $F$ that balances the drag force $F_D$. The drag is proportional to $v^2$, and other friction is too small to matter. At this speed, the power needed is $P$. How much power is needed to keep a steady speed of $${n}v$?`,
      hint: 'How does the force change? Then use power = force times speed.',
      ...ordered([
        C(times(q, 'P'), q, null, 'The force grows with the square of the speed, and the speed itself counts once more.', `Right. The drag becomes $${n}^2 = ${n * n}$ times as big. Power is $Fv$, and $v$ is $${n}$ times as big too. So the power is $${n * n} \\times ${n} = ${q}$ times as big.`, 'This is why top speed is so expensive. A car needs a much stronger engine to go only a little faster.'),
        C(times(n * n, 'P'), n * n, 'm-power-is-force', 'This is how the force changes. Power needs one more factor of the speed.', `$${n * n}$ is right for the drag force. But $P = Fv$, and the speed also went up, by a factor of $${n}$.`, 'In each second it travels farther. So the bigger push also acts over more road every second.'),
        C(times(n, 'P'), n, 'm-power-linear', 'This would be right if the drag stayed the same.', `With a constant force, $P = Fv$ would grow in step with the speed. Here the force itself becomes $${n * n}$ times as big.`, 'Sliding friction is like that: its size does not depend on speed. Air is different, and pushes back harder the faster you go.'),
        C(times(3 * n, 'P'), 3 * n, 'm-times-not-power', 'This multiplies by three instead of taking the third power.', `The third power of $${n}$ is $${n} \\times ${n} \\times ${n} = ${q}$. Three times $${n}$ is only $${3 * n}$.`, 'Write out the factors one by one: two from the drag and one from the speed. Then multiply them.'),
      ]),
      steps: [
        W('Balance the forces.', 'The speed is steady, so the push equals the drag: $F = F_D$.', 'If the push were bigger, it would speed up. If it were smaller, it would slow down. Steady means they match.', F('fbd', { shape: 'car', ground: true, cy: 104, forces: [{ deg: 0, len: 66, label: 'F', cls: 'qf-acc' }, { deg: 180, len: 66, label: 'F_D', cls: 'qf-pos' }] }, 'A forward push and an equal drag force backward.')),
        W('See how the force changes.', `The drag goes with $v^2$. At $${n}v$ it is $${n}^2 = ${n * n}$ times as big.`, 'Going faster hits more air each second, and hits it harder. Those two effects give the square.', F('plot', { x: [0, n, 1], y: [0, n * n, n === 2 ? 1 : n === 4 ? 4 : 5], xl: 'v', yl: 'F', curves: [{ pts: curve((v) => v * v, 0, n, 24) }], dots: [[1, 1], [n, n * n]] }, 'The drag force against speed, a curve that gets steeper.')),
        W('Use power as force times speed.', '$P = Fv$. Each second it moves a distance $v$, against a force $F$.', 'Work is force times distance. Divide by the time, and distance over time becomes speed.', F('tow', { v: 'v', F: 'F', deg: 0, d: 'v × 1 s', ghost: true }, 'In one second the object moves a distance equal to its speed, pushed by F.')),
        W('Multiply both changes.', `$${n * n}$ from the force and $${n}$ from the speed: $${n * n} \\times ${n} = ${q}$. The power is $${q}P$.`, 'Both factors of the power went up, so multiply the two changes. Together they make the third power.'),
      ],
      check: 'Write it with letters: $P = (cv^2)v = cv^3$. Put in the new speed, and the third power of the number comes out in front.',
      mistakes: [{ id: 'm-power-is-force', text: '**Do not stop at the force.** Power has one more $v$.' }, { id: 'm-power-linear', text: '**Drag is not constant.** It grows with speed.' }],
      more: 'The energy for a trip is force times distance, and the distance is the same. So the energy grows only with $v^2$. The power grows faster, because the trip is also shorter in time.',
    };
  },
};

const steady = {
  id: 'mech-l10-steady', ref: null, lesson: 10, unit: 3, topic: '3.5', concept: 'Speed from a constant power', difficulty: 2, format: 'number with units',
  gold: { m: 50, P: 400, t: 9, o: 0 },
  params: (r) => ({ m: pick(r, [20, 40, 50, 80, 100]), P: pick(r, [100, 200, 300, 400, 500, 600]), t: pick(r, [3, 4, 5, 6, 8, 9]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const v = steady.solve(p); return v > 3 && v < 25 && distinct([v, ...Object.values(steady.traps(p)).flat()]); },
  solve: (p) => Math.sqrt((2 * p.P * p.t) / p.m),
  traps: (p) => ({ 'm-speed-root': [(2 * p.P * p.t) / p.m], 'm-ke-half': [Math.sqrt((p.P * p.t) / p.m)], 'm-power-no-time': [Math.sqrt((2 * p.P) / p.m)] }),
  make(p) {
    const { m, P, t } = p, it = ['electric cart', 'small electric scooter', 'robot'][p.o], s = it.split(' ').pop(), v = steady.solve(p), T = steady.traps(p), e = P * t;
    const g = (x, alt) => F('tow', { deg: 0, ...x }, alt);
    return {
      idea: 'A constant power adds the same energy every second, so find the energy first and then the speed.',
      simple: 'A tap fills a bucket with the same amount of water every second. After some time you know how much is in it. A motor with constant power fills something with energy the same way.',
      concepts: ['m-power', 'm-ke', 'm-work'],
      figure: g({ v: 'v', F: 'F' }, `An ${it} pushed forward by a force F, moving with speed v.`),
      stem: `The motor of ${/^[aeiou]/.test(it) ? 'an' : 'a'} ${it} gives it a constant power of $${P}$ W. The motor makes a forward force $F$ on the level ground, and no energy is lost. The ${s} has a mass of $${m}$ kg and starts from rest. What is its speed $v$ after $${one(t)}$ s?`,
      hint: 'How many joules does the motor deliver in this time? Where do they go?',
      ...ordered([
        C(MS(v), v, null, 'Power times time gives the energy, and all of it becomes motion.', `Right. The energy is $Pt = (${P})(${f3(t)}) = ${f3(e)}$ J. Then $\\frac{1}{2}mv^2 = ${f3(e)}$ gives $v = \\sqrt{\\frac{2(${f3(e)})}{${m}}} = ${f3(v)}$ m/s.`, 'The speed grows with the square root of the time. To go twice as fast, it needs four times as long.'),
        C(MS(T['m-speed-root'][0]), T['m-speed-root'][0], 'm-speed-root', 'This is the speed squared. Take the square root.', `$\\frac{2Pt}{m} = ${f3(v * v)}$ is $v^2$. The speed is $\\sqrt{${f3(v * v)}} = ${f3(v)}$ m/s.`, 'Units catch this. Joules divided by kilograms are m²/s², and a speed is in m/s.'),
        C(MS(T['m-ke-half'][0]), T['m-ke-half'][0], 'm-ke-half', 'The one half in the kinetic energy is missing.', `This sets $mv^2 = Pt$. The kinetic energy is $\\frac{1}{2}mv^2$, so there has to be a factor of two under the root.`, 'Put this speed back into $\\frac{1}{2}mv^2$. You get only half of the energy that the motor gave.'),
        C(MS(T['m-power-no-time'][0]), T['m-power-no-time'][0], 'm-power-no-time', 'This uses the energy of only one second.', `$${P}$ W means $${P}$ J **each second**. After $${f3(t)}$ s the motor has delivered $${f3(e)}$ J, not $${P}$ J.`, 'Watts and joules are different things. One is how fast the energy flows, and the other is how much has flowed.'),
      ]),
      steps: [
        W('Read the word "constant."', `The **power** is constant, not the force. So $v = v_0 + at$ does not work.`, 'Since $P = Fv$, the force has to drop as the speed grows. So the acceleration keeps changing.', F('sketches', { panels: [{ y: 'v', pts: curve(Math.sqrt, 0, 4, 30) }, { y: 'F', pts: curve((x) => 1 / Math.sqrt(x + 0.12), 0, 4, 30), range: [0, 3] }] }, 'The speed rises and bends over, while the force drops.')),
        W('Find the energy delivered.', `Work $= Pt = (${P}\\text{ J/s})(${f3(t)}\\text{ s}) = ${f3(e)}$ J.`, 'The same number of joules arrives every second. So multiply by the number of seconds.', F('plot', { x: [0, 4, 1], y: [0, 4, 1], blank: true, xl: 't', yl: 'P', curves: [{ pts: [[0, 2.6], [3.4, 2.6]] }], shade: [[[0, 2.6], [3.4, 2.6]]] }, 'Power against time is a level line. The shaded rectangle is the energy.')),
        W('Say where it goes.', `Nothing is lost and the ground is level. So all $${f3(e)}$ J becomes kinetic energy.`, 'It started from rest with zero kinetic energy. So the energy at the end is exactly what the motor gave.', barsOf([['start', K(0)], ['motor gives', ['Pt', 0.9, 'qf-acc']], ['end', K(0.9)]], 'No energy at the start. What the motor gives becomes kinetic energy.')),
        W('Turn it into a speed.', `$\\frac{1}{2}(${m})v^2 = ${f3(e)}$, so $v = \\sqrt{\\frac{2(${f3(e)})}{${m}}} = ${f3(v)}$ m/s.`, 'Multiply by two, divide by the mass, and take the root. Those moves undo the energy formula.'),
      ],
      check: `Put the speed back: $\\frac{1}{2}(${m})(${f3(v)})^2$ should give about $${f3(e)}$ J. Also ask if ${f3(v)} m/s sounds possible.`,
      mistakes: [{ id: 'm-power-no-time', text: '**A watt is a joule each second.** Multiply by the time.' }, { id: 'm-speed-root', text: '**Take the square root at the end.**' }],
      more: 'With letters: $v = \\sqrt{\\frac{2Pt}{m}}$. It speeds up quickly at first and then more and more slowly, even with no drag at all.',
    };
  },
};

export const MECH_L10 = [throws, winch, rough, loop, launch, cruise, steady].map(withIdeas);
