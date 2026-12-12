// More original practice questions for lessons 2 (electric field), 9 (capacitors) and 10 (combining capacitors, dielectrics).
// Not twins of reference questions; ref is null. Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const f3 = (x) => String(+x.toPrecision(3));
const FR = (x) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 64; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`; }
  return f3(x);
};
const coef = (x, unit) => (Math.abs(x - 1) < 1e-9 ? `$${unit}$` : `$${FR(x)}${unit}$`);
const distinct = (vals) => new Set(vals.map((v) => v.toPrecision(6))).size === vals.length;
const sci = (x) => { const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = +(x / 10 ** e).toPrecision(3); return `${m} \\times 10^{${e}}`; };
const ch = (text, val, mistake, short, why, more) => ({ text, val, mistake, short, why, more });
const base = (id, lesson, unit, concept, difficulty, format) => ({ id, ref: null, lesson, unit, concept, difficulty, format });
const K = '$k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$';
const times = (x) => ({ 2: 'doubled', 3: 'tripled', 4: 'made 4 times as large', 0.5: 'cut in half' }[x]);

// ===============================================================================================================
// Lesson 2
// ---- net field at the corner of a right angle ----
const CORNER = [[3, 30, 4, 30], [4, 30, 12, 60], [6, 30, 32, 60], [5, 30, 12, 30], [8, 30, 6, 30], [12, 60, 4, 30]]; // q1 nC, r1 cm, q2 nC, r2 cm
const cornerVals = (p) => { const [q1, r1, q2, r2] = CORNER[p.k], a = 9 * q1 / (r1 / 100) ** 2, b = 9 * q2 / (r2 / 100) ** 2; return { a, b, R: Math.hypot(a, b), sum: a + b, diff: Math.abs(a - b), big: Math.max(a, b), sq: a * a + b * b }; };
const corner = {
  ...base('em-l2-corner', 2, 8, 'Adding two fields at a right angle', 2, 'number'),
  gold: { k: 0, alt: 'diff' },
  params: (r) => ({ k: Math.floor(r() * CORNER.length), alt: r() < 0.5 ? 'diff' : 'root' }),
  solve: (p) => cornerVals(p).R,
  traps: (p) => { const v = cornerVals(p); return { 'scalar-add': [v.sum], 'one-source': [v.big], ...(p.alt === 'diff' ? { 'opposite-cancel': [v.diff] } : { 'skip-root': [v.sq] }) }; },
  make(p) {
    const [q1, d1, q2, d2] = CORNER[p.k], v = cornerVals(p), T = (x) => (x >= 1e4 ? `$${sci(x)}$ N/C` : `$${f3(x)}$ N/C`);
    const fig = (x = {}) => ({ kind: 'corner-charges', params: { labels: ['q_1', 'q_2'], ...x }, alt: 'Two positive charges and point P make a right angle at P: one charge is to the left of P and the other is straight below it.' });
    const vals = [
      ch(T(v.R), v.R, null, 'The two fields are at a right angle, so add them like the sides of a right triangle.',
        `Right. $E_1 = ${f3(v.a)}$ N/C points right and $E_2 = ${f3(v.b)}$ N/C points up. Then $E = \\sqrt{${f3(v.a)}^2 + ${f3(v.b)}^2} = ${f3(v.R)}$ N/C.`,
        'The net field is longer than either side but shorter than the two sides laid end to end. Use that to test any answer.'),
      ch(T(v.sum), v.sum, 'scalar-add', 'Plain adding works only when both fields point the same way.',
        `This adds $${f3(v.a)} + ${f3(v.b)}$ as if both fields pointed the same way. One points right and one points up, so the net field is the long side of a right triangle: $${f3(v.R)}$ N/C.`,
        'Walk three steps east and four steps north. You are five steps from the start, not seven.'),
      ch(T(v.big), v.big, 'one-source', 'This is the stronger field alone; the other charge still counts.',
        `This keeps only the stronger field. The weaker one still turns the net field and makes it longer, so the total is $${f3(v.R)}$ N/C.`,
        'Make a list with one field for every charge before you combine anything. Here the list has two entries.'),
      p.alt === 'diff'
        ? ch(T(v.diff), v.diff, 'opposite-cancel', 'Subtracting works only when the two fields point opposite ways.',
          `This subtracts the sizes, which fits fields that point opposite ways. These are at a right angle, so neither cancels any part of the other. The net is $${f3(v.R)}$ N/C.`,
          'Two pushes at a right angle never weaken each other. The net is always bigger than each one alone.')
        : ch(T(v.sq), v.sq, 'skip-root', 'This squares and adds the fields but never takes the square root.',
          `This stops at $E_1^2 + E_2^2$. That is the square of the net field, so take the root: $E = ${f3(v.R)}$ N/C.`,
          'The size gives it away. A net field can never be larger than the two fields added together.'),
    ];
    return {
      idea: 'Fields are arrows. When two meet at a right angle, the net field is the long side of a right triangle.',
      simple: 'One friend pushes you right. Another pushes you forward. You slide on a slant. The slanted push is bigger than each one, but smaller than both added.',
      concepts: ['charge', 'field', 'vector', 'coulomb'],
      figure: fig(),
      stem: `Two positive charges and point P form a right angle at P, as shown. Charge $q_1 = +${q1}$ nC is $${d1}$ cm to the left of P. Charge $q_2 = +${q2}$ nC is $${d2}$ cm straight below P. What is the size of the net electric field at P? (${K})`,
      hint: 'Find each field by itself. Which way does each one point?',
      ...ordered(vals),
      steps: [
        { title: 'Find the field from each charge.', text: `$E_1 = \\frac{kq_1}{r_1^2} = \\frac{(9.0 \\times 10^9)(${q1} \\times 10^{-9})}{(${d1 / 100})^2} = ${f3(v.a)}$ N/C. In the same way, $E_2 = \\frac{(9.0 \\times 10^9)(${q2} \\times 10^{-9})}{(${d2 / 100})^2} = ${f3(v.b)}$ N/C.`, figure: fig() },
        { title: 'Draw the directions.', text: 'Fields point away from positive charge. So $E_1$ points right and $E_2$ points up.', figure: fig({ arrows: true }) },
        { title: 'Combine them.', text: `$E = \\sqrt{(${f3(v.a)})^2 + (${f3(v.b)})^2} = ${f3(v.R)}$ N/C.`, figure: fig({ arrows: true, net: true }) },
      ],
      mistakes: [
        { id: 'scalar-add', text: '**Do not just add the sizes.** The arrows point different ways.' },
        { id: 'one-source', text: '**Both charges count.** Give each one its own arrow.' },
      ],
      more: `The direction comes from the same triangle: the net field is tilted up from the right by $\\tan^{-1}(${f3(v.b)}/${f3(v.a)})$. **Limiting case:** if one charge were zero, the net would be just the other field. **Units check:** (N·m²/C²)(C)/m² = N/C.`,
    };
  },
};

// ---- deflection of a charge crossing between plates ----
const deflect = {
  ...base('em-l2-deflect', 2, 8, 'How far a moving charge bends in a field', 3, 'ratio'),
  gold: { a: 3, b: 2 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 0.5]), b: pick(r, [2, 3, 0.5]) }),
  valid: (p) => distinct([p.a / p.b ** 2, p.a / p.b, p.a, p.a * p.b ** 2]),
  solve: (p) => p.a / p.b ** 2,
  traps: (p) => ({ 'square-lost': [p.a / p.b], 'ignore-change': [p.a], 'ratio-direction': [p.a * p.b ** 2] }),
  make(p) {
    const { a, b } = p, R = a / b ** 2, T = (x) => coef(x, 'y_0');
    const fig = { kind: 'deflect', params: {}, alt: 'An electron enters the space between two flat plates moving right with speed v, and curves upward by a distance y before it leaves.' };
    const vals = [
      ch(T(R), R, null, 'Sideways distance grows with the field and with the square of the time spent inside.',
        `Right. The acceleration is ${times(a)}. The time inside is $\\frac{1}{${FR(b)}}$ of what it was, and it is squared in $y = \\frac{1}{2}at^2$. So $y$ becomes $\\frac{${FR(a)}}{(${FR(b)})^2} = ${FR(R)}$ times $y_0$.`,
        'This is the same as throwing a ball off a table. Across at a steady speed, and speeding up in the other direction.'),
      ch(T(a / b), a / b, 'square-lost', 'The time inside is squared, so a change in speed counts twice.',
        `This uses the time only once. In $y = \\frac{1}{2}at^2$ the time is squared, so the change in speed counts as $(${FR(b)})^2$, giving $${FR(R)}y_0$.`,
        'A shorter time hurts twice. The electron falls for less time, and it never gets going as fast.'),
      ch(T(a), a, 'ignore-change', 'This counts the new field but forgets that the speed changed too.',
        `This updates only the field. The speed was also ${times(b)}, which changes the time spent between the plates. Both changes together give $${FR(R)}y_0$.`,
        'Underline each change in the question and cross it off as you use it. One is left over here.'),
      ch(T(a * b ** 2), a * b ** 2, 'ratio-direction', 'A faster electron spends less time inside, so it bends less, not more.',
        `This multiplies by $(${FR(b)})^2$ when it should divide. The time inside is $t = \\frac{L}{v}$, so speed goes on the bottom. The result is $${FR(R)}y_0$.`,
        'Try an extreme case. A very fast electron shoots straight through and hardly bends at all.'),
    ];
    return {
      idea: 'The field bends the path. How far it bends depends on the field and on the square of the time inside.',
      simple: 'Roll a ball across a windy doorway. The wind pushes it sideways. A fast ball is through quickly, so the wind barely moves it.',
      concepts: ['charge', 'electron', 'field', 'force', 'acceleration', 'ratio', 'capacitor'],
      figure: fig,
      stem: `An electron enters the space between two charged plates with speed $v$, moving parallel to the plates, as shown. The uniform field $E$ bends it sideways by a distance $y_0$ before it leaves. The field is then ${times(a)} and the electron's speed is ${times(b)}. How far is it bent now? It still passes through without touching a plate. Ignore gravity.`,
      hint: 'How long is the electron between the plates? What is its acceleration?',
      ...ordered(vals),
      steps: [
        { title: 'Find the time inside.', text: 'The speed along the plates does not change, so for plates of length $L$ the time is $t = \\frac{L}{v}$.', figure: fig },
        { title: 'Find the sideways distance.', text: 'The sideways acceleration is $\\frac{eE}{m}$, so $y = \\frac{1}{2}\\frac{eE}{m}\\left(\\frac{L}{v}\\right)^2$.', figure: fig },
        { title: 'Put in the changes.', text: `$y \\propto \\frac{E}{v^2}$, so the new bend is $\\frac{${FR(a)}}{(${FR(b)})^2}y_0 = ${FR(R)}y_0$.`, figure: null },
      ],
      mistakes: [
        { id: 'square-lost', text: '**Square the time.** Speed counts twice.' },
        { id: 'ratio-direction', text: '**Faster means less time inside.** Speed goes on the bottom.' },
      ],
      more: 'Why the speed along the plates stays the same: the field points across, so there is no push along the path. **Limiting case:** with no field, the electron goes straight. **Units check:** (C)(N/C)/kg = m/s², and times s² gives m.',
    };
  },
};

// ---- field midway between two charges ----
const MID = [[6, -2], [2, 6], [8, 3], [-4, 2], [3, 8], [-3, -8], [5, -3], [-2, 6], [4, -6]];
const midVals = (p) => { const [a, b] = MID[p.k], h = p.d / 200, c = 9 / h ** 2; return { R: c * (a - b), add: c * (a + b), far: (c * (a - b)) / 4, back: -c * (a - b) }; };
const midpoint = {
  ...base('em-l2-midpoint', 2, 8, 'Field halfway between two charges', 2, 'number and direction'),
  gold: { k: 0, d: 60 },
  params: (r) => ({ k: Math.floor(r() * MID.length), d: pick(r, [20, 60]) }),
  valid: (p) => distinct(Object.values(midVals(p))),
  solve: (p) => midVals(p).R,
  traps: (p) => { const v = midVals(p); return { 'drop-sign': [v.add], 'whole-gap': [v.far], 'attract-repel': [v.back] }; },
  make(p) {
    const [a, b] = MID[p.k], { d } = p, v = midVals(p), h = d / 2, s = (x) => `${x > 0 ? '+' : '-'}${Math.abs(x)}`, way = (x) => (x > 0 ? 'right' : 'left');
    const T = (x) => `$${f3(Math.abs(x))}$ N/C, to the ${way(x)}`, c = 9 / (h / 100) ** 2, E1 = c * a, E2 = -c * b, agree = E1 * E2 > 0;
    const fig = (x = {}) => ({ kind: 'mid-charges', params: { signs: [a > 0 ? '+' : '−', b > 0 ? '+' : '−'], labels: ['q_1', 'q_2'], d: `${d} cm`, ...x }, alt: `Charge q1 on the left and charge q2 on the right, ${d} cm apart, with point M halfway between them.` });
    const vals = [
      ch(T(v.R), v.R, null, 'Each field points away from plus and toward minus; then add them with their directions.',
        `Right. At M, the field from $q_1$ is $${f3(Math.abs(E1))}$ N/C to the ${way(E1)} and the field from $q_2$ is $${f3(Math.abs(E2))}$ N/C to the ${way(E2)}. They ${agree ? 'point the same way and add' : 'point opposite ways and subtract'}: $${f3(Math.abs(v.R))}$ N/C to the ${way(v.R)}.`,
        'Between opposite charges the fields help each other. Between like charges they fight.'),
      ch(T(v.add), v.add, 'drop-sign', 'The charges sit on opposite sides of the point, and that flips one of the directions.',
        `This adds the two charges with their signs, as if both were on the same side of M. They are on opposite sides. So ${agree ? 'the two fields point the same way and should add' : 'the two fields point opposite ways and should subtract'}: $${f3(Math.abs(v.R))}$ N/C.`,
        'Leave the signs of the charges out of the formula. Use them only to draw the arrows, then add or subtract.'),
      ch(T(v.far), v.far, 'whole-gap', 'The point is in the middle, so each distance is half of the gap.',
        `This uses the full $${d}$ cm as the distance to each charge. M is halfway, so each charge is only $${h}$ cm away. Half the distance makes each field 4 times as strong.`,
        'The distance in the field formula runs from one charge to the point, never from charge to charge.'),
      ch(T(v.back), v.back, 'attract-repel', 'The size is right, but the direction is backward.',
        `The size is right. The stronger field here ${agree ? 'and the weaker one both point' : 'points'} to the ${way(v.R)}: away from a positive charge, toward a negative one.`,
        'Put a tiny positive charge at the point and ask which way it would be shoved. That is the direction of the field.'),
    ];
    return {
      idea: 'Find each charge\'s field at the point, draw which way it points, and then add or subtract.',
      simple: 'Two fans sit at the ends of a hall. One blows and one sucks. In the middle, do they help each other or fight? Draw the arrows to find out.',
      concepts: ['charge', 'field', 'coulomb', 'vector'],
      figure: fig(),
      stem: `Charge $q_1 = ${s(a)}$ nC is on the left and charge $q_2 = ${s(b)}$ nC is on the right, $${d}$ cm apart, as shown. What is the electric field at M, halfway between them? (${K})`,
      hint: 'How far is M from each charge? Which way does each field point there?',
      ...ordered(vals),
      steps: [
        { title: 'Find the size of each field.', text: `M is $${h}$ cm from each charge. $E_1 = \\frac{(9.0 \\times 10^9)(${Math.abs(a)} \\times 10^{-9})}{(${h / 100})^2} = ${f3(Math.abs(E1))}$ N/C, and $E_2 = \\frac{(9.0 \\times 10^9)(${Math.abs(b)} \\times 10^{-9})}{(${h / 100})^2} = ${f3(Math.abs(E2))}$ N/C.`, figure: fig() },
        { title: 'Draw the directions.', text: `Away from plus, toward minus. So $E_1$ points ${way(E1)} and $E_2$ points ${way(E2)}.`, figure: fig({ arrows: [Math.sign(E1), Math.sign(E2)] }) },
        { title: agree ? 'Add them.' : 'Subtract them.', text: `They point ${agree ? 'the same way' : 'opposite ways'}, so $E = ${f3(Math.max(Math.abs(E1), Math.abs(E2)))} ${agree ? '+' : '-'} ${f3(Math.min(Math.abs(E1), Math.abs(E2)))} = ${f3(Math.abs(v.R))}$ N/C to the ${way(v.R)}.`, figure: null },
      ],
      mistakes: [
        { id: 'drop-sign', text: '**Draw the arrows first.** The signs of the charges set them.' },
        { id: 'whole-gap', text: '**Use half the gap.** Measure from each charge to M.' },
      ],
      more: 'Why the halfway point is easy: both distances match, so only the charges differ. **Limiting case:** two equal charges of the same sign give zero there. **Units check:** (N·m²/C²)(C)/m² = N/C.',
    };
  },
};

// ---- stopping distance in a field ----
const PART = { proton: [1.67e-27, 'proton', 9.11e-31, 'electron'], electron: [9.11e-31, 'electron', 1.67e-27, 'proton'] };
const stopVals = (p) => { const [m, , w] = PART[p.who], c = 1 / (2 * 1.6e-19 * p.E); return { R: m * p.v ** 2 * c, two: 2 * m * p.v ** 2 * c, lost: m * p.v * c, other: w * p.v ** 2 * c }; };
const stopping = {
  ...base('em-l2-stop', 2, 8, 'How far a charge goes before it stops', 3, 'number'),
  gold: { who: 'proton', v: 2e5, E: 1000 },
  params: (r) => { const who = r() < 0.5 ? 'proton' : 'electron'; return { who, v: who === 'proton' ? pick(r, [1e5, 2e5, 3e5]) : pick(r, [4e6, 5e6, 6e6]), E: pick(r, [1000, 2000, 5000]) }; },
  solve: (p) => stopVals(p).R,
  traps: (p) => { const v = stopVals(p); return { 'no-half': [v.two], 'square-lost': [v.lost], 'wrong-mass': [v.other] }; },
  make(p) {
    const { who, E } = p, [m, name, , other] = PART[who], v = stopVals(p), T = (x) => (x >= 1 ? `$${f3(x)}$ m` : x >= 0.001 ? `$${f3(x * 100)}$ cm` : `$${sci(x)}$ m`);
    const a = (1.6e-19 * E) / m, pos = who === 'proton', dir = pos ? 'left' : 'right';
    const fig = { kind: 'plates', params: { particle: { sign: pos ? '+' : '−', label: name, move: dir } }, alt: `A ${name} between two plates in a field that points right. The ${name} is moving to the ${dir}.` };
    const vals = [
      ch(T(v.R), v.R, null, 'The steady push slows it at a steady rate, so one motion formula gives the distance.',
        `Right. The slowing is $a = \\frac{eE}{m} = ${sci(a)}\\ \\text{m/s}^2$. With final speed zero, $d = \\frac{v^2}{2a} = \\frac{(${sci(p.v)})^2}{2(${sci(a)})}$, which is ${T(v.R)}.`,
        'After it stops, the push is still there. It turns around and speeds back the way it came.'),
      ch(T(v.two), v.two, 'no-half', 'This leaves out the two on the bottom, so it is twice too far.',
        `This uses $\\frac{v^2}{a}$. The formula is $v^2 = 2ad$, so $d = \\frac{v^2}{2a}$. That is ${T(v.R)}.`,
        'On the way to a stop, the average speed is only half of the starting speed. That is where the two comes from.'),
      ch(T(v.lost), v.lost, 'square-lost', 'The speed must be squared in this formula.',
        `This puts $v$ where $v^2$ belongs. From $v^2 = 2ad$, the distance is $\\frac{v^2}{2a}$, which is ${T(v.R)}.`,
        'Units catch it: a speed divided by an acceleration is a time in seconds, not a distance.'),
      ch(T(v.other), v.other, 'wrong-mass', `This uses the mass of ${other === 'electron' ? 'an electron' : 'a proton'}, not of ${name === 'electron' ? 'an electron' : 'a proton'}.`,
        `A proton has about 1800 times the mass of an electron. This puts in the mass of the ${other}. With the mass of the ${name}, the distance is ${T(v.R)}.`,
        'Both have the same size of charge, so the push is the same size. Only the mass differs, and it matters a lot.'),
    ];
    return {
      idea: 'A uniform field gives a steady push. A charge moving against that push slows down evenly and stops.',
      simple: 'Roll a ball up a ramp. It slows, stops, and rolls back. The field is the ramp. A faster ball gets much farther up.',
      concepts: ['charge', 'electron', 'field', 'force', 'acceleration'],
      figure: fig,
      stem: `A uniform electric field of $${E}$ N/C points to the right. ${pos ? 'A proton' : 'An electron'} is moving to the ${dir} at $${sci(p.v)}$ m/s, as shown. How far does it travel before it stops for a moment? (Charge: $1.6 \\times 10^{-19}$ C; electron mass $9.11 \\times 10^{-31}$ kg; proton mass $1.67 \\times 10^{-27}$ kg. Ignore gravity.)`,
      hint: 'Find the acceleration first. The speed at the end is zero.',
      ...ordered(vals),
      steps: [
        { title: 'Find which way the push points.', text: `The field points right, so ${pos ? 'a positive charge is pushed right' : 'a negative charge is pushed left'}. That is against its motion, so it slows down.`, figure: fig },
        { title: 'Find the acceleration.', text: `$a = \\frac{eE}{m} = \\frac{(1.6 \\times 10^{-19})(${E})}{${sci(m)}} = ${sci(a)}\\ \\text{m/s}^2$.`, figure: fig },
        { title: 'Find the distance.', text: `$0 = v^2 - 2ad$, so $d = \\frac{v^2}{2a} = \\frac{(${sci(p.v)})^2}{2(${sci(a)})}$, which is ${T(v.R)}.`, figure: null },
      ],
      mistakes: [
        { id: 'wrong-mass', text: '**Check which particle it is.** The masses are very different.' },
        { id: 'no-half', text: '**Keep the two.** The formula is v² = 2ad.' },
      ],
      more: 'Why this works: the push is the same everywhere in a uniform field, so the acceleration never changes. **Limiting case:** double the speed and it goes four times as far. **Units check:** (m/s)² ÷ (m/s²) = m.',
    };
  },
};

// ---- drop floating in a field ----
const drop = {
  ...base('em-l2-drop', 2, 8, 'A charged drop floating in a field', 2, 'number with sign'),
  gold: { N: 20, E: 1, up: false },
  params: (r) => ({ N: pick(r, [10, 20, 30, 50]), E: pick(r, [1, 2, 4]), up: r() < 0.5 }),
  solve: (p) => `${p.up ? '+' : '-'}${p.N}`,
  traps: (p) => { const s = p.up ? '+' : '-', o = p.up ? '-' : '+'; return { 'attract-repel': [`${o}${p.N}`], 'mass-not-weight': [`${s}${p.N / 10}`, `${o}${p.N / 10}`] }; },
  make(p) {
    const { N, E, up } = p, m = (N * 1.6e-19 * E * 1e5) / 10, s = up ? '+' : '-', o = up ? '-' : '+', dir = up ? 'up' : 'down', kind = up ? 'positive' : 'negative';
    const q = (g, n) => `${g}${n}`, T = (g, n) => `$${g}${sci(n * 1.6e-19)}$ C`, w = sci(m * 10), qR = sci(N * 1.6e-19);
    const fig = (f) => ({ kind: 'drop', params: { dir, q: 'q', ...(f ? { forces: true } : {}) }, alt: `A small drop floats at rest between a top plate and a bottom plate. The electric field between them points ${dir}.` });
    const choices = [
      ch(T(s, N), q(s, N), null, 'The electric push must be up and must equal the weight of the drop.',
        `Right. The push is up while the field points ${dir}, so the charge is ${kind}. Its size is $\\frac{mg}{E} = \\frac{${w}}{${E} \\times 10^5} = ${qR}$ C.`,
        `That is ${N} times the charge of one electron. Any charge you measure should be a whole number of those.`),
      ch(T(o, N), q(o, N), 'attract-repel', 'The size is right, but this sign would be pushed down, along with gravity.',
        `The size is right. But a ${up ? 'negative' : 'positive'} charge in a field that points ${dir} is pushed down. Then both forces point down and the drop could not float.`,
        'Positive charge is pushed along the field and negative charge against it. Decide the push you need, then choose the sign.'),
      ch(T(s, N / 10), q(s, N / 10), 'mass-not-weight', 'This uses the mass where the weight is needed.',
        `This is $\\frac{m}{E}$. The electric force must match the weight, $mg$, which is 10 times the number for the mass here. So the charge is $${s}${qR}$ C.`,
        'Forces balance forces. A mass in kilograms can never balance a push in newtons.'),
      ch(T(o, N / 10), q(o, N / 10), 'mass-not-weight', 'This uses mass instead of weight, and the sign would push the drop down.',
        `Two slips here. The weight is $mg$, not $m$, so the size is 10 times too small. And this sign is pushed down by a field that points ${dir}. The charge is $${s}${qR}$ C.`,
        'Take it in two steps. First find the sign from the direction, then find the size from the balance.'),
    ];
    return {
      idea: 'A drop floats when the electric push up equals its weight. That gives both the size and the sign of its charge.',
      simple: 'A ball can float on a jet of air. The air pushes up as hard as gravity pulls down. Here the field does the pushing.',
      concepts: ['charge', 'field', 'force', 'equilibrium', 'electron', 'capacitor'],
      figure: fig(),
      stem: `A tiny drop of mass $${sci(m)}$ kg floats at rest between two level plates. The uniform field between them is $E = ${E} \\times 10^5$ N/C and points ${dir}, as shown. What is the charge $q$ on the drop? (Use $g = 10\\ \\text{m/s}^2$.)`,
      hint: 'Which way must the electric force point for the drop to float?',
      choices, answer: 0,
      steps: [
        { title: 'Balance the forces.', text: 'The drop is at rest, so the electric force points up and equals the weight: $|q|E = mg$.', figure: fig(true) },
        { title: 'Find the sign.', text: `The force is up and the field points ${dir}. ${up ? 'They point the same way, so the charge is positive.' : 'They point opposite ways, so the charge is negative.'}`, figure: fig(true) },
        { title: 'Find the size.', text: `$|q| = \\frac{mg}{E} = \\frac{(${sci(m)})(10)}{${E} \\times 10^5} = ${qR}$ C, so $q = ${s}${qR}$ C.`, figure: null },
      ],
      mistakes: [
        { id: 'attract-repel', text: '**Check the direction of the push.** Negative charge is pushed against the field.' },
        { id: 'mass-not-weight', text: '**Use mg, not m.** Forces balance forces.' },
      ],
      more: 'Floating drops like this were used to show that charge comes in equal small lumps. **Limiting case:** turn the field off and the drop falls. **Units check:** (kg·m/s²) ÷ (N/C) = C.',
    };
  },
};

// ===============================================================================================================
// Lesson 9
// ---- energy from a Q-V graph ----
const QV = [[6, 12], [4, 20], [8, 2], [1.5, 6], [1.5, 12], [0.5, 4], [10, 5]];
const qvVals = (p) => { const [V, Q] = QV[p.k]; return { R: (Q * V) / 2, two: Q * V, C: Q / V, Q }; };
const qvGraph = {
  ...base('em-l9-qv-graph', 9, 10, 'Stored energy from a graph', 2, 'number from a graph'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * QV.length) }),
  solve: (p) => qvVals(p).R,
  traps: (p) => { const v = qvVals(p); return { 'no-half': [v.two], 'slope-for-area': [v.C], 'energy-is-charge': [v.Q] }; },
  make(p) {
    const [V, Q] = QV[p.k], v = qvVals(p), T = (x) => `$${f3(x)}\\ \\mu\\text{J}$`;
    const fig = { kind: 'qv-graph', params: { V: `${V} V`, Q: `${Q} μC` }, alt: `A graph of charge Q against voltage V: a straight line from zero up to ${Q} microcoulombs at ${V} volts.` };
    const area = { kind: 'qv-graph', params: { V: `${V} V`, Q: `${Q} μC`, area: true }, alt: 'The same graph with the triangle between the line and the voltage axis shaded.' };
    const vals = [
      ch(T(v.R), v.R, null, 'The stored energy is the area of the triangle under the line.',
        `Right. The energy is the area under the line, a triangle: $U = \\frac{1}{2}QV = \\frac{1}{2}(${Q}\\ \\mu\\text{C})(${V}\\ \\text{V}) = ${f3(v.R)}\\ \\mu\\text{J}$.`,
        'The first bit of charge moves onto empty plates, which is easy. The last bit faces the full voltage. On average it is half.'),
      ch(T(v.two), v.two, 'no-half', 'This is the area of the whole rectangle, but only the triangle counts.',
        `This is $QV$, the box around the line. The voltage grows from 0 to ${V} V as the charge builds up, so the average is half of that. The energy is $${f3(v.R)}\\ \\mu\\text{J}$.`,
        'The battery does give out this much energy. Half is stored, and the other half is lost as heat in the wires.'),
      ch(T(v.C), v.C, 'slope-for-area', 'This is the slope of the line, which gives the capacitance, not the energy.',
        `This divides: $\\frac{Q}{V} = \\frac{${Q}}{${V}}$. The slope tells you the capacitance, in microfarads. Energy is the area under the line: $${f3(v.R)}\\ \\mu\\text{J}$.`,
        'Slope means divide and area means multiply. A joule is a coulomb times a volt, so you need to multiply.'),
      ch(T(v.Q), v.Q, 'energy-is-charge', 'This is the charge read from the graph, with the units changed.',
        `${Q} is the charge on the plates in microcoulombs. Energy also depends on the voltage: $\\frac{1}{2}QV = ${f3(v.R)}\\ \\mu\\text{J}$.`,
        'Reading the point is only the start. Ask what the question wants, then combine the two numbers.'),
    ];
    return {
      idea: 'On a graph of charge against voltage, the slope is the capacitance and the area under the line is the stored energy.',
      simple: 'Stack blocks to build a tower. The first is easy to place. The last must go up high. The total effort is like the average height times the blocks.',
      concepts: ['charge', 'capacitor', 'potential', 'potentialEnergy', 'slope'],
      figure: fig,
      stem: `The graph shows the charge $Q$ on a capacitor as the voltage $V$ across it is raised from zero. At $${V}$ V the charge is $${Q}\\ \\mu\\text{C}$, as shown. How much energy is stored in the capacitor at that point?`,
      hint: 'Energy is charge times voltage. But was the voltage the same the whole time?',
      ...ordered(vals),
      steps: [
        { title: 'Read the graph.', text: `At $V = ${V}$ V, the charge is $Q = ${Q}\\ \\mu\\text{C}$.`, figure: fig },
        { title: 'See what the area means.', text: 'Moving a little charge $dQ$ across voltage $V$ takes energy $V\\,dQ$. Adding it all up gives the area of a triangle.', figure: area },
        { title: 'Find the area.', text: `$U = \\frac{1}{2}QV = \\frac{1}{2}(${Q}\\ \\mu\\text{C})(${V}\\ \\text{V}) = ${f3(v.R)}\\ \\mu\\text{J}$.`, figure: null },
      ],
      mistakes: [
        { id: 'no-half', text: '**It is a triangle, not a box.** Take half.' },
        { id: 'slope-for-area', text: '**Slope is not energy.** Slope gives the capacitance.' },
      ],
      more: 'Since the line is straight, the area on the $V$ side and on the $Q$ side are equal, so either way works. **Check with another formula:** $C = \\frac{Q}{V}$, and then $\\frac{1}{2}CV^2$ gives the same energy. **Units check:** (C)(V) = J.',
    };
  },
};

// ---- energy change when the gap changes ----
const gapEnergy = {
  ...base('em-l9-gap-energy', 9, 10, 'Stored energy when the gap changes', 3, 'ratio'),
  gold: { n: 3, on: false },
  params: (r) => ({ n: pick(r, [2, 3, 4, 0.5]), on: r() < 0.5 }),
  solve: (p) => (p.on ? 1 / p.n : p.n),
  traps: (p) => { const R = p.on ? 1 / p.n : p.n; return { 'battery-state': [1 / R], 'ignore-change': [1], 'wrong-power': [R * R] }; },
  make(p) {
    const { n, on } = p, R = on ? 1 / n : n, T = (x) => coef(x, 'U_0'), g = { 2: 'twice', 3: 'three times', 4: 'four times', 0.5: 'half' }[n];
    const fig = { kind: 'plates', params: { battery: on ? 'on' : 'removed' }, alt: `Two parallel charged plates with the battery ${on ? 'still connected' : 'unhooked'}.` };
    const same = on ? 'voltage' : 'charge', f = on ? '\\frac{1}{2}CV^2' : '\\frac{Q^2}{2C}', grows = R > 1;
    const vals = [
      ch(T(R), R, null, on ? 'The battery holds the voltage steady, so energy follows the capacitance.' : 'The charge is trapped, so energy goes the opposite way from the capacitance.',
        `Right. The ${same} stays the same, so use $U = ${f}$. The capacitance becomes $${FR(1 / n)}$ times as large, so the energy becomes $${FR(R)}U_0$.`,
        on ? 'With the battery on, charge flows through it as the plates move. The battery gives or takes energy too.' : 'The plates pull on each other. Moving them by hand puts energy in or takes it out, and that is where the change comes from.'),
      ch(T(1 / R), 1 / R, 'battery-state', on ? 'This fits an unhooked battery, where the charge is trapped.' : 'This fits a battery that stays connected, which holds the voltage steady.',
        `This would be right if the ${on ? 'charge' : 'voltage'} stayed the same. Here the battery is ${on ? 'still connected, so the voltage' : 'gone, so the charge'} stays the same. Use $U = ${f}$ to get $${FR(R)}U_0$.`,
        'Start every problem like this with one question: is the battery on? On means same voltage, and off means same charge.'),
      ch(T(1), 1, 'ignore-change', 'Changing the gap changes the capacitance, and the energy depends on it.',
        `Only the ${same} stays the same. The capacitance is $\\frac{\\varepsilon_0A}{d}$, so it changes with the gap, and the energy changes with it to $${FR(R)}U_0$.`,
        'One thing staying the same does not mean that everything does. List charge, voltage, capacitance and energy one by one.'),
      ch(T(R * R), R * R, 'wrong-power', 'The gap shows up only once here, so it should not be squared.',
        `This squares the change. The ${on ? 'voltage' : 'charge'} is squared in $U = ${f}$, but it does not change. The capacitance appears once, so the energy becomes $${FR(R)}U_0$.`,
        'Square only the quantity that has the square on it, and only if that quantity changes.'),
    ];
    return {
      idea: 'Ask what stays the same. Battery on keeps the voltage. Battery off keeps the charge. Then pick the matching energy formula.',
      simple: 'Two magnets stuck together are hard to pull apart. The effort you use is saved as energy. Charged plates pull on each other in the same way.',
      concepts: ['charge', 'capacitor', 'potential', 'potentialEnergy', 'ratio', 'force', 'field'],
      figure: fig,
      stem: `A parallel-plate capacitor is charged by a battery and stores energy $U_0$. ${on ? 'The battery stays connected' : 'The battery is then unhooked'}, as shown, while the gap between the plates is changed to ${g} what it was. How much energy is stored now?`,
      hint: 'What stays the same here, the charge or the voltage?',
      ...ordered(vals),
      steps: [
        { title: 'Decide what stays the same.', text: on ? 'The battery is connected, so the voltage $V$ stays the same.' : 'The battery is gone, so the charge $Q$ has nowhere to go. It stays the same.', figure: fig },
        { title: 'Find the new capacitance.', text: `$C = \\frac{\\varepsilon_0A}{d}$. With $${FR(n)}$ times the gap, $C$ becomes $${FR(1 / n)}$ times as large.`, figure: fig },
        { title: 'Use the matching energy formula.', text: `$U = ${f}$ with the same $${on ? 'V' : 'Q'}$. So the energy is $${FR(R)}U_0$, which is ${grows ? 'more' : 'less'} than before.`, figure: null },
      ],
      mistakes: [
        { id: 'battery-state', text: '**Check the battery first.** It decides what stays the same.' },
        { id: 'wrong-power', text: '**Do not square the gap.** It appears only once.' },
      ],
      more: `Another way to see it when the battery is off: the field stays the same, and the energy fills the space between the plates, so more space means more energy. **Limiting case:** leave the gap alone and the energy stays $U_0$. **Units check:** a ratio has no units, so the answer is in joules like $U_0$.`,
    };
  },
};

// ---- voltage between a wire and a tube ----
const cableVals = (p) => { const c = 18 * p.l, n = p.b / p.a; return { R: c * Math.log(n), inn: c * (n - 1), out: c * (1 - 1 / n), skip: c * n, ball: 9 * p.l * 100 * (1 / p.a - 1 / p.b) }; };
const cable = {
  ...base('em-l9-cable', 9, 10, 'Voltage between a wire and a tube', 3, 'number'),
  gold: { l: 5, a: 1, b: 3, alt: 'in' },
  params: (r) => { const a = pick(r, [1, 2]); return { l: pick(r, [2, 5, 10]), a, b: a * pick(r, [2, 3, 4]), alt: r() < 0.5 ? 'in' : 'out' }; },
  solve: (p) => cableVals(p).R,
  traps: (p) => { const v = cableVals(p); return { 'flat-plates': [p.alt === 'in' ? v.inn : v.out], 'skip-log': [v.skip], 'wrong-surface': [v.ball] }; },
  make(p) {
    const { l, a, b, alt } = p, v = cableVals(p), T = (x) => `$${f3(x)}$ V`, n = b / a, flat = alt === 'in' ? v.inn : v.out;
    const fig = { kind: 'cable-radii', params: {}, alt: 'End view of a long cable: a metal wire of radius a at the center of a thin metal tube of radius b.' };
    const g = { kind: 'graph', params: { x: 'r', y: 'E', points: Array.from({ length: 30 }, (_, i) => { const t = 1 + (i / 29) * (n - 1); return [t, 1 / t]; }) }, alt: 'The field gets weaker from the wire out to the tube, following one over r.' };
    const vals = [
      ch(T(v.R), v.R, null, 'The field fades with distance, so add it up from the wire to the tube.',
        `Right. Between them $E = \\frac{2k\\lambda}{r}$. Adding it from $a$ to $b$ gives $V = 2k\\lambda\\ln\\frac{b}{a} = ${18 * l}\\ln ${n} = ${f3(v.R)}$ V.`,
        'The voltage depends on the ratio of the two radii, not on their difference. Double both and nothing changes.'),
      ch(T(flat), flat, 'flat-plates', alt === 'in' ? 'This uses the strong field at the wire for the whole gap.' : 'This uses the weak field at the tube for the whole gap.',
        `This multiplies the field at $r = ${alt === 'in' ? 'a' : 'b'}$ by the gap $b - a$. That works for flat plates, where the field is the same everywhere. Here it ${alt === 'in' ? 'gets weaker farther out, so this is too big' : 'is stronger closer in, so this is too small'}.`,
        'If the field changes along the way, field times distance must become an integral.'),
      ch(T(v.skip), v.skip, 'skip-log', 'The integral of one over distance is a logarithm, which is missing here.',
        `This is $2k\\lambda\\frac{b}{a}$, with the logarithm left out. The integral of $\\frac{1}{r}$ is $\\ln r$, so the voltage is $2k\\lambda\\ln\\frac{b}{a} = ${f3(v.R)}$ V.`,
        'Test it with b equal to a. With no gap the voltage must be zero. The logarithm of one is zero, but the plain ratio is one.'),
      ch(T(v.ball), v.ball, 'wrong-surface', 'This uses the rule for a small ball, but a long wire has a different field.',
        `This uses $k\\lambda(\\frac{1}{a} - \\frac{1}{b})$, which comes from a field that falls as $\\frac{1}{r^2}$. A long wire's field falls as $\\frac{1}{r}$, so the voltage is ${f3(v.R)} V.`,
        'Match the rule to the shape before you integrate. A ball gives one over r squared, and a wire gives one over r.'),
    ];
    return {
      idea: 'Voltage is the field added up across the gap. Around a wire the field fades, so the sum is a logarithm.',
      simple: 'You walk away from a hot stove. It is hottest close up and cooler farther out. To find the total heat you felt, add up every step.',
      concepts: ['charge', 'field', 'potential', 'integral', 'capacitor', 'chargeDensity', 'gauss', 'conductor', 'ratio'],
      figure: fig,
      stem: `A long cable is a metal wire of radius $a = ${a}$ cm at the center of a thin metal tube of radius $b = ${b}$ cm, as shown. The wire carries $+${l}$ nC on each meter and the tube carries $-${l}$ nC on each meter. What is the voltage between the wire and the tube? (${K})`,
      hint: 'The field between them is 2kλ/r. How do you get voltage from a field that changes?',
      ...ordered(vals),
      steps: [
        { title: 'Find the field in the gap.', text: 'Gauss\'s law with a cylinder around the wire gives $E = \\frac{2k\\lambda}{r}$. The tube adds nothing inside itself.', figure: fig },
        { title: 'Add it up across the gap.', text: '$V = \\int_a^b \\frac{2k\\lambda}{r}\\,dr = 2k\\lambda\\ln\\frac{b}{a}$.', figure: g },
        { title: 'Put in the numbers.', text: `$V = 2(9.0 \\times 10^9)(${l} \\times 10^{-9})\\ln\\frac{${b}}{${a}} = ${18 * l}\\ln ${n} = ${f3(v.R)}$ V.`, figure: null },
      ],
      mistakes: [
        { id: 'flat-plates', text: '**The field is not the same across the gap.** Use an integral.' },
        { id: 'skip-log', text: '**One over r gives a logarithm.** Keep the ln.' },
      ],
      more: 'From here the capacitance is one step away: for a length $L$, $C = \\frac{\\lambda L}{V} = \\frac{L}{2k\\ln(b/a)}$. **Limiting case:** a very thin gap acts like flat plates, because the field has no room to change. **Units check:** (N·m²/C²)(C/m) = N·m/C = V.',
    };
  },
};

// ---- energy stored in a field ----
const fieldEnergy = {
  ...base('em-l9-field-energy', 9, 10, 'Energy stored in an electric field', 3, 'ratio'),
  gold: { a: 3, b: 2 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 0.5]), b: pick(r, [2, 3, 4, 0.5]) }),
  valid: (p) => p.a !== p.b && distinct([p.a ** 2 * p.b, p.a * p.b, p.a ** 2, p.a * p.b ** 2]),
  solve: (p) => p.a ** 2 * p.b,
  traps: (p) => ({ 'square-lost': [p.a * p.b], 'ignore-change': [p.a ** 2], 'wrong-power': [p.a * p.b ** 2] }),
  make(p) {
    const { a, b } = p, R = a * a * b, T = (x) => coef(x, 'U_0');
    const fig = { kind: 'plates', params: {}, alt: 'Two parallel plates with opposite charges and a uniform field between them.' };
    const bars = { kind: 'bar-compare', params: { before: [1], after: [R] }, alt: 'Bars comparing the stored energy before and after.' };
    const vals = [
      ch(T(R), R, null, 'Energy in each bit of space goes as the field squared, and the space changed too.',
        `Right. Energy per volume is $\\frac{1}{2}\\varepsilon_0E^2$, so it becomes $(${FR(a)})^2$ times as large. The volume becomes $${FR(b)}$ times as large. Together that is $${FR(R)}U_0$.`,
        'This way of thinking says the energy lives in the field itself, spread through the space between the plates.'),
      ch(T(a * b), a * b, 'square-lost', 'The energy depends on the square of the field.',
        `This uses the change in the field only once. Energy per volume is $\\frac{1}{2}\\varepsilon_0E^2$, so the field's change counts as $(${FR(a)})^2$. The total is $${FR(R)}U_0$.`,
        'Reversing the field should not make the energy negative. Squaring the field takes care of that.'),
      ch(T(a * a), a * a, 'ignore-change', 'This gets the energy per volume right but leaves out the change in volume.',
        `This is how the energy in each bit of space changes. The gap was also ${times(b)}, so there is $${FR(b)}$ times as much space for it to fill. The total is $${FR(R)}U_0$.`,
        'Energy per volume and total energy are different things, like price per pound and the total bill.'),
      ch(T(a * b * b), a * b * b, 'wrong-power', 'The square belongs on the field, not on the gap.',
        `This squares the change in the gap instead of the change in the field. From $U = \\frac{1}{2}\\varepsilon_0E^2(Ad)$, the field is squared and the gap is not: $${FR(R)}U_0$.`,
        'Write the formula out in full before you put in the changes. Then you can see which letter carries the square.'),
    ];
    return {
      idea: 'An electric field holds energy in the space it fills. The energy per volume grows with the square of the field.',
      simple: 'Fill a room with wind. A bigger room holds more windy air. A stronger wind holds much more energy, because strength counts twice.',
      concepts: ['charge', 'field', 'capacitor', 'potentialEnergy', 'ratio'],
      figure: fig,
      stem: `The uniform field $E$ between two charged plates stores energy $U_0$, as shown. The charge on the plates is then changed so that the field is ${times(a)}, and the gap between the plates is ${times(b)}. The plates keep the same area. How much energy does the field store now?`,
      hint: 'Energy per volume is ½ε₀E². What happens to the volume?',
      ...ordered(vals),
      steps: [
        { title: 'Write the total energy.', text: 'Energy per volume times volume: $U = \\frac{1}{2}\\varepsilon_0E^2\\,(Ad)$.', figure: fig },
        { title: 'Put in each change.', text: `The field part becomes $(${FR(a)})^2 = ${FR(a * a)}$ times as large. The gap part becomes $${FR(b)}$ times as large.`, figure: fig },
        { title: 'Multiply them.', text: `$${FR(a * a)} \\times ${FR(b)} = ${FR(R)}$, so the energy is $${FR(R)}U_0$.`, figure: bars },
      ],
      mistakes: [
        { id: 'square-lost', text: '**Square the field.** Its change counts twice.' },
        { id: 'ignore-change', text: '**Count the space too.** A new gap means a new volume.' },
      ],
      more: 'It agrees with the capacitor formula: put $C = \\frac{\\varepsilon_0A}{d}$ and $V = Ed$ into $\\frac{1}{2}CV^2$ and you get $\\frac{1}{2}\\varepsilon_0E^2Ad$. **Limiting case:** no field, no energy. **Units check:** (C²/(N·m²))(N/C)²(m³) = N·m = J.',
    };
  },
};

// ---- metal block in the gap ----
const metalGap = {
  ...base('em-l9-metal', 9, 10, 'A metal block between the plates', 3, 'ratio'),
  gold: { n: 1, m: 3 },
  params: (r) => { const [n, m] = pick(r, [[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 5]]); return { n, m }; },
  solve: (p) => p.m / (p.m - p.n),
  traps: (p) => { const f = p.n / p.m; return { 'metal-thickness': [1 / f], 'ratio-inverted': [1 - f], 'ignore-change': [1] }; },
  make(p) {
    const f = p.n / p.m, R = 1 / (1 - f), T = (x) => coef(x, 'C_0'), t = `\\frac{${p.n === 1 ? '' : p.n}d}{${p.m}}`, left = `\\frac{${p.m - p.n === 1 ? '' : p.m - p.n}d}{${p.m}}`;
    const fig = { kind: 'metal-gap', params: { f }, alt: 'Two parallel plates with gap d. A flat metal block of thickness t fills part of the gap without touching either plate.' };
    const vals = [
      ch(T(R), R, null, 'There is no field inside metal, so only the remaining air gap counts.',
        `Right. The field inside the metal is zero, so it adds no voltage. The gap that counts is $d - t = ${left}$. Since $C = \\frac{\\varepsilon_0A}{\\text{gap}}$, the capacitance is $${FR(R)}C_0$.`,
        'It does not matter where the block sits. The two leftover air gaps always add up to the same total.'),
      ch(T(1 / f), 1 / f, 'metal-thickness', 'This uses the thickness of the metal as the gap instead of the air that is left.',
        `This puts $t = ${t}$ in the formula as the gap. But the field lives in the air, not in the metal. The air left over is $d - t = ${left}$, which gives $${FR(R)}C_0$.`,
        'Try a very thin block. It should change almost nothing, but this rule would make the capacitance huge.'),
      ch(T(1 - f), 1 - f, 'ratio-inverted', 'A smaller gap makes the capacitance larger, not smaller.',
        `This is the gap that is left, as a fraction of $d$. Capacitance goes as one over the gap, so flip it: $${FR(R)}C_0$.`,
        'Less voltage for the same charge means more capacitance. The metal removes some of the voltage.'),
      ch(T(1), 1, 'ignore-change', 'The block touches nothing, but it still changes the field between the plates.',
        `The block has no net charge, but its electrons shift until the field inside it is zero. That removes part of the voltage, so the capacitance rises to $${FR(R)}C_0$.`,
        'Each face of the block picks up charge opposite to the plate it faces. That is enough to cancel the field inside.'),
    ];
    return {
      idea: 'Metal has no field inside it. A metal block in the gap acts as if the plates were closer together.',
      simple: 'You swim across a pool with a big island in it. You walk over the island for free. Only the water parts count as swimming.',
      concepts: ['charge', 'electron', 'conductor', 'field', 'capacitor', 'potential', 'ratio'],
      figure: fig,
      stem: `A parallel-plate capacitor has gap $d$ and capacitance $C_0$. A flat metal block with the same area as the plates and thickness $t = ${t}$ is slid between them without touching either one, as shown. What is the capacitance now?`,
      hint: 'What is the electric field inside the metal?',
      ...ordered(vals),
      steps: [
        { title: 'Find the field in the metal.', text: 'Electrons in the block move until the field inside it is zero. No field means no voltage across the block.', figure: fig },
        { title: 'Find the gap that counts.', text: `Only the air has a field. Its total thickness is $d - t = d - ${t} = ${left}$.`, figure: fig },
        { title: 'Compare the capacitances.', text: `$\\frac{C}{C_0} = \\frac{d}{d - t} = ${FR(R)}$, so $C = ${FR(R)}C_0$.`, figure: null },
      ],
      mistakes: [
        { id: 'metal-thickness', text: '**Use the air that is left.** The metal does not count.' },
        { id: 'ratio-inverted', text: '**Smaller gap, larger capacitance.** They go opposite ways.' },
      ],
      more: 'You can also see it as two capacitors in a row, one for each air gap. **Limiting cases:** a very thin metal sheet changes nothing, and a block that nearly fills the gap makes the capacitance huge. **Units check:** $\\frac{d}{d - t}$ has no units, so the answer is in farads like $C_0$.',
    };
  },
};

// ===============================================================================================================
// Lesson 10
// ---- energy left after sharing ----
const LEFT = [[1, 2], [2, 1], [3, 1], [1, 3], [2, 3], [3, 2], [4, 1], [1, 4]];
const energyLeft = {
  ...base('em-l10-energy-left', 10, 10, 'Energy left after sharing charge', 3, 'symbolic'),
  gold: { k: 1 },
  params: (r) => ({ k: Math.floor(r() * LEFT.length) }),
  solve: (p) => { const [a, b] = LEFT[p.k]; return a / (a + b); },
  traps: (p) => { const [a, b] = LEFT[p.k], x = a / (a + b); return { 'energy-kept': [1], 'lost-not-left': [1 - x], 'old-capacitance': [x * x] }; },
  make(p) {
    const [a, b] = LEFT[p.k], x = a / (a + b), n = a + b, C = (c) => (c === 1 ? 'C' : `${c}C`), T = (y) => coef(y, 'U_0');
    const fig = { kind: 'cap-circuit', params: { layout: 'parallel', battery: false, labels: ['C_1', 'C_2'] }, alt: 'Two capacitors C1 and C2 connected across each other, with no battery.' };
    const bars = { kind: 'bar-compare', params: { before: [1], after: [x] }, alt: 'Bars comparing the stored energy before and after: there is less after.' };
    const vals = [
      ch(T(x), x, null, 'The charge stays the same while the capacitance grows, so the energy drops.',
        `Right. The charge $Q$ is kept, and the total capacitance grows from $${C(a)}$ to $${C(n)}$. With $U = \\frac{Q^2}{2C}$, the energy becomes $\\frac{${a}}{${n}}U_0$.`,
        'The lost energy turns into heat in the wires while the charge moves over. A small spark can carry some of it too.'),
      ch(T(1), 1, 'energy-kept', 'Charge is kept here, but stored energy is not.',
        `The charge has nowhere else to go, so it is kept. But moving through the wires turns some of the stored energy into heat. Only $${FR(x)}U_0$ is left.`,
        'It is like two balls of clay that stick together. Something is kept, but some energy of motion is always lost.'),
      ch(T(1 - x), 1 - x, 'lost-not-left', 'This is the share of the energy that is lost, not the share that is left.',
        `$${FR(1 - x)}U_0$ is the part that turns into heat. The question asks for what is still stored, which is the rest: $${FR(x)}U_0$.`,
        'Read the last sentence of the question again after you get a number. Lost and left are easy to swap.'),
      ch(T(x * x), x * x, 'old-capacitance', 'This updates the voltage but still uses only the old capacitor.',
        `The voltage does drop to $${FR(x)}$ of what it was, and it is squared in $\\frac{1}{2}CV^2$. But the capacitance also grew, from $${C(a)}$ to $${C(n)}$. Counting both gives $${FR(x)}U_0$.`,
        'This is the energy left in just one of the two capacitors. The other one holds some too.'),
    ];
    return {
      idea: 'When charge spreads onto a second capacitor, the charge is kept but some stored energy turns into heat.',
      simple: 'Pour water from a tall full glass into a wide empty one beside it. All the water is still there. But it sits lower, so it has less energy.',
      concepts: ['charge', 'capacitor', 'potential', 'potentialEnergy', 'combining', 'ratio', 'kinetic', 'conservation'],
      figure: fig,
      stem: `Capacitor $C_1 = ${C(a)}$ is charged and stores energy $U_0$. It is taken off its battery and connected across an uncharged capacitor $C_2 = ${C(b)}$, as shown. After the charge stops moving, how much energy is stored in the two capacitors together?`,
      hint: 'What stays the same when the two are connected?',
      ...ordered(vals),
      steps: [
        { title: 'Find what stays the same.', text: 'No battery is attached, so the total charge $Q$ stays the same.', figure: fig },
        { title: 'Find the new capacitance.', text: `Connected side by side, they add: $${C(a)} + ${C(b)} = ${C(n)}$.`, figure: fig },
        { title: 'Compare the energies.', text: `$\\frac{U}{U_0} = \\frac{Q^2/(2 \\cdot ${C(n)})}{Q^2/(2 \\cdot ${C(a)})} = \\frac{${a}}{${n}}$.`, figure: bars },
      ],
      mistakes: [
        { id: 'energy-kept', text: '**Charge is kept, energy is not.** Some becomes heat.' },
        { id: 'lost-not-left', text: '**Read carefully.** The question asks what is left.' },
      ],
      more: 'The loss does not depend on the wires. Thin wires or thick ones, the same amount is lost. **Limiting cases:** a tiny second capacitor takes almost nothing, and a huge one takes nearly all the energy. **Units check:** C²/F = J.',
    };
  },
};

// ---- what changes when a dielectric goes in ----
const insert = {
  ...base('em-l10-insert', 10, 10, 'What changes when a dielectric goes in', 2, 'which statement'),
  gold: { K: 3, on: true, ask: 'QU' },
  params: (r) => ({ K: pick(r, [2, 3, 4, 5]), on: r() < 0.5, ask: pick(r, ['QU', 'VU']) }),
  solve: (p) => (p.on ? (p.ask === 'QU' ? 'up,up' : 'same,up') : p.ask === 'QU' ? 'same,down' : 'down,down'),
  traps: (p) => { const on = p.ask === 'QU' ? 'up,up' : 'same,up', off = p.ask === 'QU' ? 'same,down' : 'down,down'; return { 'battery-state': [p.on ? off : on], 'ignore-change': ['same,same'], 'energy-backward': [p.ask === 'QU' ? (p.on ? 'up,down' : 'same,up') : p.on ? 'same,down' : 'down,up'] }; },
  make(p) {
    const { K, on, ask } = p, q = ask === 'QU' ? 'charge' : 'voltage', right = this.solve(p), tr = this.traps(p);
    const word = { up: `${K} times as large`, down: `$\\frac{1}{${K}}$ as large`, same: 'unchanged' };
    const T = (s) => { const [a, b] = s.split(','); return a === b && a === 'same' ? `Both the ${q} and the energy are unchanged` : `The ${q} is ${word[a]}; the energy is ${word[b]}`; };
    const fig = { kind: 'plates', params: { slab: true, battery: on ? 'on' : 'removed' }, alt: `A parallel-plate capacitor with a plastic slab filling the gap and the battery ${on ? 'still connected' : 'unhooked'}.` };
    const f = on ? '\\frac{1}{2}CV^2' : '\\frac{Q^2}{2C}', qText = on ? `the voltage stays the same, so $Q = CV$ becomes ${K} times as large` : `the charge stays the same, so $V = \\frac{Q}{C}$ becomes $\\frac{1}{${K}}$ as large`;
    const eText = on ? `$U = \\frac{1}{2}CV^2$ becomes ${K} times as large` : `$U = \\frac{Q^2}{2C}$ becomes $\\frac{1}{${K}}$ as large`;
    const choices = [
      ch(T(right), right, null, on ? 'The battery holds the voltage, so more capacitance means more charge and more energy.' : 'The charge is trapped, so more capacitance means less voltage and less energy.',
        `Right. The slab makes the capacitance ${K} times as large. With the battery ${on ? 'on' : 'off'}, ${qText}, and ${eText}.`,
        on ? 'The battery sends more charge onto the plates as the slab goes in. That is where the extra energy comes from.' : 'The plates pull the slab in. The missing energy goes into that pull.'),
      ch(T(tr['battery-state'][0]), tr['battery-state'][0], 'battery-state', on ? 'This is what happens when the battery has been unhooked.' : 'This is what happens when the battery stays connected.',
        `This keeps the ${on ? 'charge' : 'voltage'} the same, which fits a battery that is ${on ? 'unhooked' : 'still connected'}. Here the battery is ${on ? 'on' : 'off'}, so ${qText}.`,
        'Battery on: same voltage. Battery off: same charge. Write that down before anything else.'),
      ch(T('same,same'), 'same,same', 'ignore-change', 'The slab changes the capacitance, so something else has to change too.',
        `The slab makes the capacitance ${K} times as large. Only the ${on ? 'voltage' : 'charge'} stays the same, so ${eText}.`,
        'Charge, voltage and capacitance are tied together. If one changes, at least one of the others must change with it.'),
      ch(T(tr['energy-backward'][0]), tr['energy-backward'][0], 'energy-backward', `The ${q} is right, but the energy goes the other way.`,
        `The ${q} part is right. For the energy, use the formula with the quantity that stays the same, $${f}$. Then ${eText}.`,
        'Both energy formulas are always true. The easy one to use is the one where only the capacitance changes.'),
    ];
    return {
      idea: 'A dielectric raises the capacitance. Then the battery decides: on keeps the voltage, off keeps the charge.',
      simple: 'You swap a small bucket for a big one. If the tap is on, more water flows in. If the tap is off, the same water sits lower.',
      concepts: ['charge', 'capacitor', 'dielectric', 'potential', 'potentialEnergy', 'ratio', 'field'],
      figure: fig,
      stem: `A parallel-plate capacitor is charged by a battery. ${on ? 'The battery stays connected' : 'The battery is then unhooked'} while a slab with dielectric constant $\\kappa = ${K}$ is slid in to fill the gap, as shown. How do the ${q}${q === 'charge' ? ' on the plates' : ' between the plates'} and the stored energy compare with before?`,
      hint: 'What does the battery, or its absence, keep the same?',
      choices, answer: 0,
      steps: [
        { title: 'Find the new capacitance.', text: `The slab fills the gap, so $C = \\kappa C_0 = ${K}C_0$.`, figure: fig },
        { title: 'Decide what stays the same.', text: on ? `The battery holds the voltage steady. So ${qText.replace('the voltage stays the same, so ', '')}.` : `The charge cannot leave the plates. So ${qText.replace('the charge stays the same, so ', '')}.`, figure: fig },
        { title: 'Find the energy.', text: `Use the formula with the quantity that stays the same: ${eText}.`, figure: null },
      ],
      mistakes: [
        { id: 'battery-state', text: '**Check the battery first.** It decides what stays the same.' },
        { id: 'energy-backward', text: '**Choose the energy formula with care.** Pick the one with the steady quantity.' },
      ],
      more: `Why the capacitance grows: the slab's molecules line up and cancel part of the field, so the same charge makes less voltage. **Limiting case:** with $\\kappa = 1$ the slab is just like air and nothing changes. **Units check:** $\\kappa$ has no units, so it only scales each quantity.`,
    };
  },
};

// ---- charge on one branch of a mixed circuit ----
const BR = [[6, 2, 4, 12], [12, 1, 3, 12], [4, 9, 3, 12], [10, 6, 4, 12], [20, 3, 2, 10], [5, 8, 12, 10], [12, 4, 2, 9]]; // C1, C2, C3 (μF), V
const brVals = (p) => { const [c1, c2, c3, V] = BR[p.k], c = c2 + c3, Ceq = (c1 * c) / (c1 + c), Q = Ceq * V; return { Ceq, Q, V2: Q / c, R: (Q / c) * c2, all: c2 * V, half: Q / 2 }; };
const branch = {
  ...base('em-l10-branch', 10, 10, 'Charge on one capacitor in a circuit', 3, 'number'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * BR.length) }),
  valid: (p) => { const v = brVals(p); return distinct([v.R, v.all, v.Q, v.half]); },
  solve: (p) => brVals(p).R,
  traps: (p) => { const v = brVals(p); return { 'full-voltage': [v.all], 'one-rule': [v.Q], 'equal-charge-split': [v.half] }; },
  make(p) {
    const [c1, c2, c3, V] = BR[p.k], v = brVals(p), T = (x) => `$${f3(x)}\\ \\mu\\text{C}$`, uF = '\\ \\mu\\text{F}';
    const fig = { kind: 'cap-circuit', params: { layout: 'mixed', labels: ['C_1', 'C_2', 'C_3'], V: 'V' }, alt: 'A battery V connected to capacitor C1 in series with a pair, C2 and C3, that are in parallel with each other.' };
    const vals = [
      ch(T(v.R), v.R, null, 'Find the voltage left for the side-by-side pair, then use it on this capacitor.',
        `Right. The battery sends out $${f3(v.Q)}\\ \\mu\\text{C}$. The pair has $\\frac{${f3(v.Q)}}{${c2 + c3}} = ${f3(v.V2)}$ V across it, so $Q_2 = (${c2})(${f3(v.V2)}) = ${f3(v.R)}\\ \\mu\\text{C}$.`,
        `Check it: $C_3$ holds $(${c3})(${f3(v.V2)}) = ${f3(c3 * v.V2)}\\ \\mu\\text{C}$. Together the pair holds $${f3(v.Q)}\\ \\mu\\text{C}$, the same as $C_1$.`),
      ch(T(v.all), v.all, 'full-voltage', 'This gives the capacitor the full battery voltage, but the one in front takes a share.',
        `This uses $Q_2 = C_2V$ with the full ${V} V. Some of the voltage is across $C_1$. Only $${f3(v.V2)}$ V is left for the pair, so $Q_2 = ${f3(v.R)}\\ \\mu\\text{C}$.`,
        'A capacitor has the full battery voltage only if both of its wires run straight to the battery. Trace them to check.'),
      ch(T(v.Q), v.Q, 'one-rule', 'This is the total charge, which the two side-by-side capacitors must share.',
        `$${f3(v.Q)}\\ \\mu\\text{C}$ is on $C_1$. On the other side it spreads over both $C_2$ and $C_3$. The share on $C_2$ is $${f3(v.R)}\\ \\mu\\text{C}$.`,
        'In a row, every capacitor has the same charge. Side by side, they split it. This circuit has both.'),
      ch(T(v.half), v.half, 'equal-charge-split', 'The pair shares the charge, but not in equal halves.',
        `This splits the total in half. Side by side, the capacitors have the same voltage, so the larger one holds more charge. $C_2$ gets $\\frac{${c2}}{${c2 + c3}}$ of it: $${f3(v.R)}\\ \\mu\\text{C}$.`,
        'Two buckets joined at the bottom fill to the same level. The wider one holds more water.'),
    ];
    return {
      idea: 'Shrink the circuit to one capacitor to find the total charge. Then go back to each piece.',
      simple: 'Fold up a paper map to see the whole trip. Then unfold it one part at a time. Soon you find your own street.',
      concepts: ['charge', 'capacitor', 'combining', 'potential'],
      figure: fig,
      stem: `A battery with $V = ${V}$ V is connected to three capacitors, as shown. $C_1 = ${c1}${uF}$ is in series with the pair $C_2 = ${c2}${uF}$ and $C_3 = ${c3}${uF}$, which are in parallel with each other. How much charge is on $C_2$?`,
      hint: 'First find the total charge the battery sends out.',
      ...ordered(vals),
      steps: [
        { title: 'Shrink the circuit.', text: `In parallel, $C_2 + C_3 = ${c2 + c3}${uF}$. In series with $C_1$: $C_{eq} = \\frac{(${c1})(${c2 + c3})}{${c1} + ${c2 + c3}} = ${f3(v.Ceq)}${uF}$.`, figure: fig },
        { title: 'Find the total charge.', text: `$Q = C_{eq}V = (${f3(v.Ceq)})(${V}) = ${f3(v.Q)}\\ \\mu\\text{C}$. All of it is on $C_1$, and the pair shares the same amount.`, figure: fig },
        { title: 'Find the share on this capacitor.', text: `The pair has voltage $\\frac{${f3(v.Q)}}{${c2 + c3}} = ${f3(v.V2)}$ V. So $Q_2 = (${c2})(${f3(v.V2)}) = ${f3(v.R)}\\ \\mu\\text{C}$.`, figure: null },
      ],
      mistakes: [
        { id: 'full-voltage', text: '**The pair does not get the full voltage.** $C_1$ takes some.' },
        { id: 'equal-charge-split', text: '**Same voltage, not same charge.** The larger one holds more.' },
      ],
      more: `Check the voltages: $C_1$ has $\\frac{${f3(v.Q)}}{${c1}} = ${f3(v.Q / c1)}$ V and the pair has $${f3(v.V2)}$ V, which add to ${V} V. **Limiting case:** a huge $C_1$ takes almost no voltage, so the pair would get nearly all of it. **Units check:** (μF)(V) = μC.`,
    };
  },
};

// ---- most energy before breakdown ----
const breakdown = {
  ...base('em-l10-breakdown', 10, 10, 'The most energy a capacitor can hold', 3, 'ratio'),
  gold: { K: 3, n: 2, alt: 'both' },
  params: (r) => ({ K: pick(r, [2, 3, 5]), n: pick(r, [2, 3, 4]), alt: r() < 0.5 ? 'both' : 'field' }),
  valid: (p) => distinct([p.K * p.n ** 2, p.K, p.K * p.n, p.alt === 'both' ? (p.K * p.n) ** 2 : p.n ** 2]),
  solve: (p) => p.K * p.n ** 2,
  traps: (p) => ({ 'square-lost': [p.K * p.n], 'ignore-change': p.alt === 'both' ? [p.K] : [p.K, p.n ** 2], ...(p.alt === 'both' ? { 'wrong-power': [(p.K * p.n) ** 2] } : {}) }),
  make(p) {
    const { K, n, alt } = p, R = K * n * n, T = (x) => coef(x, 'U_0');
    const fig = { kind: 'plates', params: { slab: true }, alt: 'A parallel-plate capacitor with a sheet of plastic filling the gap.' };
    const vals = [
      ch(T(R), R, null, 'The capacitance grows, and the larger safe voltage counts as a square.',
        `Right. The capacitance becomes ${K} times as large. The highest voltage, $V = Ed$, becomes ${n} times as large. With $U = \\frac{1}{2}CV^2$, the energy becomes $(${K})(${n})^2 = ${R}$ times $U_0$.`,
        'This is why real capacitors use thin plastic or ceramic films. They gain from both effects at once.'),
      ch(T(K * n), K * n, 'square-lost', 'The voltage is squared in the energy formula, so its change counts twice.',
        `This multiplies the two changes once each. In $U = \\frac{1}{2}CV^2$ the voltage is squared, so the second change counts as $${n}^2$. The energy becomes $${R}U_0$.`,
        'This number is how much more charge it can hold, since charge is capacitance times voltage with no square.'),
      ch(T(K), K, 'ignore-change', 'This counts the larger capacitance but not the larger safe voltage.',
        `This would be right at the same voltage. But the plastic also stands a field ${n} times as strong, so the capacitor can be charged to ${n} times the voltage. That brings it to $${R}U_0$.`,
        'The question asks for the most energy it can hold, so push each part to its new limit.'),
      alt === 'both'
        ? ch(T((K * n) ** 2), (K * n) ** 2, 'wrong-power', 'Only the voltage is squared; the capacitance is not.',
          `This squares both changes. In $U = \\frac{1}{2}CV^2$ only the voltage has the square. The capacitance counts once, so the energy becomes $${R}U_0$.`,
          'Look at where the little two sits in the formula. It belongs to the letter right before it.')
        : ch(T(n * n), n * n, 'ignore-change', 'This counts the larger safe voltage but not the larger capacitance.',
          `The highest voltage does become ${n} times as large, and squaring that is right. But the plastic also makes the capacitance ${K} times as large, so the energy becomes $${R}U_0$.`,
          'Two facts about the plastic are given. A good answer uses both of them.'),
    ];
    return {
      idea: 'Plastic helps twice: it raises the capacitance, and it stands a stronger field before a spark jumps through.',
      simple: 'You get a wider jar with a stronger lid. Wider means it holds more. Stronger means you can also pack it tighter. Both help at the same time.',
      concepts: ['charge', 'field', 'capacitor', 'dielectric', 'potential', 'potentialEnergy', 'ratio', 'insulator', 'electron'],
      figure: fig,
      stem: `With air between its plates, a capacitor can store at most $U_0$ of energy before a spark jumps across. The gap is then filled with plastic, as shown. The plastic has dielectric constant $\\kappa = ${K}$, and it can stand a field ${n} times as strong as air can. The plates do not move. What is the most energy it can store now?`,
      hint: 'How does the plastic change the capacitance? How does it change the highest voltage?',
      ...ordered(vals),
      steps: [
        { title: 'Find the new capacitance.', text: `The plastic fills the gap, so the capacitance becomes $\\kappa = ${K}$ times as large.`, figure: fig },
        { title: 'Find the highest voltage.', text: `$V = Ed$ with the same gap $d$. The field can be ${n} times as strong, so the voltage can be ${n} times as large.`, figure: fig },
        { title: 'Put both into the energy.', text: `$U = \\frac{1}{2}CV^2$ becomes $(${K})(${n})^2 = ${R}$ times as large, so the most it can store is $${R}U_0$.`, figure: null },
      ],
      mistakes: [
        { id: 'square-lost', text: '**Square the voltage change.** It counts twice.' },
        { id: 'ignore-change', text: '**Use both facts.** The capacitance and the limit both change.' },
      ],
      more: 'Why a spark jumps: a very strong field rips electrons off the atoms, and the insulator suddenly lets charge through. **Limiting case:** a plastic that is just like air, with both numbers equal to 1, changes nothing. **Units check:** (F)(V²) = J.',
    };
  },
};

// ---- two charged capacitors joined + to − ----
const OPP = [[4, 12, 2, 6], [8, 10, 2, 5], [6, 10, 2, 6], [3, 12, 1, 8], [9, 12, 3, 4], [5, 20, 3, 4]];
const oppVals = (p) => { const [a, x, b, y] = OPP[p.k], s = a + b; return { R: (a * x - b * y) / s, add: (a * x + b * y) / s, one: (a * x) / s, avg: (x + y) / 2, diff: (x - y) / 2 }; };
const opposite = {
  ...base('em-l10-opposite', 10, 10, 'Joining two charged capacitors backward', 3, 'number'),
  gold: { k: 0, alt: 'avg' },
  params: (r) => ({ k: Math.floor(r() * OPP.length), alt: r() < 0.5 ? 'avg' : 'diff' }),
  valid: (p) => { const v = oppVals(p); return distinct([v.R, v.add, v.one, v[p.alt]]); },
  solve: (p) => oppVals(p).R,
  traps: (p) => { const v = oppVals(p); return { 'drop-sign': [v.add], 'one-source': [v.one], 'equal-split': [v[p.alt]] }; },
  make(p) {
    const [a, x, b, y] = OPP[p.k], v = oppVals(p), q1 = a * x, q2 = b * y, T = (z) => `$${f3(z)}$ V`, uF = '\\ \\mu\\text{F}', uC = '\\ \\mu\\text{C}';
    const fig = { kind: 'cap-circuit', params: { layout: 'parallel', battery: false, labels: ['C_1', 'C_2'], marks: true }, alt: 'Capacitors C1 and C2 joined at top and bottom. The top plate of C1 is positive and the top plate of C2 is negative.' };
    const vals = [
      ch(T(v.R), v.R, null, 'Joined backward, the charges partly cancel, and what is left spreads over both.',
        `Right. The charges are $${f3(q1)}${uC}$ and $${f3(q2)}${uC}$. Joined plus to minus, they leave $${f3(q1 - q2)}${uC}$. Spread over $${a + b}${uF}$, that gives $${f3(v.R)}$ V.`,
        'The capacitor with more charge wins. Both end up with the same voltage, in the direction that $C_1$ had at the start.'),
      ch(T(v.add), v.add, 'drop-sign', 'This adds the charges, which is right only if plus is joined to plus.',
        `This adds $${f3(q1)} + ${f3(q2)}${uC}$. Here a positive plate is joined to a negative one, so the charges cancel in part. Only $${f3(q1 - q2)}${uC}$ is left, which gives $${f3(v.R)}$ V.`,
        'Mark a plus or minus on each plate before you connect them. Then add the charges on the plates that are joined.'),
      ch(T(v.one), v.one, 'one-source', 'This forgets that the second capacitor was charged too.',
        `This spreads only the $${f3(q1)}${uC}$ from $C_1$. The other capacitor started with $${f3(q2)}${uC}$ of its own, joined backward, so it cancels some. The voltage is $${f3(v.R)}$ V.`,
        'This would be right for an uncharged second capacitor. Read how each one starts.'),
      ch(T(v[p.alt]), v[p.alt], 'equal-split', p.alt === 'avg' ? 'Voltages do not average; the charge decides where they end up.' : 'Halving the difference of the voltages ignores that the capacitors are different sizes.',
        `This takes half of the ${p.alt === 'avg' ? 'sum' : 'difference'} of the two voltages. Voltage is not what gets shared. Combine the charges, $${f3(q1 - q2)}${uC}$, then divide by $${a + b}${uF}$ to get $${f3(v.R)}$ V.`,
        'Voltage is like water level. Where it settles depends on how wide each tank is, not just on the two levels.'),
    ];
    return {
      idea: 'Charge is what gets shared. Joined plus to minus, the charges cancel in part, and the rest spreads over both.',
      simple: 'You have twelve dollars and your friend owes four. Put it together and you have eight. Then the two of you share what is left.',
      concepts: ['charge', 'capacitor', 'potential', 'combining', 'conservation'],
      figure: fig,
      stem: `Capacitor $C_1 = ${a}${uF}$ is charged to $${x}$ V, and $C_2 = ${b}${uF}$ is charged to $${y}$ V. The batteries are removed. The two are then joined so that the positive plate of each touches the negative plate of the other, as shown. What is the final voltage across them?`,
      hint: 'Find each charge first. What happens when plus meets minus?',
      ...ordered(vals),
      steps: [
        { title: 'Find each charge.', text: `$Q_1 = (${a})(${x}) = ${f3(q1)}${uC}$ and $Q_2 = (${b})(${y}) = ${f3(q2)}${uC}$.`, figure: fig },
        { title: 'Find what is left.', text: `Plus is joined to minus, so the charges cancel in part: $${f3(q1)} - ${f3(q2)} = ${f3(q1 - q2)}${uC}$.`, figure: fig },
        { title: 'Spread it over both.', text: `They are now in parallel, with $${a} + ${b} = ${a + b}${uF}$. So $V = \\frac{${f3(q1 - q2)}}{${a + b}} = ${f3(v.R)}$ V.`, figure: null },
      ],
      mistakes: [
        { id: 'drop-sign', text: '**Plus to minus cancels.** Subtract the charges.' },
        { id: 'equal-split', text: '**Do not average the voltages.** Share the charge.' },
      ],
      more: 'Why charge is the thing to track: the joined plates are cut off from everything else, so their total charge cannot change. **Limiting case:** if the two charges were equal, they would cancel fully and the voltage would be zero. **Units check:** μC/μF = V.',
    };
  },
};

export const LESSON2 = [corner, deflect, midpoint, stopping, drop];
export const LESSON9 = [qvGraph, gapEnergy, cable, fieldEnergy, metalGap];
export const LESSON10 = [energyLeft, insert, branch, breakdown, opposite];
