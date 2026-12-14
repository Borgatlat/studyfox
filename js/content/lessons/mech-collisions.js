// AP Physics C: Mechanics lesson 12: collisions (interactive blocks, js/content/blocks.js). Official topics 4.3 and 4.4.
// Written by StudyFox; no questions are taken from College Board exams. Numbers are recomputed in tests/mech.test.js (g = 9.8 m/s²).
import { MECH_CHECKS as CHECK } from './mech-checks.js';
const R = String.raw;
const fig = (kind, params, alt, caption = '') => ({ type: 'figure', figure: { kind, params, alt }, caption });
const step = (html, kind, params, alt) => ({ html, figure: { kind, params, alt } });
const K = (v, t = 'K') => [t, v, 'qf-net'], P = (v, t = 'p') => [t, v, v < 0 ? 'qf-neg' : 'qf-acc'], LOST = (v, t = 'lost') => [t, v, 'qf-pos'];
// Two carts in a row: [label, velocity (arrow length), its label].
const row = (title, a, b, w = [56, 56]) => ({ title, carts: [{ x: 92, w: w[0], m: a[0], v: a[1], vl: a[2] }, { x: 226, w: w[1], m: b[0], v: b[1], vl: b[2] }] });
const pair = (...rows) => ({ rows, tall: rows.length > 1 ? 220 : undefined });
const flat = (a, b) => [[0, a], [1, a], [1, b], [2, b]];
const graphs = (c, d) => ({ panels: [{ y: 'K_C', pts: c, range: [0, 10] }, { y: 'K_D', pts: d, range: [0, 10] }], at: [[1, '']] });
const start = row('before', ['2.0 kg', 48, '3.0 m/s'], ['1.0 kg', -48, '3.0 m/s'], [66, 46]);
const end = row('after', ['2.0 kg', -22, '1.0 m/s'], ['1.0 kg', 72, '5.0 m/s'], [66, 46]);

export const MECH_COLLISIONS = {
  id: 'collisions',
  title: 'Collisions',
  mins: 26,
  body: R`
<ul>
  <li><b>No outside push, no change:</b> if the net outside force on a system is zero, its total momentum stays the same.</li>
  <li><b>Two directions:</b> momentum is conserved along each direction by itself. Add the arrows tip to tail.</li>
  <li><b>Elastic:</b> momentum and kinetic energy both stay the same. Things come apart as fast as they came together. Equal masses swap velocities.</li>
  <li><b>Inelastic:</b> momentum stays the same, but some kinetic energy is lost.</li>
  <li><b>Perfectly inelastic:</b> they stick together. $m_1v_1 + m_2v_2 = (m_1 + m_2)V$.</li>
  <li><b>Hit, then move on:</b> use momentum for the hit, and energy or forces for what comes before and after it.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'When does momentum stay the same?' },
    { type: 'reveal', prompt: 'You stand on a skateboard and throw a heavy backpack forward. What happens to you?', label: 'Show me', html: R`<p><b>You roll backward.</b> You push the backpack forward, and it pushes you backward just as hard, for just as long. So it gains some forward momentum, and you gain the same amount backward. Together, nothing has changed.</p>` },
    { type: 'text', html: R`<p>First choose your <b>system</b>: the things you look at together. Draw a line around them in your mind.</p>
<ul>
  <li><b>Inside forces</b> act between two things in the system. They come in equal and opposite pairs, so they cancel. They only move momentum from one thing to the other.</li>
  <li><b>Outside forces</b> come from something beyond the line. Only they can change the total.</li>
</ul>
<p class="lb-eq">$\displaystyle \vec{F}_{outside} = \frac{d\vec{p}_{total}}{dt} \qquad\Rightarrow\qquad \text{if } \vec{F}_{outside} = 0,\ \ \vec{p}_{before} = \vec{p}_{after}$</p>` },
    fig('carts', { rows: [{ title: 'before', carts: [{ x: 132, w: 60, m: 'you', f: 0 }, { x: 196, w: 50, m: 'bag' }] }, { title: 'after', carts: [{ x: 120, w: 60, m: 'you', v: -30, vl: '−p' }, { x: 226, w: 50, m: 'bag', v: 70, vl: '+p' }] }], tall: 220, block: true }, 'Before the throw you and the bag are at rest. After it, the bag moves right and you move left', 'Zero before, and zero after: the two momenta are equal and opposite.'),
    { type: 'callout', kind: 'rule', title: 'A bigger system can save you', html: R`<p>Look at the bag alone, and its momentum changes, because you push it. Look at you <b>and</b> the bag, and your push is an inside force. So if a force bothers you, try to pull both of its partners into the system.</p>` },
    { type: 'callout', kind: 'tip', title: 'What about gravity and friction?', html: R`<p>A crash lasts a few thousandths of a second. In such a short time, gravity and friction hardly change the momentum. So for "just before" and "just after" a hit, you can leave them out.</p>` },
    { type: 'multi', skill: 'Choosing a system whose momentum stays the same', topic: '4.3', q: 'In which of these cases does the total momentum of the named system stay the same? Select all that fit.', hint: 'Look for a net force from outside the named system.',
      choices: [
        { text: 'Two ice skaters who push off from each other on very smooth ice. System: both skaters.', correct: true, why: 'The pushes are inside forces. Gravity and the normal force from the ice cancel.' },
        { text: 'An apple that falls from a tree. System: the apple.', correct: false, why: 'Gravity is an outside force here. It keeps adding downward momentum.' },
        { text: 'A cart that bounces off a fixed wall. System: the cart.', correct: false, why: 'The wall is outside the system, and it pushes the cart back. The momentum of the cart flips.' },
        { text: 'A firework that bursts high in the air, just before and just after the burst. System: all of its pieces.', correct: true, why: 'The burst is an inside force and it is over in a moment. Gravity has no time to change much.' },
      ] },

    { type: 'break', title: 'Pushing apart' },
    { type: 'text', html: R`<p>If everything is at rest at the start, the total momentum is <b>zero</b>. It has to be zero at the end as well. So two things that push apart get the same amount of momentum, in opposite directions:</p>
<p class="lb-eq">$\displaystyle m_1v_1 = m_2v_2 \quad \text{(sizes)}$</p>
<p>The lighter one is faster. Its <b>momentum</b> is not bigger, only its speed.</p>` },
    CHECK['mech-l12-apart'],

    { type: 'break', title: 'Two directions at once' },
    { type: 'text', html: R`<p>Momentum is an arrow. If things come from different directions, do not add the numbers. Put the arrows <b>tip to tail</b>, or add the $x$ parts and the $y$ parts separately:</p>
<p class="lb-eq">$\displaystyle p_{x,before} = p_{x,after} \qquad p_{y,before} = p_{y,after}$</p>
<p>If the two arrows make a right angle, the total is the long side of the triangle: $p = \sqrt{p_x^2 + p_y^2}$.</p>` },
    { type: 'sim', kind: 'puck-collision', params: { a: 2, u: 4, b: 3, w: 2, th: 90 }, try: 'First set both momenta equal and find the direction. Then make B twice as heavy and half as fast. Does the blue arrow move?' },
    CHECK['mech-l12-right'],

    { type: 'break', title: 'Three kinds of collisions' },
    { type: 'reveal', prompt: 'A rubber ball and a lump of wet clay both hit something hard. Which one keeps its kinetic energy better?', label: 'Show me', html: R`<p><b>The rubber ball.</b> It squeezes like a spring and then gives the energy back. The clay stays flat. Its kinetic energy has turned into heat and a new shape.</p>` },
    { type: 'text', html: R`<p>In every collision below, the <b>momentum</b> stays the same. The kinds differ only in the <b>kinetic energy</b>:</p>
<ul>
  <li><b>Elastic:</b> the kinetic energy is the same before and after. Magnets and hard steel balls come close.</li>
  <li><b>Inelastic:</b> some kinetic energy is lost. Most real crashes are like this.</li>
  <li><b>Perfectly inelastic:</b> they <b>stick together</b>. This loses as much as the momentum allows. It does not have to lose all of it.</li>
</ul>
<p>To find out which kind it is, add up $\frac{1}{2}mv^2$ before and after, and compare.</p>` },
    fig('bars', { panels: [{ title: 'before', bars: [K(0.9)] }, { title: 'elastic', bars: [K(0.9)] }, { title: 'inelastic', bars: [K(0.65), LOST(0.25)] }, { title: 'they stick', bars: [K(0.45), LOST(0.45)] }] }, 'Kinetic energy before a collision and after three kinds. Elastic keeps all of it, inelastic loses some, and sticking loses the most', 'An example with two equal carts, one of them at rest.'),
    CHECK['mech-l12-kind'],

    { type: 'break', title: 'When they stick together' },
    { type: 'text', html: R`<p>After the hit there is only one object, with the mass of both and one speed $V$:</p>
<p class="lb-eq">$\displaystyle m_1v_1 + m_2v_2 = (m_1 + m_2)V$</p>
<p><b>Never start with energy here.</b> Some kinetic energy turns into heat, and you do not know how much until you have found $V$.</p>` },
    CHECK['mech-l12-stick'],
    { type: 'steps', title: 'Worked example: two that meet at an angle and stick', steps: [
      step(R`Puck P ($2.0$ kg) and puck Q ($3.0$ kg) slide over smooth ice, seen from above. Both paths make $37°$ with a line that points east, one on each side. They stick together and go exactly east. Q moves at $4.0$ m/s. How fast do they go together? Use $\cos 37° = 0.80$.`, 'meet', { at: [186, 100], left: 150, right: 76, up: 0, down: 0, axis: ['east', ''], ins: [{ from: 143, r: 12, m: 'P', mx: -22, my: 5, len: 44, v: '', far: 112 }, { from: 217, r: 15, m: 'Q', mx: -25, my: 5, len: 30, v: '', far: 112 }], angles: [{ a: 143, b: 180, r: 48, label: '37°', gap: 14 }, { a: 180, b: 217, r: 48, label: '37°', gap: 14 }] }, 'Puck P comes in from the upper left and puck Q from the lower left. Both paths make 37 degrees with the east line'),
      step(R`<b>Use the direction first.</b> They go exactly east. So the two sideways parts cancel. The angles are equal, so the two momentum arrows must be equally long too.`, 'vectors', { arrows: [{ from: [0, 1.2], to: [0.8, 0.6], cls: 'qf-net' }, { from: [0, 1.2], to: [0.8, 1.2], cls: 'qf-neg', dash: true }, { from: [0.8, 1.2], to: [0.8, 0.6], cls: 'qf-neg', dash: true }, { from: [0, 0], to: [0.8, 0.6], cls: 'qf-pos' }, { from: [0, 0], to: [0.8, 0], cls: 'qf-neg', dash: true }, { from: [0.8, 0], to: [0.8, 0.6], cls: 'qf-neg', dash: true }] }, 'Two equally long arrows, each split into a part to the east and a sideways part. The sideways parts are opposite'),
      R`<b>Find that length.</b> $p_Q = (3.0)(4.0) = 12$ kg·m/s, so $p_P = 12$ kg·m/s as well. P is lighter, so it was faster: $\frac{12}{2.0} = 6.0$ m/s.`,
      step(R`<b>Add the parts to the east.</b> Each one gives $12\cos 37° = 9.6$. Together that is $19.2$ kg·m/s.`, 'vectors', { arrows: [{ from: [0, 0], to: [0.8, 0.6], cls: 'qf-net' }, { from: [0.8, 0.6], to: [1.6, 0], cls: 'qf-pos' }, { from: [0, 0], to: [1.6, 0], cls: 'qf-acc' }] }, 'The two arrows tip to tail. The total points straight east'),
      R`<b>Divide by the whole mass.</b> $V = \frac{19.2}{2.0 + 3.0} = 3.8$ m/s, to the east.`,
    ] },
    CHECK['mech-l12-angle'],
    CHECK['mech-l12-replace'],

    { type: 'break', title: 'Elastic collisions, step by step' },
    { type: 'text', html: R`<p>Now two things stay the same: the momentum <b>and</b> the kinetic energy. Two rules, two unknown speeds. If you work out the two rules for a head-on hit, the squares drop out, and an easy rule is left:</p>
<p class="lb-eq">$\displaystyle v_{1i} - v_{2i} = v_{2f} - v_{1f}$</p>
<p>In words: <b>they come apart as fast as they came together.</b> Use this with momentum, and you never have to solve a square.</p>` },
    { type: 'steps', title: 'Worked example: two carts with magnets', steps: [
      step(R`A $2.0$ kg cart moves right at $3.0$ m/s. A $1.0$ kg cart moves left at $3.0$ m/s. The hit is elastic. Find both velocities afterward.`, 'carts', pair({ carts: start.carts }), 'A 2.0 kg cart that moves right and a 1.0 kg cart that moves left, both at 3.0 m/s'),
      step(R`<b>Momentum.</b> Right is plus: $(2.0)(3.0) + (1.0)(-3.0) = 3.0$. So $2.0\,v_1 + 1.0\,v_2 = 3.0$.`, 'bars', { panels: [{ title: 'before', bars: [P(0.8, 'first'), P(-0.4, 'second')] }, { title: 'total', bars: [P(0.4, 'both')] }] }, 'Momentum of plus 6 and minus 3. The total is plus 3'),
      R`<b>Coming together.</b> They approach at $3.0 - (-3.0) = 6.0$ m/s. So they must leave each other at $6.0$ m/s: $v_2 - v_1 = 6.0$.`,
      R`<b>Put them together.</b> $v_2 = v_1 + 6.0$, so $2.0\,v_1 + v_1 + 6.0 = 3.0$. That gives $v_1 = -1.0$ m/s and $v_2 = +5.0$ m/s.`,
      step(R`<b>Read the signs.</b> The heavy cart turns around and goes left at $1.0$ m/s. The light one shoots off to the right at $5.0$ m/s.`, 'carts', pair(start, end), 'Before and after. The heavy cart now moves left slowly, and the light one moves right fast'),
      step(R`<b>Check the energy.</b> Before: $\frac{1}{2}(2.0)(3.0)^2 + \frac{1}{2}(1.0)(3.0)^2 = 13.5$ J. After: $\frac{1}{2}(2.0)(1.0)^2 + \frac{1}{2}(1.0)(5.0)^2 = 13.5$ J. The same.`, 'bars', { panels: [{ title: 'before', bars: [K(0.6, 'first'), K(0.3, 'second')] }, { title: 'after', bars: [K(0.067, 'first'), K(0.833, 'second')] }] }, 'Energy bars before and after. The total height is the same, but the shares have changed'),
    ] },
    { type: 'input', similar: 'mech-l12-carts', skill: 'Elastic collision with numbers', topic: '4.4', q: R`A $4.0$ kg cart rolls right at $5.0$ m/s and hits a $1.0$ kg cart that is at rest. The hit is head-on and elastic. How fast does the $1.0$ kg cart move afterward, in m/s?`, answers: ['8', '8.0'], numeric: true, tolerance: 0.05, placeholder: 'm/s',
      hint: 'Write two rules: the momentum stays the same, and they come apart as fast as they came together.',
      why: R`Momentum: $4v_1 + v_2 = 20$. Coming apart: $v_2 - v_1 = 5$, so $v_1 = v_2 - 5$. Then $4v_2 - 20 + v_2 = 20$, so $v_2 = 8.0$ m/s. The heavy cart goes on at $3.0$ m/s.`,
      mistakes: [{ answer: '5', why: 'That would be a swap of velocities. Only equal masses swap. Here the first cart is four times as heavy.' }, { answer: '4', why: 'That is the speed if they stick together. In an elastic hit, they come apart again.' }, { answer: '20', why: 'That gives all of the momentum to the light cart. Then the energy would be 200 J, but there were only 50 J.' }] },
    { type: 'text', html: R`<p><b>Three cases worth knowing.</b> One thing hits another one that is at rest, head-on and elastic:</p>
<ul>
  <li><b>Light hits heavy:</b> the light one bounces back.</li>
  <li><b>Heavy hits light:</b> the heavy one keeps going, and the light one shoots ahead.</li>
  <li><b>Equal masses:</b> the first one stops, and the second one takes over its speed. They <b>swap</b>.</li>
</ul>` },
    { type: 'sim', kind: 'collision-carts', params: { kind: 'elastic', m1: 1, v1: 3, m2: 1, v2: 0 }, try: 'Start with equal masses. Then make the second cart heavier, and then lighter. Find all three cases.' },
    CHECK['mech-l12-carts'],
    { type: 'steps', title: 'Worked example: energy graphs, one small step at a time', steps: [
      step(R`Carts C and D have the <b>same mass</b>. C moves right at $3v$. D moves left at $v$. The hit is elastic. How do the graphs of their kinetic energies look?`, 'carts', pair({ carts: row('', ['C', 60, '3v'], ['D', -24, 'v']).carts }), 'Cart C moves right with speed 3v, and cart D moves left with speed v'),
      step(R`<b>1. Square the speeds.</b> Energy goes with $v^2$. So if D has $1$ share of energy, C has $3^2 = 9$ shares.`, 'bars', { panels: [{ title: 'before', bars: [K(0.9, 'C: 9'), K(0.1, 'D: 1')] }] }, 'C has nine shares of energy and D has one'),
      step(R`<b>2. Swap the velocities.</b> Equal masses trade. Now C moves left at $v$, and D moves right at $3v$.`, 'carts', pair(row('before', ['C', 60, '3v'], ['D', -24, 'v']), row('after', ['C', -24, 'v'], ['D', 60, '3v'])), 'Before and after. The two velocity arrows have changed owners'),
      step(R`<b>3. Square again.</b> Now C has $1$ share and D has $9$. The total is $10$ both times.`, 'bars', { panels: [{ title: 'before', bars: [K(0.9, 'C: 9'), K(0.1, 'D: 1')] }, { title: 'after', bars: [K(0.1, 'C: 1'), K(0.9, 'D: 9')] }] }, 'The tall bar and the short bar have changed owners'),
      step(R`<b>4. Draw it over time.</b> Before the hit, nothing changes, so both lines are flat. At the hit, they jump. After it, they are flat again. C steps <b>down</b> from $9$ to $1$. D steps <b>up</b> from $1$ to $9$.`, 'sketches', graphs(flat(9, 1), flat(1, 9)), 'Two graphs of energy against time. One steps down at the collision and the other one steps up'),
      step(R`<b>5. Know the trap.</b> These graphs show a hit that is <b>not</b> possible here. Both at $5$ shares adds up to $10$, but then C and D would bounce apart equally fast. Their total momentum would be zero, and it was not zero before.`, 'sketches', graphs(flat(9, 5), flat(1, 5)), 'A wrong pair of graphs: both energies end at the same middle height'),
    ] },
    CHECK['mech-l12-graphs'],

    { type: 'break', title: 'Stories in two parts' },
    { type: 'text', html: R`<p>Many exam problems join a collision to something else: a slide, a swing, a fall. <b>Cut the story at the hit</b> and use the right tool for each part:</p>
<ul>
  <li><b>Before the hit</b> (it swings down, it rolls down a ramp): energy.</li>
  <li><b>During the hit:</b> momentum. Not energy, unless it is elastic.</li>
  <li><b>After the hit</b> (they slide to a stop, they swing up, they fly off): energy or forces again.</li>
</ul>` },
    fig('carts', { rows: [{ title: '1. just before the hit', carts: [{ x: 70, w: 30, m: 'm', v: 70, vl: 'v' }, { x: 180, w: 70, m: 'M' }] }, { title: '2. just after the hit', carts: [{ x: 148, w: 30, m: 'm' }, { x: 198, w: 70, m: 'M', v: 34, vl: 'V' }] }], tall: 220, block: true }, 'A small thing flies at a block. Just after the hit, both move together more slowly', 'Momentum takes you from picture 1 to picture 2. The slide afterward is a new problem that starts with V.'),
    CHECK['mech-l12-slide'],

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'When does the total momentum of a system stay the same?', back: 'When the net force from outside is zero, or the hit is so short that it has no time to matter.' },
      { front: 'What is the same in every collision, with no outside push?', back: 'The total momentum. The kinetic energy stays the same only if it is elastic.' },
      { front: 'Two things stick. Which rule do you use?', back: 'Momentum: $m_1v_1 + m_2v_2 = (m_1 + m_2)V$. Not energy.' },
      { front: 'Equal masses, elastic, head-on. What happens?', back: 'They swap velocities. So they swap kinetic energies too.' },
      { front: 'What is the quick rule for elastic hits on a line?', back: 'They come apart as fast as they came together.' },
      { front: 'Two pucks meet at a right angle and stick. How do you find the total momentum?', back: 'Put the arrows tip to tail. The size is $\\sqrt{p_x^2 + p_y^2}$.' },
      { front: 'A ball hits a block, and both slide to a stop. What do you use?', back: 'Momentum for the hit. Then energy or forces for the slide.' },
    ] },
  ],
};
