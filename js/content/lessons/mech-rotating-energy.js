// AP Physics C: Mechanics lesson 17: energy and work of turning (interactive blocks, js/content/blocks.js). Official topics 6.1 and 6.2.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 10 m/s²).
// Keeps the id `rotating-systems` of the old short lesson, so links and progress still work.
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const disk = (d, more = {}) => ({ disks: [{ cx: 160, R: 66, ...d }], ...more });
const bars = (...panels) => ({ panels: panels.map(([title, ...b]) => ({ title, bars: b })) });
const N = { m: 'm', M: 'M', R: 'R' };

export const MECH_ROTATING_ENERGY = {
  id: 'rotating-systems',
  title: 'Energy and work of turning',
  mins: 25,
  body: R`
<ul>
  <li><b>Energy of a spin:</b> $K = \frac{1}{2}I\omega^2$. It is the same idea as $\frac{1}{2}mv^2$, with the turning letters.</li>
  <li><b>Work of a torque:</b> $W = \int\tau\,d\theta$. For a steady torque, $W = \tau\Delta\theta$. The angle is in radians.</li>
  <li><b>Work and energy:</b> the net work is the change of $\frac{1}{2}I\omega^2$. A brake does negative work.</li>
  <li><b>Power of a torque:</b> $P = \tau\omega$.</li>
  <li><b>Read the axes.</b> Area under $\omega$ against $t$: the angle. Area under $\tau$ against $\theta$: the work. Area under $\tau$ against $t$: the change in angular momentum.</li>
  <li><b>A block on a pulley, or a rod that swings:</b> list every moving thing, and give each one its own kinetic energy. The height is how far the center of mass drops.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Spinning takes energy' },
    { type: 'reveal', prompt: 'A heavy grinding wheel is switched off, but it still spins. It stays in one place. Does it have kinetic energy?', label: 'Show me', html: R`<p><b>Yes, a lot.</b> The wheel as a whole goes nowhere, but every piece of it moves in a circle. Moving things have kinetic energy. Try to stop the wheel with a piece of wood: it smokes. That heat was the energy of the spin.</p>` },
    { type: 'text', html: R`<p>Add up $\frac{1}{2}mv^2$ for all the little pieces. Each piece moves at $v = r\omega$, and they all share the same $\omega$:</p>
<p class="lb-eq">$\displaystyle K = \sum\tfrac{1}{2}m_ir_i^2\omega^2 = \tfrac{1}{2}\left(\sum m_ir_i^2\right)\omega^2 = \tfrac{1}{2}I\omega^2$</p>
<p>The bracket is the rotational inertia from Unit 5. So this is $\frac{1}{2}mv^2$ with the twins: $m \to I$ and $v \to \omega$.</p>` },
    { type: 'callout', kind: 'rule', title: 'Two squares hide in here', html: R`<p>The spin is squared. The size is squared too, inside of $I$. So a disk of the same mass that is twice as wide, at the same spin, has <b>four</b> times the energy. Spin it twice as fast, and it has four times as much again.</p>` },
    { type: 'input', skill: 'Rotational kinetic energy', topic: '6.1', q: R`A solid disk has a mass of $8.0$ kg and a radius of $0.50$ m. It spins around its center at $6.0$ rad/s. How much rotational kinetic energy does it have, in joules? Use $I = \frac{1}{2}MR^2$.`, answers: ['18', '18.0'], numeric: true, tolerance: 0.1, placeholder: 'J',
      hint: 'Find I first. Then use ½Iω².',
      why: R`$I = \frac{1}{2}(8.0)(0.50)^2 = 1.0$ kg·m². Then $K = \frac{1}{2}(1.0)(6.0)^2 = 18$ J.`,
      mistakes: [{ answer: '3', why: 'The angular speed has to be squared: 6.0² = 36.' }, { answer: '36', why: 'The ½ in front of Iω² is missing. There are two halves here: one in I, and one in K.' }, { answer: '72', why: 'That puts the diameter into I, or leaves out a ½ twice. The radius is 0.50 m, and I = ½MR² = 1.0.' }] },
    CHECK['mech-l17-spin'],

    { type: 'break', title: 'Work: twist times turn' },
    { type: 'reveal', prompt: 'You turn a stiff crank. Your friend turns the same crank just as hard, but three times as far. Who did more work?', label: 'Show me', html: R`<p><b>Your friend did three times as much.</b> Work along a line is force times distance. Work for turning is <b>torque times angle</b>.</p>` },
    { type: 'text', html: R`<p class="lb-eq">$\displaystyle W = \int\tau\,d\theta \qquad\text{and for a steady torque}\qquad W = \tau\Delta\theta$</p>
<p>The angle must be in <b>radians</b>. One turn is $2\pi$ rad. The work of the net torque changes the energy of the spin:</p>
<p class="lb-eq">$\displaystyle W_{net} = \tfrac{1}{2}I\omega^2 - \tfrac{1}{2}I\omega_0^2$</p>` },
    { type: 'steps', title: 'Worked example: how far does it turn before it stops?', steps: [
      step(R`A wheel with $I = 0.50$ kg·m² spins at $12$ rad/s. A brake rubs on it with a steady torque of $3.0$ N·m. How many turns does the wheel make before it stops?`, 'wheels', disk({ turn: 'ccw', tr: [40, 130], pts: [{ at: 0, r: 4, arrows: [{ deg: -90, len: 44, label: 'brake', cls: 'qf-pos' }] }] }, { spokes: true }), 'A wheel that turns counterclockwise. A brake pushes against the motion at its edge'),
      step(R`<b>Energy at the start.</b> $K_0 = \frac{1}{2}(0.50)(12)^2 = 36$ J. At the end it is zero.`, 'ebars', bars(['start', ['K', 0.78, 'qf-net']], ['end', ['K', 0, 'qf-net']]), 'A bar for the energy at the start, and no bar at the end'),
      step(R`<b>The work of the brake.</b> It takes all of that energy away. So $W = 0 - 36 = -36$ J. The minus sign is there because the brake twists against the spin.`, 'ebars', bars(['start', ['K', 0.78, 'qf-net']], ['work', ['W', -0.78, 'qf-pos']]), 'The work is a bar below zero, as long as the energy bar'),
      step(R`<b>Torque times angle.</b> $-36 = -(3.0)\Delta\theta$, so $\Delta\theta = 12$ rad.`, 'plot', { x: [0, 16, 4], y: [0, 4, 1], xl: 'angle (rad)', yl: 'brake torque (N·m)', curves: [{ pts: [[0, 3], [12, 3]] }], shade: [[[0, 3], [12, 3]]] }, 'A level line at 3 N·m. The area below it up to 12 rad is the work'),
      step(R`<b>Turn it into turns.</b> $\frac{12}{2\pi} = 1.9$ turns. You never needed the time. That is why energy is so handy here.`, 'wheels', disk({ turn: 'ccw', tr: [-240, 80] }, { spokes: true }), 'The wheel makes almost two turns'),
    ] },
    CHECK['mech-l17-stop'],
    { type: 'callout', kind: 'tip', title: 'Read the axes before you use an area', html: R`<table class="data"><tr><th>Graph</th><th>Area under it</th></tr>
<tr><td>$\omega$ against $t$</td><td>the angle $\Delta\theta$</td></tr>
<tr><td>$\tau$ against $\theta$</td><td>the work $W$</td></tr>
<tr><td>$\tau$ against $t$</td><td>the change in angular momentum (next lesson)</td></tr></table>
<p>Not sure? Multiply the units of the two axes. N·m times rad gives joules, so that area is work.</p>` },
    graphBox('tau-theta'),
    CHECK['mech-l17-graph'],

    { type: 'break', title: 'When does the energy stop growing?' },
    { type: 'text', html: R`<p>Two twists often fight each other: a motor and friction. The energy of the spin <b>grows</b> as long as the motor twists harder. It <b>shrinks</b> when friction twists harder.</p>
<p>Careful: compare the <b>torques</b>, not the forces. A motor that pulls on a thin shaft has a short arm. It needs a big force to beat a small friction force at the rim.</p>` },
    { type: 'sim', kind: 'motor-friction', params: { n: 4, f: 2, t: 4 }, try: 'Find the moment when the spin energy is at its biggest. Is the motor force at its peak then? Now make the shaft thinner.' },
    { type: 'callout', kind: 'rule', title: 'Biggest energy: net torque zero', html: R`<p>The energy is <b>not</b> biggest when the motor pulls the hardest. It is biggest at the moment when the net torque drops to zero. Until then, every push still adds a bit.</p><p>The same holds for the rate: $P = \tau\omega$ tells how many joules a torque adds each second.</p>` },
    CHECK['mech-l17-motor'],

    { type: 'break', title: 'Falling and turning together' },
    { type: 'text', html: R`<p>In Unit 5 you solved the block on a heavy pulley with the two-step. If the question asks only for a <b>speed</b>, energy is quicker. The tension drops out, because it only moves energy from the block to the pulley.</p>` },
    { type: 'steps', title: 'Worked example: the same block and disk, now with energy', steps: [
      step(R`A $2.0$ kg block hangs from a string around a solid disk of $4.0$ kg. It is let go from rest. How fast is it after it has dropped by $1.6$ m? Use $g = 10$ m/s².`, 'spool', { names: { m: '2.0 kg', M: '4.0 kg' } }, 'A block hangs from a string that is wrapped around a disk'),
      step(R`<b>Where does the energy come from?</b> The block loses height: $mgh = (2.0)(10)(1.6) = 32$ J.`, 'bars', bars(['at the start', ['height', 0.9, 'qf-neg']]), 'All of the energy is in the height'),
      step(R`<b>Where does it go?</b> Two things move at the end. The block moves down, and the disk spins: $mgh = \frac{1}{2}mv^2 + \frac{1}{2}I\omega^2$.`, 'bars', bars(['at the start', ['height', 0.9, 'qf-neg']], ['at the end', ['block', 0.45, 'qf-net'], ['disk', 0.45, 'qf-acc2']]), 'The energy splits into the motion of the block and the spin of the disk'),
      step(R`<b>Swap $\omega$ for $v$.</b> The string does not slip, so $\omega = \frac{v}{R}$. Then $\frac{1}{2}I\omega^2 = \frac{1}{2}\cdot\frac{1}{2}MR^2\cdot\frac{v^2}{R^2} = \frac{1}{4}Mv^2$. The radius cancels.`, 'spool', { names: N, show: ['a', 'al'] }, 'The edge of the disk moves as fast as the string and the block'),
      step(R`<b>Solve.</b> $32 = \frac{1}{2}(2.0)v^2 + \frac{1}{4}(4.0)v^2 = 2.0v^2$, so $v = 4.0$ m/s.`, 'bars', bars(['at the end', ['block', 0.45, 'qf-net'], ['disk', 0.45, 'qf-acc2']]), 'The block and the disk each have half of the energy'),
      R`<b>Check with the two-step.</b> In Unit 5 the same block had $a = 5.0$ m/s². Then $v = \sqrt{2ah} = \sqrt{2(5.0)(1.6)} = 4.0$ m/s. It matches.`,
    ] },
    CHECK['mech-l17-drop'],
    { type: 'input', similar: 'mech-l17-drop', skill: 'Speed of a block on a heavy pulley, with energy', topic: '6.1', q: R`A $3.0$ kg bag hangs from a cord that is wrapped around a solid disk of $4.0$ kg. It is let go from rest. How fast is it after it has dropped by $0.75$ m, in m/s? Use $g = 10$ m/s² and $I = \frac{1}{2}MR^2$.`, answers: ['3', '3.0'], numeric: true, tolerance: 0.03, placeholder: 'm/s',
      hint: 'mgh = ½mv² + ¼Mv² for a solid disk.',
      why: R`$(3.0)(10)(0.75) = 22.5$ J. At the end: $\frac{1}{2}(3.0)v^2 + \frac{1}{4}(4.0)v^2 = 2.5v^2$. So $v = \sqrt{9.0} = 3.0$ m/s.`,
      mistakes: [{ answer: '3.87', why: 'That is free fall. Part of the energy goes into the spin of the disk.' }, { answer: '3.9', why: 'That is free fall. Part of the energy goes into the spin of the disk.' }, { answer: '2.54', why: 'That gives the disk ½Mv². A solid disk gets only ¼Mv², because its I has a ½ in it.' }] },

    { type: 'break', title: 'A rod that swings down' },
    { type: 'reveal', prompt: 'A rod of length L turns around one end. It swings from level to straight down. How far does its center of mass drop?', label: 'Show me', html: R`<p><b>By half of its length</b>, $\frac{L}{2}$. The free end drops by $L$, and the end at the pivot does not drop at all. The weight acts at the middle, so use the middle.</p>` },
    fig('swingrod', { deg: 0, ghost: [90], w: { at: 0.5, label: 'Mg' } }, 'A level rod on a pivot at its left end, and the same rod hanging straight down', 'The weight acts at the middle of the rod. The middle drops by half of the length.'),
    { type: 'text', html: R`<p>The rod only turns. So its whole kinetic energy is $\frac{1}{2}I\omega^2$, with the $I$ about the <b>pivot</b>, which is $\frac{1}{3}ML^2$:</p>
<p class="lb-eq">$\displaystyle Mg\tfrac{L}{2} = \tfrac{1}{2}\cdot\tfrac{1}{3}ML^2\omega^2 \quad\Rightarrow\quad \omega = \sqrt{\frac{3g}{L}}$</p>
<p>Every point of the rod has this same $\omega$. But the speed is $v = r\omega$, so the free end moves twice as fast as the middle.</p>` },
    CHECK['mech-l17-swing'],
    { type: 'input', similar: 'mech-l17-swing', skill: 'Speed of the end of a swinging rod', topic: '6.1', q: R`A thin even rod of length $1.2$ m turns freely around a pivot at one end. It is let go while it is level. How fast does its free end move when the rod hangs straight down, in m/s? Use $g = 10$ m/s² and $I = \frac{1}{3}ML^2$.`, answers: ['6', '6.0'], numeric: true, tolerance: 0.05, placeholder: 'm/s',
      hint: 'Find ω first. Then use v = rω for the free end.',
      why: R`$\omega = \sqrt{\frac{3g}{L}} = \sqrt{\frac{30}{1.2}} = 5.0$ rad/s. The free end is $1.2$ m from the pivot, so $v = (1.2)(5.0) = 6.0$ m/s.`,
      mistakes: [{ answer: '5', why: 'That is ω, in rad/s. The question asks for the speed of the free end, v = rω.' }, { answer: '3', why: 'That is the speed of the middle of the rod. The free end is twice as far from the pivot.' }, { answer: '4.9', why: 'That treats the rod like a ball at its end. The mass is spread out, so use the center of mass and ⅓ML².' }, { answer: '8.49', why: 'That uses a drop of the whole length. The center of mass drops only by half of it.' }] },

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What is the kinetic energy of a spin?', back: '$K = \\frac{1}{2}I\\omega^2$' },
      { front: 'What is the work of a steady torque?', back: '$W = \\tau\\Delta\\theta$, with the angle in radians.' },
      { front: 'What is the area under a graph of $\\omega$ against $t$?', back: 'The angle. Multiply it by a steady torque to get the work.' },
      { front: 'A motor and friction fight over a wheel. When is its energy the biggest?', back: 'When the two torques are equal, right before friction starts to win.' },
      { front: 'A block falls and spins a pulley. Where does the energy go?', back: 'Into $\\frac{1}{2}mv^2$ of the block and $\\frac{1}{2}I\\omega^2$ of the pulley.' },
      { front: 'A level rod swings straight down. How far does its center of mass drop?', back: 'By half of its length.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '6.1', q: 'Check yourself: select every true statement.', hint: 'What moves? What twists, and how far does it turn?',
      choices: [
        { text: 'A wheel that spins twice as fast has four times the kinetic energy.', correct: true, why: 'The angular speed is squared in ½Iω².' },
        { text: 'The work of a torque is the torque times the time.', correct: false, why: 'Torque times time is the change in angular momentum. Work is torque times angle.' },
        { text: 'A brake does negative work on a wheel.', correct: true, why: 'It twists against the spin and takes energy away.' },
        { text: 'A block on a heavy pulley lands as fast as a block in free fall.', correct: false, why: 'Part of the energy goes into the spin of the pulley, so the block is slower.' },
        { text: 'All points of a swinging rod have the same angular speed.', correct: true, why: 'The rod is stiff, so it turns as one piece. The speeds in m/s are different.' },
      ] },
  ],
};
