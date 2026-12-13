// AP Physics C: Mechanics lesson 7: circular motion and gravity (interactive blocks, js/content/blocks.js). Official topics 2.6 and 2.10.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const side = { lx: 12, anchor: 'start' };

export const MECH_CIRCULAR = {
  id: 'circular-gravity',
  title: 'Circular motion and gravity',
  mins: 20,
  body: R`
<ul>
  <li>Moving in a circle means accelerating toward the center: $a_c = \frac{v^2}{r}$, with $v = \frac{2\pi r}{T}$.</li>
  <li>The real forces toward the center add up to $\frac{mv^2}{r}$. "Centripetal" is a direction, not a new force.</li>
  <li><b>Flat curve:</b> friction turns the car, so $v_{max} = \sqrt{\mu_sgr}$. <b>Top of a loop:</b> the slowest speed is $v = \sqrt{gr}$.</li>
  <li><b>Gravity:</b> $F = \frac{Gm_1m_2}{r^2}$, with $r$ measured between the centers. $g = \frac{GM}{r^2}$.</li>
  <li><b>Orbits:</b> $v = \sqrt{\frac{GM}{r}}$ and $T^2 = \frac{4\pi^2}{GM}r^3$.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Turning needs a force' },
    { type: 'reveal', prompt: 'You swing a ball in a circle on a string, and the string breaks. Which way does the ball go?', label: 'Show me', html: R`<p><b>Straight ahead</b>, the way it was moving at that moment. It does not fly outward from the center. Without the string, nothing bends its path anymore.</p>` },
    { type: 'text', html: R`<p>On a circle, the <b>direction</b> of the velocity keeps changing, even at a steady speed. So there is an acceleration. It points to the <b>center</b>, and its size is:</p>
<p class="lb-eq">$\displaystyle a_c = \frac{v^2}{r} \qquad\qquad v = \frac{2\pi r}{T}$</p>
<p>$T$ is the <b>period</b>, the time for one trip around. Newton's second law then says how much force is needed toward the center:</p>
<p class="lb-eq">$\displaystyle \sum F_{\text{toward center}} = \frac{mv^2}{r}$</p>` },
    fig('circle', { cord: true, at: 35, R: 70, arrows: [{ dir: 'tan', len: 52, label: 'v', cls: 'qf-net' }, { dir: 'in', len: 42, label: 'a', cls: 'qf-pos' }] }, 'A ball on a circle. Its velocity points along the circle and its acceleration points to the center', 'The velocity points along the circle. The acceleration points to the center.'),
    { type: 'callout', kind: 'warning', title: '"Centripetal force" is not a new force', html: R`<p>Never draw it in a force diagram. It is the <b>total</b> of the real forces toward the center: tension, friction, gravity or a normal force. Start every problem by asking: <b>which real force points to the center here?</b></p>` },
    { type: 'sim', kind: 'circular', params: { r: 3, v: 4, m: 1 }, try: 'Double the speed. How many times bigger is the force? Then double the radius instead. What happens now?' },
    { type: 'input', similar: 'mech-l7-swing', skill: 'Acceleration on a circle', topic: '2.10', q: R`A child sits $2.0$ m from the center of a merry-go-round that turns once every $4.0$ s. What is the size of the child's acceleration, in m/s²?`, answers: ['4.93'], numeric: true, tolerance: 0.06, placeholder: 'm/s²',
      hint: 'Find the speed first: one full circle in 4.0 s.',
      why: R`$v = \frac{2\pi(2.0)}{4.0} = 3.14$ m/s. Then $a = \frac{v^2}{r} = \frac{3.14^2}{2.0} = 4.9\ \text{m/s}^2$, toward the center.`,
      mistakes: [{ answer: '3.14', why: 'That is the speed, in m/s. Square it and divide by the radius to get the acceleration.' }, { answer: '1.57', why: 'That is v divided by r. The speed has to be squared: v²/r.' }, { answer: '0', why: 'The speed is steady, but the direction keeps changing. A change in direction is an acceleration too.' }, { answer: '0.785', why: 'That divides the speed by the time for a full turn. That formula is for changing speed, not for turning.' }] },

    { type: 'text', html: R`<p><b>A spot on a rolling wheel.</b> From the side of the road, a spot on a tire seems to make a strange, hopping path. But sit on the moving axle and look down: the spot just goes <b>around in a circle</b>. The axle moves at a steady velocity, so both views give the same acceleration. It points from the spot <b>to the axle</b>, wherever the spot is.</p>` },
    fig('circle', { wheel: true, roll: 'forward', at: 60, R: 66, arrows: [{ dir: 'in', len: 40, label: 'a', cls: 'qf-pos', lx: -8, ly: -14, anchor: 'end' }] }, 'A wheel rolling forward on a road. The acceleration of a spot on the rim points to the axle', 'It is the same for every spot on the rim: the acceleration points to the axle.'),
    CHECK['mech-l7-wheel'],

    { type: 'break', title: 'Circles that go up and down' },
    { type: 'text', html: R`<p>On an upright circle, gravity helps at the top and gets in the way at the bottom. Draw the forces at that spot, and add up the ones toward the center:</p>
<ul>
  <li><b>At the bottom,</b> the center is above. The cord pulls toward it, and gravity pulls away: $T - mg = \frac{mv^2}{r}$. The cord has to pull <b>harder</b> than the weight.</li>
  <li><b>At the top,</b> the center is below. Both pull toward it: $T + mg = \frac{mv^2}{r}$.</li>
</ul>
<p>For a roller coaster it is the same, with the normal force $N$ of the track in place of $T$.</p>` },
    fig('circle', { cord: true, at: 270, R: 70, arrows: [{ dir: 'in', len: 52, label: 'T', cls: 'qf-acc', ...side }, { dir: -90, len: 22, label: 'mg', cls: 'qf-neg', ...side }] }, 'A ball at the bottom of an upright circle, with a long tension arrow up and a shorter weight arrow down', 'At the bottom the tension has to beat the weight and bend the path too.'),
    { type: 'steps', title: 'Worked example: the slowest loop', steps: [
      step(R`A roller coaster goes through a loop with a radius of $10$ m. How slowly can it go at the top and still stay on the track?`, 'circle', { item: 'car', track: true, at: 90, R: 64, cy: 104, arrows: [{ dir: 'in', len: 40, label: 'N + mg', cls: 'qf-net', ...side }] }, 'A car at the top of a loop, with the normal force and the weight both pointing down to the center'),
      R`<b>Forces toward the center at the top.</b> $N + mg = \frac{mv^2}{r}$.`,
      R`<b>Say what "slowest" means.</b> The track barely touches the car, so $N = 0$. Gravity alone bends the path.`,
      R`<b>Solve.</b> $mg = \frac{mv^2}{r}$, so $v = \sqrt{gr} = \sqrt{(9.8)(10)} = 9.9$ m/s. The mass cancels.`,
    ] },
    CHECK['mech-l7-swing'],

    { type: 'break', title: 'Cars on curves' },
    { type: 'text', html: R`<p>On a <b>flat</b> road, only friction can point to the center. The tires roll without sliding, so it is <b>static</b> friction, and its limit is $\mu_smg$. That sets the fastest speed:</p>
<p class="lb-eq">$\displaystyle \mu_smg = \frac{mv^2}{r} \qquad\Rightarrow\qquad v_{max} = \sqrt{\mu_sgr}$</p>
<p>The mass cancels. One speed limit works for cars and trucks.</p>` },
    CHECK['mech-l7-bend'],
    { type: 'text', html: R`<p><b>Tilted roads and swinging cords.</b> Tilt the road, and the normal force leans toward the center. Its sideways part can turn the car with no friction at all. A ball that swings around on a slanted cord works the same way, with the tension in place of the normal force. In both cases:</p>
<ul>
  <li>the <b>vertical</b> part holds the weight up;</li>
  <li>the <b>sideways</b> part points to the center and gives $\frac{mv^2}{r}$.</li>
</ul>` },
    { type: 'steps', title: 'Worked example: a ball on a slanted cord', steps: [
      step(R`A ball on a $1.0$ m cord moves in a level circle. The cord makes an angle of $30°$ with the vertical. How fast does the ball move?`, 'cone', { theta: '30°', L: '1.0 m', r: 'r' }, 'A ball on a slanted cord moving in a level circle of radius r'),
      R`<b>Find the radius.</b> $r = (1.0)\sin 30° = 0.50$ m. It is not the length of the cord.`,
      step(R`<b>Write both directions.</b> Up and down: $T\cos 30° = mg$. Toward the center: $T\sin 30° = \frac{mv^2}{r}$.`, 'cone', { theta: '30°', forces: true, net: 'net' }, 'The ball with the tension along the cord, the weight down, and the net force toward the center'),
      R`<b>Divide the second by the first.</b> $T$ and $m$ cancel: $\tan 30° = \frac{v^2}{rg}$.`,
      R`<b>Solve.</b> $v = \sqrt{rg\tan 30°} = \sqrt{(0.50)(9.8)(0.577)} = 1.7$ m/s. A tilted road without friction has the same rule: $\tan\theta = \frac{v^2}{rg}$.`,
    ] },

    { type: 'break', title: 'Gravity between everything' },
    { type: 'text', html: R`<p>Any two masses pull on each other:</p>
<p class="lb-eq">$\displaystyle F = \frac{Gm_1m_2}{r^2} \qquad\qquad G = 6.67\times10^{-11}\ \text{N·m}^2/\text{kg}^2$</p>
<p>$r$ is the distance between their <b>centers</b>. Close to the ground this is just the weight. Set $\frac{GMm}{r^2} = mg$ and the mass of the object cancels:</p>
<p class="lb-eq">$\displaystyle g = \frac{GM}{r^2}$</p>
<p>That is why everything falls with the same acceleration. It is also why $g$ gets smaller as you go up.</p>` },
    fig('planet', { R: 'R', h: 'h', sum: 'r = R + h' }, 'A planet of radius R with an object at height h above the surface. The distance r goes from the center to the object', 'Always measure from the center: r = R + h.'),
    { type: 'callout', kind: 'tip', title: 'Compare, don\'t calculate', html: R`<p>You rarely need $G$ or the mass of the planet. Ask: <b>how many times farther from the center?</b> Twice as far means $\frac{1}{2^2} = \frac{1}{4}$ of the force. At a height of one radius you are $2R$ from the center, so you weigh $\frac{1}{4}$ as much.</p>` },
    CHECK['mech-l7-high'],
    { type: 'text', html: R`<p><b>Inside a planet.</b> Imagine a tunnel through a planet that has the same density everywhere. At a distance $r$ from the center, only the mass <b>closer to the center than you</b> pulls on you. The outer shell pulls equally in all directions and cancels.</p>
<p>The inner mass goes as $r^3$, and the force goes as $\frac{1}{r^2}$. Together, the pull goes as $r$. It drops in a straight line, from $g$ at the surface to zero at the center.</p>` },
    fig('planet', { R: 'R', inside: 0.55, r: 'r' }, 'A planet cut open, with an object inside at distance r from the center and a dashed inner sphere', 'Only the mass inside the dashed sphere pulls on the object.'),
    { type: 'input', similar: 'mech-l7-high', skill: 'Gravity inside a planet', topic: '2.6', q: R`A planet has the same density everywhere, and $g = 12\ \text{m/s}^2$ at its surface. What is $g$ at a point halfway from the center to the surface, in m/s²?`, answers: ['6'], numeric: true, tolerance: 0.05, placeholder: 'm/s²',
      hint: 'Only the mass closer to the center counts. How does the pull change with r inside?',
      why: R`Inside, $g$ goes as $r$. At half the radius it is half as big: $6\ \text{m/s}^2$. The inner sphere has $\frac{1}{8}$ of the mass, and you are $2$ times closer: $\frac{1}{8}\times 4 = \frac{1}{2}$.`,
      mistakes: [{ answer: '48', why: 'That uses the full mass of the planet at half the distance. But most of the mass is now outside of you, and it cancels.' }, { answer: '3', why: 'That divides by 2². Inside a planet the pull goes as r, not as one over r squared.' }, { answer: '1.5', why: 'That counts the smaller mass, one eighth, but you are also closer to the center, which makes the pull 4 times bigger.' }, { answer: '12', why: 'The pull does change as you go down. It is zero at the center.' }] },

    { type: 'break', title: 'Orbits' },
    { type: 'text', html: R`<p>A satellite in a round orbit has only one force on it: gravity, pointing to the center. So gravity <b>is</b> the force that bends its path:</p>
<p class="lb-eq">$\displaystyle \frac{GMm}{r^2} = \frac{mv^2}{r} \qquad\Rightarrow\qquad v = \sqrt{\frac{GM}{r}}$</p>
<p>Now use $v = \frac{2\pi r}{T}$ to get the time for one trip. This is <b>Kepler's third law</b>:</p>
<p class="lb-eq">$\displaystyle T^2 = \frac{4\pi^2}{GM}\,r^3$</p>
<p>The mass of the satellite cancels in both. <b>Farther out means slower, and a longer trip.</b></p>` },
    { type: 'steps', title: 'Worked example: a space station', steps: [
      step(R`A space station orbits Earth at $r = 6.8\times10^6$ m from its center. Earth's mass is $5.97\times10^{24}$ kg. How fast does it move, and how long is one trip?`, 'circle', { center: 'planet', item: 'sat', R: 62, at: 40, rl: 'r', arrows: [{ dir: 'tan', len: 42, label: 'v', cls: 'qf-net' }, { dir: 'in', len: 26, label: '', cls: 'qf-pos' }] }, 'A station on a round orbit about Earth, with gravity to the center and its velocity along the orbit'),
      R`<b>Speed.</b> $v = \sqrt{\frac{(6.67\times10^{-11})(5.97\times10^{24})}{6.8\times10^6}} = 7.7\times10^3$ m/s, or $7.7$ km each second.`,
      R`<b>Time.</b> $T = \frac{2\pi r}{v} = \frac{2\pi(6.8\times10^6)}{7.7\times10^3} = 5.6\times10^3$ s. That is about $93$ minutes.`,
    ] },
    { type: 'callout', kind: 'warning', title: 'Right vs. wrong', html: R`<p><b>Wrong:</b> "Astronauts float because there is no gravity up there."</p><p><b>Right:</b> gravity on the station is still about $90\%$ as strong as on the ground. They float because they and the station <b>fall together</b> around Earth.</p>` },
    CHECK['mech-l7-orbit'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'Which way does the acceleration point on a circle at steady speed?', back: 'To the center. Its size is $\\frac{v^2}{r}$.' },
      { front: 'What is the first question in every circle problem?', back: 'Which real force points to the center?' },
      { front: 'Ball on a cord, at the bottom of the circle?', back: '$T - mg = \\frac{mv^2}{r}$' },
      { front: 'Ball on a cord, at the top?', back: '$T + mg = \\frac{mv^2}{r}$. The slowest speed has $T = 0$, so $v = \\sqrt{gr}$.' },
      { front: 'Fastest speed on a flat curve?', back: '$\\sqrt{\\mu_sgr}$. The mass cancels.' },
      { front: 'What is $r$ in the law of gravity?', back: 'The distance between the <b>centers</b>, so $r = R + h$ for a satellite.' },
      { front: 'How does gravity change inside a uniform planet?', back: 'In a straight line: it goes as $r$, down to zero at the center.' },
      { front: 'Farther orbit: faster or slower?', back: 'Slower, $v = \\sqrt{\\frac{GM}{r}}$, and the trip takes longer.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '2.10', q: 'Check yourself: select every true statement.', hint: 'Ask which real force points to the center, and measure distance from the center.',
      choices: [
        { text: 'A car on a flat curve is pushed toward the center by friction from the road.', correct: true, why: 'The normal force and gravity are up and down, so friction is the only force that can turn it.' },
        { text: 'If you double the speed on the same circle, you need twice the force toward the center.', correct: false, why: R`The force goes as $v^2$, so you need $4$ times as much.` },
        { text: 'At a height of one Earth radius, you would weigh one fourth of what you weigh on the ground.', correct: true, why: R`You are $2R$ from the center, and $\frac{1}{2^2} = \frac{1}{4}$.` },
        { text: 'A heavy satellite has to move faster than a light one to stay on the same orbit.', correct: false, why: R`$v = \sqrt{\frac{GM}{r}}$ has only the mass of the planet in it.` },
        { text: 'The Moon pulls on Earth just as hard as Earth pulls on the Moon.', correct: true, why: 'The two pulls are a third law pair, so they match. The Moon moves more because its mass is smaller.' },
      ] },
  ],
};
