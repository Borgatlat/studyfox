// AP Physics C: Mechanics lesson 11: momentum and impulse (interactive blocks, js/content/blocks.js). Official topics 4.1 and 4.2.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
// Keeps the id `momentum` of the old short lesson, so links and progress still work.
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const P = (v, t = 'p') => [t, v, 'qf-acc'];
const push = Array.from({ length: 21 }, (_, i) => [+(i / 5).toFixed(2), +(12 * (i / 5) - 3 * (i / 5) ** 2).toFixed(3)]);
const line = (k) => ({ from: -3.2, to: 2.4, step: k, names: ['before: −8.0', 'after: +6.0', 'change: +14.0'], ends: ['down', 'up'] });

export const MECH_MOMENTUM = {
  id: 'momentum',
  title: 'Momentum and impulse',
  mins: 24,
  body: R`
<ul>
  <li><b>Momentum</b> is mass times velocity: $\vec{p} = m\vec{v}$. It is an arrow, so the direction counts. On a line, use plus and minus.</li>
  <li><b>Impulse</b> is the push added up over time: $\vec{J} = \int \vec{F}\,dt = \Delta\vec{p}$. It is the area under a graph of force against time.</li>
  <li><b>Net force</b> is the slope of momentum: $\vec{F}_{net} = \frac{d\vec{p}}{dt}$.</li>
  <li><b>Bounce:</b> the direction flips, so the two speeds <b>add</b>: $J = m(v_{in} + v_{out})$.</li>
  <li><b>Average force:</b> $F_{avg} = \frac{\Delta p}{\Delta t}$. The same change in a longer time needs a smaller force.</li>
  <li><b>Center of mass:</b> $\vec{v}_{cm} = \frac{\sum m\vec{v}}{\sum m}$. Energy and momentum are linked by $K = \frac{p^2}{2m}$.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'How hard is it to stop?' },
    { type: 'reveal', prompt: 'A bowling ball and a tennis ball roll toward your foot at the same speed. Which one do you not want to stop with your toes? Why?', label: 'Show me', html: R`<p><b>The bowling ball.</b> It has more mass, so there is more motion to take away. A fast tennis ball is also harder to stop than a slow one. Mass counts, and speed counts.</p>` },
    { type: 'text', html: R`<p>Multiply the two and you get <b>momentum</b>:</p>
<p class="lb-eq">$\displaystyle \vec{p} = m\vec{v}$</p>
<p>The letter is $p$. The unit is kg·m/s. A $6$ kg bowling ball at $2$ m/s has $12$ kg·m/s. A $0.06$ kg tennis ball at $2$ m/s has only $0.12$ kg·m/s.</p>` },
    { type: 'callout', kind: 'rule', title: 'Momentum is an arrow', html: R`<p>It points the way the object moves. On a straight line, pick one way as plus. Whatever moves the other way gets a <b>minus</b> sign. Most lost points in this unit come from a forgotten minus sign.</p>` },
    fig('carts', { rows: [{ carts: [{ x: 84, w: 66, m: '3 kg', v: 44, vl: '+2 m/s' }, { x: 236, w: 48, m: '1 kg', v: -66, vl: '−3 m/s' }] }] }, 'A 3 kg cart that moves right at 2 m/s and a 1 kg cart that moves left at 3 m/s', 'Right is plus. The momentum is +6 and −3, so the total is +3 kg·m/s.'),
    { type: 'text', html: R`<p><b>The center of mass.</b> Two or more things together move as if all of their mass sat at the center of mass. Its velocity is the total momentum divided by the total mass:</p>
<p class="lb-eq">$\displaystyle \vec{v}_{cm} = \frac{m_1\vec{v}_1 + m_2\vec{v}_2}{m_1 + m_2}$</p>
<p>For the two carts in the picture: $v_{cm} = \frac{+6 - 3}{3 + 1} = +0.75$ m/s.</p>` },
    CHECK['mech-l11-center'],
    { type: 'text', html: R`<p><b>Momentum is not energy.</b> Both use mass and speed, but in different ways. Put $v = \frac{p}{m}$ into $\frac{1}{2}mv^2$ and you get a handy link:</p>
<p class="lb-eq">$\displaystyle K = \frac{p^2}{2m}$</p>
<p>So if two things have the <b>same momentum</b>, the one with <b>less</b> mass has <b>more</b> kinetic energy. It has to be much faster to keep up, and the speed counts twice in the energy.</p>` },
    CHECK['mech-l11-energy'],

    { type: 'break', title: 'A push over time' },
    { type: 'reveal', prompt: 'You push a shopping cart gently for five seconds. Your friend pushes the same cart five times as hard for one second. Who gives it more speed?', label: 'Show me', html: R`<p><b>It is a tie.</b> You push gently but for long, and your friend pushes hard but only for a moment. Five times as hard for a fifth of the time gives the same speed. What counts is force <b>times</b> time.</p>` },
    { type: 'text', html: R`<p>Force times time is called <b>impulse</b>. It is written $J$. And it equals the change in momentum:</p>
<p class="lb-eq">$\displaystyle \vec{J} = \int \vec{F}_{net}\,dt = \Delta\vec{p} = m\vec{v}_f - m\vec{v}_i$</p>
<p>On a graph of force against time, the impulse is the <b>area</b>. Its unit is N·s, and that is the same thing as kg·m/s.</p>` },
    { type: 'sim', kind: 'impulse-area', params: { F: 60, T: 0.06 }, try: 'Find three different pushes that all give 2.0 N·s. What do their areas have in common?' },
    CHECK['mech-l11-triangle'],
    { type: 'callout', kind: 'tip', title: 'Time or distance? Look at the axis', html: R`<p>Force against <b>time</b>: the area is the change in <b>momentum</b>.<br>Force against <b>position</b>: the area is the work, the change in <b>energy</b>.</p><p>The graphs look the same. Read the name on the level axis first.</p>` },
    graphBox('F-t'),
    CHECK['mech-l11-compare'],
    { type: 'steps', title: 'Worked example: a push with a formula', steps: [
      step(R`The net force on a $4.0$ kg cart is $F = 12t - 3t^2$, in newtons, with $t$ in seconds. At $t = 0$ the cart moves at $2.0$ m/s. How fast is it at $t = 4.0$ s?`, 'plot', { x: [0, 4, 1], y: [0, 15, 3], xl: 't (s)', yl: 'F (N)', curves: [{ pts: push }] }, 'The force rises from zero to 12 N at 2 s and comes back to zero at 4 s'),
      step(R`<b>Find the area.</b> $\int_0^4 (12t - 3t^2)\,dt = \left[6t^2 - t^3\right]_0^4 = 96 - 64 = 32$ N·s.`, 'plot', { x: [0, 4, 1], y: [0, 15, 3], xl: 't (s)', yl: 'F (N)', curves: [{ pts: push }], shade: [push] }, 'The area under the curve is shaded'),
      step(R`<b>Add what it had.</b> At the start $p = (4.0)(2.0) = 8$. At the end $p = 8 + 32 = 40$ kg·m/s.`, 'bars', { panels: [{ title: 'start', bars: [P(0.19)] }, { title: 'added', bars: [P(0.76, 'J')] }, { title: 'end', bars: [P(0.95)] }] }, 'The starting momentum of 8, the impulse of 32, and the final momentum of 40'),
      R`<b>Turn it into a speed.</b> $v = \frac{p}{m} = \frac{40}{4.0} = 10$ m/s.`,
    ] },
    CHECK['mech-l11-integral'],
    { type: 'text', html: R`<p><b>Backward: from momentum to force.</b> If the force adds up to momentum, then the force is how fast the momentum changes. That is the <b>slope</b> of a graph of $p$ against $t$:</p>
<p class="lb-eq">$\displaystyle \vec{F}_{net} = \frac{d\vec{p}}{dt}$</p>
<p>This is Newton's second law in its most general form. If the mass stays the same, $\frac{d(mv)}{dt} = m\frac{dv}{dt} = ma$, the form you know.</p>` },
    graphBox('p-t'),
    CHECK['mech-l11-slope'],

    { type: 'break', title: 'Bouncing: why the speeds add' },
    { type: 'reveal', prompt: 'A ball hits the floor at 8 m/s and jumps up at 6 m/s. Did its velocity change by 2 m/s or by 14 m/s?', label: 'Show me', html: R`<p><b>By 14 m/s.</b> First the floor has to stop the ball. That is $8$ m/s. Then it has to throw the ball up again. That is $6$ m/s more. Two jobs, so you <b>add</b>.</p>` },
    { type: 'steps', title: 'Worked example: a ball off the floor, one small step at a time', steps: [
      step(R`A $0.50$ kg ball hits the floor at $8.0$ m/s and leaves it at $6.0$ m/s, straight up. What impulse does the floor give to the ball?`, 'bounce', { side: 'down', straight: true, before: { deg: -90, len: 80, label: '8.0 m/s' }, after: { deg: 90, len: 60, label: '6.0 m/s' } }, 'A ball that falls straight down to the floor, and next to it the ball on its way up, slower'),
      step(R`<b>Pick a plus direction.</b> Let up be plus. Then the ball comes in with $v_i = -8.0$ m/s. The minus sign only says "down."`, 'pline', line(1), 'A line with zero in the middle. One arrow goes from zero toward down'),
      step(R`<b>Give the other velocity its sign.</b> The ball goes out with $v_f = +6.0$ m/s. The two arrows lie on <b>opposite sides</b> of zero.`, 'pline', line(2), 'The same line with a second arrow from zero toward up'),
      step(R`<b>Go from the first tip to the second tip.</b> You cross $8.0$ to get to zero, and then $6.0$ more. That is $14.0$ m/s in all.`, 'pline', line(3), 'A long arrow that goes from the tip of the first arrow to the tip of the second one'),
      step(R`<b>See the same thing in symbols.</b> $\Delta v = v_f - v_i = 6.0 - (-8.0) = 6.0 + 8.0 = 14.0$ m/s. Minus a minus is a plus.`, 'bars', { panels: [{ title: 'two jobs', bars: [['stop', 0.51, 'qf-net'], ['return', 0.39, 'qf-pos'], ['change', 0.9, 'qf-acc']] }] }, 'A bar of 8 to stop the ball, a bar of 6 to send it back, and a bar of 14 for both together'),
      step(R`<b>Multiply by the mass.</b> $J = m\,\Delta v = (0.50)(14.0) = 7.0$ N·s, upward.`, 'bounce', { side: 'down', force: { deg: 90, len: 84, label: 'J = 7.0 N·s' } }, 'The ball on the floor with a long arrow that points up, away from the floor'),
    ] },
    { type: 'callout', kind: 'rule', title: 'Turned around? Add. Still going the same way? Subtract.', html: R`<ul><li><b>It bounces back:</b> $J = m(v_{in} + v_{out})$.</li><li><b>It sticks:</b> $J = mv_{in}$. The surface only stops it.</li><li><b>It breaks through and goes on, slower:</b> $J = m(v_{in} - v_{out})$.</li></ul><p>You do not need to learn the three by heart. Signs do it for you every time.</p>` },
    { type: 'sim', kind: 'wall-bounce', params: { u: 8, w: 0 }, try: 'Start with the ball that sticks. Then raise the speed after the bounce. When is the impulse exactly twice as big as for sticking?' },
    CHECK['mech-l11-bounce'],
    { type: 'input', similar: 'mech-l11-bounce', skill: 'Impulse in a bounce', topic: '4.2', q: R`A $0.40$ kg ball falls and hits a tile floor at $7.0$ m/s. It jumps straight up again at $5.0$ m/s. How big is the impulse of the floor on the ball, in N·s? Leave out gravity during the short contact.`, answers: ['4.8'], numeric: true, tolerance: 0.05, placeholder: 'N·s',
      hint: 'Let up be plus. Write both velocities with their signs. Then subtract: after minus before.',
      why: R`Up is plus: $v_i = -7.0$ and $v_f = +5.0$ m/s. So $\Delta v = 5.0 - (-7.0) = 12.0$ m/s, and $J = (0.40)(12.0) = 4.8$ N·s.`,
      mistakes: [{ answer: '0.8', why: 'That uses 7.0 − 5.0. The ball turned around, so one of the velocities is negative. Then the two speeds add.' }, { answer: '2.8', why: 'That only stops the ball. The floor also has to send it back up at 5.0 m/s.' }, { answer: '12', why: 'That is the change in velocity, in m/s. Multiply it by the mass, 0.40 kg.' }] },
    { type: 'text', html: R`<p><b>Bouncing at an angle.</b> Split the motion into two parts: straight into the surface, and along it. Treat each part by itself.</p>
<ul>
  <li><b>Into the surface:</b> this part flips. The speeds add.</li>
  <li><b>Along a smooth surface:</b> nothing pushes that way, so this part stays the same. The force points straight away from the surface.</li>
  <li><b>Along a rough surface:</b> friction slows this part down. So the force also leans a bit <b>backward</b>.</li>
</ul>
<p>The average force always points along the <b>change</b>, $\Delta\vec{v}$. It does not point where the ball flies.</p>` },
    fig('bounce', { side: 'down', before: { deg: -35, len: 74, label: 'in' }, after: { deg: 55, len: 46, label: 'out', lx: 14, ly: 6 }, force: { deg: 108, len: 92, label: 'F' } }, 'A ball that comes in from the left at an angle and leaves to the right, slower. The force on it points up and leans a little to the left', 'On a rough floor, the force leans back, against the sliding.'),
    CHECK['mech-l11-slant'],

    { type: 'break', title: 'Make it last longer' },
    { type: 'reveal', prompt: 'Why do you bend your knees when you jump off a wall?', label: 'Show me', html: R`<p>You lose the same momentum, whether your knees are stiff or bent. But with bent knees the stop lasts <b>longer</b>. A longer time means a <b>smaller</b> force on your legs.</p>` },
    { type: 'text', html: R`<p>For an average force, divide the change by the time it took:</p>
<p class="lb-eq">$\displaystyle \vec{F}_{avg} = \frac{\Delta\vec{p}}{\Delta t}$</p>
<p>Airbags, helmets, foam mats and egg cartons all work this way. They cannot change $\Delta p$, so they make $\Delta t$ longer.</p>` },
    fig('plot', { x: [0, 8, 2], y: [0, 8, 2], xl: 't', yl: 'F', blank: true, curves: [{ pts: [[0.5, 0], [1.25, 7], [2, 0]], cls: 'qf-pos' }, { pts: [[2.5, 0], [5, 2.1], [7.5, 0]], cls: 'qf-net' }], shade: [[[0.5, 0], [1.25, 7], [2, 0]], [[2.5, 0], [5, 2.1], [7.5, 0]]] }, 'Two graphs of force against time with the same area: one tall and narrow, one low and wide', 'Same area, same change in momentum. The stiff landing is tall and narrow, and the soft one is low and wide.'),
    { type: 'callout', kind: 'tip', title: 'It is the net force', html: R`<p>$\frac{\Delta p}{\Delta t}$ gives the <b>net</b> force. If gravity also pulls, add the weight back to find how hard the floor pushes: $N = \frac{\Delta p}{\Delta t} + mg$. For a very short, hard hit the weight is tiny next to the push, and then you can leave it out.</p>` },
    CHECK['mech-l11-landing'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What is momentum?', back: 'Mass times velocity, $\\vec{p} = m\\vec{v}$. It is an arrow.' },
      { front: 'What is the area under a graph of force against time?', back: 'The impulse. It equals the change in momentum.' },
      { front: 'A ball comes in at 8 m/s and bounces back at 6 m/s. How big is the change in velocity?', back: '14 m/s. The direction flips, so the speeds add.' },
      { front: 'Which needs the bigger impulse: a ball that sticks, or the same ball if it bounces?', back: 'The one that bounces. It has to be stopped and sent back.' },
      { front: 'How do you get the net force from $p(t)$?', back: 'Take the derivative. It is the slope of the graph.' },
      { front: 'Why does an airbag help?', back: 'The change in momentum is the same, but it takes longer. So the force is smaller.' },
      { front: 'Same momentum, different mass. Which one has more kinetic energy?', back: 'The lighter one, because $K = \\frac{p^2}{2m}$.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '4.2', q: 'Check yourself: select every true statement.', hint: 'For each one, ask: what is the change in momentum, and how long does it take?',
      choices: [
        { text: 'A car that goes around a curve at a steady speed changes its momentum.', correct: true, why: 'Momentum is an arrow. The size stays the same, but the direction turns, so the momentum changes.' },
        { text: 'The area under a graph of force against time is the work.', correct: false, why: 'It is the impulse. The work is the area when position is on the level axis.' },
        { text: 'A soft mat makes the change in momentum smaller.', correct: false, why: 'The change is the same: from the landing speed to zero. The mat makes the time longer, and so the force smaller.' },
        { text: 'If a ball bounces back as fast as it came, the impulse is twice what it takes to stop it.', correct: true, why: R`$m(v + v) = 2mv$, and stopping takes only $mv$.` },
        { text: 'An object can have momentum even if no net force acts on it.', correct: true, why: 'It keeps moving at a steady velocity, so it keeps its momentum. A net force is only needed to change it.' },
      ] },
  ],
};
