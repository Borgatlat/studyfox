// The 6 gold twins: original StudyFox questions modeled on the skill and trap of a private reference question
// (docs/courses/EM_QUESTION_STYLE.md). They are the examples for every later E&M prompt and the first test fixtures.
// Each has check(), which recomputes the answer and every trap from scratch; tools/em-gold/check.mjs runs them.
const k = 8.99e9;
const near = (a, b, tol = 0.02) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-30);

export const GOLD = [
  {
    id: 'em-gold-1', ref: 'r06', unit: 8, concept: 'Charged pendulum in a uniform field', difficulty: 3, format: 'which change works',
    figure: { kind: 'pendulum-field', params: { angle: 'θ', field: 'right', label: 'E' }, alt: 'A small bead hangs on a thread, pushed sideways by a horizontal electric field pointing right, so the thread makes angle θ with the vertical.' },
    stem: 'A plastic bead with mass $m$ and charge $+q$ dangles on a light thread in a lab on Earth. A uniform sideways electric field $E$ pushes on it, so the thread settles at angle $\\theta$ from straight down, as shown. The setup is rebuilt, with the same field $E$, on a planet whose gravitational field is $\\frac{1}{4}$ of Earth\'s. Which change to the bead keeps the thread at angle $\\theta$ there?',
    choices: [
      'Double the mass and halve the charge.',
      'Halve the mass and double the charge.',
      'Keep the mass and multiply the charge by 4.',
      'Double the charge and double the mass.',
    ],
    answer: 0,
    choiceExpl: [
      'Right. The angle depends only on $\\frac{qE}{mg}$. On the new planet $g$ is $\\frac{1}{4}$ as big, which multiplies the ratio by 4. Doubling $m$ and halving $q$ multiplies $\\frac{q}{m}$ by $\\frac{1}{2} \\cdot \\frac{1}{2} = \\frac{1}{4}$, so the ratio is back to where it was.',
      'This is the most common slip: it makes the electric push stronger, but the weaker gravity already makes the sideways push relatively stronger. $\\frac{q}{m}$ goes up by 4, and with $g$ down by 4 the ratio $\\frac{qE}{mg}$ is 16 times bigger, so the thread swings out much farther.',
      'Multiplying $q$ by 4 multiplies $\\frac{qE}{mg}$ by 4, on top of the factor of 4 from weaker gravity: 16 times bigger. You need to shrink $\\frac{q}{m}$, not grow it.',
      'Doubling both leaves $\\frac{q}{m}$ unchanged, so only the weaker gravity acts: $\\frac{qE}{mg}$ is 4 times bigger and the angle grows.',
    ],
    steps: [
      'Draw the forces on the bead: weight $mg$ straight down, electric force $qE$ to the right, and tension $T$ along the thread.',
      'The bead is at rest, so the forces balance. Vertical: $T\\cos\\theta = mg$. Horizontal: $T\\sin\\theta = qE$.',
      'Divide the horizontal equation by the vertical one: $\\tan\\theta = \\frac{qE}{mg}$. The angle stays the same only if $\\frac{qE}{mg}$ stays the same.',
      'On the new planet $g_{new} = \\frac{1}{4}g$. With $E$ fixed, the ratio becomes $\\frac{q_{new}E}{m_{new}\\cdot\\frac{1}{4}g} = 4\\cdot\\frac{q_{new}}{m_{new}}\\cdot\\frac{E}{g}$. To keep it equal to $\\frac{qE}{mg}$, we need $\\frac{q_{new}}{m_{new}} = \\frac{1}{4}\\cdot\\frac{q}{m}$.',
      'Test each choice: double $m$, halve $q$ gives $\\frac{q/2}{2m} = \\frac{1}{4}\\cdot\\frac{q}{m}$. That works. The others give $4\\frac{q}{m}$, $4\\frac{q}{m}$ and $1\\cdot\\frac{q}{m}$.',
    ],
    stepFigures: [{ step: 0, kind: 'force-arrows', params: { forces: ['mg down', 'qE right', 'T along thread'] }, alt: 'Free-body diagram: weight down, electric force right, tension up and to the left along the thread.' }],
    mistake: { text: 'Weaker gravity already lets the field push the bead out farther. So to keep the same angle, the electric push must get **weaker** compared to the weight, not stronger.', figure: { kind: 'pendulum-compare', params: { left: 'Earth, angle θ', right: 'weaker g, same bead: bigger angle' } } },
    more: 'Why only the ratio matters: the thread can point in any direction, so it lines up with the total of the other two forces. That total points along the hypotenuse of a triangle with legs $mg$ and $qE$, so only the shape of the triangle, $\\frac{qE}{mg}$, sets the angle. **Limiting case:** with no gravity at all, the thread would lie flat ($\\theta = 90°$) for any charge. **Units check:** $qE$ is in newtons (C·N/C) and $mg$ is in newtons (kg·m/s²), so $\\frac{qE}{mg}$ has no units, as a tangent must.',
    hint: 'Write the two force-balance equations and divide them. What single ratio sets the angle?',
    check() {
      const ratio = (qf, mf, gf) => qf / (mf * gf); // relative to Earth's qE/mg
      const g = 0.25, want = 1;
      const got = [ratio(0.5, 2, g), ratio(2, 0.5, g), ratio(4, 1, g), ratio(2, 2, g)];
      return { answer: got.findIndex((x) => near(x, want)), traps: got.map((x) => `qE/mg × ${x}`) };
    },
  },
  {
    id: 'em-gold-2', ref: 'r03', unit: 10, concept: 'Grounding a conductor vs an insulator', difficulty: 3, format: 'sign pair',
    figure: { kind: 'spheres-stands', params: { spheres: [{ label: 'Metal', fill: 'solid' }, { label: 'Plastic', fill: 'hatched' }], rod: '+', ground: true }, alt: 'Two setups side by side. In each, a positively charged rod is held near a sphere on an insulating stand, and a wire runs from the sphere to the ground. The left sphere is metal, the right one is plastic.' },
    stem: 'Sphere M (metal) and sphere P (solid plastic) start neutral, are equal in size, and rest on stands that don\'t conduct. A wire runs from each sphere down to the ground. Identical positively charged rods are held equally close to the two spheres without touching them, as shown. With the rods still nearby, what are their net charges $Q_M$ and $Q_P$?',
    choices: [
      '$Q_M < 0$ and $Q_P = 0$',
      '$Q_M = 0$ and $Q_P = 0$',
      '$Q_M < 0$ and $Q_P < 0$, with $Q_M = Q_P$',
      '$Q_M > 0$ and $Q_P = 0$',
    ],
    answer: 0,
    choiceExpl: [
      'Right. Electrons in the metal are free to move, so the positive rod pulls electrons up the ground wire onto sphere M, which becomes negative. Electrons in plastic are stuck to their molecules, so none can travel through the plastic to the wire. Sphere P only polarizes and keeps a net charge of zero.',
      'This assumes a ground wire always makes an object neutral. A ground wire lets charge flow until it is in balance with the nearby charges. With a positive rod nearby, balance means extra electrons on the metal sphere.',
      'This treats plastic like metal. In plastic, each molecule can stretch a little (polarize), but electrons cannot flow across the sphere and down the wire, so no charge enters or leaves sphere P.',
      'This has the metal sphere\'s sign backward. Only electrons move in a metal. The positive rod attracts electrons, so electrons come **up** from the ground, making sphere M negative. Positive charges do not leave through the wire.',
    ],
    steps: [
      'In a metal, some electrons are free to move through the whole object and through any wire touching it. In an insulator like plastic, electrons can shift slightly inside each molecule but cannot travel from place to place.',
      'Metal sphere M: the positive rod attracts electrons. The ground is a huge supply of electrons, so electrons flow from the ground, up the wire, onto sphere M. Sphere M ends up with extra electrons: $Q_M < 0$.',
      'Plastic sphere P: the rod pulls each molecule\'s electrons slightly toward the rod, so the near side of P is a little negative and the far side a little positive. That is polarization. No electrons can cross the plastic to reach the wire, so none enter or leave: $Q_P = 0$.',
      'So $Q_M < 0$ and $Q_P = 0$.',
    ],
    stepFigures: [{ step: 1, kind: 'spheres-stands', params: { spheres: [{ label: 'M', charges: 'minus near rod' }], rod: '+', ground: true, arrows: 'electrons up the wire' }, alt: 'Electrons move from the ground up the wire onto the metal sphere, collecting on the side near the positive rod.' }, { step: 2, kind: 'spheres-stands', params: { spheres: [{ label: 'P', charges: 'dipoles' }], rod: '+', ground: true }, alt: 'Inside the plastic sphere, many tiny molecules are stretched, minus ends toward the rod. No charge moves along the wire.' }],
    mistake: { text: '**Grounding does not mean neutral.** A ground wire lets charge flow in or out until things balance. Near a charged rod, balance means the metal ends up with the opposite charge of the rod.', figure: { kind: 'spheres-stands', params: { spheres: [{ label: 'grounded metal', charges: 'minus' }], rod: '+', ground: true, arrows: 'electrons up the wire' } } },
    more: 'Why the ground supplies electrons: the Earth is so large that adding or removing a few electrons doesn\'t change its potential. Charge flows until the metal sphere is at the same potential as the ground. The positive rod raises the potential near it, so negative charge has to flow onto the sphere to bring its potential back down to ground level. **Limiting case:** move the rod very far away and the needed charge drops to zero, so a grounded sphere with nothing nearby is neutral. That\'s where the "ground makes it neutral" idea comes from, and why it fails when a charge is nearby. **Units check:** charge only, no formula needed.',
    hint: 'Which material lets electrons travel all the way to the wire?',
    check() {
      // Sign model: grounded conductor gets the opposite sign of the nearby charge; grounded insulator gets none.
      const rod = +1, QM = -Math.sign(rod), QP = 0;
      const opts = [[-1, 0, false], [0, 0, false], [-1, -1, true], [1, 0, false]];
      return { answer: opts.findIndex(([m, p]) => m === QM && p === QP), traps: ['correct', 'ground → neutral', 'insulator like conductor', 'positive charge moves'] };
    },
  },
  {
    id: 'em-gold-3', ref: 'r20', unit: 9, concept: 'Signs of potential energy and external work', difficulty: 3, format: 'sign table',
    figure: { kind: 'charges-shape', params: { shape: 'line', charges: ['+Q', '+3Q'], gap: 'd' }, alt: 'Two small spheres a distance d apart: the left one has charge +Q and the right one has charge +3Q.' },
    stem: 'Two small beads carry charges $+Q$ and $+3Q$ and begin a very long way from each other. A person\'s hands slowly push the beads closer until they are $d$ apart, as shown, then hold them still. Call the stored electric energy of the pair at the end $U_E$, and the work done by the hands $W_{ext}$. Which row gives the correct signs?\n\n| | $U_E$ | $W_{ext}$ |\n|---|---|---|\n| A | Positive | Positive |\n| B | Positive | Negative |\n| C | Negative | Positive |\n| D | Negative | Negative |',
    choices: ['A', 'B', 'C', 'D'],
    answer: 0,
    choiceExpl: [
      'Right. Like charges give $U_E = \\frac{k(Q)(3Q)}{d} = \\frac{3kQ^2}{d} > 0$. The spheres repel, so the outside forces push in the same direction the spheres move: positive work, equal to the energy stored, $W_{ext} = U_E$.',
      'This mixes up the outside forces with the electric force. The electric force pushes the spheres apart while they move together, so the **electric** force does negative work. The outside forces push the opposite way, along the motion, so their work is positive.',
      'This assumes bringing charges closer always lowers the energy. That is only true for opposite charges, which attract. Like charges repel, so pushing them together stores energy: $U_E > 0$.',
      'Both signs are flipped. "Negative, negative" is the answer for a positive and a negative charge, which pull toward each other. Here both charges are positive.',
    ],
    steps: [
      'Potential energy of two point charges, with zero energy when they are very far apart: $U_E = \\frac{kq_1q_2}{r}$, where $k = 8.99\\times10^9\\ \\text{N·m}^2/\\text{C}^2$ and $r$ is the distance between them.',
      'Here $q_1 = +Q$, $q_2 = +3Q$ and $r = d$: $U_E = \\frac{k(+Q)(+3Q)}{d} = +\\frac{3kQ^2}{d}$. Both charges are positive, so $U_E$ is **positive**.',
      'Energy bookkeeping: the spheres start and end at rest, so their kinetic energy doesn\'t change. All the work the outside forces do goes into potential energy: $W_{ext} = \\Delta U_E = \\frac{3kQ^2}{d} - 0 = +\\frac{3kQ^2}{d}$. So $W_{ext}$ is **positive**.',
      'Check with directions: the spheres repel, so the outside forces must push them toward each other, which is the same way they move. Force along the motion means positive work.',
    ],
    stepFigures: [{ step: 3, kind: 'force-arrows', params: { forces: ['F_ext inward on each', 'F_electric outward on each'], motion: 'inward' }, alt: 'Each sphere has an outside push toward the other sphere, matching its motion, and an electric push away from the other sphere.' }],
    mistake: { text: '**External work and the field\'s work have opposite signs.** When the charges move slowly, $W_{ext} = -W_{electric} = \\Delta U_E$. Decide which one the question asks about before choosing a sign.', figure: { kind: 'force-arrows', params: { forces: ['F_ext', 'F_electric'], opposite: true } } },
    more: 'Why "slowly" matters: if the spheres sped up, part of the outside work would become kinetic energy, and $W_{ext}$ would be larger than $\\Delta U_E$. Moving slowly keeps kinetic energy near zero, so the outside work equals the change in stored energy. **Limiting case:** if one charge were $-3Q$ instead, $U_E = -\\frac{3kQ^2}{d}$ and the outside forces would have to hold the spheres back, doing negative work. **Units check:** $\\frac{kQ^2}{d}$ has units $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}^2}{\\text{m}} = \\text{N·m} = \\text{J}$.',
    hint: 'Do these two charges attract or repel? Which way must the outside forces push?',
    check() {
      const U = (k * 1 * 3) / 1; // Q = 1, d = 1
      const Wext = U - 0;
      const s = (x) => (x > 0 ? 'P' : 'N');
      const rows = ['PP', 'PN', 'NP', 'NN'];
      return { answer: rows.indexOf(s(U) + s(Wext)), traps: ['correct', 'field work', 'closer = lower U', 'opposite charges'] };
    },
  },
  {
    id: 'em-gold-4', ref: 'r14', unit: 8, concept: 'Net Coulomb force from perpendicular forces', difficulty: 2, format: 'number',
    figure: { kind: 'charges-axes', params: { charges: [{ at: [0, 0], q: '+4.0 μC' }, { at: [0.3, 0], q: '+3.0 μC' }, { at: [0, 0.3], q: '−3.0 μC' }], unit: 'm' }, alt: 'Axes in meters. A +4.0 μC charge at the origin, a +3.0 μC charge at x = 0.30 m on the x-axis, and a −3.0 μC charge at y = 0.30 m on the y-axis.' },
    stem: 'Three small charged beads are placed on $x$–$y$ axes (distances in meters), as shown: $+4.0\\ \\mu\\text{C}$ at $(0, 0)$, $+3.0\\ \\mu\\text{C}$ at $(0.30, 0)$, and $-3.0\\ \\mu\\text{C}$ at $(0, 0.30)$. How strong is the total electric force on the bead at $(0, 0)$?',
    choices: ['0 N', '0.36 N', '1.2 N', '1.7 N', '2.4 N'],
    answer: 3,
    choiceExpl: [
      'This assumes the $+3.0$ and $-3.0\\ \\mu\\text{C}$ charges cancel because their signs are opposite. Their forces have equal size but point in perpendicular directions (one along $-x$, one along $+y$), so they can\'t cancel.',
      'This is $\\frac{kq_1q_2}{r}$, with $r$ instead of $r^2$. Coulomb\'s law divides by the distance **squared**: $0.30^2 = 0.090\\ \\text{m}^2$.',
      'This is the force from just one of the two charges. The charge at the origin feels both, and they must be added as vectors.',
      'Right. Each force is $1.2$ N. They are perpendicular, so the net force is $\\sqrt{1.2^2 + 1.2^2} = 1.2\\sqrt{2} \\approx 1.7$ N.',
      'This adds the two 1.2 N forces as plain numbers. That only works when forces point the same way. These are perpendicular, so use the Pythagorean theorem.',
    ],
    steps: [
      'Coulomb\'s law gives the size of the force between two charges: $F = \\frac{k|q_1q_2|}{r^2}$, with $k = 8.99\\times10^9\\ \\text{N·m}^2/\\text{C}^2$. Convert microcoulombs: $1\\ \\mu\\text{C} = 10^{-6}$ C.',
      'Force from the $+3.0\\ \\mu\\text{C}$ charge: $F_x = \\frac{(8.99\\times10^9)(4.0\\times10^{-6})(3.0\\times10^{-6})}{(0.30)^2} = \\frac{0.1079}{0.090} = 1.2$ N. Both charges are positive, so they repel: this force on the origin charge points in the $-x$ direction.',
      'Force from the $-3.0\\ \\mu\\text{C}$ charge: same charges in size and same distance, so $F_y = \\frac{(8.99\\times10^9)(4.0\\times10^{-6})(3.0\\times10^{-6})}{(0.30)^2} = 1.2$ N. Opposite signs attract: this force points in the $+y$ direction, toward the $-3.0\\ \\mu\\text{C}$ charge.',
      'The two forces are perpendicular ($-x$ and $+y$), so the net force is the hypotenuse: $F_{net} = \\sqrt{(1.2)^2 + (1.2)^2} = \\sqrt{2.88} = 1.7$ N, pointing up and to the left at 45°.',
    ],
    stepFigures: [{ step: 3, kind: 'force-arrows', params: { forces: ['1.2 N toward −x', '1.2 N toward +y', 'net 1.7 N up-left'] }, alt: 'At the origin: a 1.2 N arrow pointing left, a 1.2 N arrow pointing up, and their 1.7 N sum pointing up-left at 45 degrees.' }],
    mistake: { text: '**Forces add as arrows, not as numbers.** Two 1.2 N forces can add to anything from 0 N (opposite) to 2.4 N (same direction). Perpendicular ones give 1.7 N.', figure: { kind: 'force-arrows', params: { forces: ['1.2 N', '1.2 N'], compare: ['same: 2.4 N', 'perpendicular: 1.7 N', 'opposite: 0 N'] } } },
    more: 'Why the signs set the directions: each force lies along the line joining the two charges. Like charges push the origin charge away from the other charge, and unlike charges pull it toward the other charge. Getting the direction right first, then the size, prevents most sign errors. **Limiting case:** if the $-3.0\\ \\mu\\text{C}$ charge were moved to $x = -0.30$ m, both forces would point along $-x$ and the net force would be 2.4 N. **Units check:** $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}\\cdot\\text{C}}{\\text{m}^2} = \\text{N}$.',
    hint: 'Find each force\'s size and direction first. Are they along the same line?',
    check() {
      const F = (k * 4e-6 * 3e-6) / 0.3 ** 2;
      const got = [0, (k * 4e-6 * 3e-6) / 0.3, F, Math.hypot(F, F), 2 * F];
      const shown = [0, 0.36, 1.2, 1.7, 2.4];
      const ok = got.every((g, i) => (i === 0 ? g === 0 : near(g, shown[i], 0.03)));
      return { answer: ok ? 3 : -1, traps: ['cancel', 'r not r²', 'one force', 'correct', 'scalar sum'], values: got };
    },
  },
  {
    id: 'em-gold-5', ref: 'r30', unit: 9, concept: 'Potential from two charges at different distances', difficulty: 2, format: 'number in V',
    figure: { kind: 'charges-shape', params: { shape: 'point-two-charges', charges: ['+q', '+3q'], dist: ['r', '2r'], point: 'X' }, alt: 'Point X with a +q charge a distance r away on one side and a +3q charge a distance 2r away on the other side.' },
    stem: 'Two small charged beads sit near point X, as shown. Bead 1 holds $+q$ and is $r$ from X; bead 2 holds $+3q$ and is $2r$ from X. Together they create a potential $V$ at X (zero far away from everything). If bead 1\'s charge becomes $2q$ and bead 2\'s becomes $9q$, what does the potential at X become?',
    choices: ['$\\frac{5}{2}V$', '$\\frac{13}{5}V$', '$\\frac{11}{4}V$', '$5V$', '$6V$'],
    answer: 1,
    choiceExpl: [
      'This averages the two factors, $\\frac{2+3}{2}$. An average would only work if both spheres added the same amount to $V$. They don\'t: the second sphere adds more at the start.',
      'Right. The spheres add $\\frac{kq}{r}$ and $\\frac{3kq}{2r}$, so $V = \\frac{5}{2}\\frac{kq}{r}$. After the change they add $\\frac{2kq}{r}$ and $\\frac{9kq}{2r}$, a total of $\\frac{13}{2}\\frac{kq}{r}$, which is $\\frac{13}{5}V$.',
      'This treats both spheres as the same distance from X. The second sphere is twice as far, so each coulomb of its charge adds half as much potential.',
      'This adds the factors, $2 + 3$. Factors that multiply each piece can\'t be added together; recompute each piece and add the pieces.',
      'This multiplies the factors, $2 \\times 3$. Each factor only scales its own sphere\'s share of $V$, not the whole thing.',
    ],
    steps: [
      'Potential is a number with a sign, not an arrow, so contributions just add: $V = \\frac{kq_1}{r_1} + \\frac{kq_2}{r_2}$, where $r_1, r_2$ are the distances from each charge to the point.',
      'Before: $V = \\frac{k(q)}{r} + \\frac{k(3q)}{2r} = \\frac{kq}{r} + \\frac{3}{2}\\frac{kq}{r} = \\frac{5}{2}\\frac{kq}{r}$.',
      'After (charges $2q$ and $9q$): $V_{new} = \\frac{k(2q)}{r} + \\frac{k(9q)}{2r} = 2\\frac{kq}{r} + \\frac{9}{2}\\frac{kq}{r} = \\frac{13}{2}\\frac{kq}{r}$.',
      'Compare: $\\frac{V_{new}}{V} = \\frac{13/2}{5/2} = \\frac{13}{5}$, so $V_{new} = \\frac{13}{5}V = 2.6V$.',
    ],
    stepFigures: [{ step: 1, kind: 'bar-compare', params: { before: [1, 1.5], after: [2, 4.5], unit: 'kq/r' }, alt: 'Stacked bars: before, 1 plus 1.5 equals 2.5 units of kq over r; after, 2 plus 4.5 equals 6.5 units.' }],
    mistake: { text: '**Scale each piece, then add.** When each charge changes by a different factor, the total doesn\'t change by either factor, their sum, product or average. Write $V$ as two pieces and recompute both.', figure: { kind: 'bar-compare', params: { before: [1, 1.5], after: [2, 4.5] } } },
    more: 'Why potential adds as plain numbers: potential is energy per coulomb, and energies add like money in a bank account, with no direction. That\'s why $V$ problems are often easier than field problems, where you\'d have to add arrows. **Limiting case:** if both charges were multiplied by the same factor, say 3, $V$ would simply triple. The answer only gets tricky because the factors differ. **Units check:** $\\frac{kq}{r}$ has units $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}}{\\text{m}} = \\frac{\\text{N·m}}{\\text{C}} = \\frac{\\text{J}}{\\text{C}} = \\text{V}$.',
    hint: 'Write V as two separate pieces, one for each sphere.',
    check() {
      const V = 1 / 1 + 3 / 2, Vn = 2 / 1 + 9 / 2;
      const got = [2.5, Vn / V, (2 + 9) / (1 + 3), 5, 6];
      const shown = [5 / 2, 13 / 5, 11 / 4, 5, 6];
      return { answer: got.every((g, i) => near(g, shown[i], 1e-9)) && near(Vn / V, 13 / 5, 1e-9) ? 1 : -1, traps: ['average', 'correct', 'same distance', 'sum', 'product'] };
    },
  },
  {
    id: 'em-gold-6', ref: 'r23', unit: 10, concept: 'Dielectric with the battery disconnected', difficulty: 2, format: 'number',
    figure: { kind: 'plates', params: { slab: true, meter: 'V', battery: false }, alt: 'A parallel-plate capacitor with a voltmeter across its plates and an insulating slab filling the gap. No battery is connected.' },
    stem: 'Hook a $12$ V battery to an empty pair of metal plates until they charge up, then unhook it and attach a meter that reads $12$ V across the plates. Next, slide a plastic slab in until it fills the space between them. The meter drops to $3.0$ V. What is $\\kappa$ for that plastic?',
    choices: ['$\\frac{1}{4}$', '$4$', '$9$', '$16$'],
    answer: 1,
    choiceExpl: [
      'This flips the ratio, $\\frac{3.0}{12}$. A dielectric constant is never less than 1: the slab always increases capacitance, so with the same charge the voltage drops by the factor $\\kappa$.',
      'Right. With the battery gone, the charge $Q$ is stuck on the plates. $Q = C_0V_0 = \\kappa C_0V$, so $\\kappa = \\frac{V_0}{V} = \\frac{12}{3.0} = 4$.',
      'This subtracts the voltages, $12 - 3.0$. The slab changes $C$ by a **factor**, so compare voltages with a ratio, not a difference.',
      'This is $4^2$, as if the voltage depended on $\\kappa^2$. Energy $\\frac{Q^2}{2C}$ drops by a factor of 4 here, and voltage $\\frac{Q}{C}$ also drops by a factor of 4. Nothing here goes as $\\kappa^2$.',
    ],
    steps: [
      'With the battery disconnected, the plates are isolated, so the charge $Q$ on them can\'t change (an ideal voltmeter draws no current).',
      'Capacitance links charge and voltage: $Q = CV$. Before the slab: $Q = C_0(12\\ \\text{V})$.',
      'A slab that fills the gap multiplies the capacitance by $\\kappa$: $C = \\kappa C_0$. After the slab: $Q = \\kappa C_0(3.0\\ \\text{V})$.',
      'The charge is the same, so $C_0(12\\ \\text{V}) = \\kappa C_0(3.0\\ \\text{V})$. Divide both sides by $C_0(3.0\\ \\text{V})$: $\\kappa = \\frac{12}{3.0} = 4$.',
    ],
    stepFigures: [{ step: 2, kind: 'plates', params: { slab: true, field: 'weaker inside slab', bound: true }, alt: 'Inside the slab, the molecules line up so their charges partly cancel the field between the plates, lowering the voltage.' }],
    mistake: { text: '**Battery connected or not changes everything.** Disconnected: $Q$ stays fixed and $V$ drops by $\\kappa$. Still connected: $V$ stays fixed and $Q$ grows by $\\kappa$.', figure: { kind: 'plates', params: { compare: ['battery off: Q fixed, V ÷ κ', 'battery on: V fixed, Q × κ'] } } },
    more: 'Why the voltage drops: the slab\'s molecules polarize, with their negative ends toward the positive plate. Those shifted charges create a field opposite to the plates\' field, so the field inside is $\\frac{1}{\\kappa}$ as strong. Voltage is field times distance ($V = Ed$), so it also drops by $\\kappa$. **Limiting case:** $\\kappa = 1$ (no slab, just vacuum) leaves the voltage at 12 V. **Units check:** $\\kappa = \\frac{12\\ \\text{V}}{3.0\\ \\text{V}}$ has no units, as a dielectric constant must.',
    hint: 'With the battery gone, which quantity can\'t change: charge or voltage?',
    check() {
      const V0 = 12, V = 3;
      const got = [V / V0, V0 / V, V0 - V, (V0 / V) ** 2];
      const shown = [0.25, 4, 9, 16];
      return { answer: got.every((g, i) => near(g, shown[i], 1e-9)) ? 1 : -1, traps: ['inverted', 'correct', 'difference', 'squared'] };
    },
  },
];
