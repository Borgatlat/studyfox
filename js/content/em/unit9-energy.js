// Unit 9 twins about electric potential energy, work and energy conservation. Same template shape as templates.js.
import { pick, gcd, ordered } from './templates.js';

const sq = (m) => `${m > 0 ? '+' : '−'}${Math.abs(m) === 1 ? '' : Math.abs(m)}q`; // a charge label such as +2q
const sqx = (m) => sq(m).replace('−', '-');
const coefK = (c, unit = '\\frac{kq^2}{s}') => (c === 0 ? '$0$' : `$${c < 0 ? '-' : ''}${Math.abs(c) === 1 ? '' : Math.abs(c)}\\,${unit}$`);
const distinct = (vals) => new Set(vals.map(String)).size === vals.length;
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const sum = (a) => a.reduce((x, y) => x + y, 0);

// ---------------------------------------------------------------------------------------------------------------
// Total potential energy of four charges on a pyramid (reference r18)
const TETRA = [[2, 1, 1, 1], [1, 1, -1, -1], [2, -1, -1, -1], [2, 2, 1, 1], [-2, 1, 1, 1], [1, -1, 2, -1]];
const tetraU = (m) => sum(PAIRS.map(([i, j]) => m[i] * m[j]));
const tetraWrongs = (m) => {
  const all = [
    { mistake: 'count-pairs', val: m[0] * m[1] + m[1] * m[2] + m[2] * m[3] + m[3] * m[0] }, // four pairs around a loop
    { mistake: 'count-pairs', val: m[0] * (m[1] + m[2] + m[3]) }, // only the pairs with the top charge
    { mistake: 'drop-sign', val: sum(PAIRS.map(([i, j]) => Math.abs(m[i] * m[j]))) },
    { mistake: 'count-pairs', val: 2 * tetraU(m) }, // each pair counted twice
    { mistake: 'count-pairs', val: tetraU(m) - m[0] * (m[1] + m[2] + m[3]) }, // only the bottom triangle
    { mistake: 'drop-sign', val: -tetraU(m) },
  ];
  const seen = new Set([tetraU(m)]), out = [];
  for (const w of all) if (!seen.has(w.val) && out.length < 3) { seen.add(w.val); out.push(w); }
  return out;
};
const tetraTotal = {
  id: 'em-u9-tetra-total', ref: 'r18', unit: 9, concept: 'Total potential energy of four charges', difficulty: 2, format: 'symbolic',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * TETRA.length) }),
  solve: (p) => tetraU(TETRA[p.k]),
  traps: (p) => { const t = {}; for (const w of tetraWrongs(TETRA[p.k])) (t[w.mistake] ||= []).push(w.val); return t; },
  make(p) {
    const m = TETRA[p.k], U = tetraU(m), labels = m.map(sq);
    const fig = { kind: 'charges-shape', params: { shape: 'tetra', charges: labels, side: 's' }, alt: `A pyramid with four corners, every edge of length s. The charges are ${labels.join(', ')}.` };
    const terms = PAIRS.map(([i, j]) => m[i] * m[j]);
    const WHY = {
      'count-pairs': (v) => v === 2 * U ? 'This counts every pair twice, once from each end. Each pair of charges stores its energy only once.' : `This adds only some of the pairs, giving ${v}. Four charges make six pairs, because every corner of the pyramid is joined to every other corner.`,
      'drop-sign': (v) => v === -U ? 'This has the sign backwards. Like pairs store positive energy, because it took work to push them together; unlike pairs store negative energy.' : 'This treats every pair\'s energy as positive. A pair with opposite signs stores negative energy, so those terms must be subtracted.',
    };
    const MORE = {
      'count-pairs': 'Count pairs with N(N − 1)/2: each of the 4 charges pairs with 3 others, and that counts each pair twice, so 4 × 3 ÷ 2 = 6.',
      'drop-sign': 'Like charges push apart, so it took work to bring them together: positive energy. Unlike charges pull together, so they release energy: negative.',
    };
    const vals = [
      { text: coefK(U), val: U, mistake: null, short: 'Six pairs, each with its own sign, all at the same distance.',
        why: `Right. Every pair is a distance $s$ apart, so $U = \\frac{kq^2}{s}\\sum m_i m_j$. The six products are ${terms.map((t) => `(${t})`).join(' + ')} $= ${U}$.`,
        more: 'The pyramid makes this easy: all six edges are the same length, so every pair uses the same distance. Only the products of the charges differ.' },
      ...tetraWrongs(m).map((w) => ({ text: coefK(w.val), val: w.val, mistake: w.mistake,
        short: w.mistake === 'drop-sign' ? 'Opposite charges store negative energy, so their pairs subtract.' : 'Every corner touches every other corner, so four charges make six pairs.',
        why: WHY[w.mistake](w.val), more: MORE[w.mistake] })),
    ];
    return {
      idea: 'The total stored energy is the sum over every pair. Four charges make six pairs, each with its own sign.',
      simple: 'Imagine four magnets tied together with springs between every two of them. Each spring stores some energy. To find the total, add up every spring. Four magnets need six springs.',
      concepts: ['charge', 'potentialEnergy', 'work'],
      figure: fig,
      stem: `Four small charged beads are held at the corners of a pyramid whose six edges all have length $s$, as shown. Their charges are $${m.map(sqx).join('$, $')}$. What is the total electric potential energy of the four beads?`,
      hint: 'List every pair of beads. How many are there?',
      ...ordered(vals),
      steps: [
        { title: 'Count the pairs.', text: 'Each bead pairs with the three others. That counts each pair twice, so there are $\\frac{4 \\times 3}{2} = 6$ pairs: the six edges of the pyramid.',
          figure: { ...fig, alt: 'The pyramid with all six edges drawn, one for each pair.' } },
        { title: 'Each pair stores energy with its own sign.', text: 'A pair stores $U = \\frac{kq_1q_2}{r}$. Here every $r = s$, so each pair gives $\\frac{kq^2}{s}$ times the product of its two charge numbers.',
          figure: { kind: 'energy-bars', params: { cases: ['like pair: +', 'unlike pair: −'] }, alt: 'A like pair stores positive energy; an unlike pair stores negative energy.' } },
        { title: 'Add all six pairs.', text: `The products are ${terms.join(', ')}. Their sum is $${U}$, so $U = ${U === 1 ? '' : U === -1 ? '-' : U}\\frac{kq^2}{s}$.`, figure: null },
      ],
      mistakes: [
        { id: 'count-pairs', text: '**Count every pair.** Four charges make six pairs.' },
        { id: 'drop-sign', text: '**Keep the signs.** Unlike pairs store negative energy.' },
      ],
      more: `Why add pairs: the total is the work needed to bring the beads in one at a time. The second bead feels one pair, the third two, the fourth three: $1 + 2 + 3 = 6$ pairs. **Limiting case:** with all four beads $+q$, $U = 6\\frac{kq^2}{s}$. **Units check:** $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}^2}{\\text{m}} = \\text{J}$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Kinetic energy of one bead released from the pyramid (reference r17)
const RELEASE = [[1, 1, 1, 1], [2, 1, 1, 1], [1, 2, 1, 1], [-2, -1, -1, 1], [-1, -1, 1, -1], [1, 2, 1, -1]];
const releaseWrongs = (m) => {
  const top = m[0] * (m[1] + m[2] + m[3]);
  const all = [
    { mistake: 'all-pairs', val: tetraU(m) },
    { mistake: 'one-source', val: m[0] * m[1] },
    { mistake: 'all-pairs', val: tetraU(m) - top }, // only the pairs among the fixed beads
    { mistake: 'drop-sign', val: Math.abs(m[0]) * sum(m.slice(1).map(Math.abs)) },
    { mistake: 'one-source', val: m[0] * m[3] },
    { mistake: 'drop-sign', val: -m[0] * (m[1] + m[2] + m[3]) },
  ];
  const seen = new Set([top]), out = [];
  for (const w of all) if (!seen.has(w.val) && out.length < 3) { seen.add(w.val); out.push(w); }
  return out;
};
const release = {
  id: 'em-u9-release', ref: 'r17', unit: 9, concept: 'Energy of a charge released from a group', difficulty: 3, format: 'symbolic',
  gold: { k: 1 },
  params: (r) => ({ k: Math.floor(r() * RELEASE.length) }),
  solve: (p) => { const m = RELEASE[p.k]; return m[0] * (m[1] + m[2] + m[3]); },
  traps: (p) => { const t = {}; for (const w of releaseWrongs(RELEASE[p.k])) (t[w.mistake] ||= []).push(w.val); return t; },
  make(p) {
    const m = RELEASE[p.k], labels = m.map(sq), top = m[0] * (m[1] + m[2] + m[3]);
    const fig = { kind: 'charges-shape', params: { shape: 'tetra', charges: labels, side: 's', target: 0 }, alt: `A pyramid with every edge s. The top bead, circled, has ${labels[0]}; the three bottom beads have ${labels.slice(1).join(', ')}.` };
    const WHY = {
      'all-pairs': (v) => v === tetraU(m) ? 'This uses the energy of all six pairs. The three pairs among the fixed bottom beads don\'t change, because those beads stay put. Only the top bead\'s three pairs turn into kinetic energy.' : 'This uses the three pairs among the bottom beads. Those beads never move, so their pairs keep their energy. The released bead takes the energy of its own three pairs.',
      'one-source': () => 'This uses just one pair. The top bead is paired with all three bottom beads, and all three pairs fall to zero energy as it flies away.',
      'drop-sign': (v) => v === -top ? 'This has the sign backwards. The bead starts at rest and speeds up, so its kinetic energy must be positive.' : 'This treats every pair as storing positive energy. A pair with opposite signs stores negative energy, which reduces what the released bead can gain.',
    };
    const MORE = {
      'all-pairs': 'Ask which distances change. Only the distances from the moving bead grow; the bottom triangle keeps its shape. So only the moving bead\'s pairs give up energy.',
      'one-source': 'Every pair that includes the moving bead has its distance grow to infinity, so every one of them gives up all its energy.',
      'drop-sign': 'A like pair pushes the bead away and speeds it up; an unlike pair pulls it back and slows it down. The signs keep track of that.',
    };
    const vals = [
      { text: coefK(top), val: top, mistake: null, short: 'Only the three pairs that include the top bead lose their energy as it leaves.',
        why: `Right. As the top bead flies far away, its three pairs drop to zero energy. Their energy, $\\frac{kq^2}{s}(${m[0]})(${m[1]} + ${m[2]} + ${m[3]}) = ${top}\\frac{kq^2}{s}$, becomes its kinetic energy.`,
        more: 'The bottom beads are held, so the pairs among them don\'t change. Energy conservation for the top bead alone: what its pairs lose, it gains as motion.' },
      ...releaseWrongs(m).map((w) => ({ text: coefK(w.val), val: w.val, mistake: w.mistake,
        short: w.mistake === 'drop-sign' ? 'An unlike pair holds the bead back, so its energy counts as negative.' : w.mistake === 'one-source' ? 'The top bead is paired with all three bottom beads, not just one.' : 'The bottom beads never move, so the pairs among them keep their energy.',
        why: WHY[w.mistake](w.val), more: MORE[w.mistake] })),
    ];
    return {
      idea: 'Only the pairs that include the moving bead change. Their stored energy becomes its kinetic energy.',
      simple: 'Four kids hold hands in a ring with stretched rubber bands between them. One kid lets go and runs off. Only the bands tied to that kid snap back. The other bands stay stretched.',
      concepts: ['charge', 'potentialEnergy', 'kinetic', 'conservation'],
      figure: fig,
      stem: `Four small charged beads sit at the corners of a pyramid whose edges all have length $s$, as shown. The top bead has charge $${sqx(m[0])}$; the three bottom beads have $${m.slice(1).map(sqx).join('$, $')}$. The bottom beads are held fixed. The top bead is released from rest and flies far away. What is its kinetic energy when it is very far away?`,
      hint: 'Which pairs change their distance as the top bead leaves?',
      ...ordered(vals),
      steps: [
        { title: 'Find which pairs change.', text: 'The bottom beads stay put, so the three pairs among them keep the same distance and the same energy. Only the three pairs that include the top bead change.',
          figure: { ...fig, alt: 'The circled top bead and its three edges to the bottom beads.' } },
        { title: 'Find those pairs\' starting energy.', text: `Each is a distance $s$ apart, so they store $\\frac{kq^2}{s}(${m[0]} \\cdot ${m[1]} + ${m[0]} \\cdot ${m[2]} + ${m[0]} \\cdot ${m[3]}) = ${top}\\frac{kq^2}{s}$.`,
          figure: { kind: 'energy-bars', params: { cases: [`top bead's pairs: ${top > 0 ? '+' : '−'}`] }, alt: 'The stored energy of the top bead\'s three pairs.' } },
        { title: 'That energy turns into motion.', text: `Far away, those pairs store zero energy. By energy conservation, the bead's kinetic energy is $K = ${top === 1 ? '' : top}\\frac{kq^2}{s}$.`,
          figure: { kind: 'energy-bars', params: { cases: ['U lost: +', 'K gained: +'] }, alt: 'The potential energy lost equals the kinetic energy gained.' } },
      ],
      mistakes: [
        { id: 'all-pairs', text: '**Only the moving bead\'s pairs count.** The fixed beads keep their energy.' },
        { id: 'one-source', text: '**Count all the moving bead\'s pairs.** It is paired with every fixed bead.' },
      ],
      more: `Why the fixed pairs drop out: energy is stored in distances, and the bottom triangle never changes size. **Limiting case:** if the bottom beads had no charge, the top bead would have no pairs and would not move. **Check:** $K$ must come out positive, since the bead starts at rest and speeds up, and $${top} > 0$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Two particles pushed through the same voltage (reference r22)
const IONS = [{ name: 'a lithium ion', c: 1, m: 7 }, { name: 'a helium nucleus', c: 2, m: 4 }, { name: 'a deuteron', c: 1, m: 2 }, { name: 'a sodium ion', c: 1, m: 23 }];
const f2 = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2));
const sameVolt = {
  id: 'em-u9-same-volt', ref: 'r22', unit: 9, concept: 'Particles pushed through the same voltage', difficulty: 2, format: 'comparison',
  gold: { i: 0 },
  params: (r) => ({ i: Math.floor(r() * IONS.length) }),
  solve: (p) => { const { c, m } = IONS[p.i]; return `${c}|${f2(Math.sqrt(c / m))}`; },
  traps: (p) => { const { c, m } = IONS[p.i]; return { 'mass-matters': [`${m * c}|1`], 'skip-root': [`${c}|${f2(c / m)}`], 'ratio-inverted': [`${c}|${f2(Math.sqrt(m / c))}`] }; },
  make(p) {
    const { name, c, m } = IONS[p.i], v = Math.sqrt(c / m);
    const kT = (x) => (x === 1 ? 'K_2 = K_1' : `K_2 = ${x}K_1`), vT = (x) => (Math.abs(x - 1) < 1e-9 ? 'v_2 = v_1' : `v_2 \\approx ${f2(x)}\\,v_1`);
    const opt = (k, s) => `$${kT(k)}$ and $${vT(s)}$`;
    const choices = [
      { text: opt(c, v), val: `${c}|${f2(v)}`, mistake: null, short: c === 1 ? 'Same charge through the same voltage means the same energy; the heavier one ends up slower.' : 'Twice the charge gains twice the energy, but the extra mass still makes it slower.',
        why: `Right. Each gains $K = q\\Delta V$, so $K_2 = ${c}K_1$. Then $v = \\sqrt{2K/m}$ gives $\\frac{v_2}{v_1} = \\sqrt{\\frac{${c}}{${m}}} \\approx ${f2(v)}$.`,
        more: 'Energy depends only on charge and voltage. Speed then depends on how much mass that energy has to move.' },
      { text: opt(m * c, 1), val: `${m * c}|1`, mistake: 'mass-matters', short: 'The voltage gives energy by charge, not by mass. Equal speeds would need far more energy.',
        why: `This assumes both reach the same speed, so the heavier particle carries more energy. But the field gives energy $q\\Delta V$, which doesn't depend on mass, so $K_2 = ${c}K_1$.`,
        more: 'A spring that launches balls gives the same energy to a light ball and a heavy one. The heavy ball simply ends up slower.' },
      { text: opt(c, c / m), val: `${c}|${f2(c / m)}`, mistake: 'skip-root', short: 'Speed grows with the square root of energy over mass.',
        why: `This divides the energies by the masses but forgets the square root. From $K = \\frac{1}{2}mv^2$, $v = \\sqrt{2K/m}$, so the speed ratio is $\\sqrt{${c}/${m}}$, not $\\frac{${c}}{${m}}$.`,
        more: 'Speeds go as square roots of energy. Four times the energy for the same mass doubles the speed; it does not quadruple it.' },
      { text: opt(c, Math.sqrt(m / c)), val: `${c}|${f2(Math.sqrt(m / c))}`, mistake: 'ratio-inverted', short: 'The heavier particle must end up slower, so its speed ratio is below 1.',
        why: `This flips the speed ratio. The second particle has ${m / c} times as much mass for each unit of energy, so it must be slower: $\\frac{v_2}{v_1} = \\sqrt{${c}/${m}}$.`,
        more: 'Sanity check before choosing: with more mass per unit of energy, a particle must move more slowly.' },
    ];
    return {
      idea: 'A voltage gives every particle energy equal to its charge times the voltage. Mass only decides how fast that energy makes it go.',
      simple: 'Two kids slide down the same slide. The slide gives them energy. Now imagine a push that gives everyone the same energy. A heavier kid gets the same energy, but moves slower.',
      concepts: ['charge', 'potential', 'kinetic', 'potentialEnergy', 'ratio', 'force', 'field', 'work', 'capacitor'],
      figure: { kind: 'plates', params: {}, alt: 'Two parallel plates with a voltage between them; particles start at rest at one plate and are pushed across to the other.' },
      stem: `A proton (particle 1) and ${name} (particle 2) each start at rest and are pushed across the same voltage $\\Delta V$ between two plates, as shown. Particle 2 has ${c === 1 ? 'the same charge as' : `${c} times the charge of`} the proton and ${m} times its mass. How do the final kinetic energy $K_2$ and speed $v_2$ of particle 2 compare with the proton's $K_1$ and $v_1$?`,
      hint: 'What does the field\'s work depend on: charge, mass, or both?',
      choices, answer: 0,
      steps: [
        { title: 'The field gives energy by charge.', text: `The work done by the field is $W = q\\Delta V$, so each particle gains $K = q\\Delta V$. Particle 2 has ${c === 1 ? 'the same charge, so $K_2 = K_1$' : `${c} times the charge, so $K_2 = ${c}K_1$`}.`,
          figure: { kind: 'bar-compare', params: { before: [1], after: [c], names: ['proton', 'particle 2'], legend: false }, alt: `Kinetic energy bars: particle 2 has ${c === 1 ? 'the same' : `${c} times the`} energy of the proton.` } },
        { title: 'Turn energy into speed.', text: `From $K = \\frac{1}{2}mv^2$, $v = \\sqrt{\\frac{2K}{m}}$. So $\\frac{v_2}{v_1} = \\sqrt{\\frac{K_2}{K_1}\\cdot\\frac{m_1}{m_2}} = \\sqrt{\\frac{${c}}{${m}}} \\approx ${f2(v)}$.`,
          figure: { kind: 'bar-compare', params: { before: [1], after: [+v.toFixed(2)], names: ['proton', 'particle 2'], legend: false }, alt: `Speed bars: particle 2 moves about ${f2(v)} times as fast as the proton.` } },
        { title: 'Check the answer makes sense.', text: `Particle 2 has ${m / c} times as much mass for each unit of energy, so it must be slower than the proton. A speed ratio of ${f2(v)} agrees.`, figure: null },
      ],
      mistakes: [
        { id: 'mass-matters', text: '**Mass doesn\'t change the energy gained.** It only changes the final speed.' },
        { id: 'skip-root', text: '**Speed goes as a square root.** $v = \\sqrt{2K/m}$.' },
      ],
      more: `Why mass drops out of the energy: work is force times distance, and the electric force $qE$ doesn't depend on mass. A heavier particle feels the same push over the same distance, so it gains the same energy, just more slowly. **Limiting case:** a particle with no charge gains nothing. **Units check:** $q\\Delta V$ is C·V = J.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Sign of the change in potential energy (reference r26)
const signDU = {
  id: 'em-u9-sign-du', ref: 'r26', unit: 9, concept: 'Sign of the change in potential energy', difficulty: 2, format: 'claim and reason',
  gold: { q: -3, v1: 20, v2: 70 },
  params: (r) => { const v1 = pick(r, [-40, -10, 0, 20, 50]); let v2 = pick(r, [-30, 10, 30, 60, 80]); if (v2 === v1) v2 += 20; return { q: pick(r, [-4, -3, -2, 2, 3, 5]), v1, v2 }; },
  solve: (p) => (p.q * (p.v2 - p.v1) > 0 ? 'up:q' : 'down:q'),
  traps: (p) => { const right = p.q * (p.v2 - p.v1) > 0 ? 'up' : 'down', wrong = right === 'up' ? 'down' : 'up'; return { 'ignore-q-sign': [`${wrong}:V`], 'V-is-U': ['same'], 'work-who': [`${right}:K`] }; },
  make(p) {
    const dV = p.v2 - p.v1, dU = p.q * dV, up = dU > 0, higher = dV > 0, neg = p.q < 0;
    const word = (u) => (u ? 'increases' : 'decreases');
    const choices = [
      { text: `It ${word(up)}, because $\\Delta U = q\\Delta V$ and $q$ and $\\Delta V$ have ${neg === higher ? 'opposite' : 'the same'} signs.`, val: `${up ? 'up' : 'down'}:q`, mistake: null, short: `The change in energy is the charge times the change in potential, signs included.`,
        why: `Right. $\\Delta V = ${p.v2} - (${p.v1}) = ${dV}$ V and $q = ${p.q}\\ \\mu\\text{C}$, so $\\Delta U = q\\Delta V = (${p.q}\\ \\mu\\text{C})(${dV}\\ \\text{V}) = ${dU}\\ \\mu\\text{J}$. The energy ${word(up)}.`,
        more: `A ${neg ? 'negative' : 'positive'} charge ${neg ? 'loses' : 'gains'} energy going to higher potential. Here it goes to ${higher ? 'higher' : 'lower'} potential, so it ${neg === higher ? 'loses' : 'gains'} energy.` },
      { text: `It ${word(!up)}, because the bead moves to ${higher ? 'higher' : 'lower'} potential.`, val: `${up ? 'down' : 'up'}:V`, mistake: 'ignore-q-sign', short: 'Higher potential means more energy only for positive charges.',
        why: `This treats potential energy as rising and falling with potential for every charge. That's true only for a positive charge. With $q = ${p.q}\\ \\mu\\text{C}$, $\\Delta U = q\\Delta V = ${dU}\\ \\mu\\text{J}$.`,
        more: neg ? 'A negative charge is like a ball that rolls uphill on its own: it loses energy moving toward higher potential.' : 'For a positive charge, potential energy follows potential, so this reason would be right if the sign of the change matched.' },
      { text: 'It stays the same, because only the potential changes, not the bead\'s energy.', val: 'same', mistake: 'V-is-U', short: 'A change in potential always changes a charged bead\'s energy.',
        why: `Potential belongs to a place; potential energy belongs to the bead at that place: $U = qV$. When the bead moves between places with different potentials, its energy changes by $q\\Delta V = ${dU}\\ \\mu\\text{J}$.`,
        more: 'Potential is energy per unit of charge. Multiply it by the bead\'s charge to get the bead\'s energy at each place.' },
      { text: `It ${word(up)}, because the bead speeds up as it moves.`, val: `${up ? 'up' : 'down'}:K`, mistake: 'work-who', short: 'The claim may be right, but speed is not the reason, and the bead need not speed up.',
        why: `The question gives no information about speed; the bead might be moved slowly by hand. Potential energy changes because of where the bead is, through $\\Delta U = q\\Delta V$.`,
        more: 'Only if the electric force acts alone does the bead speed up when its potential energy drops. Its potential energy depends on position either way.' },
    ];
    return {
      idea: 'The change in potential energy is the charge times the change in potential. A negative charge flips the sign.',
      simple: 'Potential is like the height of a hill. A ball loses energy rolling down it. A negative charge acts like a helium balloon instead. It loses energy going up.',
      concepts: ['charge', 'potential', 'potentialEnergy', 'force'],
      figure: { kind: 'equipotentials', params: { values: [p.v1, p.v2], field: false }, alt: `Two places, at ${p.v1} V and ${p.v2} V.` },
      stem: `A small bead with charge $${p.q}\\ \\mu\\text{C}$ is moved from a place where the potential is $${p.v1}\\ \\text{V}$ to a place where the potential is $${p.v2}\\ \\text{V}$. Which statement about the bead's electric potential energy is correct?`,
      hint: 'Write ΔU = qΔV and put in both signs.',
      choices, answer: 0,
      steps: [
        { title: 'Find the change in potential.', text: `$\\Delta V = V_{end} - V_{start} = ${p.v2} - (${p.v1}) = ${dV}\\ \\text{V}$. The bead moves to ${higher ? 'higher' : 'lower'} potential.`,
          figure: { kind: 'equipotentials', params: { values: [p.v1, p.v2], field: false, particle: { at: 0, label: 'bead', sign: neg ? '−' : '+' }, move: 'right' }, alt: `The bead moving from the ${p.v1} V place to the ${p.v2} V place.` } },
        { title: 'Multiply by the charge, sign included.', text: `$\\Delta U = q\\Delta V = (${p.q}\\ \\mu\\text{C})(${dV}\\ \\text{V}) = ${dU}\\ \\mu\\text{J}$.`,
          figure: { kind: 'energy-bars', params: { cases: [`ΔU: ${up ? '+' : '−'}`] }, alt: `The change in potential energy is ${up ? 'positive' : 'negative'}.` } },
        { title: 'Read the sign.', text: `$\\Delta U$ is ${up ? 'positive' : 'negative'}, so the bead's potential energy ${word(up)}.`, figure: null },
      ],
      mistakes: [
        { id: 'ignore-q-sign', text: '**Include the charge\'s sign.** A negative charge loses energy going to higher potential.' },
        { id: 'V-is-U', text: '**Potential is not potential energy.** $U = qV$.' },
      ],
      more: `Why the sign flips: potential is defined as the energy a positive test charge would have. A negative charge has the opposite energy at every place, so all its changes are reversed too. **Limiting case:** if $q = 0$, $\\Delta U = 0$ whatever the potentials. **Units check:** $\\mu\\text{C} \\cdot \\text{V} = \\mu\\text{J}$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Kinetic energy of a proton crossing a uniform field (reference r27)
const E_ = 1.6e-19;
const sci = (x) => { const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = x / 10 ** e; return `${+m.toFixed(2)} \\times 10^{${e}}`; };
const uniformK = {
  id: 'em-u9-uniform-k', ref: 'r27', unit: 9, concept: 'Kinetic energy gained in a uniform field', difficulty: 1, format: 'number',
  // E is in units of 10 kN/C. drop: which of the four wrong answers to leave out, so the right answer's position varies.
  gold: { E: 3, d: 4, drop: 1 },
  params: (r) => ({ E: pick(r, [2, 3, 5, 8]), d: pick(r, [2, 4, 5, 8]), drop: Math.floor(r() * 4) }),
  // Values are in units of 1e-19 J, so the checker can tell them apart.
  solve: (p) => 1.6 * p.E * 1e4 * p.d * 1e-2,
  traps: (p) => {
    const K = 1.6 * p.E * 1e4 * p.d * 1e-2, all = [['unit-slip', K * 100], ['unit-slip', K / 100], ['unit-slip', K / 1000], ['ev-joule', p.E * 1e4 * p.d * 1e-2 * 1e19]];
    const t = {}; all.forEach(([m, v], i) => { if (i !== p.drop) (t[m] ||= []).push(v); }); return t;
  },
  make(p) {
    const Ef = p.E * 1e4, d = p.d * 1e-2, K = E_ * Ef * d, V = Ef * d;
    const vals = [
      { text: `$${sci(K)}\\ \\text{J}$`, val: 1.6 * V, mistake: null, short: 'Charge times field times distance, with the distance in meters.',
        why: `Right. The field does work $W = qEd = (1.6 \\times 10^{-19})(${sci(Ef)})(${d.toFixed(2)}) = ${sci(K)}$ J, which all becomes kinetic energy.`,
        more: `That is ${+V.toFixed(0)} eV: the proton crosses ${+V.toFixed(0)} volts, and each volt gives one electron charge one electronvolt.` },
      { text: `$${sci(K * 100)}\\ \\text{J}$`, val: 1.6 * V * 100, mistake: 'unit-slip', short: 'The distance was left in centimeters. Convert it to meters first.',
        why: `This uses $d = ${p.d}$ instead of $${d.toFixed(2)}$ m. The field is in N/C, which pairs with meters, so the distance must be in meters.`,
        more: 'Units check: N/C × m × C = N·m = J. With centimeters you would get N·cm, which is 100 times too big in joules.' },
      { text: `$${sci(K / 100)}\\ \\text{J}$`, val: 1.6 * V / 100, mistake: 'unit-slip', short: 'The conversion went the wrong way. Centimeters to meters divides by 100 only once.',
        why: `This divides by 100 twice. $${p.d}$ cm is $${d.toFixed(2)}$ m, so $K = (1.6 \\times 10^{-19})(${sci(Ef)})(${d.toFixed(2)}) = ${sci(K)}$ J.`,
        more: 'A quick check: 1 m is 100 cm, so a distance in meters is a smaller number than the same distance in centimeters.' },
      { text: `$${sci(K / 1000)}\\ \\text{J}$`, val: 1.6 * V / 1000, mistake: 'unit-slip', short: 'The field was left in kilonewtons per coulomb. Multiply by 1000 first.',
        why: `This uses $E = ${p.E * 10}$ instead of $${sci(Ef)}$ N/C. The "k" in kN/C means 1000, so the field is $${p.E * 10} \\times 1000$ N/C.`,
        more: 'Prefixes are easy to drop. Rewrite every quantity in plain SI units, with no prefixes, before putting numbers in.' },
      { text: `$${+V.toFixed(0)}\\ \\text{J}$`, val: V * 1e19, mistake: 'ev-joule', short: 'This is the energy in electronvolts. A joule is far bigger.',
        why: `This multiplies field by distance, $Ed = ${+V.toFixed(0)}$ V, and calls it joules. That is the energy in electronvolts. Multiply by the proton's charge, $1.6 \\times 10^{-19}$ C, to get joules.`,
        more: `A single proton with ${+V.toFixed(0)} J would be moving faster than light. Tiny particles have tiny energies in joules.` },
    ].filter((_, i) => i === 0 || i - 1 !== p.drop);
    return {
      idea: 'In a uniform field, the field does work charge times field times distance, and all of it becomes kinetic energy.',
      simple: 'A steady wind pushes a sailboat. The longer the stretch of water, the more energy the boat picks up. A stronger wind gives more energy too. The field pushes a proton the same way.',
      concepts: ['charge', 'field', 'work', 'kinetic', 'capacitor', 'potential', 'electron', 'force'],
      figure: { kind: 'plates', params: {}, alt: 'Two parallel plates, positive on the left and negative on the right, with a uniform field pointing from left to right.' },
      stem: `Two large parallel plates make a uniform electric field of $${p.E * 10}\\ \\text{kN/C}$ between them, as shown. A proton starts at rest next to the positive plate and moves $${p.d}\\ \\text{cm}$ along the field. What is its kinetic energy then? (The proton's charge is $1.6 \\times 10^{-19}\\ \\text{C}$.)`,
      hint: 'Work = force × distance, and the force is qE.',
      ...ordered(vals),
      steps: [
        { title: 'Find the force on the proton.', text: `Convert: $${p.E * 10}\\ \\text{kN/C} = ${sci(Ef)}\\ \\text{N/C}$. Then $F = qE = (1.6 \\times 10^{-19}\\ \\text{C})(${sci(Ef)}\\ \\text{N/C}) = ${sci(E_ * Ef)}\\ \\text{N}$, pointing along the field.`,
          figure: { kind: 'plates', params: {}, alt: 'The uniform field between the plates pushing the proton toward the negative plate.' } },
        { title: 'Find the work over the distance.', text: `Convert: $${p.d}\\ \\text{cm} = ${d.toFixed(2)}\\ \\text{m}$. Then $W = Fd = (${sci(E_ * Ef)})(${d.toFixed(2)}) = ${sci(K)}\\ \\text{J}$.`,
          figure: { kind: 'energy-bars', params: { cases: ['U lost: +', 'K gained: +'] }, alt: 'The work done by the field becomes kinetic energy.' } },
        { title: 'All the work becomes kinetic energy.', text: `The proton starts at rest, so $K = W = ${sci(K)}\\ \\text{J}$.`, figure: null },
      ],
      mistakes: [
        { id: 'unit-slip', text: '**Use plain SI units.** Meters, not centimeters; N/C, not kN/C.' },
        { id: 'ev-joule', text: '**Electronvolts are not joules.** One electronvolt is $1.6 \\times 10^{-19}$ J.' },
      ],
      more: `Why it's so simple: in a uniform field the force is the same everywhere, so work is just force times distance. **Limiting case:** with $d = 0$ the proton gains nothing. **Units check:** $\\text{C} \\cdot \\frac{\\text{N}}{\\text{C}} \\cdot \\text{m} = \\text{N·m} = \\text{J}$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Two triangles with all signs flipped (reference r31)
const TRI = [[1, 1, -1], [2, -1, -1], [1, 1, 1], [2, 1, -1], [3, -1, 1]];
const triU = (m) => m[0] * m[1] + m[1] * m[2] + m[0] * m[2];
const flipped = {
  id: 'em-u9-flipped', ref: 'r31', unit: 9, concept: 'Potential energy when every sign is flipped', difficulty: 3, format: 'claim and reason',
  gold: { k: 1, swap: false },
  params: (r) => ({ k: Math.floor(r() * TRI.length), swap: r() < 0.5 }),
  solve: () => 'equal',
  traps: () => ({ 'sign-flip-U': ['opposite', 'more-positive'], 'opposite-cancel': ['zero'] }),
  make(p) {
    const base = TRI[p.k], [m1, m2] = p.swap ? [base.map((x) => -x), base] : [base, base.map((x) => -x)];
    const U = triU(base), pos1 = sum(m1) > sum(m2) ? 1 : 2;
    const fig = { kind: 'charges-shape', params: { side: 's', panels: [{ shape: 'triangle', charges: m1.map(sq), caption: 'System 1' }, { shape: 'triangle', charges: m2.map(sq), caption: 'System 2' }] }, alt: `Two equilateral triangles with sides s. System 1 has ${m1.map(sq).join(', ')}; system 2 has ${m2.map(sq).join(', ')}.` };
    const prods = (m) => [m[0] * m[1], m[1] * m[2], m[0] * m[2]];
    const choices = [
      { text: '$U_1 = U_2$, because each pair\'s energy depends on the product of its two charges, and flipping both signs leaves every product the same.', val: 'equal', mistake: null, short: 'Each pair uses a product of two charges, and two sign flips cancel.',
        why: `Right. Each pair stores $\\frac{kq_1q_2}{s}$. Flipping both charges in a pair multiplies the product by $(-1)(-1) = 1$. Both systems give $${U}\\frac{kq^2}{s}$.`,
        more: 'Energy depends on whether each pair is alike or unlike, not on which sign is which. Flipping everything keeps every like pair alike and every unlike pair unlike.' },
      { text: '$U_2 = -U_1$, because every charge in system 2 has the opposite sign.', val: 'opposite', mistake: 'sign-flip-U', short: 'Each pair\'s energy uses two charges, so two sign flips cancel.',
        why: `Flipping one charge would flip a pair's energy, but here both charges in every pair flip. The products are ${prods(m1).join(', ')} in system 1 and ${prods(m2).join(', ')} in system 2: the same.`,
        more: 'Like pairs store positive energy whether both are positive or both negative. Unlike pairs store negative energy whichever one is positive.' },
      { text: `$U_${pos1} > U_${3 - pos1}$, because system ${pos1} has more positive charge.`, val: 'more-positive', mistake: 'sign-flip-U', short: 'The amount of positive charge doesn\'t set the energy; the pairs do.',
        why: `Potential energy comes from pairs: $\\frac{kq_1q_2}{s}$ for each. System ${pos1}'s extra positive charge doesn't matter, since every pair's product is the same in both systems.`,
        more: 'Two negative charges push apart just as hard as two positive ones, so they store the same energy.' },
      { text: 'Both are zero, because the positive and negative charges cancel.', val: 'zero', mistake: 'opposite-cancel', short: 'Pair energies don\'t cancel just because signs differ; add each pair.',
        why: `Each system's energy is the sum of its three pairs: $${prods(m1).map((x) => `(${x})`).join(' + ')} = ${U}$, in units of $\\frac{kq^2}{s}$. That is not zero.`,
        more: 'Even the net charge of each system is not zero here. And a system with zero net charge can still store energy, like a positive and a negative bead close together.' },
    ];
    return {
      idea: 'Each pair stores energy based on the product of its two charges. Flipping every sign leaves every product, and the total, unchanged.',
      simple: 'Two friends who agree get along the same way, whether both say yes or both say no. What matters is whether they match. Charges work the same way in pairs.',
      concepts: ['charge', 'potentialEnergy', 'force', 'work', 'potential'],
      figure: fig,
      stem: `Two systems of three small charged beads each sit at the corners of equilateral triangles with sides $s$, as shown. System 1 has charges $${m1.map(sqx).join('$, $')}$. System 2 has the same charges with every sign flipped: $${m2.map(sqx).join('$, $')}$. How do the systems' total electric potential energies, $U_1$ and $U_2$, compare?`,
      hint: 'Write the energy of each pair. What happens to a product when both of its numbers change sign?',
      choices, answer: 0,
      steps: [
        { title: 'Write the energy of each pair.', text: 'Three beads make three pairs. Each pair stores $\\frac{kq_1q_2}{s}$, so the total is $\\frac{kq^2}{s}$ times the sum of the three products of charge numbers.',
          figure: { ...fig, alt: 'Both triangles, each with three pairs along its sides.' } },
        { title: 'Find the products in each system.', text: `System 1: ${prods(m1).join(', ')}. System 2: ${prods(m2).join(', ')}. Every product is the same, because $(-a)(-b) = ab$.`,
          figure: { kind: 'energy-bars', params: { cases: ['like pair: +', 'unlike pair: −'] }, alt: 'Like pairs store positive energy and unlike pairs store negative energy, whichever signs they have.' } },
        { title: 'Add them up.', text: `Both totals are $${U}\\frac{kq^2}{s}$, so $U_1 = U_2$.`, figure: null },
      ],
      mistakes: [
        { id: 'sign-flip-U', text: '**Flip both, product stays.** A pair\'s energy uses the product of its two charges.' },
        { id: 'opposite-cancel', text: '**Add pair by pair.** Mixed signs don\'t make the total zero.' },
      ],
      more: `Why only likeness matters: the force between two charges depends on $q_1q_2$, so does the work to assemble them. **Limiting case:** a system with every bead the same sign always has positive energy, whichever sign it is. **Units check:** $\\frac{kq^2}{s}$ is in joules.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Speed of a bead attracted toward, or pushed away from, a fixed charge (reference r32)
const speedEnergy = {
  id: 'em-u9-speed', ref: 'r32', unit: 9, concept: 'Speed from energy conservation near a charge', difficulty: 2, format: 'symbolic',
  gold: { n: 3, out: false },
  params: (r) => ({ n: pick(r, [2, 3, 4, 5]), out: r() < 0.5 }),
  solve: (p) => `${2 * (p.n - 1)}/${p.n}|1`,
  traps: (p) => ({ 'half-mv2': [`${p.n - 1}/${p.n}|1`], 'ignore-change': ['2/1|1'], 'r-not-r2': [`${2 * (p.n - 1)}/${p.n}|2`] }),
  make(p) {
    const n = p.n, rf = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
    const V = (a, b, pw) => { const [N, D] = rf(a, b); return `$v = \\sqrt{\\frac{${N === 1 ? '' : N}kQq}{${D === 1 ? '' : D}m r${pw === 2 ? '^2' : ''}}}$`; };
    const qb = p.out ? '+q' : '−q', qbx = p.out ? '+q' : '-q';
    const [a0, b0] = p.out ? ['r', `${n}r`] : [`${n}r`, 'r'];
    const choices = [
      { text: V(2 * (n - 1), n, 1), val: `${2 * (n - 1)}/${n}|1`, mistake: null, short: 'The energy lost between the two distances becomes kinetic energy; then solve for speed.',
        why: `Right. Energy conservation: $\\frac{1}{2}mv^2 = kQq\\left(\\frac{1}{r} - \\frac{1}{${n}r}\\right) = \\frac{${n - 1}kQq}{${n}r}$. So $v^2 = \\frac{${2 * (n - 1)}kQq}{${n}mr}$.`,
        more: `The ${n === 2 ? 'half' : `$\\frac{${n - 1}}{${n}}$`} comes from the energy difference between the two distances. The bead never gets all of $\\frac{kQq}{r}$, because it ${p.out ? 'does not go infinitely far' : 'does not start infinitely far away'}.` },
      { text: V(n - 1, n, 1), val: `${n - 1}/${n}|1`, mistake: 'half-mv2', short: 'Kinetic energy has a one-half in front, which puts a 2 in the speed.',
        why: `This sets $mv^2$ equal to the energy change and drops the $\\frac{1}{2}$. With $K = \\frac{1}{2}mv^2$, the speed is $v = \\sqrt{2K/m}$, which doubles the number under the root.`,
        more: 'The ½ in kinetic energy is easy to lose. Writing $K = \\frac{1}{2}mv^2$ as the first line of every energy problem keeps it in.' },
      { text: V(2, 1, 1), val: '2/1|1', mistake: 'ignore-change', short: `The bead ${p.out ? 'stops at' : 'starts at'} a finite distance, so it gets only part of the energy.`,
        why: `This uses all of $\\frac{kQq}{r}$, as if the bead ${p.out ? 'went infinitely far away' : 'started infinitely far away'}. It ${p.out ? 'only reaches' : 'starts at'} $${n}r$, where the pair still stores $\\frac{kQq}{${n}r}$.`,
        more: 'Energy conservation compares two specific places. Write the stored energy at both, and use the difference.' },
      { text: V(2 * (n - 1), n, 2), val: `${2 * (n - 1)}/${n}|2`, mistake: 'r-not-r2', short: 'Potential energy goes as one over the distance, not the distance squared.',
        why: 'This uses $\\frac{1}{r^2}$, which belongs to force and field. The stored energy of a pair is $U = \\frac{kQq}{r}$.',
        more: 'Units catch it: $\\frac{kQq}{mr^2}$ has units of 1/s², so its square root is not a speed.' },
    ];
    return {
      idea: 'The stored energy lost between the two distances becomes kinetic energy. Then solve one-half m v squared for the speed.',
      simple: 'A sled at the top of a hill speeds up as it slides down. It trades height for speed. A charged bead trades stored energy for speed the same way.',
      concepts: ['charge', 'potentialEnergy', 'kinetic', 'conservation', 'force', 'field', 'work', 'acceleration'],
      figure: { kind: 'charges-shape', params: { shape: 'line', charges: ['+Q', qb], gap: p.out ? 'r' : `${n}r` }, alt: `A fixed charge +Q and a small bead ${qb}. The bead moves from ${a0} to ${b0} away from the fixed charge.` },
      stem: `A small bead of mass $m$ and charge $${qbx}$ is released from rest a distance ${p.out ? '$r$' : `$${n}r$`} from a fixed charge $+Q$, as shown. It ${p.out ? 'is pushed away' : 'is pulled in'}. Ignoring gravity, how fast is it moving when it is a distance ${p.out ? `$${n}r$` : '$r$'} from the fixed charge?`,
      hint: 'Write the pair\'s stored energy at both distances.',
      choices, answer: 0,
      steps: [
        { title: 'Write the stored energy at both distances.', text: `A pair stores $U = \\frac{kQq}{d}$ in size. At $r$: $\\frac{kQq}{r}$. At $${n}r$: $\\frac{kQq}{${n}r}$. The bead moves the way that releases energy.`,
          figure: { kind: 'falloff-graph', params: {}, alt: 'Stored energy falls off as one over the distance.' } },
        { title: 'The energy released becomes kinetic energy.', text: `Released energy: $\\frac{kQq}{r} - \\frac{kQq}{${n}r} = \\frac{${n - 1}kQq}{${n}r}$. Energy conservation: $\\frac{1}{2}mv^2 = \\frac{${n - 1}kQq}{${n}r}$.`,
          figure: { kind: 'energy-bars', params: { cases: ['U lost: +', 'K gained: +'] }, alt: 'The potential energy lost equals the kinetic energy gained.' } },
        { title: 'Solve for the speed.', text: `$v = \\sqrt{\\frac{2}{m}\\cdot\\frac{${n - 1}kQq}{${n}r}} = \\sqrt{\\frac{${2 * (n - 1)}kQq}{${n}mr}}$.`, figure: null },
      ],
      mistakes: [
        { id: 'half-mv2', text: '**Keep the ½.** $K = \\frac{1}{2}mv^2$, so $v = \\sqrt{2K/m}$.' },
        { id: 'ignore-change', text: '**Use both distances.** Only the difference in stored energy turns into motion.' },
        { id: 'r-not-r2', text: '**Energy goes as 1/r.** Force and field go as 1/r².' },
      ],
      more: `Why use energy, not force: the force changes as the bead moves, so constant-acceleration equations don't work. Energy only needs the start and end. **Limiting case:** as the far distance goes to infinity, the answer becomes $\\sqrt{\\frac{2kQq}{mr}}$. **Units check:** $\\frac{kQq}{mr}$ is $\\frac{\\text{J}}{\\text{kg}} = \\frac{\\text{m}^2}{\\text{s}^2}$, so its root is a speed.`,
    };
  },
};

export const UNIT9_ENERGY = [tetraTotal, release, sameVolt, signDU, uniformK, flipped, speedEnergy];
