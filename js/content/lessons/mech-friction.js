// AP Physics C: Mechanics lesson 5: friction, springs and pulleys (interactive blocks, js/content/blocks.js). Official topics 2.7, 2.8 and part of 2.5.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { graphBox } from '../mech/graphs.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });

export const MECH_FRICTION = {
  id: 'friction-pulleys',
  title: 'Friction, springs and pulleys',
  mins: 20,
  body: R`
<ul>
  <li><b>Static friction</b> matches the push, up to a limit: $f_s \le \mu_sN$. <b>Kinetic friction</b> acts while sliding: $f_k = \mu_kN$.</li>
  <li>On a slope at angle $\theta$: the weight pulls with $mg\sin\theta$ along it and presses with $mg\cos\theta$ into it, so $N = mg\cos\theta$.</li>
  <li>Sliding down at a steady speed: $\mu_k = \tan\theta$. The mass cancels.</li>
  <li><b>Pulleys:</b> tied objects share one acceleration. $a = \frac{\text{net force along the cord}}{\text{total mass}}$.</li>
  <li><b>Springs:</b> $F = -kx$. Side by side: $k_1 + k_2$. End to end: $\frac{1}{k} = \frac{1}{k_1} + \frac{1}{k_2}$.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Two kinds of friction' },
    { type: 'reveal', prompt: 'You push a heavy couch gently and it does not move. Is there friction?', label: 'Show me', html: R`<p><b>Yes.</b> You push, but the couch stays at rest. So something must cancel your push, and that is friction. Push a little harder and friction gets a little bigger too, until the couch breaks loose.</p>` },
    { type: 'text', html: R`<p>Friction acts <b>along</b> a surface. There are two kinds:</p>
<ul>
  <li><b>Static friction</b> acts while nothing slides. It gives exactly as much as is needed, up to a limit: $f_s \le \mu_sN$.</li>
  <li><b>Kinetic friction</b> acts while things slide. It has one value: $f_k = \mu_kN$. The speed does not matter, and neither does the size of the contact area.</li>
</ul>
<p>$N$ is the normal force. The <b>coefficient</b> $\mu$ (say "mew") tells you how grippy two surfaces are. It has no units. Usually $\mu_k$ is smaller than $\mu_s$, so things are harder to start than to keep going.</p>` },
    fig('plot', { x: [0, 60, 10], y: [0, 40, 10], xl: 'push (N)', yl: 'friction (N)', curves: [{ pts: [[0, 0], [30, 30]] }, { pts: [[30, 20], [60, 20]], cls: 'qf-pos' }], guides: [[30, 30]] }, 'A graph of friction against push. It rises in a straight line to 30 N, drops to 20 N, and then stays flat', 'Friction matches the push up to the limit, here 30 N. Then it slides, and friction drops to a steady 20 N.'),
    { type: 'callout', kind: 'rule', title: 'Always check first', html: R`<ol><li>Find $N$.</li><li>Find the limit, $\mu_sN$.</li><li>Is the push <b>below</b> the limit? It stays at rest, and friction equals the push.</li><li>Is the push <b>above</b> the limit? It slides, and friction is $\mu_kN$.</li></ol>` },
    { type: 'steps', title: 'Worked example: the same box, two pushes', steps: [
      R`A $5.0$ kg box sits on a level floor with $\mu_s = 0.60$ and $\mu_k = 0.40$. Find the friction when you push with $20$ N, and when you push with $35$ N.`,
      R`<b>Normal force:</b> $N = (5.0)(9.8) = 49$ N. <b>Limit:</b> $(0.60)(49) = 29.4$ N.`,
      R`<b>Push of $20$ N:</b> below the limit. It stays at rest, so friction is $20$ N.`,
      R`<b>Push of $35$ N:</b> above the limit. It slides, so friction is $(0.40)(49) = 19.6$ N. The other $15.4$ N speeds it up: $a = \frac{15.4}{5.0} = 3.1\ \text{m/s}^2$.`,
    ] },
    CHECK['mech-l5-static'],

    { type: 'break', title: 'Friction on a slope' },
    { type: 'text', html: R`<p>On a slope, tilt your axes: one along the slope, one straight into it. Only the weight needs to be split:</p>
<ul>
  <li><b>Along the slope:</b> $mg\sin\theta$ pulls it down the slope.</li>
  <li><b>Into the slope:</b> $mg\cos\theta$ presses it on. So $N = mg\cos\theta$, which is less than $mg$.</li>
</ul>
<p>To remember which is which, imagine a flat floor with $\theta = 0$. Nothing pulls it along, and $\sin 0 = 0$. All of the weight presses down, and $\cos 0 = 1$.</p>
<p>If it slides down, friction points up the slope:</p>
<p class="lb-eq">$\displaystyle mg\sin\theta - \mu_kmg\cos\theta = ma \qquad\Rightarrow\qquad a = g(\sin\theta - \mu_k\cos\theta)$</p>` },
    fig('fbd', { shape: 'box', tilt: -30, cy: 100, forces: [{ deg: 60, len: 54, label: 'N', cls: 'qf-acc2' }, { deg: 150, len: 34, label: 'f', cls: 'qf-pos' }, { deg: -90, len: 62, label: 'mg', cls: 'qf-neg' }], lines: [{ deg: -120, len: 54 }, { deg: -30, len: 31 }] }, 'A box on a slope with the normal force out of the slope, friction up the slope, and the weight straight down with its two parts dashed', 'The dashed lines are the two parts of the weight: along the slope and into it.'),
    { type: 'sim', kind: 'incline-forces', params: { angle: 25, mus: 0.5, muk: 0.3, m: 2 }, try: 'Raise the angle slowly. At what angle does it start to slip? Now double the mass. Does that angle change?' },
    CHECK['mech-l5-ramp'],

    { type: 'break', title: 'What do you have to measure?' },
    { type: 'text', html: R`<p>Lab questions ask which measurements you need to find $\mu$. Don't guess. Write the equation with <b>letters</b>, solve for $\mu$, and see which letters are left.</p>
<p><b>On a slope, sliding at a steady speed.</b> The forces balance:</p>
<p class="lb-eq">$\displaystyle mg\sin\theta = \mu_kmg\cos\theta \qquad\Rightarrow\qquad \mu_k = \tan\theta$</p>
<p>The mass cancels, and the speed was never in the equation. "Steady" mattered, because it told you $a = 0$. The value of the speed did not.</p>
<p><b>On a level table, pulled at a steady speed</b> with a force $P$: friction is $P$ and $N = mg$, so $\mu_k = \frac{P}{mg}$. Now the mass stays in.</p>` },
    { type: 'callout', kind: 'tip', title: 'The same trick for the static coefficient', html: R`<p>Raise the board until the object <b>just starts</b> to slip. At that angle friction is at its limit, so $\mu_s = \tan\theta$.</p>` },
    CHECK['mech-l5-tray'],

    { type: 'break', title: 'Pulleys' },
    { type: 'reveal', prompt: 'A 4 kg mass and a 5 kg mass hang on the two sides of a pulley. You let go. Does the 5 kg mass fall at 9.8 m/s²?', label: 'Show me', html: R`<p><b>No, only at about $1.1\ \text{m/s}^2$.</b> It has to pull the other mass up as it goes down. They are tied together, so neither one is in free fall.</p>` },
    { type: 'text', html: R`<p>Unless a problem says something else, the cord is very light and does not stretch, and the pulley is light and turns freely. That gives you two facts:</p>
<ul>
  <li>the <b>tension is the same</b> everywhere along the cord;</li>
  <li>the tied objects have the <b>same size of acceleration</b>.</li>
</ul>
<p>So think of the cord as a straight line, and the objects as one system moving along it:</p>
<p class="lb-eq">$\displaystyle a = \frac{\text{forces that help} - \text{forces that hold back}}{\text{all the mass that moves}}$</p>
<p>For two hanging masses with $m_2 > m_1$, this is $a = \frac{m_2g - m_1g}{m_1 + m_2}$. To find the <b>tension</b>, look at just one of them.</p>` },
    { type: 'sim', kind: 'two-hanging', params: { a: 4, b: 4 }, try: 'Make the two masses 1 kg apart, first small (1 and 2) and then big (19 and 20). Which pair speeds up more, and why? Can you ever reach 9.8 m/s²?' },
    { type: 'steps', title: 'Worked example: 2.0 kg and 3.0 kg', steps: [
      step(R`A $2.0$ kg and a $3.0$ kg mass hang over a light pulley. Find the acceleration and the tension.`, 'pulley', { l: '2.0 kg', r: '3.0 kg', a: 'a' }, 'Two masses, 2.0 kg and 3.0 kg, hanging over a pulley. The heavier one moves down'),
      R`<b>The system.</b> $a = \frac{(3.0 - 2.0)(9.8)}{3.0 + 2.0} = 1.96\ \text{m/s}^2$.`,
      step(R`<b>One mass alone.</b> The lighter one goes up: $T - m_1g = m_1a$. So $T = 2.0(9.8 + 1.96) = 23.5$ N.`, 'pulley', { l: '', r: '', forces: true }, 'The tension and the weight drawn on each of the two masses'),
      R`<b>Check.</b> The weights are $19.6$ N and $29.4$ N. The tension is between them, as it has to be.`,
    ] },
    { type: 'callout', kind: 'warning', title: 'Right vs. wrong', html: R`<p><b>Wrong:</b> "The tension equals the weight of the hanging mass."</p><p><b>Right:</b> that is true only when it is at rest or at a steady speed. If it speeds up downward, the tension is <b>less</b> than its weight.</p>` },
    CHECK['mech-l5-buckets'],
    { type: 'text', html: R`<p><b>One on a table, one hanging.</b> The idea is the same. The hanging weight helps. Friction on the table holds back. Both masses have to move:</p>
<p class="lb-eq">$\displaystyle a = \frac{m_Bg - \mu_km_Ag}{m_A + m_B}$</p>
<p>Only block A presses on the table, so only $m_A$ goes into the friction.</p>` },
    CHECK['mech-l5-table'],

    { type: 'break', title: 'Springs' },
    { type: 'text', html: R`<p>A spring pulls or pushes back toward its relaxed length. The more you stretch it, the harder it pulls:</p>
<p class="lb-eq">$\displaystyle F_s = -kx$</p>
<p>$x$ is how far it is stretched or squeezed <b>from its relaxed length</b>, not how long it is. $k$ is the <b>spring constant</b>, in N/m. A stiff spring has a big $k$. The minus sign means "back toward the middle."</p>
<p>If something hangs at rest from a spring, the forces balance: $kx = mg$.</p>` },
    graphBox('Fs-x'),
    { type: 'input', similar: 'mech-l5-springs', skill: 'Finding a spring constant', topic: '2.8', q: R`A $0.50$ kg mass hangs at rest from a light spring and stretches it by $4.0$ cm. What is the spring constant, in N/m?`, answers: ['122.5'], numeric: true, tolerance: 3, placeholder: 'N/m',
      hint: 'The spring force balances the weight. Change centimeters to meters first.',
      why: R`$kx = mg$, so $k = \frac{(0.50)(9.8)}{0.040} = 122.5$ N/m, about $120$ N/m.`,
      mistakes: [{ answer: '12.5', why: 'That uses the mass, 0.50 kg, in place of the weight. A spring is pulled by a force, so multiply by 9.8 first.' }, { answer: '1.225', why: 'That divides by 4.0 cm. The constant is in newtons per meter, so use 0.040 m.' }, { answer: '0.196', why: 'That multiplies the weight by the stretch. Divide instead: k = F/x.' }] },
    { type: 'text', html: R`<p><b>Two springs together.</b> Ask: how much of the load does each one carry?</p>
<ul>
  <li><b>Side by side:</b> they <b>share</b> the load and stretch the same. Together they are stiffer: $k = k_1 + k_2$.</li>
  <li><b>End to end:</b> <b>each one</b> carries the whole load, and the stretches add up. Together they are softer: $\frac{1}{k} = \frac{1}{k_1} + \frac{1}{k_2}$.</li>
</ul>` },
    fig('springs', { mode: 'side', k: ['k₁', 'k₂'], m: 'm' }, 'A block hanging from two springs side by side', 'Side by side: the load is shared.'),
    fig('springs', { mode: 'line', k: ['k₁', 'k₂'], m: 'm' }, 'A block hanging from two springs, one below the other', 'End to end: each spring carries the whole load.'),
    CHECK['mech-l5-springs'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'A box is at rest and you push with 10 N. How big is the friction?', back: '10 N, as long as that is below the limit $\\mu_sN$.' },
      { front: 'When do you use $\\mu_k$?', back: 'Only while the surfaces slide over each other.' },
      { front: 'What is $N$ on a slope?', back: '$mg\\cos\\theta$, if nothing else pushes into the slope or pulls away from it.' },
      { front: 'Something slides down a slope at a steady speed. What is $\\mu_k$?', back: '$\\tan\\theta$. The mass cancels.' },
      { front: 'How do you find the acceleration of two tied masses?', back: 'Net force along the cord, divided by <b>all</b> the mass that moves.' },
      { front: 'A hanging mass speeds up downward. Is the tension bigger or smaller than its weight?', back: 'Smaller. Gravity has to win.' },
      { front: 'Two equal springs side by side: stiffer or softer?', back: 'Stiffer, $2k$. End to end they are softer, $\\frac{k}{2}$.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '2.7', q: 'Check yourself: select every true statement.', hint: 'Write each one as an equation with letters, then see what cancels.',
      choices: [
        { text: 'A heavy box and a light box of the same material slide down the same slope with the same acceleration.', correct: true, why: R`$a = g(\sin\theta - \mu_k\cos\theta)$. There is no mass in it.` },
        { text: 'Pushing a sliding box faster makes the kinetic friction bigger.', correct: false, why: R`$f_k = \mu_kN$ has no speed in it.` },
        { text: 'Pressing down on a box as it slides on a floor makes the friction bigger.', correct: true, why: 'Pressing down makes the normal force bigger, and friction goes with the normal force.' },
        { text: 'Friction always points against the motion of an object.', correct: false, why: 'It points against the sliding between the surfaces. When you walk, friction pushes you forward.' },
        { text: 'In a light cord over a light pulley, the tension is the same on both sides.', correct: true, why: 'Neither one needs a net force to move, so the tension does not change along the way.' },
      ] },
  ],
};
