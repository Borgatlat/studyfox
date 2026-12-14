// AP Physics C: Mechanics lesson 19: rolling (interactive blocks, js/content/blocks.js). Official topic 6.5.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 10 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const bars = (...panels) => ({ panels: panels.map(([title, ...b]) => ({ title, bars: b })) });
const move = (v) => ['moving', v, 'qf-net'], spin = (v) => ['spin', v, 'qf-acc2'], high = (v) => ['height', v, 'qf-neg'];
const ramp = (shape, more = {}) => ({ deg: 26, items: [{ shape, at: 0.52, R: 25 }], ...more });

export const MECH_ROLLING = {
  id: 'rolling',
  title: 'Rolling',
  mins: 30,
  body: R`
<ul>
  <li><b>Rolling without slipping:</b> $v_{cm} = R\omega$ and $a_{cm} = R\alpha$. The point that touches the ground stands still for a moment.</li>
  <li><b>Two kinds of energy:</b> $K = \frac{1}{2}Mv^2 + \frac{1}{2}I\omega^2$.</li>
  <li><b>Down a ramp from rest:</b> $v = \sqrt{\frac{2gh}{1 + c}}$ for $I = cMR^2$. Mass and radius cancel. Only the shape counts.</li>
  <li><b>Smallest $c$ wins the race:</b> solid ball, disk, hollow ball, ring.</li>
  <li><b>Friction on a ramp points up the ramp</b>, on the way up and on the way down. It is static, and it does no work.</li>
  <li><b>Forces:</b> the two-step with $a = R\alpha$. The result is $a = \frac{g\sin\theta}{1 + c}$.</li>
  <li><b>If it slips,</b> friction is kinetic, $f = \mu_kN$, and $v = R\omega$ is <b>not</b> true yet.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Moving and spinning at once' },
    { type: 'text', html: R`<p>A rolling wheel does two things at the same time. Its center moves in a line, and the wheel turns around its center. If it does not slip, the two fit together:</p>
<p class="lb-eq">$\displaystyle v_{cm} = R\omega \qquad\text{and}\qquad a_{cm} = R\alpha$</p>` },
    { type: 'steps', title: 'The velocity of each point of a rolling wheel', steps: [
      step(R`<b>Only moving.</b> If the wheel slid without turning, every point would move forward at $v$.`, 'roll', { layer: 'slide' }, 'Equal arrows to the right at the top, the front, the center and the bottom'),
      step(R`<b>Only turning.</b> If it turned in place, every point of the edge would move at $R\omega$ along the edge. The top goes forward, the bottom goes <b>backward</b>, and the center rests.`, 'roll', { layer: 'spin' }, 'Arrows along the edge: forward at the top, down at the front, backward at the bottom'),
      step(R`<b>Add the two arrows at each point.</b> At the top: $v + v = 2v$. At the bottom: $v - v = 0$. At the front: one arrow forward and one down, so $\sqrt{2}\,v$ at a slant.`, 'roll', { layer: 'sum', parts: true }, 'The sum of both arrows: long at the top, slanted at the front, zero at the bottom'),
      step(R`<b>The point that matters.</b> The bottom stands still for a moment. That is why the friction is <b>static</b>, even though the wheel moves.`, 'roll', { layer: 'sum', pts: ['center', 'bottom'] }, 'The center moves to the right, and the bottom point has no arrow'),
    ] },
    { type: 'sim', kind: 'rolling-points', params: { deg: 60, show: 'both' }, try: 'Move the point all the way around the edge. Where is it fastest? Where does it stand still?' },

    { type: 'break', title: 'Where the energy goes' },
    { type: 'text', html: R`<p>Something that rolls has both kinds of kinetic energy:</p>
<p class="lb-eq">$\displaystyle K = \tfrac{1}{2}Mv^2 + \tfrac{1}{2}I\omega^2$</p>
<p>Write $I = cMR^2$, where $c$ is a number that depends only on the shape. Then swap $\omega$ for $\frac{v}{R}$. The radius cancels:</p>
<p class="lb-eq">$\displaystyle K = \tfrac{1}{2}Mv^2(1 + c)$</p>
<table class="data"><tr><th>Shape</th><th>$c$</th><th>Share of the energy in the spin, $\frac{c}{1 + c}$</th></tr>
<tr><td>solid ball</td><td>$\frac{2}{5}$</td><td>$\frac{2}{7}$</td></tr>
<tr><td>solid disk</td><td>$\frac{1}{2}$</td><td>$\frac{1}{3}$</td></tr>
<tr><td>hollow ball</td><td>$\frac{2}{3}$</td><td>$\frac{2}{5}$</td></tr>
<tr><td>ring</td><td>$1$</td><td>$\frac{1}{2}$</td></tr></table>
<p>You do not have to know these by heart. The exam gives you $I$.</p>` },
    { type: 'reveal', prompt: 'A big heavy disk and a small light disk roll down the same ramp from rest. Which one gets to the bottom first?', label: 'Show me', html: R`<p><b>It is a tie.</b> The mass cancels, and the radius cancels. Only the shape decides. A shape with more of its mass at the edge puts more energy into the spin. So less is left for the speed.</p>` },
    { type: 'steps', title: 'Worked example: a ball rolls down a ramp', steps: [
      step(R`A solid ball starts from rest and rolls down a ramp without slipping. Its center drops by $1.75$ m. How fast is it at the bottom? Use $g = 10$ m/s² and $I = \frac{2}{5}MR^2$.`, 'ramp', { items: [{ shape: 'ball', at: 0.85, R: 18 }], h: '1.75 m', hat: 'item' }, 'A ball near the top of a ramp with a height of 1.75 m'),
      step(R`<b>Is energy conserved?</b> There is friction, but it is static, and the touching point stands still. So friction does no work. Yes, it is conserved.`, 'roll', { layer: 'sum', pts: ['center', 'bottom'] }, 'The bottom point of the ball stands still'),
      step(R`<b>Write both kinds of energy.</b> $Mgh = \frac{1}{2}Mv^2 + \frac{1}{2}I\omega^2$.`, 'bars', bars(['top', high(0.9)], ['bottom', move(0.643), spin(0.257)]), 'The height turns into moving and spinning'),
      R`<b>Swap $\omega$ for $\frac{v}{R}$.</b> $\frac{1}{2}\cdot\frac{2}{5}MR^2\cdot\frac{v^2}{R^2} = \frac{1}{5}Mv^2$. So $Mgh = \left(\frac{1}{2} + \frac{1}{5}\right)Mv^2 = \frac{7}{10}Mv^2$. The mass cancels too.`,
      step(R`<b>Solve.</b> $v = \sqrt{\frac{10}{7}gh} = \sqrt{\frac{10}{7}(10)(1.75)} = \sqrt{25} = 5.0$ m/s.`, 'ramp', { items: [{ shape: 'ball', at: 0.06, R: 18 }], go: { dir: 'down', label: 'v' } }, 'The ball at the bottom of the ramp, moving at v'),
      R`<b>Check.</b> Sliding without friction would give $\sqrt{2gh} = 5.9$ m/s. Rolling is slower, because part of the energy is in the spin.`,
    ] },
    CHECK['mech-l19-race'],
    CHECK['mech-l19-speed'],
    { type: 'text', html: R`<p>Now turn it around. Two things roll <b>equally fast</b> toward a ramp. This time, the one with <b>more</b> in its spin has more energy. All of it turns into height, so that one goes <b>higher</b>.</p>` },
    CHECK['mech-l19-ramp'],
    { type: 'input', similar: 'mech-l19-ramp', skill: 'How high something rolls', topic: '6.5', q: R`A thin ring with $I = MR^2$ rolls toward a ramp at $4.0$ m/s. It rolls up without slipping. How high does its center rise, in meters? Use $g = 10$ m/s².`, answers: ['1.6', '1.60'], numeric: true, tolerance: 0.01, placeholder: 'm',
      hint: 'Both kinds of kinetic energy turn into height.',
      why: R`For a ring, $\frac{1}{2}I\omega^2 = \frac{1}{2}Mv^2$. So $Mgh = Mv^2$ and $h = \frac{v^2}{g} = \frac{16}{10} = 1.6$ m.`,
      mistakes: [{ answer: '0.8', why: 'That leaves out the energy of the spin. For a ring, the spin has just as much as the motion.' }, { answer: '1.2', why: 'That is for a solid disk. A ring has all of its mass at the edge, so I = MR².' }] },

    { type: 'break', title: 'Which way does friction point on a ramp?' },
    { type: 'reveal', prompt: 'A ball rolls down an icy ramp with no friction at all. What does it do?', label: 'Show me', html: R`<p>It <b>slides</b>. Gravity pulls at its center, so it cannot twist the ball. Without friction, nothing can make it spin. Its touching point slips <b>down</b> the ramp.</p>` },
    { type: 'callout', kind: 'rule', title: 'Use the friction rule from Unit 5', html: R`<ol><li>Take the friction away in your mind.</li><li>Ask: which way would the touching point slide?</li><li>Static friction points the other way.</li></ol><p>On a ramp, the answer to question 2 is always <b>down the ramp</b>, because gravity always pulls that way. So friction always points <b>up the ramp</b>.</p>` },
    { type: 'steps', title: 'Check it with the spin', steps: [
      step(R`<b>Rolling down.</b> The ball gets faster, so it has to spin faster. Friction up the ramp twists it the right way.`, 'ramp', ramp('ball', { go: { dir: 'down', label: 'v' }, spin: 'down', f: { dir: 'up', label: 'f' } }), 'A ball rolls down. Friction points up the ramp and twists along with the spin'),
      step(R`<b>Rolling up.</b> The ball gets slower, so it has to spin slower. Friction up the ramp twists <b>against</b> the spin. It is the same arrow.`, 'ramp', ramp('ball', { go: { dir: 'up', label: 'v' }, spin: 'up', f: { dir: 'up', label: 'f' } }), 'A ball rolls up. Friction points up the ramp and twists against the spin'),
    ] },
    { type: 'sim', kind: 'ramp-roll', params: { c: 'ball', way: 'up', q: 0.2 }, try: 'Let the ball roll up and back down. Watch the red arrow. Then try the ring: how high does it get?' },
    CHECK['mech-l19-friction'],
    { type: 'callout', kind: 'tip', title: 'All the cases in one table', html: R`<table class="data"><tr><th>What happens</th><th>Friction points</th></tr>
<tr><td>rolls up or down a ramp</td><td>up the ramp</td></tr>
<tr><td>a motor drives the wheel, and it speeds up</td><td>forward</td></tr>
<tr><td>someone pulls the center of the wheel forward</td><td>backward</td></tr>
<tr><td>a ball is thrown and slides without spin</td><td>backward</td></tr>
<tr><td>rolls on a level floor at a steady speed</td><td>there is none</td></tr></table>` },

    { type: 'break', title: 'Forces: the two-step on a ramp' },
    { type: 'text', html: R`<p>If a question asks for the <b>acceleration</b> or for the <b>friction force</b>, use the two-step. The edge of the ball and the ramp take the place of the string and the pulley.</p>` },
    { type: 'steps', title: 'Worked example: a ring rolls down a ramp', steps: [
      step(R`A ring of mass $m$ and radius $R$ rolls down a ramp with the angle $\theta$, without slipping. Find its acceleration and the friction force. Use $I = mR^2$.`, 'ramp', ramp('hoop', { th: 'θ' }), 'A ring on a ramp with the angle theta'),
      step(R`<b>Pick one positive direction.</b> Down the ramp is plus. The spin that goes with it is plus too.`, 'ramp', ramp('hoop', { th: 'θ', go: { dir: 'down', label: 'a' }, spin: 'down' }), 'The ring moves down the ramp and turns the matching way'),
      step(R`<b>Draw the forces.</b> The weight, the normal force, and friction up the ramp.`, 'ramp', ramp('hoop', { th: 'θ', w: 'mg', N: 'N', f: { dir: 'up', label: 'f' } }), 'The weight down, the normal force away from the ramp, and friction up the ramp'),
      step(R`<b>Step one: forces along the ramp.</b> $mg\sin\theta - f = ma$.`, 'ramp', ramp('hoop', { th: 'θ', ws: 'mg sin θ', f: { dir: 'up', label: 'f' } }), 'A part of the weight down the ramp, and friction up the ramp'),
      step(R`<b>Step two: torque about the center.</b> Only friction has a lever arm: $fR = I\alpha = mR^2\alpha$.`, 'ramp', ramp('hoop', { th: 'θ', spin: 'down', f: { dir: 'up', label: 'f' } }), 'Friction at the edge twists the ring'),
      R`<b>Connect them.</b> No slipping means $\alpha = \frac{a}{R}$. So $fR = mR^2\cdot\frac{a}{R}$, which gives $f = ma$.`,
      step(R`<b>Put them together.</b> $mg\sin\theta - ma = ma$, so $a = \frac{1}{2}g\sin\theta$. Then $f = \frac{1}{2}mg\sin\theta$.`, 'bars', bars(['the pull', ['mg sin θ', 0.9, 'qf-neg']], ['what it does', ['moves', 0.45, 'qf-net'], ['spins', 0.45, 'qf-acc2']]), 'Half of the pull speeds the ring up, and half spins it'),
      R`<b>Check with energy.</b> For a ring, half of the energy goes into the spin. So the center gets only half of the pull of gravity. It matches.`,
    ] },
    { type: 'callout', kind: 'rule', title: 'For every shape', html: R`<p class="lb-eq">$\displaystyle a = \frac{g\sin\theta}{1 + c} \qquad f = \frac{c}{1 + c}\,mg\sin\theta$</p><p>Use this to check your answer. On a free-response question, show both steps. And notice: $f$ is <b>not</b> $\mu_sN$. That is only the most it can be.</p>` },
    CHECK['mech-l19-accel'],

    { type: 'break', title: 'When it slips first' },
    { type: 'reveal', prompt: 'You throw a bowling ball, and it lands sliding. It does not spin yet. Which way does friction push, and what two things does it do?', label: 'Show me', html: R`<p>The touching point slides <b>forward</b>, so friction points <b>backward</b>. It slows the ball down. At the same time, it twists the ball and makes it spin faster and faster. At one moment the two fit: $v = R\omega$. From then on, it rolls.</p>` },
    { type: 'steps', title: 'Worked example: a ring that slides and then rolls', steps: [
      step(R`A ring slides onto a level floor at $6.0$ m/s without any spin. Friction acts until it rolls. How fast does it move then?`, 'glide', { shape: 'hoop', v: 76, names: { v: '6.0 m/s' } }, 'A ring slides to the right and does not turn'),
      step(R`<b>Step one: forces.</b> Friction points backward: $-\mu_kmg = ma$. So $v = v_0 - \mu_kgt$. It slows down.`, 'glide', { shape: 'hoop', v: 64, names: { v: 'v' }, f: { dir: -1, label: 'f' } }, 'Friction at the bottom points to the left, against the motion'),
      step(R`<b>Step two: torque.</b> $\mu_kmgR = mR^2\alpha$. So $R\alpha = \mu_kg$, and $R\omega = \mu_kgt$. It spins up.`, 'glide', { shape: 'hoop', v: 56, w: 80, names: { v: 'v', w: 'ω' }, f: { dir: -1, label: 'f' } }, 'The same friction makes the ring turn'),
      step(R`<b>When does it roll?</b> When $v = R\omega$: $v_0 - \mu_kgt = \mu_kgt$. So $\mu_kgt = \frac{1}{2}v_0$.`, 'plot', { x: [0, 4, 1], y: [0, 8, 2], xl: 'time', yl: 'speed (m/s)', curves: [{ pts: [[0, 6], [2, 3], [4, 3]], cls: 'qf-acc' }, { pts: [[0, 0], [2, 3]], cls: 'qf-net', dash: true }], dots: [[2, 3]] }, 'The speed of the center falls and the speed of the edge grows until they meet'),
      R`<b>Put it in.</b> $v = v_0 - \frac{1}{2}v_0 = 3.0$ m/s. The friction number $\mu_k$ dropped out. It decides only how long it takes.`,
    ] },
    { type: 'callout', kind: 'rule', title: 'Do not mix these two up', html: R`<table class="data"><tr><th></th><th>Rolling</th><th>Slipping</th></tr>
<tr><td>friction</td><td>static, whatever is needed</td><td>kinetic, $f = \mu_kN$</td></tr>
<tr><td>$v = R\omega$?</td><td>yes</td><td>no</td></tr>
<tr><td>energy lost to heat?</td><td>no</td><td>yes</td></tr></table>` },
    CHECK['mech-l19-slip'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'What connects the speed and the spin in rolling?', back: '$v_{cm} = R\\omega$, if it does not slip.' },
      { front: 'How fast are the top and the bottom of a rolling wheel?', back: 'The top moves at $2v$. The bottom stands still for a moment.' },
      { front: 'What is the kinetic energy of something that rolls?', back: '$\\frac{1}{2}Mv^2 + \\frac{1}{2}I\\omega^2$' },
      { front: 'A ring and a solid ball race down a ramp. Which one wins?', back: 'The ball. It puts less of its energy into the spin.' },
      { front: 'Which way does friction point on something that rolls up a ramp?', back: 'Up the ramp. On the way down too.' },
      { front: 'Does friction take energy away in rolling without slipping?', back: 'No. The touching point stands still, so friction does no work.' },
      { front: 'A ball slides and does not spin yet. Is $v = R\\omega$?', back: 'Not yet. Only when it has stopped slipping.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '6.5', q: 'Check yourself: select every true statement.', hint: 'What does the touching point do?',
      choices: [
        { text: 'A heavier solid ball rolls down a ramp faster than a lighter one.', correct: false, why: 'The mass cancels. Only the shape counts.' },
        { text: 'The friction on a ball that rolls up a ramp points up the ramp.', correct: true, why: 'Without friction, the touching point would slip down the ramp.' },
        { text: 'The friction force on a rolling ball is always μN.', correct: false, why: 'Static friction is only as big as it needs to be. μN is the most it can be.' },
        { text: 'At equal speeds, a ring has more kinetic energy than a disk of the same mass.', correct: true, why: 'The ring has more rotational inertia, so there is more energy in its spin.' },
        { text: 'A ball that slides while it starts to spin loses energy to heat.', correct: true, why: 'The surfaces rub on each other until the ball rolls.' },
      ] },
  ],
};
