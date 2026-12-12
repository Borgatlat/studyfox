// Original free-response questions for AP Physics C: E&M, one per lesson in Units 8-10. DOM-free.
// OFF for now: free response will start with Mechanics. With FRQ_ON false, no lesson or practice page shows any of these.
// To use them: set FRQ_ON to true (practice list, js/views/ap.js) and add { type: 'frq', id } blocks to lessons. js/ui/frq.js draws one.
// Text is HTML with math between dollar signs. Every scoring point has the line of work that earns it:
//   parts [{ q, draw?: answered with a drawing, figure?: shown with the answer, pts: [{ a: model line, t: what earns it }], slip }]
// Numbers are recomputed in tests/em-frq.test.js.
export const FRQ_ON = false;

const R = String.raw;
const fig = (kind, params, alt) => ({ kind, params, alt });

export const FRQ_TYPES = {
  mr: { name: 'Mathematical routines', about: 'Work out symbols and numbers, and show each step.' },
  tbr: { name: 'Translation between representations', about: 'Connect a drawing, an equation and a graph of the same situation.' },
  eda: { name: 'Experimental design and analysis', about: 'Plan an experiment, then use data to find a value.' },
  qqt: { name: 'Qualitative/quantitative translation', about: 'Make a claim in words, derive it, then compare the two.' },
};

export const FRQS = [
  { id: 'em-frq-balance', course: 'coulomb', lesson: 1, unit: 8, type: 'qqt', title: 'A bead that stays put',
    stem: R`<p>Two small beads are fixed on a smooth straight wire a distance $d$ apart. The left bead has charge $+4q$ and the right bead has charge $+q$. A third bead with charge $+Q$ is placed on the wire between them. At one spot, it stays at rest.</p>`,
    figure: fig('line-charges', { charges: ['+', '+'], labels: ['+4q', '+q'], gaps: ['d'] }, 'A positive bead labeled plus 4q on the left and a positive bead labeled plus q on the right, a distance d apart.'),
    parts: [
      { q: R`Is the resting spot closer to the $+4q$ bead, closer to the $+q$ bead, or exactly halfway? Explain <b>without using equations</b>.`,
        pts: [{ a: 'It is closer to the $+q$ bead.', t: 'Says closer to $+q$' }, { a: 'At the same distance, the $+4q$ bead pushes harder than the $+q$ bead.', t: 'Compares the two pushes at equal distances' }, { a: 'Electric force gets weaker with distance. So the third bead has to be farther from $+4q$ for the two pushes to match.', t: 'Uses distance to explain how the pushes become equal' }],
        slip: 'Saying "closer to $+4q$ because it is stronger." The stronger push needs <b>more</b> distance, not less.' },
      { q: R`Let $x$ be the distance from the $+4q$ bead to the resting spot. Derive $x$ in terms of $d$.`,
        pts: [{ a: R`At rest, the two pushes are equal: $\frac{k(4q)Q}{x^2} = \frac{k(q)Q}{(d-x)^2}$.`, t: 'Sets the two forces equal' }, { a: R`The distances are $x$ from the left bead and $d - x$ from the right bead.`, t: 'Uses $x$ and $d-x$, each one squared' }, { a: R`Cancel $k$, $q$ and $Q$, then take the square root: $2(d-x) = x$, so $x = \frac{2d}{3}$.`, t: R`Gets $x = \frac{2d}{3}$` }],
        slip: R`Forgetting the square root and writing $4(d-x) = x$.` },
      { q: R`The third bead is swapped for one with charge $-Q$ at the same spot. Is the net force on it still zero? Explain how your equation in part B shows this.`,
        pts: [{ a: 'Yes, the net force is still zero.', t: 'Says it is still zero' }, { a: R`$Q$ cancels out of the equation in part B, so its size and sign don't matter. Both pushes turn into pulls, but they stay equal and opposite.`, t: 'Points out that $Q$ cancels, or that both forces flip' }],
        slip: R`Thinking the bead would <b>stay</b> there if nudged. The force is zero at that spot, but after a small nudge toward either bead, $-Q$ gets pulled the rest of the way.` },
    ] },

  { id: 'em-frq-bisector', course: 'point-fields', lesson: 2, unit: 8, type: 'tbr', title: 'The field above two charges',
    stem: R`<p>Two charges, each $+q$, are fixed at $x = -a$ and $x = +a$ on the $x$-axis. Point P (the ringed spot at the top) is on the $y$-axis, a distance $y$ above the origin.</p>`,
    figure: fig('charges-shape', { shape: 'triangle', charges: [null, '+q', '+q'], target: 0 }, 'Two positive charges at the bottom corners of a triangle, with point P at the top corner, the same distance from each.'),
    parts: [
      { draw: true, q: 'On a sketch, draw arrows at P for the field from each charge and for the total field. Longer arrows mean stronger fields.',
        figure: fig('charges-shape', { shape: 'triangle', charges: [null, '+q', '+q'], target: 0, arrows: [{ at: 0, deg: 59, label: '' }, { at: 0, deg: 121, label: '' }] }, 'The same two charges. At P, one arrow points up and to the right and an equal arrow points up and to the left.'),
        pts: [{ a: 'Each arrow points straight away from the charge that makes it.', t: 'Both arrows point away from their charges' }, { a: 'The two arrows are the same length, because P is the same distance from equal charges.', t: 'The arrows have equal lengths' }, { a: 'The sideways parts cancel, so the total field points straight up.', t: 'The total field points in the $+y$ direction' }],
        slip: 'Drawing the arrows toward the charges. Fields point <b>away</b> from positive charge.' },
      { q: R`Derive an expression for the size of the total field at P in terms of $q$, $a$, $y$ and constants.`,
        pts: [{ a: R`The distance from each charge to P is $r = \sqrt{a^2 + y^2}$.`, t: 'Finds the distance' }, { a: R`Each charge makes a field of size $\frac{kq}{a^2+y^2}$.`, t: 'Uses the point-charge field with that distance' }, { a: R`Only the upward parts add. The upward fraction of each is $\frac{y}{\sqrt{a^2+y^2}}$.`, t: 'Keeps only the $y$ parts, with the right fraction' }, { a: R`$E = 2\cdot\frac{kq}{a^2+y^2}\cdot\frac{y}{\sqrt{a^2+y^2}} = \frac{2kqy}{(a^2+y^2)^{3/2}}$`, t: 'Correct final expression, with the 2' }],
        slip: R`Adding the full sizes to get $\frac{2kq}{a^2+y^2}$. That ignores the sideways parts canceling.` },
      { draw: true, q: R`Sketch a graph of $E$ against $y$, starting at $y = 0$.`,
        figure: fig('graph', { x: 'y', y: 'E', points: Array.from({ length: 41 }, (_, i) => { const y = i / 8; return [y, y / (1 + y * y) ** 1.5]; }) }, 'A curve that starts at zero, rises to one peak, then falls toward zero.'),
        pts: [{ a: 'The graph starts at zero. At the origin the two fields are equal and opposite.', t: 'Starts at $E = 0$' }, { a: 'It rises to a single peak, then falls.', t: 'Has one maximum' }, { a: 'Far away it gets closer and closer to zero but never reaches it.', t: 'Approaches zero for large $y$' }],
        slip: R`Starting at a maximum, as if $E$ always drops with distance. That's only true for one charge by itself.` },
      { q: R`Use your expression to find the value of $y$ where $E$ is largest. Then say how this fits your graph.`,
        pts: [{ a: R`Set $\frac{dE}{dy} = 0$. This gives $(a^2 + y^2) - 3y^2 = 0$.`, t: 'Sets the derivative equal to zero' }, { a: R`So $y = \frac{a}{\sqrt{2}}$. This is the peak in the sketch: above zero, and at just one place.`, t: R`Gets $y = \frac{a}{\sqrt2}$ and matches it to the peak` }],
        slip: 'Forgetting the product or quotient rule. $y$ is on the top <b>and</b> the bottom.' },
    ] },

  { id: 'em-frq-rod', course: 'continuous-charge', lesson: 3, unit: 8, type: 'mr', title: 'A rod with uneven charge',
    stem: R`<p>A thin rod lies on the $x$-axis from $x = 0$ to $x = L$. Its charge per length is $\lambda(x) = \beta x^2$, where $\beta$ is a positive constant.</p>`,
    figure: fig('rod-density', {}, 'A rod along the x-axis from 0 to L, shaded darker toward the right end, where there is more charge.'),
    parts: [
      { q: R`Derive the total charge on the rod in terms of $\beta$ and $L$.`,
        pts: [{ a: R`A small piece of length $dx$ has charge $dq = \lambda\,dx = \beta x^2\,dx$.`, t: R`Writes $dq = \lambda\,dx$` }, { a: R`Add up the whole rod: $Q = \int_0^L \beta x^2\,dx$.`, t: 'Integrates from 0 to $L$' }, { a: R`$Q = \frac{\beta L^3}{3}$`, t: 'Correct answer' }],
        slip: R`Multiplying the charge per length at the end by $L$ to get $\beta L^3$. That only works when the charge is spread evenly.` },
      { q: R`Derive the size of the electric field at the origin, and give its direction.`,
        pts: [{ a: R`The piece at $x$ is a distance $x$ from the origin, so $dE = \frac{k\,dq}{x^2}$.`, t: 'Uses the point-charge field for one small piece' }, { a: R`Put in $dq$: $dE = \frac{k\beta x^2\,dx}{x^2} = k\beta\,dx$.`, t: R`Substitutes $dq = \beta x^2\,dx$` }, { a: R`$E = \int_0^L k\beta\,dx = k\beta L$`, t: R`Gets $E = k\beta L$ (or $\frac{\beta L}{4\pi\varepsilon_0}$)` }, { a: R`The rod is positive and lies to the right, so the field points left, in the $-x$ direction.`, t: 'Correct direction' }],
        slip: R`Putting the whole charge at the center of the rod and using $\frac{kQ}{(L/2)^2}$. Each piece is at its own distance.` },
      { q: R`An electron (mass $m$, charge $-e$) is released from rest at the origin. Find the size and direction of its acceleration at that moment.`,
        pts: [{ a: R`The force has size $F = eE = ek\beta L$.`, t: R`Uses $F = |q|E$ with the field from part B` }, { a: R`$a = \frac{F}{m} = \frac{ek\beta L}{m}$`, t: "Uses Newton's second law" }, { a: R`The electron is negative, so it accelerates opposite to the field: to the right, toward the rod.`, t: 'Correct direction, with a reason' }],
        slip: 'Giving the same direction as the field. Negative charges are pushed the opposite way.' },
    ] },

  { id: 'em-frq-box', course: 'gauss', lesson: 4, unit: 8, type: 'mr', title: 'A box in a changing field',
    stem: R`<p>An imaginary cube with sides $0.30$ m has its left face at $x = 0$ and its right face at $x = 0.30$ m. The electric field points in the $+x$ direction everywhere. Its size is $E(x) = 50 + 200x$, with $E$ in N/C and $x$ in meters. Use $\varepsilon_0 = 8.85\times10^{-12}\ \text{C}^2/(\text{N·m}^2)$.</p>`,
    figure: fig('flux-box', { up: true }, 'A cube with electric field arrows pointing right. The field is stronger at the right face.'),
    parts: [
      { q: 'Calculate the electric flux through the left face. Include its sign.',
        pts: [{ a: R`Flux is $\Phi = \vec{E}\cdot\vec{A}$, with $\vec{A}$ pointing out of the box.`, t: 'Uses field times area, with the outward direction' }, { a: 'On the left face, outward is to the left, but the field points right. So the flux is negative.', t: 'Negative sign, with a reason' }, { a: R`$\Phi = -(50)(0.30)^2 = -4.5\ \text{N·m}^2/\text{C}$`, t: 'Correct value' }],
        slip: 'Dropping the minus sign. Field going <b>into</b> a closed surface counts as negative.' },
      { q: 'Calculate the flux through the right face.',
        pts: [{ a: R`At $x = 0.30$ m, $E = 50 + 200(0.30) = 110$ N/C.`, t: 'Finds the field at the right face' }, { a: R`$\Phi = (110)(0.30)^2 = +9.9\ \text{N·m}^2/\text{C}$`, t: 'Correct value, positive' }],
        slip: 'Using $50$ N/C again. The field changes with $x$.' },
      { q: 'What is the flux through each of the other four faces? Explain.',
        pts: [{ a: 'It is zero for all four.', t: 'Says zero' }, { a: 'The field runs along these faces, so it never passes through them.', t: 'Explains that the field is parallel to the faces' }],
        slip: R`Saying it's zero "because the field is zero there." The field isn't zero. It just doesn't cross the face.` },
      { q: 'Calculate the net charge inside the cube.',
        pts: [{ a: R`Net flux: $-4.5 + 9.9 + 0 = 5.4\ \text{N·m}^2/\text{C}$.`, t: 'Adds the flux from all six faces' }, { a: R`Gauss's law: $\Phi_{net} = \frac{q_{enc}}{\varepsilon_0}$, so $q_{enc} = \varepsilon_0\Phi_{net}$.`, t: "Uses Gauss's law" }, { a: R`$q_{enc} = (8.85\times10^{-12})(5.4) = +4.8\times10^{-11}$ C`, t: 'Correct value with units' }],
        slip: R`Using only the right face. Gauss's law needs the flux through the <b>whole</b> surface.` },
    ] },

  { id: 'em-frq-cylinder', course: 'gauss-symmetry', lesson: 5, unit: 8, type: 'tbr', title: 'Inside a charged plastic rod',
    stem: R`<p>A very long, solid plastic rod has radius $R$. Positive charge is spread evenly through it, with charge per volume $\rho$. The picture looks at the rod from its end. Point P is a distance $r$ from the center line.</p>`,
    figure: fig('sphere-r', { r: 0.5 }, 'End view of a solid rod of radius R. A dashed circle of radius r inside it passes through point P.'),
    parts: [
      { q: R`Use Gauss's law to derive the field inside the rod, where $r$ is less than $R$.`,
        pts: [{ a: R`Use an imaginary cylinder of radius $r$ and length $\ell$ on the same center line. Its flux is $E(2\pi r\ell)$. Nothing goes through the flat ends.`, t: 'Picks a matching cylinder and writes its flux' }, { a: R`It holds charge $q_{enc} = \rho(\pi r^2\ell)$.`, t: 'Finds the charge inside radius $r$ only' }, { a: R`$E(2\pi r\ell) = \frac{\rho\pi r^2\ell}{\varepsilon_0}$, so $E = \frac{\rho r}{2\varepsilon_0}$.`, t: 'Correct expression' }],
        slip: R`Using the rod's full radius $R$ for the charge. Only the charge inside your surface counts.` },
      { q: R`Derive the field outside the rod, where $r$ is greater than $R$.`,
        pts: [{ a: R`The flux has the same form: $E(2\pi r\ell)$.`, t: 'Uses a cylinder with radius $r$ larger than $R$' }, { a: R`Now all the charge is inside: $q_{enc} = \rho(\pi R^2\ell)$.`, t: 'Charge stops at $R$' }, { a: R`$E = \frac{\rho R^2}{2\varepsilon_0 r}$`, t: 'Correct expression' }],
        slip: R`Writing $\frac{1}{r^2}$. That's for a ball. A long rod's field drops as $\frac{1}{r}$.` },
      { draw: true, q: R`Sketch $E$ against $r$ from $r = 0$ to $r = 4R$.`,
        figure: fig('graph', { x: 'r', y: 'E', points: [[0, 0], ...Array.from({ length: 31 }, (_, i) => [1 + i / 10, 1 / (1 + i / 10)])], marks: [[1, 1, 'r = R']] }, 'A straight line from zero up to a peak at r equals R, then a curve that falls like one over r.'),
        pts: [{ a: 'Inside, it is a straight line starting at zero.', t: 'Straight line from the origin' }, { a: R`The peak is at $r = R$, and there is no jump there.`, t: 'Peak at $R$, with both pieces meeting' }, { a: R`Outside, it curves down. At $2R$ it is half the peak, and at $4R$ it is a quarter.`, t: 'Falling curve that never reaches zero' }],
        slip: 'Drawing the field as zero inside. That is true for metal, not for charged plastic.' },
      { q: R`A classmate says: "If the rod were twice as thick, with the same $\rho$, the field at a point outside would be twice as big." Is the classmate right? Use your work to explain.`,
        pts: [{ a: 'No, the classmate is wrong.', t: 'Disagrees' }, { a: R`Outside, $E = \frac{\rho R^2}{2\varepsilon_0 r}$, so $E$ depends on $R^2$.`, t: 'Uses the expression from part B' }, { a: 'Doubling $R$ gives 4 times the charge per length, so the field is 4 times as big.', t: 'Says 4 times' }],
        slip: 'Forgetting that area grows with the square of the radius.' },
    ] },

  { id: 'em-frq-track', course: 'potential', lesson: 6, unit: 9, type: 'mr', title: 'Pushed along a track',
    stem: R`<p>A bead with charge $Q = +5.0\ \mu\text{C}$ is fixed at one end of a smooth, level track. A second bead has charge $q = +4.0\ \mu\text{C}$ and mass $2.0\times10^{-3}$ kg. It is released from rest $0.20$ m from the fixed bead. Use $k = 8.99\times10^9\ \text{N·m}^2/\text{C}^2$.</p>`,
    figure: fig('line-charges', { charges: ['+', '+'], labels: ['Q', 'q'], gaps: ['0.20 m'] }, 'A fixed positive bead Q and a positive bead q, 0.20 meters apart.'),
    parts: [
      { q: 'Calculate the electric potential energy when the bead is released.',
        pts: [{ a: R`$U = \frac{kQq}{r}$`, t: 'Uses potential energy with $r$, not $r^2$' }, { a: R`$U = \frac{(8.99\times10^9)(5.0\times10^{-6})(4.0\times10^{-6})}{0.20} = 0.90$ J`, t: 'Correct value with units' }],
        slip: R`Dividing by $r^2$. That gives the force, in newtons.` },
      { q: 'Calculate the speed of the moving bead when it is $0.50$ m from the fixed bead.',
        pts: [{ a: R`Energy is conserved: $U_i = U_f + K$.`, t: 'Uses conservation of energy' }, { a: R`At $0.50$ m, $U_f = 0.36$ J, so $K = 0.90 - 0.36 = 0.54$ J.`, t: 'Finds the energy turned into motion' }, { a: R`$v = \sqrt{\frac{2K}{m}} = \sqrt{\frac{2(0.54)}{2.0\times10^{-3}}} = 23$ m/s`, t: 'Correct speed' }],
        slip: R`Using all $0.90$ J. Some energy is still stored at $0.50$ m.` },
      { q: 'Calculate the highest speed the bead can reach on a very long track.',
        pts: [{ a: 'Very far away, $U$ is almost zero, so all $0.90$ J becomes kinetic energy.', t: 'Says the final potential energy is zero' }, { a: R`$v = \sqrt{\frac{2(0.90)}{2.0\times10^{-3}}} = 30$ m/s`, t: 'Correct speed' }],
        slip: 'Thinking the speed grows forever. It levels off, because there is only so much stored energy.' },
      { q: R`For part B, a student finds the force at $0.20$ m, divides by the mass, and uses $v^2 = 2a\,\Delta x$. Is the student's speed too high, too low, or correct? Explain.`,
        pts: [{ a: 'It is too high.', t: 'Says too high' }, { a: 'The push gets weaker as the beads move apart.', t: 'Says the force drops with distance' }, { a: R`That formula only works when the acceleration stays the same. Using the starting value the whole way counts too much push.`, t: "Explains why the formula doesn't apply" }],
        slip: 'Using constant-acceleration formulas with a force that changes. Use energy instead.' },
    ] },

  { id: 'em-frq-vgraph', course: 'potential-shapes', lesson: 7, unit: 9, type: 'tbr', title: 'From a V graph to a field',
    stem: R`<p>The graph shows the electric potential $V$, in volts, along the $x$-axis, in meters. It is made of three straight pieces: from $(0,\ 0)$ to $(0.2,\ 40)$, then to $(0.6,\ 40)$, then to $(1.0,\ -20)$. Use $e = 1.60\times10^{-19}$ C and a proton mass of $1.67\times10^{-27}$ kg.</p>`,
    figure: fig('graph', { x: 'x', y: 'V', points: [[0, 0], [0.2, 40], [0.6, 40], [1.0, -20]], marks: [[0.2, 40, '(0.2, 40)'], [0.6, 40, '(0.6, 40)'], [1.0, -20, '(1.0, −20)']] }, 'A graph of V against x. It rises from 0 to 40 volts at 0.2 meters, stays flat until 0.6 meters, then falls to negative 20 volts at 1.0 meter.'),
    parts: [
      { q: R`Calculate the electric field $E_x$ in each of the three regions, with signs.`,
        pts: [{ a: R`The field is the negative of the slope: $E_x = -\frac{dV}{dx}$.`, t: 'Uses the slope of the graph' }, { a: R`The slopes are $\frac{40}{0.2} = 200$, $0$, and $\frac{-60}{0.4} = -150$ V/m.`, t: 'Correct sizes: 200, 0 and 150' }, { a: R`So $E_x = -200$ V/m, then $0$, then $+150$ V/m.`, t: 'Correct signs' }],
        slip: 'Forgetting the minus sign. The field points <b>downhill</b> in potential.' },
      { draw: true, q: R`Sketch $E_x$ against $x$.`,
        figure: fig('graph', { x: 'x', y: 'E', points: [[0, -200], [0.2, -200], [0.2, 0], [0.6, 0], [0.6, 150], [1.0, 150]], marks: [[0.1, -200, '−200'], [0.8, 150, '+150']] }, 'A graph of field against x with three flat pieces: negative 200, then zero, then positive 150.'),
        pts: [{ a: 'Each straight piece of the $V$ graph gives a flat piece here.', t: 'Three flat pieces' }, { a: R`The middle piece, from $0.2$ to $0.6$ m, sits on the axis.`, t: 'Zero in the middle' }, { a: 'The left piece is below the axis. The right piece is above it, and not as tall as the left one is deep.', t: 'Correct signs and relative sizes' }],
        slip: 'Copying the shape of the $V$ graph. $E$ shows how <b>steep</b> $V$ is, not how high.' },
      { q: R`A proton is released from rest at $x = 0.8$ m. Which way does it move, and how fast is it going at $x = 1.0$ m?`,
        pts: [{ a: R`The field there points in the $+x$ direction, so the proton moves right.`, t: 'Correct direction' }, { a: R`$V$ drops from $10$ V to $-20$ V, so $K = e(30\ \text{V}) = 4.8\times10^{-18}$ J.`, t: R`Uses $K = q|\Delta V|$ with $30$ V` }, { a: R`$v = \sqrt{\frac{2(4.8\times10^{-18})}{1.67\times10^{-27}}} = 7.6\times10^4$ m/s`, t: 'Correct speed' }],
        slip: R`Using $60$ V, the drop for the whole piece. The proton starts partway down, where $V = 10$ V.` },
      { q: R`An electron is placed at rest at $x = 0.4$ m. Describe what it does. Explain using both graphs.`,
        pts: [{ a: 'It stays at rest.', t: 'Says it stays at rest' }, { a: 'The $V$ graph is flat there, so its slope is zero.', t: 'Uses the $V$ graph' }, { a: R`So the $E$ graph is zero there too, and there is no force, even though $V$ is $40$ V.`, t: 'Uses the $E$ graph and connects it to zero force' }],
        slip: 'Thinking a high potential means a big force. Only a <b>change</b> in $V$ from place to place means there is a force.' },
    ] },

  { id: 'em-frq-wired', course: 'conductors-equilibrium', lesson: 8, unit: 10, type: 'qqt', title: 'Two metal balls and a wire',
    stem: R`<p>Two metal balls have radius $a$ and radius $3a$. They are far apart and joined by a long, thin wire. Positive charge is placed on them, and everything settles.</p>`,
    figure: fig('wired-spheres', { r: [1, 3], labels: ['a', '3a'] }, 'A small metal ball of radius a and a large metal ball of radius 3a, joined by a long thin wire.'),
    parts: [
      { q: 'Just outside which ball is the electric field stronger, or is it the same for both? Explain <b>without using equations</b>.',
        pts: [{ a: 'It is stronger just outside the small ball.', t: 'Picks the small ball' }, { a: 'The wire lets charge move until both balls are at the same potential.', t: 'Says the potentials are equal' }, { a: 'The small ball holds less charge, but it is packed onto a much smaller surface. More charge per area means a stronger field.', t: 'Links crowded charge to a stronger field' }],
        slip: 'Picking the large ball because it has more charge. Spread-out charge makes a weaker field.' },
      { q: 'Derive the ratio of the field just outside the small ball to the field just outside the large ball.',
        pts: [{ a: R`Equal potentials: $\frac{kq_1}{a} = \frac{kq_2}{3a}$.`, t: 'Sets the potentials equal' }, { a: R`So $q_2 = 3q_1$.`, t: 'Finds how the charge is shared' }, { a: R`$E_1 = \frac{kq_1}{a^2}$ and $E_2 = \frac{k(3q_1)}{(3a)^2} = \frac{kq_1}{3a^2}$, so $\frac{E_1}{E_2} = 3$.`, t: 'Correct ratio, 3' }],
        slip: 'Setting the charges equal. Wires make <b>potentials</b> equal, not charges.' },
      { q: 'Does your answer to part B agree with part A? Explain why the result makes sense for any two sizes.',
        pts: [{ a: R`Yes. The ratio is more than 1, so the small ball has the stronger field.`, t: 'Compares the ratio to the claim' }, { a: R`Just outside a ball of radius $r$, $E = \frac{V}{r}$. With the same $V$, the smaller radius always has the stronger field.`, t: R`Uses $E = \frac{V}{r}$, or the same idea in words` }],
        slip: 'Only writing "yes." You need to say <b>what</b> agrees.' },
    ] },

  { id: 'em-frq-share', course: 'charging', lesson: 8, unit: 10, type: 'eda', title: 'Measuring a hidden charge',
    stem: R`<p>You have two identical small metal balls on plastic handles. One is charged and one is neutral. You also have a force sensor and a ruler. You want to find the charge on each ball after they touch.</p>
<p>Another group did this and got these results. $r$ is the distance between the centers, and $F$ is the force.</p>
<table><thead><tr><th>$r$ (m)</th><th>$F$ (mN)</th><th>$1/r^2$ (m⁻²)</th></tr></thead><tbody><tr><td>0.040</td><td>9.1</td><td>625</td></tr><tr><td>0.050</td><td>5.7</td><td>400</td></tr><tr><td>0.060</td><td>4.1</td><td>278</td></tr><tr><td>0.080</td><td>2.2</td><td>156</td></tr><tr><td>0.100</td><td>1.5</td><td>100</td></tr></tbody></table>`,
    parts: [
      { q: 'Describe a procedure. Say what you would measure, with what, and how you would cut down on error.',
        pts: [{ a: 'Touch the balls together, then separate them. They are identical, so each ends up with the same charge.', t: 'Shares the charge equally by touching' }, { a: 'Hold them a measured distance apart (center to center, with the ruler) and read the force sensor. Repeat for at least five distances.', t: 'Measures $F$ and $r$ for several distances' }, { a: 'Take each reading more than once and average. Only hold the plastic handles, so charge does not leak away through you.', t: 'Gives a sensible way to cut down on error' }],
        slip: "Measuring from the edges of the balls. Coulomb's law uses the distance between <b>centers</b>." },
      { q: R`What should you graph to get a straight line, and what does its slope equal? Let $q$ be the charge on each ball.`,
        pts: [{ a: R`Graph $F$ (vertical) against $\frac{1}{r^2}$ (horizontal).`, t: 'Picks two quantities that give a line' }, { a: R`$F = kq^2\cdot\frac{1}{r^2}$, so the slope is $kq^2$.`, t: R`Slope is $kq^2$` }],
        slip: R`Graphing $F$ against $r$. That gives a curve, so it has no single slope to use.` },
      { draw: true, q: 'Plot the data and draw a best-fit line.',
        figure: fig('graph', { x: '1/r²', y: 'F (mN)', points: [[0, 0.05], [640, 9.28]], marks: [[625, 9.1, '9.1'], [400, 5.7, '5.7'], [278, 4.1, '4.1'], [156, 2.2, '2.2'], [100, 1.5, '1.5']] }, 'Five data points close to a straight line that starts near zero.'),
        pts: [{ a: 'Label both axes with units, and use a scale that fills most of the graph.', t: 'Labeled axes with units and an even scale' }, { a: 'Plot all five points.', t: 'Points plotted correctly' }, { a: 'Draw one straight line that passes as close as it can to all the points.', t: 'One straight best-fit line' }],
        slip: 'Connecting the dots. A best-fit line is one straight line.' },
      { q: R`Use your line to find $q$. Use $k = 8.99\times10^9\ \text{N·m}^2/\text{C}^2$.`,
        pts: [{ a: R`Pick two points on the line, such as $(100,\ 1.5)$ and $(600,\ 8.7)$. The slope is $\frac{(8.7 - 1.5)\times10^{-3}\ \text{N}}{(600 - 100)\ \text{m}^{-2}} = 1.4\times10^{-5}\ \text{N·m}^2$.`, t: 'Finds the slope from the line, in newtons' }, { a: R`$q = \sqrt{\frac{1.4\times10^{-5}}{8.99\times10^9}} = 4.0\times10^{-8}$ C, or about $40$ nC`, t: 'Finds $q$ from the slope' }],
        slip: 'Leaving $F$ in millinewtons. Change it to newtons first.' },
    ] },

  { id: 'em-frq-epsilon', course: 'conductors', lesson: 9, unit: 10, type: 'eda', title: 'Finding a constant of nature',
    stem: R`<p>You have two flat metal plates, each with area $0.040\ \text{m}^2$, some thin plastic spacers, and a meter that reads capacitance. You want to measure $\varepsilon_0$. Ignore any effect of the small spacers.</p>
<p>Here are the results for five gaps $d$.</p>
<table><thead><tr><th>$d$ (mm)</th><th>$C$ (pF)</th><th>$1/d$ (m⁻¹)</th></tr></thead><tbody><tr><td>1.0</td><td>359</td><td>1000</td></tr><tr><td>1.5</td><td>241</td><td>667</td></tr><tr><td>2.0</td><td>182</td><td>500</td></tr><tr><td>3.0</td><td>123</td><td>333</td></tr><tr><td>4.0</td><td>94</td><td>250</td></tr></tbody></table>`,
    parts: [
      { q: 'Describe a procedure that would give data like this.',
        pts: [{ a: 'Measure the length and width of a plate to get its area.', t: 'Gets the plate area' }, { a: 'Set the gap with spacers, measure it, and read the capacitance on the meter.', t: 'Measures $d$ and $C$ together' }, { a: 'Repeat for at least five gaps. Keep the plates lined up, and take each reading more than once.', t: 'Several gaps, with something held the same or repeated' }],
        slip: 'Changing the gap <b>and</b> the area at once. Change one thing at a time.' },
      { q: R`What should you graph to get a straight line, and what does its slope equal?`,
        pts: [{ a: R`Graph $C$ (vertical) against $\frac{1}{d}$ (horizontal).`, t: 'Picks two quantities that give a line' }, { a: R`$C = \varepsilon_0 A\cdot\frac{1}{d}$, so the slope is $\varepsilon_0 A$.`, t: R`Slope is $\varepsilon_0 A$` }],
        slip: R`Calling the slope $\varepsilon_0$. The area is in there too.` },
      { q: R`Use the line to find $\varepsilon_0$.`,
        figure: fig('graph', { x: '1/d', y: 'C (pF)', points: [[0, 5.3], [1020, 366]], marks: [[1000, 359, '359'], [667, 241, '241'], [500, 182, '182'], [333, 123, '123'], [250, 94, '94']] }, 'Five data points on a straight line that crosses the vertical axis slightly above zero.'),
        pts: [{ a: R`All the points sit on the line, so use the first and last. The slope is $\frac{(359 - 94)\times10^{-12}\ \text{F}}{(1000 - 250)\ \text{m}^{-1}} = 3.5\times10^{-13}\ \text{F·m}$.`, t: 'Slope with correct powers of ten' }, { a: R`$\varepsilon_0 = \frac{3.5\times10^{-13}}{0.040} = 8.8\times10^{-12}\ \text{C}^2/(\text{N·m}^2)$`, t: 'Divides by the area to get a value close to the accepted one' }],
        slip: R`Forgetting that $1$ pF is $10^{-12}$ F.` },
      { q: R`The best-fit line crosses the vertical axis at about $5$ pF instead of $0$. Give a physical reason. Does this change your value of $\varepsilon_0$? Explain.`,
        pts: [{ a: 'The wires and the meter have a little capacitance of their own.', t: 'Gives a physical reason for extra capacitance' }, { a: 'It adds about the same amount to every reading, so the whole line moves up.', t: 'Says every point shifts by the same amount' }, { a: R`The slope stays the same, so $\varepsilon_0$ doesn't change.`, t: R`Says the slope and $\varepsilon_0$ don't change` }],
        slip: 'Answering only "human error." Name a real cause and say what it does to the graph.' },
    ] },

  { id: 'em-frq-circuit', course: 'dielectrics', lesson: 10, unit: 10, type: 'mr', title: 'Three capacitors and a slab',
    stem: R`<p>In the circuit shown, $C_1 = 6.0\ \mu\text{F}$, $C_2 = 2.0\ \mu\text{F}$ and $C_3 = 4.0\ \mu\text{F}$. The battery keeps $12$ V across the circuit the whole time.</p>`,
    figure: fig('cap-circuit', { layout: 'mixed', labels: ['C_1', 'C_2', 'C_3'] }, 'A battery connected to C1, which is in series with C2 and C3 side by side in parallel.'),
    parts: [
      { q: 'Calculate the equivalent capacitance of the circuit.',
        pts: [{ a: R`$C_2$ and $C_3$ are in parallel, so they add: $2.0 + 4.0 = 6.0\ \mu\text{F}$.`, t: 'Adds the parallel pair' }, { a: R`That pair is in series with $C_1$: $\frac{1}{C_{eq}} = \frac{1}{6.0} + \frac{1}{6.0}$.`, t: 'Combines in series with $C_1$' }, { a: R`$C_{eq} = 3.0\ \mu\text{F}$`, t: 'Correct value' }],
        slip: R`Stopping at $\frac{1}{C_{eq}} = \frac{1}{3.0}$ and forgetting to flip it.` },
      { q: R`Calculate the charge on $C_2$.`,
        pts: [{ a: R`The battery supplies $Q = C_{eq}\Delta V = (3.0)(12) = 36\ \mu\text{C}$. $C_1$ holds all of it, and the pair shares the same total.`, t: 'Finds the total charge' }, { a: R`The voltage across the pair is $\frac{36}{6.0} = 6.0$ V.`, t: 'Finds the voltage across $C_2$' }, { a: R`$Q_2 = (2.0)(6.0) = 12\ \mu\text{C}$`, t: 'Correct value' }],
        slip: R`Using the full $12$ V across $C_2$. Some of that voltage is across $C_1$.` },
      { q: R`A slab with $\kappa = 3.0$ now fills the gap of $C_2$. Calculate the new voltage across $C_2$.`,
        pts: [{ a: R`$C_2$ becomes $6.0\ \mu\text{F}$, the pair becomes $10\ \mu\text{F}$, and $C_{eq} = \frac{(6.0)(10)}{16} = 3.75\ \mu\text{F}$.`, t: 'Triples $C_2$ and finds the new equivalent' }, { a: R`The charge is $(3.75)(12) = 45\ \mu\text{C}$, so the pair's voltage is $\frac{45}{10} = 4.5$ V.`, t: 'Correct voltage' }],
        slip: R`Keeping $C_2$ at $6.0$ V. The battery fixes the <b>total</b> voltage, not the voltage on each capacitor.` },
      { q: 'Does the total energy stored in the circuit go up, go down, or stay the same when the slab goes in? Explain.',
        pts: [{ a: 'It goes up.', t: 'Says it goes up' }, { a: R`$U = \frac{1}{2}C_{eq}(\Delta V)^2$. The battery holds $\Delta V$ at $12$ V and $C_{eq}$ rises, so $U$ rises from $216$ to $270\ \mu\text{J}$.`, t: 'Uses fixed voltage and a larger capacitance' }],
        slip: R`Using $\frac{Q^2}{2C}$ and treating $Q$ as fixed. With a battery connected, $Q$ changes.` },
    ] },
];

export const frqPoints = (f) => f.parts.reduce((n, p) => n + p.pts.length, 0);
/** Suggested time: the exam gives 100 minutes for 40 points. */
export const frqMinutes = (f) => Math.round(frqPoints(f) * 2.5);
export const getFrq = (id) => FRQS.find((f) => f.id === id) || null;
