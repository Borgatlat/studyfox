// AP Physics C: Mechanics lesson 15: balance (interactive blocks, js/content/blocks.js). Official topic 5.5.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 10 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const board = (more) => ({ y: 100, ...more });
const hold = (a, b) => [{ x: 0, deg: 90, len: a ? 52 : 40, label: a || 'F_L', cls: 'qf-acc' }, { x: 1, deg: 90, len: b ? 30 : 40, label: b || 'F_R', cls: 'qf-acc' }];
const pull = [{ x: 0.25, deg: -90, len: 48, label: '200 N', cls: 'qf-neg' }, { x: 0.5, deg: -90, len: 30, label: '100 N', cls: 'qf-neg' }];

export const MECH_BALANCE = {
  id: 'balance',
  title: 'Balance',
  mins: 18,
  body: R`
<ul>
  <li><b>Two rules for balance:</b> the forces add up to zero, and the torques add up to zero.</li>
  <li><b>Pick any axis you like.</b> Pick the point where an unknown force acts, and that force drops out.</li>
  <li><b>A beam has weight too.</b> It acts at its center of mass. For an even beam, that is the middle.</li>
  <li><b>Slanted cord:</b> only the part across the beam holds it up, $T\sin\theta$.</li>
  <li><b>Uneven board:</b> find its center of mass first. Then treat it like one weight at that place.</li>
  <li><b>Balanced torques</b> do not always mean "at rest." A wheel that turns steadily also has zero net torque.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Two rules for balance' },
    { type: 'reveal', prompt: 'You push one end of a book on a table to the left, and the other end to the right, equally hard. The forces cancel. Does the book stay at rest?', label: 'Show me', html: R`<p><b>No, it spins.</b> The forces add up to zero, so its center stays where it is. But both pushes twist it the same way. So for real balance, the torques have to cancel as well.</p>` },
    { type: 'text', html: R`<p>Something at rest has to follow <b>both</b> rules:</p>
<p class="lb-eq">$\displaystyle \sum F = 0 \qquad\text{and}\qquad \sum\tau = 0$</p>
<p>The first one means that it does not start to move. The second one means that it does not start to turn.</p>` },
    { type: 'callout', kind: 'rule', title: 'The trick: choose your axis', html: R`<p>If nothing turns, the torques cancel around <b>every</b> point. So you may choose. Put the axis where a force acts that you do not know. Its distance is then zero, so its torque is zero, and it drops out of the equation.</p>` },
    { type: 'steps', title: 'Worked example: two friends carry a board', steps: [
      step(R`An even board is $4.0$ m long and has a mass of $10$ kg. Two friends hold it at its ends. A $20$ kg box lies on it, $1.0$ m from the left end. How hard does each friend push up? Use $g = 10$ m/s².`, 'beam', board({ loads: [{ x: 0.25, label: '20 kg' }], dims: [{ a: 0, b: 0.25, label: '1.0 m', row: 1 }, { a: 0, b: 1, label: '4.0 m' }] }), 'A board with a box one meter from its left end'),
      step(R`<b>1. Draw every force.</b> The box pulls down with $200$ N. The board pulls down with $100$ N at its <b>middle</b>. The friends push up at the ends.`, 'beam', board({ forces: [...hold(), ...pull] }), 'Two arrows up at the ends, and two arrows down: the box and the middle of the board'),
      step(R`<b>2. Choose the axis.</b> Take the left end. The left friend's push now has no distance, so it drops out.`, 'beam', board({ cm: 0, dy: 190, tall: 212, forces: [hold()[1], ...pull], dims: [{ a: 0, b: 0.25, label: '1.0 m', row: 1 }, { a: 0, b: 0.5, label: '2.0 m', row: 0 }] }), 'The axis is at the left end. Three forces are left'),
      step(R`<b>3. Balance the torques.</b> $F_R(4.0) = (200)(1.0) + (100)(2.0) = 400$. So $F_R = 100$ N.`, 'bars', { panels: [{ title: 'up', bars: [['right friend', 0.8, 'qf-acc']] }, { title: 'down', bars: [['box', 0.4, 'qf-neg'], ['board', 0.4, 'qf-neg']] }] }, 'The torque of the right friend is as big as the torques of the box and the board together'),
      step(R`<b>4. Balance the forces.</b> $F_L + 100 = 200 + 100$, so $F_L = 200$ N. The left friend is closer to the box and has to push harder. That makes sense.`, 'beam', board({ forces: [...hold('200 N', '100 N'), ...pull] }), 'The left friend pushes with 200 N and the right friend with 100 N'),
    ] },
    { type: 'input', similar: 'mech-l15-seesaw', skill: 'Force that holds one end of a beam', topic: '5.5', q: R`An even $6.0$ kg shelf is held by a hinge at its left end and by a cord that goes straight up at its right end. A $4.0$ kg plant stands exactly at the middle. What is the tension in the cord, in newtons? Use $g = 10$ m/s².`, answers: ['50', '50.0'], numeric: true, tolerance: 0.5, placeholder: 'N',
      hint: 'Use the hinge as the axis. Where do the two weights act?',
      why: R`Both weights act at the middle: $T \cdot L = (60 + 40)\frac{L}{2}$. So $T = 50$ N. The hinge holds the other $50$ N.`,
      mistakes: [{ answer: '100', why: 'That is the whole weight. The hinge carries half of it, because both weights are at the middle.' }, { answer: '70', why: 'That puts the plant at the end of the shelf. It stands at the middle, so only half of its 40 N counts for the cord.' }, { answer: '20', why: 'That leaves out the shelf. Its own weight of 60 N also acts at the middle.' }] },
    { type: 'callout', kind: 'tip', title: 'Do not forget the beam itself', html: R`<p>If the question gives a mass for the beam, its weight makes a torque too. Draw it at the <b>center of mass</b>. Only if the beam is called "light" or if you put the axis at its middle, you can leave it out.</p>` },
    CHECK['mech-l15-seesaw'],

    { type: 'break', title: 'Cords at an angle' },
    { type: 'text', html: R`<p>Many signs and lamps hang from a beam that is held by a <b>slanted</b> cord. The cord pulls up and toward the wall at the same time.</p>
<ul>
  <li>The part <b>across</b> the beam, $T\sin\theta$, holds it up. It makes the torque.</li>
  <li>The part <b>along</b> the beam, $T\cos\theta$, presses the beam into the wall. It makes no torque about the hinge.</li>
</ul>
<p>Here $\theta$ is the angle between the cord and the beam. The smaller this angle, the harder the cord has to pull.</p>` },
    fig('beam', { y: 122, x0: 84, len: 176, sup: [{ x: 0, kind: 'hinge' }], forces: [{ x: 1, deg: 150, len: 84, label: 'T', cls: 'qf-acc', ly: -4 }, { x: 1, deg: 90, len: 42, label: 'T sin θ', cls: 'qf-net', anchor: 'start' }, { x: 1, deg: 180, len: 73, label: '', cls: 'qf-mut' }], angs: [{ x: 1, a: 150, b: 180, label: 'θ', r: 34, gap: 10 }] }, 'A slanted tension at the end of a beam, split into a part that points up and a part along the beam', 'Only the green part holds the beam up.'),
    CHECK['mech-l15-cord'],
    { type: 'callout', kind: 'rule', title: 'What does the hinge do?', html: R`<p>The hinge pushes in two directions. After you have the tension, use the forces: the hinge pushes <b>away from the wall</b> with $T\cos\theta$. And it pushes <b>up</b> with whatever part of the weight the cord does not hold.</p>` },

    { type: 'break', title: 'Boards that are not even' },
    { type: 'text', html: R`<p>If a board gets thicker toward one end, its weight does not act at the middle. Find its <b>center of mass</b> first, as in Unit 2:</p>
<p class="lb-eq">$\displaystyle x_{cm} = \frac{1}{M}\int x\,\lambda\,dx$</p>
<p>Then treat the whole board like one weight at that place. A single support holds everything level only if it is right under the center of mass of <b>everything</b> together.</p>` },
    CHECK['mech-l15-wedge'],
    { type: 'callout', kind: 'tip', title: 'Balanced does not always mean at rest', html: R`<p>$\sum\tau = 0$ means that $\omega$ does not <b>change</b>. A ceiling fan that turns steadily also has zero net torque: the motor twists it forward just as hard as the air twists it back. The exam likes to ask about this.</p>` },

    { type: 'sim', kind: 'two-step', params: { a: 3, b: 3, M: 4 }, try: 'Here both blocks are equally heavy, so the two torques on the pulley cancel. What happens when you make one block a little heavier?' },

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What are the two rules for something at rest?', back: 'The forces add up to zero, and the torques add up to zero.' },
      { front: 'Where should you put the axis?', back: 'Where a force acts that you do not know. Then it drops out.' },
      { front: 'Where does the weight of an even beam act?', back: 'At its middle.' },
      { front: 'A cord makes an angle $\\theta$ with a beam. Which part of $T$ holds the beam up?', back: '$T\\sin\\theta$, the part across the beam.' },
      { front: 'The net torque on a wheel is zero. Is it at rest?', back: 'Maybe, but it can also turn at a steady rate.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '5.5', q: 'Check yourself: select every true statement.', hint: 'Ask for the forces and for the torques separately.',
      choices: [
        { text: 'If the forces on an object add up to zero, it cannot start to turn.', correct: false, why: 'Two equal, opposite forces at different places still twist it, like two hands on a steering wheel.' },
        { text: 'For a beam at rest, the torques cancel around any point you choose.', correct: true, why: 'That is why you may pick the axis that makes the problem easiest.' },
        { text: 'A light child and a heavy adult can balance on a seesaw.', correct: true, why: 'The child has to sit farther out, so that weight times distance is the same on both sides.' },
        { text: 'A cord that is almost level has to pull less than a steep one.', correct: false, why: 'It has to pull more. Only a small part of its pull points up.' },
        { text: 'A wheel that turns at a steady rate has zero net torque.', correct: true, why: 'A net torque would change its spin. A steady spin means that all torques cancel.' },
      ] },
  ],
};
