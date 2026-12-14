// AP Physics C: Mechanics lesson 8: work and kinetic energy (interactive blocks, js/content/blocks.js). Official topics 3.1 and 3.2.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const K = (v, t = 'K') => [t, v, 'qf-net'], W = (v, t = 'W') => [t, v, 'qf-acc'];
const parabola = Array.from({ length: 21 }, (_, i) => [i / 10, +(12 - 3 * (i / 10) ** 2).toFixed(3)]);

export const MECH_WORK = {
  id: 'energy',
  title: 'Work and kinetic energy',
  mins: 22,
  body: R`
<ul>
  <li><b>Kinetic energy</b> is the energy of moving: $K = \frac{1}{2}mv^2$. It has no direction. Twice the speed means four times the energy.</li>
  <li><b>Work</b> is energy given or taken by a force: $W = Fd\cos\theta$ for a steady force. Along the motion it is positive, against it negative, and at a right angle it is zero.</li>
  <li><b>Work and energy:</b> the total work equals the change in kinetic energy, $W_{net} = \Delta K$.</li>
  <li><b>Changing force:</b> $W = \int F\,dx$, the area under a graph of force against position.</li>
  <li>Stopping distance goes with the <b>square</b> of the speed.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'The energy of moving' },
    { type: 'reveal', prompt: 'A slow truck and a fast baseball are coming toward you. What makes a moving thing hard to stop?', label: 'Show me', html: R`<p><b>Its mass and its speed.</b> More mass means more energy, and more speed means a lot more energy. That is why even a small thing can hit hard if it is fast.</p>` },
    { type: 'text', html: R`<p>Anything that moves has <b>kinetic energy</b>:</p>
<p class="lb-eq">$\displaystyle K = \frac{1}{2}mv^2$</p>
<p>$m$ is the mass in kilograms and $v$ is the speed in meters per second. The answer is in <b>joules</b> (J).</p>
<p>Look at the little square on the $v$. A $0.15$ kg ball at $20$ m/s has $\frac{1}{2}(0.15)(20)^2 = 30$ J. At $40$ m/s it has $\frac{1}{2}(0.15)(40)^2 = 120$ J. The speed doubled, but the energy became <b>four</b> times as big.</p>` },
    fig('plot', { x: [0, 40, 10], y: [0, 120, 30], xl: 'v (m/s)', yl: 'K (J)', curves: [{ pts: Array.from({ length: 21 }, (_, i) => [2 * i, 0.075 * (2 * i) ** 2]) }], guides: [[20, 30], [40, 120]] }, 'Kinetic energy against speed for the ball. The curve starts flat and gets steeper: 30 J at 20 m/s and 120 J at 40 m/s', 'From 0 to 20 m/s costs 30 J. From 20 to 40 m/s costs 90 J more.'),
    { type: 'callout', kind: 'rule', title: 'Energy has no direction', html: R`<p>A car driving north and the same car driving south have the <b>same</b> kinetic energy. So if several things move, find each energy and simply add the numbers. Never use a triangle, as you would for arrows.</p>` },
    CHECK['mech-l8-total'],

    { type: 'break', title: 'What work means' },
    { type: 'text', html: R`<p>In physics, <b>work</b> does not mean effort. It means energy that a force <b>gives</b> to an object or <b>takes away</b> from it. Two things must be true: there is a force, and the object moves along that force, at least partly.</p>
<p class="lb-eq">$\displaystyle W = Fd\cos\theta$</p>
<p>$d$ is the distance moved, and $\theta$ is the angle between the force and the motion. This is for a force that stays the same.</p>` },
    fig('tow', { F: 'F', theta: 'θ', parts: ['F cos θ', 'F sin θ'] }, 'A box pulled by a slanted rope. The pull is split into a part along the floor and a part straight up', 'Only the part along the floor, F cos θ, does work. The box never moves up.'),
    { type: 'text', html: R`<p>So the <b>direction</b> decides everything:</p>
<ul>
  <li><b>Along the motion</b> ($\theta = 0°$): $\cos 0° = 1$. Positive work. The force gives energy.</li>
  <li><b>At a right angle</b> ($\theta = 90°$): $\cos 90° = 0$. <b>No work at all.</b></li>
  <li><b>Against the motion</b> ($\theta = 180°$): $\cos 180° = -1$. Negative work. The force takes energy away, as friction does.</li>
</ul>` },
    CHECK['mech-l8-slant'],
    { type: 'callout', kind: 'tip', title: 'Forces written with i and j', html: R`<p>If the force and the path are given in parts, multiply part by part and add: $W = F_xd_x + F_yd_y$. This is called the <b>dot product</b>, and you do not need the angle.</p>` },
    { type: 'input', similar: 'mech-l8-slant', skill: 'Work from the parts of a force', topic: '3.2', q: R`A force $\vec{F} = (6\,\hat{i} - 2\,\hat{j})$ N acts on a toy boat while it moves by $\vec{d} = (4\,\hat{i} + 3\,\hat{j})$ m. How much work does the force do, in joules?`, answers: ['18'], numeric: true, tolerance: 0.1, placeholder: 'J',
      hint: 'Multiply the two x parts. Multiply the two y parts. Keep the signs, and then add.',
      why: R`$W = (6)(4) + (-2)(3) = 24 - 6 = 18$ J. The force helps the boat along $x$ and holds it back a little along $y$.`,
      mistakes: [{ answer: '30', why: 'That adds 24 and 6. The y part of the force points against the motion, so its work is negative: 24 − 6.' }, { answer: '24', why: 'That is only the x part. The boat also moves along y, and the force has a part there too.' }, { answer: '31.6', why: 'That multiplies the two lengths, as if the force and the path pointed the same way. They do not.' }] },
    CHECK['mech-l8-signs'],

    { type: 'break', title: 'Work changes the speed' },
    { type: 'text', html: R`<p>Add up the work of <b>all</b> the forces. That total is exactly how much the kinetic energy changes:</p>
<p class="lb-eq">$\displaystyle W_{net} = \Delta K = \frac{1}{2}mv_f^2 - \frac{1}{2}mv_i^2$</p>
<p><b>Where does this come from?</b> From Newton's second law. Use $F = ma = m\frac{dv}{dt}$, and $\frac{dx}{dt} = v$:</p>
<p class="lb-eq">$\displaystyle W = \int F\,dx = \int m\frac{dv}{dt}\,dx = \int_{v_i}^{v_f} mv\,dv = \frac{1}{2}mv_f^2 - \frac{1}{2}mv_i^2$</p>
<p>So the one half and the square are not magic. They come out of the integral.</p>` },
    { type: 'steps', title: 'Worked example: pushing a box on a rough floor', steps: [
      step(R`You push an $8.0$ kg box from rest with a level force of $30$ N over $4.0$ m. Friction is $10$ N. How fast is it at the end?`, 'tow', { deg: 0, F: '30 N', f: '10 N', d: '4.0 m', ghost: true }, 'A box pushed to the right with 30 N, with 10 N of friction to the left, over 4.0 m'),
      step(R`<b>Work of each force.</b> Your push: $(30)(4.0) = 120$ J. Friction: $-(10)(4.0) = -40$ J. The weight and the normal force do no work.`, 'fbd', { shape: 'box', ground: true, cy: 100, forces: [{ deg: 0, len: 62, label: '30 N', cls: 'qf-acc' }, { deg: 180, len: 24, label: '10 N', cls: 'qf-pos' }, { deg: 90, len: 44, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: 44, label: 'mg', cls: 'qf-neg' }] }, 'All four forces on the box. Only the push and friction lie along the floor'),
      step(R`<b>Add them.</b> $120 - 40 = 80$ J. The box started with nothing, so now $K = 80$ J.`, 'bars', { panels: [{ title: 'you give', bars: [W(1, '120')] }, { title: 'friction takes', bars: [['40', 0.333, 'qf-pos']] }, { title: 'the box has', bars: [K(0.667, '80')] }] }, 'Bars for the 120 J given, the 40 J taken, and the 80 J left'),
      R`<b>Turn it into a speed.</b> $\frac{1}{2}(8.0)v^2 = 80$, so $v = \sqrt{20} = 4.5$ m/s.`,
      R`<b>Why not use $F = ma$?</b> You can, and you get the same answer. Energy is shorter, because time never comes up.`,
    ] },
    CHECK['mech-l8-more'],
    { type: 'text', html: R`<p><b>Stopping.</b> Brakes work the other way around: friction takes the energy away. To stop, it has to take all of it:</p>
<p class="lb-eq">$\displaystyle fd = \frac{1}{2}mv^2 \qquad\Rightarrow\qquad d = \frac{mv^2}{2f}$</p>
<p>The distance goes with $v^2$. If you drive twice as fast, you need four times the road.</p>` },
    CHECK['mech-l8-stop'],

    { type: 'break', title: 'When the force changes' },
    { type: 'reveal', prompt: 'The force is 10 N at the start and 0 N at the end. Can you still use force times distance?', label: 'Show me', html: R`<p><b>No.</b> Which force would you use? It is different at every spot. But you can cut the path into tiny bits, use force times distance on each bit, and add them up. That is the <b>area</b> under the graph.</p>` },
    { type: 'sim', kind: 'work-area', params: { a: 10, b: 0, x: 1 }, try: 'Drag the position slowly to 4 m. The area still grows at the end, but more and more slowly. Why? Then make the force negative and see what the area does to the energy.' },
    { type: 'text', html: R`<p>In symbols, adding up all the tiny bits is an <b>integral</b>:</p>
<p class="lb-eq">$\displaystyle W = \int_{x_i}^{x_f} F\,dx$</p>
<ul>
  <li><b>Straight lines on the graph?</b> Cut the area into rectangles and triangles.</li>
  <li><b>A formula for $F$?</b> Do the integral.</li>
  <li><b>Below the axis?</b> That area counts as negative work.</li>
</ul>` },
    graphBox('F-x'),
    CHECK['mech-l8-graph'],
    { type: 'steps', title: 'Worked example: a force with a formula', steps: [
      step(R`The net force on a $2.0$ kg cart is $F = 12 - 3x^2$, in newtons. At $x = 0$ it moves at $3.0$ m/s. How fast is it at $x = 2.0$ m?`, 'plot', { x: [0, 3, 1], y: [0, 12, 4], xl: 'x (m)', yl: 'F (N)', curves: [{ pts: parabola }] }, 'The force starts at 12 N and curves down to zero at x = 2 m'),
      step(R`<b>Find the work.</b> $W = \int_0^2 (12 - 3x^2)\,dx = \left[12x - x^3\right]_0^2 = 24 - 8 = 16$ J.`, 'plot', { x: [0, 3, 1], y: [0, 12, 4], xl: 'x (m)', yl: 'F (N)', curves: [{ pts: parabola }], shade: [parabola] }, 'The area under the curved graph is shaded'),
      step(R`<b>Add what it had.</b> At the start $K = \frac{1}{2}(2.0)(3.0)^2 = 9$ J. At the end $K = 9 + 16 = 25$ J.`, 'bars', { panels: [{ title: 'start', bars: [K(0.36)] }, { title: 'added', bars: [W(0.64)] }, { title: 'end', bars: [K(1)] }] }, 'The starting energy of 9 J, the work of 16 J, and the final energy of 25 J'),
      R`<b>Find the speed.</b> $\frac{1}{2}(2.0)v^2 = 25$, so $v = 5.0$ m/s.`,
    ] },
    graphBox('K-x'),
    CHECK['mech-l8-integral'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'You triple the speed. What happens to the kinetic energy?', back: 'It becomes 9 times as big, because it goes with $v^2$.' },
      { front: 'Two carts move at a right angle. How do you find the total kinetic energy?', back: 'Find each one, and just add. Energy has no direction.' },
      { front: 'When does a force do no work?', back: 'When it is at a right angle to the motion, or when nothing moves.' },
      { front: 'What does negative work do?', back: 'It takes energy away. The object slows down, unless something else gives more.' },
      { front: 'What is $W_{net} = \\Delta K$ in words?', back: 'The total work of all the forces is the change in kinetic energy.' },
      { front: 'How do you get work from a graph of force against position?', back: 'Find the area. Below the axis it is negative.' },
      { front: 'Twice the speed, same brakes. How much more road?', back: 'Four times as much.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '3.2', q: 'Check yourself: select every true statement.', hint: 'For each one, ask: which force, which motion, and what is the angle between them?',
      choices: [
        { text: 'The Moon goes around Earth at a steady speed on a round path. Earth\'s pull does no work on it.', correct: true, why: 'The pull points to the center and the motion goes around the circle. They are at a right angle, and the speed does not change.' },
        { text: 'If the total work on a cart is zero, the cart is at rest.', correct: false, why: 'Zero total work means the kinetic energy does not change. The cart can keep moving at a steady speed.' },
        { text: 'Kinetic energy can never be negative.', correct: true, why: R`The mass is positive, and $v^2$ is never negative. So $\frac{1}{2}mv^2$ is zero or more.` },
        { text: 'Going from 10 to 20 m/s takes the same work as going from 0 to 10 m/s.', correct: false, why: 'It takes three times as much. Compare the squares: 400 − 100 is 300, and 100 − 0 is only 100.' },
        { text: 'A force that points partly backward does negative work.', correct: true, why: 'The angle with the motion is more than 90°, so its cosine is negative.' },
      ] },
  ],
};
