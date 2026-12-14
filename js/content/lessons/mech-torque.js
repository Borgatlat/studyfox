// AP Physics C: Mechanics lesson 14: torque and rotational inertia (interactive blocks, js/content/blocks.js). Official topics 5.3 and 5.4.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js.
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const door = { sup: [{ x: 0, kind: 'hinge' }], y: 100 };
const one = (g, more = {}) => ({ cy: 96, panels: [g], ...more });

export const MECH_TORQUE = {
  id: 'torque',
  title: 'Torque and rotational inertia',
  mins: 26,
  body: R`
<ul>
  <li><b>Torque</b> is the twist of a force: $\tau = rF\sin\theta$. The distance $r$ goes from the axis to the force, and $\theta$ is the angle between them. The unit is N·m.</li>
  <li><b>Signs:</b> forces that twist opposite ways get opposite signs.</li>
  <li><b>Rotational inertia</b> tells how hard something is to spin: $I = \sum mr^2$, or $I = \int r^2\,dm$. The unit is kg·m².</li>
  <li><b>Where the mass sits counts most.</b> Twice as far from the axis means four times as hard.</li>
  <li><b>Uneven rod:</b> $dm = \lambda\,dx$. Find $M$ with its own integral, then swap the constant.</li>
  <li><b>Moved axis:</b> $I = I_{cm} + Md^2$. Start from the center of mass.</li>
  <li><b>Built from parts:</b> add the rotational inertias, all about the same axis.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'What makes something turn?' },
    { type: 'reveal', prompt: 'Why is the handle of a door as far from the hinges as it can be?', label: 'Show me', html: R`<p>Because a push far from the hinges <b>twists more</b>. Push a door close to its hinges, and you need a lot of force. At the handle, one finger is enough.</p>` },
    { type: 'text', html: R`<p>The twist of a force is called <b>torque</b>, written $\tau$ (tau). Three things decide how big it is:</p>
<p class="lb-eq">$\displaystyle \tau = rF\sin\theta$</p>
<ul>
  <li>$F$: how hard you push.</li>
  <li>$r$: how far from the axis you push.</li>
  <li>$\sin\theta$: how well you aim. Only the part <b>across</b> the arm twists. A push along the arm does nothing.</li>
</ul>` },
    fig('beam', { ...door, forces: [{ x: 0.3, deg: 90, len: 48, label: 'weak', cls: 'qf-acc' }, { x: 0.95, deg: 90, len: 48, label: 'strong', cls: 'qf-net', anchor: 'end', lx: -8 }, { x: 0.62, deg: 180, len: 48, label: 'nothing', cls: 'qf-mut', y: 100, lx: 30, ly: 24 }] }, 'A door from above with three equal pushes: close to the hinge, at the far end, and along the door', 'Three equal forces. The one far out twists the most, and the one along the door does not twist at all.'),
    { type: 'callout', kind: 'rule', title: 'Two ways to the same answer', html: R`<p><b>Split the force:</b> take the part across the arm, $F\sin\theta$, and multiply by $r$.<br><b>Or shorten the arm:</b> take the distance from the axis straight to the line of the force, $r\sin\theta$, and multiply by $F$. This distance is called the <b>lever arm</b>.</p><p>Both give $rF\sin\theta$. Use the one you can see more easily.</p>` },
    { type: 'steps', title: 'Worked example: a wrench', steps: [
      step(R`You pull on a wrench with $50$ N, at $0.30$ m from the bolt. Your pull makes an angle of $37°$ with the handle. What is the torque? Use $\sin 37° = 0.60$.`, 'beam', { sup: [], y: 110, forces: [{ x: 1, deg: 143, len: 74, label: '50 N', cls: 'qf-acc', ly: -4 }], angs: [{ x: 1, a: 143, b: 180, label: '37°', r: 44, gap: 16 }], cm: 0, dims: [{ a: 0, b: 1, label: '0.30 m' }] }, 'A wrench with the bolt at its left end and a slanted pull at its right end'),
      step(R`<b>Take the part across the handle.</b> $(50)(0.60) = 30$ N. The rest of the pull points along the handle, and it does not twist.`, 'beam', { sup: [], y: 110, cm: 0, forces: [{ x: 1, deg: 143, len: 74, cls: 'qf-mut' }, { x: 1, deg: 90, len: 44, label: '30 N', cls: 'qf-acc' }] }, 'The part across the handle is 30 N'),
      R`<b>Multiply by the distance.</b> $\tau = (0.30)(30) = 9.0$ N·m.`,
      step(R`<b>Say which way.</b> The right end goes up, so it turns counterclockwise. If counterclockwise is plus, the torque is $+9.0$ N·m.`, 'beam', { sup: [], y: 110, cm: 0, turn: { x: 0, r: 70, tr: [-26, 26], label: '+', ly: -20 } }, 'A curved arrow that turns counterclockwise around the bolt'),
    ] },
    { type: 'callout', kind: 'tip', title: 'Torque as an arrow', html: R`<p>In symbols, torque is a cross product: $\vec{\tau} = \vec{r} \times \vec{F}$. It points along the axis. Curl the fingers of your right hand the way it turns. Your thumb shows the direction: <b>out of the page</b> for counterclockwise, and <b>into the page</b> for clockwise.</p>` },
    { type: 'input', similar: 'mech-l14-net', skill: 'Torque of a slanted force', topic: '5.3', q: R`A $60$ N force acts on a rod, $0.50$ m from its axis. The force makes an angle of $30°$ with the rod. How big is the torque, in N·m? Use $\sin 30° = 0.50$ and $\cos 30° = 0.87$.`, answers: ['15', '15.0'], numeric: true, tolerance: 0.1, placeholder: 'N·m',
      hint: 'Which part of the force points straight across the rod?',
      why: R`Across the rod: $(60)(0.50) = 30$ N. The torque is $(0.50)(30) = 15$ N·m.`,
      mistakes: [{ answer: '30', why: 'That uses the whole force. Only the part across the rod twists it, and that is half of 60 N here.' }, { answer: '26', why: 'That uses the cosine, the part along the rod. That part does not twist at all.' }] },
    CHECK['mech-l14-net'],

    { type: 'break', title: 'What makes something hard to spin?' },
    { type: 'reveal', prompt: 'Hold a broom in its middle and twist it back and forth. Now hold it at one end and swing it. It is the same broom. Why is the second one so much harder?', label: 'Show me', html: R`<p>At the end, a lot of the mass is <b>far from your hand</b>. Those parts have to move a long way for each bit of turning. Mass far from the axis is hard to spin.</p>` },
    { type: 'text', html: R`<p>In a straight line, the mass tells you how hard something is to speed up. For turning, it is the <b>rotational inertia</b> $I$. Each bit of mass counts with its distance from the axis, <b>squared</b>:</p>
<p class="lb-eq">$\displaystyle I = \sum mr^2 = m_1r_1^2 + m_2r_2^2 + \dots$</p>
<p>Why squared? Twice as far out, a bit of mass has to move twice as fast. And your push also works on an arm twice as long. Two times two is four.</p>` },
    { type: 'sim', kind: 'mass-spread', params: { m: 2, r: 0.4 }, try: 'What is worse for spinning: twice the mass, or twice the distance? Guess first.' },
    CHECK['mech-l14-length'],
    fig('shapes', { cy: 92, panels: [{ shape: 'hoop', R: 40, name: 'MR²' }, { shape: 'disk', R: 40, name: '½MR²' }, { shape: 'sphere', R: 40, name: '⅖MR²' }, { shape: 'rod', R: 34, name: '1/12 ML²' }] }, 'A hoop, a disk, a ball and a rod, each with its rotational inertia about the center', 'The same mass, but spread out in different ways. The hoop is the hardest to spin.'),
    { type: 'callout', kind: 'tip', title: 'Do you have to know these by heart?', html: R`<p>Exam questions usually give the formula you need. It helps to know three of them anyway: hoop $MR^2$, disk $\frac{1}{2}MR^2$, and rod about its end $\frac{1}{3}ML^2$. And you should be able to derive the one for a rod.</p>` },
    CHECK['mech-l14-rank'],

    { type: 'break', title: 'Adding up tiny slices' },
    { type: 'text', html: R`<p>A rod is not a small ball. Its parts are at many different distances. So cut it into thin slices. Each slice has one distance $x$ and a tiny mass $dm$. Then add up all the slices:</p>
<p class="lb-eq">$\displaystyle I = \int x^2\,dm \qquad\text{with}\qquad dm = \lambda\,dx$</p>
<p>$\lambda$ (lambda) is the mass per length. You know it from the center of mass in Unit 2.</p>` },
    { type: 'steps', title: 'Worked example: an even rod about its end', steps: [
      step(R`A rod has mass $M$ and length $L$, spread evenly. Find $I$ about its left end.`, 'beam', { cm: 0, dims: [{ a: 0, b: 1, label: 'L' }] }, 'An even rod with its axis at the left end'),
      step(R`<b>1. Cut out a slice.</b> Each bit of length has the same mass, so $\lambda = \frac{M}{L}$. The slice has $dm = \frac{M}{L}\,dx$.`, 'beam', { cm: 0, slice: 0.6 }, 'One thin slice of the rod is marked'),
      step(R`<b>2. What does one slice add?</b> $dI = x^2\,dm = \frac{M}{L}x^2\,dx$.`, 'beam', { cm: 0, slice: 0.6, lever: { a: 0, b: 0.58, label: 'x' } }, 'The slice at the distance x from the axis'),
      step(R`<b>3. Add them all up,</b> from one end to the other: $I = \frac{M}{L}\int_0^L x^2\,dx = \frac{M}{L}\cdot\frac{L^3}{3} = \frac{1}{3}ML^2$.`, 'plot', { x: [0, 1, 0.25], y: [0, 1.2, 0.2], blank: true, xl: 'x', yl: 'dI/dx', curves: [{ pts: Array.from({ length: 21 }, (_, i) => [i / 20, (i / 20) ** 2]) }], shade: [Array.from({ length: 21 }, (_, i) => [i / 20, (i / 20) ** 2])] }, 'A curve that rises with x squared. The far slices add the most'),
    ] },
    { type: 'callout', kind: 'rule', title: 'If the rod is uneven', html: R`<p>Then $\lambda$ changes along the rod, for example $\lambda = bx$. The plan is the same, with one more step:</p><ol><li>$I = \int x^2\lambda\,dx$. The result still has $b$ in it.</li><li>$M = \int\lambda\,dx$. The result has $b$ in it too.</li><li>Solve the second one for $b$ and put it into the first one.</li></ol>` },
    CHECK['mech-l14-integral'],
    { type: 'steps', title: 'Worked example: a disk made of rings', steps: [
      step(R`Why does a solid disk have $\frac{1}{2}MR^2$? Cut it into thin <b>rings</b>. Every bit of one ring has the same distance $r$ from the center.`, 'shapes', one({ shape: 'disk', R: 66, rl: 'R', ra: 35 }), 'A solid disk with its radius'),
      step(R`<b>1. The area of one ring.</b> Cut it open and lay it flat. It is a strip as long as the circle, $2\pi r$, and as wide as $dr$. So $dA = 2\pi r\,dr$.`, 'shapes', one({ shape: 'hoop', R: 44, rl: 'r', ra: 35 }), 'One thin ring of radius r'),
      R`<b>2. The mass of one ring.</b> It is its share of the whole area: $dm = M\frac{2\pi r\,dr}{\pi R^2} = \frac{2M}{R^2}r\,dr$.`,
      step(R`<b>3. Add up the rings.</b> $I = \int_0^R r^2\,dm = \frac{2M}{R^2}\int_0^R r^3\,dr = \frac{2M}{R^2}\cdot\frac{R^4}{4} = \frac{1}{2}MR^2$.`, 'bars', { panels: [{ title: 'rotational inertia', bars: [['hoop', 0.85, 'qf-acc'], ['disk', 0.425, 'qf-net']] }] }, 'The disk has half of the rotational inertia of a hoop'),
    ] },

    { type: 'break', title: 'Moving the axis' },
    { type: 'text', html: R`<p>Rotational inertia depends on <b>where the axis is</b>. The easiest place is the center of mass. If you move the axis away from it by a distance $d$, use the <b>parallel axis theorem</b>:</p>
<p class="lb-eq">$\displaystyle I = I_{cm} + Md^2$</p>
<p>There are two parts, because two things happen at once. The object spins around its own center. And its center moves in a circle around the new axis.</p>` },
    fig('shapes', { cy: 92, panels: [{ shape: 'rod', R: 66, title: 'middle: 1/12 ML²', sym: true }, { shape: 'rod', R: 66, ax: [-1, 0], d: 'L/2', title: 'end: ⅓ML²', sym: true }] }, 'A rod with its axis in the middle, and the same rod with its axis at the end', 'Check it: $\\frac{1}{12} + \\left(\\frac{1}{2}\\right)^2 = \\frac{1}{12} + \\frac{3}{12} = \\frac{1}{3}$.'),
    { type: 'callout', kind: 'tip', title: 'Always start from the center of mass', html: R`<p>The theorem goes from the center of mass to somewhere else. It does not go from one end of a rod to the other end. If you know $I$ about an end, go <b>back</b> to the center first: $I_{cm} = I_{end} - Md^2$.</p>` },
    CHECK['mech-l14-shift'],
    { type: 'input', similar: 'mech-l14-shift', skill: 'Rotational inertia about the edge of a disk', topic: '5.4', q: R`A solid disk has a mass of $2.0$ kg and a radius of $0.30$ m. About its center, $I = \frac{1}{2}MR^2$. What is its rotational inertia about a nail through its edge, parallel to the old axis? Answer in kg·m².`, answers: ['0.27', '.27'], numeric: true, tolerance: 0.004, placeholder: 'kg·m²',
      hint: 'How far is the edge from the center of mass?',
      why: R`$I = \frac{1}{2}MR^2 + MR^2 = \frac{3}{2}MR^2 = \frac{3}{2}(2.0)(0.30)^2 = 0.27$ kg·m².`,
      mistakes: [{ answer: '0.09', why: 'That is the value about the center. The axis has moved to the edge, so add Md² with d = R.' }, { answer: '0.18', why: 'That is only the new part, Md². The disk also turns around its own center, so add ½MR².' }] },
    { type: 'text', html: R`<p><b>Things made of parts.</b> Find the rotational inertia of each part, and add. All of them have to belong to the <b>same axis</b>.</p>` },
    CHECK['mech-l14-spokes'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What are the three things that make a torque big?', back: 'A big force, far from the axis, straight across the arm: $\\tau = rF\\sin\\theta$.' },
      { front: 'A force points straight at the axis. How big is its torque?', back: 'Zero. It only pushes on the axle.' },
      { front: 'What tells you how hard something is to spin?', back: 'Its rotational inertia, $I = \\sum mr^2$.' },
      { front: 'A small ball moves three times as far from the axis. What happens to $I$?', back: 'It gets nine times as big.' },
      { front: 'Same mass and radius: hoop or disk, which is harder to spin?', back: 'The hoop. All of its mass is at the edge.' },
      { front: 'What does the parallel axis theorem say?', back: '$I = I_{cm} + Md^2$, starting from the center of mass.' },
      { front: 'An uneven rod has $\\lambda = bx$. What do you do with $b$?', back: 'Find $M = \\int\\lambda\\,dx$, solve for $b$, and put it into $I$.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '5.4', q: 'Check yourself: select every true statement.', hint: 'Ask each time: where is the axis, and how far away is the force or the mass?',
      choices: [
        { text: 'The same object can have different rotational inertias.', correct: true, why: 'It depends on the axis. A rod is easier to turn around its middle than around its end.' },
        { text: 'A bigger force always makes a bigger torque.', correct: false, why: 'A huge force that points at the axis has no torque at all. The distance and the angle count too.' },
        { text: 'Of all parallel axes, the one through the center of mass gives the smallest rotational inertia.', correct: true, why: 'Every other one adds Md², and that is never negative.' },
        { text: 'Twice the mass at the same distance gives four times the rotational inertia.', correct: false, why: 'It gives twice as much. Only the distance is squared.' },
        { text: 'Torque and energy have the same unit, but they are different things.', correct: true, why: 'Both are newtons times meters. For torque we write N·m and never joules, because it is a twist and not energy.' },
      ] },
  ],
};
