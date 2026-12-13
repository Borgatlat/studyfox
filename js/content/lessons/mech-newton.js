// AP Physics C: Mechanics lesson 4: Newton's laws and force diagrams (interactive blocks, js/content/blocks.js). Official topics 2.2 to 2.5.
// Keeps the id 'dynamics' of the older one-page lesson, so links and saved progress still work.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const up = (len, label = 'N') => ({ deg: 90, len, label, cls: 'qf-acc2' }), dn = (len, label = 'mg') => ({ deg: -90, len, label, cls: 'qf-neg' });
const LAMP = { knot: [160, 112], left: 110, right: 110, load: 'W' };

export const MECH_NEWTON = {
  id: 'dynamics',
  title: 'Newton’s laws and force diagrams',
  mins: 20,
  body: R`
<ul>
  <li>A <b>force</b> is a push or a pull by one object on another. A <b>free-body diagram</b> shows every force on <b>one</b> object, and nothing else.</li>
  <li><b>First law:</b> if the forces balance, the velocity stays the same (it can be zero).</li>
  <li><b>Second law:</b> $\sum\vec{F} = m\vec{a}$. Use it separately along each axis.</li>
  <li><b>Third law:</b> $\vec{F}_{A\text{ on }B} = -\vec{F}_{B\text{ on }A}$, always, for any masses and any motion.</li>
  <li>If the force changes with time, $v = v_0 + \frac{1}{m}\int F\,dt$.</li>
  <li>Objects that move together share one acceleration. Find it first, then look at one object.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Find every force' },
    { type: 'reveal', prompt: 'A hockey puck glides across smooth ice long after the stick hit it. Which force keeps it moving?', label: 'Show me', html: R`<p><b>None.</b> Nothing is pushing it forward anymore. It keeps moving because nothing stops it. You need a force to <b>change</b> a motion, not to keep it going.</p>` },
    { type: 'text', html: R`<p>A <b>force</b> is a push or a pull, measured in newtons (N). It always comes from some <b>object</b>. If you cannot name the object that pushes or pulls, the force is not real.</p>
<p>These are the ones you will meet most:</p>
<ul>
  <li><b>Weight</b> ($mg$): the planet pulls straight down. It needs no contact.</li>
  <li><b>Normal force</b> ($N$): a surface pushes straight out, at a right angle to itself.</li>
  <li><b>Friction</b> ($f$): a surface drags along itself, against the sliding.</li>
  <li><b>Tension</b> ($T$): a rope or cable pulls along its own length. It can never push.</li>
</ul>
<p>A <b>free-body diagram</b> is a drawing of just one object as a dot, with one arrow for each force <b>on</b> it. Make it like this: first draw the weight, then go around the object and ask what touches it.</p>` },
    fig('fbd', { ground: true, cy: 104, forces: [up(40), dn(66), { deg: 35, len: 62, label: 'T', cls: 'qf-acc' }, { deg: 180, len: 46, label: 'f', cls: 'qf-pos' }] }, 'A dot on a floor with four arrows: normal force up, weight down, tension up and to the right, friction to the left', 'A box dragged by a slanted rope. The rope holds up some of the weight, so N is smaller than mg.'),
    { type: 'callout', kind: 'warning', title: 'What does not belong in the drawing', html: R`<ul><li>No "force of motion." Moving is not a force.</li><li>No $ma$. That is the <b>result</b> of the forces, not one of them.</li><li>No parts of a force next to the force itself. Draw the rope once.</li><li>No forces that this object puts on <b>other</b> things.</li></ul>` },
    CHECK['mech-l4-diagram'],

    { type: 'break', title: 'First law: balanced forces' },
    { type: 'text', html: R`<p><b>Newton's first law:</b> if the forces on an object add up to zero, its velocity does not change. At rest, it stays at rest. Moving, it keeps going at the same speed in a straight line. This is called <b>equilibrium</b>.</p>
<p>So "at rest" and "steady speed" tell you the same thing:</p>
<p class="lb-eq">$\displaystyle \sum F_x = 0 \qquad\qquad \sum F_y = 0$</p>
<p>That gives you two equations. Split each slanted force into parts first.</p>` },
    { type: 'steps', title: 'Worked example: a lamp on two cables', steps: [
      step(R`A lamp of weight $100$ N hangs from two equal cables. Each one goes up at $30°$ above <b>level</b>. What is the tension in each?`, 'cables', { ...LAMP, cables: [{ deg: 150, to: 'ceiling', label: 'T' }, { deg: 30, to: 'ceiling', label: 'T' }] }, 'A lamp hanging from two cables that slant up to the left and right at the same angle'),
      step(R`<b>Draw the forces on the knot.</b> Two tensions pull up and outward. The weight pulls down.`, 'fbd', { cy: 100, forces: [{ deg: 150, len: 66, label: 'T', cls: 'qf-acc' }, { deg: 30, len: 66, label: 'T', cls: 'qf-acc' }, dn(66, 'W')], angle: { a: 0, b: 30, label: '30°', r: 30 }, lines: [{ deg: 0, len: 60 }] }, 'Three arrows from one point: two tensions at 30 degrees above level and the weight down'),
      R`<b>Left and right.</b> The two sideways parts cancel, because the cables are equal.`,
      R`<b>Up and down.</b> The angle is from level, so the upward part is across from it and uses sine: $2T\sin 30° = 100$ N. So $T = 100$ N. Each cable pulls as hard as the whole weight!`,
    ] },
    { type: 'sim', kind: 'cable-angle', params: { th: 40, W: 100 }, try: 'At what angle is the slanted cable pulling with twice the weight? What happens to the level cable when the other one is straight up?' },
    { type: 'callout', kind: 'tip', title: 'Angle from what?', html: R`<p>In the example the angle was measured from <b>level</b>. In the diagram above it is measured from the <b>wall</b>. The rule never changes: the part <b>next to</b> the angle gets cosine, and the part <b>across from</b> it gets sine. Find the angle in the drawing before you write anything.</p>` },
    CHECK['mech-l4-sign'],

    { type: 'break', title: 'Second law: unbalanced forces' },
    { type: 'text', html: R`<p><b>Newton's second law:</b> if the forces do not balance, the object accelerates in the direction of the total.</p>
<p class="lb-eq">$\displaystyle \sum\vec{F} = m\vec{a} \qquad \Rightarrow \qquad \sum F_x = ma_x \quad\text{ and }\quad \sum F_y = ma_y$</p>
<p>Use the same four steps every time:</p>
<ol>
  <li>Choose one object and draw its forces.</li>
  <li>Point one axis along the acceleration.</li>
  <li>Split any slanted forces into parts.</li>
  <li>Write $\sum F = ma$ for each axis, and solve.</li>
</ol>` },
    { type: 'steps', title: 'Worked example: pulling a crate', steps: [
      step(R`A $10$ kg crate sits on a smooth floor with no friction. You pull with $50$ N at $37°$ above level. Find its acceleration and the normal force. (Use $\cos 37° = 0.80$ and $\sin 37° = 0.60$.)`, 'fbd', { shape: 'box', ground: true, cy: 104, forces: [{ deg: 37, len: 74, label: '50 N', cls: 'qf-acc' }] }, 'A crate on a floor pulled with 50 N up and to the right'),
      step(R`<b>Draw the forces and split the pull.</b> Sideways: $50(0.80) = 40$ N. Upward: $50(0.60) = 30$ N.`, 'fbd', { ground: true, cy: 104, forces: [up(45), dn(65), { deg: 37, len: 60, label: '50 N', cls: 'qf-acc' }] }, 'The crate as a dot, with the normal force, the weight and the 50 N pull'),
      R`<b>Along the floor.</b> $40 = 10a$, so $a = 4.0\ \text{m/s}^2$.`,
      R`<b>Up and down.</b> It does not leave the floor, so $a_y = 0$: $N + 30 - 98 = 0$. So $N = 68$ N. That is <b>less</b> than the weight, because your pull helps to hold it up.`,
    ] },
    { type: 'callout', kind: 'warning', title: 'Right vs. wrong', html: R`<p><b>Wrong:</b> "The normal force is always $mg$."</p><p><b>Right:</b> $N$ has no formula of its own. It is whatever is needed to keep the object from sinking in. Write the up-and-down equation and solve for it.</p>` },
    CHECK['mech-l4-lift'],
    { type: 'input', similar: 'mech-l4-contact', skill: 'Two forces at a right angle', topic: '2.5', q: R`Two forces act on a $2.0$ kg disk on smooth ice: $6.0$ N to the east and $8.0$ N to the north. How large is its acceleration, in m/s²?`, answers: ['5'], numeric: true, tolerance: 0.02, placeholder: 'm/s²',
      hint: 'First find the size of the total force. The two are at a right angle.',
      why: R`The total force is $\sqrt{6.0^2 + 8.0^2} = 10$ N. Then $a = \frac{10}{2.0} = 5.0\ \text{m/s}^2$.`,
      mistakes: [{ answer: '7', why: R`That adds $6.0 + 8.0 = 14$ N. The forces point in different directions, so combine them with the Pythagorean theorem.` }, { answer: '10', why: 'That is the total force in newtons. Divide it by the mass to get the acceleration.' }, { answer: '20', why: 'That multiplies the force by the mass. The second law says to divide: a = F/m.' }, { answer: '1', why: 'That subtracts the forces. They are at a right angle, not in opposite directions.' }] },

    { type: 'break', title: 'When the force changes' },
    { type: 'text', html: R`<p>In AP Physics C, the force often changes with time. Then the acceleration changes too, and $v = v_0 + at$ does not work. Go back to what acceleration means:</p>
<p class="lb-eq">$\displaystyle a(t) = \frac{F(t)}{m} \qquad\qquad v(t) = v_0 + \frac{1}{m}\int_0^t F(t')\,dt'$</p>
<p>On a graph of force against time, the area under the curve divided by the mass is the change in velocity.</p>
<p>For example, if $F = 6t^2$ N acts on a $3$ kg cart that starts from rest, then $a = 2t^2$ and $v = \frac{2}{3}t^3$. At $t = 3$ s, $v = 18$ m/s.</p>` },
    CHECK['mech-l4-growing'],

    { type: 'break', title: 'Third law: pushes come in pairs' },
    { type: 'reveal', prompt: 'A truck hits a bug. Which one feels the bigger force?', label: 'Show me', html: R`<p><b>Neither. The forces are equal.</b> The bug does much worse because its mass is tiny, so the same force gives it a huge acceleration.</p>` },
    { type: 'text', html: R`<p><b>Newton's third law:</b> when A pushes on B, then B pushes back on A. The two forces are the same size and point in opposite directions:</p>
<p class="lb-eq">$\displaystyle \vec{F}_{A\text{ on }B} = -\vec{F}_{B\text{ on }A}$</p>
<p>This is <b>always</b> true. It does not matter if they are at rest, at a steady speed, or speeding up. It does not matter if one is heavier.</p>
<p>To find the partner of a force, swap the two names. The partner of "floor on box" is "box on floor." The two forces of a pair act on <b>different objects</b>, so they never cancel each other.</p>` },
    fig('push', { apart: true, names: ['B on A', 'A on B'], blocks: [{ w: 60, h: 40, label: 'A' }, { w: 92, h: 56, label: 'B' }] }, 'Two blocks drawn apart. An arrow on A is labeled B on A, and an equal and opposite arrow on B is labeled A on B', 'One push, felt by two objects. The arrows are equal even though B is bigger.'),
    { type: 'callout', kind: 'warning', title: 'A famous trap', html: R`<p>A book rests on a table. The normal force and the weight are equal and opposite. Are they a third law pair?</p><p><b>No.</b> Both act on the <b>book</b>. They are equal because the book is at rest (first law). The partner of the weight is the book pulling up on the Earth.</p>` },
    CHECK['mech-l4-tug'],

    { type: 'break', title: 'Objects that push each other' },
    { type: 'text', html: R`<p>When objects move together, they share <b>one acceleration</b>. Use two views:</p>
<ol>
  <li><b>All together:</b> treat them as one object. The forces between them are internal, so leave them out. This gives you $a$.</li>
  <li><b>Just one:</b> circle a single object, and draw only the forces on it. This gives you the force between them.</li>
</ol>
<p>For the second view, pick the object with fewer forces on it. It is less work.</p>` },
    { type: 'sim', kind: 'push-pair', params: { a: 4, b: 4, F: 24 }, try: 'Make A very light. How much of your push reaches B? Now push from the right instead: does the acceleration change? Does the force between them?' },
    CHECK['mech-l4-contact'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'How do you test if a force is real?', back: 'Name the object that pushes or pulls. If you cannot, erase it.' },
      { front: 'What does "steady speed" tell you?', back: 'The forces balance: $\\sum F = 0$, just as for an object at rest.' },
      { front: 'Is the normal force always $mg$?', back: 'No. Solve for it with the up-and-down equation.' },
      { front: 'When are third law forces equal?', back: 'Always. Speed, acceleration and mass do not matter.' },
      { front: 'Why do third law forces not cancel?', back: 'They act on two different objects.' },
      { front: 'Two blocks move together. What do you find first?', back: 'The shared acceleration, using the total mass. Then look at one block alone.' },
      { front: 'The force changes with time. How do you get the speed?', back: '$v = v_0 + \\frac{1}{m}\\int F\\,dt$.' },
    ] },
    { type: 'multi', skill: 'Putting the ideas of this lesson together', topic: '2.5', q: 'Check yourself: select every true statement.', hint: 'For each one, ask: which object am I looking at, and do the forces on it balance?',
      choices: [
        { text: 'An elevator going up at a steady speed pushes on you with a force equal to your weight.', correct: true, why: 'Steady speed means no acceleration, so the forces on you balance.' },
        { text: 'If an object is moving, there must be a net force on it.', correct: false, why: 'A net force is needed to change the velocity. At a steady velocity the net force is zero.' },
        { text: 'When you push a wall, the wall pushes you just as hard.', correct: true, why: 'These two forces are a third law pair, so they always match.' },
        { text: 'The net force and the acceleration always point the same way.', correct: true, why: R`$\sum\vec{F} = m\vec{a}$, and mass is positive. The velocity may point some other way.` },
        { text: 'If three forces act on an object, it must be accelerating.', correct: false, why: 'Three forces can add up to zero, like the two cables and the weight of the lamp.' },
      ] },
  ],
};
