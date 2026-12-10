// AP Physics C: E&M sample lesson: conductors in electrostatic equilibrium (interactive blocks, js/content/blocks.js).
// Written by StudyFox; no questions are taken from College Board exams. Every number was recomputed with a script
// (k = 8.99e9 N·m²/C², ε₀ = 8.854e-12 C²/N·m²); see docs/courses/AP_PHYSICS_C_EM.md.
// The topic was the hardest on the 2019 exam (about 45% of students right on these questions), so it's the sample.
const R = String.raw;
const ch = (text, why) => ({ text, why });

export const EM_CONDUCTORS = {
  id: 'conductors-equilibrium',
  title: 'Conductors in electrostatic equilibrium',
  mins: 18,
  // Short version for anything that shows lessons as plain text (older app versions, search). The lesson itself is `blocks`.
  body: R`<ul>
  <li>In electrostatic equilibrium, the field inside a conductor's material is zero, and any extra charge sits on its surface.</li>
  <li>Just outside, the field is perpendicular to the surface, with size $E = \frac{\sigma}{\varepsilon_0}$.</li>
  <li>The whole conductor is one equipotential. For a charged sphere, $V = \frac{kQ}{R}$ everywhere inside, not zero.</li>
  <li>A charge $+q$ in a cavity puts $-q$ on the inner surface. Joined conductors share one potential, so charge piles up where the surface curves most.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'Why a car is safe in lightning' },
    { type: 'reveal', prompt: 'Lightning hits a car. The people inside are usually fine, even though millions of volts hit the metal. Why do you think the charge stays on the outside?', label: 'Show me', html: R`<p>Charges in metal are free to move, and they push each other as far apart as they can. They end up on the <b>outside surface</b>, and the field inside the metal box cancels to zero. That's the whole lesson in one picture: a conductor arranges its charge so the field inside it is zero.</p>` },
    { type: 'text', html: R`<p>A <b>conductor</b> is a material, like copper or aluminum, with electrons that can move freely. <b>Electrostatic equilibrium</b> means the charges have stopped moving. That happens within a tiny fraction of a second, so on the AP exam you can always assume a conductor is in equilibrium unless a current is flowing.</p>` },

    { type: 'break', title: 'The four rules' },
    { type: 'callout', kind: 'rule', title: 'A conductor in equilibrium', html: R`<ol>
  <li><b>The field inside the material is zero:</b> $\vec E = 0$.</li>
  <li><b>Any extra charge sits on the surface</b>, not inside.</li>
  <li><b>Just outside, the field points straight out</b> from the surface (perpendicular to it), with size $E = \frac{\sigma}{\varepsilon_0}$, where $\sigma$ is the charge per area there.</li>
  <li><b>The whole conductor is at one potential</b> (it's an equipotential), inside and on the surface.</li>
</ol>` },
    { type: 'text', html: R`<p><b>Why each rule is true</b></p>
<ul>
  <li><b>Rule 1:</b> if there were a field inside, it would push the free electrons, so they'd still be moving. They only stop when the field is zero.</li>
  <li><b>Rule 2:</b> draw a closed surface just inside the metal. Gauss's law says the flux through a closed surface equals the charge inside divided by $\varepsilon_0$: $\oint \vec E\cdot d\vec A = \frac{Q_{enc}}{\varepsilon_0}$. Since $E = 0$ everywhere on that surface, $Q_{enc} = 0$. So no extra charge can be inside, and it has to be on the surface.</li>
  <li><b>Rule 3:</b> if the field had a part along the surface, it would push charges sideways. They'd move until that part is gone, leaving only the part straight out. A small Gauss's-law "pillbox" across the surface gives $E = \sigma/\varepsilon_0$.</li>
  <li><b>Rule 4:</b> the potential difference between two points is $\Delta V = -\int \vec E\cdot d\vec r$. With $E = 0$ along any path inside, $\Delta V = 0$. Every point has the same $V$.</li>
</ul>` },
    { type: 'mcq', q: 'A solid copper sphere of radius $R$ carries charge $+Q$. What is the electric field at a point inside the copper, at $r = R/2$?', answer: 2, hint: 'Think about whether free charges inside could still be moving.',
      choices: [
        ch(R`$\frac{kQ}{(R/2)^2}$`, R`That's the field of a point charge at that distance. But the charge isn't at the center, it's spread on the surface, and inside the metal the fields cancel.`),
        ch(R`$\frac{kQ}{R^3}\cdot\frac{R}{2}$`, R`That's the field inside a uniformly charged <i>insulating</i> sphere, where charge fills the inside. In a conductor the charge moves to the surface.`),
        ch(R`$0$`, R`Right. In equilibrium the field inside a conductor's material is zero, or the free charges would still be moving.`),
        ch(R`$\frac{kQ}{R^2}$`, R`That's the field just outside the surface. Inside the metal it drops to zero.`),
      ] },

    { type: 'break', title: 'Potential is not zero inside' },
    { type: 'text', html: R`<p>Here's the trap the exam loves. For a charged conducting sphere of radius $R$:</p>
<table class="data"><tr><th></th><th>Inside the sphere</th><th>Outside the sphere</th></tr>
<tr><td>Field $E$</td><td>$0$</td><td>$\frac{kQ}{r^2}$</td></tr>
<tr><td>Potential $V$</td><td>$\frac{kQ}{R}$, the same everywhere</td><td>$\frac{kQ}{r}$</td></tr></table>` },
    { type: 'callout', kind: 'warning', title: 'Right vs. wrong', html: R`<p><b>Wrong:</b> "$E = 0$ inside, so $V = 0$ inside."</p><p><b>Right:</b> $E = 0$ means $V$ doesn't <i>change</i> inside. Since $E = -\frac{dV}{dr}$, a zero field means a flat potential, stuck at the surface value $\frac{kQ}{R}$. Zero slope, not zero height.</p>` },
    { type: 'mcq', q: 'For the charged conducting sphere above, which graph describes $V(r)$ from the center outward?', answer: 1, hint: 'Start far away, where V = 0, and come in. What happens at the surface?',
      choices: [
        ch('Zero inside, then jumps up at $R$ and falls as $1/r$', R`The potential can't jump. A jump would need an infinite field at the surface. And inside, $V$ equals the surface value, not zero.`),
        ch('Flat at $kQ/R$ inside, then falls as $1/r$ outside', R`Right. Inside, $E = 0$, so $V$ stays at its surface value. Outside, it's the same as a point charge's potential.`),
        ch('Rises linearly inside, then falls as $1/r$', R`A rising $V$ inside would need a field inside. The field there is zero.`),
        ch('Falls as $1/r$ everywhere, even inside', R`That's a point charge at the center. The sphere's charge is on the surface, so inside nothing changes.`),
      ] },
    { type: 'input', q: R`A conducting sphere of radius $0.20$ m has charge $+4.0$ nC. What is the potential at its center, in volts? (Use $k = 8.99\times10^9$ N·m²/C².)`, answers: ['180', '179.8'], numeric: true, tolerance: 2, placeholder: 'volts',
      hint: 'The center has the same potential as the surface.', why: R`$V = \frac{kQ}{R} = \frac{(8.99\times10^9)(4.0\times10^{-9})}{0.20} \approx 180$ V. The center is at the surface potential because $E = 0$ inside.`,
      mistakes: [{ answer: '0', why: 'A zero field inside means the potential is constant, not zero.' }, { answer: '899', why: R`That's $\frac{kQ}{R^2}$, the field just outside in V/m, not the potential.` }] },

    { type: 'break', title: 'Charges in cavities' },
    { type: 'text', html: R`<p>Put a charge inside a hollow cavity in a conductor. The conductor's charges rearrange so the field in the metal is still zero.</p>` },
    { type: 'steps', title: 'A point charge inside a charged shell', steps: [
      R`A thick conducting shell has net charge $-5.0$ nC. A point charge $+3.0$ nC sits in the hollow middle. Find the charge on each surface of the shell.`,
      R`<b>Inner surface.</b> Draw a Gaussian surface inside the metal of the shell. There, $E = 0$, so the total charge enclosed must be zero: $+3.0 + q_{inner} = 0$, so $q_{inner} = -3.0$ nC.`,
      R`<b>Outer surface.</b> The shell's total is $-5.0$ nC, so $q_{outer} = -5.0 - (-3.0) = -2.0$ nC.`,
      R`<b>Field outside.</b> Far away, it's as if all the charge were at the center: $+3.0 - 5.0 = -2.0$ nC. At $r = 0.50$ m, $E = \frac{k(2.0\times10^{-9})}{0.50^2} \approx 72$ N/C, pointing inward.`,
    ] },
    { type: 'mcq', q: 'A neutral conducting shell surrounds a point charge $+q$ placed off-center in its cavity. Which statement is true?', answer: 3, hint: 'The metal shields the outside from where the inner charge sits.',
      choices: [
        ch('The outer surface has no charge, because the shell is neutral.', R`The inner surface gets $-q$, so for the shell to stay neutral the outer surface must get $+q$.`),
        ch('The charge on the outer surface bunches up on the side nearest the point charge.', R`That's the tempting answer. The <i>inner</i> surface's charge is uneven, but the metal shields the outside, so the outer charge spreads the same way it would with nothing inside.`),
        ch('The inner surface has charge $+q$.', R`It's the opposite sign: $-q$, so a Gaussian surface in the metal encloses zero.`),
        ch('The inner surface has $-q$ and the outer surface has $+q$, spread evenly on a spherical outer surface.', R`Right. The inner charge cancels the field in the metal, and the outer charge doesn't "know" where the point charge sits inside.`),
      ] },

    { type: 'break', title: 'Sharp points and lightning rods' },
    { type: 'text', html: R`<p>A conductor is one equipotential, but its charge doesn't spread evenly. Where the surface curves sharply, the charge per area $\sigma$ is bigger, so the field there, $\sigma/\varepsilon_0$, is stronger. That's why lightning rods are pointed.</p>` },
    { type: 'steps', title: 'Two spheres joined by a long wire', steps: [
      R`Spheres of radius $2.0$ cm and $6.0$ cm are joined by a long thin wire and share $8.0$ nC. How is the charge split?`,
      R`Joined by a wire, they're one conductor, so they have the same potential: $\frac{kQ_1}{R_1} = \frac{kQ_2}{R_2}$. So $\frac{Q_1}{Q_2} = \frac{R_1}{R_2} = \frac{1}{3}$.`,
      R`With $Q_1 + Q_2 = 8.0$ nC: $Q_1 = 2.0$ nC on the small sphere and $Q_2 = 6.0$ nC on the big one. Check: both are at $V = 899$ V.`,
      R`Field at each surface: $E = \frac{kQ}{R^2} = \frac{V}{R}$. Same $V$, so the <b>smaller</b> sphere has the bigger field, 3 times bigger here (about $45{,}000$ V/m vs. $15{,}000$ V/m).`,
    ] },
    { type: 'input', q: R`Same idea, new numbers: spheres of radius $3.0$ cm and $9.0$ cm are joined by a long wire and share $12$ nC. How much charge, in nC, ends up on the smaller sphere?`, answers: ['3', '3.0'], numeric: true, tolerance: 0.05, placeholder: 'nC',
      hint: 'Same potential means Q is proportional to R.', why: R`$Q_1/Q_2 = R_1/R_2 = 1/3$, so $Q_1 = \frac{1}{4}(12) = 3.0$ nC and $Q_2 = 9.0$ nC.`,
      mistakes: [{ answer: '9', why: 'That\'s the bigger sphere. The bigger sphere holds more charge.' }, { answer: '6', why: 'Equal potential, not equal charge. Q is proportional to R.' }, { answer: '1.2', why: R`That splits by $R^2$ (like equal $\sigma$). Equal potential gives $Q \propto R$, not $R^2$.` }] },
    { type: 'mcq', q: 'Which sphere in the joined pair has the stronger electric field just outside its surface?', answer: 0, hint: 'Same V, and E at the surface is V/R.',
      choices: [
        ch('The smaller sphere', R`Right. $E = V/R$ with the same $V$, so a smaller $R$ means a bigger field. Sharp points have strong fields.`),
        ch('The bigger sphere', R`It holds more charge, but that charge is spread over a much bigger area. Its $\sigma$ and field are smaller.`),
        ch('They\'re equal, because they\'re at the same potential', R`Same potential, not same field. The field depends on how tightly the charge is packed, $\sigma/\varepsilon_0$.`),
        ch('Zero on both, because they\'re conductors', R`Zero <i>inside</i> the metal. Just outside, the field is $\sigma/\varepsilon_0$, which isn't zero.`),
      ] },

    { type: 'break', title: 'Recap' },
    { type: 'flip', cards: [
      { front: 'Field inside a conductor in equilibrium?', back: 'Zero. Otherwise the free charges would still move.' },
      { front: 'Where does extra charge go?', back: 'On the surface. A Gaussian surface inside the metal encloses zero charge.' },
      { front: 'Potential inside a charged conductor?', back: 'Constant, equal to the surface value. Not zero.' },
      { front: 'Field just outside the surface?', back: 'Perpendicular to it, with size σ/ε₀.' },
      { front: 'Charge +q in a cavity of a conductor?', back: 'Inner surface gets −q; the outer surface gets the rest of the conductor\'s charge.' },
      { front: 'Two spheres joined by a wire?', back: 'Same V, so Q ∝ R and the smaller sphere has the stronger surface field.' },
    ] },
    { type: 'multi', q: 'Check yourself: select every statement that is true for a conductor in electrostatic equilibrium.', hint: 'Go back through the four rules.',
      choices: [
        { text: 'The electric field is zero inside the conducting material.', correct: true, why: 'Rule 1.' },
        { text: 'The electric potential is zero inside the conducting material.', correct: false, why: 'It\'s constant, equal to the surface value, which is usually not zero.' },
        { text: 'Just outside the surface, the field is perpendicular to the surface.', correct: true, why: 'Rule 3: any part along the surface would move charges.' },
        { text: 'Charge spreads evenly over the surface whatever its shape.', correct: false, why: 'It piles up where the surface curves most sharply.' },
        { text: 'Every point of the conductor is at the same potential.', correct: true, why: 'Rule 4: E = 0 inside, so no potential difference.' },
      ] },
  ],
};
