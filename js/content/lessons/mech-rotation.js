// AP Physics C: Mechanics lesson 13: rotational motion (interactive blocks, js/content/blocks.js). Official topics 5.1 and 5.2.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 10 m/s²).
// Keeps the id `rotation` of the old short lesson, so links and progress still work.
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const spin = (pts, more = {}) => ({ x: [0, 8, 2], y: [0, 25, 5], xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts, cls: 'qf-net' }], ...more });
const FAN = [[0, 20], [8, 0]];
const pts = (f, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => [+((b * i) / n).toFixed(3), +f((b * i) / n).toFixed(3)]);
const disk = (d, more = {}) => ({ disks: [{ cx: 160, R: 66, ...d }], ...more });

export const MECH_ROTATION = {
  id: 'rotation',
  title: 'Rotational motion',
  mins: 30,
  body: R`
<ul>
  <li><b>Same rules, new letters:</b> $x \to \theta$, $v \to \omega$, $a \to \alpha$. The angle is in radians.</li>
  <li><b>Steady $\alpha$:</b> $\omega = \omega_0 + \alpha t$, $\theta = \omega_0t + \frac{1}{2}\alpha t^2$, $\omega^2 = \omega_0^2 + 2\alpha\theta$.</li>
  <li><b>Changing $\alpha$:</b> derivatives go down the list ($\theta \to \omega \to \alpha$), integrals go back up.</li>
  <li><b>Faster or slower?</b> Same signs of $\omega$ and $\alpha$: faster. Opposite signs: slower.</li>
  <li><b>From turning to moving:</b> $s = r\theta$, $v = r\omega$, $a_{along} = r\alpha$. One wheel shares $\omega$. One belt shares $v$.</li>
  <li><b>A point in a circle</b> also has $\frac{v^2}{r} = r\omega^2$ toward the center.</li>
  <li><b>Rolling without slipping:</b> $v_{center} = R\omega$. The bottom stands still, and the top moves at $2v$.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'How far has it turned?' },
    { type: 'reveal', prompt: 'Two children ride a merry-go-round. One sits near the middle, and the other one sits at the edge. Who is faster?', label: 'Show me', html: R`<p><b>It depends on what you mean.</b> Both go around once in the same time, so they <b>turn</b> equally fast. But the child at the edge covers a much bigger circle in that time, so that child <b>moves</b> faster. This unit is about keeping the two apart, and about getting from one to the other.</p>` },
    { type: 'text', html: R`<p>To say how far something has turned, we use an angle $\theta$ in <b>radians</b>. One radian is the angle where the path along the edge is exactly as long as the radius:</p>
<p class="lb-eq">$\displaystyle \theta = \frac{s}{r} \qquad\text{so}\qquad s = r\theta$</p>
<p>A full turn is $2\pi \approx 6.28$ radians. Use radians in every formula of this unit. Degrees do not work here.</p>` },
    fig('wheels', disk({ turn: 'ccw', tr: [0, 57], tl: 's', rl: 'r', ra: 0, rx: 0, ry: 16, pts: [{ at: 0, label: '', line: true }, { at: 57.3, label: '', line: true }] }), 'A circle with two radii. The curved path s between them is as long as the radius r', 'One radian: the path s along the edge is as long as the radius r.'),
    { type: 'text', html: R`<p>Everything you learned in Unit 1 has a twin:</p>
<table class="data"><tr><th></th><th>Along a line</th><th>Turning</th></tr>
<tr><th>Where?</th><td>position $x$</td><td>angle $\theta$ (rad)</td></tr>
<tr><th>How fast?</th><td>velocity $v = \frac{dx}{dt}$</td><td>angular velocity $\omega = \frac{d\theta}{dt}$ (rad/s)</td></tr>
<tr><th>How does that change?</th><td>acceleration $a = \frac{dv}{dt}$</td><td>angular acceleration $\alpha = \frac{d\omega}{dt}$ (rad/s²)</td></tr></table>
<p>Pick one way to turn as plus. Most books use counterclockwise, but always read what the question says.</p>` },

    { type: 'break', title: 'When it speeds up steadily' },
    { type: 'text', html: R`<p>If $\alpha$ stays the same, you can use the three rules from Unit 1 with the new letters:</p>
<p class="lb-eq">$\displaystyle \omega = \omega_0 + \alpha t \qquad \theta = \omega_0t + \tfrac{1}{2}\alpha t^2 \qquad \omega^2 = \omega_0^2 + 2\alpha\theta$</p>` },
    { type: 'sim', kind: 'spin-graphs', params: { w0: 4, al: -2, t: 1 }, try: 'Make the wheel turn one way while it slows down. What are the signs of ω and α? Then find the moment when it stops.' },
    { type: 'callout', kind: 'rule', title: 'A minus sign does not mean "slower"', html: R`<p><b>Same signs: faster. Opposite signs: slower.</b> If $\omega$ and $\alpha$ are both negative, the wheel turns the negative way and gets <b>faster</b>.</p>` },
    { type: 'steps', title: 'Worked example: a fan that is switched off', steps: [
      step(R`A fan turns at $20$ rad/s. Someone switches it off, and it slows down steadily at $2.5$ rad/s². How many turns does it make before it stops?`, 'wheels', disk({ turn: 'ccw' }, { spokes: true }), 'A fan wheel that turns counterclockwise'),
      step(R`<b>Write down what you know.</b> $\omega_0 = 20$ rad/s, $\omega = 0$, and $\alpha = -2.5$ rad/s². The minus sign is there because it slows down.`, 'plot', spin(FAN, { dots: [[0, 20], [8, 0]] }), 'A straight line that falls from 20 rad/s to zero at 8 s'),
      step(R`<b>Pick a rule.</b> You do not know the time, and you do not need it. So use $\omega^2 = \omega_0^2 + 2\alpha\theta$.`, 'plot', spin(FAN, { shade: [FAN] }), 'The area below the line is the angle'),
      R`<b>Solve.</b> $0 = 20^2 + 2(-2.5)\theta$, so $\theta = \frac{400}{5.0} = 80$ rad.`,
      step(R`<b>Turn it into turns.</b> $\frac{80}{2\pi} = 12.7$ turns. Check with the graph: the triangle has the area $\frac{1}{2}(8.0)(20) = 80$. It matches.`, 'plot', spin(FAN, { shade: [FAN], dots: [[0, 20], [8, 0]] }), 'A triangle with base 8 seconds and height 20 rad/s'),
    ] },
    CHECK['mech-l13-rest'],
    { type: 'input', similar: 'mech-l13-rest', skill: 'Angle turned while it slows down', topic: '5.1', q: R`A potter's wheel turns at $24$ rad/s. The potter lets go, and the wheel slows down steadily. It stops after $6.0$ s. Through what angle does it turn in that time, in radians?`, answers: ['72', '72.0'], numeric: true, tolerance: 0.5, placeholder: 'rad',
      hint: 'Draw ω against time. What is the area under the line?',
      why: R`The average is $\frac{24 + 0}{2} = 12$ rad/s. In $6.0$ s that gives $\theta = (12)(6.0) = 72$ rad.`,
      mistakes: [{ answer: '144', why: 'That would be right if it kept turning at 24 rad/s the whole time. But it slows down, so its average is only half of that.' }, { answer: '4', why: 'That is the size of the angular acceleration, 24 ÷ 6.0. The question asks for the angle.' }, { answer: '216', why: 'The second part is negative here. It is 24 × 6.0 minus 72, not plus 72.' }] },

    { type: 'break', title: 'When α changes' },
    { type: 'text', html: R`<p>If $\alpha$ is not constant, the three rules do <b>not</b> work. Use calculus, just like in Unit 1:</p>
<ul>
  <li><b>Down the list, take derivatives:</b> $\omega = \frac{d\theta}{dt}$ and $\alpha = \frac{d\omega}{dt}$. On a graph, that is the <b>slope</b>.</li>
  <li><b>Back up, take integrals:</b> $\Delta\omega = \int\alpha\,dt$ and $\Delta\theta = \int\omega\,dt$. On a graph, that is the <b>area</b>.</li>
</ul>` },
    graphBox('theta-t'),
    graphBox('omega-t'),
    graphBox('alpha-t'),
    CHECK['mech-l13-theta'],
    { type: 'steps', title: 'Worked example: an angular acceleration that runs out', steps: [
      step(R`A wheel starts from rest. Its angular acceleration is $\alpha = 6 - 2t$ (rad/s², with $t$ in seconds). How fast does it turn at $t = 3$ s, and how far has it turned by then?`, 'plot', { x: [0, 4, 1], y: [-2, 8, 2], xl: 't (s)', yl: 'α (rad/s²)', curves: [{ pts: [[0, 6], [4, -2]] }] }, 'A line that falls from 6 and reaches zero at 3 s'),
      step(R`<b>From $\alpha$ to $\omega$.</b> $\omega = \int(6 - 2t)\,dt = 6t - t^2$. It starts at rest, so nothing is added. At $3$ s: $18 - 9 = 9$ rad/s.`, 'plot', { x: [0, 4, 1], y: [-2, 8, 2], xl: 't (s)', yl: 'α (rad/s²)', curves: [{ pts: [[0, 6], [4, -2]] }], shade: [[[0, 6], [3, 0]]] }, 'The triangle under the line up to 3 seconds is shaded'),
      step(R`<b>Look at what happened.</b> At $3$ s, $\alpha$ is zero, but the wheel turns <b>faster than ever</b>. All of the $\alpha$ so far was positive, so the spin only grew.`, 'plot', { x: [0, 4, 1], y: [0, 10, 2], xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts: pts((t) => 6 * t - t * t, 4), cls: 'qf-net' }], dots: [[3, 9]] }, 'The angular velocity rises and is flat at its highest point at 3 s'),
      step(R`<b>From $\omega$ to $\theta$.</b> $\theta = \int_0^3(6t - t^2)\,dt = \left[3t^2 - \frac{t^3}{3}\right]_0^3 = 27 - 9 = 18$ rad.`, 'plot', { x: [0, 4, 1], y: [0, 10, 2], xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts: pts((t) => 6 * t - t * t, 4), cls: 'qf-net' }], shade: [pts((t) => 6 * t - t * t, 3)] }, 'The area below the curve up to 3 seconds is shaded'),
    ] },
    CHECK['mech-l13-grow'],
    { type: 'text', html: R`<p><b>An average</b> over time is always the whole change divided by the whole time:</p>
<p class="lb-eq">$\displaystyle \omega_{avg} = \frac{\Delta\theta}{\Delta t} = \frac{1}{t_2 - t_1}\int_{t_1}^{t_2}\omega\,dt$</p>
<p>The shortcut "start plus end, divided by two" works only if the graph of $\omega$ is a straight line.</p>` },
    CHECK['mech-l13-average'],
    CHECK['mech-l13-graphs'],

    { type: 'break', title: 'From turning to moving' },
    { type: 'text', html: R`<p>Now the most useful step in this unit. A point at the distance $r$ from the center moves along a circle. Multiply the turning value by $r$, and you get the moving value:</p>
<table class="data"><tr><th>Turning</th><th></th><th>Moving along the circle</th></tr>
<tr><td>$\theta$</td><td>times $r$</td><td>$s = r\theta$</td></tr>
<tr><td>$\omega$</td><td>times $r$</td><td>$v = r\omega$</td></tr>
<tr><td>$\alpha$</td><td>times $r$</td><td>$a_{along} = r\alpha$</td></tr></table>
<p>You will use $a = \alpha R$ again and again when a string runs over a wheel. The string moves with the edge of the wheel, so both have the same speed and the same acceleration along the string.</p>` },
    fig('wheels', disk({ turn: 'ccw', tr: [150, 215], tl: 'ω', pts: [{ at: 35, q: 0.45, label: '', line: true, arrows: [{ deg: 'tan', len: 24, label: 'small v', cls: 'qf-acc', lx: -4, ly: 4, anchor: 'end' }] }, { at: 35, q: 1, label: '', line: true, arrows: [{ deg: 'tan', len: 54, label: 'big v', cls: 'qf-acc' }] }] }), 'Two points on the same line from the center of a disk. The outer one has a longer speed arrow', 'Same wheel, same ω. Twice as far out means twice as fast.'),
    { type: 'callout', kind: 'rule', title: 'One wheel or one belt?', html: R`<ul><li><b>Two points on one solid wheel</b> share the same $\omega$. The one farther out has more $v$.</li><li><b>Two wheels joined by a belt, a chain or the road</b> share the same $v$ at their edges. The smaller one has more $\omega$.</li></ul>` },
    { type: 'sim', kind: 'belt-wheels', params: { a: 20, b: 10 }, try: 'Turn the left wheel once. How often does the small one turn? Then make both the same size.' },
    CHECK['mech-l13-belt'],
    CHECK['mech-l13-wheels'],

    { type: 'break', title: 'A wheel that rolls' },
    { type: 'reveal', prompt: 'A car drives past you at 20 m/s. How fast does the very top of its tire move?', label: 'Show me', html: R`<p><b>At 40 m/s, twice as fast as the car.</b> And the spot that touches the road stands still for a moment. Let's see why.</p>` },
    { type: 'text', html: R`<p><b>Rolling without slipping</b> means that the edge and the road move together where they touch. For each bit of road, the same length of the edge rolls by:</p>
<p class="lb-eq">$\displaystyle v_{center} = R\omega \qquad\text{and}\qquad a_{center} = R\alpha$</p>` },
    { type: 'steps', title: 'The velocity of any point, one small step at a time', steps: [
      step(R`<b>Pretend it only slides.</b> Then every point moves forward at $v$.`, 'roll', { layer: 'slide', names: { top: 'v', front: 'v', center: 'v', bottom: 'v' } }, 'Four equal arrows that point forward'),
      step(R`<b>Pretend it only turns.</b> Then every point on the edge moves along the circle at $R\omega$. That is also $v$. At the top it points forward, at the front it points down, and at the road it points backward.`, 'roll', { layer: 'spin', turn: true, names: { top: 'v', front: 'v', bottom: 'v' } }, 'Arrows along the circle: forward at the top, down at the front, backward at the road'),
      step(R`<b>Add the two arrows at each point.</b> Top: $v + v = 2v$. Road: $v - v = 0$. Front: the arrows make a right angle, so $\sqrt{v^2 + v^2} = \sqrt{2}\,v$, forward and down.`, 'roll', { layer: 'sum', parts: true, names: { top: '2v', front: '√2 v', center: 'v', bottom: '0' } }, 'The sums: 2v at the top, v at the center, zero at the road, and a slanted arrow at the front'),
    ] },
    { type: 'sim', kind: 'rolling-points', params: { deg: 60, show: 'both' }, try: 'Where on the wheel does the velocity point straight forward? Where is it exactly as fast as the center?' },
    CHECK['mech-l13-roll'],

    { type: 'break', title: 'Which way does it accelerate?' },
    { type: 'text', html: R`<p>A point that moves in a circle can have <b>two</b> accelerations at once:</p>
<ul>
  <li><b>Toward the center:</b> $\frac{v^2}{r} = r\omega^2$. It is there whenever the point moves, because the path bends.</li>
  <li><b>Along the path:</b> $r\alpha$. It is there only when the speed changes. It points forward if it gets faster and backward if it gets slower.</li>
</ul>
<p>The two make a right angle. So the total is $a = \sqrt{(r\omega^2)^2 + (r\alpha)^2}$, and it points between them.</p>` },
    { type: 'steps', title: 'Worked example: a sprinkler that speeds up', steps: [
      step(R`The tip of a sprinkler is $0.30$ m from its axis. At one moment $\omega = 2.0$ rad/s and $\alpha = 3.0$ rad/s². How big is the acceleration of the tip?`, 'wheels', disk({ turn: 'ccw', pts: [{ at: 0, label: '', line: true }] }), 'A point on a circle that turns counterclockwise'),
      step(R`<b>Toward the center:</b> $r\omega^2 = (0.30)(2.0)^2 = 1.2$ m/s².`, 'wheels', disk({ turn: 'ccw', tr: [150, 210], pts: [{ at: 0, label: '', arrows: [{ deg: 'in', len: 48, label: '1.2', cls: 'qf-pos', ly: -8, lx: 22 }] }] }), 'An arrow of 1.2 that points to the center'),
      step(R`<b>Along the path:</b> $r\alpha = (0.30)(3.0) = 0.90$ m/s².`, 'wheels', disk({ turn: 'ccw', tr: [150, 210], pts: [{ at: 0, label: '', arrows: [{ deg: 'tan', len: 36, label: '0.90', cls: 'qf-net' }] }] }), 'An arrow of 0.90 along the path'),
      step(R`<b>Both together:</b> $a = \sqrt{1.2^2 + 0.90^2} = 1.5$ m/s².`, 'wheels', disk({ turn: 'ccw', tr: [150, 210], pts: [{ at: 0, label: '', arrows: [{ deg: 'in', len: 48, cls: 'qf-mut' }, { deg: 'tan', len: 36, cls: 'qf-mut' }, { deg: 143.1, len: 60, label: '1.5', cls: 'qf-acc', ly: -4 }] }] }), 'The sum points inward and forward'),
    ] },
    CHECK['mech-l13-arrow'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What are the twins of $x$, $v$ and $a$ for turning?', back: '$\\theta$, $\\omega$ and $\\alpha$, with the angle in radians.' },
      { front: '$\\alpha$ is zero at one moment. Is the wheel at rest?', back: 'Not at all. Its spin just does not change right then.' },
      { front: 'How do you find the average of $\\omega$ when its graph is a curve?', back: 'The area under the graph, divided by the time.' },
      { front: 'Two wheels share a belt. What is the same?', back: 'The speed of their edges. The smaller wheel has the greater $\\omega$.' },
      { front: 'How fast is the top of a rolling wheel? And the spot at the road?', back: '$2v$ and zero.' },
      { front: 'How do you get from $\\alpha$ to the acceleration along a string on the edge?', back: '$a = \\alpha R$.' },
      { front: 'A point speeds up in a circle. Where does its acceleration point?', back: 'Inward and forward, between the two parts.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '5.2', q: 'Check yourself: select every true statement.', hint: 'For each one, ask: is it about turning or about moving?',
      choices: [
        { text: 'On one solid wheel, a point twice as far from the center moves twice as fast.', correct: true, why: 'Both have the same ω, and v = rω.' },
        { text: 'If α is negative, the wheel always slows down.', correct: false, why: 'It slows down only if ω has the opposite sign. If ω is negative too, the wheel gets faster.' },
        { text: 'The area under a graph of ω against time is the angle turned.', correct: true, why: 'Angular velocity times time gives an angle.' },
        { text: 'Every point of a rolling wheel moves at the same speed.', correct: false, why: 'The speed goes from zero at the road to 2v at the top.' },
        { text: 'A point on a wheel that turns steadily still has an acceleration.', correct: true, why: 'Its path bends all the time. So it accelerates toward the center, even at a steady speed.' },
      ] },
  ],
};
