// AP Physics C: Mechanics lesson 6: drag and terminal speed (interactive blocks, js/content/blocks.js). Official topic 2.9.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
import { curve } from '../mech/figures.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const mg = (len = 54) => ({ deg: -90, len, label: 'mg', cls: 'qf-neg' }), drag = (len, label = 'F_D') => ({ deg: 90, len, label, cls: 'qf-acc' });

export const MECH_DRAG = {
  id: 'drag',
  title: 'Drag and terminal speed',
  mins: 18,
  body: R`
<ul>
  <li><b>Drag</b> points against the motion and grows with speed. Usual models: $F = bv$ (slow) and $F = cv^2$ (fast).</li>
  <li><b>Terminal speed:</b> the drag matches the weight, so $a = 0$. For $bv$: $v_T = \frac{mg}{b}$. For $cv^2$: $v_T = \sqrt{\frac{mg}{c}}$.</li>
  <li>While falling: the speed rises and levels off, and the acceleration fades from $g$ to zero.</li>
  <li>For exact answers, write $\sum F = m\frac{dv}{dt}$, <b>separate the variables</b> and integrate.</li>
  <li>Falling from rest with $F = bv$: $v = v_T(1 - e^{-bt/m})$. Coasting: $v = v_0e^{-bt/m}$.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'The faster, the harder' },
    { type: 'reveal', prompt: 'You hold your hand out of a car window. What happens to the push of the air as the car goes faster?', label: 'Show me', html: R`<p>It gets <b>much stronger</b>. That push is called drag. Friction between dry surfaces does not care about speed, but drag does.</p>` },
    { type: 'text', html: R`<p><b>Drag</b> is the push of a fluid, such as air or water, on something moving through it. Two facts are enough:</p>
<ul>
  <li>it always points <b>against the motion</b>;</li>
  <li>it <b>grows with speed</b>.</li>
</ul>
<p>Two simple models cover almost every problem. The question tells you which one to use:</p>
<p class="lb-eq">$\displaystyle F_D = bv \ \text{ (small or slow things)} \qquad\qquad F_D = cv^2 \ \text{ (big or fast things)}$</p>
<p>The letters $b$ and $c$ are constants. They depend on the shape and size of the object, and on the fluid. They do not depend on its mass.</p>` },
    { type: 'text', html: R`<p>Now drop something. Watch what happens to the two forces:</p>
<ol>
  <li><b>At the start</b> the speed is zero, so there is no drag. $a = g$.</li>
  <li><b>As it speeds up</b> the drag grows. The net force $mg - F_D$ shrinks, so it speeds up less and less.</li>
  <li><b>In the end</b> the drag is as big as the weight. Now $a = 0$, and the speed stays the same.</li>
</ol>` },
    fig('fbd', { panels: [{ shape: 'dot', title: 'start', cy: 108, forces: [mg(50)] }, { shape: 'dot', title: 'later', cy: 108, forces: [mg(50), drag(28)] }, { shape: 'dot', title: 'steady', cy: 108, forces: [mg(50), drag(50)] }] }, 'Three moments of a fall: only weight at the start, a smaller drag later, then drag equal to the weight', 'The weight never changes. The drag grows until it matches.'),
    { type: 'sim', kind: 'drag-fall', params: { t: 0, m: 3, law: 'one' }, try: 'Drag the time slowly from 0. Watch the two force arrows and the slope of the curve together. Then double the mass: does it fall faster in the end?' },

    { type: 'break', title: 'Terminal speed' },
    { type: 'text', html: R`<p>The steady speed at the end is the <b>terminal speed</b>, $v_T$. You don't need calculus to find it. Set the drag equal to the weight and solve for $v$:</p>
<p class="lb-eq">$\displaystyle bv_T = mg \ \Rightarrow\ v_T = \frac{mg}{b} \qquad\qquad cv_T^2 = mg \ \Rightarrow\ v_T = \sqrt{\frac{mg}{c}}$</p>
<p>In words: <b>zero acceleration, not zero speed.</b></p>` },
    { type: 'steps', title: 'Worked example: a skydiver', steps: [
      step(R`A skydiver and their gear have a mass of $80$ kg. The drag is $cv^2$ with $c = 0.25$ kg/m. What is the terminal speed?`, 'fbd', { cy: 100, forces: [mg(56), drag(56)] }, 'A falling skydiver as a dot, with equal drag and weight'),
      R`<b>Say what terminal means.</b> $a = 0$, so the drag equals the weight: $cv^2 = mg$.`,
      R`<b>Solve with letters.</b> $v = \sqrt{\frac{mg}{c}}$. The drag has a square, so there is a square root.`,
      R`<b>Put in numbers.</b> $v = \sqrt{\frac{(80)(9.8)}{0.25}} = 56$ m/s.`,
    ] },
    { type: 'callout', kind: 'tip', title: 'What if it gets heavier?', html: R`<p>Same shape, four times the mass. With $bv$ the terminal speed is $4$ times bigger. With $cv^2$ it is only $\sqrt{4} = 2$ times bigger. So a lab can tell the two models apart by stacking objects and timing them.</p>` },
    CHECK['mech-l6-shuttle'],
    { type: 'text', html: R`<p><b>Before terminal speed.</b> You can also find the acceleration partway, without knowing $b$, $c$ or $m$. At $v_T$ the drag is exactly $mg$. Now scale it down.</p>
<p>At $\frac{1}{5}$ of $v_T$, the drag is $\frac{1}{5}mg$ for the $bv$ model. So $a = g - \frac{1}{5}g = \frac{4}{5}g$. For the $cv^2$ model the drag is only $\left(\frac{1}{5}\right)^2mg = \frac{1}{25}mg$, so $a = \frac{24}{25}g$.</p>` },
    CHECK['mech-l6-part'],

    { type: 'break', title: 'Reading the graphs' },
    { type: 'text', html: R`<p>Here are the two graphs for something dropped from rest. Remember that acceleration is the <b>slope</b> of the speed graph.</p>` },
    fig('sketches', { panels: [{ y: 'v', pts: curve((t) => 1 - Math.exp(-1.5 * t), 0, 3, 24), range: [0, 1.1] }, { y: 'a', pts: curve((t) => Math.exp(-1.5 * t), 0, 3, 24), range: [0, 1.1] }] }, 'Two graphs. The speed rises quickly and levels off. The acceleration starts high and fades to zero', 'Left: the speed levels off at the terminal speed. Right: the acceleration starts at g and fades to zero.'),
    { type: 'callout', kind: 'warning', title: 'Right vs. wrong', html: R`<p><b>Wrong:</b> "At terminal speed the object stops."</p><p><b>Right:</b> it stops <b>speeding up</b>. It is falling faster than ever, just not any faster than a moment ago.</p>` },
    CHECK['mech-l6-graph'],

    { type: 'break', title: 'Solving the equation' },
    { type: 'text', html: R`<p>The acceleration depends on the speed, so it keeps changing. $v = v_0 + at$ does not work. Write the second law with $a = \frac{dv}{dt}$. That is a <b>differential equation</b>.</p>
<p>The trick is called <b>separating the variables</b>:</p>
<ol>
  <li>Write $\sum F = m\frac{dv}{dt}$.</li>
  <li>Move everything with $v$ to one side and everything with $t$ to the other.</li>
  <li>Integrate both sides, from the starting values to the final ones.</li>
  <li>Solve for $v$.</li>
</ol>
<p>The one integral you need is $\int \frac{dv}{v} = \ln v$.</p>` },
    { type: 'steps', title: 'Worked example: a boat that coasts', steps: [
      step(R`A boat of mass $m$ moves at $v_0$ when its motor stops. The only sideways force is drag, $bv$. Find its speed at time $t$.`, 'fbd', { shape: 'dot', cy: 100, forces: [{ deg: 180, len: 66, label: 'bv', cls: 'qf-pos' }, { deg: 0, len: 46, label: 'v', off: [10, -32], cls: 'qf-net' }] }, 'A boat as a dot moving right, with the drag force pointing left'),
      R`<b>Second law.</b> The drag points backward: $-bv = m\frac{dv}{dt}$.`,
      R`<b>Separate.</b> $\frac{dv}{v} = -\frac{b}{m}\,dt$.`,
      R`<b>Integrate.</b> $\int_{v_0}^{v}\frac{dv'}{v'} = -\frac{b}{m}\int_0^t dt'$ gives $\ln\frac{v}{v_0} = -\frac{b}{m}t$.`,
      step(R`<b>Solve for $v$.</b> Use $e$ on both sides: $v = v_0e^{-bt/m}$. It slows down fast at first, then more and more gently.`, 'sketches', { panels: [{ y: 'v', left: 70, pts: curve((t) => Math.exp(-t), 0, 3, 24), range: [0, 1.05], levels: [[1, 'v₀']] }] }, 'Speed against time: a curve that starts at v0 and fades toward zero'),
    ] },
    CHECK['mech-l6-coast'],
    { type: 'steps', title: 'Worked example: falling from rest with drag bv', steps: [
      R`An object falls from rest with drag $bv$. Find its speed at time $t$. Take down as positive.`,
      R`<b>Second law.</b> $mg - bv = m\frac{dv}{dt}$.`,
      R`<b>Separate.</b> $\frac{dv}{mg - bv} = \frac{dt}{m}$.`,
      R`<b>Integrate.</b> The left side gives $-\frac{1}{b}\ln(mg - bv)$. The minus sign and the $\frac{1}{b}$ come from the $-bv$ inside. So $-\frac{1}{b}\ln\frac{mg - bv}{mg} = \frac{t}{m}$.`,
      R`<b>Solve for $v$.</b> $v = \frac{mg}{b}\left(1 - e^{-bt/m}\right)$.`,
      R`<b>Check the ends.</b> At $t = 0$, $v = 0$. After a long time the $e$ term is gone and $v = \frac{mg}{b}$, which is the terminal speed.`,
    ] },
    { type: 'callout', kind: 'rule', title: 'The time constant', html: R`<p>$\tau = \frac{m}{b}$ is a time that tells you how quickly things settle. After one $\tau$, a coasting boat is down to $37\%$ of its speed, and a falling object has reached $63\%$ of $v_T$. After about $5\tau$ the change is practically over.</p>` },
    { type: 'input', similar: 'mech-l6-coast', skill: 'Speed at a given time with drag', topic: '2.9', q: R`A $3.0$ kg ball falls from rest with drag $bv$, where $b = 1.5$ kg/s. How fast is it falling after $2.0$ s, in m/s?`, answers: ['12.39'], numeric: true, tolerance: 0.15, placeholder: 'm/s',
      hint: 'First find the terminal speed, mg/b, and the time constant, m/b.',
      why: R`$v_T = \frac{(3.0)(9.8)}{1.5} = 19.6$ m/s and $\frac{m}{b} = 2.0$ s. So $v = 19.6(1 - e^{-1}) = 12.4$ m/s.`,
      mistakes: [{ answer: '19.6', why: 'That is the terminal speed (and also the speed with no drag at all after 2.0 s). After only one time constant, it has reached 63% of it.' }, { answer: '7.21', why: 'That is 19.6 times e to the −1, which is how far it still has to go. Subtract that from 19.6.' }, { answer: '53.3', why: 'Check the sign in the exponent. It must be negative, so that the e term fades away.' }] },

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'Which way does drag point?', back: 'Against the motion, always.' },
      { front: 'What is true at terminal speed?', back: 'The drag equals the weight, so $a = 0$. It still moves.' },
      { front: 'Terminal speed for $F = bv$?', back: '$v_T = \\frac{mg}{b}$' },
      { front: 'Terminal speed for $F = cv^2$?', back: '$v_T = \\sqrt{\\frac{mg}{c}}$' },
      { front: 'What is the acceleration at the very start of a drop?', back: '$g$. There is no speed yet, so there is no drag.' },
      { front: 'What does "separate the variables" mean?', back: 'Put everything with $v$ on one side and everything with $t$ on the other, then integrate.' },
      { front: 'What is the time constant for $F = bv$?', back: '$\\frac{m}{b}$, in seconds. A heavier object takes longer to settle.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '2.9', q: 'Check yourself: select every true statement about things that move with drag.', hint: 'Draw the two forces and ask which one is bigger.',
      choices: [
        { text: 'A heavy ball and a light ball of the same size have different terminal speeds.', correct: true, why: 'The heavier one needs more drag to match its weight, so it has to go faster.' },
        { text: 'Just after a parachute opens, the acceleration of the skydiver points up.', correct: true, why: 'The drag is suddenly bigger than the weight. They still fall, but they slow down.' },
        { text: 'At half of the terminal speed, the acceleration is half of g for any kind of drag.', correct: false, why: R`That is true for $bv$. For $cv^2$ the drag is only $\frac{1}{4}mg$, so the acceleration is $\frac{3}{4}g$.` },
        { text: R`With drag $bv$, a coasting boat reaches a speed of exactly zero after one time constant.`, correct: false, why: 'It is down to 37% after one time constant. The formula never reaches exactly zero.' },
        { text: 'A ball thrown straight up has the largest downward acceleration right after it leaves the hand.', correct: true, why: 'On the way up the drag and the weight both point down, and the drag is largest when it is fastest.' },
      ] },
  ],
};
