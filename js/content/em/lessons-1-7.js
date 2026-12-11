// New practice questions written for lesson 1 (charge and Coulomb's law) and lesson 7 (potential of charge distributions).
// Not twins of reference questions; ref is null. Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const f3 = (x) => String(+x.toPrecision(3));
const tex = (x) => f3(x).replace('−', '-');
const FR = (x) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 40; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return `\\frac{${n}}{${d}}`; }
  return f3(x);
};
const times = (x, unit) => (Math.abs(x - 1) < 1e-9 ? `$${unit}$` : Math.abs(x) < 1e-9 ? '$0$' : `$${FR(x)}${unit}$`);
const distinct = (vals) => new Set(vals.map((v) => v.toFixed(6))).size === vals.length;
const sci = (x) => { const e = Math.floor(Math.log10(x) + 1e-9); return `${+(x / 10 ** e).toFixed(2)} \\times 10^{${e}}`; };

// ---------------------------------------------------------------------------------------------------------------
// Lesson 1: how many electrons moved
const count = {
  id: 'em-l1-count', ref: null, lesson: 1, unit: 8, concept: 'Counting the electrons that moved', difficulty: 1, format: 'number and direction',
  gold: { q: 4.8, neg: true },
  params: (r) => ({ q: pick(r, [1.6, 3.2, 4.8, 6.4, 8]), neg: r() < 0.5 }),
  solve: (p) => `${((p.q * 1e-9) / 1.6e-19).toPrecision(2)}|${p.neg ? 'gained' : 'lost'}`,
  traps: (p) => {
    const n = (p.q * 1e-9) / 1.6e-19, d = p.neg ? 'gained' : 'lost', o = p.neg ? 'lost' : 'gained';
    return { 'electron-direction': [`${n.toPrecision(2)}|${o}`], 'unit-slip': [`${(n * 1e3).toPrecision(2)}|${d}`, `${(n * 1e3).toPrecision(2)}|${o}`] };
  },
  make(p) {
    const { q, neg } = p, n = (q * 1e-9) / 1.6e-19, d = neg ? 'gained' : 'lost', o = neg ? 'lost' : 'gained', s = neg ? '-' : '+';
    const t = (x, w) => `It ${w} $${sci(x)}$ electrons.`, val = (x, w) => `${x.toPrecision(2)}|${w}`;
    const fig = { kind: 'bead-pairs', params: { pairs: [{ a: 'rod', as: '0', caption: 'before' }, { a: 'rod', as: neg ? '−' : '+', caption: 'after' }] }, alt: `Before rubbing the rod is neutral; after rubbing it is ${neg ? 'negative' : 'positive'}.` };
    const choices = [
      { text: t(n, d), val: val(n, d), mistake: null, short: `A ${neg ? 'negative' : 'positive'} rod has ${neg ? 'extra' : 'missing'} electrons; divide its charge by the charge of one.`,
        why: `Right. $N = \\frac{Q}{e} = \\frac{${q} \\times 10^{-9}}{1.6 \\times 10^{-19}} = ${sci(n)}$. Electrons are negative, so a ${neg ? 'negative rod must have gained' : 'positive rod must have lost'} them.`,
        more: `The cloth ends up with the opposite charge. Electrons only moved from one object to the other; none were made or destroyed.` },
      { text: t(n, o), val: val(n, o), mistake: 'electron-direction', short: `The number is right, but ${o === 'lost' ? 'losing' : 'gaining'} electrons would leave the rod ${neg ? 'positive' : 'negative'}.`,
        why: `The count is right, but the direction is backward. Each electron carries negative charge, so a rod that ${o} electrons would end up ${neg ? 'positive' : 'negative'}.`,
        more: 'Losing something negative leaves you more positive, the way dropping a debt leaves you richer.' },
      { text: t(n * 1e3, d), val: val(n * 1e3, d), mistake: 'unit-slip', short: 'Nano means ten to the minus nine, not ten to the minus six.',
        why: `The direction is right, but this reads ${q} nC as ${q} μC. A nanocoulomb is $10^{-9}$ C, so the count is 1000 times smaller: $${sci(n)}$.`,
        more: 'Write the power of ten next to the number before dividing: milli is −3, micro is −6, nano is −9.' },
      { text: t(n * 1e3, o), val: val(n * 1e3, o), mistake: 'unit-slip', short: 'Both the size and the direction are off here.',
        why: `This reads nanocoulombs as microcoulombs, and it also sends the electrons the wrong way. The rod ${d} $${sci(n)}$ electrons.`,
        more: 'Treat this as two questions: how many (divide by the charge of one electron), then which way (look at the sign).' },
    ];
    return {
      idea: 'Charge moves in whole electrons. Divide the total charge by the charge of one electron to count them.',
      simple: 'Imagine paying a bill using only pennies. Divide the bill by one penny to count them. Charge is paid in electrons.',
      concepts: ['charge', 'electron'],
      figure: fig,
      stem: `A plastic rod is neutral before it is rubbed with a cloth. Just after, the rod has a charge of $${s}${q}$ nC, as shown. How many electrons did the rod gain or lose? (One electron has charge $-1.6 \\times 10^{-19}$ C.)`,
      hint: 'Divide the size of the charge by 1.6 × 10⁻¹⁹ C. Then ask what losing a negative thing does.',
      choices, answer: 0,
      steps: [
        { title: 'Put the charge in coulombs.', text: `$${q}\\ \\text{nC} = ${q} \\times 10^{-9}$ C.`, figure: fig },
        { title: 'Divide by the charge of one electron.', text: `$N = \\frac{${q} \\times 10^{-9}}{1.6 \\times 10^{-19}} = ${sci(n)}$ electrons.`, figure: null },
        { title: 'Use the sign for the direction.', text: `The rod is ${neg ? 'negative, so it has extra electrons: it gained them from the cloth' : 'positive, so electrons are missing: it lost them to the cloth'}.`, figure: { kind: 'bead-pairs', params: { pairs: [{ a: 'rod', as: neg ? '−' : '+', b: 'cloth', bs: neg ? '+' : '−', act: 'none', caption: 'opposite charges' }] }, alt: 'The rod and the cloth end up with opposite charges.' } },
      ],
      mistakes: [
        { id: 'electron-direction', text: '**Electrons are negative.** Gaining them makes an object negative.' },
        { id: 'unit-slip', text: '**Nano is 10⁻⁹.** Convert before you divide.' },
      ],
      more: 'Why only electrons move: protons are locked inside the atoms of a solid, while outer electrons can rub off. **Check:** the count must be a whole number, because charge comes in steps of $e$. **Units check:** C ÷ C has no units, as a count should.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 1: net force on the end charge of three in a line
const KF = 0.1; // k(1 μC)²/(0.30 m)² in newtons
const lineForce = {
  id: 'em-l1-line', ref: null, lesson: 1, unit: 8, concept: 'Net force from charges in a line', difficulty: 2, format: 'number and direction',
  gold: { q1: -4, q2: 3, q3: 2 },
  params: (r) => { const s = r() < 0.5 ? 1 : -1; return { q1: -s * pick(r, [4, 8]), q2: s * pick(r, [1, 2, 3]), q3: pick(r, [2, 4, 5, -2, -4]) }; },
  valid: (p) => Math.abs(p.q2 + p.q1 / 4) > 1e-9,
  solve: (p) => KF * p.q3 * (p.q2 + p.q1 / 4),
  traps: (p) => ({ 'drop-sign': [KF * p.q3 * (p.q2 - p.q1 / 4)], 'one-source': [KF * p.q3 * p.q2], 'r-not-r2': [KF * p.q3 * (p.q2 + p.q1 / 2)] }),
  make(p) {
    const { q1, q2, q3 } = p, F2 = KF * q3 * q2, F1 = (KF * q3 * q1) / 4, F = F1 + F2;
    const side = (x) => (x > 0 ? 'right' : 'left');
    const T = (x) => (Math.abs(x) < 1e-9 ? '$0$' : `$${f3(Math.abs(x))}$ N to the ${side(x)}`);
    const lab = (q) => `${q > 0 ? '+' : '-'}${Math.abs(q)}`, sg = (q) => (q > 0 ? '+' : '−');
    const fig = (arrows) => ({ kind: 'line-charges', params: { charges: [sg(q1), sg(q2), sg(q3)], labels: ['q_1', 'q_2', 'q_3'], gaps: ['0.30 m', '0.30 m'], arrows }, alt: 'Three small charges in a row, q_1, q_2 and q_3, each 0.30 m from the next.' });
    const push = (q) => (q * q3 > 0 ? 'repels' : 'attracts');
    const both = `$q_2$ ${push(q2)} $q_3$ with ${f3(Math.abs(F2))} N to the ${side(F2)}. $q_1$ ${push(q1)} it with ${f3(Math.abs(F1))} N to the ${side(F1)}.`;
    const vals = [
      { text: T(F), val: F, mistake: null, short: 'One charge pushes and the other pulls, so the two forces partly cancel.',
        why: `Right. ${both} They point opposite ways, so the net force is ${f3(Math.abs(F))} N to the ${side(F)}.`,
        more: 'The charge in the middle does not block the far one. Every charge acts as if the others were not there, and then the forces add.' },
      { text: T(F2 - F1), val: F2 - F1, mistake: 'drop-sign', short: 'The other two charges have opposite signs, so their forces point opposite ways.',
        why: `This adds the two sizes. ${both} Opposite directions mean you subtract: ${f3(Math.abs(F))} N to the ${side(F)}.`,
        more: 'Draw one arrow for each force before doing any adding. The arrows show whether to add or subtract.' },
      { text: T(F2), val: F2, mistake: 'one-source', short: 'This counts only the nearest charge and leaves out the far one.',
        why: `This is the force from $q_2$ alone. $q_1$ is twice as far away but still acts: ${f3(Math.abs(F1))} N to the ${side(F1)}. The net is ${f3(Math.abs(F))} N to the ${side(F)}.`,
        more: 'A charge in between does not shield the one behind it. Always count one force for every other charge.' },
      { text: T(F2 + 2 * F1), val: F2 + 2 * F1, mistake: 'r-not-r2', short: 'Twice the distance makes the force one fourth as big, not half.',
        why: `This makes the force from $q_1$ half as strong because it is twice as far. Coulomb's law has $r^2$, so it is one fourth: ${f3(Math.abs(F1))} N. The net is ${f3(Math.abs(F))} N to the ${side(F)}.`,
        more: 'Check with the numbers: 0.60² is 0.36, which is four times 0.30², which is 0.09.' },
    ];
    return {
      idea: 'Find the force from each charge separately, with its own distance and direction. Then add the arrows.',
      simple: 'Two friends tug on your sleeves. One is close and strong, the other far and weak. If they pull opposite ways, the stronger one wins by the difference.',
      concepts: ['charge', 'force', 'coulomb'],
      figure: fig(),
      stem: `Three small charges sit in a row, each $0.30$ m from the next, as shown. They are $q_1 = ${lab(q1)}\\ \\mu\\text{C}$, $q_2 = ${lab(q2)}\\ \\mu\\text{C}$ and $q_3 = ${lab(q3)}\\ \\mu\\text{C}$. What is the net electric force on $q_3$? ($k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$)`,
      hint: 'Find two forces on q₃. One charge is 0.30 m away, the other is 0.60 m away.',
      ...ordered(vals),
      steps: [
        { title: 'Force from the near charge.', text: `$F_2 = \\frac{k|q_2q_3|}{(0.30)^2} = ${f3(Math.abs(F2))}$ N. ${q2 * q3 > 0 ? 'Like charges repel' : 'Unlike charges attract'}, so it points ${side(F2)}.`, figure: fig([{ at: 2, dir: side(F2) }]) },
        { title: 'Force from the far charge.', text: `$F_1 = \\frac{k|q_1q_3|}{(0.60)^2} = ${f3(Math.abs(F1))}$ N. ${q1 * q3 > 0 ? 'Like charges repel' : 'Unlike charges attract'}, so it points ${side(F1)}.`, figure: fig([{ at: 2, dir: side(F1) }]) },
        { title: 'Add them with directions.', text: `The forces point opposite ways, so subtract: ${f3(Math.max(Math.abs(F1), Math.abs(F2)))} − ${f3(Math.min(Math.abs(F1), Math.abs(F2)))} = ${f3(Math.abs(F))} N to the ${side(F)}.`, figure: null },
      ],
      mistakes: [
        { id: 'drop-sign', text: '**Signs set the directions.** Draw each arrow before you add.' },
        { id: 'r-not-r2', text: '**Square the distance.** Twice as far means one fourth the force.' },
      ],
      more: 'Why you can add them one at a time: each pair of charges acts as if the others were not there (superposition). **Limiting case:** move $q_1$ very far away and only the force from $q_2$ is left. **Units check:** (N·m²/C²)(C²)/m² = N.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 1: speed of a charge circling another
const ORB = [[9, 4], [4, 9], [16, 4], [4, 16], [16, 9], [9, 16]];
const orbit = {
  id: 'em-l1-orbit', ref: null, lesson: 1, unit: 8, concept: 'Circular motion around a fixed charge', difficulty: 2, format: 'ratio',
  gold: { k: 0, alt: 'power' },
  params: (r) => ({ k: Math.floor(r() * ORB.length), alt: r() < 0.5 ? 'power' : 'both' }),
  solve: (p) => { const [a, b] = ORB[p.k]; return Math.sqrt(a / b); },
  traps: (p) => { const [a, b] = ORB[p.k]; return { 'skip-root': [a / b], 'ratio-inverted': [Math.sqrt(b / a)], ...(p.alt === 'power' ? { 'wrong-power': [Math.sqrt(a) / b] } : { 'combine-factors': [Math.sqrt(a * b)] }) }; },
  make(p) {
    const [a, b] = ORB[p.k], R = Math.sqrt(a / b), T = (x) => times(x, 'v'), fig = { kind: 'orbit', params: {}, alt: 'A small negative bead moving at speed v in a circle of radius r around a fixed positive charge Q.' };
    const vals = [
      { text: T(R), val: R, mistake: null, short: 'The electric force supplies the inward pull, and the speed comes out as a square root.',
        why: `Right. $\\frac{kQq}{r^2} = \\frac{mv^2}{r}$ gives $v = \\sqrt{\\frac{kQq}{mr}}$. With ${a} times the charge and ${b} times the radius, $v$ changes by $\\sqrt{\\frac{${a}}{${b}}} = ${FR(R)}$.`,
        more: 'One power of r cancels between the two sides. That is why the speed depends on one over the square root of r.' },
      { text: T(a / b), val: a / b, mistake: 'skip-root', short: 'This is how the speed squared changes; take the square root for the speed.',
        why: `$\\frac{${a}}{${b}}$ is the change in $v^2$, since $v^2 = \\frac{kQq}{mr}$. The speed itself changes by the square root: $${FR(R)}$.`,
        more: 'When the unknown is squared in the equation, the last step is always a square root. Circle it as a reminder.' },
      { text: T(1 / R), val: 1 / R, mistake: 'ratio-inverted', short: 'This is upside down: more charge means faster, and a bigger circle means slower.',
        why: `This flips the ratio. The charge $Q$ is on top in $v^2 = \\frac{kQq}{mr}$ and the radius is on the bottom, so the change is $\\sqrt{\\frac{${a}}{${b}}} = ${FR(R)}$.`,
        more: 'Check each change alone. A stronger pull needs a faster bead. Farther out the pull is weaker, so the bead goes slower.' },
      p.alt === 'power' ? { text: T(Math.sqrt(a) / b), val: Math.sqrt(a) / b, mistake: 'wrong-power', short: 'One power of the radius cancels, because the inward-force formula also has a radius.',
        why: `This uses $v^2 \\propto \\frac{Q}{r^2}$. The other side, $\\frac{mv^2}{r}$, also has an $r$, so one power cancels: $v^2 \\propto \\frac{Q}{r}$ and the change is $${FR(R)}$.`,
        more: 'Multiply both sides of the equation by r before comparing. The square on r goes away.' }
        : { text: T(Math.sqrt(a * b)), val: Math.sqrt(a * b), mistake: 'combine-factors', short: 'The radius is on the bottom of the formula, so a bigger circle divides.',
          why: `This multiplies both changes under the root. In $v = \\sqrt{\\frac{kQq}{mr}}$ the radius is on the bottom, so it divides: $\\sqrt{\\frac{${a}}{${b}}} = ${FR(R)}$.`,
          more: 'Farther out the pull is weaker, so a wider circle must be slower. An answer that grows with radius cannot be right.' },
    ];
    return {
      idea: 'For a circle around a fixed charge, the electric force is the inward force. Set them equal and solve for the speed.',
      simple: 'Swing a ball on a string. A stronger pull lets it go faster in the same circle. Here the electric pull is the string.',
      concepts: ['charge', 'force', 'ratio', 'coulomb'],
      figure: fig,
      stem: `A small negative bead moves at speed $v$ in a circle of radius $r$ around a fixed charge $+Q$, as shown. Only the electric force acts on it. The fixed charge is made ${a} times as large, and the bead now circles at ${b} times the radius. What is its new speed?`,
      hint: 'Set kQq/r² equal to mv²/r and solve for v first.',
      ...ordered(vals),
      steps: [
        { title: 'Set the two forces equal.', text: 'The electric pull is the inward force: $\\frac{kQq}{r^2} = \\frac{mv^2}{r}$.', figure: fig },
        { title: 'Solve for the speed.', text: 'Multiply by $r$ and divide by $m$: $v = \\sqrt{\\frac{kQq}{mr}}$.', figure: null },
        { title: 'Put in the changes.', text: `$\\frac{v'}{v} = \\sqrt{\\frac{${a}}{${b}}} = ${FR(R)}$.`, figure: { kind: 'bar-compare', params: { before: [1], after: [R], names: ['speed before', 'speed after'], legend: false }, alt: 'Bars comparing the speed before and after.' } },
      ],
      mistakes: [
        { id: 'skip-root', text: '**Take the square root.** The equation gives v².' },
        { id: 'wrong-power', text: '**One r cancels.** Both sides have r on the bottom.' },
      ],
      more: 'Why the electric force does not speed the bead up: it points to the center, at a right angle to the motion, so it only turns the bead. **Limiting case:** at a huge radius the pull is tiny and the bead crawls. **Units check:** $\\frac{kQq}{mr}$ is N·m/kg = m²/s².',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 1: sharing a fixed total charge between two beads
const splitCharge = {
  id: 'em-l1-split', ref: null, lesson: 1, unit: 8, concept: 'How splitting a charge changes the force', difficulty: 2, format: 'ratio',
  gold: { n: 4, even: true },
  params: (r) => ({ n: pick(r, [3, 4, 5, 6]), even: r() < 0.5 }), // even: from uneven to even; otherwise even to uneven
  solve: (p) => { const u = (p.n - 1) / p.n ** 2; return p.even ? 0.25 / u : u / 0.25; },
  traps: (p) => { const u = (p.n - 1) / p.n ** 2, R = p.even ? 0.25 / u : u / 0.25; return { 'ratio-inverted': [1 / R], 'ignore-change': [1], 'one-source': [p.even ? p.n / 2 : 2 / p.n] }; },
  make(p) {
    const { n, even } = p, u = (n - 1) / n ** 2, R = even ? 0.25 / u : u / 0.25, one = even ? n / 2 : 2 / n;
    const un = [`Q/${n}`, `${n - 1}Q/${n}`], ev = ['Q/2', 'Q/2'], from = even ? un : ev, to = even ? ev : un;
    const prod = { un: `\\frac{${n - 1}}{${n ** 2}}Q^2`, ev: '\\frac{1}{4}Q^2' }, P0 = even ? prod.un : prod.ev, P1 = even ? prod.ev : prod.un;
    const fig = (c, when) => ({ kind: 'charges-shape', params: { shape: 'line', charges: c.map((x) => `+${x}`), gap: 'd' }, alt: `Two beads a distance d apart ${when}: charges +${c[0]} and +${c[1]}.` });
    const T = (x) => times(x, 'F');
    const vals = [
      { text: T(R), val: R, mistake: null, short: 'The force follows the product of the two charges, so multiply them before and after.',
        why: `Right. The distance is unchanged, so the force follows the product. Before: $${P0}$. After: $${P1}$. The ratio is $${FR(R)}$.`,
        more: 'For a fixed total, the product is biggest when the two shares are equal. Any uneven split gives a weaker force.' },
      { text: T(1 / R), val: 1 / R, mistake: 'ratio-inverted', short: `This is the old force over the new one; ${even ? 'an even split gives a stronger force' : 'an uneven split gives a weaker force'}.`,
        why: `This divides before by after. The new product is $${P1}$ and the old one is $${P0}$, so the force becomes $${FR(R)}F$.`,
        more: 'Put the new value on top whenever the question asks for the new one in terms of the old one.' },
      { text: T(1), val: 1, mistake: 'ignore-change', short: 'The total is the same, but the force depends on the product, not the total.',
        why: `The total charge is still $Q$, but Coulomb's law multiplies the two charges. The product goes from $${P0}$ to $${P1}$, so the force changes.`,
        more: 'Try easy numbers: 1 and 9 add to 10 with product 9. But 5 and 5 also add to 10, with product 25.' },
      { text: T(one), val: one, mistake: 'one-source', short: 'This follows only one bead\'s charge; the other bead\'s charge changed too.',
        why: `This follows only the first bead, from $${from[0]}$ to $${to[0]}$. The other bead changed as well, from $${from[1]}$ to $${to[1]}$. Multiply both changes to get $${FR(R)}F$.`,
        more: 'Whatever one bead gains, the other loses. Update both charges before you use the formula.' },
    ];
    return {
      idea: 'The force depends on the product of the two charges. For a fixed total, an even split gives the strongest force.',
      simple: 'You have ten feet of fence for two sides of a garden. Five and five encloses the most. One and nine encloses much less.',
      concepts: ['charge', 'force', 'coulomb', 'ratio'],
      figure: fig(from, 'at the start'),
      stem: `A total charge $Q$ is shared between two small beads a distance $d$ apart. At first they carry $+${from[0]}$ and $+${from[1]}$, as shown, and push each other with force $F$. Some charge is then moved so they carry $+${to[0]}$ and $+${to[1]}$, still a distance $d$ apart. What is the new force?`,
      hint: 'Only the product of the charges changes. Find it before and after.',
      ...ordered(vals),
      steps: [
        { title: 'Multiply the charges before.', text: `The product of $${from[0]}$ and $${from[1]}$ is $${P0}$.`, figure: fig(from, 'at the start') },
        { title: 'Multiply the charges after.', text: `The product of $${to[0]}$ and $${to[1]}$ is $${P1}$.`, figure: fig(to, 'at the end') },
        { title: 'Compare.', text: `Same $k$ and same $d$, so $\\frac{F'}{F}$ is the ratio of the products: $${FR(R)}$.`, figure: null },
      ],
      mistakes: [
        { id: 'ignore-change', text: '**Same total is not same force.** The force uses the product.' },
        { id: 'one-source', text: '**Both charges changed.** Update each one.' },
      ],
      more: 'Why an even split is strongest: with shares $q$ and $Q - q$, the product $q(Q - q)$ has derivative $Q - 2q$, which is zero at $q = \\frac{Q}{2}$. **Limiting case:** put all the charge on one bead and the force is zero. **Units check:** a ratio of forces has no units.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 1: a bead floating above another
const FLOAT = [[0.2, 0.5, 1, 30], [0.4, 0.5, 2, 30], [0.5, 0.8, 1, 60], [0.4, 2, 2, 60], [0.1, 0.2, 1.8, 10]]; // [q, q' in μC, mass in g, height in cm]
const float = {
  id: 'em-l1-float', ref: null, lesson: 1, unit: 8, concept: 'A charged bead floating above another', difficulty: 2, format: 'number',
  gold: { k: 0, swap: false },
  params: (r) => ({ k: Math.floor(r() * FLOAT.length), swap: r() < 0.5 }),
  solve: (p) => { const [a, b, m] = FLOAT[p.k]; return 100 * Math.sqrt((9e9 * a * b * 1e-12) / (m * 1e-3 * 10)); },
  traps: (p) => { const [a, b, , h] = FLOAT[p.k], lo = p.swap ? b : a, hi = p.swap ? a : b; return { 'skip-root': [h * h / 100], 'unit-slip': [h / Math.sqrt(1000)], 'one-source': [h * Math.sqrt(lo / hi)] }; },
  make(p) {
    const [a, b, m, h] = FLOAT[p.k], lo = p.swap ? b : a, hi = p.swap ? a : b, kq = 9e9 * a * b * 1e-12, w = m * 1e-2, h2 = kq / w;
    const T = (x) => `$${f3(x)}$ cm`;
    const fig = { kind: 'float', params: {}, alt: 'Two positive beads in a vertical tube. The upper bead floats a height h above the fixed lower bead.' };
    const vals = [
      { text: T(h), val: h, mistake: null, short: 'The bead floats where the electric push up exactly matches its weight.',
        why: `Right. $\\frac{kq_1q_2}{h^2} = mg$, so $h = \\sqrt{\\frac{kq_1q_2}{mg}} = \\sqrt{\\frac{${f3(kq)}}{${f3(w)}}} = ${f3(h / 100)}$ m, or ${h} cm.`,
        more: 'The spot is stable. Push the bead down and the electric force grows and lifts it back; pull it up and its weight wins.' },
      { text: T(h * h / 100), val: h * h / 100, mistake: 'skip-root', short: 'This is the height squared; one more square root is needed.',
        why: `$\\frac{kq_1q_2}{mg} = ${f3(h2)}$ is $h^2$, in square meters. Take the square root: $h = ${f3(h / 100)}$ m, or ${h} cm.`,
        more: 'Keep the units in each line. Square meters in your answer for a height means one step is left.' },
      { text: T(h / Math.sqrt(1000)), val: h / Math.sqrt(1000), mistake: 'unit-slip', short: 'The mass was used in grams; it must be in kilograms to give newtons.',
        why: `This uses $m = ${m}$ kg instead of ${m} g $= ${m} \\times 10^{-3}$ kg. That makes the weight 1000 times too big, so the height comes out too small. The right height is ${h} cm.`,
        more: 'A newton is a kilogram meter per second squared. Grams never go into a force formula directly.' },
      { text: T(h * Math.sqrt(lo / hi)), val: h * Math.sqrt(lo / hi), mistake: 'one-source', short: 'This uses the lower bead\'s charge twice; the upper bead has its own charge.',
        why: `This puts $q_1^2$ in Coulomb's law. The force uses both charges, $q_1q_2 = (${lo})(${hi})\\ \\mu\\text{C}^2$, which gives ${h} cm.`,
        more: 'Coulomb\'s law always has one charge from each object. Label them before you put in numbers.' },
    ];
    return {
      idea: 'A floating bead is in equilibrium: the electric push up equals its weight. Set them equal and solve for the height.',
      simple: 'Hold two magnets so one hovers over the other. It settles where the push matches its weight. Charged beads can do the same.',
      concepts: ['charge', 'force', 'coulomb', 'equilibrium'],
      figure: fig,
      stem: `A bead with charge $q_1 = +${lo}\\ \\mu\\text{C}$ is fixed at the bottom of a smooth vertical tube. A second bead, with charge $q_2 = +${hi}\\ \\mu\\text{C}$ and mass $${m}$ g, floats at rest a height $h$ above it, as shown. What is $h$? ($k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$, $g = 10\\ \\text{m/s}^2$)`,
      hint: 'At rest, the electric push up equals the weight mg. Change grams to kilograms.',
      ...ordered(vals),
      steps: [
        { title: 'Make the forces match.', text: 'The bead is at rest, so $\\frac{kq_1q_2}{h^2} = mg$.', figure: { kind: 'float', params: { arrows: true }, alt: 'The electric push points up and the weight points down, with equal sizes.' } },
        { title: 'Solve for the height squared.', text: `$h^2 = \\frac{kq_1q_2}{mg} = \\frac{${f3(kq)}\\ \\text{N·m}^2}{${f3(w)}\\ \\text{N}} = ${f3(h2)}\\ \\text{m}^2$.`, figure: fig },
        { title: 'Take the square root.', text: `$h = \\sqrt{${f3(h2)}} = ${f3(h / 100)}$ m, which is ${h} cm.`, figure: null },
      ],
      mistakes: [
        { id: 'skip-root', text: '**The equation gives h².** Take the square root.' },
        { id: 'unit-slip', text: '**Use kilograms.** Grams make the weight 1000 times too big.' },
      ],
      more: 'Why the tube matters: it stops the upper bead from sliding off sideways. **Limiting case:** a lighter bead floats higher, and a bead with almost no mass would fly far up. **Units check:** (N·m²) ÷ N = m².',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 7: potential on the axis of a ring
const RX = [[0.75, '\\frac{3}{4}R'], [4 / 3, '\\frac{4}{3}R'], [Math.sqrt(3), '\\sqrt{3}R'], [2, '2R']];
const ringV = {
  id: 'em-l7-ring', ref: null, lesson: 7, unit: 9, concept: 'Potential on the axis of a charged ring', difficulty: 2, format: 'symbolic',
  gold: { k: 0, alt: 'zero' },
  params: (r) => ({ k: Math.floor(r() * RX.length), alt: r() < 0.5 ? 'zero' : 'edge' }),
  solve: (p) => 1 / Math.hypot(RX[p.k][0], 1),
  traps: (p) => { const x = RX[p.k][0]; return { 'mix-V-E': [x / (x * x + 1) ** 1.5], 'same-distance': p.alt === 'zero' ? [1 / x] : [1 / x, 1], 'all-cancel': [0] }; },
  make(p) {
    const [x, xs] = RX[p.k], R = 1 / Math.hypot(x, 1), E = x / (x * x + 1) ** 1.5, zero = p.alt === 'zero';
    const T = (v) => (v === 0 ? '$0$' : v === 1 ? '$\\frac{kQ}{R}$' : `$${v.toFixed(2)}\\,\\frac{kQ}{R}$`);
    const fig = (extra = {}) => ({ kind: 'ring', params: { at: 'far', x: 'x', ...extra }, alt: 'A charged ring of radius R seen edge-on, with point P on its axis a distance x from its center.' });
    const vals = [
      { text: T(R), val: R, mistake: null, short: 'Every bit is the same distance from the point, and potentials add as plain numbers.',
        why: `Right. Every bit of the ring is $\\sqrt{x^2 + R^2}$ from P, so $V = \\frac{kQ}{\\sqrt{x^2 + R^2}}$. At $x = ${xs}$ that is $${R.toFixed(2)}\\frac{kQ}{R}$.`,
        more: 'No directions are needed. Potential is a number, not an arrow, so there are no sideways parts to cancel.' },
      { text: T(E), val: E, mistake: 'mix-V-E', short: 'This keeps only the part along the axis, which is a rule for the field.',
        why: `This uses the ring's field formula, $\\frac{kQx}{(x^2 + R^2)^{3/2}}$. Potential has no direction, so nothing is split into parts: $V = \\frac{kQ}{\\sqrt{x^2 + R^2}}$.`,
        more: 'The two are linked: the field along the axis is minus the derivative of V with respect to x. Try it as a check.' },
      { text: T(1 / x), val: 1 / x, mistake: 'same-distance', short: 'The charge sits on the ring, which is farther from the point than the center is.',
        why: `This puts all the charge at the ring's center, a distance $x$ from P. Each bit is really $\\sqrt{x^2 + R^2}$ away, which is farther, so the potential is lower.`,
        more: 'Far from the ring, x is much bigger than R, and the two distances become almost equal. Here they are not.' },
      zero ? { text: T(0), val: 0, mistake: 'all-cancel', short: 'Opposite sides of the ring cancel sideways fields, but potentials of like charge only add.',
        why: 'Symmetry cancels the sideways parts of the field, not the potential. Every bit has positive charge, so every bit adds a positive amount to $V$.',
        more: 'A sum of positive numbers can never be zero. Zero potential near charges needs both signs of charge.' }
        : { text: T(1), val: 1, mistake: 'same-distance', short: 'That is the potential at the ring\'s center, where every bit is one radius away.',
          why: 'This uses $R$ as the distance, which is right only at the center of the ring. P is off the center, so each bit is $\\sqrt{x^2 + R^2}$ away.',
          more: 'The potential is highest at the center and drops as you move along the axis in either direction.' },
    ];
    return {
      idea: 'Every bit of a ring is equally far from a point on its axis, so the potential is simply total charge over that distance.',
      simple: 'Stand above the middle of a campfire circle. Everyone in the circle is equally far from you. Adding up their voices is easy.',
      concepts: ['charge', 'potential', 'field', 'symmetry'],
      figure: fig(),
      stem: `A thin ring of radius $R$ carries charge $+Q$. Point P is on the ring's axis, a distance $x = ${xs}$ from its center, as shown. What is the electric potential at P, taking it as zero far away?`,
      hint: 'How far is each bit of the ring from P? Does potential have a direction?',
      ...ordered(vals),
      steps: [
        { title: 'Find the distance to each bit.', text: 'By the right triangle, every bit of the ring is $\\sqrt{x^2 + R^2}$ from P.', figure: fig({ slant: true }) },
        { title: 'Add up the bits.', text: 'All the distances are equal, so $V = \\frac{k}{\\sqrt{x^2 + R^2}}$ times the total charge: $V = \\frac{kQ}{\\sqrt{x^2 + R^2}}$.', figure: fig() },
        { title: 'Put in the distance.', text: `At $x = ${xs}$: $V = ${R.toFixed(2)}\\frac{kQ}{R}$.`, figure: null },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Potential has no direction.** Do not take parts along the axis.' },
        { id: 'same-distance', text: '**The charge is on the ring.** Use the slanted distance.' },
      ],
      more: 'Why this is easier than the field: potentials add as numbers. Then $E_x = -\\frac{dV}{dx}$ gives the field for free. **Limiting cases:** at the center $V = \\frac{kQ}{R}$; far away $V \\to \\frac{kQ}{x}$. **Units check:** (N·m²/C²)(C)/m = N·m/C = V.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 7: potential beyond the end of a charged rod
const RODS = { one: [1, 'L'], two: [2, '2L'], half: [0.5, '\\frac{L}{2}'] };
const rodV = {
  id: 'em-l7-rod', ref: null, lesson: 7, unit: 9, concept: 'Potential near a charged rod', difficulty: 3, format: 'symbolic',
  gold: { mode: 'integral' },
  params: (r) => ({ mode: pick(r, ['integral', 'general', 'one', 'two', 'half']) }),
  solve: (p) => (RODS[p.mode] ? Math.log((RODS[p.mode][0] + 1) / RODS[p.mode][0]) : `${p.mode}:log`),
  traps: (p) => {
    if (p.mode === 'integral') return { 'mix-V-E': ['squared'], 'wrong-limits': ['0..L'], 'fixed-density': ['Q'] };
    if (p.mode === 'general') return { 'mix-V-E': ['field'], 'one-source': ['near'], 'same-distance': ['middle'] };
    const m = RODS[p.mode][0]; return { 'mix-V-E': [1 / (m * (m + 1))], 'one-source': [1 / m], 'same-distance': [1 / (m + 0.5)] };
  },
  make(p) {
    const I = p.mode === 'integral', N = RODS[p.mode], m = N?.[0], as = N ? N[1] : 'a';
    const int = (lo, hi, dens, sq) => `$V = \\int_{${lo}}^{${hi}} \\frac{k${dens}\\,dx}{x${sq ? '^2' : ''}}$`;
    const cL = (x, pow = '') => { const d = [1, 2, 3, 5, 6].find((y) => Math.abs(x * y - Math.round(x * y)) < 1e-9), n = Math.round(x * d); return `$\\frac{${n === 1 ? '' : n}kQ}{${d === 1 ? '' : d}L${pow}}$`; };
    const logN = N ? { one: '2', two: '\\frac{3}{2}', half: '3' }[p.mode] : '';
    const right = N ? `\\frac{kQ}{L}\\ln ${logN}` : '\\frac{kQ}{L}\\ln\\frac{a + L}{a}';
    const choices = I ? [
      { text: int('a', 'a+L', '\\frac{Q}{L}'), val: 'integral:log', mistake: null, short: 'Each piece adds its small charge over its own distance from the point.',
        why: 'Right. A piece of width $dx$ holds $dq = \\frac{Q}{L}dx$ and adds $dV = \\frac{k\\,dq}{x}$. Distances from P run from $a$, the near end, to $a + L$, the far end.',
        more: 'The pieces add as plain numbers, so this setup works for any point, even one off the line of the rod.' },
      { text: int('a', 'a+L', '\\frac{Q}{L}', true), val: 'squared', mistake: 'mix-V-E', short: 'The square on the distance belongs to the field, not the potential.',
        why: 'This integral gives the field at P. A small piece of charge adds $\\frac{k\\,dq}{x}$ to the potential, with the distance to the first power.',
        more: 'Units check: this one comes out in newtons per coulomb, but a potential must come out in volts.' },
      { text: int('0', 'L', '\\frac{Q}{L}'), val: '0..L', mistake: 'wrong-limits', short: 'Distances are measured from the point, so they start at the gap, not at zero.',
        why: 'Here $x$ is the distance from P. The nearest piece is at $x = a$ and the farthest at $x = a + L$. Starting at 0 would put charge right at P and make the integral blow up.',
        more: 'Say out loud what x means. Then ask for its smallest and largest value along the rod.' },
      { text: int('a', 'a+L', 'Q'), val: 'Q', mistake: 'fixed-density', short: 'A thin piece holds only a sliver of the charge, not all of it.',
        why: 'This gives every piece the whole charge $Q$. A piece of width $dx$ holds only $\\frac{Q}{L}dx$, the charge per length times the width.',
        more: 'Check: adding up all the pieces must give Q back. With Q in every piece, the total would be far too big.' },
    ] : [
      { text: `$${right}$`, val: N ? Math.log((m + 1) / m) : 'general:log', mistake: null, short: 'Adding one over the distance along the rod gives a logarithm.',
        why: `Right. $V = \\frac{kQ}{L}\\int_a^{a+L}\\frac{dx}{x} = \\frac{kQ}{L}\\ln\\frac{a + L}{a}$.${N ? ` With $a = ${as}$, this is $${right}$.` : ''}`,
        more: 'The answer lies between treating all the charge as at the far end and treating it all as at the near end.' },
      { text: N ? cL(1 / (m * (m + 1)), '^2') : '$\\frac{kQ}{a(a + L)}$', val: N ? 1 / (m * (m + 1)) : 'field', mistake: 'mix-V-E', short: 'This is the size of the field at the point, not the potential.',
        why: `This comes from adding $\\frac{k\\,dq}{x^2}$, which gives the field. For potential, add $\\frac{k\\,dq}{x}$: $V = ${right}$.`,
        more: 'Units check: this has a length squared on the bottom, so it is in newtons per coulomb, not volts.' },
      { text: N ? cL(1 / m) : '$\\frac{kQ}{a}$', val: N ? 1 / m : 'near', mistake: 'one-source', short: 'This puts all the charge at the near end, which makes the potential too high.',
        why: `This treats the whole charge as if it sat at the near end of the rod. Most of the rod is farther away, so the potential is lower: $${right}$.`,
        more: 'It is still a useful check: the true answer must be smaller than this one.' },
      { text: N ? cL(1 / (m + 0.5)) : '$\\frac{kQ}{a + L/2}$', val: N ? 1 / (m + 0.5) : 'middle', mistake: 'same-distance', short: 'Putting all the charge at the middle is close, but it is not exact.',
        why: `This uses one distance, to the middle of the rod, for all the charge. Near pieces count for more than far ones, so the exact answer is a little higher: $${right}$.`,
        more: 'The guess gets better as the point moves away, because the rod then looks more and more like a point.' },
    ];
    const fig = (slice) => ({ kind: 'rod-point', params: { slice }, alt: 'A rod of length L and charge Q, with point P on its line a distance a beyond its right end.' });
    return {
      idea: 'Cut the rod into small pieces. Each one adds its charge over its distance, and the sum becomes a logarithm.',
      simple: 'Many small lamps in a row light up one spot. Near lamps add more light than far ones. Add up every lamp to get the total.',
      concepts: ['charge', 'potential', 'field', 'integral', 'chargeDensity'],
      figure: fig(I),
      stem: `A thin rod of length $L$ carries charge $Q$ spread evenly. Point P is on the rod's line, a distance $a${N ? ` = ${as}` : ''}$ beyond its right end, as shown. ${I ? 'A small piece of width $dx$ is a distance $x$ from P. Which integral gives the electric potential at P?' : 'What is the electric potential at P?'} Take the potential as zero far away.`,
      hint: 'A small charge dq at distance x adds k dq/x. How much charge is in a width dx?',
      choices, answer: 0,
      steps: [
        { title: 'Find the charge on one piece.', text: 'A piece of width $dx$ holds $dq = \\frac{Q}{L}dx$.', figure: fig(true) },
        { title: 'Write what it adds.', text: 'It adds $dV = \\frac{k\\,dq}{x}$, where $x$ is its distance from P, between $a$ and $a + L$.', figure: fig(true) },
        { title: 'Add up the pieces.', text: `$V = \\frac{kQ}{L}\\int_a^{a+L}\\frac{dx}{x} = \\frac{kQ}{L}\\ln\\frac{a + L}{a}$${N ? `, and with $a = ${as}$ this is $${right}$` : ''}.`, figure: null },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Potential uses 1/x, field uses 1/x².** Check the units.' },
        { id: I ? 'wrong-limits' : 'same-distance', text: I ? '**Measure from P.** The limits are a and a + L.' : '**Each piece has its own distance.** Add them all up.' },
      ],
      more: 'Why a logarithm: the integral of $\\frac{1}{x}$ is $\\ln x$. **Limiting case:** when $a$ is much bigger than $L$, $\\ln(1 + \\frac{L}{a}) \\approx \\frac{L}{a}$, so $V \\to \\frac{kQ}{a}$, a point charge. **Units check:** $\\frac{kQ}{L}$ is in volts and a logarithm has no units.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 7: the field from V(x)
const fromV = {
  id: 'em-l7-field-from-v', ref: null, lesson: 7, unit: 9, concept: 'Finding the field from V(x)', difficulty: 2, format: 'number with sign',
  gold: { a: 3, b: 4, x: 2 },
  params: (r) => ({ a: pick(r, [1, 2, 3, 5]), b: pick(r, [2, 4, 6, 9, 14]), x: pick(r, [1, 2, 3]) }),
  valid: (p) => { const s = 2 * p.a * p.x - p.b, V = p.a * p.x ** 2 - p.b * p.x; return s !== 0 && distinct([-s, s, V, -V / p.x]); },
  solve: (p) => p.b - 2 * p.a * p.x,
  traps: (p) => { const V = p.a * p.x ** 2 - p.b * p.x; return { 'lost-minus': [2 * p.a * p.x - p.b], 'V-not-slope': [V, -V / p.x] }; },
  make(p) {
    const { a, b, x } = p, s = 2 * a * x - b, V = a * x * x - b * x, ax = a === 1 ? '' : a, T = (v) => `$${v === 0 ? '0' : (v > 0 ? '+' : '') + tex(v)}$ V/m`;
    const f = (t) => a * t * t - b * t, pts = Array.from({ length: 25 }, (_, i) => [(i * 4) / 24, f((i * 4) / 24)]);
    const fig = { kind: 'graph', params: { points: pts, marks: [[x, V, 'P']] }, alt: `A graph of V against x, with point P marked at x = ${x} m.` };
    const vals = [
      { text: T(-s), val: -s, mistake: null, short: 'The field is minus the slope of the potential at that point.',
        why: `Right. $E_x = -\\frac{dV}{dx} = -(${2 * a}x - ${b})$. At $x = ${x}$ m this is $-(${2 * a * x} - ${b}) = ${-s}$ V/m.`,
        more: `The ${s > 0 ? 'potential rises to the right there, so the field points left, toward lower potential' : 'potential falls to the right there, so the field points right, toward lower potential'}.` },
      { text: T(s), val: s, mistake: 'lost-minus', short: 'The size is right, but the field points toward lower potential, so a minus sign is needed.',
        why: `This is $\\frac{dV}{dx}$ without the minus sign. The field points toward lower potential, so $E_x = -\\frac{dV}{dx} = ${-s}$ V/m.`,
        more: 'Think of a ball on a hill: where the hill rises to the right, the ball rolls left.' },
      { text: T(V), val: V, mistake: 'V-not-slope', short: 'This is the potential itself at that point, not how fast it changes.',
        why: `$V = ${ax === '' ? '' : a}(${x})^2 - ${b}(${x}) = ${V}$ volts is the height of the graph at P. The field comes from its slope: $E_x = ${-s}$ V/m.`,
        more: 'A point can have zero potential and a strong field, or a high potential and no field. Only the change matters.' },
      { text: T(-V / x), val: -V / x, mistake: 'V-not-slope', short: 'Dividing the potential by the distance works only when the graph is a straight line.',
        why: `This is $-\\frac{V}{x}$, the average slope from the origin to P. The graph curves, so take the derivative at P: $E_x = ${-s}$ V/m.`,
        more: 'Field equals voltage over distance only when the field is the same everywhere, as between flat plates.' },
    ];
    return {
      idea: 'The field is minus the slope of the potential. Take the derivative first, then put in the position.',
      simple: 'On a hill, the steepness tells a ball how hard it is pulled. The height alone does not. Potential is the height and field is the steepness.',
      concepts: ['potential', 'field', 'slope', 'charge', 'capacitor'],
      figure: fig,
      stem: `Along the x axis, the electric potential is $V = ${ax}x^2 - ${b}x$, with $V$ in volts and $x$ in meters, as shown. What is the x component of the electric field at point P, where $x = ${x}$ m?`,
      hint: 'E = −dV/dx. Take the derivative before you put in the number.',
      ...ordered(vals),
      steps: [
        { title: 'Take the derivative.', text: `$\\frac{dV}{dx} = ${2 * a}x - ${b}$.`, figure: fig },
        { title: 'Put in the position.', text: `At $x = ${x}$ m: $\\frac{dV}{dx} = ${2 * a * x} - ${b} = ${s}$ V/m.`, figure: null },
        { title: 'Add the minus sign.', text: `$E_x = -\\frac{dV}{dx} = ${-s}$ V/m, so the field points to the ${s > 0 ? 'left' : 'right'}.`, figure: { kind: 'equipotentials', params: { values: s > 0 ? [10, 20, 30, 40] : [40, 30, 20, 10] }, alt: 'The field points from high potential toward low potential.' } },
      ],
      mistakes: [
        { id: 'lost-minus', text: '**Keep the minus sign.** The field points toward lower potential.' },
        { id: 'V-not-slope', text: '**Slope, not height.** Take the derivative before using the number.' },
      ],
      more: `Why the minus sign: a positive charge is pushed from high to low potential, the way a ball rolls downhill. **Limiting case:** at the bottom of the curve, $x = ${FR(b / (2 * a))}$ m, the slope is zero and so is the field. **Units check:** V/m is the same as N/C.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 7: potential inside and outside a charged metal shell
const SH = [[0.5, '\\frac{R}{2}'], [1 / 3, '\\frac{R}{3}'], [2, '2R'], [3, '3R']];
const shellV = {
  id: 'em-l7-shell', ref: null, lesson: 7, unit: 9, concept: 'Potential inside and outside a charged shell', difficulty: 2, format: 'ratio',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SH.length) }),
  solve: (p) => { const r = SH[p.k][0]; return r < 1 ? 1 : 1 / r; },
  traps: (p) => { const r = SH[p.k][0]; return r < 1 ? { 'mix-V-E': [0], 'inside-like-point': [1 / r], 'assume-uniform': [r] } : { 'mix-V-E': [1 / r ** 2], 'shell-everywhere': [1], 'ratio-inverted': [r] }; },
  make(p) {
    const [r, rs] = SH[p.k], inside = r < 1, R = inside ? 1 : 1 / r, T = (x) => times(x, 'V_0');
    const fig = { kind: 'sphere-r', params: { r, hollow: true }, alt: `A thin charged shell of radius R, with point P a distance r from its center, ${inside ? 'inside' : 'outside'} the shell.` };
    const vals = [
      { text: T(R), val: R, mistake: null, short: inside ? 'With no field inside, the potential has no reason to change from its surface value.' : 'Outside, the shell acts like a point charge at its center.',
        why: inside ? 'Right. Inside the shell $E = 0$, so moving from the surface to P changes the potential by nothing. It stays at $V_0 = \\frac{kQ}{R}$ everywhere inside.' : `Right. Outside, $V = \\frac{kQ}{r}$. At $r = ${rs}$ this is $\\frac{1}{${r}}$ of the surface value $V_0 = \\frac{kQ}{R}$.`,
        more: inside ? 'Constant is not the same as zero. A flat plateau high on a mountain is level, but it is not at sea level.' : 'The potential falls more slowly than the field does. At the same point, the field is down by the square.' },
      ...(inside ? [
        { text: T(0), val: 0, mistake: 'mix-V-E', short: 'The field is zero inside, but zero field means constant potential, not zero potential.',
          why: 'Inside the shell the field is zero. That makes the potential constant, not zero. It keeps the value it has at the surface, $V_0$.',
          more: 'The field is minus the slope of V. A zero slope only says the graph is flat, not how high it is.' },
        { text: T(1 / r), val: 1 / r, mistake: 'inside-like-point', short: 'The point-charge rule works only outside the shell.',
          why: `This uses $\\frac{kQ}{r}$ inside the shell, as if the charge were at the center. No charge is there. With $E = 0$ inside, the potential stays at $V_0$.`,
          more: 'Check at the center: every bit of charge is exactly one radius away, so the potential there is kQ/R, the same as at the surface.' },
        { text: T(r), val: r, mistake: 'assume-uniform', short: 'Nothing grows with distance from the center here; the inside of the shell is empty.',
          why: 'This makes the potential grow in step with $r$, the way the field grows inside a solid ball of charge. The shell is hollow, so $E = 0$ inside and $V$ stays at $V_0$.',
          more: 'The rule that grows with r is for the field of a ball filled with charge. It is never a rule for potential.' },
      ] : [
        { text: T(1 / r ** 2), val: 1 / r ** 2, mistake: 'mix-V-E', short: 'The square on the distance belongs to the field, not the potential.',
          why: `This uses $\\frac{1}{r^2}$, the rule for the field. Potential goes as $\\frac{1}{r}$, so at $r = ${rs}$ it is $\\frac{1}{${r}}V_0$.`,
          more: 'One way to remember: field is a slope, and taking a slope of 1/r gives 1/r².' },
        { text: T(1), val: 1, mistake: 'shell-everywhere', short: 'The potential is constant only inside the shell; outside it falls off.',
          why: `The potential is the same everywhere inside the shell, where $E = 0$. Outside there is a field, so $V$ drops: at $r = ${rs}$ it is $\\frac{1}{${r}}V_0$.`,
          more: 'First ask whether the point is inside or outside. The rule changes at the surface.' },
        { text: T(r), val: r, mistake: 'ratio-inverted', short: 'Farther from the charge, the potential must be lower, not higher.',
          why: `This flips the ratio. $V = \\frac{kQ}{r}$ gets smaller with distance, so going from $R$ to $${rs}$ divides it by ${r}.`,
          more: 'Very far away the potential must reach zero, so it has to fall as you move out.' },
      ]),
    ];
    return {
      idea: 'Inside a charged shell there is no field, so the potential stays at its surface value. Outside, it falls like a point charge\'s.',
      simple: 'Picture a flat-topped hill. On top, the ground is level but high. Walk off the edge and the ground drops away.',
      concepts: ['charge', 'potential', 'field', 'conductor', 'ratio', 'slope'],
      figure: fig,
      stem: `A thin metal shell of radius $R$ carries charge $+Q$. Its surface is at potential $V_0$, with the potential zero far away. Point P is a distance $r = ${rs}$ from the center, as shown. What is the potential at P?`,
      hint: inside ? 'What is the field inside the shell? What does that say about how V changes?' : 'Outside, where could you pretend all the charge is?',
      ...ordered(vals),
      steps: [
        { title: 'Find the surface value.', text: 'Outside and at the surface the shell acts like a point charge, so $V_0 = \\frac{kQ}{R}$.', figure: fig },
        { title: 'Look at the field at P.', text: inside ? 'A surface drawn inside the shell holds no charge, so $E = 0$ there.' : 'P is outside, so the field and potential are those of a point charge $Q$ at the center.', figure: { kind: 'graph', params: { points: Array.from({ length: 40 }, (_, i) => { const t = (i / 39) * 4; return [t, t < 1 ? 1 : 1 / t]; }), marks: [[1, 1, 'surface']], x: 'r' }, alt: 'The potential is flat inside the shell and falls off as one over r outside.' } },
        { title: 'Find the potential.', text: inside ? 'With no field, $V$ does not change between the surface and P: $V = V_0$.' : `$V = \\frac{kQ}{r} = \\frac{kQ}{${rs}} = \\frac{1}{${r}}V_0$.`, figure: null },
      ],
      mistakes: [
        { id: 'mix-V-E', text: inside ? '**Zero field is not zero potential.** It means constant potential.' : '**Potential uses 1/r.** The field uses 1/r².' },
        { id: inside ? 'inside-like-point' : 'shell-everywhere', text: inside ? '**Use kQ/r only outside.** Inside, V is constant.' : '**Constant only inside.** Outside, V falls off.' },
      ],
      more: 'Why V joins smoothly at the surface: potential can never jump, because that would need an endless field. **Limiting case:** at the center $V = \\frac{kQ}{R}$, since every bit of charge is exactly $R$ away. **Units check:** $\\frac{kQ}{R}$ is in volts.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 7: radii of equipotential circles around a point charge
const circles = {
  id: 'em-l7-circles', ref: null, lesson: 7, unit: 9, concept: 'Equipotential circles around a point charge', difficulty: 1, format: 'number',
  gold: { V: 60, r: 10, n: 3 },
  params: (r) => ({ V: pick(r, [24, 60, 120]), r: pick(r, [6, 10, 12]), n: pick(r, [2, 3, 4, 0.5]) }),
  solve: (p) => p.r * p.n,
  traps: (p) => ({ 'mix-V-E': [p.r * Math.sqrt(p.n)], 'ratio-inverted': [p.r / p.n], 'wrong-power': [p.r * p.n ** 2] }),
  make(p) {
    const { V, r, n } = p, V2 = V / n, r2 = r * n, T = (x) => `$${f3(x)}$ cm`, out = n > 1;
    const fig = { kind: 'equi-circles', params: { rings: [{ r: 46, v: `${V} V` }], radius: `${r} cm` }, alt: `A point charge +Q with a circular equipotential line labeled ${V} V at radius ${r} cm.` };
    const both = { kind: 'equi-circles', params: { rings: out ? [{ r: 84 / n, v: `${V} V` }, { r: 84, v: `${V2} V` }] : [{ r: 42, v: `${V2} V` }, { r: 84, v: `${V} V` }] }, alt: `The ${V} V and ${V2} V lines drawn to scale around the charge.` };
    const vals = [
      { text: T(r2), val: r2, mistake: null, short: 'Potential goes as one over distance, so potential times radius stays the same.',
        why: `Right. $V = \\frac{kQ}{r}$, so $Vr$ is the same on every line: $(${V})(${r}) = (${V2})r_2$, and $r_2 = ${f3(r2)}$ cm.`,
        more: 'Equal steps in voltage are not equally spaced. The lines crowd together near the charge, where the field is strong.' },
      { text: T(r * Math.sqrt(n)), val: r * Math.sqrt(n), mistake: 'mix-V-E', short: 'The square root would come from a one over r squared rule, which is for the field.',
        why: `This solves $V \\propto \\frac{1}{r^2}$. That is how the field falls off. Potential goes as $\\frac{1}{r}$, so no root is needed: $r_2 = ${f3(r2)}$ cm.`,
        more: 'Test it: at this radius the potential would be higher or lower than asked, because V only changes with one power of r.' },
      { text: T(r / n), val: r / n, mistake: 'ratio-inverted', short: out ? 'A lower potential is farther from a positive charge, not closer.' : 'A higher potential is closer to a positive charge, not farther.',
        why: `This moves the wrong way. Around a positive charge the potential falls with distance, so the ${V2} V line must be ${out ? 'outside' : 'inside'} the ${V} V line, at ${f3(r2)} cm.`,
        more: 'Decide inside or outside before calculating. Then you can throw out half the answers right away.' },
      { text: T(r * n * n), val: r * n * n, mistake: 'wrong-power', short: 'Nothing is squared here; potential and radius trade off one for one.',
        why: `This squares the change in voltage. Since $V = \\frac{kQ}{r}$, changing the potential by one amount changes the radius by the same amount, once: $r_2 = ${f3(r2)}$ cm.`,
        more: 'Put the answer back into V = kQ/r as a check. The product of V and r should match the first line.' },
    ];
    return {
      idea: 'Around a point charge, potential is proportional to one over distance. Halve the potential and the radius doubles.',
      simple: 'Walk away from a campfire and it feels cooler. Every spot at the same distance feels the same. Those spots make a circle.',
      concepts: ['charge', 'potential', 'equipotential', 'field'],
      figure: fig,
      stem: `A positive point charge $+Q$ has a circular equipotential line of $${V}$ V at a radius of $${r}$ cm, as shown. At what radius is the $${V2}$ V line? Take the potential as zero far away.`,
      hint: 'V = kQ/r, so V times r is the same for every line.',
      ...ordered(vals),
      steps: [
        { title: 'Write the rule for potential.', text: 'For a point charge, $V = \\frac{kQ}{r}$, so $Vr = kQ$ on every line.', figure: fig },
        { title: 'Use it for both lines.', text: `$(${V}\\ \\text{V})(${r}\\ \\text{cm}) = (${V2}\\ \\text{V})\\,r_2$, so $r_2 = \\frac{${V * r}}{${V2}} = ${f3(r2)}$ cm.`, figure: both },
        { title: 'Check the direction.', text: `${V2} V is ${out ? 'lower' : 'higher'} than ${V} V, so its line must be ${out ? 'farther from' : 'closer to'} the charge. It is.`, figure: null },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Potential uses 1/r.** Only the field uses 1/r².' },
        { id: 'ratio-inverted', text: '**Higher potential is closer** to a positive charge.' },
      ],
      more: 'Why circles: every point at the same distance from the charge has the same potential. In space the circles are really spheres. **Limiting case:** the 0 V line is infinitely far away. **Units check:** V·cm ÷ V = cm.',
    };
  },
};

export const LESSON1 = [count, lineForce, orbit, splitCharge, float];
export const LESSON7 = [ringV, rodV, fromV, shellV, circles];
