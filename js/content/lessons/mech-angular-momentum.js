// AP Physics C: Mechanics lesson 18: angular momentum (interactive blocks, js/content/blocks.js). Official topics 6.3 and 6.4.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 10 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const bars = (...panels) => ({ panels: panels.map(([title, ...b]) => ({ title, bars: b })) });

export const MECH_ANGULAR_MOMENTUM = {
  id: 'angular-momentum',
  title: 'Angular momentum',
  mins: 30,
  body: R`
<ul>
  <li><b>Something that spins:</b> $L = I\omega$, in kg·m²/s.</li>
  <li><b>Something small that moves:</b> $\vec{L} = \vec{r}\times\vec{p}$. Its size is $mv$ times the closest distance of its line to the point.</li>
  <li><b>A torque changes it:</b> $\sum\tau = \frac{dL}{dt}$. The area under a $\tau$ against $t$ graph is $\Delta L$.</li>
  <li><b>No net torque from outside: $L$ stays the same.</b> $I\omega = I'\omega'$.</li>
  <li><b>Energy is a separate question.</b> $K = \frac{L^2}{2I}$. Pulling mass in makes $K$ bigger. Sticking together makes it smaller.</li>
  <li><b>A hit on something with a pivot:</b> the pivot pushes back. So linear momentum is not conserved, but $L$ about the pivot is.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'How much turning does it carry?' },
    { type: 'reveal', prompt: 'A bicycle wheel and a heavy truck wheel spin equally fast. You have to stop one of them with your hands. Which one do you pick?', label: 'Show me', html: R`<p>The bicycle wheel, of course. The truck wheel carries much more turning. That amount has a name: <b>angular momentum</b>, $L$.</p>` },
    { type: 'text', html: R`<p>In Unit 4, momentum was mass times velocity. For turning, take the twins:</p>
<table class="data"><tr><th></th><th>Along a line</th><th>Turning</th></tr>
<tr><th>Momentum</th><td>$p = mv$</td><td>$L = I\omega$</td></tr>
<tr><th>What changes it?</th><td>force: $\sum F = \frac{dp}{dt}$</td><td>torque: $\sum\tau = \frac{dL}{dt}$</td></tr>
<tr><th>Push for a time</th><td>impulse $\int F\,dt = \Delta p$</td><td>angular impulse $\int\tau\,dt = \Delta L$</td></tr>
<tr><th>Stays the same if&nbsp;...</th><td>no net force from outside</td><td>no net torque from outside</td></tr></table>
<p>The sign of $L$ tells the direction of the turning. Pick counterclockwise as plus, unless the question says something else.</p>` },

    { type: 'break', title: 'Angular momentum without a circle' },
    { type: 'reveal', prompt: 'You stand next to a straight road. A car drives past you. Does the car have angular momentum about you?', label: 'Show me', html: R`<p><b>Yes.</b> You have to turn your head to follow it. Anything that passes a point at a distance has some turning about that point. Only a car that drives straight <b>at</b> you, or straight away from you, has none.</p>` },
    { type: 'text', html: R`<p class="lb-eq">$\displaystyle L = mvr\sin\theta = mv\,d$</p>
<p>Here $d$ is the <b>closest distance</b> between the point and the line of the motion. It works just like the lever arm of a force. You do not need the angle if you know $d$.</p>` },
    fig('passby', { names: { O: 'O', d: 'd', r: 'r', v: 'v', m: 'm' } }, 'A ball moves to the right along a straight line above a point O. The line d to the closest place makes a right angle with the path', 'Use d, the distance across the motion. Do not use r, the distance right now.'),
    { type: 'steps', title: 'Worked example: a ball that rolls past a post', steps: [
      step(R`A $2.0$ kg ball slides past a post $O$ at a steady $3.0$ m/s, as seen from above. Its path passes the post at a distance of $0.50$ m. Find its angular momentum about the post.`, 'passby', { show: ['d'], names: { O: 'O', d: '0.50 m', v: '3.0 m/s' }, at: 0.4 }, 'A ball that moves to the right past a post. The closest distance is 0.50 m'),
      step(R`<b>Find the closest distance.</b> It is the line from $O$ that meets the path at a right angle: $d = 0.50$ m.`, 'passby', { show: ['d'], names: { O: 'O', d: 'd', v: 'v' }, at: 0.4 }, 'The closest distance makes a right angle with the path'),
      R`<b>Multiply.</b> $L = mvd = (2.0)(3.0)(0.50) = 3.0$ kg·m²/s.`,
      step(R`<b>Look again a second later.</b> The ball is farther away. But the line is the same line, so $d$ is the same. The angular momentum is <b>still</b> $3.0$ kg·m²/s.`, 'passby', { show: ['d'], sweep: [[-0.75, -0.4], [0.2, 0.55]], at: 0.55, names: { O: 'O', v: 'v' } }, 'In equal times, the line from the post to the ball sweeps over equal areas'),
      R`<b>Check.</b> No force acts on the ball, so no torque does either. So its angular momentum has to stay the same. It does.`,
    ] },
    CHECK['mech-l18-line'],

    { type: 'break', title: 'A torque that acts for a while' },
    { type: 'text', html: R`<p>A torque that acts for some time changes the angular momentum:</p>
<p class="lb-eq">$\displaystyle \int\tau\,dt = \Delta L = I\omega - I\omega_0$</p>
<p>On a graph of torque against <b>time</b>, that is the area. Keep it apart from the last lesson: torque against <b>angle</b> gives the work.</p>` },
    { type: 'callout', kind: 'tip', title: 'Work or angular impulse?', html: R`<p>Does the question give you an <b>angle</b>? Use $W = \tau\Delta\theta$ and energy. Does it give you a <b>time</b>? Use $\tau\Delta t = \Delta L$.</p>` },
    graphBox('tau-t'),
    graphBox('L-t'),
    CHECK['mech-l18-push'],
    { type: 'input', similar: 'mech-l18-push', skill: 'Spin from a torque that grows with time', topic: '6.3', q: R`A wheel with rotational inertia $3.0$ kg·m² is at rest. A torque $\tau = 6.0t$ acts on it, with $\tau$ in N·m and $t$ in seconds. How fast does the wheel spin at $t = 2.0$ s, in rad/s?`, answers: ['4', '4.0'], numeric: true, tolerance: 0.05, placeholder: 'rad/s',
      hint: 'The torque changes, so you need an integral, or the area of a triangle.',
      why: R`$\Delta L = \int_0^{2.0}6.0t\,dt = 3.0(2.0)^2 = 12$ kg·m²/s. Then $\omega = \frac{L}{I} = \frac{12}{3.0} = 4.0$ rad/s.`,
      mistakes: [{ answer: '8', why: 'That uses the torque at the end for the whole time. It starts at zero, so the area is a triangle, which is half of that.' }, { answer: '12', why: 'That is the angular momentum. Divide it by the rotational inertia to get the spin.' }, { answer: '2', why: 'That is 6.0 ÷ 3.0. Integrate 6.0t from 0 to 2.0 s first, and then divide by I.' }] },

    { type: 'break', title: 'When nothing twists from outside' },
    { type: 'callout', kind: 'rule', title: 'Conservation of angular momentum', html: R`<p>If the net torque from outside is zero, $L$ stays the same:</p><p class="lb-eq">$\displaystyle I\omega = I'\omega'$</p><p>If the rotational inertia drops to a half, the spin has to double.</p>` },
    { type: 'sim', kind: 'skater-spin', params: { r: 0.8 }, try: 'Pull the weights from 0.8 m to 0.2 m. What happens to the spin, to the angular momentum, and to the energy?' },
    { type: 'reveal', prompt: 'The skater pulls in both arms and spins faster. The angular momentum stays the same. But the kinetic energy goes up. Where does it come from?', label: 'Show me', html: R`<p><b>From the muscles.</b> The arms want to fly outward, so it takes a real pull to bring them in. That pull does work. Write the energy with $L$ to see it:</p><p class="lb-eq">$\displaystyle K = \tfrac{1}{2}I\omega^2 = \frac{L^2}{2I}$</p><p>Same $L$, smaller $I$: the energy is bigger.</p>` },
    CHECK['mech-l18-skater'],
    { type: 'text', html: R`<p>The same thing happens to stars. When a star runs out of fuel, it can collapse to a small ball. It had a slow spin before, and it has a very fast one after. The radius is squared in $I$, so a small change in size makes a big change in the spin.</p>` },
    CHECK['mech-l18-star'],

    { type: 'break', title: 'Things that drop on and stick' },
    { type: 'text', html: R`<p>Drop something straight down onto a turntable. It pushes on the table and the table pushes on it, but both of these are <b>inside</b> the system. Nothing from outside twists it. So the total $L$ is the same before and after.</p>` },
    { type: 'steps', title: 'Worked example: a ring falls on a turntable', steps: [
      step(R`A turntable with $I = 0.30$ kg·m² turns freely at $8.0$ rad/s. A ring with $I = 0.10$ kg·m² is at rest. It is dropped onto the center and sticks. Find the new spin, and the kinetic energy that is lost.`, 'table', { drop: { shape: 'ring', at: 0, w: 60, up: 46, label: 'ring' }, spin: 'ω' }, 'A ring falls straight down onto the center of a turntable'),
      step(R`<b>Choose the system.</b> Take the turntable <b>and</b> the ring. They rub on each other, but that is inside. Nothing outside twists them, so $L$ is conserved.`, 'table', { on: { shape: 'ring', at: 0, w: 60 }, spin: 'ω′' }, 'The ring sits on the turntable, and both of them turn'),
      step(R`<b>Angular momentum before.</b> Only the table turns: $L = (0.30)(8.0) = 2.4$ kg·m²/s.`, 'bars', bars(['before', ['table', 0.8, 'qf-acc2'], ['ring', 0, 'qf-acc2']]), 'Only the table has angular momentum before'),
      step(R`<b>After.</b> Both turn together: $2.4 = (0.30 + 0.10)\omega'$, so $\omega' = 6.0$ rad/s.`, 'bars', bars(['before', ['table', 0.8, 'qf-acc2'], ['ring', 0, 'qf-acc2']], ['after', ['table', 0.6, 'qf-acc2'], ['ring', 0.2, 'qf-acc2']]), 'After, the same total is shared between the table and the ring'),
      step(R`<b>The energy.</b> Before: $\frac{1}{2}(0.30)(8.0)^2 = 9.6$ J. After: $\frac{1}{2}(0.40)(6.0)^2 = 7.2$ J. So $2.4$ J is lost. It turned into heat while the ring and the table rubbed on each other.`, 'bars', bars(['before', ['K', 0.8, 'qf-net']], ['after', ['K', 0.6, 'qf-net'], ['heat', 0.2, 'qf-pos']]), 'A part of the kinetic energy turns into heat'),
    ] },
    { type: 'callout', kind: 'rule', title: 'Sticking loses energy, every time', html: R`<p>This is the turning version of a collision where things stick together. $L$ is kept, and $K$ is not. Never set the energies equal here.</p>` },
    CHECK['mech-l18-drop'],
    { type: 'input', similar: 'mech-l18-drop', skill: 'Spin after someone steps on', topic: '6.4', q: R`A playground ride has $I = 150$ kg·m² and turns freely at $2.0$ rad/s. A child of $25$ kg steps on from rest, at $2.0$ m from the axis. What is the new angular speed, in rad/s? Treat the child as a point.`, answers: ['1.2', '1.20'], numeric: true, tolerance: 0.01, placeholder: 'rad/s',
      hint: 'The child adds mr² to the rotational inertia.',
      why: R`The child adds $(25)(2.0)^2 = 100$ kg·m². Then $(150)(2.0) = (250)\omega'$, so $\omega' = 1.2$ rad/s.`,
      mistakes: [{ answer: '1.5', why: 'The distance has to be squared: 25 × 2.0² = 100, not 25 × 2.0 = 50.' }, { answer: '1.55', why: 'That keeps the kinetic energy. Sticking together always loses some. Keep the angular momentum.' }, { answer: '2', why: 'The child has to be brought up to speed. The ride pays for that with its own spin.' }] },

    { type: 'break', title: 'A hit on something with a pivot' },
    { type: 'reveal', prompt: 'A ball of clay hits a rod that is held by a pivot at one end. Is the linear momentum of the clay and the rod conserved?', label: 'Show me', html: R`<p><b>No.</b> During the hit, the pivot pushes on the rod to hold its end in place. That is a force from <b>outside</b>. But this force acts right at the pivot, so it has no lever arm there. About the pivot it makes no torque. So the <b>angular</b> momentum about the pivot is conserved.</p>` },
    fig('rodhit', { F: 1, names: { P: 'P', m: 'm', v: 'v', F: 'push' } }, 'A clay ball moves toward the free end of a rod. The pivot at the other end pushes on the rod', 'The pivot pushes, but it has no lever arm about itself.'),
    { type: 'steps', title: 'Recipe for a hit on a rod', steps: [
      step(R`<b>Pick the pivot as your point.</b> Then the unknown push of the pivot drops out.`, 'rodhit', { names: { P: 'P', m: 'm', v: 'v' } }, 'A clay ball in front of a rod with a pivot at its top end'),
      step(R`<b>Before:</b> the clay moves in a straight line. Its angular momentum is $mvd$. If it hits the free end, $d = L$.`, 'rodhit', { names: { P: 'P', m: 'm', v: 'v', L: 'L' } }, 'The distance from the pivot to the line of the clay is the length L of the rod'),
      step(R`<b>After:</b> the rod and the clay turn together. Add both inertias: $\left(\frac{1}{3}ML^2 + mL^2\right)\omega$.`, 'rodhit', { after: true, names: { P: 'P', w: 'ω' } }, 'The rod and the clay at its end turn together'),
      R`<b>Set them equal</b> and solve for $\omega$. What comes after the hit, like a swing up, is a new part. For that part, use energy.`,
    ] },
    CHECK['mech-l18-rodhit'],
    { type: 'callout', kind: 'rule', title: 'What is kept? Ask three questions', html: R`<table class="data"><tr><th>Quantity</th><th>It is kept if&nbsp;...</th><th>A hit on a door</th></tr>
<tr><td>linear momentum</td><td>no net <b>force</b> from outside</td><td>not kept: the hinges push</td></tr>
<tr><td>angular momentum</td><td>no net <b>torque</b> from outside</td><td>kept, about the hinges</td></tr>
<tr><td>kinetic energy</td><td>the hit is elastic</td><td>not kept if it sticks</td></tr></table>` },
    CHECK['mech-l18-kept'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What is the angular momentum of something that spins?', back: '$L = I\\omega$' },
      { front: 'What is the angular momentum of something that moves in a straight line past a point?', back: '$mv$ times the closest distance of the line to the point. It does not change along the way.' },
      { front: 'What is the area under a graph of torque against time?', back: 'The change in angular momentum.' },
      { front: 'When does $L$ stay the same?', back: 'When the net torque from outside is zero.' },
      { front: 'A skater pulls in both arms. What happens to $L$ and to $K$?', back: '$L$ stays the same. $K$ gets bigger, because the muscles do work.' },
      { front: 'Something hits a rod with a pivot. What is conserved?', back: 'The angular momentum about the pivot. The linear momentum is not, because the pivot pushes.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '6.4', q: 'Check yourself: select every true statement.', hint: 'Is there a torque from outside? What happens to I?',
      choices: [
        { text: 'A car on a straight road can have angular momentum about a tree next to the road.', correct: true, why: 'It passes the tree at a distance, so it has mv times that distance.' },
        { text: 'If the angular momentum stays the same, the kinetic energy does too.', correct: false, why: 'K = L²/2I. If I changes, K changes, even with the same L.' },
        { text: 'A lump of clay that drops straight down onto a turntable makes it slower.', correct: true, why: 'The same angular momentum is now shared by more rotational inertia.' },
        { text: 'The push of a pivot makes a torque about the pivot.', correct: false, why: 'It acts right at the pivot, so its lever arm is zero.' },
        { text: 'Torque times time gives the change in angular momentum.', correct: true, why: 'That is the angular impulse, the twin of force times time.' },
      ] },
  ],
};
