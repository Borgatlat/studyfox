// AP Physics C: Mechanics lesson 10: conservation of energy and power (interactive blocks, js/content/blocks.js). Official topics 3.4 and 3.5.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const K = (v, t = 'K') => [t, v, 'qf-net'], U = (v, t = 'U') => [t, v, 'qf-neg'], LOST = (v, t = 'heat') => [t, v, 'qf-pos'];
const work = Array.from({ length: 21 }, (_, i) => [+(i / 5).toFixed(2), +(4 * (i / 5) ** 2).toFixed(3)]);
const track = Array.from({ length: 41 }, (_, i) => { const x = i / 4; return [x, +(x < 5 ? 15 + 15 * Math.cos((x * Math.PI) / 5) : 5 - 5 * Math.cos(((x - 5) * Math.PI) / 2.5)).toFixed(3)]; });

export const MECH_ENERGY = {
  id: 'energy-conservation',
  title: 'Conservation of energy and power',
  mins: 24,
  body: R`
<ul>
  <li><b>No friction:</b> $K_i + U_i = K_f + U_f$. Only the start and the end matter, not the path.</li>
  <li><b>With friction:</b> $K_i + U_i = K_f + U_f + fd$. Friction takes $f$ joules for each meter of path.</li>
  <li>Same height and same starting speed give the <b>same final speed</b>, at any angle. The time can differ.</li>
  <li><b>Loops and circles:</b> use energy for the speed, then $\sum F = \frac{mv^2}{R}$ for the force.</li>
  <li><b>Power:</b> $P = \frac{dW}{dt} = \vec{F}\cdot\vec{v}$, in watts. $\frac{W}{t}$ is only the average.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Energy does not vanish' },
    { type: 'reveal', prompt: 'Two slides have the same height. One is steep and one is long and wavy. Both are perfectly smooth. Which one gives you more speed at the bottom?', label: 'Show me', html: R`<p><b>Neither. They are equal.</b> You lose the same height, so you get the same energy. The shape changes only how long the ride takes.</p>` },
    { type: 'text', html: R`<p>If only gravity and springs do work, the sum of kinetic and potential energy stays the same. This sum is called the <b>mechanical energy</b>:</p>
<p class="lb-eq">$\displaystyle K_i + U_i = K_f + U_f$</p>
<p>Energy just moves from one pocket to the other. High up, it is stored. Lower down, it is speed.</p>` },
    fig('bars', { panels: [{ title: 'top', bars: [K(0), U(0.9)] }, { title: 'halfway', bars: [K(0.45), U(0.45)] }, { title: 'bottom', bars: [K(0.9), U(0)] }] }, 'Energy bars at the top, halfway and at the bottom. The stored energy shrinks while the kinetic energy grows by the same amount', 'The two bars together always have the same height.'),
    { type: 'callout', kind: 'rule', title: 'Four questions for every energy problem', html: R`<ol><li>Where is the <b>start</b>, and where is the <b>end</b>?</li><li>Where is the height <b>zero</b>? The lowest point is easiest.</li><li>What energy is there at the start, and what at the end? (moving, height, spring)</li><li>Does anything <b>take</b> energy on the way, like friction?</li></ol>` },
    { type: 'steps', title: 'Worked example: a roller coaster', steps: [
      step(R`A coaster car starts from rest at a height of $30$ m. There is no friction. How fast is it at the top of the next hill, $10$ m high?`, 'plot', { x: [0, 10, 2], y: [0, 40, 10], xl: 'along the track', yl: 'height (m)', curves: [{ pts: track }], dots: [[0, 30], [7.5, 10]] }, 'A track that starts at 30 m, drops to the ground, and climbs over a 10 m hill'),
      step(R`<b>Start and end.</b> Start: at rest, $30$ m up. End: moving, $10$ m up.`, 'bars', { panels: [{ title: 'start', bars: [K(0), U(0.9)] }, { title: 'on the hill', bars: [K(0.6), U(0.3)] }] }, 'At the start all energy is stored. On the 10 m hill one third is stored and two thirds are kinetic'),
      R`<b>Write it down.</b> $mg(30) = \frac{1}{2}mv^2 + mg(10)$. The mass is in every term, so it cancels.`,
      R`<b>Solve.</b> $v = \sqrt{2(9.8)(30 - 10)} = \sqrt{392} = 19.8$ m/s. Only the <b>drop</b> of $20$ m counts.`,
    ] },

    { type: 'break', title: 'Same height, different throws' },
    { type: 'sim', kind: 'throw-angle', params: { angle: 0, v: 12, h: 15 }, try: 'Keep the speed and the height. Change only the angle, from −90° to 90°. Which numbers change, and which one never does?' },
    { type: 'text', html: R`<p>Kinetic energy has no direction. So a ball thrown up, out or down with the same speed starts with the <b>same</b> energy. All of them drop the same height, so they all land with the <b>same speed</b>:</p>
<p class="lb-eq">$\displaystyle v_f = \sqrt{v_0^2 + 2gh}$</p>
<p>But energy says nothing about <b>time</b>. For that, look at the starting velocity up or down. Thrown downward, it lands first. Thrown upward, it lands last.</p>` },
    { type: 'callout', kind: 'tip', title: 'Two questions, two tools', html: R`<p><b>"How fast?"</b> Use energy. <b>"Who lands first?"</b> Use the vertical motion. Never let one answer decide the other.</p>` },
    CHECK['mech-l10-throw'],

    { type: 'break', title: 'When friction takes a share' },
    { type: 'text', html: R`<p>Friction turns mechanical energy into heat. Just add it as one more pocket at the end:</p>
<p class="lb-eq">$\displaystyle K_i + U_i = K_f + U_f + fd$</p>
<p>$f$ is the friction force and $d$ is the length of the <b>path</b>, not the height. A longer path loses more.</p>` },
    CHECK['mech-l10-friction'],
    { type: 'steps', title: 'Worked example: how far does it slide?', steps: [
      step(R`A $5.0$ kg block slides onto a rough floor at $6.0$ m/s. The coefficient of kinetic friction is $0.30$. How far does it go?`, 'tow', { v: '6.0 m/s', f: 'f', d: 'd', ghost: true }, 'A block sliding to the right with friction to the left, and the place where it stops'),
      R`<b>Start:</b> $K = \frac{1}{2}(5.0)(6.0)^2 = 90$ J. <b>End:</b> at rest, nothing left.`,
      step(R`<b>Friction:</b> $f = \mu_kmg = (0.30)(5.0)(9.8) = 14.7$ N. So it takes $14.7$ J for each meter.`, 'bars', { panels: [{ title: 'start', bars: [K(0.9)] }, { title: 'on the way', bars: [K(0.5), LOST(0.4)] }, { title: 'end', bars: [LOST(0.9)] }] }, 'The kinetic energy turns into heat, bit by bit, until all of it is heat'),
      R`<b>Solve.</b> $90 = 14.7\,d$, so $d = 6.1$ m.`,
    ] },
    CHECK['mech-l10-spring'],

    { type: 'break', title: 'Loops: energy first, then forces' },
    { type: 'text', html: R`<p>Some questions need <b>two</b> tools. Energy gives you a speed. Then the second law for circles turns that speed into a force.</p>
<p>At the <b>top of a loop</b>, the object is upside down under the track. The track can only push it <b>down</b>, and gravity pulls it down too. Both point to the center:</p>
<p class="lb-eq">$\displaystyle N + mg = \frac{mv^2}{R}$</p>` },
    { type: 'steps', title: 'Worked example: the lowest start that works', steps: [
      step(R`A small block slides without friction from rest down a track and into a loop of radius $R$. How high must it start to barely make it around?`, 'hill', { loop: 'R', hR: 2.5, h: 'h' }, 'A track that runs from a height h down to the floor and around a loop of radius R'),
      step(R`<b>What does "barely" mean?</b> At the top of the loop, the track does not push anymore: $N = 0$. Gravity alone does the job: $mg = \frac{mv^2}{R}$, so $v^2 = gR$.`, 'hill', { loop: 'R', hR: 2.5, h: 'h', at: 'loop', arrows: [[180, 40, 'v', 'qf-net'], [-90, 30, 'mg', 'qf-neg']] }, 'The block at the top of the loop with its weight pointing down to the center'),
      step(R`<b>Energy from the start to that point.</b> The top of the loop is $2R$ high: $mgh = mg(2R) + \frac{1}{2}m(gR)$.`, 'bars', { panels: [{ title: 'start', bars: [K(0), U(1)] }, { title: 'top of loop', bars: [K(0.2), U(0.8)] }] }, 'At the top of the loop, four fifths of the energy is stored and one fifth is kinetic'),
      R`<b>Solve.</b> $h = 2R + \frac{1}{2}R = \frac{5}{2}R$. A start at the height of the loop, $2R$, is <b>not</b> enough: it would have no speed left at the top.`,
    ] },
    CHECK['mech-l10-loop'],

    { type: 'break', title: 'Power: how fast the energy flows' },
    { type: 'reveal', prompt: 'You walk up the stairs. Then you run up the same stairs. Which time did you do more work against gravity?', label: 'Show me', html: R`<p><b>The same.</b> Your weight and the height are the same. But running does it in less time, so it takes more <b>power</b>.</p>` },
    { type: 'text', html: R`<p><b>Power</b> is the rate at which energy is given. One <b>watt</b> (W) is one joule each second.</p>
<p class="lb-eq">$\displaystyle P_{avg} = \frac{W}{\Delta t} \qquad\qquad P = \frac{dW}{dt} = \vec{F}\cdot\vec{v}$</p>
<p>The first is the <b>average</b> over some time. The second is the power <b>at one moment</b>. It is the slope of a graph of work against time. If a force $F$ points along the motion, it is simply $F$ times $v$.</p>` },
    { type: 'steps', title: 'Worked example: average or right now?', steps: [
      step(R`A motor has done the work $W = 4t^2$ by the time $t$, in joules and seconds. Find the average power from $0$ to $3$ s, and the power at $t = 3$ s.`, 'plot', { x: [0, 4, 1], y: [0, 70, 10], xl: 't (s)', yl: 'W (J)', curves: [{ pts: work }], dots: [[3, 36]] }, 'Work against time, a curve that gets steeper. The point at 3 s and 36 J is marked'),
      step(R`<b>Average.</b> $\frac{W}{t} = \frac{4(3)^2}{3} = \frac{36}{3} = 12$ W.`, 'plot', { x: [0, 4, 1], y: [0, 70, 10], xl: 't (s)', yl: 'W (J)', curves: [{ pts: work }, { pts: [[0, 0], [3, 36]], dash: true, cls: 'qf-neg' }], dots: [[0, 0], [3, 36]] }, 'A dashed straight line from the start to the point at 3 s. Its slope is the average power'),
      step(R`<b>At that moment.</b> $\frac{dW}{dt} = 8t$, which is $24$ W at $3$ s.`, 'plot', { x: [0, 4, 1], y: [0, 70, 10], xl: 't (s)', yl: 'W (J)', curves: [{ pts: work }, { pts: [[2, 12], [4, 60]], cls: 'qf-net' }], dots: [[3, 36]] }, 'A line that touches the curve at 3 s. Its slope is the power at that moment'),
      R`<b>Why are they different?</b> The motor works harder and harder. The average still remembers the slow start.`,
    ] },
    graphBox('W-t'),
    graphBox('P-t'),
    CHECK['mech-l10-power'],
    { type: 'input', similar: 'mech-l10-steady', skill: 'Average power', topic: '3.5', q: R`A $60$ kg student runs up a flight of stairs $3.0$ m high in $4.0$ s. What average power does the student need against gravity, in watts? Use $g = 9.8$ m/s².`, answers: ['441'], numeric: true, tolerance: 5, placeholder: 'W',
      hint: 'How much potential energy do they gain? Then divide by the time.',
      why: R`$mgh = (60)(9.8)(3.0) = 1764$ J. Divide by $4.0$ s: $441$ W. That is about the power of a kitchen blender.`,
      mistakes: [{ answer: '1764', why: 'That is the energy, in joules. Divide it by the 4.0 s to get the power.' }, { answer: '45', why: 'That uses the mass in place of the weight. Multiply by 9.8 first.' }, { answer: '7056', why: 'That multiplies by the time. Power is energy divided by time.' }] },
    { type: 'text', html: R`<p><b>Power at a steady speed.</b> To keep a steady speed, the push has to balance the drag. So $P = F_Dv$. Air drag at high speed goes with $v^2$, and one more $v$ comes from the power:</p>
<p class="lb-eq">$\displaystyle P = (cv^2)v = cv^3$</p>` },
    CHECK['mech-l10-cruise'],
    { type: 'text', html: R`<p><b>Steady power, changing speed.</b> If the <b>power</b> is constant, the force is not. $F = \frac{P}{v}$ shrinks as the speed grows. So do not use the equations for constant acceleration. Use energy: in a time $t$ the motor gives $Pt$ joules.</p>` },
    CHECK['mech-l10-steady'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'When is $K + U$ constant?', back: 'When only conservative forces, like gravity and springs, do work.' },
      { front: 'How do you include friction?', back: 'Subtract $fd$. $d$ is the length of the path.' },
      { front: 'Thrown up or thrown down equally fast from a roof. Which lands faster?', back: 'Both the same. The one thrown down only lands sooner.' },
      { front: 'Which forces point to the center at the top of a loop?', back: 'Both the weight and the push of the track: $N + mg = \\frac{mv^2}{R}$.' },
      { front: 'Lowest start to make it around a loop?', back: '$\\frac{5}{2}R$, without friction.' },
      { front: 'How do you get the power at one moment?', back: '$\\frac{dW}{dt}$, or force times speed.' },
      { front: 'Drag goes with $v^2$. How does the power go?', back: 'With $v^3$.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '3.4', q: 'Check yourself: select every true statement.', hint: 'Say where the energy is at the start, and where it is at the end.',
      choices: [
        { text: 'On a smooth slide, a heavy child and a light child reach the bottom equally fast.', correct: true, why: R`The mass cancels in $mgh = \frac{1}{2}mv^2$.` },
        { text: 'Friction destroys energy.', correct: false, why: 'It turns energy of motion into heat. The total amount of energy stays the same.' },
        { text: 'A longer path with the same friction force loses more energy.', correct: true, why: 'Friction takes the same energy for each meter, so more meters means more energy lost.' },
        { text: 'A motor with more power always does more work.', correct: false, why: 'It depends on the time too. A weak motor that runs long can do more work than a strong one that runs for a moment.' },
        { text: 'A ball thrown at a slant has no kinetic energy at the top of its flight.', correct: false, why: 'It still moves sideways at the top. Only its velocity up and down is zero.' },
      ] },
  ],
};
