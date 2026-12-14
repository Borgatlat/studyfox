// AP Physics C: Mechanics free-response questions for Unit 4 (momentum), written by StudyFox. Same shape and rules as frq.js, which
// lists them. 15 points each. tests/mech.test.js recomputes every number. [CHECK]: a physics teacher should read the guides before launch.
import { curve } from './figures.js';
const R = String.raw;
const fig = (kind, params, alt) => ({ kind, params, alt });

export const PUSH = (t) => 3000 * t - 75000 * t * t;                                   // newtons, t in seconds, 0 to 0.040 s
export const CART_V = (t) => -1.2 + (1500 * t * t - 25000 * t ** 3) / 0.4;             // m/s, the 0.40 kg cart during the push
const axesF = { x: [0, 0.04, 0.01], y: [0, 40, 10], xl: 't (s)', yl: 'F (N)', tall: 220 };
const K = (v, t = 'K') => [t, v, 'qf-net'], LOST = (v, t = 'lost') => [t, v, 'qf-pos'];

export const MOMENTUM_FRQS = [
  { id: 'mech-frq-bumper', unit: 4, kind: 'Impulse from a force function', title: 'A cart meets a springy bumper', mins: 20,
    stem: R`<p>A $0.40$ kg cart rolls along a smooth, level track toward a bumper that is screwed to the end of the track. A sensor inside the bumper records how hard the bumper pushes on the cart. The push starts at $t = 0$ and ends at $t = 0.040$ s. In between, it follows the function</p>
<p class="lb-eq">$\displaystyle F(t) = 3000\,t - 75\,000\,t^2$</p>
<p>with $F$ in newtons and $t$ in seconds. The graph shows this function. Before the push, the cart moves toward the bumper at $1.2$ m/s. Let the direction <b>away</b> from the bumper be positive.</p>`,
    figure: fig('plot', { ...axesF, curves: [{ pts: curve(PUSH, 0, 0.04, 40) }] }, 'The push against time. It rises from zero to a peak of 30 N at 0.020 s and comes back to zero at 0.040 s.'),
    parts: [
      { at: ['a'], q: 'Use calculus to find the impulse that the bumper gives to the cart.',
        pts: [{ t: 'For an integral of the push over time, with correct limits', a: R`$J = \int_0^{0.040} (3000t - 75\,000t^2)\,dt$` }, { t: 'For a correct answer with units', a: R`$J = \left[1500t^2 - 25\,000t^3\right]_0^{0.040} = 2.4 - 1.6 = 0.80$ N·s` }],
        slip: R`Multiplying the peak of $30$ N by $0.040$ s. That would be a push that stays at its peak the whole time.` },
      { at: ['b'], q: 'Find the velocity of the cart just after it leaves the bumper. Say which way it moves.',
        pts: [{ t: 'For setting the impulse equal to the change in momentum', a: R`$J = mv_f - mv_i$` }, { t: 'For giving the starting velocity a sign opposite to that of the impulse', a: R`$v_i = -1.2$ m/s, so $0.80 = (0.40)v_f - (0.40)(-1.2)$.` }, { t: 'For a correct velocity with its direction', a: R`$v_f = \frac{0.80 - 0.48}{0.40} = +0.80$ m/s, away from the bumper.` }],
        note: 'A velocity that follows correctly from your own impulse in part (a) earns all three points.',
        slip: R`Using $+1.2$ m/s. The cart would then leave faster than it came, at $3.2$ m/s. Part of the push is used up just to stop the cart.` },
      { at: ['c'], draw: true, q: R`Sketch the velocity of the cart as a function of time from $t = 0$ to $t = 0.040$ s. Label the first and the last value.`,
        pts: [{ t: 'For a graph that starts at the negative value and ends at the positive one', a: R`It goes from $-1.2$ m/s to $+0.80$ m/s.` }, { t: 'For a curve that rises all the time', a: 'The push is never negative, so the velocity never drops.' }, { t: 'For a curve that is steepest in the middle and level at both ends', a: R`The slope is the acceleration, $\frac{F}{m}$. It is greatest at $t = 0.020$ s and zero at both ends.` }],
        figure: fig('plot', { x: [0, 0.04, 0.01], y: [-1.6, 1.6, 0.8], xl: 't (s)', yl: 'v (m/s)', curves: [{ pts: curve(CART_V, 0, 0.04, 40), cls: 'qf-net' }], dots: [[0, -1.2], [0.04, 0.8]], tall: 220 }, 'Velocity against time: an S-shaped curve that starts level at minus 1.2 m/s, is steepest in the middle, and ends level at plus 0.80 m/s.'),
        slip: 'Drawing a straight line. A straight line means a constant push, and this push rises and falls.' },
      { at: ['d'], q: 'What fraction of the kinetic energy of the cart is lost in this collision?',
        pts: [{ t: 'For comparing the kinetic energies before and after', a: R`$\frac{K_f}{K_i} = \frac{v_f^2}{v_i^2} = \frac{(0.80)^2}{(1.2)^2} = 0.44$` }, { t: 'For subtracting from the whole', a: R`The lost part is $1 - 0.44 = 0.56$. In joules, $0.16$ J of $0.288$ J are lost.` }],
        slip: R`Comparing the speeds without squaring them. That gives $0.33$, which is the fraction of the speed, not of the energy.` },
      { at: ['e'], lead: R`A student says: "The greatest push is $30$ N, so the average push over the $0.040$ s is $15$ N."`, q: 'Find the true average push, and explain why the student is wrong.',
        pts: [{ t: 'For a correct average, from the impulse divided by the time', a: R`$F_{avg} = \frac{J}{\Delta t} = \frac{0.80}{0.040} = 20$ N` }, { t: 'For an explanation that uses the shape of the graph', a: R`Half of the peak is right for a triangle with straight sides. This curve bulges out above such a triangle, so its area and its average are bigger.` }],
        slip: 'Taking the average of only the first and the greatest value. An average over time needs every moment, which means the area.' },
      { at: ['f'], lead: R`The springy bumper is swapped for a lump of clay. The same cart comes in at $1.2$ m/s again and sticks to the clay. It takes $0.040$ s to stop.`, q: 'Is the average push of the clay greater than, less than, or equal to the average push of the springy bumper? Justify your answer.',
        pts: [{ t: 'For "less than," with an attempt at a relevant reason', a: 'Less than.' }, { t: 'For a comparison of the changes in momentum over the same time', a: R`The clay only stops the cart: $\Delta p = (0.40)(1.2) = 0.48$ kg·m/s. The bumper also sends it back: $0.80$ kg·m/s. The times are equal, so the smaller change needs the smaller push, $12$ N.` }],
        slip: 'Saying "greater, because the cart stops completely." Stopping is the smaller change. Turning around is stopping and more.' },
      { at: ['g'], q: 'During the push, is the momentum of the cart by itself conserved? Explain briefly.',
        pts: [{ t: 'For "no," with a reason that names the outside push', a: R`No. The bumper is not part of the system "cart," and it puts a net outside force on the cart. So the momentum of the cart changes, from $-0.48$ to $+0.32$ kg·m/s.` }],
        slip: 'Saying "yes, momentum is always conserved." That holds only if no net force comes from outside the system you chose.' },
    ] },

  { id: 'mech-frq-swing', unit: 4, kind: 'Swing, hit and fly', title: 'A ball knocks a block off a table', mins: 20,
    stem: R`<p>A small ball of mass $m$ hangs on a light string of length $L$. It is pulled to the side until the string is level, as shown, and let go from rest. At the lowest point of its swing, the ball hits a small block of mass $3m$ that rests at the edge of a table of height $H$. The hit is head-on and <b>elastic</b>.</p>
<p>The block leaves the table at once and lands on the floor, a level distance $d$ from the edge. Air does not matter.</p>`,
    figure: fig('swing', { m: 'm', M: '3m', L: 'L', h: 'H', d: 'd' }, 'A ball on a level string of length L, next to its path down to a block of mass 3m at the edge of a table of height H. The block then flies off and lands at distance d from the table.'),
    parts: [
      { at: ['a'], lead: R`Write your answers to parts (a) to (d) in terms of $m$, $L$, $H$ and physical constants.`, q: 'Derive an expression for the speed of the ball just before it hits the block.',
        pts: [{ t: 'For trading the lost height $L$ for kinetic energy', a: R`$mgL = \frac{1}{2}mv^2$` }, { t: 'For the right speed in terms of $g$ and $L$', a: R`$v = \sqrt{2gL}$` }],
        slip: R`Using free-fall formulas with a time. The path is a circle, so the acceleration is not constant. Energy does not care about the path.` },
      { at: ['b'], q: 'Derive an expression for the tension in the string just before the hit.',
        pts: [{ t: 'For tension minus weight as the pull toward the center', a: R`$T - mg = \frac{mv^2}{L}$` }, { t: 'For a tension of three times the weight', a: R`$T = mg + \frac{m(2gL)}{L} = 3mg$` }],
        slip: R`Writing $T = mg$ because the ball moves level at that moment. It still curves upward, so there must be a net force up.` },
      { at: ['c'], q: 'Derive an expression for the speed of the block just after the hit.',
        pts: [{ t: 'For keeping the total momentum of ball and block the same', a: R`$mv = mv_1 + 3mv_2$` }, { t: 'For a second rule that fits an elastic hit', a: R`$v_2 - v_1 = v$: they come apart as fast as they came together. ($\frac{1}{2}mv^2 = \frac{1}{2}mv_1^2 + \frac{1}{2}(3m)v_2^2$ is fine too.)` }, { t: 'For solving the pair of equations for the block', a: R`Put $v_1 = v_2 - v$ into the first one: $v = v_2 - v + 3v_2$, so $v_2 = \frac{v}{2} = \sqrt{\frac{gL}{2}}$.` }],
        note: 'An answer that follows correctly from your own speed in part (a) earns the last point.',
        slip: R`Using only momentum with $v_1 = 0$. Nothing says that the ball stops. That happens only if the masses are equal.` },
      { at: ['d'], q: R`Derive an expression for the distance $d$. Simplify it as far as you can.`,
        pts: [{ t: 'For the time of the fall, from the height of the table', a: R`$H = \frac{1}{2}gt^2$, so $t = \sqrt{\frac{2H}{g}}$.` }, { t: 'For using a constant level velocity during the fall', a: R`$d = v_2t$` }, { t: 'For multiplying both and canceling $g$', a: R`$d = \sqrt{\frac{gL}{2}}\sqrt{\frac{2H}{g}} = \sqrt{LH}$` }],
        slip: R`Adding the level speed to the falling speed. The two directions do not mix. They only share the time.` },
      { at: ['e'], q: R`After the hit, the ball swings back. Derive an expression for the greatest height it reaches above its lowest point, in terms of $L$.`,
        pts: [{ t: 'For the speed of the ball just after the hit', a: R`$v_1 = v_2 - v = -\frac{v}{2}$. It moves back at half of its speed.` }, { t: 'For turning that speed back into a height', a: R`$\frac{1}{2}m\left(\frac{v}{2}\right)^2 = mgh$, so $h = \frac{v^2}{8g} = \frac{L}{4}$.` }],
        slip: R`Answering $\frac{L}{2}$, because the speed is half. The height goes with the square of the speed.` },
      { at: ['f'], lead: 'The block gets a soft pad. In a new try from the same starting point, the ball stops dead when it hits the pad, and the block flies off.', q: 'Does the block now land farther from the table, closer to it, or at the same spot? Justify your answer.',
        pts: [{ t: 'For "closer," with an attempt at a relevant reason', a: 'Closer.' }, { t: 'For a comparison of the speeds of the block that uses momentum', a: R`Now $mv = 3mv_2$, so $v_2 = \frac{v}{3}$. Before, it was $\frac{v}{2}$. The time of the fall is the same, so the block does not get as far. When the ball bounces back, it pushes longer or harder and gives more momentum.` }],
        slip: 'Saying "farther, because the ball gives away all of its momentum." A ball that bounces back gives even more than all: it ends with momentum the other way.' },
      { at: ['g'], q: R`With the elastic setup again, students change the string length $L$ and measure $d$. What should they put on the two axes to get a straight line, and what is its slope?`,
        pts: [{ t: 'For two correct quantities and the matching slope', a: R`$d^2 = HL$. So graph $d^2$ against $L$. The line goes through zero, and its slope is the height $H$ of the table.` }],
        note: R`$d$ against $\sqrt{L}$, with slope $\sqrt{H}$, earns the point as well.`,
        slip: R`Graphing $d$ against $L$. That gives a curve, because $d$ goes with the square root.` },
    ] },

  { id: 'mech-frq-dart', unit: 4, kind: 'Fixed block, then a free one', title: 'A dart digs into a foam block', mins: 20,
    stem: R`<p>A steel dart of mass $0.10$ kg flies level at $12$ m/s into a block of hard foam. While the dart digs in, the foam pushes back on it with a <b>constant</b> force $F$.</p>
<p><b>Test 1.</b> The block is clamped to the table. The dart comes to rest after it has gone $0.060$ m into the foam, as shown.</p>
<p>The dart moves in a straight line, and gravity has no effect on these short motions.</p>`,
    figure: fig('pierce', { way: 'fixed', v: '12 m/s', m: '0.10 kg', stop: 0.7, d: '0.060 m' }, 'A dart of 0.10 kg flies at 12 m/s toward a clamped block. It stops 0.060 m inside the block.'),
    parts: [
      { at: ['a'], q: R`Find the size of the force $F$.`,
        pts: [{ t: 'For setting the work of the foam equal to the kinetic energy of the dart', a: R`$Fd = \frac{1}{2}mv^2 = \frac{1}{2}(0.10)(12)^2 = 7.2$ J` }, { t: 'For a correct force with units', a: R`$F = \frac{7.2}{0.060} = 120$ N` }],
        other: R`<b>Constant acceleration.</b> 1 point for $a = \frac{v^2}{2d} = 1200\ \text{m/s}^2$. 1 point for $F = ma = 120$ N.`,
        slip: R`Dividing the momentum by the distance. Momentum goes with time, and energy goes with distance.` },
      { at: ['b'], q: 'Find the time that the dart needs to stop in Test 1.',
        pts: [{ t: 'For setting force times time equal to the change in momentum', a: R`$F\Delta t = mv = (0.10)(12) = 1.2$ kg·m/s` }, { t: 'For a correct time with units', a: R`$\Delta t = \frac{1.2}{120} = 0.010$ s` }],
        slip: R`Using $\frac{0.060}{12} = 0.0050$ s. The dart slows down the whole way, so its average speed is only $6$ m/s.` },
      { at: ['c', 'i'], lead: R`<b>Test 2.</b> The clamp is taken off. The foam block, of mass $0.50$ kg, now rests on a table without friction. The same dart hits it at $12$ m/s, digs in, and gets stuck.`, q: 'Find the speed of the block with the dart in it, once they move together.',
        pts: [{ t: 'For a conservation of momentum equation for a sticking collision', a: R`$(0.10)(12) = (0.10 + 0.50)V$` }, { t: 'For a correct speed', a: R`$V = 2.0$ m/s` }],
        slip: R`Using $\frac{1}{2}mv^2 = \frac{1}{2}(m + M)V^2$. That gives $4.9$ m/s. Some of the kinetic energy heats and breaks the foam.` },
      { at: ['c', 'ii'], q: 'Find how far into the block the dart goes this time. The foam pushes with the same force as before.',
        pts: [{ t: 'For the kinetic energy that is lost', a: R`$7.2 - \frac{1}{2}(0.60)(2.0)^2 = 7.2 - 1.2 = 6.0$ J` }, { t: 'For setting the lost energy equal to the force times the depth', a: R`The lost energy is spent on digging: $F d_2 = 6.0$ J.` }, { t: 'For a correct depth, smaller than in Test 1', a: R`$d_2 = \frac{6.0}{120} = 0.050$ m` }],
        slip: R`Using all of the $7.2$ J again. The dart still moves at the end, together with the block, so $1.2$ J are not used for digging.` },
      { at: ['d'], q: 'Find how far the block slides while the dart digs in.',
        pts: [{ t: 'For using work and energy, or force and time, on the block alone', a: R`The dart pushes the block forward with $120$ N: $Fx = \frac{1}{2}MV^2 = \frac{1}{2}(0.50)(2.0)^2 = 1.0$ J.` }, { t: 'For a correct distance', a: R`$x = \frac{1.0}{120} = 0.0083$ m, or $8.3$ mm.` }],
        slip: R`Saying that the block does not move until the dart has stopped. The push starts right away, and so does the block.` },
      { at: ['e'], draw: true, q: 'For Test 2, sketch the velocity of the dart and the velocity of the block against time on the same axes. Start when the dart touches the foam, and go on for a while after they move together.',
        pts: [{ t: 'For two straight lines, one falling from 12 m/s and one rising from zero', a: 'The force is constant, so both accelerations are constant. The dart slows down, and the block speeds up.' }, { t: 'For lines that meet at one time and then stay level together', a: R`They meet at $2.0$ m/s, after $\frac{(0.10)(12 - 2.0)}{120} = 0.0083$ s. After that, both lie on one level line.` }],
        figure: fig('plot', { x: [0, 0.016, 0.004], y: [0, 12, 4], xl: 't (s)', yl: 'v (m/s)', curves: [{ pts: [[0, 12], [1 / 120, 2], [0.016, 2]], cls: 'qf-net' }, { pts: [[0, 0], [1 / 120, 2], [0.016, 2]], cls: 'qf-acc' }], marks: [[0.004, 7.2, 'dart', 'start'], [0.004, 0.96, 'block', 'start']], tall: 220 }, 'Two straight lines. The dart drops from 12 m/s and the block rises from zero. They meet at 2 m/s after 0.0083 s and then stay level.'),
        slip: 'Letting the dart drop to zero. In Test 2 it never stops. It ends up at the same speed as the block.' },
      { at: ['f'], lead: R`A student says: "The dart loses the same kinetic energy in both tests, because it is the same dart and the same foam."`, q: 'Is the student right? Justify your answer without a new calculation of the depth.',
        pts: [{ t: 'For "no," with an attempt at a relevant reason', a: 'No.' }, { t: 'For a reason that compares the motion of the dart at the end of each test', a: R`In Test 1 the dart ends at rest, so it loses all $7.2$ J. In Test 2 it still moves at $2.0$ m/s and keeps $\frac{1}{2}(0.10)(2.0)^2 = 0.20$ J. So it loses less, $7.0$ J. Of this, $6.0$ J heat the foam and $1.0$ J goes to the block.` }],
        figure: fig('bars', { panels: [{ title: 'Test 1', bars: [LOST(0.9, 'heat')] }, { title: 'Test 2', bars: [LOST(0.75, 'heat'), ['block', 0.125, 'qf-acc'], K(0.025, 'dart')] }] }, 'Where the 7.2 J end up. In Test 1 all of it becomes heat. In Test 2 a little less becomes heat, and the block and the dart keep a small part.'),
        slip: 'Agreeing because the force is the same. The same force acts in both tests, but not over the same distance.' },
    ] },
];
