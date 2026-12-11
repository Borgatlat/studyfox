// New Unit 8 practice questions written for lessons 2-5 (not twins of reference questions; ref is null).
// Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const sci = (x) => { const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = x / 10 ** e; return `${+m.toFixed(2)} \\times 10^{${e}}`; };
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const f2 = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2));
const kfrac = (x, unit) => `$${x === 0 ? '0' : `${x === 1 ? '' : f2(x)}\\,${unit}`}$`;

// ---------------------------------------------------------------------------------------------------------------
// Lesson 2: acceleration of an electron or proton in a uniform field
const ME = 9.11e-31, MP = 1.67e-27, QE = 1.6e-19;
const accel = {
  id: 'em-l2-accel', ref: null, lesson: 2, unit: 8, concept: 'Acceleration of a charge in a uniform field', difficulty: 1, format: 'number and direction',
  gold: { E: 4, electron: true, right: true },
  // The plates picture has its field pointing right, so the field always points right here.
  params: (r) => ({ E: pick(r, [2, 3, 4, 5, 8]), electron: r() < 0.6, right: true }),
  solve: (p) => { const a = (QE * p.E * 1e3) / (p.electron ? ME : MP); return `${a.toPrecision(2)}|${(p.electron !== p.right) ? 'right' : 'left'}`; },
  traps: (p) => {
    const a = (QE * p.E * 1e3) / (p.electron ? ME : MP), b = (QE * p.E * 1e3) / (p.electron ? MP : ME), dir = (p.electron !== p.right) ? 'right' : 'left', other = dir === 'right' ? 'left' : 'right';
    return { [p.electron ? 'with-field' : 'ignore-q-sign']: [`${a.toPrecision(2)}|${other}`], 'wrong-mass': [`${b.toPrecision(2)}|${dir}`, `${b.toPrecision(2)}|${other}`] };
  },
  make(p) {
    const Ef = p.E * 1e3, m = p.electron ? ME : MP, mo = p.electron ? MP : ME, a = (QE * Ef) / m, b = (QE * Ef) / mo;
    const who = p.electron ? 'electron' : 'proton', fdir = p.right ? 'right' : 'left', dir = (p.electron !== p.right) ? 'right' : 'left', other = dir === 'right' ? 'left' : 'right';
    const opt = (x, d) => `$${sci(x)}\\ \\text{m/s}^2$, to the ${d}`, val = (x, d) => `${x.toPrecision(2)}|${d}`;
    const fig = (move) => ({ kind: 'plates', params: { particle: { sign: p.electron ? '−' : '+', label: who, move } }, alt: `A uniform field between two plates, pointing ${fdir}, with ${p.electron ? 'an electron' : 'a proton'} between them.` });
    // The plates picture always has its field pointing right; mirror the words, not the picture, when the field points left.
    const choices = [
      { text: opt(a, dir), val: val(a, dir), mistake: null, short: p.electron ? 'The force on a negative charge points against the field, and an electron is very light.' : 'The force on a positive charge points along the field.',
        why: `Right. $a = \\frac{qE}{m} = \\frac{(1.6 \\times 10^{-19})(${sci(Ef)})}{${sci(m)}} = ${sci(a)}\\ \\text{m/s}^2$. The ${who} is ${p.electron ? 'negative, so it accelerates opposite to the field' : 'positive, so it accelerates along the field'}: to the ${dir}.`,
        more: `The acceleration is enormous because the ${who}'s mass is so tiny. Gravity, at about 10 m/s², is completely negligible next to it.` },
      { text: opt(a, other), val: val(a, other), mistake: p.electron ? 'with-field' : 'ignore-q-sign', short: p.electron ? 'Field arrows show the push on a positive charge; an electron goes the other way.' : 'A positive charge is pushed the same way the field points.',
        why: p.electron ? `The size is right, but the direction is not. $\\vec F = q\\vec E$ with $q < 0$, so the force on the electron points opposite to the field: to the ${dir}.` : `The size is right, but the direction is not. A proton is positive, so $\\vec F = q\\vec E$ points along the field: to the ${dir}.`,
        more: 'Write the force as F = qE with the sign of q included. The sign tells you the direction.' },
      { text: opt(b, dir), val: val(b, dir), mistake: 'wrong-mass', short: `This divides by the ${p.electron ? 'proton\'s' : 'electron\'s'} mass instead of the ${who}'s.`,
        why: `The direction is right, but this uses the mass of ${p.electron ? 'a proton' : 'an electron'}, $${sci(mo)}$ kg. The ${who}'s mass is $${sci(m)}$ kg, so $a = ${sci(a)}\\ \\text{m/s}^2$.`,
        more: 'Electrons and protons carry the same size of charge, so they feel the same force. Their masses differ by about 1800 times, and so do their accelerations.' },
      { text: opt(b, other), val: val(b, other), mistake: 'wrong-mass', short: 'Both the mass and the direction are off here.',
        why: `This uses the wrong mass, $${sci(mo)}$ kg, and the wrong direction. For the ${who}: $a = \\frac{qE}{m} = ${sci(a)}\\ \\text{m/s}^2$, to the ${dir}.`,
        more: 'Do size and direction as two separate steps: the size from qE/m with the right mass, then the direction from the sign of the charge.' },
    ];
    return {
      idea: 'A field pushes a charge with force qE. Divide by the mass to get the acceleration; the charge\'s sign sets the direction.',
      simple: 'A strong wind pushes a balloon and a bowling ball equally hard. The light balloon shoots off; the bowling ball barely moves. An electron is the balloon of particles.',
      concepts: ['charge', 'field', 'force', 'acceleration', 'electron', 'capacitor'],
      figure: fig(),
      stem: `A uniform electric field of $${sci(Ef)}\\ \\text{N/C}$ points to the ${fdir} between two large plates. ${p.electron ? 'An electron' : 'A proton'} is released from rest between them. What are the size and direction of its acceleration? (Charge: $1.6 \\times 10^{-19}$ C; electron mass $9.11 \\times 10^{-31}$ kg; proton mass $1.67 \\times 10^{-27}$ kg.)`,
      hint: 'a = qE/m. Which mass? Which way does a negative charge go?',
      choices, answer: 0,
      steps: [
        { title: 'Find the force.', text: `$F = qE = (1.6 \\times 10^{-19})(${sci(Ef)}) = ${sci(QE * Ef)}$ N.`, figure: fig() },
        { title: 'Divide by the right mass.', text: `$a = \\frac{F}{m} = \\frac{${sci(QE * Ef)}}{${sci(m)}} = ${sci(a)}\\ \\text{m/s}^2$.`, figure: { kind: 'bar-compare', params: { before: [1], after: [1], names: ['force on electron', 'force on proton'], legend: false }, alt: 'An electron and a proton feel the same size of force; the lighter one accelerates far more.' } },
        { title: 'Find the direction.', text: `The ${who} is ${p.electron ? 'negative, so it accelerates opposite to the field' : 'positive, so it accelerates along the field'}: to the ${dir}.`, figure: null },
      ],
      mistakes: [
        { id: 'wrong-mass', text: '**Use the mass of the particle you have.** Electrons are about 1800 times lighter than protons.' },
        { id: 'with-field', text: '**Negative charges go against the field.** F = qE with q negative.' },
      ],
      more: `Why it is so large: $\\frac{q}{m}$ for ${p.electron ? 'an electron is about $1.8 \\times 10^{11}$' : 'a proton is about $9.6 \\times 10^{7}$'} C/kg. **Limiting case:** with no field, no force and no acceleration. **Units check:** $\\frac{\\text{C} \\cdot \\text{N/C}}{\\text{kg}} = \\frac{\\text{N}}{\\text{kg}} = \\text{m/s}^2$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 2: how a point charge's field changes with charge and distance
const ratioField = {
  id: 'em-l2-field-ratio', ref: null, lesson: 2, unit: 8, concept: 'Scaling the field of a point charge', difficulty: 1, format: 'ratio',
  gold: { m: 2, n: 3 },
  params: (r) => ({ m: pick(r, [2, 3, 4]), n: pick(r, [2, 3, 0.5]) }),
  valid: (p) => new Set([p.m / p.n ** 2, p.m / p.n, p.n ** 2 / p.m, p.m / p.n ** 3].map((x) => x.toFixed(4))).size === 4,
  solve: (p) => p.m / p.n ** 2,
  traps: (p) => ({ 'r-not-r2': [p.m / p.n], 'ratio-inverted': [p.n ** 2 / p.m], 'wrong-power': [p.m / p.n ** 3] }),
  make(p) {
    const { m, n } = p, R = m / n ** 2, mq = m === 0.5 ? '\\tfrac{1}{2}q' : `${m}q`, nr = n === 0.5 ? '\\tfrac{1}{2}r' : `${n}r`;
    const F = (x) => { const fr = { 0.0625: '\\frac{1}{16}', 0.125: '\\frac{1}{8}', 0.25: '\\frac{1}{4}', 0.5: '\\frac{1}{2}' }; const k = Object.keys(fr).find((y) => Math.abs(+y - x) < 1e-9); if (k) return fr[k]; const d = [3, 9, 27, 4, 8].find((dd) => Math.abs(x * dd - Math.round(x * dd)) < 1e-9); return d && Math.abs(x - Math.round(x)) > 1e-9 ? `\\frac{${Math.round(x * d)}}{${d}}` : f2(x); };
    const vals = [
      { text: `$${F(R)}E$`, val: R, mistake: null, short: 'The field grows with the charge and shrinks with the square of the distance.',
        why: `Right. $E = \\frac{kq}{r^2}$. Multiplying the charge by ${m} and the distance by ${n} gives $\\frac{${m}}{${n}^2} = ${F(R)}$ times the field.`,
        more: 'Change one thing at a time: the charge alone scales the field by its own factor; the distance alone scales it by one over that factor squared. Then multiply.' },
      { text: `$${F(m / n)}E$`, val: m / n, mistake: 'r-not-r2', short: 'The distance appears squared in a point charge\'s field.',
        why: `This divides by the distance factor, ${n}, instead of its square, ${n ** 2}. The field goes as $\\frac{1}{r^2}$, so the answer is $${F(R)}E$.`,
        more: 'One over r belongs to potential. Field and force use one over r squared.' },
      { text: `$${F(n ** 2 / m)}E$`, val: n ** 2 / m, mistake: 'ratio-inverted', short: 'This is the old field divided by the new one, upside down.',
        why: `This flips the ratio. More charge must make the field bigger and more distance smaller, so the new field is $\\frac{${m}}{${n}^2}E = ${F(R)}E$.`,
        more: 'Check one change at a time: does more charge make your answer bigger? Does more distance make it smaller?' },
      { text: `$${F(m / n ** 3)}E$`, val: m / n ** 3, mistake: 'wrong-power', short: 'The field of a point charge goes as one over r squared, not r cubed.',
        why: `This divides by the distance factor cubed. Coulomb's law has $r^2$ in the bottom, so the new field is $\\frac{${m}}{${n}^2}E = ${F(R)}E$.`,
        more: 'One over r cubed shows up for a dipole far away, not for a single point charge.' },
    ];
    return {
      idea: 'A point charge\'s field grows with the charge and falls with the square of the distance.',
      simple: 'A flashlight looks dimmer the farther away you stand. Twice as far, and it looks four times dimmer. A brighter flashlight looks brighter at every distance.',
      concepts: ['charge', 'field', 'ratio', 'coulomb', 'potential', 'force'],
      figure: { kind: 'bead-pairs', params: { pairs: [{ a: 'q', as: '+', caption: 'before' }, { a: mq.replace('\\tfrac{1}{2}', '½'), as: '+', caption: 'after' }] }, alt: `Before: a point charge q. After: a charge ${m} times as big.` },
      stem: `A small bead with charge $q$ makes an electric field of size $E$ at a point a distance $r$ away (before). The bead's charge is changed to $${mq}$ and the point is moved to a distance $${nr}$ (after). What is the field there now?`,
      hint: 'Write E = kq/r² before and after, and divide.',
      ...ordered(vals),
      steps: [
        { title: 'Write the field before and after.', text: `Before: $E = \\frac{kq}{r^2}$. After: $E' = \\frac{k(${mq})}{(${nr})^2}$.`, figure: { kind: 'falloff-graph', params: {}, alt: 'The field of a point charge falls off as one over the distance squared.' } },
        { title: 'Divide to cancel what didn\'t change.', text: `$\\frac{E'}{E} = \\frac{${m}}{${n}^2} = ${F(R)}$.`, figure: { kind: 'bar-compare', params: { before: [1], after: [R], names: ['field before', 'field after'], legend: false }, alt: 'Bars comparing the field before and after.' } },
        { title: 'Check each change on its own.', text: `More charge (${m}×) ${m > 1 ? 'raises' : 'lowers'} the field; ${n > 1 ? 'more' : 'less'} distance (${n}×) ${n > 1 ? 'lowers' : 'raises'} it by ${n ** 2}×. Together: $${F(R)}E$.`, figure: null },
      ],
      mistakes: [
        { id: 'r-not-r2', text: '**Square the distance factor.** Field goes as 1/r².' },
        { id: 'ratio-inverted', text: '**Check the direction of each change.** More distance means less field.' },
      ],
      more: 'Why a ratio is easiest: k and the original q and r cancel, leaving only the factors. **Limiting case:** change nothing and the ratio is 1. **Units check:** a ratio of two fields has no units.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 2: where the field is zero near two opposite charges
const zeroOutside = {
  id: 'em-l2-zero-outside', ref: null, lesson: 2, unit: 8, concept: 'Zero field near two opposite charges', difficulty: 2, format: 'where',
  gold: { n: 2, s: 1 },
  params: (r) => ({ n: pick(r, [2, 3, 4]), s: r() < 0.5 ? 1 : -1 }),
  solve: (p) => `small:${(1 / (p.n - 1)).toFixed(4)}`,
  traps: (p) => ({ 'r-not-r2': [`small:${(1 / (p.n ** 2 - 1)).toFixed(4)}`], 'opposite-cancel': [`between:${(1 / (p.n + 1)).toFixed(4)}`], 'ratio-inverted': [`big:${(1 / (p.n - 1)).toFixed(4)}`] }),
  make(p) {
    const n = p.n, N = n * n, big = `${p.s > 0 ? '+' : '−'}${N}q`, small = `${p.s > 0 ? '−' : '+'}q`, bigx = big.replace('−', '-'), smallx = small.replace('−', '-');
    const D = (x) => { const d = Math.round(1 / x); return d === 1 ? 'd' : `\\frac{d}{${d}}`; };
    const choices = [
      { text: `A distance $${D(1 / (n - 1))}$ beyond the $${smallx}$ charge, on the side away from the other charge`, val: `small:${(1 / (n - 1)).toFixed(4)}`, mistake: null, short: 'Outside the pair, on the side of the smaller charge, the two fields point opposite ways and can balance.',
        why: `Right. Beyond the smaller charge, at distance $x$ from it, the fields point opposite ways. Equal sizes need $\\frac{${N}}{(x + d)^2} = \\frac{1}{x^2}$, so $${n}x = x + d$ and $x = ${D(1 / (n - 1))}$.`,
        more: 'The weaker charge must be closer to the point to match the stronger one, so the zero point sits on the weaker charge\'s side.' },
      { text: `A distance $${D(1 / (N - 1))}$ beyond the $${smallx}$ charge, on the side away from the other charge`, val: `small:${(1 / (N - 1)).toFixed(4)}`, mistake: 'r-not-r2', short: 'The right side, but the distances must be squared when the fields are matched.',
        why: `This sets $\\frac{${N}}{x + d} = \\frac{1}{x}$, using one over the distance. The field goes as one over the distance squared, so $\\frac{${N}}{(x + d)^2} = \\frac{1}{x^2}$, giving $x = ${D(1 / (n - 1))}$.`,
        more: 'Taking the square root of both sides is the quick way through: $\\frac{' + n + '}{x + d} = \\frac{1}{x}$.' },
      { text: `Between the charges, a distance $${D(1 / (n + 1))}$ from the $${smallx}$ charge`, val: `between:${(1 / (n + 1)).toFixed(4)}`, mistake: 'opposite-cancel', short: 'Between opposite charges, both fields point the same way, so they add.',
        why: 'Between a positive and a negative charge, the positive one\'s field points away from it and the negative one\'s field points toward the negative charge: the same direction. They never cancel there.',
        more: 'Between charges is where like charges\' fields can cancel. For opposite charges, look outside the pair.' },
      { text: `A distance $${D(1 / (n - 1))}$ beyond the $${bigx}$ charge, on the side away from the other charge`, val: `big:${(1 / (n - 1)).toFixed(4)}`, mistake: 'ratio-inverted', short: 'Next to the bigger charge, its field always wins, so nothing cancels there.',
        why: `Beyond the bigger charge, the point is closer to it and it is also stronger, so its field always wins. The balance point must be on the smaller charge's side.`,
        more: 'For a zero, the stronger charge must be farther away. That only happens on the side of the weaker charge.' },
    ];
    const fig = { kind: 'charges-shape', params: { shape: 'line', charges: [big, small], gap: 'd' }, alt: `Two small charges a distance d apart: ${big} on the left and ${small} on the right.` };
    return {
      idea: 'For opposite charges, the field can only vanish outside the pair, on the side of the smaller charge.',
      simple: 'A big dog and a small dog pull a rope in opposite directions. To balance, you must stand much closer to the small dog. And you have to stand outside, past the small one.',
      concepts: ['charge', 'field', 'ratio'],
      figure: fig,
      stem: `A charge $${bigx}$ and a charge $${smallx}$ are fixed a distance $d$ apart, as shown. Besides very far away, where is the one point on the line through them where the net electric field is zero?`,
      hint: 'Where do the two fields point opposite ways? Then make their sizes equal.',
      choices, answer: 0,
      steps: [
        { title: 'Find where the fields point opposite ways.', text: 'Between opposite charges both fields point the same way, so they add. Outside the pair, they point opposite ways.', figure: { kind: 'field-lines', params: { charges: [{ x: 120, y: 100, q: 2 }, { x: 200, y: 100, q: -1 }] }, alt: 'Field lines from a big positive charge, some ending on a small negative charge.' } },
        { title: 'Pick the side of the smaller charge.', text: 'Beside the bigger charge, its field always wins. Beside the smaller charge, the bigger charge is farther away, so the two can balance.', figure: fig },
        { title: 'Make the sizes equal.', text: `At distance $x$ beyond the smaller charge: $\\frac{${N}}{(x + d)^2} = \\frac{1}{x^2}$. Square roots: $${n}x = x + d$, so $x = ${D(1 / (n - 1))}$.`, figure: null },
      ],
      mistakes: [
        { id: 'opposite-cancel', text: '**Between opposite charges, fields add.** Look outside the pair.' },
        { id: 'r-not-r2', text: '**Square the distances.** Then take a square root to solve.' },
      ],
      more: `Why only one point: on the smaller charge's side, the small charge wins up close and the big one wins far away, so they cross exactly once. **Limiting case:** if the charges were equal in size, the point would move off to infinity. **Check:** at $x = ${D(1 / (n - 1))}$, the distances are in the ratio 1 to ${n}, and the charges in the ratio 1 to ${N}.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 3: field on the axis of a charged ring
const RING = [[0.5, '$\\frac{R}{2}$'], [Math.sqrt(3), '$\\sqrt{3}R$'], [2, '$2R$']];
const ringAxis = {
  id: 'em-l3-ring', ref: null, lesson: 3, unit: 8, concept: 'Field on the axis of a charged ring', difficulty: 2, format: 'symbolic',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * RING.length) }),
  solve: (p) => { const x = RING[p.k][0]; return x / (x * x + 1) ** 1.5; },
  traps: (p) => { const x = RING[p.k][0]; return { 'scalar-add': [1 / (x * x + 1)], 'same-distance': [1 / (x * x)], 'all-cancel': [0], 'wrong-angle': [1 / (x * x + 1) ** 1.5] }; },
  make(p) {
    const [x, xt] = RING[p.k], E = x / (x * x + 1) ** 1.5, xs = xt.replace(/\$/g, '');
    const vals = [
      { text: kfrac(E, '\\frac{kQ}{R^2}'), val: E, mistake: null, short: 'Each bit is the same distance away; only its part along the axis survives.',
        why: `Right. Every bit is $\\sqrt{x^2 + R^2}$ away, and only the part along the axis adds, a fraction $\\frac{x}{\\sqrt{x^2 + R^2}}$. So $E = \\frac{kQx}{(x^2 + R^2)^{3/2}}$, which at $x = ${xs}$ is about $${E.toFixed(2)}\\frac{kQ}{R^2}$.`,
        more: 'The sideways parts cancel around the ring: for every bit there is one directly opposite. That is why only the axis part appears.' },
      { text: kfrac(1 / (x * x + 1), '\\frac{kQ}{R^2}'), val: 1 / (x * x + 1), mistake: 'scalar-add', short: 'The bits\' fields point in different directions; only their parts along the axis add.',
        why: `This adds the sizes, $\\frac{kQ}{x^2 + R^2}$, as if every bit pushed straight along the axis. Each bit's field is tilted, so only the fraction $\\frac{x}{\\sqrt{x^2 + R^2}}$ of it adds.`,
        more: 'Adding sizes gives the right answer only when every arrow points the same way. Here they fan out like the ribs of an umbrella.' },
      { text: kfrac(1 / (x * x), '\\frac{kQ}{R^2}'), val: 1 / (x * x), mistake: 'same-distance', short: 'The ring\'s charge is not at its center; each bit is farther away than that.',
        why: `This treats the ring as a point charge at its center, a distance $x$ from P. The charge is on the ring, $\\sqrt{x^2 + R^2}$ away, and its field is tilted.`,
        more: 'Very far away (x much bigger than R), the ring does look like a point charge. At these distances it doesn\'t yet.' },
      { text: kfrac(1 / (x * x + 1) ** 1.5, '\\frac{kQ}{R^2}'), val: 1 / (x * x + 1) ** 1.5, mistake: 'wrong-angle', short: 'This keeps the sideways fraction of each field, the part that cancels.',
        why: `This multiplies by $\\frac{R}{\\sqrt{x^2 + R^2}}$, the sideways part. The part along the axis is $\\frac{x}{\\sqrt{x^2 + R^2}}$, giving $E = \\frac{kQx}{(x^2 + R^2)^{3/2}}$.`,
        more: 'Check with a limit: at the center, x = 0, the field must be zero. This answer gives kQ/R² there, so it picked the wrong part.' },
      { text: kfrac(0, ''), val: 0, mistake: 'all-cancel', short: 'Only the sideways parts cancel. The parts along the axis all point the same way.',
        why: 'The sideways parts of opposite bits cancel, but their parts along the axis all point away from the ring and add. The field is zero only at the ring\'s center, where there is no along-the-axis part.',
        more: 'At the center, every bit pushes straight in from the side and they all cancel. Off-center, they all lean the same way along the axis.' },
    ];
    return {
      idea: 'On a ring\'s axis, the sideways parts of the bits cancel and the parts along the axis add.',
      simple: 'Kids stand in a circle and all push a ball held above the middle. Their sideways pushes cancel. The upward parts add, so the ball goes straight up.',
      concepts: ['charge', 'field', 'symmetry', 'vector', 'integral'],
      figure: { kind: 'ring', params: { at: 'far', x: 'x' }, alt: `A ring of radius R carrying charge Q, seen edge-on, with point P on its axis a distance ${xs} from its center.` },
      stem: `A thin ring of radius $R$ carries total charge $+Q$ spread evenly. Point P lies on the ring's axis, a distance $x = ${xs}$ from its center, as shown. What is the size of the electric field at P?`,
      hint: 'How far is each bit of the ring from P? Which part of each bit\'s field survives?',
      ...ordered(vals),
      steps: [
        { title: 'Every bit is the same distance from P.', text: `Each bit is $\\sqrt{x^2 + R^2}$ away, so each makes a field of size $\\frac{k\\,dq}{x^2 + R^2}$.`, figure: { kind: 'ring', params: { at: 'far', x: 'x' }, alt: 'The distance from a bit of the ring to P.' } },
        { title: 'Sideways parts cancel around the ring.', text: 'Opposite bits\' sideways parts cancel. Only the part along the axis adds, a fraction $\\frac{x}{\\sqrt{x^2 + R^2}}$ of each.', figure: { kind: 'ring', params: { at: 'far', x: 'x', pieces: true }, alt: 'Two opposite bits of the ring and their fields at P; the sideways parts cancel.' } },
        { title: 'Add up all the bits.', text: `$E = \\frac{kQx}{(x^2 + R^2)^{3/2}}$. At $x = ${xs}$: $E \\approx ${E.toFixed(2)}\\frac{kQ}{R^2}$.`, figure: null },
      ],
      mistakes: [
        { id: 'scalar-add', text: '**Add fields as arrows.** Only the parts along the axis survive.' },
        { id: 'same-distance', text: '**The charge is on the ring.** Each bit is farther than the center is.' },
      ],
      more: 'Why the integral is easy: every bit has the same distance and the same angle, so the sum is just $Q$ times one bit\'s contribution. **Limiting cases:** at the center ($x = 0$) the field is zero; far away it becomes $\\frac{kQ}{x^2}$. **Units check:** $\\frac{kQ}{R^2}$ is in N/C.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 3: setting up the integral for a rod
const rodIntegral = {
  id: 'em-l3-rod', ref: null, lesson: 3, unit: 8, concept: 'Setting up the integral for a charged rod', difficulty: 2, format: 'which integral',
  gold: { mode: 'integral' },
  params: (r) => ({ mode: r() < 0.5 ? 'integral' : 'result' }),
  solve: (p) => (p.mode === 'integral' ? 'right' : 'kQ/a(a+L)'),
  traps: (p) => (p.mode === 'integral' ? { 'r-not-r2': ['1/x'], 'wrong-limits': ['0..L'], 'fixed-density': ['Q'] } : { 'one-source': ['kQ/a2'], 'same-distance': ['kQ/mid2'], 'r-not-r2': ['kQ/a'] }),
  make(p) {
    const I = p.mode === 'integral';
    const int = (lo, hi, dens, pw) => `$E = \\int_{${lo}}^{${hi}} \\frac{k${dens}\\,dx}{x${pw === 2 ? '^2' : ''}}$`;
    const choices = I ? [
      { text: int('a', 'a+L', '\\frac{Q}{L}', 2), val: 'right', mistake: null, short: 'Each piece carries charge per length times its width, at its own distance from P.',
        why: 'Right. A piece of width $dx$ at distance $x$ from P holds $dq = \\frac{Q}{L}dx$ and adds $\\frac{k\\,dq}{x^2}$. The rod runs from $x = a$ (nearest) to $x = a + L$ (farthest).',
        more: 'Every piece pushes along the same line, away from the rod, so the sizes simply add. No components are needed here.' },
      { text: int('a', 'a+L', '\\frac{Q}{L}', 1), val: '1/x', mistake: 'r-not-r2', short: 'Each piece\'s field falls off with the square of its distance.',
        why: 'This uses $\\frac{1}{x}$, which is the rule for potential. A piece\'s field is $\\frac{k\\,dq}{x^2}$.',
        more: 'Units check: $\\frac{k\\,dq}{x}$ comes out in volts, not N/C. Potential uses 1/x; field and force use 1/x².' },
      { text: int('0', 'L', '\\frac{Q}{L}', 2), val: '0..L', mistake: 'wrong-limits', short: 'The distance is measured from P, so it runs from a to a plus L.',
        why: 'These limits measure from the end of the rod, not from P. With $x$ as the distance to P, the nearest piece is at $x = a$ and the farthest at $x = a + L$. Starting at $x = 0$ would also make the integral blow up.',
        more: 'Decide what x means first, then read off the smallest and largest values it takes on the rod.' },
      { text: int('a', 'a+L', 'Q', 2), val: 'Q', mistake: 'fixed-density', short: 'Each small piece holds only a sliver of the charge: charge per length times its width.',
        why: 'This gives each piece the whole charge $Q$. A piece of width $dx$ holds $\\frac{Q}{L}dx$, the charge per length times the width.',
        more: 'Check by adding all the pieces\' charges: $\\int_a^{a+L} \\frac{Q}{L}dx = Q$, as it should be.' },
    ] : [
      { text: '$\\frac{kQ}{a(a + L)}$', val: 'kQ/a(a+L)', mistake: null, short: 'Adding every piece at its own distance gives this neat result.',
        why: 'Right. $E = \\frac{kQ}{L}\\int_a^{a+L} \\frac{dx}{x^2} = \\frac{kQ}{L}\\left(\\frac{1}{a} - \\frac{1}{a + L}\\right) = \\frac{kQ}{a(a + L)}$.',
        more: 'When a is much bigger than L, this becomes kQ/a², a point charge, as it should.' },
      { text: '$\\frac{kQ}{a^2}$', val: 'kQ/a2', mistake: 'one-source', short: 'This puts all the charge at the nearest end, which is too close.',
        why: 'This treats the whole charge as if it sat at the near end, a distance $a$ away. Most of the rod is farther, so the field is smaller: $\\frac{kQ}{a(a + L)}$.',
        more: 'The answer must be between kQ/a² (all at the near end) and kQ/(a + L)² (all at the far end).' },
      { text: '$\\frac{kQ}{(a + L/2)^2}$', val: 'kQ/mid2', mistake: 'same-distance', short: 'Putting all the charge at the middle is close but not exact.',
        why: 'This treats the rod as a point charge at its middle. Because the field falls as $\\frac{1}{x^2}$, the near pieces count more than the far ones, so the middle is not the right average.',
        more: 'Try a = L: the exact answer is kQ/(2L²) = 0.5 kQ/L², and the middle guess gives kQ/(2.25L²) ≈ 0.44 kQ/L².' },
      { text: '$\\frac{kQ}{L}\\ln\\frac{a + L}{a}$', val: 'kQ/a', mistake: 'r-not-r2', short: 'A logarithm comes from adding one over x, the rule for potential.',
        why: 'This is the integral of $\\frac{1}{x}$, which gives the potential at P, not the field. The field uses $\\frac{1}{x^2}$.',
        more: 'Units check: this answer comes out in volts, but a field must be in N/C. A logarithm is the sign you added 1/x.' },
    ];
    const fig = { kind: 'rod-point', params: { slice: I }, alt: 'A rod of length L with charge Q spread evenly, and point P on its line a distance a beyond its right end.' };
    return {
      idea: 'Cut the rod into tiny pieces, write each piece\'s field with its own distance, then add them with the right limits.',
      simple: 'To find how heavy a long loaf is, weigh one thin slice and add up all the slices. A rod\'s field works the same way. Each slice adds a little field.',
      concepts: ['charge', 'field', 'integral', 'chargeDensity', 'potential', 'force'],
      figure: fig,
      stem: I ? 'A thin rod of length $L$ carries charge $Q$ spread evenly. Point P is on the rod\'s line, a distance $a$ beyond its right end, as shown. A small piece of the rod of width $dx$ is a distance $x$ from P. Which integral gives the field at P?' : 'A thin rod of length $L$ carries charge $Q$ spread evenly. Point P is on the rod\'s line, a distance $a$ beyond its right end, as shown. What is the size of the electric field at P?',
      hint: 'How much charge does a piece of width dx hold? How far is it from P?',
      choices, answer: 0,
      steps: [
        { title: 'Find the charge on one piece.', text: 'The charge per length is $\\lambda = \\frac{Q}{L}$, so a piece of width $dx$ holds $dq = \\frac{Q}{L}dx$.', figure: { kind: 'rod-point', params: { slice: true }, alt: 'One small piece dx of the rod, a distance x from P.' } },
        { title: 'Write that piece\'s field and the limits.', text: 'It adds $dE = \\frac{k\\,dq}{x^2}$, pointing away from the rod. Distances from P run from $a$ to $a + L$.', figure: fig },
        { title: 'Add up the pieces.', text: '$E = \\frac{kQ}{L}\\int_a^{a+L}\\frac{dx}{x^2} = \\frac{kQ}{L}\\left(\\frac{1}{a} - \\frac{1}{a+L}\\right) = \\frac{kQ}{a(a+L)}$.', figure: null },
      ],
      mistakes: [
        { id: 'wrong-limits', text: '**Measure from P.** The limits are the nearest and farthest distances from P.' },
        { id: 'r-not-r2', text: '**Field uses 1/x².** 1/x gives potential.' },
      ],
      more: 'Why no components here: P is on the rod\'s line, so every piece pushes along that same line. Off the line, you would split each piece\'s field into parts first. **Limiting case:** for $a \\gg L$, $E \\to \\frac{kQ}{a^2}$. **Units check:** $\\frac{kQ}{a(a+L)}$ is in N/C.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 4: flux through a tilted flat surface
const fluxTilt = {
  id: 'em-l4-flux-tilt', ref: null, lesson: 4, unit: 8, concept: 'Flux through a tilted surface', difficulty: 1, format: 'number',
  gold: { E: 300, A: 0.5, al: 30 },
  params: (r) => ({ E: pick(r, [200, 300, 400, 500]), A: pick(r, [0.2, 0.4, 0.5]), al: pick(r, [30, 60]) }),
  solve: (p) => +(p.E * p.A * Math.sin((p.al * Math.PI) / 180)).toPrecision(3),
  traps: (p) => ({ 'flux-angle': [+(p.E * p.A * Math.cos((p.al * Math.PI) / 180)).toPrecision(3), p.E * p.A], 'ratio-inverted': [+(p.E / p.A).toPrecision(3)] }),
  make(p) {
    const rad = (p.al * Math.PI) / 180, R = +(p.E * p.A * Math.sin(rad)).toPrecision(3), C = +(p.E * p.A * Math.cos(rad)).toPrecision(3), F = p.E * p.A, Q = +(p.E / p.A).toPrecision(3);
    const T = (x) => `$${x}\\ \\text{N·m}^2/\\text{C}$`, th = 90 - p.al;
    const fig = { kind: 'flux-surface', params: { alpha: p.al }, alt: `A flat surface of area A seen edge-on, tilted ${p.al}° from a uniform field E, with its normal n drawn.` };
    const vals = [
      { text: T(R), val: R, mistake: null, short: 'Use the angle between the field and the surface\'s normal.',
        why: `Right. The surface is $${p.al}°$ from the field, so its normal is $${th}°$ from the field. $\\Phi = EA\\cos ${th}° = (${p.E})(${p.A})(${Math.cos((th * Math.PI) / 180).toFixed(3)}) = ${R}$.`,
        more: 'A surface lying along the field lets no field through; a surface facing the field square-on lets all of it through. The normal\'s angle captures that.' },
      { text: T(C), val: C, mistake: 'flux-angle', short: 'The angle in the flux formula is measured from the normal, not from the surface.',
        why: `This uses $\\cos ${p.al}°$, the angle between the field and the surface itself. Flux uses the angle with the normal, $${th}°$: $\\Phi = EA\\cos ${th}° = ${R}$.`,
        more: 'Quick check: if the surface lay flat along the field (0° to the surface), no field would cross it. cos 0° = 1 would wrongly give the maximum.' },
      { text: T(F), val: F, mistake: 'flux-angle', short: 'The surface is tilted, so less field crosses it than if it faced the field.',
        why: `This ignores the tilt. $EA = ${F}$ is the flux only when the surface faces the field square-on. Tilted, it catches $\\cos ${th}°$ of that: $${R}$.`,
        more: 'Think of holding a hoop in the rain: tilt it and fewer drops pass through.' },
      { text: T(Q), val: Q, mistake: 'ratio-inverted', short: 'Flux is field times area, not field divided by area.',
        why: `This divides the field by the area. Flux grows with area: a bigger surface catches more field. $\\Phi = EA\\cos\\theta = ${R}$.`,
        more: 'Units check: N/C divided by m² is N/(C·m²), not the N·m²/C that flux must have.' },
    ];
    return {
      idea: 'Flux is field times area times the cosine of the angle between the field and the surface\'s normal.',
      simple: 'Hold a hoop in steady rain. Facing up, the most rain passes through. Tilted on its side, almost none does. Flux works the same way.',
      concepts: ['field', 'flux', 'vector'],
      figure: fig,
      stem: `A flat surface of area $A = ${p.A}\\ \\text{m}^2$ sits in a uniform field $E = ${p.E}\\ \\text{N/C}$. The surface is tilted at $${p.al}°$ to the field, as shown; $n$ is its normal. What is the electric flux through it?`,
      hint: 'What angle does the normal, the arrow sticking straight out of the surface, make with the field?',
      ...ordered(vals),
      steps: [
        { title: 'Find the angle with the normal.', text: `The normal is perpendicular to the surface, so it is $90° - ${p.al}° = ${th}°$ from the field.`, figure: fig },
        { title: 'Multiply field, area and the cosine.', text: `$\\Phi = EA\\cos\\theta = (${p.E})(${p.A})\\cos ${th}° = ${R}\\ \\text{N·m}^2/\\text{C}$.`, figure: { kind: 'flux-surface', params: { alpha: 90 }, alt: 'For comparison: a surface facing the field square-on catches the most flux.' } },
        { title: 'Check the size makes sense.', text: `The answer is less than $EA = ${F}$, as it must be for a tilted surface.`, figure: null },
      ],
      mistakes: [
        { id: 'flux-angle', text: '**Measure the angle from the normal.** Flux = EA cos θ.' },
        { id: 'ratio-inverted', text: '**Flux grows with area.** Multiply, don\'t divide.' },
      ],
      more: 'Why the normal: flux counts only the part of the field that crosses the surface, which is the part along the normal. **Limiting cases:** surface along the field, flux 0; surface facing it, flux $EA$. **Units check:** N/C × m² = N·m²/C.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 4: flux through a closed surface around some charges
const IN = [[110, 82], [190, 118], [150, 64]], OUT = [[30, 36], [292, 166], [288, 34]];
const gaussCount = {
  id: 'em-l4-gauss-count', ref: null, lesson: 4, unit: 8, concept: 'Flux through a closed surface', difficulty: 2, format: 'symbolic',
  gold: { ins: [2, -1], outs: [3, 2] },
  params: (r) => {
    const v = [1, 2, 3, -1, -2, -4], pk = () => v[Math.floor(r() * v.length)], nIn = r() < 0.5 ? 2 : 3;
    return { ins: Array.from({ length: nIn }, pk), outs: Array.from({ length: 4 - nIn }, pk) };
  },
  valid: (p) => { const s = (a) => a.reduce((x, y) => x + y, 0), si = s(p.ins); return si !== 0 && new Set([si, s(p.ins) + s(p.outs), s(p.ins.map(Math.abs)), 0]).size === 4; },
  solve: (p) => p.ins.reduce((a, b) => a + b, 0),
  traps: (p) => { const s = (a) => a.reduce((x, y) => x + y, 0); return { 'outside-counts': [s(p.ins) + s(p.outs)], 'drop-sign': [s(p.ins.map(Math.abs))], 'closed-zero': [0] }; },
  make(p) {
    const s = (a) => a.reduce((x, y) => x + y, 0), lab = (m) => `${m > 0 ? '+' : '−'}${Math.abs(m) === 1 ? '' : Math.abs(m)}q`, labx = (m) => lab(m).replace('−', '-');
    const charges = [...p.ins.map((m, i) => ({ x: IN[i][0], y: IN[i][1], q: lab(m) })), ...p.outs.map((m, i) => ({ x: OUT[i][0], y: OUT[i][1], q: lab(m) }))];
    const all = [...p.ins, ...p.outs], fig = { kind: 'gauss-surface', params: { charges }, alt: `A closed surface S. Inside: ${p.ins.map(lab).join(', ')}. Outside: ${p.outs.map(lab).join(', ')}.` };
    const T = (c) => (c === 0 ? '$0$' : `$${c < 0 ? '-' : ''}${Math.abs(c) === 1 ? '' : Math.abs(c)}\\frac{q}{\\varepsilon_0}$`);
    const si = s(p.ins), sa = s(all), sab = s(p.ins.map(Math.abs));
    const vals = [
      { text: T(si), val: si, mistake: null, short: 'Only the charge inside the closed surface sets the flux through it.',
        why: `Right. Gauss's law: $\\Phi = \\frac{q_{in}}{\\varepsilon_0}$. Inside: $${p.ins.map(labx).join(' + ').replace(/\+ -/g, '- ')} = ${si === 1 ? '' : si === -1 ? '-' : si}q$.`,
        more: 'The shape and size of S don\'t matter, and neither do the positions of the charges inside. Only how much charge is inside.' },
      { text: T(sa), val: sa, mistake: 'outside-counts', short: 'Field lines from outside charges enter S and leave again, adding nothing.',
        why: `This counts all four charges. Lines from a charge outside S go in one side and out the other, so their net flux is zero. Only the inside total, $${si}q$, counts.`,
        more: 'Outside charges do change the field at points on S, but every line they send in comes back out.' },
      { text: T(sab), val: sab, mistake: 'drop-sign', short: 'Negative charge inside pulls field lines in, which counts as negative flux.',
        why: `This adds the sizes of the inside charges. Field lines end on negative charge, so negative charge inside makes inward, negative flux. With signs: $${si}q$.`,
        more: 'Flux outward is positive and inward is negative. Positive charge sends lines out; negative charge draws them in.' },
      { text: T(0), val: 0, mistake: 'closed-zero', short: 'Flux through a closed surface is zero only if the charge inside adds to zero.',
        why: `The flux is zero only when the charges inside add to zero. Here they add to $${si}q$, so lines start inside S and cross it.`,
        more: 'Every line that starts on a charge inside S must cross S on its way out. Those lines are the flux.' },
    ];
    return {
      idea: 'The flux through a closed surface depends only on the charge inside it, signs included.',
      simple: 'Count the people leaving a building through all its doors. Only people who were inside can leave. Someone walking past outside doesn\'t count.',
      concepts: ['charge', 'flux', 'gauss', 'field', 'fieldLine'],
      figure: fig,
      stem: `Four small charges, $${all.map(labx).join('$, $')}$, are placed near a closed surface S, as shown. What is the total electric flux out through S?`,
      hint: 'Which charges are inside S?',
      ...ordered(vals),
      steps: [
        { title: 'Find the charges inside.', text: `Inside S: $${p.ins.map(labx).join('$, $')}$. Outside: $${p.outs.map(labx).join('$, $')}$.`, figure: fig },
        { title: 'Outside charges add nothing.', text: 'Every field line from an outside charge that enters S also leaves it, so the net flux from it is zero.', figure: { kind: 'gauss-surface', params: { charges: [{ x: 290, y: 100, q: '+Q' }] }, alt: 'A charge outside S: its lines pass in and out.' } },
        { title: 'Apply Gauss\'s law.', text: `$\\Phi = \\frac{q_{in}}{\\varepsilon_0} = ${T(si).replace(/\$/g, '')}$.`, figure: null },
      ],
      mistakes: [
        { id: 'outside-counts', text: '**Only charge inside counts.** Outside lines go in and come back out.' },
        { id: 'drop-sign', text: '**Keep the signs.** Negative charge makes inward flux.' },
      ],
      more: 'Why the shape doesn\'t matter: every line leaving the inside charges must cross S exactly once more outward than inward, whatever its shape. **Limiting case:** shrink S until nothing is inside and the flux is zero. **Units check:** C ÷ (C²/N·m²) = N·m²/C.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 4: flux through one face of a cube
const cubeFace = {
  id: 'em-l4-cube', ref: null, lesson: 4, unit: 8, concept: 'Flux through one face of a cube', difficulty: 3, format: 'symbolic',
  gold: { at: 'center', m: 1 },
  params: (r) => ({ at: r() < 0.5 ? 'center' : 'corner', m: pick(r, [1, 2, 3]) }),
  solve: (p) => p.m / (p.at === 'center' ? 6 : 24),
  traps: (p) => (p.at === 'center' ? { 'whole-flux': [p.m], 'closed-zero': [0], 'symmetry-miss': [p.m / 8] } : { 'whole-flux': [p.m / 8], 'symmetry-miss': [p.m / 6], 'closed-zero': [0] }),
  make(p) {
    const c = p.at === 'center', m = p.m, R = m / (c ? 6 : 24), q = m === 1 ? 'q' : `${m}q`;
    const T = (x) => { if (x === 0) return '$0$'; const d = Math.round(m / x); return Math.abs(m / x - d) < 1e-9 ? `$\\frac{${q}}{${d === 1 ? '' : d}\\varepsilon_0}$` : `$${x}\\frac{q}{\\varepsilon_0}$`; };
    const fig = { kind: 'cube', params: { at: p.at, face: true, label: q }, alt: `A cube with a charge ${q} at its ${c ? 'center' : 'front bottom left corner'}. Face F, ${c ? 'one of the six faces' : 'one of the three faces that do not touch that corner'}, is shaded.` };
    const vals = c ? [
      { text: T(R), val: R, mistake: null, short: 'The six faces are identical as seen from the center, so each gets one sixth.', why: `Right. All the flux, $\\frac{${q}}{\\varepsilon_0}$, leaves through the cube's six identical faces, so each gets $\\frac{1}{6}$ of it: $\\frac{${q}}{6\\varepsilon_0}$.`, more: 'Symmetry settles it: there is no reason for any face to get more than another.' },
      { text: T(m), val: m, mistake: 'whole-flux', short: 'That is the flux through the whole cube; face F is only one of six.', why: `$\\frac{${q}}{\\varepsilon_0}$ is the flux through the whole closed cube. Face F is one of six identical faces, so it gets one sixth.`, more: 'Gauss\'s law gives the total through a closed surface. To get one piece, use symmetry to share it out.' },
      { text: T(0), val: 0, mistake: 'closed-zero', short: 'Field lines leave the charge through every face, including F.', why: 'The charge is inside the cube, so its field lines cross every face on the way out. Face F gets one sixth of the total.', more: 'Zero flux through a whole closed surface needs zero charge inside. Here there is charge inside.' },
      { text: T(m / 8), val: m / 8, mistake: 'symmetry-miss', short: 'A cube has six faces, not eight; eight is the number of corners.', why: 'This divides by 8, the number of a cube\'s corners. The flux leaves through faces, and a cube has six.', more: 'Eight does appear in cube problems: a charge at a corner sits inside 8 cubes that meet there.' },
    ] : [
      { text: T(R), val: R, mistake: null, short: 'One eighth of the flux enters this cube, shared by its three far faces.', why: `Right. Eight cubes meet at the corner, so this cube gets $\\frac{1}{8}$ of the flux. The three faces touching the corner get none, since the field runs along them. The three far faces share it: $\\frac{1}{3}\\cdot\\frac{1}{8} = \\frac{1}{24}$.`, more: 'Picture the charge at the center of a big cube made of 8 small cubes. Then each small cube is one eighth of the symmetric picture.' },
      { text: T(m / 8), val: m / 8, mistake: 'whole-flux', short: 'One eighth goes through this cube, but it is shared among three far faces.', why: 'This gives face F all of the cube\'s share. The flux entering this cube leaves through three far faces equally, so F gets one third of one eighth.', more: 'After finding the cube\'s share, ask how many faces share it.' },
      { text: T(m / 6), val: m / 6, mistake: 'symmetry-miss', short: 'One sixth is for a charge at the center; at a corner the symmetry is different.', why: 'This uses the answer for a charge at the center. At a corner, only one eighth of the flux passes through this cube at all.', more: 'Rebuild the symmetry each time: where would the charge be at the center of an imaginary bigger box?' },
      { text: T(0), val: 0, mistake: 'closed-zero', short: 'Face F doesn\'t touch the charge, so field lines cross it.', why: 'The three faces touching the corner get zero flux, since the field runs along them. Face F is a far face, and lines from the charge cross it.', more: 'Zero is right for the near faces only. Check which kind of face you were asked about.' },
    ];
    return {
      idea: c ? 'By symmetry, a charge at a cube\'s center sends equal flux through each of its six faces.' : 'A charge at a corner sends one eighth of its flux into the cube, shared by the three far faces.',
      simple: 'A sprinkler in the middle of a room wets all six walls equally. Each wall gets one sixth of the water. Move the sprinkler to a corner, and only the far walls get wet.',
      concepts: ['charge', 'flux', 'gauss', 'symmetry', 'field', 'fieldLine'],
      figure: fig,
      stem: `A charge $+${q}$ sits at ${c ? 'the center' : 'one corner'} of an imaginary cube, as shown. What is the electric flux through face F${c ? '' : ', one of the three faces that don\'t touch that corner'}?`,
      hint: c ? 'How does the total flux split among the faces?' : 'How many cubes would fit around that corner? How many faces of this cube does the flux actually cross?',
      ...ordered(vals),
      steps: [
        { title: 'Find the total flux.', text: `Gauss's law: a charge $${q}$ sends out $\\frac{${q}}{\\varepsilon_0}$ in total.`, figure: fig },
        { title: c ? 'Share it among six faces.' : 'This cube gets one eighth.', text: c ? 'From the center, all six faces look the same, so each gets the same flux.' : 'Eight cubes meet at the corner, and they share the flux equally, so this cube gets one eighth.', figure: { kind: 'cube', params: { at: p.at, label: q }, alt: 'The cube with the charge.' } },
        { title: 'Find face F\'s share.', text: c ? `$\\Phi_F = \\frac{1}{6}\\cdot\\frac{${q}}{\\varepsilon_0} = \\frac{${q}}{6\\varepsilon_0}$.` : `The three touching faces get none; the three far faces share it: $\\Phi_F = \\frac{1}{24}\\cdot\\frac{${q}}{\\varepsilon_0}$.`, figure: null },
      ],
      mistakes: [
        { id: 'whole-flux', text: '**Share the flux.** Gauss\'s law gives the total; symmetry gives each face\'s part.' },
        { id: 'symmetry-miss', text: '**Use the right symmetry.** Center: 6 faces. Corner: 8 cubes, 3 far faces.' },
      ],
      more: 'Why symmetry is needed: the field on a cube\'s face is not constant, so adding up its flux directly is hard. Symmetry sidesteps it. **Check:** six faces of $\\frac{1}{6}$ each add to the whole. **Units check:** $\\frac{q}{\\varepsilon_0}$ is in N·m²/C.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 5: field inside and outside a uniformly charged ball
const BALL = [[1 / 3, '\\frac{R}{3}', '1/3'], [0.5, '\\frac{R}{2}', '1/2'], [2, '2R', '2'], [3, '3R', '3']];
const ballField = {
  id: 'em-l5-ball', ref: null, lesson: 5, unit: 8, concept: 'Field inside and outside a charged ball', difficulty: 2, format: 'ratio',
  gold: { k: 1 },
  params: (r) => ({ k: Math.floor(r() * BALL.length) }),
  solve: (p) => { const r = BALL[p.k][0]; return r < 1 ? r : 1 / r ** 2; },
  traps: (p) => { const r = BALL[p.k][0]; return r < 1 ? { 'inside-like-point': [1 / r ** 2], 'insulator-conducts': [0], 'wrong-power': [r ** 2] } : { 'r-not-r2': [1 / r], 'inside-like-point': [r], 'ratio-inverted': [r ** 2] }; },
  make(p) {
    const [r, rt] = BALL[p.k], inside = r < 1, R = inside ? r : 1 / r ** 2;
    const F = (x) => { if (x === 0) return '$0$'; for (const d of [1, 2, 3, 4, 9]) { if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `$${Math.round(x * d) === d ? '' : d === 1 ? Math.round(x) : `\\frac{${Math.round(x * d)}}{${d}}`}E_0$`.replace('$E_0$', '$E_0$'); } return `$${f2(x)}E_0$`; };
    const fig = { kind: 'sphere-r', params: { r }, alt: `A ball of radius R with charge spread evenly through it, and point P on a dashed sphere of radius ${rt.replace(/\\frac\{R\}\{(\d)\}/, 'R/$1')}.` };
    const W = inside ? [
      { v: 1 / r ** 2, m: 'inside-like-point', s: 'Inside the ball, only the charge closer to the center counts.', w: `This treats the whole ball as a point charge even at P. Inside, only the charge within radius $${rt}$ pulls on P, a fraction $(${BALL[p.k][2]})^3$ of it.`, mo: 'Outside, the whole charge acts from the center. Inside, the shells beyond P push from all sides and cancel.' },
      { v: 0, m: 'insulator-conducts', s: 'The field is zero inside a conductor, but this ball is an insulator with charge all through it.', w: 'This treats the ball like a metal conductor, where charge sits on the surface and the field inside is zero. Here the charge fills the ball, so some of it is inside radius $' + rt + '$.', mo: 'Read whether the charge is spread through the volume or sits on a surface. That decides the field inside.' },
      { v: r ** 2, m: 'wrong-power', s: 'Enclosed charge grows as r cubed, and dividing by r squared leaves just r.', w: `This squares the distance factor. Inside, $E = \\frac{kQr}{R^3}$, which grows in proportion to $r$, so at $${rt}$ it is $${BALL[p.k][2]}E_0$.`, mo: 'Charge inside grows as r³ and the surface area grows as r², so the field grows as r³ ÷ r² = r.' },
    ] : [
      { v: 1 / r, m: 'r-not-r2', s: 'Outside a ball, the field falls off like a point charge\'s: one over r squared.', w: `This divides by the distance factor once. Outside, the ball acts like a point charge, so $E \\propto \\frac{1}{r^2}$ and at $${rt}$ it is $\\frac{1}{${r ** 2}}E_0$.`, mo: 'One over r is the rule for potential, not field. Field and force always fall off as one over r squared outside.' },
      { v: r, m: 'inside-like-point', s: 'The field only grows with r inside the ball. Outside, it falls off.', w: 'This uses the inside rule, $E \\propto r$, outside the ball. Beyond the surface, no more charge is added as $r$ grows, so the field falls off as $\\frac{1}{r^2}$.', mo: 'The field is biggest right at the surface: it grows as r inside and falls as 1/r² outside.' },
      { v: r ** 2, m: 'ratio-inverted', s: 'Farther out, the field must be weaker than at the surface, so the factor is below 1.', w: `This flips the ratio. Farther from the ball, the field is weaker: $\\frac{E}{E_0} = \\frac{R^2}{r^2} = \\frac{1}{${r ** 2}}$.`, mo: 'Before choosing, decide whether the answer should be bigger or smaller than E₀.' },
    ];
    const vals = [
      { text: F(R), val: R, mistake: null, short: inside ? 'Inside, the field grows in proportion to the distance from the center.' : 'Outside, the ball acts like a point charge at its center.',
        why: inside ? `Right. A Gaussian sphere of radius $r$ holds $Q\\frac{r^3}{R^3}$. Then $E \\cdot 4\\pi r^2 = \\frac{Qr^3}{\\varepsilon_0 R^3}$, so $E = \\frac{kQr}{R^3}$. At $r = ${rt}$: $E = ${BALL[p.k][2]}E_0$.` : `Right. A Gaussian sphere of radius $r$ holds all of $Q$, so $E = \\frac{kQ}{r^2}$. At $r = ${rt}$: $E = \\frac{1}{${r ** 2}}E_0$.`,
        more: 'The field is biggest at the surface. Inside, it grows in a straight line from zero at the center; outside, it falls off as one over r squared.' },
      ...W.map((w) => ({ text: F(w.v), val: w.v, mistake: w.m, short: w.s, why: w.w, more: w.mo })),
    ];
    return {
      idea: 'Inside a uniformly charged ball, the field grows in proportion to r. Outside, it falls off as one over r squared.',
      simple: 'Dig a hole toward the middle of a planet, and gravity gets weaker. Less of the planet is below you. A charged ball works the same way on the inside.',
      concepts: ['charge', 'field', 'gauss', 'insulator', 'conductor', 'symmetry', 'potential', 'ratio', 'force'],
      figure: fig,
      stem: `An insulating ball of radius $R$ has charge spread evenly through its volume. The field at its surface is $E_0$. Point P is a distance $r = ${rt}$ from the center, as shown. What is the field at P?`,
      hint: 'Draw a Gaussian sphere through P. How much charge does it hold?',
      ...ordered(vals),
      steps: [
        { title: 'Draw a Gaussian sphere through P.', text: `By symmetry, E is the same everywhere on a sphere of radius $r$ and points straight out, so $\\Phi = E \\cdot 4\\pi r^2$.`, figure: fig },
        { title: 'Find the charge inside it.', text: inside ? `Inside radius $r$: $Q\\frac{r^3}{R^3}$, a fraction $(${BALL[p.k][2]})^3$ of the total.` : 'The sphere holds the whole charge $Q$.', figure: { kind: 'sphere-r', params: { r }, alt: 'The Gaussian sphere through P and the charge it encloses.' } },
        { title: 'Solve for the field.', text: inside ? `$E = \\frac{kQr}{R^3}$, so $\\frac{E}{E_0} = \\frac{r}{R} = ${BALL[p.k][2]}$.` : `$E = \\frac{kQ}{r^2}$, so $\\frac{E}{E_0} = \\frac{R^2}{r^2} = \\frac{1}{${r ** 2}}$.`, figure: null },
      ],
      mistakes: [
        { id: 'inside-like-point', text: '**Inside, count only the charge within r.** It grows as r³.' },
        { id: 'insulator-conducts', text: '**Insulators keep charge where it is put.** The inside field is not zero.' },
      ],
      more: 'Why shells outside P don\'t count: a uniform shell makes zero field anywhere inside it, so all the charge beyond P cancels out. **Limiting cases:** at the center E = 0; at the surface both rules give E₀. **Units check:** $\\frac{kQr}{R^3}$ is in N/C.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 5: two large charged sheets
const SHEETS = [[1, -1], [1, 1], [2, -1], [1, -2], [2, 1], [-1, -1]];
const sheetsField = {
  id: 'em-l5-sheets', ref: null, lesson: 5, unit: 8, concept: 'Field of two parallel charged sheets', difficulty: 2, format: 'pair',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SHEETS.length) }),
  // In units of σ/(2ε0): region II (between) gets |s1 − s2|, region III (right) gets |s1 + s2|.
  solve: (p) => { const [a, b] = SHEETS[p.k]; return `${Math.abs(a - b)}|${Math.abs(a + b)}`; },
  traps: (p) => { const [a, b] = SHEETS[p.k], s = Math.abs(a) + Math.abs(b); return { [a * b < 0 ? 'opposite-cancel' : 'scalar-add']: [`${Math.abs(a + b)}|${Math.abs(a - b)}`], 'drop-sign': [`${s}|${s}`], 'sheet-conductor': [`${2 * Math.abs(a - b)}|${2 * Math.abs(a + b)}`] }; },
  valid: (p) => { const [a, b] = SHEETS[p.k], s = Math.abs(a) + Math.abs(b); return new Set([`${Math.abs(a - b)}|${Math.abs(a + b)}`, `${Math.abs(a + b)}|${Math.abs(a - b)}`, `${s}|${s}`, `${2 * Math.abs(a - b)}|${2 * Math.abs(a + b)}`]).size === 4; },
  make(p) {
    const [a, b] = SHEETS[p.k], sg = (x) => `${x > 0 ? '+' : '−'}${Math.abs(x) === 1 ? '' : Math.abs(x)}σ`, sgx = (x) => sg(x).replace('−', '-');
    const T = (u) => (u === 0 ? '0' : u % 2 === 0 ? `\\frac{${u === 2 ? '' : u / 2}\\sigma}{\\varepsilon_0}` : `\\frac{${u === 1 ? '' : u}\\sigma}{2\\varepsilon_0}`);
    const pair = (u, v) => `Region II: $${T(u)}$; region III: $${T(v)}$`;
    const II = Math.abs(a - b), III = Math.abs(a + b), s = Math.abs(a) + Math.abs(b);
    const dirs = [-(a + b), a - b, a + b].map((x) => (x > 0 ? 'right' : x < 0 ? 'left' : 0));
    const fig = (f) => ({ kind: 'sheets', params: { signs: [sg(a), sg(b)], fields: f }, alt: `Two large parallel sheets, ${sg(a)} on the left and ${sg(b)} on the right, with regions I, II and III.` });
    const choices = [
      { text: pair(II, III), val: `${II}|${III}`, mistake: null, short: 'Each sheet adds a field that doesn\'t fade with distance; add them as arrows in each region.',
        why: `Right. Each sheet makes $\\frac{|\\sigma|}{2\\varepsilon_0}$ on both sides, pointing away if positive. Between them, the two fields point ${a * b < 0 ? 'the same way and add' : 'opposite ways and partly cancel'}: $${T(II)}$. To the right, they point ${a * b < 0 ? 'opposite ways' : 'the same way'}: $${T(III)}$.`,
        more: 'A huge sheet\'s field doesn\'t weaken with distance, because moving away you see more of the sheet at a slant, which exactly makes up for it.' },
      { text: pair(III, II), val: `${III}|${II}`, mistake: a * b < 0 ? 'opposite-cancel' : 'scalar-add', short: a * b < 0 ? 'Between opposite sheets the fields point the same way and add.' : 'Between like sheets the fields point opposite ways.',
        why: `This swaps the regions. Between the sheets, a ${sg(a)} sheet on the left and a ${sg(b)} sheet on the right push ${a * b < 0 ? 'the same way' : 'opposite ways'}, so the field there is $${T(II)}$.`,
        more: 'Draw each sheet\'s arrows in each region first: away from a positive sheet, toward a negative one. Then add.' },
      { text: pair(s, s), val: `${s}|${s}`, mistake: 'drop-sign', short: 'The two sheets\' fields point opposite ways in one of the regions.',
        why: 'This adds the two fields\' sizes everywhere. In each region, check the directions: in one of them the fields oppose each other.',
        more: 'Adding sizes is only right where both arrows point the same way.' },
      { text: pair(2 * II, 2 * III), val: `${2 * II}|${2 * III}`, mistake: 'sheet-conductor', short: 'A thin charged sheet makes sigma over two epsilon-naught, not sigma over epsilon-naught.',
        why: 'This uses $\\frac{\\sigma}{\\varepsilon_0}$ for each sheet, the field just outside a conductor\'s surface. A thin sheet sends its field out both sides, so each side gets $\\frac{\\sigma}{2\\varepsilon_0}$.',
        more: 'A conductor\'s surface sends all its field out one side, since the field inside the metal is zero. A free sheet splits it between two sides.' },
    ];
    return {
      idea: 'Each large sheet makes a field of σ over two ε₀ on both sides. Add the two sheets\' fields as arrows in each region.',
      simple: 'Two fans blow at you from two walls. Between the walls, if they face each other, their winds cancel. Outside, one fan blows alone, and the walls block the rest.',
      concepts: ['charge', 'field', 'gauss', 'density', 'vector', 'conductor', 'capacitor'],
      figure: fig(),
      stem: `Two very large, thin, parallel sheets carry charge densities $${sgx(a)}$ (left) and $${sgx(b)}$ (right), as shown. Region I is to the left of both, region II is between them, and region III is to the right of both. What is the size of the electric field in region II and in region III?`,
      hint: 'One sheet alone makes σ/(2ε₀) on each side, pointing away if positive.',
      choices, answer: 0,
      steps: [
        { title: 'One sheet\'s field.', text: 'Gauss\'s law with a short cylinder through a sheet gives $E = \\frac{|\\sigma|}{2\\varepsilon_0}$ on each side, pointing away from a positive sheet and toward a negative one.', figure: { kind: 'sheets', params: { signs: [sg(a), sg(b)] }, alt: 'The two sheets and the three regions.' } },
        { title: 'Add the arrows in each region.', text: `Between: $${T(II)}$. To the right: $${T(III)}$. To the left: the same size as region III, $${T(III)}$.`, figure: { ...fig(dirs), alt: 'The net field in each region.' } },
        { title: 'Check a simple case.', text: 'For $+\\sigma$ and $-\\sigma$, the field is $\\frac{\\sigma}{\\varepsilon_0}$ between and zero outside, like an ideal capacitor.', figure: null },
      ],
      mistakes: [
        { id: 'sheet-conductor', text: '**A thin sheet gives σ/(2ε₀) per side.** σ/ε₀ is for a conductor\'s surface.' },
        { id: a * b < 0 ? 'opposite-cancel' : 'scalar-add', text: '**Draw directions first.** Away from positive, toward negative, in every region.' },
      ],
      more: 'Why the field doesn\'t fade: a huge sheet looks the same from any distance, so nothing in the setup can tell the field how far away it is. **Limiting case:** equal and opposite sheets are a capacitor: all the field is between them. **Units check:** $\\frac{\\sigma}{\\varepsilon_0}$ is $\\frac{\\text{C/m}^2}{\\text{C}^2/\\text{N·m}^2} = \\text{N/C}$.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 5: a ball whose charge density changes with r
const DENS = [[1, 2], [2, 2], [-1, 2], [1, 3], [2, 3]]; // [n in ρ ∝ r^n, k with r = R/k]
const pw = (k, m) => (m === 0 ? '1' : m > 0 ? `\\frac{1}{${k ** m}}` : `${k ** -m}`);
const densityBall = {
  id: 'em-l5-density', ref: null, lesson: 5, unit: 8, concept: 'Field inside a ball with changing charge density', difficulty: 3, format: 'ratio',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * DENS.length) }),
  solve: (p) => { const [n, k] = DENS[p.k]; return (1 / k) ** (n + 1); },
  traps: (p) => { const [n, k] = DENS[p.k]; return { 'assume-uniform': [1 / k], 'inside-like-point': [k ** 2], 'wrong-power': [(1 / k) ** (n + 3)] }; },
  make(p) {
    const [n, k] = DENS[p.k], R = (1 / k) ** (n + 1);
    const rho = n === 1 ? '\\rho_0\\frac{r}{R}' : n === 2 ? '\\rho_0\\frac{r^2}{R^2}' : '\\rho_0\\frac{R}{r}';
    const T = (m) => `$${pw(k, m)}\\,E_0$`.replace('$1\\,E_0$', '$E_0$');
    const vals = [
      { text: T(n + 1), val: R, mistake: null, short: 'Add up the charge inside r with thin shells, then divide by the sphere\'s area.',
        why: `Right. $q_{in} = \\int_0^r ${rho}\\,4\\pi r'^2\\,dr' \\propto r^{${n + 3}}$. Dividing by $4\\pi r^2$: $E \\propto r^{${n + 1}}$. At $r = \\frac{R}{${k}}$: $\\frac{E}{E_0} = \\left(\\frac{1}{${k}}\\right)^{${n + 1}} = ${pw(k, n + 1)}$.`,
        more: n === -1 ? 'With density falling as 1/r, the charge inside grows as r², exactly matching the sphere\'s area, so the field is the same at every radius inside.' : 'Denser charge farther out means the inside holds relatively little, so the field near the center is weaker than for a uniform ball.' },
      { text: T(1), val: 1 / k, mistake: 'assume-uniform', short: 'The density changes with r, so the uniform-ball answer doesn\'t apply.',
        why: `This uses the rule for a uniform ball, $E \\propto r$. Here $\\rho = ${rho}$, so the charge inside grows as $r^{${n + 3}}$, not $r^3$, and $E \\propto r^{${n + 1}}$.`,
        more: 'Always find the enclosed charge from the density you are given. The uniform-ball shortcut is just one case of it.' },
      { text: T(-2), val: k ** 2, mistake: 'inside-like-point', short: 'Inside the ball, only charge within r counts, so this point-charge rule doesn\'t apply.',
        why: 'This treats all of the ball\'s charge as a point at the center, giving $\\frac{R^2}{r^2}$. Inside, only the charge within radius $r$ counts.',
        more: 'The point-charge rule works only outside the ball, where the Gaussian sphere holds all the charge.' },
      { text: T(n + 3), val: (1 / k) ** (n + 3), mistake: 'wrong-power', short: 'That is the ratio of the charges enclosed; the field also divides by the area.',
        why: `This compares the enclosed charges, $\\propto r^{${n + 3}}$, and stops. Gauss's law gives $E = \\frac{q_{in}}{4\\pi\\varepsilon_0 r^2}$, so divide by $r^2$: $E \\propto r^{${n + 1}}$.`,
        more: 'Flux is field times area. The same enclosed charge spread over a bigger sphere means a weaker field.' },
    ];
    const fig = { kind: 'sphere-r', params: { r: 1 / k }, alt: `A ball of radius R, and point P on a dashed sphere of radius R/${k}.` };
    return {
      idea: 'For a changing density, add up the charge inside with thin shells, then use Gauss\'s law: field equals enclosed charge over ε₀ times area.',
      simple: 'Imagine a ball of snow packed tighter toward its outside. Dig toward the middle, and there is very little snow under you. Less charge inside means a weaker field.',
      concepts: ['charge', 'field', 'gauss', 'density', 'integral', 'ratio', 'insulator', 'flux'],
      figure: fig,
      stem: `An insulating ball of radius $R$ has charge density $\\rho = ${rho}$, where $r$ is the distance from the center. The field at its surface is $E_0$. Point P is a distance $\\frac{R}{${k}}$ from the center, as shown. What is the field at P?`,
      hint: 'Find the charge inside radius r by adding thin shells of thickness dr.',
      ...ordered(vals),
      steps: [
        { title: 'Add up the charge inside r.', text: `A thin shell holds $dq = \\rho\\,4\\pi r'^2\\,dr'$. With $\\rho \\propto r'^{${n}}$, $q_{in} \\propto \\int_0^r r'^{${n + 2}}dr' \\propto r^{${n + 3}}$.`, figure: fig },
        { title: 'Apply Gauss\'s law.', text: `$E \\cdot 4\\pi r^2 = \\frac{q_{in}}{\\varepsilon_0}$, so $E \\propto \\frac{r^{${n + 3}}}{r^2} = r^{${n + 1}}$.`, figure: { kind: 'sphere-r', params: { r: 1 / k }, alt: 'The Gaussian sphere through P.' } },
        { title: 'Compare with the surface.', text: `$\\frac{E}{E_0} = \\left(\\frac{r}{R}\\right)^{${n + 1}} = \\left(\\frac{1}{${k}}\\right)^{${n + 1}} = ${pw(k, n + 1)}$.`, figure: null },
      ],
      mistakes: [
        { id: 'assume-uniform', text: '**Use the density you are given.** The uniform-ball rule is only one case.' },
        { id: 'wrong-power', text: '**Divide by the area.** E = q_in / (4πε₀r²).' },
      ],
      more: 'Why shells: the density depends only on $r$, so every point of a thin shell has the same density, and its charge is density times its area times its thickness. **Limiting case:** at $r = R$ the ratio is 1. **Units check:** $\\rho$ in C/m³ times a volume in m³ gives C.',
    };
  },
};

export const UNIT8_LESSONS = [accel, ratioField, zeroOutside, ringAxis, rodIntegral, fluxTilt, gaussCount, cubeFace, ballField, sheetsField, densityBall];
