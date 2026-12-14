// AP Physics C: Mechanics lesson 9: potential energy and its graphs (interactive blocks, js/content/blocks.js). Official topic 3.3.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const cv = (f, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [+x.toFixed(4), +f(x).toFixed(4)]; });
const band = cv((x) => 0.06 * x * x, 0, 10), dip = cv((x) => 2 * x * x - 8 * x, 0, 4.6), dipAx = { x: [0, 5, 1], y: [-8, 8, 4], xl: 'x (m)', yl: 'U (J)' };

export const MECH_POTENTIAL = {
  id: 'potential-energy',
  title: 'Potential energy and its graphs',
  mins: 24,
  body: R`
<ul>
  <li><b>Potential energy</b> $U$ is stored energy. It belongs to a system and exists only for conservative forces, such as gravity and springs.</li>
  <li>Near the ground: $U = mgh$. Ideal spring: $U = \frac{1}{2}kx^2$. Far from a planet: $U = -\frac{GMm}{r}$.</li>
  <li><b>From force to energy:</b> integrate. $\Delta U = -\int F_x\,dx$.</li>
  <li><b>From energy to force:</b> take the slope. $F_x = -\frac{dU}{dx}$. The force points downhill on the graph.</li>
  <li><b>On an energy graph:</b> $K = E - U$. Turning points are where $U = E$. A valley is stable equilibrium, and a hilltop is unstable.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Stored energy' },
    { type: 'reveal', prompt: 'You lift a book onto a high shelf. It is at rest before and after. Where did the energy from your work go?', label: 'Show me', html: R`<p><b>It is stored.</b> Push the book off the shelf and you get the energy back as speed. Stored energy like this is called <b>potential energy</b>.</p>` },
    { type: 'text', html: R`<p>Near the ground, the weight $mg$ is steady. Lifting by a height $h$ takes the work $mg \times h$. So that is what gets stored:</p>
<p class="lb-eq">$\displaystyle U_{grav} = mgh$</p>
<p>You choose where $h$ is zero: the floor, the table, anywhere. Only <b>changes</b> in $U$ matter. But once you choose, keep it for the whole problem.</p>
<p>Not every force can store energy:</p>
<ul>
  <li><b>Conservative forces</b> give back what they took. Gravity and springs are like this. Only the start and the end matter, not the path.</li>
  <li><b>Nonconservative forces</b> do not give it back. Slide a box away and back, and friction takes energy <b>both</b> times. So friction has no potential energy.</li>
</ul>` },
    { type: 'callout', kind: 'rule', title: 'The link with work', html: R`<p>When the force itself does positive work, the stored energy goes <b>down</b>: $\Delta U = -W$. Gravity pulls a falling ball along its path, and the ball loses $U$. When you work <b>against</b> the force, $U$ goes up.</p>` },

    { type: 'break', title: 'Springs, ideal or not' },
    { type: 'text', html: R`<p>To stretch an ideal spring, you pull with $kx$. The pull starts at zero and grows in a straight line. The work is the area of a <b>triangle</b>:</p>
<p class="lb-eq">$\displaystyle U_{spring} = \frac{1}{2}(x)(kx) = \frac{1}{2}kx^2$</p>` },
    fig('plot', { x: [0, 4, 1], y: [0, 4, 1], blank: true, xl: 'x', yl: 'F', curves: [{ pts: [[0, 0], [3.4, 3.4]] }], shade: [[[0, 0], [3.4, 3.4]]] }, 'The pull on an ideal spring against the stretch, a straight line. The shaded triangle under it is the stored energy', 'The triangle is where the one half comes from.'),
    { type: 'input', similar: 'mech-l10-spring', skill: 'Energy stored in a spring', topic: '3.3', q: R`A spring with $k = 400$ N/m is already stretched by $0.10$ m. How much <b>more</b> work does it take to stretch it to $0.20$ m, in joules?`, answers: ['6'], numeric: true, tolerance: 0.05, placeholder: 'J',
      hint: 'Find the stored energy at both stretches. Then subtract.',
      why: R`$\frac{1}{2}(400)(0.20)^2 = 8$ J and $\frac{1}{2}(400)(0.10)^2 = 2$ J. The difference is $6$ J. The second $10$ cm costs three times as much as the first.`,
      mistakes: [{ answer: '2', why: 'That squares the change, 0.10 m. Square each stretch first, and then subtract.' }, { answer: '8', why: 'That is all of the energy at 0.20 m. It already had 2 J at the start.' }, { answer: '12', why: 'The one half is missing. The stored energy is ½kx².' }] },
    { type: 'text', html: R`<p><b>What if the spring is not ideal?</b> Then $\frac{1}{2}kx^2$ is wrong. Go back to the idea behind it: add up the work, bit by bit.</p>
<p class="lb-eq">$\displaystyle U = \int_0^{x} (\text{size of the force})\,dx$</p>
<p>To integrate a power, <b>add one to the exponent and divide by the new exponent</b>: $\int x^n\,dx = \frac{x^{n+1}}{n+1}$. This works for fractions too. For example, $\int x^{1/4}\,dx = \frac{x^{5/4}}{5/4} = \frac{4}{5}x^{5/4}$.</p>` },
    { type: 'steps', title: 'Worked example: a stretchy band', steps: [
      step(R`A band pulls back with $F = -cx^2$, where $c = 600$ N/m². How much energy is stored when it is stretched by $0.10$ m?`, 'plot', { x: [0, 10, 2], y: [0, 6, 2], xl: 'x (cm)', yl: 'F (N)', curves: [{ pts: band }] }, 'The size of the pull against the stretch, a curve that gets steeper and reaches 6 N at 10 cm'),
      R`<b>Is it an ideal spring?</b> No. The force goes with $x^2$, not with $x$. So do not use $\frac{1}{2}kx^2$.`,
      step(R`<b>Add up the work.</b> $U = \int_0^{x} cx^2\,dx = \frac{1}{3}cx^3$. The power went from $2$ to $3$, and you divide by $3$.`, 'plot', { x: [0, 10, 2], y: [0, 6, 2], xl: 'x (cm)', yl: 'F (N)', curves: [{ pts: band }], shade: [band] }, 'The area under the curve is the stored energy'),
      R`<b>Put in the numbers.</b> $U = \frac{1}{3}(600)(0.10)^3 = 0.20$ J.`,
      R`<b>Check it.</b> A triangle with the same end would be $\frac{1}{2}(0.10)(6) = 0.30$ J. The curve sags below the straight line, so less is right.`,
    ] },
    CHECK['mech-l9-strap'],

    { type: 'break', title: 'From a force graph to an energy graph' },
    { type: 'text', html: R`<p>You know this link already from motion: velocity is the <b>slope</b> of position. Force and energy work the same way:</p>
<ul>
  <li>The <b>size of the force</b> tells you how <b>steep</b> the graph of $U$ is.</li>
  <li>The <b>area</b> under the force graph tells you how <b>high</b> $U$ has gone.</li>
</ul>
<p>So do not copy the shape of the force graph. Go from left to right and ask: is the force big here? Then $U$ is steep here.</p>` },
    fig('sketches', { panels: [{ y: 'F', xn: 'x', pts: [[0, 0.15], [1.5, 0.15], [1.5, 0.8], [3, 0.8]], range: [0, 1.05], tags: [[0.75, 0.28, 'small'], [2.25, 0.92, 'big']] }, { y: 'U', xn: 'x', pts: [[0, 0], [1.5, 0.15], [3, 0.95]], range: [0, 1.05], tags: [[0.8, 0.24, 'not steep'], [1.75, 0.72, 'steep']] }] }, 'A force that is small at first and then big, next to the energy graph, which rises slowly at first and then steeply', 'A small force gives a gentle slope. A big force gives a steep one.'),
    CHECK['mech-l9-pads'],

    { type: 'break', title: 'From energy back to force' },
    { type: 'text', html: R`<p>Going the other way, take the slope and flip its sign:</p>
<p class="lb-eq">$\displaystyle F_x = -\frac{dU}{dx}$</p>
<p><b>Why the minus sign?</b> Picture the graph as a hilly track with a marble on it. If the track goes <b>up</b> to the right, the slope is positive, but the marble rolls to the <b>left</b>. The force always points <b>downhill</b>.</p>` },
    graphBox('U-x'),
    { type: 'steps', title: 'Worked example: a force from a formula', steps: [
      step(R`The potential energy of a bead is $U = 2x^2 - 8x$, in joules. Find the force at $x = 1$ m and at $x = 3$ m.`, 'plot', { ...dipAx, curves: [{ pts: dip }], dots: [[1, -6], [3, -6]] }, 'An energy curve shaped like a valley, with the lowest point at x = 2 m. Points at 1 m and 3 m are marked'),
      R`<b>Take the derivative.</b> $\frac{dU}{dx} = 4x - 8$, so $F = -(4x - 8) = 8 - 4x$.`,
      step(R`<b>At $x = 1$ m:</b> $F = 8 - 4 = +4$ N, to the right. <b>At $x = 3$ m:</b> $F = 8 - 12 = -4$ N, to the left.`, 'plot', { ...dipAx, curves: [{ pts: dip }], marks: [[1, -6, 'right', 'start'], [3, -6, 'left', 'end']] }, 'At 1 m the force points right and at 3 m it points left, both toward the bottom of the valley'),
      R`<b>Both push toward $x = 2$ m.</b> That is the bottom of the valley. There the slope is zero, so the force is zero too.`,
    ] },
    CHECK['mech-l9-slope'],

    { type: 'break', title: 'Reading an energy graph' },
    { type: 'sim', kind: 'energy-valley', params: { shape: 'valley', E: 6, x: 2 }, try: 'Drag the ball from one side to the other. Where is the green bar the tallest? Where does it disappear? Then raise the total energy. How far can the ball go now?' },
    { type: 'text', html: R`<p>If no energy is lost, the total $E = K + U$ never changes. On the graph it is a <b>level line</b>. Then everything can be read from the picture:</p>
<ul>
  <li><b>Kinetic energy</b> is the gap from the curve up to the line: $K = E - U$.</li>
  <li><b>Fastest</b> is where the curve is <b>lowest</b>.</li>
  <li>A <b>turning point</b> is where the curve meets the line. There $K = 0$, so the object stops for an instant and goes back.</li>
  <li>Where the curve is <b>above</b> the line, the object can never be.</li>
</ul>` },
    CHECK['mech-l9-valley'],
    { type: 'text', html: R`<p><b>Equilibrium</b> means no net force, so the graph is <b>flat</b> there. There are two kinds:</p>
<ul>
  <li><b>Stable:</b> the bottom of a valley. After a small push, it comes back.</li>
  <li><b>Unstable:</b> the top of a hill. After a small push, it runs away.</li>
</ul>
<p>With calculus: $\frac{dU}{dx} = 0$ finds the flat spots. Then look at $\frac{d^2U}{dx^2}$. If it is positive, the spot is a valley. If it is negative, it is a hilltop.</p>` },
    CHECK['mech-l9-points'],

    { type: 'break', title: 'Far away from a planet' },
    { type: 'text', html: R`<p>$mgh$ needs a gravity that stays the same. That is fine for a ladder, but not for a rocket. Far up, gravity fades as $\frac{1}{r^2}$. Add up the work with an integral and you get:</p>
<p class="lb-eq">$\displaystyle U = -\frac{GMm}{r}$</p>
<p>$r$ starts at the <b>center</b> of the planet. The energy is zero infinitely far away. Everywhere closer it is <b>negative</b>: the object sits in a deep pit, and somebody has to pay to get it out.</p>` },
    fig('sketches', { panels: [{ y: 'U', xn: 'r', left: 70, pts: cv((u) => -1 / (u + 0.45), 0, 5, 30), range: [-2.3, 0.15], tags: [[3.4, -0.75, 'almost out'], [1.25, -2, 'deep in the pit']] }] }, 'The gravitational potential energy against distance. It starts very low and climbs toward zero, more and more slowly', 'The first part of the climb costs the most. Far out, going farther costs almost nothing.'),
    { type: 'callout', kind: 'warning', title: 'Two ways to go wrong', html: R`<p><b>1.</b> Using the height for $r$. At a height of $R$ above the ground, $r = 2R$.</p><p><b>2.</b> Using only the end. A change needs both: $\Delta U = U_{end} - U_{start}$.</p>` },
    CHECK['mech-l9-raise'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'Why does friction have no potential energy?', back: 'It never gives the energy back. It depends on the path.' },
      { front: 'When may you use $\\frac{1}{2}kx^2$?', back: 'Only for an ideal spring, with $F = -kx$.' },
      { front: 'You know the force as a formula. How do you get the stored energy?', back: 'Integrate the size of the force over the stretch.' },
      { front: 'You know $U(x)$. How do you get the force?', back: '$F = -\\frac{dU}{dx}$. It points downhill.' },
      { front: 'Where is an object fastest on an energy graph?', back: 'Where $U$ is lowest. There the gap to $E$ is the biggest.' },
      { front: 'What is a turning point?', back: 'A place where $U = E$, so $K = 0$.' },
      { front: 'A valley or a hilltop: which one is stable?', back: 'The valley. After a small push, it comes back.' },
      { front: 'Why is $-\\frac{GMm}{r}$ negative?', back: 'Zero is infinitely far away. Closer in, it takes energy to get out.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '3.3', q: 'Check yourself: select every true statement.', hint: 'Sketch a small energy graph for each one.',
      choices: [
        { text: 'Where the energy graph is steep, the force is big.', correct: true, why: 'The size of the force is the steepness of the graph.' },
        { text: 'Where the potential energy is zero, the force must be zero too.', correct: false, why: 'The force depends on the slope, not on the height. You can even choose where the energy is zero.' },
        { text: 'If a spring pushes back with a steady force, its energy graph is a straight line.', correct: true, why: 'The same force everywhere means the same slope everywhere.' },
        { text: 'At a turning point, the force is always zero.', correct: false, why: 'The speed is zero there, not the force. The force is what sends the object back.' },
        { text: 'A satellite twice as far from the center of a planet has more gravitational potential energy.', correct: true, why: 'It went from a more negative number to a less negative one. That is an increase.' },
      ] },
  ],
};
