// AP Physics C: Mechanics free-response questions for Unit 5 (torque and rotation), written by StudyFox. Same shape and rules as frq.js, which
// lists them. 15 points each. tests/mech.test.js recomputes every number. [CHECK]: a physics teacher should read the guides before launch.
const R = String.raw;
const fig = (kind, params, alt) => ({ kind, params, alt });

/** The falling gate arm in units where L = g = 1: lists of [time, value] for the torque (in units of mgL) and the angular speed, from level to straight down. */
export function gateArm(n = 4000) {
  const torque = [[0, 2.5]], omega = [[0, 0]]; let th = 0, w = 0, t = 0; const dt = 2.2 / n;
  for (let i = 1; th < Math.PI / 2; i++) { w += 1.25 * Math.cos(th) * dt / 2; th += w * dt; w += 1.25 * Math.cos(th) * dt / 2; t += dt; if (i % (n / 40) === 0 && th < Math.PI / 2) { torque.push([t, 2.5 * Math.cos(th)]); omega.push([t, w]); } }
  torque.push([t, 0]); omega.push([t, w]);
  return { torque, omega, t, w };
}
const ARM = gateArm(), OAR = { wedge: true, wa: 14, wh: 28, ends: ['A', 'B'], dims: [{ a: 0, b: 1, label: 'L' }] };

export const ROTATION_FRQS = [
  { id: 'mech-frq-unevenrod', unit: 5, kind: 'Integrals and a new axis', title: 'An oar that gets heavier toward one end', mins: 20,
    stem: R`<p>An oar of mass $M$ and length $L$ lies along the $x$-axis. Its thin end $A$ is at $x = 0$, and its wide end $B$ is at $x = L$, as shown. The oar gets heavier toward $B$: one meter of it at position $x$ has the mass</p>
<p class="lb-eq">$\displaystyle \lambda(x) = c\left(1 + \frac{x}{L}\right)$</p>
<p>where $c$ is a constant. Treat the oar as very thin. Every axis in this question is at a right angle to the oar.</p>`,
    figure: fig('beam', OAR, 'An oar of length L. Its thin end A is on the left, and its wide end B is on the right.'),
    parts: [
      { at: ['a'], q: R`Show that $c = \frac{2M}{3L}$.`,
        pts: [{ t: 'For adding up the mass of all the slices and setting the sum equal to $M$', a: R`$M = \int_0^L \lambda\,dx = \int_0^L c\left(1 + \frac{x}{L}\right)dx$` }, { t: 'For working out the integral and solving for $c$', a: R`$M = c\left[x + \frac{x^2}{2L}\right]_0^L = \frac{3}{2}cL$, so $c = \frac{2M}{3L}$.` }],
        slip: R`Writing $c = \frac{M}{L}$. That is the mass per meter of an even rod. Here the oar is heavier than $c$ per meter almost everywhere.` },
      { at: ['b'], q: R`Use an integral to show that the rotational inertia of the oar about an axis through $A$ is $\frac{7}{18}ML^2$.`,
        figure: fig('beam', { ...OAR, slice: 0.6, dims: [{ a: 0, b: 1, label: 'L' }, { a: 0, b: 0.6, label: 'x', row: 1 }], dy: 182 }, 'The oar with one thin slice of mass dm at the distance x from end A.'),
        pts: [{ t: R`For starting from $I = \int r^2\,dm$ with $r = x$`, a: R`Each slice is a distance $x$ from the axis: $I_A = \int x^2\,dm$.` }, { t: R`For replacing $dm$ with $\lambda\,dx$`, a: R`$I_A = \frac{2M}{3L}\int_0^L x^2\left(1 + \frac{x}{L}\right)dx$` }, { t: 'For integrating from end to end and reaching the given result', a: R`$I_A = \frac{2M}{3L}\left[\frac{x^3}{3} + \frac{x^4}{4L}\right]_0^L = \frac{2M}{3L}\cdot\frac{7L^3}{12} = \frac{7}{18}ML^2$` }],
        slip: R`Pulling $\lambda$ out of the integral. It changes with $x$, so it has to stay inside.` },
      { at: ['c'], q: R`Find the position of the center of mass of the oar in terms of $L$.`,
        pts: [{ t: R`For dividing the integral of $x\,dm$ by the whole mass`, a: R`$x_{cm} = \frac{1}{M}\int_0^L x\,\lambda\,dx = \frac{2}{3L}\left[\frac{x^2}{2} + \frac{x^3}{3L}\right]_0^L$` }, { t: 'For a correct position, closer to $B$ than to $A$', a: R`$x_{cm} = \frac{2}{3L}\cdot\frac{5L^2}{6} = \frac{5}{9}L$` }],
        slip: R`Answering $\frac{L}{2}$. The middle is right only for an even rod. The heavier half pulls the center of mass toward $B$.` },
      { at: ['d', 'i'], q: 'Find the rotational inertia of the oar about an axis through its center of mass.',
        pts: [{ t: 'For the parallel axis theorem with your distance from part (c)', a: R`$I_A = I_{cm} + M x_{cm}^2$, so $I_{cm} = \frac{7}{18}ML^2 - M\left(\frac{5}{9}L\right)^2$.` }, { t: 'For a correct result that is smaller than $I_A$', a: R`$I_{cm} = \left(\frac{63}{162} - \frac{50}{162}\right)ML^2 = \frac{13}{162}ML^2 \approx 0.080\,ML^2$` }],
        slip: R`Adding instead of subtracting. The center of mass is the axis with the <b>smallest</b> inertia, so going back to it must make the number smaller.` },
      { at: ['d', 'ii'], q: R`Find the rotational inertia of the oar about an axis through $B$.`,
        pts: [{ t: R`For the distance from the center of mass to $B$`, a: R`$L - \frac{5}{9}L = \frac{4}{9}L$` }, { t: 'For starting from the center of mass and getting a correct result', a: R`$I_B = \frac{13}{162}ML^2 + M\left(\frac{4}{9}L\right)^2 = \frac{45}{162}ML^2 = \frac{5}{18}ML^2$` }],
        other: R`<b>A new integral.</b> 1 point for using the distance $L - x$ for each slice. 1 point for $\frac{2M}{3L}\int_0^L (L - x)^2\left(1 + \frac{x}{L}\right)dx = \frac{5}{18}ML^2$.`,
        slip: R`Writing $I_B = I_A + ML^2$. The theorem works only if one of the two axes goes through the center of mass.` },
      { at: ['e'], q: 'You hold the oar at one end and swing it. At which end should you hold it so that it is easier to start turning? Explain without using any numbers.',
        pts: [{ t: R`For choosing $B$, with an attempt at a relevant reason`, a: R`Hold it at $B$, the wide end.` }, { t: 'For a reason about how far most of the mass is from the hand', a: R`Then most of the mass is close to your hand, and only the light end is far away. Mass that is far from the axis counts the most, so the inertia is smaller. The same twist then gives a larger angular acceleration.` }],
        slip: R`Saying "it makes no difference, because the mass is the same." Inertia depends on where the mass is, too.` },
      { at: ['f'], lead: R`The oar now lies at rest on smooth ice. A peg at $A$ lets it turn freely. A child pushes end $B$ with a steady force $F$ that always stays at a right angle to the oar.`, q: R`Derive an expression for the time the oar needs to make a quarter of a turn. Use $M$, $L$ and $F$.`,
        figure: fig('beam', { ...OAR, dims: [], forces: [{ x: 1, deg: 90, len: 58, label: 'F' }], lever: { a: 0, b: 1, label: '' }, turn: { x: 0, cw: false, label: 'α', r: 60, tr: [-4, 34], ly: -34 } }, 'The oar turns around end A. The force F pushes at end B, at a right angle to the oar.'),
        pts: [{ t: 'For torque equals inertia times angular acceleration, with the inertia about $A$', a: R`$FL = \frac{7}{18}ML^2\alpha$, so $\alpha = \frac{18F}{7ML}$.` }, { t: R`For using constant angular acceleration from rest with an angle of $\frac{\pi}{2}$`, a: R`$\frac{\pi}{2} = \frac{1}{2}\alpha t^2$, so $t = \sqrt{\frac{\pi}{\alpha}} = \sqrt{\frac{7\pi ML}{18F}}$.` }],
        slip: R`Putting in $90$ for the angle. The formulas with $\alpha$ need radians.` },
    ] },

  { id: 'mech-frq-beam', unit: 5, kind: 'Balance, then let go', title: 'A shelf held up by a cord', mins: 20,
    stem: R`<p>An even shelf board of mass $4.0$ kg and length $1.2$ m is fixed to a wall by a smooth hinge at its left end. A light cord runs from the right end of the board up to the wall, as shown. The board is level, and the cord makes an angle of $30^\circ$ with it. A small lamp of mass $1.0$ kg is screwed on under the board, $0.90$ m from the hinge.</p>
<p>Use $g = 10\ \text{m/s}^2$.</p>`,
    figure: fig('beam', { y: 146, len: 214, m: '4.0 kg', mx: 0.3, sup: [{ x: 0, kind: 'hinge' }, { x: 1, kind: 'slant', deg: 30, ang: '30°', label: 'cord' }], loads: [{ x: 0.75, w: 46, h: 22, label: '1.0 kg', under: true }], dims: [{ a: 0, b: 1, label: '1.2 m' }, { a: 0, b: 0.75, label: '0.90 m', row: 1 }], dy: 232, tall: 254 }, 'A level board of 4.0 kg and 1.2 m, hinged to a wall at its left end. A cord goes from its right end up to the wall at 30 degrees. A 1.0 kg lamp is fixed under it, 0.90 m from the hinge.'),
    parts: [
      { at: ['a'], draw: true, q: 'Draw the board by itself. Add an arrow with a name for each force on it. Start every arrow where that force acts.',
        pts: [{ t: 'For the pull of the cord at the right end, up and to the left along the cord', a: R`$T$: a cord can only pull along itself.` }, { t: 'For the weight of the board, straight down from its middle', a: R`$Mg = 40$ N` }, { t: 'For the force from the lamp, straight down, at three quarters of the length', a: R`$mg = 10$ N` }, { t: 'For the force of the hinge at the left end, up and to the right', a: R`$H$: it has to cancel the leftward pull of the cord, and it carries part of the weight. Its two parts drawn separately are fine.` }],
        figure: fig('beam', { y: 96, len: 214, forces: [{ x: 0, deg: 25, len: 56, label: 'H', ly: -4 }, { x: 0.5, deg: -90, len: 52, label: 'Mg' }, { x: 0.75, deg: -90, len: 26, label: 'mg' }, { x: 1, deg: 150, len: 62, label: 'T', ly: -6 }] }, 'The board alone. H points up and to the right at the left end. Mg points down at the middle. mg points down at three quarters of the length. T points up and to the left at the right end.'),
        note: 'One point is taken off if there are extra forces, such as a "force of balance."',
        slip: 'Leaving out the hinge. You cannot see it push, but without it nothing would stop the board from moving left.' },
      { at: ['b', 'i'], q: 'Find the tension in the cord.',
        pts: [{ t: 'For setting the torques about one point equal to each other, so that their sum is zero', a: 'Take the hinge as the axis. The unknown hinge force then has no lever arm and drops out.' }, { t: 'For the torque of the cord, with the sine of the angle', a: R`$T\,(1.2)\sin 30^\circ$` }, { t: 'For the torques of both weights with the right distances, and a correct answer', a: R`$T(1.2)\sin 30^\circ = (40)(0.60) + (10)(0.90) = 33$ N·m, so $T = \frac{33}{0.60} = 55$ N.` }],
        slip: R`Putting the weight of the board at its far end. It acts in the middle, at $0.60$ m.` },
      { at: ['b', 'ii'], q: 'Find the vertical part of the force from the hinge. Does it point up or down?',
        pts: [{ t: 'For setting the sum of the vertical forces equal to zero', a: R`$H_y + T\sin 30^\circ - 40 - 10 = 0$` }, { t: 'For a correct size and direction', a: R`$H_y = 50 - 27.5 = 22.5$ N, up.` }],
        note: 'A value that follows correctly from your own tension earns both points.',
        other: R`<b>Torques about the right end.</b> 1 point for $H_y(1.2) = (40)(0.60) + (10)(0.30)$. 1 point for $H_y = 22.5$ N, up.`,
        slip: R`Using the whole $55$ N as the upward pull. Only $55\sin 30^\circ = 27.5$ N of it points up.` },
      { at: ['c'], lead: R`A rod of mass $M$ and length $L$ has the rotational inertia $\frac{1}{12}ML^2$ about its center.`, q: 'Find the rotational inertia of the board and the lamp together about the hinge.',
        pts: [{ t: 'For the inertia of the board about its end', a: R`$\frac{1}{12}ML^2 + M\left(\frac{L}{2}\right)^2 = \frac{1}{3}ML^2 = \frac{1}{3}(4.0)(1.2)^2 = 1.92\ \text{kg·m}^2$` }, { t: 'For adding the lamp as a small object at its own distance, with a correct total', a: R`$1.92 + (1.0)(0.90)^2 = 1.92 + 0.81 = 2.73\ \text{kg·m}^2$` }],
        slip: R`Using $\frac{1}{12}ML^2$ as it is. That number belongs to the center, but the board turns around its end.` },
      { at: ['d'], q: 'Someone cuts the cord. Find the angular acceleration of the board and the lamp right after the cut.',
        figure: fig('beam', { y: 80, len: 214, sup: [{ x: 0, kind: 'hinge' }], forces: [{ x: 0.5, deg: -90, len: 52, label: 'Mg' }, { x: 0.75, deg: -90, len: 26, label: 'mg' }], turn: { x: 0, cw: true, label: 'α', r: 70, tr: [-6, -40], ly: 34 } }, 'The board without the cord. Only the two weights turn it around the hinge, clockwise.'),
        pts: [{ t: 'For net torque equals inertia times angular acceleration', a: R`Only the two weights are left to turn the board: $33 = I\alpha$.` }, { t: 'For a correct answer with units, using your inertia from part (c)', a: R`$\alpha = \frac{33}{2.73} = 12\ \text{rad/s}^2$` }],
        slip: R`Using $\alpha = \frac{g}{L}$. That would be right only if all of the mass sat at the far end.` },
      { at: ['e'], lead: 'A coin is lying on the far right end of the board when the cord is cut. The coin is so light that it does not change anything else.', q: 'Right after the cut, does the board keep pushing on the coin, or does it drop away from under it? Show how you know.',
        pts: [{ t: 'For the linear acceleration of the end of the board, from your angular acceleration', a: R`$a = \alpha L = (12.1)(1.2) = 14.5\ \text{m/s}^2$, straight down.` }, { t: 'For comparing it with free fall and drawing the right conclusion', a: R`The coin can fall with at most $10\ \text{m/s}^2$, because only gravity pulls it down. The end of the board falls faster than that, so it drops away from under the coin.` }],
        slip: R`Saying "everything falls with $g$." A free object does. A point on a turning board can fall faster, because the hinge and the rest of the board pull it along.` },
    ] },

  { id: 'mech-frq-droprod', unit: 5, kind: 'An angular acceleration that changes', title: 'A gate arm swings down', mins: 20,
    stem: R`<p>The arm of a parking gate is an even bar of length $L$ and mass $3m$. A small lamp of mass $m$ sits at its far end. The arm can turn freely around a bolt $P$ at its other end, as shown.</p>
<p>The arm is held level and then let go from rest. Let $\theta$ be the angle between the arm and the level line, so $\theta = 0$ at the start and $\theta = 90^\circ$ when the arm hangs straight down. Air does not matter.</p>`,
    figure: fig('swingrod', { deg: 34, ghost: [0], ball: 'm', name: '3m', L: 'L', below: true, pivot: 'P', ang: 'θ', px: 92, py: 58, len: 140 }, 'A bar of mass 3m and length L turns around a bolt P at its left end. A small lamp of mass m is at its far end. The bar is an angle theta below its level starting position.'),
    parts: [
      { at: ['a'], lead: R`The rotational inertia of a bar of mass $M$ and length $L$ about its center is $\frac{1}{12}ML^2$.`, q: R`Show that the rotational inertia of the arm with its lamp about $P$ is $2mL^2$.`,
        pts: [{ t: 'For moving the axis of the bar from its center to its end', a: R`$\frac{1}{12}(3m)L^2 + (3m)\left(\frac{L}{2}\right)^2 = \frac{1}{4}mL^2 + \frac{3}{4}mL^2 = mL^2$` }, { t: 'For adding the lamp at the full distance $L$', a: R`$I = mL^2 + mL^2 = 2mL^2$` }],
        slip: R`Putting $m$ instead of $3m$ into the bar formula. Each part uses its own mass.` },
      { at: ['b'], q: R`Derive an expression for the net torque about $P$ when the arm is at an angle $\theta$. Use $m$, $g$, $L$ and $\theta$.`,
        figure: fig('swingrod', { deg: 34, ball: ' ', w: [{ at: 0.5, label: '3mg', len: 44 }, { at: 1, label: 'mg', len: 30 }], pivot: 'P', ang: 'θ', px: 92, py: 50, len: 140 }, 'The arm at the angle theta. The weight 3mg acts at its middle and the weight mg at the lamp. Both point straight down.'),
        pts: [{ t: R`For a level lever arm with $\cos\theta$ for at least one of the weights`, a: R`The middle of the bar is a level distance $\frac{L}{2}\cos\theta$ from $P$. The lamp is $L\cos\theta$ away.` }, { t: 'For adding the torques of both weights correctly', a: R`$\tau = (3mg)\frac{L}{2}\cos\theta + (mg)L\cos\theta = \frac{5}{2}mgL\cos\theta$` }],
        slip: R`Using $\sin\theta$. Test it with the start: at $\theta = 0$ the torque is the greatest, and $\sin 0 = 0$.` },
      { at: ['c'], q: R`Derive an expression for the angular acceleration at the moment the arm is let go.`,
        pts: [{ t: 'For net torque equals inertia times angular acceleration, with parts (a) and (b)', a: R`$\frac{5}{2}mgL\cos\theta = 2mL^2\alpha$` }, { t: R`For putting in $\theta = 0$ and simplifying`, a: R`$\alpha = \frac{5g}{4L}$. The mass cancels.` }],
        slip: R`Using $\alpha = \frac{g}{L}$, as if the lamp end were falling freely. The whole arm decides how fast it turns.` },
      { at: ['d'], draw: true, q: R`Sketch two graphs against time $t$: the size of the net torque $\tau$, and the angular speed $\omega$. Both go from the moment of release until the arm hangs straight down.`,
        pts: [{ t: 'For a torque that starts at its greatest value and ends at zero', a: R`$\cos\theta$ goes from $1$ to $0$.` }, { t: 'For a torque curve that is level at first and then drops more and more steeply', a: 'At first the arm hardly moves, so the torque hardly changes. Later the arm is fast, and the torque drops quickly.' }, { t: 'For an angular speed that starts at zero and rises the whole time', a: 'The torque always points the way the arm turns, so the arm keeps speeding up.' }, { t: 'For an angular speed whose slope shrinks to zero at the end', a: R`The slope of $\omega$ is $\alpha$. It shrinks together with the torque, so the curve is level at the end.` }],
        figure: fig('sketches', { panels: [{ y: 'τ', pts: ARM.torque, range: [0, 2.8] }, { y: 'ω', pts: ARM.omega, range: [0, 1.75] }] }, 'Left: the torque starts high and level, then drops more and more steeply to zero. Right: the angular speed rises from zero, steeply at first, and levels off at the end.'),
        slip: R`Ending the graph of $\omega$ at zero. The torque is zero at the bottom, but the arm moves fastest there.` },
      { at: ['e'], lead: R`A student says: "I know $\alpha$ at the start, so I can use $\omega^2 = 2\alpha\theta$ to find the angular speed at the bottom."`, q: 'Does this give an angular speed that is too big, too small, or correct? Justify your answer.',
        pts: [{ t: 'For "too big," with an attempt at a relevant reason', a: 'Too big.' }, { t: 'For saying that the angular acceleration gets smaller on the way down', a: R`That formula needs a constant $\alpha$. Here the lever arms of the weights get shorter as the arm swings down, so $\alpha$ shrinks to zero. The student uses the greatest value for the whole trip.` }],
        slip: 'Saying "too small, because the arm gets faster." The speed grows, but it grows more and more slowly.' },
      { at: ['f'], lead: R`Because $\alpha = \frac{d\omega}{dt}$ and $\omega = \frac{d\theta}{dt}$, you can write $\omega\,d\omega = \alpha\,d\theta$.`, q: 'Use this to derive an expression for the speed of the lamp at the moment the arm hangs straight down.',
        pts: [{ t: R`For an integral that keeps $\alpha$ as a function of $\theta$`, a: R`$\int_0^{\omega} \omega'\,d\omega' = \int_0^{\pi/2} \frac{5g}{4L}\cos\theta\,d\theta$` }, { t: 'For a correct angular speed', a: R`$\frac{1}{2}\omega^2 = \frac{5g}{4L}\left[\sin\theta\right]_0^{\pi/2} = \frac{5g}{4L}$, so $\omega = \sqrt{\frac{5g}{2L}}$.` }, { t: R`For $v = r\omega$ with $r = L$`, a: R`$v = L\omega = \sqrt{\frac{5gL}{2}}$` }],
        other: R`<b>Energy, which comes in Unit 6.</b> 1 point for setting the lost height energy $3mg\frac{L}{2} + mgL$ equal to $\frac{1}{2}I\omega^2$. 1 point for $\omega$. 1 point for $v = L\omega$.`,
        slip: R`Taking the speed of the middle of the bar. The lamp is at the full distance $L$, so it moves twice as fast as the middle.` },
    ] },

  { id: 'mech-frq-disk', unit: 5, kind: 'Balance, then the two-step', title: 'A wheel between a spring and a block', mins: 20,
    stem: R`<p>A heavy wheel is a solid disk of mass $M = 4.0$ kg and radius $R = 0.20$ m. It turns on a smooth axle through its center, at the top of a fixed post. A light string runs over the wheel and never slips on it. On the left, the string is tied to a spring that is bolted to the floor, with spring constant $k = 150$ N/m. On the right, it holds a block of mass $m = 3.0$ kg. Everything is at rest, as shown.</p>
<p>The rotational inertia of a solid disk about its center is $\frac{1}{2}MR^2$. Use $g = 10\ \text{m/s}^2$.</p>`,
    figure: fig('spool', { mode: 'spring', names: { m: 'm', M: 'M', R: 'R', k: 'k' } }, 'A wheel of mass M and radius R on a post. A string over the wheel goes to a spring k on the floor on the left and to a hanging block m on the right.'),
    parts: [
      { at: ['a'], q: 'How far is the spring stretched? Start from the torques on the wheel.',
        pts: [{ t: 'For using that the net torque on the resting wheel is zero', a: R`The spring side turns the wheel one way, and the block side turns it the other way: $(kx)R = (mg)R$.` }, { t: 'For a correct stretch with units', a: R`$x = \frac{mg}{k} = \frac{30}{150} = 0.20$ m` }],
        slip: R`Adding the weight of the wheel to the block. The axle carries the wheel, and its weight makes no torque about its own center.` },
      { at: ['b'], lead: 'The string is now cut just above the spring. The block starts to fall and turns the wheel.', draw: true, q: 'Draw the wheel by itself right after the cut. Add an arrow with a name for each force on it.',
        pts: [{ t: 'For the pull of the string, straight down at the right edge of the wheel', a: R`$T$: it is the only force that turns the wheel.` }, { t: 'For the weight of the wheel, straight down from its center', a: R`$Mg = 40$ N` }, { t: 'For the push of the axle, straight up at the center', a: R`$N$: it holds the wheel up, so $N = Mg + T$.` }],
        figure: fig('wheels', { disks: [{ cx: 150, cy: 104, R: 48, pts: [{ at: 0, arrows: [{ deg: -90, len: 34, label: 'T', cls: 'qf-acc' }] }, { at: 90, q: 0, arrows: [{ deg: -90, len: 62, label: 'Mg', cls: 'qf-neg' }, { deg: 90, len: 84, label: 'N', cls: 'qf-acc2' }] }] }] }, 'The wheel alone. T points down at its right edge. Mg points down from the center, and N points up from the center.'),
        note: R`Drawing the force $mg$ of the block on the wheel does not earn the first point. The block pulls on the string, and the string pulls on the wheel.`,
        slip: R`Drawing a force at the left edge. After the cut, nothing pulls there.` },
      { at: ['c'], q: 'Find the acceleration of the block while it falls.',
        pts: [{ t: 'For step one, the forces on the block alone', a: R`Down is positive for the block: $mg - T = ma$.` }, { t: 'For step two, the torque on the wheel alone', a: R`$TR = \frac{1}{2}MR^2\alpha$` }, { t: 'For connecting the two with the string', a: R`The string does not slip, so $a = \alpha R$. Then $T = \frac{1}{2}Ma$.` }, { t: 'For putting them together and getting a correct answer', a: R`$mg = \left(m + \frac{1}{2}M\right)a$, so $a = \frac{30}{3.0 + 2.0} = 6.0\ \text{m/s}^2$.` }],
        figure: fig('spool', { names: { m: 'm', M: 'M', R: 'R' }, show: ['T', 'TD', 'w', 'a', 'al'] }, 'The two steps in one picture. The block has T up and mg down and accelerates down. The wheel has T down at its right edge and turns clockwise.'),
        slip: R`Setting $T = mg$ in step two. Then the block would have no net force and could not speed up.` },
      { at: ['d'], q: 'Is the tension on the right side now greater than, less than, or equal to what it was before the cut? Give both values and explain the difference.',
        pts: [{ t: 'For both values and "less than"', a: R`Before the cut the block was at rest, so $T = mg = 30$ N. Now $T = \frac{1}{2}Ma = \frac{1}{2}(4.0)(6.0) = 12$ N, which is less.` }, { t: 'For a reason that uses the net force on the block', a: 'The block speeds up downward, so the net force on it points down. The string has to pull with less than the weight.' }],
        slip: 'Saying "equal, because the same block hangs there." That is true only while the block is at rest or moves at constant speed.' },
      { at: ['e'], q: R`The block hits the floor after falling $0.75$ m. Find the angular speed of the wheel at that moment.`,
        pts: [{ t: 'For the speed of the block from its constant acceleration', a: R`$v^2 = 2ah = 2(6.0)(0.75) = 9.0$, so $v = 3.0$ m/s.` }, { t: 'For turning it into an angular speed', a: R`$\omega = \frac{v}{R} = \frac{3.0}{0.20} = 15$ rad/s` }],
        other: R`<b>All in angles.</b> 1 point for $\alpha = \frac{a}{R} = 30\ \text{rad/s}^2$ and $\theta = \frac{h}{R} = 3.75$ rad. 1 point for $\omega = \sqrt{2\alpha\theta} = 15$ rad/s.`,
        slip: R`Multiplying by $R$ instead of dividing. A small wheel has to spin fast to keep up with the string.` },
      { at: ['f'], draw: true, q: R`The block stays on the floor, and the string on the right goes loose. Sketch the angular speed of the wheel against time, from the cut until $0.50$ s after the block lands.`,
        pts: [{ t: 'For a straight line that rises from zero until the block lands', a: R`The angular acceleration is constant. The block lands at $t = \frac{v}{a} = \frac{3.0}{6.0} = 0.50$ s.` }, { t: 'For a level line after that, at the value from part (e)', a: R`A loose string does not pull. With no torque, the wheel keeps turning at $15$ rad/s.` }],
        figure: fig('plot', { x: [0, 1, 0.25], y: [0, 20, 5], xl: 't (s)', yl: 'ω (rad/s)', curves: [{ pts: [[0, 0], [0.5, 15], [1, 15]], cls: 'qf-net' }], marks: [[0.5, 15, 'block lands', 'middle']], tall: 220 }, 'The angular speed rises in a straight line from zero to 15 rad/s at 0.50 s and then stays level.'),
        slip: 'Letting the line drop to zero when the block lands. The block stops, but nothing stops the wheel.' },
    ] },
];
