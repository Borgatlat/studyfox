// AP Physics C: Mechanics free-response questions for Unit 2 (forces), written by StudyFox. Same shape and rules as frq.js, which
// lists them. 15 points each. tests/mech.test.js recomputes every number. [CHECK]: a physics teacher should read the guides before launch.
import { curve } from './figures.js';
const R = String.raw;
const fig = (kind, params, alt) => ({ kind, params, alt });
const row = (cells, tag = 'td') => `<tr><th scope="row">${cells[0]}</th>${cells.slice(1).map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;
const up = (len, label) => ({ deg: 90, len, label, cls: 'qf-acc2' }), dn = (len, label) => ({ deg: -90, len, label, cls: 'qf-neg' });

export const CART = { m: [0.02, 0.04, 0.06, 0.08, 0.10], a: [0.38, 0.80, 1.16, 1.59, 1.95] };        // hanging mass (kg), acceleration (m/s²)
export const PULL = { F: [4, 6, 8, 10, 12], a: [0.55, 1.50, 2.55, 3.50, 4.55] };                      // pull (N), acceleration (m/s²)
const gridA = { x: [0, 0.12, 0.02], y: [0, 2.5, 0.5], minor: 2, xl: 'm (kg)', yl: 'a (m/s²)', tall: 240 };
const gridP = { x: [0, 14, 2], y: [0, 5, 1], minor: 2, xl: 'F (N)', yl: 'a (m/s²)', tall: 240 };
const pullDots = PULL.F.map((F, i) => [F, PULL.a[i]]);

export const FORCE_FRQS = [
  // Unit 2 ------------------------------------------------------------------------------------------------------
  { id: 'mech-frq-washers', unit: 2, kind: 'Connected objects and data', title: 'Washers that pull a cart', mins: 20,
    stem: R`<p>A lab cart on a level track is tied to a small hanger by a light string. The string passes over a light pulley that turns freely, as shown. The cart rolls with so little friction that it can be ignored.</p>
<p>The cart starts out loaded with metal washers. Before each run, students move one washer from the cart to the hanger. So the <b>total</b> mass of cart, hanger and washers is always $M = 0.500$ kg. Let $m$ be the mass of the hanger with its washers. A motion sensor measures the acceleration $a$ of the cart.</p>`,
    figure: fig('pulley', { mode: 'table', l: 'cart', r: 'm' }, 'A cart on a level track, tied by a string over a pulley at the edge to a hanging mass m.'),
    parts: [
      { at: ['a', 'i'], draw: true, q: R`The system is let go and the cart is speeding up. Draw and label all the forces on the cart, and all the forces on the hanger. Draw longer arrows for larger forces.`,
        pts: [{ t: 'For the cart: the string pulling toward the pulley, and no other force along the track', a: 'The string pulls the cart forward with tension $T$. Friction is ignored, so nothing else acts along the track.' }, { t: 'For the cart: a normal force up and a weight down of equal length', a: 'The cart does not move up or down, so the two balance.' }, { t: 'For the hanger: a tension up that is shorter than the weight down', a: R`The hanger speeds up downward, so its weight $mg$ is larger than $T$.` }],
        figure: fig('fbd', { panels: [{ shape: 'dot', title: 'cart', cy: 104, forces: [up(48, 'N'), dn(48, '(M − m)g'), { deg: 0, len: 34, label: 'T', cls: 'qf-acc' }] }, { shape: 'dot', title: 'hanger', cy: 104, forces: [{ deg: 90, len: 34, label: 'T', cls: 'qf-acc' }, dn(54, 'mg')] }] }, 'The cart has equal normal force and weight arrows and a tension to the right. The hanger has a tension up that is shorter than its weight.'),
        note: 'Any clear names for the forces are fine. An extra force, such as "ma" or "force of motion," loses the point for that object.',
        slip: R`Drawing $T$ as long as $mg$ on the hanger. If they were equal, the hanger could not speed up.` },
      { at: ['a', 'ii'], q: R`Derive an expression for the acceleration $a$ of the cart. Write your answer in terms of $m$, $M$ and physical constants.`,
        pts: [{ t: 'For using the second law on both objects, or on the whole system', a: R`Cart: $T = (M - m)a$. Hanger: $mg - T = ma$.` }, { t: 'For combining them into a correct expression', a: R`Add the two equations and $T$ drops out: $mg = Ma$, so $a = \frac{mg}{M}$.` }],
        other: R`<b>Whole system.</b> The only outside force along the string is $mg$, and the mass that moves is $M$. So $mg = Ma$. This earns both points.`,
        slip: R`Dividing by the mass of the cart only. The hanger and its washers have to speed up too.` },
      { at: ['b'], lead: R`The students record these results.
<table><tbody>${row(['$m$ (kg)', ...CART.m.map((x) => x.toFixed(3))])}${row(['$a$ (m/s²)', ...CART.a.map((x) => x.toFixed(2))])}</tbody></table>`, draw: true,
        q: R`Plot $a$ on the vertical axis and $m$ on the horizontal axis. Name the axes with units, and draw one best-fit straight line.`,
        grid: fig('plot', { ...gridA, blank: true, curves: [], xl: ' ', yl: ' ' }, 'An empty grid to copy onto paper.'),
        pts: [{ t: 'For axes with names, units and an even scale', a: R`"$a$ (m/s²)" up and "$m$ (kg)" across.` }, { t: 'For the points in the right places and one straight line that follows them', a: 'All five points are plotted, with some on each side of the line.' }],
        figure: fig('plot', { ...gridA, curves: [{ pts: [[0, 0], [0.12, 2.352]] }], dots: CART.m.map((m, i) => [m, CART.a[i]]) }, 'Acceleration against hanging mass: five points close to a straight line from the origin to 2.35 m/s² at 0.12 kg.'),
        slip: 'Drawing the line from the first point to the last point only because they are the ends. Let the line follow the whole trend.' },
      { at: ['c'], q: R`Use your line to find a value for $g$. Show your work.`,
        pts: [{ t: 'For a slope found from two points on the line', a: R`Using $(0,\ 0)$ and $(0.12,\ 2.35)$ on the line: slope $= \frac{2.35}{0.12} = 19.6$ m/s² per kg.` }, { t: 'For a value of $g$ that matches the slope, with units', a: R`From part (a)(ii), $a = \frac{g}{M}m$, so the slope is $\frac{g}{M}$. Then $g = (19.6)(0.500) = 9.8\ \text{m/s}^2$.` }],
        note: R`Any $g$ from about $9.4$ to $10.2\ \text{m/s}^2$ that follows from your own slope is fine.`,
        slip: R`Giving the slope as $g$. The slope still has the total mass in it.` },
      { at: ['d'], q: R`Suppose the students had <b>added</b> new washers to the hanger instead of moving them from the cart. Would the graph of $a$ against $m$ still be a straight line? Justify your answer.`,
        pts: [{ t: 'For saying it would not be a straight line, with an attempt at a relevant reason', a: 'No.' }, { t: 'For connecting this to a total mass that changes', a: R`The cart now has a fixed mass $m_c$, so $a = \frac{mg}{m_c + m}$. The total mass grows along with $m$, so each new washer adds less acceleration. The graph curves and levels off.` }],
        slip: R`Saying "yes, because more weight gives more acceleration." It does give more, but not in equal steps.` },
      { at: ['e', 'i'], lead: R`Another group uses an old cart with sticky wheels. Their best-fit line has the same slope, but it crosses the horizontal axis at $m = 0.010$ kg instead of at the origin.`, q: R`What does this crossing point tell you about what happens with a hanging mass of less than $0.010$ kg?`,
        pts: [{ t: 'For saying that the cart does not speed up, because friction can balance the pull', a: 'The acceleration would be zero. The small weight on the string is not enough to beat the friction in the wheels.' }],
        slip: 'Saying the acceleration would be negative. Friction can stop the cart from moving, but it cannot push it backward from rest.' },
      { at: ['e', 'ii'], q: R`Find the size of the friction force on this cart while it moves.`,
        pts: [{ t: 'For a second law equation that includes friction', a: R`$mg - f = Ma$` }, { t: 'For using the crossing point, where $a = 0$, to get a value with units', a: R`At $a = 0$: $f = mg = (0.010)(9.8) = 0.098$ N.` }],
        slip: R`Answering $0.010$. That is a mass in kilograms, and a force is in newtons.` },
      { at: ['f'], q: R`In the first experiment, how does the tension in the string compare with $mg$ while the cart speeds up: greater than, less than, or equal? Justify your answer without numbers.`,
        pts: [{ t: 'For "less than," with a reason that uses the acceleration of the hanger', a: 'Less than. The hanger accelerates downward, so the net force on it points down. The downward weight must be larger than the upward tension.' }],
        slip: R`Saying "equal, because the string holds the hanger up." That is true only when the hanger is at rest or moves at a steady speed.` },
    ] },

  { id: 'mech-frq-lantern', unit: 2, kind: 'Differential equation', title: 'A paper lantern in still air', mins: 20,
    stem: R`<p>A paper lantern of mass $m$ is let go from rest at the top of a tall, closed hall with no wind. As it falls, the air pushes on it with a drag force of size $F_D = \beta v$, where $v$ is its speed and $\beta$ is a positive constant. Take down as the positive direction, and let $t = 0$ be the moment it is let go.</p>`,
    figure: fig('fbd', { shape: 'dot', cy: 86, forces: [{ deg: -90, len: 58, label: 'v', off: [28, -22], cls: 'qf-net' }] }, 'A falling lantern, drawn as a dot, with an arrow v pointing down.'),
    parts: [
      { at: ['a'], draw: true, q: 'Draw and label the forces on the lantern a short time after it is let go, while it is still speeding up. Draw longer arrows for larger forces.',
        pts: [{ t: 'For a weight down and a drag force up, with no other forces', a: R`$mg$ points down and $\beta v$ points up, against the motion.` }, { t: 'For a weight that is longer than the drag', a: 'It still speeds up downward, so the downward force is larger.' }],
        figure: fig('fbd', { shape: 'dot', cy: 92, forces: [dn(66, 'mg'), { deg: 90, len: 34, label: 'βv', cls: 'qf-acc' }] }, 'A long weight arrow down and a shorter drag arrow up.'),
        slip: 'Drawing an arrow for the velocity among the forces. Velocity is not a force.' },
      { at: ['b'], q: R`Write a differential equation that could be solved for the speed $v$ as a function of time. Use $m$, $\beta$, $v$, $t$ and physical constants. Do NOT solve it yet.`,
        pts: [{ t: 'For the correct net force, with opposite signs for weight and drag', a: R`$\sum F = mg - \beta v$` }, { t: R`For setting the net force equal to $m\frac{dv}{dt}$`, a: R`$mg - \beta v = m\frac{dv}{dt}$` }],
        slip: R`Leaving the answer as $mg - \beta v = ma$. It has to contain a derivative to be a differential equation for $v$.` },
      { at: ['c'], q: R`Find the terminal speed $v_T$ in terms of $m$, $\beta$ and physical constants.`,
        pts: [{ t: 'For setting the acceleration equal to zero and solving', a: R`$mg - \beta v_T = 0$, so $v_T = \frac{mg}{\beta}$.` }],
        slip: R`Setting $v = 0$. At terminal speed the acceleration is zero, not the speed.` },
      { at: ['d'], q: R`Solve your differential equation to show that $v(t) = v_T\left(1 - e^{-\beta t/m}\right)$. Show every step.`,
        pts: [{ t: 'For separating the variables', a: R`$\frac{dv}{mg - \beta v} = \frac{dt}{m}$` }, { t: 'For integrating the side with $v$ to a natural logarithm, with the correct factor', a: R`$-\frac{1}{\beta}\ln(mg - \beta v)$` }, { t: 'For correct limits, or a constant found from $v = 0$ at $t = 0$', a: R`$-\frac{1}{\beta}\ln\left(\frac{mg - \beta v}{mg}\right) = \frac{t}{m}$` }, { t: 'For the algebra that leads to the given result', a: R`$mg - \beta v = mg\,e^{-\beta t/m}$, so $v = \frac{mg}{\beta}\left(1 - e^{-\beta t/m}\right) = v_T\left(1 - e^{-\beta t/m}\right)$.` }],
        note: 'Showing that the given formula fits the differential equation, without solving it, earns at most 1 point.',
        slip: R`Losing the factor $-\frac{1}{\beta}$ when integrating. It comes from the $-\beta v$ inside the logarithm.` },
      { at: ['e'], draw: true, q: R`Sketch the acceleration $a$ of the lantern as a function of time $t$, starting at $t = 0$. Label the value of $a$ at $t = 0$.`,
        pts: [{ t: 'For a graph that starts at $g$, labeled', a: R`At $t = 0$ there is no speed and no drag, so $a = g$.` }, { t: 'For a curve that always falls and gets flatter', a: R`$a = \frac{dv}{dt} = g\,e^{-\beta t/m}$` }, { t: 'For a curve that gets close to zero but never crosses it', a: 'The acceleration fades to zero as the speed gets close to $v_T$.' }],
        figure: fig('sketches', { panels: [{ y: 'a', left: 60, pts: curve((t) => Math.exp(-1.3 * t), 0, 3.4, 26), range: [0, 1.05], levels: [[1, 'g']] }] }, 'Acceleration against time: a curve that starts at g, falls quickly at first and then fades toward zero.'),
        slip: 'Drawing a straight line down to zero. The drag grows quickly at first and slowly later, so the graph is a curve.' },
      { at: ['f'], q: R`After a long time $t_1$ the lantern has practically reached $v_T$. Is the distance it has fallen greater than, less than, or equal to $v_Tt_1$? Justify your answer.`,
        pts: [{ t: 'For "less than," with an attempt at a relevant reason', a: 'Less than.' }, { t: 'For a correct justification', a: R`The distance is the area under the graph of speed against time. The lantern was slower than $v_T$ the whole way, so that area is smaller than the rectangle $v_Tt_1$.` }],
        slip: R`Saying "equal, because it moves at $v_T$." It has that speed only at the end, not during the first part of the fall.` },
      { at: ['g'], q: R`A second lantern has the same size and shape, so $\beta$ is the same, but twice the mass. Both are let go from rest. How do their accelerations compare <b>just after</b> they are let go? Explain briefly.`,
        pts: [{ t: 'For saying they are equal, with a correct reason', a: R`They are equal. Just after release the speed is zero, so there is no drag on either one. Both accelerate at $g$. Only later does the heavier one pull ahead.` }],
        slip: 'Saying the heavier one speeds up more right away. That is true only once there is some drag.' },
    ] },

  { id: 'mech-frq-sled', unit: 2, kind: 'Mass and friction from a graph', title: 'Pulling a block of unknown mass', mins: 20,
    stem: R`<p>A student wants to find the mass $m$ of a wooden block without a scale. The block lies on a rough, level table. The student pulls it with a level string that has a force sensor, as shown. In each run the pull $F$ is constant, and a motion sensor measures the acceleration $a$ of the sliding block. The coefficient of kinetic friction between block and table is $\mu_k$.</p>`,
    figure: fig('fbd', { shape: 'box', ground: true, cy: 104, forces: [{ deg: 0, len: 78, label: 'F', cls: 'qf-acc' }] }, 'A block on a level table pulled to the right by a force F.'),
    parts: [
      { at: ['a'], draw: true, q: 'Draw and label all the forces on the block while it slides to the right and speeds up. Draw longer arrows for larger forces.',
        pts: [{ t: 'For a normal force up and a weight down of equal length', a: R`The block stays on the table, so $N = mg$.` }, { t: 'For a pull to the right and friction to the left', a: R`$F$ points right. Friction points left, against the sliding.` }, { t: 'For a pull that is longer than the friction, and no extra forces', a: 'It speeds up to the right, so the net force points right.' }],
        figure: fig('fbd', { ground: true, cy: 104, forces: [up(48, 'N'), dn(48, 'mg'), { deg: 0, len: 74, label: 'F', cls: 'qf-acc' }, { deg: 180, len: 36, label: 'f', cls: 'qf-pos' }] }, 'Four arrows: equal normal force and weight, a long pull to the right, and a shorter friction force to the left.'),
        slip: 'Making friction as long as the pull. That would mean a steady speed.' },
      { at: ['b'], q: R`Derive an expression for the acceleration $a$ of the block. Write your answer in terms of $F$, $m$, $\mu_k$ and physical constants.`,
        pts: [{ t: 'For using the second law along the table with pull and friction', a: R`$F - f = ma$` }, { t: R`For putting in $f = \mu_kmg$ and solving for $a$`, a: R`$a = \frac{F - \mu_kmg}{m} = \frac{1}{m}F - \mu_kg$` }],
        slip: R`Cancelling $m$ in the first term too. Only the friction term loses its $m$.` },
      { at: ['c', 'i'], lead: 'The student plots the results and draws a best-fit line, as shown.',
        q: R`Use the line to find the mass of the block.`,
        grid: fig('plot', { ...gridP, y: [-2, 5, 1], curves: [{ pts: [[0, -1.47], [12.8, 4.93]] }], dots: pullDots }, 'Acceleration against pull. Five points lie close to a straight line that crosses the vertical axis near minus 1.5 m/s² and the horizontal axis near 3 N, and reaches 4.5 m/s² at 12 N.'),
        pts: [{ t: 'For a slope found from two points on the line', a: R`Using $(3.0,\ 0)$ and $(12,\ 4.5)$ on the line: slope $= \frac{4.5 - 0}{12 - 3.0} = 0.50$ (m/s²) per N.` }, { t: R`For using slope $= \frac{1}{m}$ to get a mass with units`, a: R`$m = \frac{1}{0.50} = 2.0$ kg` }],
        note: R`Any mass from $1.9$ to $2.1$ kg that follows from your own slope is fine.`,
        slip: R`Dividing one value of $F$ by its $a$. That ignores friction, and it gives a different "mass" for every point.` },
      { at: ['c', 'ii'], q: R`Use the line to find $\mu_k$.`,
        pts: [{ t: 'For connecting one of the crossing points to friction', a: R`Where the line crosses the vertical axis, $F = 0$ and $a = -\mu_kg$. The graph shows about $-1.5\ \text{m/s}^2$.` }, { t: 'For a correct value with no units', a: R`$\mu_k = \frac{1.5}{9.8} = 0.15$` }],
        other: R`<b>Use the horizontal axis.</b> 1 point for saying that at $a = 0$ the pull equals the friction, $3.0$ N. 1 point for $\mu_k = \frac{3.0}{(2.0)(9.8)} = 0.15$.`,
        slip: R`Giving $1.5$ as the coefficient. That is an acceleration, so it still has to be divided by $g$.` },
      { at: ['d'], q: R`The student lets the block come to rest and then pulls with only $2.0$ N. The block does not move. Find the friction force on it now, and say what this tells you about the coefficient of <b>static</b> friction $\mu_s$.`,
        pts: [{ t: 'For a friction force of $2.0$ N', a: R`The block stays at rest, so the forces balance and friction is $2.0$ N.` }, { t: 'For a correct statement about $\\mu_s$', a: R`Friction is at most $\mu_sN$, so $\mu_s \ge \frac{2.0}{(2.0)(9.8)} = 0.10$. One run like this gives only a lower limit, not the exact value.` }],
        slip: R`Using $\mu_kmg = 2.9$ N. That is for a sliding block. It would mean friction beats the pull and drags the block backward.` },
      { at: ['e'], q: R`Now the string is held at an angle $\theta$ <b>above</b> level, with the same size of pull $F$, and the block slides along the table. Derive an expression for its acceleration in terms of $F$, $m$, $\mu_k$, $\theta$ and physical constants.`,
        pts: [{ t: R`For using $F\cos\theta$ along the table`, a: R`$F\cos\theta - f = ma$` }, { t: 'For a normal force that is smaller than the weight', a: R`$N + F\sin\theta - mg = 0$, so $N = mg - F\sin\theta$.` }, { t: 'For a correct final expression', a: R`$a = \frac{F\cos\theta - \mu_k(mg - F\sin\theta)}{m}$` }],
        slip: R`Keeping $N = mg$. The string now holds up part of the weight.` },
      { at: ['f'], q: R`The student says, "Tilting the string always makes the block speed up less, because some of the pull is wasted upward." Use $F = 10$ N and $\theta = 10°$, with your values of $m$ and $\mu_k$, to test this claim.`,
        pts: [{ t: 'For comparing the two accelerations and rejecting the claim', a: R`Level: $a = \frac{10 - 2.94}{2.0} = 3.53\ \text{m/s}^2$. Tilted: $a = \frac{9.85 - 0.15(19.6 - 1.74)}{2.0} = 3.58\ \text{m/s}^2$. The tilted pull is slightly better, so the claim is wrong. The upward part is not wasted, because it lowers the friction.` }],
        note: 'Numbers that come from your own mass and coefficient are fine, if the comparison matches them.',
        slip: 'Looking only at the smaller forward part. The friction gets smaller too.' },
    ] },
];
