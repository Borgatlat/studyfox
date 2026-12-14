// AP Physics C: Mechanics lesson 20: orbits (interactive blocks, js/content/blocks.js). Official topic 6.6.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 10 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const keu = (k) => [['K', k, 'qf-net'], ['U', -2 * k, 'qf-neg'], ['E', -k, 'qf-acc']];
const orbit = (more = {}) => ({ R: 66, at: 35, item: 'sat', center: 'planet', cord: false, arrows: [], ...more });

export const MECH_ORBITS = {
  id: 'orbits',
  title: 'Orbits',
  mins: 20,
  body: R`
<ul>
  <li><b>Round orbit:</b> gravity is the pull toward the center, so $\frac{GMm}{r^2} = \frac{mv^2}{r}$ and $v = \sqrt{\frac{GM}{r}}$. Higher means <b>slower</b>.</li>
  <li><b>Its energies:</b> $K = \frac{GMm}{2r}$, $U = -\frac{GMm}{r}$, and the total is $E = -\frac{GMm}{2r}$.</li>
  <li><b>Measure $r$ from the center of the planet</b>, not from the ground.</li>
  <li><b>A negative total means it is trapped.</b> Closer to zero means more energy.</li>
  <li><b>Oval orbit:</b> the total energy and the angular momentum both stay the same. At the nearest and the farthest point, $v_1r_1 = v_2r_2$.</li>
  <li><b>Escape speed:</b> set the total energy to zero. $v = \sqrt{\frac{2GM}{R}}$.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Round orbits' },
    { type: 'reveal', prompt: 'A satellite in a round orbit has no engine running. Why does it keep going at the same speed?', label: 'Show me', html: R`<p>Only gravity pulls on it, and gravity pulls toward the center. That is always at a right angle to the motion. So it bends the path, but it does <b>no work</b>. The speed stays the same.</p>` },
    { type: 'text', html: R`<p>In Unit 2 you set gravity equal to the pull that a circle needs:</p>
<p class="lb-eq">$\displaystyle \frac{GMm}{r^2} = \frac{mv^2}{r} \quad\Rightarrow\quad v = \sqrt{\frac{GM}{r}}$</p>
<p>The mass of the satellite cancels. And a bigger orbit has a <b>slower</b> satellite, because gravity is weaker out there.</p>` },
    { type: 'steps', title: 'The energy of a round orbit', steps: [
      step(R`<b>The kinetic energy.</b> Put $v^2 = \frac{GM}{r}$ into $\frac{1}{2}mv^2$: $K = \frac{GMm}{2r}$.`, 'circle', orbit({ arrows: [{ dir: 'tan', len: 44, label: 'v', cls: 'qf-net' }, { dir: 'in', len: 34, cls: 'qf-pos' }], rl: '' }), 'A satellite on a round orbit with its velocity along the orbit and the pull of gravity toward the planet'),
      step(R`<b>The potential energy.</b> From Unit 3: $U = -\frac{GMm}{r}$. It is zero very far away, and negative everywhere else.`, 'ebars', { panels: [{ title: 'round orbit', bars: [['K', 0.45, 'qf-net'], ['U', -0.9, 'qf-neg']] }] }, 'The kinetic energy above zero, and the potential energy twice as long below zero'),
      step(R`<b>Add them.</b> $E = \frac{GMm}{2r} - \frac{GMm}{r} = -\frac{GMm}{2r}$. The total is negative, and it is just as big as $K$.`, 'ebars', { panels: [{ title: 'round orbit', bars: keu(0.45) }] }, 'The total energy is below zero and as long as the kinetic energy'),
    ] },
    { type: 'callout', kind: 'rule', title: 'One, minus two, minus one', html: R`<p>For every round orbit: $K : U : E = 1 : -2 : -1$. If you know one of them, you know all three.</p>` },
    { type: 'input', skill: 'The three energies of a round orbit', topic: '6.6', q: R`A satellite moves on a round orbit. The total energy of the satellite and the planet is $-6.0$ GJ, with zero very far away. What is the potential energy, in GJ?`, answers: ['-12', '−12', '-12.0'], numeric: true, tolerance: 0.05, placeholder: 'GJ',
      hint: 'K : U : E = 1 : −2 : −1.',
      why: R`$U = 2E = -12$ GJ. The kinetic energy is $+6.0$ GJ, and together they give $-6.0$ GJ.`,
      mistakes: [{ answer: '6', why: 'That is the kinetic energy. The potential energy is negative, and twice as big.' }, { answer: '-6', why: 'That is the total. The potential energy is even lower, because the kinetic energy is added to it.' }, { answer: '12', why: 'The size is right, but the sign is not. With zero very far away, the potential energy is negative.' }] },

    { type: 'break', title: 'Moving to another orbit' },
    { type: 'reveal', prompt: 'You owe someone 12 dollars, and your friend owes someone 4 dollars. Who has more money?', label: 'Show me', html: R`<p><b>Your friend.</b> $-4$ is more than $-12$. The energies of orbits work the same way. A total of $-4$ GJ is <b>more</b> than a total of $-12$ GJ. Closer to zero means higher.</p>` },
    { type: 'sim', kind: 'orbit-energy', params: { r: 2 }, try: 'Go from r = 2 to r = 4. Which of the three energies go up, and which one goes down?' },
    { type: 'text', html: R`<p>A bigger orbit has a smaller speed, but more total energy. The engines have to add energy to climb. At the top, the satellite is slower than before. That sounds strange, but it is the same as throwing a ball up: it gets slower while it climbs.</p>` },
    CHECK['mech-l20-energy'],
    CHECK['mech-l20-table'],
    { type: 'input', similar: 'mech-l20-energy', skill: 'Energy needed to change the orbit', topic: '6.6', q: R`A satellite moves on a round orbit of radius $r$ with a total energy of $-4.0$ GJ. How much energy do the engines have to add to bring it into a round orbit of radius $2r$, in GJ?`, answers: ['2', '2.0'], numeric: true, tolerance: 0.02, placeholder: 'GJ',
      hint: 'First find the new total. Then take the old one away.',
      why: R`The total goes with $\frac{1}{r}$. So it becomes $-2.0$ GJ. The change is $-2.0 - (-4.0) = +2.0$ GJ.`,
      mistakes: [{ answer: '-2', why: 'That is the new total energy. The engines add the difference, and the energy goes up, so the answer is positive.' }, { answer: '4', why: 'That would bring the total to zero. Then the satellite would escape.' }, { answer: '3', why: 'That divides by r². The energy goes with 1/r, not with 1/r².' }] },

    { type: 'break', title: 'Oval orbits' },
    { type: 'text', html: R`<p>Most orbits are not round but <b>oval</b>. The exact name is ellipse. The planet or the Sun is <b>not</b> in the middle. It sits closer to one end, at a place called the focus.</p>` },
    fig('oval', { show: ['v', 'r'], names: { near: 'P', far: 'Q', rn: 'r₁', rf: 'r₂', vn: 'v₁', vf: 'v₂' } }, 'An oval orbit. At the near point P the speed arrow is long. At the far point Q it is short', 'Near the Sun it is fast. Far away it is slow.'),
    { type: 'callout', kind: 'rule', title: 'Two things stay the same', html: R`<ul><li><b>Angular momentum</b>, because gravity points straight at the center. So it has no lever arm and makes no torque.</li><li><b>Total energy</b>, because only gravity does work.</li></ul><p>The speed, $K$ and $U$ all change along the way.</p>` },
    { type: 'text', html: R`<p>At the nearest and the farthest point, the velocity makes a right angle with the line to the center. There $L = mvr$ works without any sine:</p>
<p class="lb-eq">$\displaystyle v_1r_1 = v_2r_2$</p>
<p>At other points you would need $L = mvr\sin\theta$. And do not use $v = \sqrt{\frac{GM}{r}}$ here. It is only for round orbits.</p>` },
    CHECK['mech-l20-ellipse'],
    fig('oval', { show: ['sweep'], ends: false }, 'An oval orbit with two shaded slices from the planet. A short wide slice near the planet and a long thin one far away have the same area', 'In equal times, the line to the planet sweeps over equal areas. This is angular momentum again, as a picture.'),

    { type: 'break', title: 'Never coming back' },
    { type: 'reveal', prompt: 'You throw a ball straight up, and it comes back. What would have to be true for it to never come back?', label: 'Show me', html: R`<p>It has to get all the way out, where gravity is as good as gone. There its potential energy is zero. If it just barely makes it, its speed is zero there too. So its <b>total energy is zero</b>. Nothing is lost on the way, so the total has to be zero at the start as well.</p>` },
    { type: 'steps', title: 'Finding the escape speed', steps: [
      step(R`<b>Set the total to zero.</b> $\frac{1}{2}mv^2 - \frac{GMm}{R} = 0$.`, 'ebars', { panels: [{ title: 'at the surface', bars: [['K', 0.75, 'qf-net'], ['U', -0.75, 'qf-neg'], ['E', 0, 'qf-acc']] }] }, 'The kinetic energy is just as long as the potential energy below zero, so the total is zero'),
      R`<b>Cancel the mass.</b> The $m$ of the ball is in both parts. So a rocket and a pebble need the same speed.`,
      R`<b>Solve.</b> $v = \sqrt{\frac{2GM}{R}}$, with the mass and the radius of the <b>planet</b>.`,
      R`<b>Compare.</b> A round orbit right above the ground needs $\sqrt{\frac{GM}{R}}$. So the escape speed is $\sqrt{2} \approx 1.41$ times as big.`,
    ] },
    CHECK['mech-l20-escape'],
    { type: 'input', similar: 'mech-l20-escape', skill: 'Escape speed and orbit speed', topic: '6.6', q: R`The escape speed from the surface of a moon is $2.40$ km/s. How fast does a satellite move on a round orbit right above its surface, in km/s? The moon has no air.`, answers: ['1.70', '1.7'], numeric: true, tolerance: 0.01, placeholder: 'km/s',
      hint: 'Write both formulas next to each other. What is different?',
      why: R`$\sqrt{\frac{2GM}{R}}$ is $\sqrt{2}$ times as big as $\sqrt{\frac{GM}{R}}$. So the orbit speed is $\frac{2.40}{\sqrt{2}} = 1.70$ km/s.`,
      mistakes: [{ answer: '1.2', why: 'The 2 is under the root. Divide by √2, not by 2.' }, { answer: '3.39', why: 'It is the other way around. Escaping takes more speed than orbiting.' }, { answer: '2.4', why: 'At that speed it would never come back. A round orbit needs less.' }] },

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What is the total energy of a round orbit?', back: '$E = -\\frac{GMm}{2r}$, with $r$ from the center of the planet.' },
      { front: 'What does a negative total energy mean?', back: 'The satellite is trapped. It cannot get away by itself.' },
      { front: 'A satellite moves to a bigger round orbit. What happens to $K$, $U$ and $E$?', back: '$K$ goes down. $U$ and $E$ go up, closer to zero.' },
      { front: 'What stays the same all along an oval orbit?', back: 'The angular momentum and the total energy.' },
      { front: 'Where on an oval orbit is it fastest?', back: 'At the point closest to the planet or the Sun.' },
      { front: 'How do you find the escape speed?', back: 'Set the total energy to zero: $v = \\sqrt{\\frac{2GM}{R}}$.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '6.6', q: 'Check yourself: select every true statement.', hint: 'What stays the same on an orbit, and what does not?',
      choices: [
        { text: 'A satellite on a higher round orbit moves more slowly.', correct: true, why: 'Gravity is weaker there, so less speed is needed.' },
        { text: 'A satellite on a higher round orbit has less total energy.', correct: false, why: 'Its total is closer to zero, and that is more.' },
        { text: 'A heavy rocket needs a higher escape speed than a light one.', correct: false, why: 'The mass of the rocket cancels. It needs more energy, but the same speed.' },
        { text: 'Gravity makes no torque about the center of the planet.', correct: true, why: 'It points straight at the center, so its lever arm is zero.' },
        { text: 'On an oval orbit, the kinetic energy stays the same.', correct: false, why: 'The satellite speeds up when it gets closer. Only the total energy stays the same.' },
      ] },
  ],
};
