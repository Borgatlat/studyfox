// AP Physics C: Mechanics free-response questions for Unit 3 (energy), written by StudyFox. Same shape and rules as frq.js, which
// lists them. 15 points each. tests/mech.test.js recomputes every number. [CHECK]: a physics teacher should read the guides before launch.
import { curve } from './figures.js';
const R = String.raw;
const fig = (kind, params, alt) => ({ kind, params, alt });
const row = (cells, tag = 'td') => `<tr><th scope="row">${cells[0]}</th>${cells.slice(1).map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;

export const WELL = (x) => 0.5 * x ** 4 - 4 * x * x;                                                   // joules, x in meters
export const BAND = { x: [0.10, 0.15, 0.20, 0.25, 0.30], F: [2.1, 4.4, 8.2, 12.3, 18.1] };             // stretch (m), pull (N)
export const BAND_X2 = BAND.x.map((x) => +(x * x).toFixed(4));
const gridU = { x: [-3, 3, 1], y: [-10, 6, 2], xl: 'x (m)', yl: 'U (J)', tall: 240 };
const gridF = { x: [0, 0.1, 0.02], y: [0, 20, 5], minor: 2, xl: 'x² (m²)', yl: 'F (N)', tall: 240 };
const gridH = { x: [0, 0.03, 0.005], y: [-0.2, 1.4, 0.2], xl: 'x² (m²)', yl: 'h (m)', tall: 240 };

export const ENERGY_FRQS = [
  // Unit 3 ------------------------------------------------------------------------------------------------------
  { id: 'mech-frq-well', unit: 3, kind: 'Motion from an energy function', title: 'A glider between two magnets', mins: 20,
    stem: R`<p>A glider of mass $1.0$ kg slides without friction along a straight, level track. Hidden magnets push on it, and the only energy stored is due to them. The graph shows this potential energy at each position. It follows the function</p>
<p class="lb-eq">$\displaystyle U(x) = 0.50x^4 - 4.0x^2$</p>
<p>with $U$ in joules and $x$ in meters. A student holds the glider at $x = 1.0$ m and lets go.</p>`,
    figure: fig('plot', { ...gridU, curves: [{ pts: curve(WELL, -3, 3, 48) }] }, 'Potential energy against position: a curve with two valleys at x = −2 m and x = 2 m, each 8 J below zero, and a small hilltop at x = 0 with U = 0.'),
    parts: [
      { at: ['a'], q: 'Find the total mechanical energy of the glider after it is let go.',
        pts: [{ t: 'For using the fact that the kinetic energy is zero at release', a: R`$E = K + U = 0 + U(1.0)$` }, { t: 'For the correct value with its sign and units', a: R`$E = 0.50(1.0)^4 - 4.0(1.0)^2 = -3.5$ J` }],
        slip: R`Dropping the minus sign because energy "cannot be negative." Kinetic energy cannot, but potential energy can, and so can the total.` },
      { at: ['b', 'i'], q: R`Derive an expression for the force $F(x)$ that the magnets put on the glider.`,
        pts: [{ t: 'For using minus the derivative of the potential energy', a: R`$F = -\frac{dU}{dx}$` }, { t: 'For a correct expression', a: R`$F = -(2.0x^3 - 8.0x) = 8.0x - 2.0x^3$` }],
        slip: R`Forgetting the minus sign. Then the force would push the glider up the energy curve.` },
      { at: ['b', 'ii'], q: 'Find the size and direction of the acceleration of the glider just after it is let go.',
        pts: [{ t: 'For a correct acceleration, with a direction that fits the sign of the force', a: R`$F(1.0) = 8.0 - 2.0 = +6.0$ N, so $a = \frac{6.0}{1.0} = 6.0\ \text{m/s}^2$ toward larger $x$.` }],
        note: 'A value that follows from your own force in part (b)(i) earns the point.',
        slip: 'Saying it is zero because the glider is at rest. The speed is zero at that instant, but the force is not.' },
      { at: ['c'], q: 'Find the greatest speed that the glider reaches, and the position where this happens.',
        pts: [{ t: 'For finding the position from zero force, or from the lowest potential energy', a: R`$8.0x - 2.0x^3 = 0$ gives $x = 2.0$ m, the bottom of the valley. ($x = 0$ is a hilltop.)` }, { t: 'For using conservation of energy at that position', a: R`$K = E - U(2.0) = -3.5 - (-8.0) = 4.5$ J` }, { t: 'For a correct speed with units', a: R`$\frac{1}{2}(1.0)v^2 = 4.5$, so $v = 3.0$ m/s.` }],
        slip: R`Using $K = 8.0$ J. The glider did not start at $U = 0$, so it does not get all of the depth of the valley.` },
      { at: ['d'], q: R`The glider moves back and forth. One end of its path is $x = 1.0$ m. Find the other end.`,
        pts: [{ t: 'For setting the potential energy equal to the total energy', a: R`$0.50x^4 - 4.0x^2 = -3.5$, or $x^4 - 8.0x^2 + 7.0 = 0$.` }, { t: 'For solving and picking the correct root', a: R`$(x^2 - 1)(x^2 - 7) = 0$, so $x = \sqrt{7} = 2.6$ m.` }],
        note: R`Reading the value from the graph, at about $2.6$ m, with a level line drawn at $-3.5$ J, earns both points.`,
        slip: R`Answering $3.0$ m because the valley looks even on both sides. It is steeper on the right, so the glider does not get as far there.` },
      { at: ['e'], draw: true, q: R`Sketch the kinetic energy $K$ of the glider as a function of $x$ for its whole path. Label the greatest value and the positions where $K$ is zero.`,
        pts: [{ t: 'For a curve that is zero at both ends of the path and positive in between', a: R`$K = 0$ at $x = 1.0$ m and at $x = 2.6$ m.` }, { t: 'For one peak, labeled with its value, at the bottom of the valley', a: R`The peak is $4.5$ J at $x = 2.0$ m. The curve is the energy valley turned upside down, because $K = E - U$.` }],
        figure: fig('plot', { x: [0, 3, 1], y: [0, 6, 2], xl: 'x (m)', yl: 'K (J)', curves: [{ pts: curve((x) => -3.5 - WELL(x), 1, Math.sqrt(7), 30), cls: 'qf-net' }], guides: [[2, 4.5]], dots: [[1, 0], [2.6458, 0]] }, 'Kinetic energy against position: zero at 1.0 m, a peak of 4.5 J at 2.0 m, and zero again at 2.6 m.'),
        slip: R`Drawing a graph against time. Here the axis is the position, so the curve is not a wave.` },
      { at: ['f'], q: R`Now the glider is let go from rest at $x = 3.0$ m instead. Does it ever reach negative values of $x$? Justify your answer.`,
        pts: [{ t: 'For saying that it does, with an attempt at a relevant reason', a: 'Yes.' }, { t: 'For comparing the total energy with the height of the hilltop', a: R`$E = U(3.0) = 40.5 - 36 = +4.5$ J. The hilltop at $x = 0$ is at $U = 0$. The glider still has $4.5$ J of kinetic energy there, so it passes over into the other valley.` }],
        slip: 'Comparing only the distances. What counts is the energy, not how far from the middle it starts.' },
      { at: ['g'], q: R`Is $x = 0$ a position of stable or of unstable equilibrium? Explain briefly.`,
        pts: [{ t: 'For "unstable," with a correct reason', a: R`Unstable. The force is zero there, but it is the top of a hill in the graph. After a small push to either side, the force points away from $x = 0$.` }],
        slip: 'Saying "stable, because the force is zero." Zero force makes it an equilibrium. What happens after a small push decides the kind.' },
    ] },

  { id: 'mech-frq-launcher', unit: 3, kind: 'Track, loop and spring', title: 'A toy car shot through a loop', mins: 20,
    stem: R`<p>A toy car of mass $m$ is pushed against a spring with spring constant $k$ until the spring is squeezed by a distance $x$. The car is let go from rest, leaves the spring, and goes once around a loop of radius $R$, as shown. Next it crosses a rough strip of length $L$, where the coefficient of kinetic friction is $\mu_k$. At the end it coasts up a smooth ramp and reaches a greatest height $h$.</p>
<p>The rest of the track is smooth too, and the car slides like a block: its wheels have almost no mass. The car is tiny compared with the loop. Point P is on the loop, level with its center, where the car is on its way <b>up</b>.</p>`,
    figure: fig('course', { k: 'k', R: 'R', P: 'P', patch: 'L', h: 'h' }, 'A car held against a squeezed spring at the left. To its right are a loop of radius R with point P at the right side, a rough strip of length L, and a ramp that the car climbs to a height h.'),
    parts: [
      { at: ['a'], draw: true, q: 'Draw and label the forces on the car when it is at point P.',
        pts: [{ t: 'For a push of the track that points level, toward the center of the loop', a: R`The track can only push at a right angle to its surface. At P that is level, to the left.` }, { t: 'For a weight straight down, and no other forces', a: R`$mg$ points down. Nothing pushes the car forward along the track.` }],
        figure: fig('fbd', { shape: 'dot', cy: 88, forces: [{ deg: 180, len: 62, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: 48, label: 'mg', cls: 'qf-neg' }] }, 'A dot with an arrow N to the left and an arrow mg straight down.'),
        slip: R`Drawing an upward force "because the car moves up." It moves up because it was already moving.` },
      { at: ['b', 'i'], lead: R`Write your answers in terms of $m$, $k$, $x$, $R$ and physical constants.`, q: 'Derive an expression for the speed of the car at point P.',
        pts: [{ t: 'For a conservation of energy equation that starts with the energy of the spring', a: R`$\frac{1}{2}kx^2 = \frac{1}{2}mv^2 + mgy$` }, { t: 'For the correct height of point P', a: R`P is level with the center, so $y = R$.` }, { t: 'For a correct expression', a: R`$v = \sqrt{\frac{kx^2}{m} - 2gR}$` }],
        slip: R`Using $2R$ for the height. That is the top of the loop, not its side.` },
      { at: ['b', 'ii'], q: 'Derive an expression for the size of the force that the track puts on the car at point P.',
        pts: [{ t: 'For setting the push of the track alone equal to the force needed for the circle', a: R`At P the weight points along the track, not to the center. So $N = \frac{mv^2}{R}$.` }, { t: 'For putting in the speed from part (b)(i)', a: R`$N = \frac{m}{R}\left(\frac{kx^2}{m} - 2gR\right) = \frac{kx^2}{R} - 2mg$` }],
        note: 'An answer that follows correctly from your own speed earns the second point.',
        slip: R`Writing $N - mg = \frac{mv^2}{R}$. That is for the bottom of the loop. At P the weight is at a right angle to the direction of the center.` },
      { at: ['c'], q: R`Derive an expression for the smallest squeeze $x_{min}$ that lets the car go all the way around without losing contact with the track.`,
        pts: [{ t: 'For saying that the track does not push at the highest point', a: R`$N = 0$ there, so $mg = \frac{mv^2}{R}$ and $v^2 = gR$.` }, { t: 'For a conservation of energy equation with a height of $2R$', a: R`$\frac{1}{2}kx_{min}^2 = mg(2R) + \frac{1}{2}m(gR)$` }, { t: 'For a correct expression', a: R`$x_{min} = \sqrt{\frac{5mgR}{k}}$` }],
        slip: R`Using $v = 0$ at the top. A car with no speed there would already have fallen off.` },
      { at: ['d'], q: R`The car goes around the loop. Derive an expression for the greatest height $h$ it reaches on the ramp, in terms of $m$, $k$, $x$, $L$, $\mu_k$ and physical constants.`,
        pts: [{ t: 'For an energy equation that takes away the work of friction', a: R`$\frac{1}{2}kx^2 - \mu_kmgL = mgh$` }, { t: 'For a correct expression', a: R`$h = \frac{kx^2}{2mg} - \mu_kL$` }],
        slip: R`Putting the height of the loop into the equation. The car comes back down, so the loop costs no energy in the end.` },
      { at: ['e'], lead: R`Students use a car with $m = 0.10$ kg. They squeeze the spring by different distances and measure $h$. Their best-fit line of $h$ against $x^2$ is shown.`, q: R`Use the line to find the spring constant $k$.`,
        grid: fig('plot', { ...gridH, curves: [{ pts: [[0, -0.1], [0.028, 1.3]] }], dots: [[0.01, 0.41], [0.0144, 0.61], [0.0196, 0.89], [0.0225, 1.01], [0.0256, 1.19]] }, 'Height against the squeeze squared. Five points lie close to a straight line that goes from minus 0.10 m at zero to 1.30 m at 0.028 m².'),
        pts: [{ t: 'For a slope found from two points on the line', a: R`Using $(0.010,\ 0.40)$ and $(0.020,\ 0.90)$: slope $= \frac{0.90 - 0.40}{0.020 - 0.010} = 50$ m per m².` }, { t: 'For connecting the slope to $k$, with a value and units', a: R`From part (d), slope $= \frac{k}{2mg}$. So $k = 2(0.10)(9.8)(50) = 98$ N/m.` }],
        note: R`Any $k$ from about $93$ to $103$ N/m that follows from your own slope is fine.`,
        slip: R`Giving the slope as $k$. The slope also has the mass and $g$ in it.` },
      { at: ['f'], q: R`The car is loaded with clay until its mass is doubled. Does the smallest squeeze $x_{min}$ get larger, get smaller, or stay the same? Justify your answer.`,
        pts: [{ t: 'For "larger," with a reason that uses energy or the expression in part (c)', a: R`It gets larger. A heavier car needs more energy to reach the same speed and height. From part (c), $x_{min}$ goes with $\sqrt{m}$, so it is $\sqrt{2}$ times as large.` }],
        slip: R`Saying "the same, because the mass cancels." It cancels for a car that starts from a height. Here the energy comes from a spring, and that does not depend on the mass.` },
    ] },

  { id: 'mech-frq-cord', unit: 3, kind: 'Data, then a drop', title: 'A stretchy band that is not a spring', mins: 20,
    stem: R`<p>Students test a rubber band from a craft shop. They pull it slowly with a force sensor and write down the size of the pull $F$ for each stretch $x$, measured from its relaxed length. The table shows their results. They think that the band follows the rule $F = \beta x^2$, where $\beta$ is a constant.</p>
<table><tbody>${row(['$x$ (m)', ...BAND.x.map((x) => x.toFixed(2))])}${row(['$F$ (N)', ...BAND.F.map((x) => x.toFixed(1))])}</tbody></table>`,
    figure: fig('cord', { L: '0.50 m', d: '0.30 m' }, 'A rubber band hangs from a hook. Its relaxed length is 0.50 m. A toy starts at the hook and reaches its lowest point with the band stretched by 0.30 m.'),
    parts: [
      { at: ['a'], q: R`Which quantities should the students graph to get a straight line whose slope is $\beta$? Work out the values that are not in the table yet.`,
        pts: [{ t: R`For choosing $F$ and $x^2$`, a: R`$F = \beta x^2$ has the form of a line through the origin, with $x^2$ on the horizontal axis and slope $\beta$.` }, { t: R`For correct values of $x^2$`, a: `$x^2$ = ${BAND_X2.map((v) => v.toFixed(4)).join(', ')} m²` }],
        slip: R`Graphing $F$ against $x$. That gives a curve, and you cannot read one slope from a curve.` },
      { at: ['b'], draw: true, q: 'Plot your graph. Name the axes with units, and draw one best-fit straight line.',
        grid: fig('plot', { ...gridF, blank: true, curves: [], xl: ' ', yl: ' ' }, 'An empty grid to copy onto paper.'),
        pts: [{ t: 'For axes with names, units and an even scale that uses most of the grid', a: R`"$F$ (N)" up and "$x^2$ (m²)" across.` }, { t: 'For the points in the right places and one straight line that follows them', a: 'All five points are plotted, with some on each side of the line.' }],
        figure: fig('plot', { ...gridF, curves: [{ pts: [[0, 0], [0.1, 20]] }], dots: BAND_X2.map((x, i) => [x, BAND.F[i]]) }, 'Pull against stretch squared: five points close to a straight line from the origin to 20 N at 0.10 m².'),
        slip: 'Connecting the points with short pieces. A best-fit line is one straight line for all of them.' },
      { at: ['c'], q: R`Use your line to find $\beta$.`,
        pts: [{ t: 'For a slope found from two points on the line', a: R`Using $(0,\ 0)$ and $(0.10,\ 20)$: slope $= \frac{20}{0.10}$.` }, { t: 'For a correct value with units', a: R`$\beta = 200$ N/m²` }],
        note: R`Any value from about $190$ to $210$ N/m² that follows from your own line is fine.`,
        slip: R`Writing the units as N/m. The horizontal axis is in m², so the slope is in N/m².` },
      { at: ['d'], q: R`Derive an expression for the energy stored in the band when it is stretched by $x$, in terms of $\beta$ and $x$.`,
        pts: [{ t: 'For integrating the force over the stretch', a: R`$U = \int_0^x \beta x'^2\,dx'$` }, { t: 'For a correct expression', a: R`$U = \frac{1}{3}\beta x^3$` }],
        slip: R`Writing $\frac{1}{2}\beta x^2$. That formula belongs to ideal springs, where the force goes with $x$.` },
      { at: ['e'], lead: R`The band has a relaxed length of $0.50$ m. One end is tied to a hook and the other end to a small toy of unknown mass $m$. A student holds the toy right next to the hook and lets it drop. It comes to rest for an instant when the band is stretched by $0.30$ m, as shown. Use $\beta = 200$ N/m².`, q: R`Find the mass of the toy.`,
        pts: [{ t: 'For setting the loss of gravitational energy equal to the energy stored in the band, with the whole height', a: R`The toy has dropped $0.50 + 0.30 = 0.80$ m, and it is at rest at both ends: $mg(0.80) = \frac{1}{3}\beta(0.30)^3$.` }, { t: 'For a correct mass with units', a: R`$m = \frac{1.8}{(9.8)(0.80)} = 0.23$ kg` }],
        slip: R`Setting $mg = \beta x^2$ at the lowest point. The toy is at rest there, but the forces do not balance: the band pulls it back up.` },
      { at: ['f', 'i'], q: 'Find how far below the hook the toy is when it moves fastest.',
        pts: [{ t: 'For setting the pull of the band equal to the weight', a: R`$\beta x^2 = mg$, so $x = \sqrt{\frac{2.25}{200}} = 0.11$ m.` }, { t: 'For adding the relaxed length', a: R`$0.50 + 0.11 = 0.61$ m below the hook` }],
        slip: R`Answering $0.50$ m, the moment the band gets tight. At first it pulls only a little, so the toy still speeds up.` },
      { at: ['f', 'ii'], q: 'Explain, with forces, why the toy is fastest at that spot and not above or below it.',
        pts: [{ t: 'For comparing the two forces on both sides of that spot', a: 'Above it, the weight is larger than the pull, so the toy speeds up. Below it, the pull is larger, so the toy slows down. In between the net force is zero and the speed is at its greatest.' }],
        slip: 'Saying only "the forces are balanced there." Say what the net force does before and after.' },
      { at: ['g'], q: 'Find the greatest speed of the toy.',
        pts: [{ t: 'For an energy equation with three terms: height, band and motion', a: R`$mg(0.606) = \frac{1}{3}\beta(0.106)^3 + \frac{1}{2}mv^2$` }, { t: 'For a correct speed with units', a: R`$1.364 = 0.079 + \frac{1}{2}(0.230)v^2$, so $v = 3.3$ m/s.` }],
        note: 'Small differences from rounding are fine.',
        slip: 'Leaving out the energy in the band. It is small here, but it belongs in the equation.' },
    ] },
];
