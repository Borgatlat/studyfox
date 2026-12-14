// AP Physics C: Mechanics lesson 16: Newton's second law for rotation, the "two-step" (interactive blocks, js/content/blocks.js).
// Official topic 5.6. Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in
// tests/mech.test.js (g = 10 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const N = { m: 'm', M: 'M', R: 'R' };
const two = (show, more = {}) => ({ mode: 'two', show, names: {}, yl: 132, yr: 118, ...more });

export const MECH_TWO_STEP = {
  id: 'two-step',
  title: 'The two-step: Newton’s second law for rotation',
  mins: 30,
  body: R`
<ul>
  <li><b>Second law for rotation:</b> $\sum\tau = I\alpha$. More torque, faster spin-up. More rotational inertia, slower.</li>
  <li><b>The two-step:</b> write $\sum F = ma$ for each thing that moves in a line. Write $\sum\tau = I\alpha$ for each thing that turns.</li>
  <li><b>Connect them:</b> the string does not slip, so $a = \alpha R$. Swap $\alpha$ for $\frac{a}{R}$.</li>
  <li><b>A heavy pulley makes the tensions different.</b> The difference is what turns it: $(T_2 - T_1)R = I\alpha$.</li>
  <li><b>The tension of a falling block is not $mg$.</b> If it were, the block would not speed up.</li>
  <li><b>One positive direction for everything:</b> follow the string from one end to the other.</li>
  <li><b>Friction on a rolling wheel:</b> ask how the touching point would slide without friction. Static friction points the other way.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Why a heavy pulley slows things down' },
    { type: 'reveal', prompt: 'A bucket hangs from a rope that is wrapped around a pulley. You let go. One pulley is made of foam, and the other one is made of steel. Which bucket falls faster?', label: 'Show me', html: R`<p><b>The one on the foam pulley.</b> Gravity has two jobs here. It has to speed up the bucket, <b>and</b> it has to spin the pulley. A steel pulley is hard to spin, so less is left for the bucket.</p>` },
    { type: 'text', html: R`<p>Newton's second law has a twin for turning:</p>
<table class="data"><tr><th></th><th>Along a line</th><th>Turning</th></tr>
<tr><th>What pushes?</th><td>net force $\sum F$</td><td>net torque $\sum\tau$</td></tr>
<tr><th>What resists?</th><td>mass $m$</td><td>rotational inertia $I$</td></tr>
<tr><th>What happens?</th><td>acceleration $a$</td><td>angular acceleration $\alpha$</td></tr>
<tr><th>The law</th><td>$\sum F = ma$</td><td>$\sum\tau = I\alpha$</td></tr></table>` },
    { type: 'callout', kind: 'rule', title: 'The two-step', html: R`<ol><li><b>Step one:</b> forces. Write $\sum F = ma$ for each block.</li><li><b>Step two:</b> torques. Write $\sum\tau = I\alpha$ for the pulley.</li></ol><p>Then <b>connect</b> the two with $a = \alpha R$. The string and the edge of the pulley move together, so they speed up together.</p>` },

    { type: 'break', title: 'One block on a heavy pulley' },
    { type: 'text', html: R`<p>This is the pattern for every problem in this lesson. Go through it slowly once. Then use the same steps each time.</p>` },
    { type: 'steps', title: 'Worked example: the two-step, one small step at a time', steps: [
      step(R`A $2.0$ kg block hangs from a string that is wrapped around a solid disk. The disk has a mass of $4.0$ kg and turns freely. Find the acceleration of the block. Use $g = 10$ m/s² and $I = \frac{1}{2}MR^2$.`, 'spool', { names: { m: '2.0 kg', M: '4.0 kg' } }, 'A block hangs from a string that is wrapped around a disk'),
      step(R`<b>1. Pick one positive direction.</b> The block goes down, and the disk turns along with it. Call <b>both</b> of these plus. Then no minus signs can trip you up later.`, 'spool', { names: N, show: ['a', 'al'] }, 'The block moves down and the disk turns the matching way'),
      step(R`<b>2. Draw the block alone.</b> Its weight $mg$ pulls down, and the string pulls up with $T$.`, 'spool', { names: N, show: ['T', 'w'], fade: 'disk' }, 'The block with its weight down and the tension up'),
      step(R`<b>3. Step one: forces on the block.</b> Down is plus, so $mg - T = ma$.`, 'vectors', { arrows: [{ from: [0, 0], to: [0, 0.5], cls: 'qf-acc' }, { from: [0, 0], to: [0, -0.9], cls: 'qf-neg' }] }, 'A short arrow up and a longer arrow down'),
      step(R`<b>4. Draw the disk alone.</b> Three forces act on it: its weight, the axle, and the string. The first two go through the center, so they do not twist. Only the string does, at the distance $R$.`, 'spool', { names: N, show: ['TD', 'al'], fade: 'blocks' }, 'The disk with the tension pulling down at its edge'),
      step(R`<b>5. Step two: torque on the disk.</b> $TR = I\alpha = \frac{1}{2}MR^2\alpha$.`, 'bars', { panels: [{ title: 'twist', bars: [['TR', 0.6, 'qf-acc']] }, { title: 'result', bars: [['Iα', 0.6, 'qf-net']] }] }, 'The torque TR is equal to I times alpha'),
      step(R`<b>6. Connect them.</b> The string does not slip, so $a = \alpha R$, or $\alpha = \frac{a}{R}$. Put it in: $TR = \frac{1}{2}MR^2\cdot\frac{a}{R}$. One $R$ cancels on the right, and then the other one cancels on both sides. What is left is short: $T = \frac{1}{2}Ma$.`, 'spool', { names: N, show: ['a', 'al'] }, 'The edge of the disk and the string speed up together'),
      step(R`<b>7. Put the two together.</b> $mg - \frac{1}{2}Ma = ma$, so $mg = \left(m + \frac{1}{2}M\right)a$. Then $a = \frac{mg}{m + \frac{1}{2}M} = \frac{20}{2.0 + 2.0} = 5.0$ m/s².`, 'bars', { panels: [{ title: 'what pulls', bars: [['mg', 0.8, 'qf-neg']] }, { title: 'what it moves', bars: [['block', 0.4, 'qf-net'], ['disk', 0.4, 'qf-acc']] }] }, 'The pull of gravity is shared between the block and the disk'),
      step(R`<b>8. Check.</b> It is less than $10$ m/s², so the disk did slow it down. And if the disk had no mass, the formula would give exactly $g$. The tension is $T = \frac{1}{2}(4.0)(5.0) = 10$ N, less than the weight of $20$ N. All of this makes sense.`, 'spool', { names: N, show: ['T', 'w', 'a'], fade: 'disk' }, 'The tension arrow is shorter than the weight arrow'),
    ] },
    { type: 'callout', kind: 'tip', title: 'A quick way to remember it', html: R`<p>A solid disk acts like an extra block of <b>half its mass</b> on the string. A hoop acts like its <b>whole</b> mass. In general, the pulley adds $\frac{I}{R^2}$. Use this to check your answer. On a free-response question, still show both steps.</p>` },
    CHECK['mech-l16-one'],
    { type: 'input', similar: 'mech-l16-one', skill: 'Acceleration of a block on a heavy pulley', topic: '5.6', q: R`A $3.0$ kg bag hangs from a cord that is wrapped around a solid disk with a mass of $4.0$ kg. The disk turns freely. How big is the acceleration of the bag, in m/s²? Use $g = 10$ m/s² and $I = \frac{1}{2}MR^2$.`, answers: ['6', '6.0'], numeric: true, tolerance: 0.05, placeholder: 'm/s²',
      hint: 'Write one equation for the bag and one for the disk. Then use a = αR.',
      why: R`$mg - T = ma$ and $T = \frac{1}{2}Ma$. So $a = \frac{(3.0)(10)}{3.0 + 2.0} = 6.0$ m/s².`,
      mistakes: [{ answer: '10', why: 'That is free fall. The bag also has to spin the disk, so it speeds up more slowly.' }, { answer: '4.29', why: 'That uses the whole mass of the disk. A solid disk counts only with half of it, because I = ½MR².' }, { answer: '4.3', why: 'That uses the whole mass of the disk. A solid disk counts only with half of it, because I = ½MR².' }] },

    { type: 'break', title: 'Two blocks and a heavy pulley' },
    { type: 'reveal', prompt: 'In Unit 2, the tension was the same on both sides of a pulley. What was special about that pulley?', label: 'Show me', html: R`<p>It was <b>light</b>: it had no mass. Nothing was needed to spin it. A heavy pulley needs a net torque to spin up. So one side of the string has to pull harder than the other one.</p>` },
    { type: 'sim', kind: 'two-step', params: { a: 2, b: 4, M: 4 }, try: 'Make the pulley heavier. What happens to the acceleration and to the two tensions? Then set its mass to zero.' },
    { type: 'steps', title: 'Worked example: two blocks, three equations', steps: [
      step(R`A $2.0$ kg block and a $4.0$ kg block hang from a string over a solid disk of $4.0$ kg. Find the acceleration and both tensions. Use $g = 10$ m/s².`, 'spool', two([], { names: { m1: '2.0 kg', m2: '4.0 kg' } }), 'Two blocks over a pulley. The right one is heavier'),
      step(R`<b>1. One positive direction.</b> The heavy block goes down. Follow the string: the light block goes up, and the pulley turns clockwise. All three are plus.`, 'spool', two(['a', 'al']), 'The right block goes down, the left one goes up, and the pulley turns clockwise'),
      step(R`<b>2. Step one, twice.</b> Left block: $T_1 - m_1g = m_1a$. Right block: $m_2g - T_2 = m_2a$. In each one, the force along the motion comes first.`, 'spool', two(['T', 'w'], { fade: 'disk' }), 'Each block with its own tension and its own weight'),
      step(R`<b>3. Step two.</b> $T_2$ twists the pulley forward and $T_1$ twists it back: $T_2R - T_1R = I\alpha$.`, 'spool', two(['TD', 'al'], { fade: 'blocks' }), 'The pulley with a tension at each side'),
      R`<b>4. Connect.</b> $\alpha = \frac{a}{R}$ and $I = \frac{1}{2}MR^2$ give $T_2 - T_1 = \frac{1}{2}Ma$.`,
      step(R`<b>5. Add all three equations.</b> Both tensions cancel: $m_2g - m_1g = \left(m_1 + m_2 + \frac{1}{2}M\right)a$. So $a = \frac{40 - 20}{2.0 + 4.0 + 2.0} = 2.5$ m/s².`, 'bars', { panels: [{ title: 'what pulls', bars: [['20 N', 0.8, 'qf-neg']] }, { title: 'what it moves', bars: [['left', 0.2, 'qf-net'], ['right', 0.4, 'qf-net'], ['pulley', 0.2, 'qf-acc']] }] }, 'The difference of the weights speeds up both blocks and the pulley'),
      R`<b>6. Go back for the tensions.</b> $T_1 = m_1(g + a) = (2.0)(12.5) = 25$ N. $T_2 = m_2(g - a) = (4.0)(7.5) = 30$ N.`,
      step(R`<b>7. Check.</b> The difference is $5$ N, and $\frac{1}{2}Ma = \frac{1}{2}(4.0)(2.5) = 5$ N. It matches. The bigger tension is on the side that goes <b>down</b>.`, 'bars', { panels: [{ title: 'left', bars: [['T₁', 0.65, 'qf-acc']] }, { title: 'right', bars: [['T₂', 0.78, 'qf-acc']] }] }, 'The tension on the right is bigger'),
    ] },
    CHECK['mech-l16-tensions'],
    CHECK['mech-l16-table'],

    { type: 'break', title: 'Strings that unwind, boards that swing' },
    { type: 'text', html: R`<p>The same two steps work in stranger problems. Ask two questions about each object:</p>
<ul>
  <li><b>Does its center speed up?</b> If yes, $\sum F = ma$. If its center stays in place, the forces on it cancel: $\sum F = 0$.</li>
  <li><b>Does it spin up?</b> Then $\sum\tau = I\alpha$.</li>
</ul>` },
    CHECK['mech-l16-pull'],
    { type: 'text', html: R`<p><b>A rod or a board that swings around one end</b> needs only step two, because nothing else is tied to it. Its weight acts at its center of mass. For an even rod that is let go while it is level:</p>
<p class="lb-eq">$\displaystyle \alpha = \frac{\tau}{I} = \frac{Mg\frac{L}{2}}{\frac{1}{3}ML^2} = \frac{3g}{2L}$</p>` },
    fig('swingrod', { shape: 'bar', deg: 35, ghost: [0, 90], w: { at: 0.5, label: 'Mg' }, lever: 'lever arm' }, 'A rod that swings down around its left end. The level distance from the pivot to the weight gets shorter', 'On the way down, the lever arm gets shorter. So the torque and α get smaller, down to zero at the bottom.'),
    { type: 'callout', kind: 'rule', title: 'α gets smaller, ω still grows', html: R`<p>While the rod falls, the torque shrinks, and so does $\alpha$. But $\alpha$ still points the same way as the motion. So the rod gets <b>faster</b> all the way to the bottom, just by less and less. You <b>cannot</b> use the rules for steady $\alpha$ here.</p>` },
    CHECK['mech-l16-cut'],

    { type: 'break', title: 'Which way does friction point?' },
    { type: 'reveal', prompt: 'You pedal a bike, and it speeds up. Which way does the road push on the back wheel: forward or backward?', label: 'Show me', html: R`<p><b>Forward.</b> Something has to push the bike forward, and the road is the only thing that can. Try it on ice: the wheel spins, and its lowest point slides <b>backward</b>. Friction works against that slide, so it points forward.</p>` },
    { type: 'callout', kind: 'rule', title: 'The friction rule', html: R`<ol><li>Take the friction away in your mind.</li><li>Ask: which way would the touching point <b>slide</b>?</li><li>Static friction points the <b>other</b> way.</li></ol><p>Do not just say "friction is always against the motion." For a driven wheel, it points <b>with</b> the motion.</p>` },
    { type: 'steps', title: 'Two wheels, two directions', steps: [
      step(R`<b>A driven wheel</b> is turned by a motor or a chain. Without friction it would spin in place, and its lowest point would slide backward.`, 'roll', { turn: true, slip: { dir: -1, label: 'would slide' } }, 'A wheel that turns clockwise. Its lowest point would slide to the left'),
      step(R`So the road pushes it <b>forward</b>. This is the force that speeds up a car.`, 'roll', { turn: true, slip: { dir: -1, label: 'would slide' }, f: { dir: 1, label: 'f' } }, 'Friction on the driven wheel points forward'),
      step(R`<b>A pulled wheel</b> turns freely, like on a suitcase. Pull it on ice, and it slides forward without turning. Its lowest point would slide forward.`, 'roll', { push: { dir: 1, label: 'pull' }, slip: { dir: 1, label: 'would slide' } }, 'A wheel that is pulled to the right. Its lowest point would slide to the right'),
      step(R`So the floor pushes it <b>backward</b>. This is the force that makes the wheel turn.`, 'roll', { push: { dir: 1, label: 'pull' }, slip: { dir: 1, label: 'would slide' }, f: { dir: -1, label: 'f' } }, 'Friction on the pulled wheel points backward'),
    ] },
    { type: 'callout', kind: 'tip', title: 'Static, not kinetic', html: R`<p>The touching point of a rolling wheel stands still for a moment. So the friction is <b>static</b>, even though the wheel moves. It can be anything up to $\mu_sN$. And if a wheel rolls at a steady speed on a level road with nothing pulling or driving it, the friction is zero.</p>` },
    CHECK['mech-l16-friction'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What are the two steps of the two-step?', back: '$\\sum F = ma$ for what moves in a line, and $\\sum\\tau = I\\alpha$ for what turns.' },
      { front: 'How do you connect the two?', back: '$a = \\alpha R$, because the string does not slip.' },
      { front: 'A block falls while it spins a pulley. Is the tension equal to $mg$?', back: 'No, it is less. Otherwise the block would not speed up.' },
      { front: 'When are the tensions on both sides of a pulley equal?', back: 'When the pulley has no mass, or when nothing speeds up.' },
      { front: 'Which side of a heavy pulley has the greater tension?', back: 'The side that pulls it the way it speeds up.' },
      { front: 'A rod swings down around its end. What happens to $\\alpha$?', back: 'It gets smaller, because the lever arm of the weight gets shorter.' },
      { front: 'How do you find the direction of friction on a wheel?', back: 'Ask how the touching point would slide without friction. It points the other way.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '5.6', q: 'Check yourself: select every true statement.', hint: 'Draw each object alone. What acts on it, and where?',
      choices: [
        { text: 'A heavier pulley makes the hanging block fall more slowly.', correct: true, why: 'More of the pull of gravity is needed to spin the pulley.' },
        { text: 'The radius of a solid disk changes the acceleration of the block on its string.', correct: false, why: 'The radius cancels. A bigger disk is harder to spin, but the string also pulls on a longer arm.' },
        { text: 'If the string does not slip on the pulley, the tensions have to be equal.', correct: false, why: 'It is the other way around. The string grips the pulley and turns it, and that takes different tensions.' },
        { text: 'Friction can point the same way as a car moves.', correct: true, why: 'On the driven wheels of a car that speeds up, the road pushes forward.' },
        { text: 'You may use θ = ½αt² for a rod that swings down.', correct: false, why: 'That rule needs a steady α. The α of a swinging rod gets smaller on the way down.' },
      ] },
  ],
};
