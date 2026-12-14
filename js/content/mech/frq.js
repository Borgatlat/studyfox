// AP Physics C: Mechanics free-response questions, written by StudyFox. Each has 15 points and a point-by-point scoring
// guide in the style of the older 15-point exam questions (docs/courses/AP_PHYSICS_C_MECH.md). No exam text is copied.
// Shape: { id, unit, kind, title, mins, stem, figure, parts: [part] }. A part is one box to answer:
//   at: ['a', 'i']   its letter, and roman numeral if the letter has several
//   lead: html shown above it (new information); q: the question; draw: true if the answer is a drawing; grid: a figure to copy
//   pts: [{ t: what earns the point, a: the model answer's line }]; figure: a drawing in the guide
//   note: how graders treat borderline answers; other: another method that earns the same points; slip: a common mistake
// tests/mech-frq.test.js recomputes every number. [CHECK]: a physics teacher should read the guides before launch.
import { curve } from './figures.js';
import { FORCE_FRQS } from './frq-forces.js';
import { ENERGY_FRQS } from './frq-energy.js';
import { MOMENTUM_FRQS } from './frq-momentum.js';
import { ROTATION_FRQS } from './frq-rotation.js';
import { SYSTEM_FRQS } from './frq-systems.js';
const R = String.raw;
const fig = (kind, params, alt) => ({ kind, params, alt });

const puckUp = (t) => 6 * t - 3 * t * t;             // x for the sketch: up and back on smooth ice
const V = (t) => 2.4 * Math.exp(-0.5 * t);           // the boat's velocity
export const DROP = { h: [0.40, 0.80, 1.20, 1.60, 2.00], t: [0.29, 0.40, 0.50, 0.57, 0.64] };
const T2 = DROP.t.map((t) => +(t * t).toFixed(3));
const row = (cells, tag = 'td') => `<tr><th scope="row">${cells[0]}</th>${cells.slice(1).map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;

export const MECH_FRQS = [
  // Unit 1 ------------------------------------------------------------------------------------------------------
  { id: 'mech-frq-puck', unit: 1, kind: 'Derive and sketch', title: 'A puck shot up an icy hill', mins: 20,
    stem: R`<p>At time $t = 0$, a hockey puck is shot straight up a smooth, icy hill with speed $v_0$, as shown. The hill makes an angle $\theta$ with the horizontal. Let $x = 0$ be the spot where the puck starts, and let $+x$ point up the hill. A flag stands a distance $L$ up the hill from the start.</p>
<p>The ice has no friction. While the puck is on the hill, its acceleration always points down the hill and has size $g\sin\theta$.</p>`,
    figure: fig('slope', { deg: 24, at: 0.1, v: 'v_0', L: 'L', end: 'flag', axis: true }, 'A hill at angle theta. A puck near the bottom moves up the slope with speed v0. A flag is a distance L farther up the slope. The +x direction points up the slope.'),
    parts: [
      { at: ['a', 'i'], lead: R`Derive an expression for each quantity below while the puck is on the hill. Write your answers in terms of $v_0$, $\theta$, $t$ and physical constants.`, q: R`The puck's acceleration $a$`,
        pts: [{ t: 'For an acceleration with the correct size and a negative sign', a: R`$+x$ points up the hill and the acceleration points down it, so $a = -g\sin\theta$.` }],
        slip: R`Leaving out the minus sign. The sign comes from the direction you chose as positive, not from whether the puck speeds up or slows down.` },
      { at: ['a', 'ii'], q: R`The puck's velocity $v$ as a function of $t$`,
        pts: [{ t: 'For integrating the acceleration, or starting from $v = v_0 + at$', a: R`$v = v_0 + \int_0^t a\,dt'$` }, { t: 'For putting in $+v_0$ and your acceleration from part (a)(i), signs included', a: R`$v = v_0 - (g\sin\theta)\,t$` }],
        note: 'An answer that correctly uses a wrong acceleration from part (a)(i) earns both points.',
        slip: R`Writing $v = (g\sin\theta)\,t$. That is for something released from rest.` },
      { at: ['a', 'iii'], q: R`The puck's position $x$ as a function of $t$`,
        pts: [{ t: 'For a position that is the integral of the velocity in part (a)(ii), with $x = 0$ at $t = 0$', a: R`$x = \int_0^t v\,dt' = v_0t - \tfrac{1}{2}(g\sin\theta)\,t^2$` }],
        slip: R`Multiplying $v$ by $t$. That only works when the velocity is constant.` },
      { at: ['b'], q: R`Derive an expression for the smallest launch speed $v_0$ that lets the puck reach the flag. Write your answer in terms of $L$, $\theta$ and physical constants.`,
        pts: [{ t: 'For setting the velocity equal to zero at the flag', a: R`With the smallest speed, the puck just stops at the flag: $v = 0$ at $x = L$.` }, { t: 'For an equation that uses $L$ and your acceleration, solved for $v_0$', a: R`$v^2 = v_0^2 + 2a(x - x_0)$ gives $0 = v_0^2 - 2(g\sin\theta)L$, so $v_0 = \sqrt{2gL\sin\theta}$.` }],
        other: R`<b>Energy.</b> 1 point for setting the starting kinetic energy equal to the gain in gravitational potential energy, $\frac{1}{2}mv_0^2 = mgh$. 1 point for $h = L\sin\theta$.`,
        slip: R`Using $h = L$. The flag is a distance $L$ <b>along</b> the hill, so it is only $L\sin\theta$ higher.` },
      { at: ['c'], draw: true, q: R`The puck stops before it reaches the flag, then slides back to where it started. Sketch graphs of $x$, $v$ and $a$ as functions of $t$, from $t = 0$ until the puck is back at $x = 0$. Line up the three time axes.`,
        pts: [{ t: 'For $x$ drawn as an upside-down parabola that starts and ends on the $t$-axis', a: R`$x$ rises, levels off at the highest point, and falls back to zero.` }, { t: 'For $v$ drawn as one straight line that starts positive and ends negative', a: R`$v$ falls at a steady rate from $+v_0$ to $-v_0$.` }, { t: 'For $a$ drawn flat and below the axis for the whole trip', a: R`$a$ is the same negative number the whole time, even at the top.` }, { t: 'For graphs that match: $v = 0$ exactly where $x$ peaks', a: R`The highest point of $x$ and the zero of $v$ happen at the same time, halfway through the trip.` }],
        figure: fig('sketches', { panels: [{ y: 'x', pts: curve(puckUp, 0, 2, 16) }, { y: 'v', pts: [[0, 6], [2, -6]], range: [-6.6, 6.6], levels: [[6, 'v₀'], [-6, '−v₀']] }, { y: 'a', pts: [[0, -6], [2, -6]], range: [-9, 6.6] }], at: [[1, 'top']] }, 'Position is an upside-down parabola. Velocity is a straight line from plus v0 to minus v0, crossing zero at the top. Acceleration is a flat negative line.'),
        note: 'If your signs in part (a) are all flipped, three upside-down graphs that match them earn full credit.',
        slip: R`Drawing $a = 0$ at the top. The velocity is zero there for an instant, but it is still changing.` },
      { at: ['d'], q: R`A student says, "Gravity slows the puck on the way up, so it must come back to the start slower than $v_0$." Is the student correct? Justify your answer.`,
        pts: [{ t: 'For saying the student is not correct, with an attempt at a relevant reason', a: 'The student is not correct. The puck comes back with speed $v_0$.' }, { t: 'For a correct justification', a: R`The acceleration has the same size going up and coming down, and so does the distance. From $v^2 = v_0^2 + 2a(x - x_0)$ with $x = x_0$, $v^2 = v_0^2$. The puck gains back on the way down exactly the speed it lost on the way up.` }],
        note: 'The right choice with no reason earns no points.',
        slip: 'Stopping at "gravity slows it down." Gravity also speeds it up on the way back.' },
      { at: ['e'], draw: true, lead: R`The experiment is repeated on rougher ice with $v_0 = 6.0$ m/s. Now the acceleration still points down the hill the whole time, but its size is $6.0\ \text{m/s}^2$ while the puck slides up and only $2.0\ \text{m/s}^2$ while it slides back down.`, q: R`Sketch the velocity $v$ as a function of $t$ from launch until the puck is back at the start.`,
        pts: [{ t: 'For two straight pieces that meet on the $t$-axis', a: R`Going up, $v = 6.0 - 6.0t$, which reaches zero at $t = 1.0$ s.` }, { t: 'For both pieces sloping down, the first one more steeply', a: R`Coming down, $v = -2.0(t - 1.0)$. The slope is still negative but only one third as steep.` }, { t: 'For reaching $v = 0$ before the halfway time and ending slower than $v_0$', a: R`The puck climbs $\frac{(6.0)^2}{2(6.0)} = 3.0$ m. Sliding back, $3.0 = \frac{1}{2}(2.0)t^2$ gives $1.7$ s, so the trip ends at $2.7$ s. The speed then is $(2.0)(1.7) = 3.5$ m/s.` }],
        figure: fig('plot', { x: [0, 3, 1], y: [-6, 6, 2], xl: 't (s)', yl: 'v (m/s)', curves: [{ pts: [[0, 6], [1, 0], [2.732, -3.464]] }], marks: [[1, 0, 'top', 'start'], [2.732, -3.464, 'back', 'middle']] }, 'Velocity falls in a straight line from 6 m/s to zero at 1.0 s, then falls less steeply to about minus 3.5 m/s at 2.7 s.'),
        note: 'Numbers are not required. A sketch with the right shape earns full credit.',
        slip: R`Making the second segment slope upward. The puck speeds up as it slides back, but in the <b>negative</b> direction, so $v$ keeps falling.` },
    ] },

  { id: 'mech-frq-freefall', unit: 1, kind: 'Experiment and data', title: 'Timing a fall with a phone', mins: 20,
    stem: R`<p>A class wants to measure $g$ using a phone as a stopwatch. A steel ball hangs from a clamp a height $h$ above a metal tray, as shown. The clamp clicks when it lets the ball go, and the ball bangs when it hits the tray. The phone's app starts timing at the click and stops at the bang.</p>`,
    figure: fig('fall-timer', { h: 'h', ball: 'steel ball', tray: 'metal tray', phone: 'phone' }, 'A steel ball held by a clamp a height h above a metal tray, with a phone beside it.'),
    parts: [
      { at: ['a'], q: R`On the first try the app was slow to react: it started timing a moment <b>after</b> the ball was let go, but it stopped at the right time. If the class uses this one drop, will their $g$ come out too big, too small, or just right? Explain why.`,
        pts: [{ t: 'For choosing "too big" and giving some reason that fits the situation', a: 'Too big.' }, { t: 'For a correct justification', a: R`The measured time is too short. From $h = \frac{1}{2}gt^2$, $g = \frac{2h}{t^2}$. The height is right and the time is too small, so $g$ comes out too big.` }],
        note: 'The wrong choice earns no points, even with a partly correct reason.',
        slip: 'Thinking "a late start makes the time longer." A clock that starts late misses part of the fall, so it reads less.' },
      { at: ['b'], lead: R`The app is fixed, so the time is now correct. The class changes $h$ and records the fall time $t$.
<table><tbody>${row(['$h$ (m)', ...DROP.h.map((x) => x.toFixed(2))])}${row(['$t$ (s)', ...DROP.t.map((x) => x.toFixed(2))])}${row(['', '', '', '', '', ''])}</tbody></table>`,
        q: R`Pick two quantities to plot so that the points fall along a straight line and the line's steepness leads to $g$. Say what goes on each axis. If you need values that aren't listed, work them out in the empty row and give their units.`,
        pts: [{ t: 'For a pair of quantities that makes a straight line connected to $g$', a: R`Vertical axis: $h$. Horizontal axis: $t^2$. Since $h = \frac{1}{2}g\,t^2$, this is a line through the origin.<table><tbody>${row(['$t^2$ (s²)', ...T2.map((x) => x.toFixed(3))])}</tbody></table>` }],
        note: R`Swapped axes also earn the point. So does $t$ against $\sqrt{h}$, or any other pair that gives a straight line.`,
        slip: R`Graphing $h$ against $t$. That graph is a curve, so it has no single slope.` },
      { at: ['c'], draw: true, q: 'Make the graph you picked in part (b). Give each axis a name, units and an even scale. Then add one best-fit straight line.',
        grid: fig('plot', { x: [0, 0.5, 0.1], y: [0, 2.5, 0.5], minor: 5, blank: true, curves: [], xl: ' ', yl: ' ', tall: 240 }, 'An empty grid to copy onto paper.'),
        pts: [{ t: 'For an even scale that spreads the points over at least half of the grid', a: R`For example, $0$ to $0.5\ \text{s}^2$ across and $0$ to $2.5$ m up.` }, { t: 'For naming both axes, with units that match part (b)', a: R`"$h$ (m)" and "$t^2$ (s²)"` }, { t: 'For putting all the points in the right places', a: 'All five points match the table.' }, { t: 'For one straight line that follows the trend of the points', a: 'The line has points on both sides of it. It does not connect the dots.' }],
        figure: fig('plot', { x: [0, 0.5, 0.1], y: [0, 2.5, 0.5], minor: 5, xl: 't² (s²)', yl: 'h (m)', curves: [{ pts: [[0, 0], [0.5, 2.44]] }], dots: T2.map((x, i) => [x, DROP.h[i]]), tall: 240 }, 'Height against time squared: five points close to a straight line through the origin that reaches 2.44 m at 0.50 s squared.'),
        slip: 'Joining the points with short zigzag segments. A best-fit line is one straight line.' },
      { at: ['d'], q: R`What value of $g$ does your line give? Show your work.`,
        pts: [{ t: 'For a slope found from two points on the <b>line</b>, not from the data table', a: R`Using $(0.10,\ 0.49)$ and $(0.45,\ 2.20)$ on the line: slope $= \frac{2.20 - 0.49}{0.45 - 0.10} = 4.9\ \text{m/s}^2$` }, { t: 'For connecting the slope to $g$', a: R`$h = \frac{1}{2}g\,t^2$, so the slope is $\frac{g}{2}$ and $g = 2(\text{slope})$.` }, { t: 'For a value that matches the slope, with correct units', a: R`$g = 2(4.9) = 9.8\ \text{m/s}^2$` }],
        note: R`Your line will be a little different. Any $g$ between about $9.3$ and $10.3\ \text{m/s}^2$ that follows from your slope is fine. A slope from a calculator's linear regression also earns the first point if you say so.`,
        slip: R`Giving the slope itself as $g$. The slope is only half of it.` },
      { at: ['e', 'i'], lead: R`Another group tosses a ball straight up and films it. Their software fits the ball's height above the floor with $y(t) = C + Bt + At^2$, where $A = -4.60\ \text{m/s}^2$, $B = 3.20$ m/s and $C = 1.50$ m. Up is positive, and the ball is tossed at $t = 0$.`, q: R`Find the ball's velocity $v(t)$.`,
        pts: [{ t: 'For correctly differentiating the given equation', a: R`$v = \frac{dy}{dt} = B + 2At = 3.20 - 9.20t$, in m/s` }],
        note: 'Letters or numbers both earn the point.', slip: R`Differentiating $At^2$ as $At$. The power comes down in front: $2At$.` },
      { at: ['e', 'ii'], q: R`What value of $g$ does this fit give?`,
        pts: [{ t: R`For relating $A$ to $g$ and finding the value`, a: R`$a = \frac{dv}{dt} = 2A = -9.20\ \text{m/s}^2$, so $g = 9.20\ \text{m/s}^2$.` }],
        slip: R`Reading $g = 4.60$ straight from $A$. Compare with $y = y_0 + v_0t + \frac{1}{2}at^2$: $A$ is $\frac{1}{2}a$.` },
      { at: ['e', 'iii'], q: R`By what percent is this value off from the accepted $9.80\ \text{m/s}^2$?`,
        pts: [{ t: 'For a correct percent error, using the value from part (e)(ii)', a: R`$\frac{|9.20 - 9.80|}{9.80} \times 100\% = 6.1\%$` }],
        note: 'A positive or negative answer earns the point.', slip: 'Dividing by the measured value instead of the accepted one.' },
      { at: ['e', 'iv'], q: R`How fast is the ball moving when it reaches the floor, according to the fit?`,
        pts: [{ t: 'For using the starting height, starting velocity and acceleration that come from the fit', a: R`$y_0 = C = 1.50$ m, $v_0 = B = 3.20$ m/s, $a = 2A = -9.20\ \text{m/s}^2$, and $y = 0$ at the floor.` }, { t: 'For a correct equation with these values', a: R`$v^2 = v_0^2 + 2a(y - y_0) = (3.20)^2 + 2(-9.20)(0 - 1.50) = 37.8$, so the speed is $6.15$ m/s.` }],
        other: R`<b>Find the time first.</b> 1 point for solving $0 = 1.50 + 3.20t - 4.60t^2$ to get $t = 1.02$ s. 1 point for putting it into part (e)(i): $v = 3.20 - 9.20(1.02) = -6.15$ m/s.`,
        slip: 'Starting from rest at $1.50$ m. The ball was moving up at $3.20$ m/s when the clock started.' },
    ] },

  { id: 'mech-frq-boat', unit: 1, kind: 'Read and model motion', title: 'A model boat coasting to a stop', mins: 20,
    stem: R`<p>A student drives a model boat across a pond in a straight line and switches off the motor at $t = 0$. A sensor records the boat's velocity $v$ as it coasts. The points below are the data, and the curve is the student's best fit.</p>`,
    figure: fig('plot', { x: [0, 6, 1], y: [0, 2.5, 0.5], minor: 2, xl: 't (s)', yl: 'v (m/s)', curves: [{ pts: curve(V, 0, 6, 30) }], dots: [[0, 2.42], [0.5, 1.85], [1, 1.47], [1.5, 1.12], [2, 0.89], [3, 0.52], [4, 0.33], [5, 0.2], [6, 0.12]], tall: 250 }, 'Velocity against time. The curve starts at 2.4 m/s, drops quickly at first and then more slowly, passing about 1.45 m/s at 1 s, 0.9 m/s at 2 s, 0.55 m/s at 3 s and 0.1 m/s at 6 s.'),
    parts: [
      { at: ['a', 'i'], q: R`Does the size of the boat's acceleration increase, decrease, or stay the same as it coasts? Justify your answer using the graph.`,
        pts: [{ t: 'For choosing "decrease," with an attempt at a relevant reason', a: 'It decreases.' }, { t: 'For connecting the acceleration to the slope of the graph', a: R`Acceleration is the slope of the velocity graph. The curve is steep at first and flattens out, so the size of the slope shrinks toward zero.` }],
        slip: R`Saying "it decreases because the velocity decreases." A falling velocity only tells you $a$ is negative. How fast it falls tells you the size of $a$.` },
      { at: ['a', 'ii'], q: 'In which direction does the acceleration point, compared with the velocity? Explain briefly.',
        pts: [{ t: 'For saying the acceleration is opposite to the velocity, with a correct reason', a: R`Opposite to the velocity. The velocity is positive and the slope of the graph is negative, so the boat is slowing down.` }],
        slip: 'Saying it points forward because the boat moves forward. Direction of motion is the sign of $v$, not of $a$.' },
      { at: ['a', 'iii'], q: R`Use the graph to estimate the size of the acceleration at $t = 1.0$ s.`,
        pts: [{ t: R`For using the slope of a line tangent to the curve at $t = 1.0$ s`, a: R`A tangent line at $t = 1.0$ s passes near $(0,\ 2.18)$ and $(3.0,\ 0)$.` }, { t: 'For a correct value from points on that line, with units', a: R`$|a| = \left|\frac{0 - 2.18}{3.0 - 0}\right| = 0.73\ \text{m/s}^2$` }],
        figure: fig('plot', { x: [0, 6, 1], y: [0, 2.5, 0.5], minor: 2, xl: 't (s)', yl: 'v (m/s)', curves: [{ pts: curve(V, 0, 6, 30) }, { pts: [[0, 2.184], [3, 0]], cls: 'qf-pos', dash: true }], marks: [[1, 1.456, 'tangent here', 'start']], tall: 230 }, 'The same curve with a dashed tangent line that touches it at 1.0 s and runs from 2.2 m/s at 0 s down to zero at 3.0 s.'),
        note: R`Any answer from $0.62$ to $0.84\ \text{m/s}^2$ is fine. The slope between the data points at $0.5$ s and $1.5$ s also earns both points.`,
        slip: R`Dividing $v$ by $t$: $\frac{1.46}{1.0}$. That is the slope of a line from the origin, not the slope of the curve.` },
      { at: ['b', 'i'], lead: R`The student models the motion with $v(t) = Ae^{-Bt}$. The best fit gives $A = 2.40$ m/s and $B = 0.500\ \text{s}^{-1}$. Let $x = 0$ at $t = 0$.`, q: R`Derive an expression for the boat's position $x(t)$. Write it in terms of $A$, $B$ and $t$.`,
        pts: [{ t: 'For writing the position as the integral of the velocity', a: R`$x(t) = \int_0^t Ae^{-Bt'}\,dt'$` }, { t: 'For integrating the exponential correctly', a: R`$\int Ae^{-Bt'}\,dt' = -\frac{A}{B}e^{-Bt'}$` }, { t: 'For using the correct limits, or a constant of integration that makes $x(0) = 0$', a: R`$x(t) = -\frac{A}{B}\left(e^{-Bt} - 1\right) = \frac{A}{B}\left(1 - e^{-Bt}\right)$` }],
        slip: R`Stopping at $-\frac{A}{B}e^{-Bt}$. At $t = 0$ that gives $-\frac{A}{B}$, not zero.` },
      { at: ['b', 'ii'], q: R`Derive an expression for the acceleration $a(t)$, and show that $a = -Bv$.`,
        pts: [{ t: 'For differentiating the velocity correctly', a: R`$a = \frac{dv}{dt} = -AB\,e^{-Bt}$` }, { t: R`For replacing $Ae^{-Bt}$ with $v$`, a: R`$a = -B\left(Ae^{-Bt}\right) = -Bv$. The faster the boat goes, the faster it slows down.` }],
        slip: R`Forgetting the chain rule and writing $a = -Ae^{-Bt}$. The units give it away: that is a velocity, not an acceleration.` },
      { at: ['c'], q: 'How far does the boat travel before it stops? Assume the pond is very long and the model always works. Show how you know.',
        pts: [{ t: R`For using the position after a very long time, $t \to \infty$`, a: R`As $t \to \infty$, $e^{-Bt} \to 0$, so $x \to \frac{A}{B}$.` }, { t: 'For a value that matches part (b)(i), with units', a: R`$\frac{A}{B} = \frac{2.40}{0.500} = 4.80$ m` }],
        other: R`<b>Use $a = -Bv$.</b> 1 point for $\frac{dv}{dt} = -B\frac{dx}{dt}$, which means $\Delta v = -B\,\Delta x$. 1 point for $0 - 2.40 = -0.500\,\Delta x$, so $\Delta x = 4.80$ m.`,
        slip: R`Saying it goes forever because $v$ never quite reaches zero. The time is endless, but the distance still adds up to a limit.` },
      { at: ['d'], q: R`A classmate finds the average velocity from $t = 0$ to $t = 2.0$ s by averaging the velocities at those two times. Calculate the real average velocity from the model. Is the classmate's value greater than, less than, or equal to it? Justify your answer.`,
        pts: [{ t: 'For using displacement divided by time with the result of part (b)(i)', a: R`$x(2.0) = 4.80\left(1 - e^{-1.00}\right) = 3.03$ m, so $v_{avg} = \frac{3.03}{2.0} = 1.52$ m/s.` }, { t: 'For saying the classmate\'s value is greater', a: R`The classmate gets $\frac{2.40 + 0.883}{2} = 1.64$ m/s, which is greater.` }, { t: 'For a correct justification', a: R`Averaging the two ends works only when the velocity changes at a steady rate. This curve sags below the straight line joining its ends, so the area under it, the real displacement, is smaller.` }],
        slip: R`Using $\frac{v_1 + v_2}{2}$ whenever an average is needed. It is only true for constant acceleration.` },
    ] },

  ...FORCE_FRQS,
  ...ENERGY_FRQS, ...MOMENTUM_FRQS, ...ROTATION_FRQS, ...SYSTEM_FRQS,
];
