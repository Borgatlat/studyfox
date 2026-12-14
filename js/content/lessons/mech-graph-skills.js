// AP Physics C: Mechanics lesson 21: what the height, the slope and the area of a graph mean (interactive blocks, js/content/blocks.js).
// It puts the graphs of Units 1 to 6 side by side. Every meaning comes from js/content/mech/graphs.js, so this lesson, the boxes in the
// other lessons and the questions always agree. Written by StudyFox; no questions are taken from College Board exams.
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox, graphTable } from '../mech/graphs.js';
const R = String.raw;

const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });

export const MECH_GRAPH_SKILLS = {
  id: 'graph-skills',
  title: 'Height, slope or area?',
  mins: 20,
  body: R`
<ul>
  <li><b>Height:</b> how much there is right now. Read it from the upright axis.</li>
  <li><b>Slope:</b> how quickly it changes. <b>Divide</b> the units of the two axes.</li>
  <li><b>Area:</b> how much in all. <b>Multiply</b> the units of the two axes.</li>
  <li><b>An area is a change.</b> Add what was there at the start.</li>
  <li><b>Force against time:</b> the area is the change in momentum. <b>Force against position:</b> the area is the change in kinetic energy.</li>
  <li><b>Area below the axis</b> counts as negative.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'One picture, three questions' },
    { type: 'reveal', prompt: 'A car drives for 2 hours at a steady 60 miles per hour. Draw its speed against time in your head. How far does it go, and where is that on the graph?', label: 'Show me', html: R`<p>It goes $60 \times 2 = 120$ miles. The graph is a level line. Below it is a box that is $60$ tall and $2$ wide. So the distance is the <b>area</b> of that box.</p><p>You just used an area without a formula. Every area on a graph works this way.</p>` },
    { type: 'text', html: R`<p>You can ask three different questions about any graph:</p>
<ul><li><b>How high is it?</b> That is how much there is <b>right now</b>.</li><li><b>How steep is it?</b> That is how <b>quickly</b> it changes. It is the slope, or the derivative.</li><li><b>How much area is below it?</b> That is how much it adds up to <b>in all</b>. It is the integral.</li></ul>` },
    graphBox('v-t'),
    { type: 'callout', kind: 'rule', title: 'Let the units tell you', html: R`<p><b>Slope: divide the units.</b> Momentum against time: $\frac{\text{kg·m/s}}{\text{s}} = \text{N}$. So the slope is a force.</p><p><b>Area: multiply the units.</b> Power against time: $\text{W} \cdot \text{s} = \text{J}$. So the area is work.</p><p>You never have to learn the whole table by heart. The units bring it back.</p>` },
    CHECK['mech-l21-three'],
    { type: 'input', skill: 'Units of a slope', topic: '4.2', q: R`The momentum of a cart grows in a straight line from $6$ kg·m/s at $t = 1$ s to $18$ kg·m/s at $t = 4$ s. What is the net force on the cart, in newtons?`, answers: ['4', '4.0'], numeric: true, tolerance: 0.02, placeholder: 'N',
      hint: 'kg·m/s divided by seconds is a newton. So you need the slope.',
      why: R`$F = \frac{18 - 6}{4 - 1} = \frac{12}{3} = 4$ N.`,
      mistakes: [{ answer: '4.5', why: 'That divides 18 by 4. The line does not start at zero, so use the change in momentum and the change in time.' }, { answer: '12', why: 'That is the change in momentum. Divide it by the 3 seconds it takes.' }, { answer: '36', why: 'That is an area. Momentum times time is not a force. Divide instead.' }] },

    { type: 'break', title: 'The graphs you need' },
    { type: 'text', html: R`<p><b>Motion.</b> Going down the chain is a slope: position, velocity, acceleration. Going back up is an area.</p>${graphTable([1])}<p><b>The same chain for turning:</b></p>${graphTable([5])}` },
    { type: 'text', html: R`<p><b>Energy.</b> Force adds up along the <b>way</b>. Power adds up over <b>time</b>.</p>${graphTable([3])}` },
    { type: 'text', html: R`<p><b>Momentum.</b> Force and torque add up over <b>time</b>.</p>${graphTable([4, 6])}` },
    { type: 'callout', kind: 'warning', title: 'Read the level axis first', html: R`<p>A graph of force can have time or position below it. The line can look exactly the same.</p><p><b>Time:</b> the area is the change in <b>momentum</b>.<br><b>Position:</b> the area is the change in <b>kinetic energy</b>.</p>` },
    CHECK['mech-l21-area'],
    CHECK['mech-l21-slope'],
    { type: 'flip', cards: [
      { front: 'Area: force against time', back: 'Change in momentum' },
      { front: 'Area: force against position', back: 'Change in kinetic energy (work)' },
      { front: 'Slope: momentum against time', back: 'Net force' },
      { front: 'Slope: kinetic energy against position', back: 'Net force' },
      { front: 'Slope: potential energy against position', back: 'Minus the force' },
      { front: 'Area: power against time', back: 'Work' },
      { front: 'Slope: work against time', back: 'Power' },
      { front: 'Slope: spring force against stretch', back: 'Spring constant' },
      { front: 'Area: angular acceleration against time', back: 'Change in angular velocity' },
      { front: 'Slope: angular momentum against time', back: 'Net torque' },
    ] },

    { type: 'break', title: 'Two graphs, one story' },
    { type: 'text', html: R`<p>Graphs come in pairs. The upper one here is the <b>rate</b>. The lower one is what it <b>adds up to</b>. Force and momentum are such a pair. So are power and work.</p>` },
    { type: 'sim', kind: 'graph-pair', params: { pair: 'p-F', shape: 'cross', u: 1 }, try: 'Choose “Falling”. The force gets smaller and smaller, but the momentum still grows. Why?' },
    { type: 'callout', kind: 'tip', title: 'Where is it the greatest?', html: R`<p>Something keeps growing as long as its rate is <b>above zero</b>, even when the rate gets smaller. So the greatest momentum is where the force <b>crosses zero</b>, not where the force is the greatest.</p>` },
    CHECK['mech-l21-most'],

    { type: 'break', title: 'Energy, force and power' },
    graphBox('K-x'),
    CHECK['mech-l21-kx'],
    graphBox('P-t'),
    CHECK['mech-l21-power'],

    { type: 'break', title: 'Lab graphs on the free response' },
    { type: 'text', html: R`<p>A lab question often gives you points and asks you to draw a straight line. Then you use its slope to find something. Do it the same way every time.</p>` },
    { type: 'steps', title: 'A cart, a force and a little friction', steps: [
      step(R`<b>The question.</b> Students pull a cart with different forces $F$ and measure its acceleration $a$. The best-fit line goes through $(1\ \text{N}, 0)$ and $(5\ \text{N}, 4\ \text{m/s}^2)$. Find the mass.`, 'plot', { x: [0, 5, 1], y: [0, 4, 1], xl: 'F (N)', yl: 'a (m/s²)', curves: [{ pts: [[1, 0], [5, 4]] }], dots: [[2, 1.1], [3, 1.9], [4, 3.1], [5, 3.9]] }, 'Four points close to a straight line. The line starts at 1 newton on the level axis and reaches 4 meters per second squared at 5 newtons'),
      R`<b>Write the law.</b> The pull works against friction $f$, so $F - f = ma$.`,
      R`<b>Solve it for the upright axis.</b> $a = \frac{1}{m}F - \frac{f}{m}$. What stands in front of $F$ is the slope. So the slope is $\frac{1}{m}$.`,
      step(R`<b>Find the slope from the line.</b> $\frac{4 - 0}{5 - 1} = 1\ \frac{\text{m/s}^2}{\text{N}}$. So $m = \frac{1}{1} = 1$ kg. Use two points on the <b>line</b>, far apart. Do not use two data points.`, 'plot', { x: [0, 5, 1], y: [0, 4, 1], xl: 'F (N)', yl: 'a (m/s²)', curves: [{ pts: [[1, 0], [5, 4]] }, { pts: [[1, 0], [5, 0], [5, 4]], cls: 'qf-pos' }] }, 'A triangle shows the rise and the run of the best-fit line'),
      step(R`<b>Use where the line starts.</b> The cart does not speed up until the pull reaches $1$ N. So the friction is $1$ N.`, 'plot', { x: [0, 5, 1], y: [0, 4, 1], xl: 'F (N)', yl: 'a (m/s²)', curves: [{ pts: [[1, 0], [5, 4]] }], marks: [[1, 0, 'friction', 'start']] }, 'The place where the line meets the level axis is marked as friction'),
    ] },
    { type: 'callout', kind: 'rule', title: 'Formula first, then the slope', html: R`<p>Write the formula as <b>upright axis = (something) × level axis + (start)</b>. The "something" is the slope. Often it is more than one thing, so you may have one more step to do.</p>` },
    graphBox('Fs-x'),
    CHECK['mech-l21-spring'],

    { type: 'break', title: 'Recap' },
    { type: 'callout', kind: 'recap', title: 'Remember', html: R`<ul><li><b>Height:</b> how much now. <b>Slope:</b> how quickly. <b>Area:</b> how much in all.</li><li><b>Slope:</b> divide the units. <b>Area:</b> multiply the units.</li><li><b>Read the level axis first.</b> Time and position give different areas.</li><li><b>An area is a change.</b> Add the start. Below the axis, subtract.</li><li><b>The total is greatest where the rate crosses zero.</b></li><li><b>In the lab:</b> formula first, then the slope of the best-fit line.</li></ul>` },
  ],
};
