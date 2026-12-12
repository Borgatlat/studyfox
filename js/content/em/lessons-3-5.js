// More original practice questions for lessons 3 (rods, rings, arcs), 4 (flux and Gauss's law) and 5 (Gauss's law for
// cylinders, balls and sheets). Not twins of reference questions; ref is null. Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const f3 = (x) => String(+x.toPrecision(3));
const FR = (x) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 64; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`; }
  return f3(x);
};
const coef = (x, unit) => (Math.abs(x) < 1e-9 ? '$0$' : Math.abs(x - 1) < 1e-9 ? `$${unit}$` : Math.abs(x + 1) < 1e-9 ? `$-${unit}$` : `$${FR(x)}${unit}$`);
const distinct = (vals) => new Set(vals.map((v) => v.toFixed(6))).size === vals.length;
const ch = (text, val, mistake, short, why, more) => ({ text, val, mistake, short, why, more });
const base = (id, lesson, concept, difficulty, format) => ({ id, ref: null, lesson, unit: 8, concept, difficulty, format });

// ===============================================================================================================
// Lesson 3
// ---- field at the center of an arc ----
const ARC = { 60: 'one sixth', 90: 'a quarter', 120: 'a third', 180: 'half' };
const arcVals = (p) => { const h = (p.deg * Math.PI) / 360, R = Math.sin(h) / h; return { R, inv: 1 / R, half: R / 2 }; };
const arcCenter = {
  ...base('em-l3-arc-center', 3, 'Size of the field at the center of an arc', 3, 'symbolic'),
  gold: { deg: 180, alt: 'inverse' },
  params: (r) => ({ deg: pick(r, [60, 90, 120, 180]), alt: r() < 0.5 ? 'inverse' : 'half' }),
  solve: (p) => arcVals(p).R,
  traps: (p) => { const v = arcVals(p); return { 'scalar-add': [1], 'all-cancel': [0], ...(p.alt === 'inverse' ? { 'ratio-inverted': [v.inv] } : { 'wrong-limits': [v.half] }) }; },
  make(p) {
    const { deg } = p, v = arcVals(p), h = deg / 2, T = (x) => (x === 0 ? '$0$' : x === 1 ? '$\\frac{kQ}{R^2}$' : `$${x.toFixed(2)}\\,\\frac{kQ}{R^2}$`);
    const fig = (net) => ({ kind: 'arc', params: { degrees: deg, mid: 90, sign: '+', label: '+Q', ...(net ? { net: 270 } : {}) }, alt: `A thin arc covering ${deg} degrees of a circle, with positive charge spread evenly and point P at the center of the circle.` });
    const form = `E = \\frac{2k\\lambda}{R}\\sin ${h}°`;
    const vals = [
      ch(T(v.R), v.R, null, 'Only the part of each bit\'s field along the mirror line survives the sum.',
        `Right. The sideways parts cancel in pairs. Adding the parts along the mirror line gives $${form}$, with $\\lambda$ equal to $Q$ over the arc's length. That is $${v.R.toFixed(2)}\\frac{kQ}{R^2}$.`,
        'The shorter the arc, the closer this gets to a point charge, because all the bits push nearly the same way.'),
      ch(T(1), 1, 'scalar-add', 'This adds the sizes of all the little fields, but they point in different directions.',
        `This adds every bit's field as a plain number. The bits push in different directions, so part of each one cancels. Only $${v.R.toFixed(2)}$ of the total is left.`,
        'It is the right answer for a point charge at that distance. An arc must give less, since its pushes fight each other a little.'),
      ch(T(0), 0, 'all-cancel', 'A full ring would give zero, but an arc has nothing on the other side to cancel it.',
        `The sideways parts cancel, but the parts along the mirror line all point the same way. With only ${ARC[deg]} of a circle, nothing sits opposite to cancel them.`,
        'Cover the missing part of the circle with your hand. Those are the bits that would have done the cancelling.'),
      p.alt === 'inverse'
        ? ch(T(v.inv), v.inv, 'ratio-inverted', 'The bits partly cancel, so the field must be weaker than a point charge\'s.',
          `This is the correct fraction upside down. It is bigger than $\\frac{kQ}{R^2}$, which is the most you could get if every bit pushed the same way. The right fraction is $${v.R.toFixed(2)}$.`,
          'Use the point charge as a ceiling. No arrangement at distance R can beat it, so any larger answer is wrong.')
        : ch(T(v.half), v.half, 'wrong-limits', 'This adds up only one side of the arc; the other side pushes just as much.',
          `This integral runs from 0 to ${h}° and stops, which covers half of the arc. The angles run from −${h}° to +${h}°, so the result doubles to $${v.R.toFixed(2)}\\frac{kQ}{R^2}$.`,
          'You may use the mirror symmetry to do half the integral, but then remember to multiply by two.'),
    ];
    return {
      idea: 'At the center of an arc, sideways parts cancel in pairs. Add only the parts along the mirror line.',
      simple: 'A curved row of friends all push you from the front. Side pushes cancel. The forward pushes add up, but not at full strength.',
      concepts: ['charge', 'field', 'symmetry', 'integral', 'chargeDensity', 'vector'],
      figure: fig(),
      stem: `Charge $+Q$ is spread evenly along a thin arc that covers $${deg}°$ of a circle. The circle has radius $R$ and its center is point P, as shown. What is the size of the electric field at P?`,
      hint: 'Each bit is a distance R away. Which part of its field survives?',
      ...ordered(vals),
      steps: [
        { title: 'Find what survives.', text: 'Pair each bit with its mirror image. The sideways parts cancel and only $dE\\cos\\theta$ is left.', figure: fig() },
        { title: 'Add up the bits.', text: `A bit of angle $d\\theta$ holds $\\lambda R\\,d\\theta$. So $E = \\int_{-${h}°}^{${h}°} \\frac{k\\lambda R\\cos\\theta\\,d\\theta}{R^2} = \\frac{2k\\lambda}{R}\\sin ${h}°$.`, figure: fig(true) },
        { title: 'Put in the charge per length.', text: `The arc's length is $\\frac{${deg}}{360}(2\\pi R)$, so $\\lambda = \\frac{${360 / deg}Q}{2\\pi R}$ and $E = ${v.R.toFixed(2)}\\frac{kQ}{R^2}$.`, figure: null },
      ],
      mistakes: [
        { id: 'scalar-add', text: '**Directions matter.** Add only the parts along the mirror line.' },
        { id: 'all-cancel', text: '**An arc is not a ring.** Nothing sits opposite to cancel it.' },
      ],
      more: 'Why the sine appears: the integral of $\\cos\\theta$ is $\\sin\\theta$. **Limiting cases:** a tiny arc gives $\\frac{kQ}{R^2}$, a point charge; a full circle gives $\\sin 180° = 0$. **Units check:** $\\frac{kQ}{R^2}$ is in N/C.',
    };
  },
};

// ---- where a ring's field is strongest ----
const ringMax = {
  ...base('em-l3-ring-max', 3, 'Where the field of a ring is strongest', 3, 'number'),
  gold: { R: 10, alt: 'center' },
  params: (r) => ({ R: pick(r, [6, 10, 14, 20, 30]), alt: r() < 0.5 ? 'center' : 'power' }),
  solve: (p) => p.R / Math.SQRT2,
  traps: (p) => ({ 'skip-root': [p.R / 2], 'ratio-inverted': [p.R * Math.SQRT2], ...(p.alt === 'center' ? { 'closest-strongest': [0] } : { 'wrong-exponent': [p.R] }) }),
  make(p) {
    const { R } = p, A = R / Math.SQRT2, T = (x) => `$${f3(x)}$ cm`;
    const fig = { kind: 'ring', params: { at: 'far', x: 'x' }, alt: 'A charged ring of radius R seen edge-on, with point P on its axis a distance x from its center.' };
    const g = { kind: 'graph', params: { x: 'x', y: 'E', points: Array.from({ length: 50 }, (_, i) => { const t = (i / 49) * 4; return [t, t / (t * t + 1) ** 1.5]; }), marks: [[1 / Math.SQRT2, 0.3849, 'peak']] }, alt: 'The field is zero at the center of the ring, rises to a peak, then falls off with distance.' };
    const vals = [
      ch(T(A), A, null, 'Set the derivative of the field to zero and solve for the distance.',
        `Right. $\\frac{dE}{dx} = 0$ gives $x^2 + R^2 = 3x^2$, so $x = \\frac{R}{\\sqrt{2}} = \\frac{${R}}{\\sqrt{2}} = ${f3(A)}$ cm.`,
        'Two effects compete. Moving away lines up the little fields better, but it also makes each one weaker. They trade places at the peak.'),
      ch(T(R / 2), R / 2, 'skip-root', 'The equation gives the distance squared, so a square root is still needed.',
        `The condition is $x^2 = \\frac{R^2}{2}$. Taking the root gives $x = \\frac{R}{\\sqrt{2}} = ${f3(A)}$ cm. This answer halves $R$ without taking the root of the 2.`,
        'Put it back in to check: x² + R² should equal 3x². With half the radius the two sides do not match.'),
      ch(T(R * Math.SQRT2), R * Math.SQRT2, 'ratio-inverted', 'The root of two divides the radius; it does not multiply it.',
        `From $2x^2 = R^2$, dividing by 2 makes $x$ smaller than $R$: $x = \\frac{R}{\\sqrt{2}} = ${f3(A)}$ cm. This answer multiplies instead.`,
        'A quick test: at the peak, the point is a bit closer to the center than the ring\'s edge is.'),
      p.alt === 'center'
        ? ch(T(0), 0, 'closest-strongest', 'The center is closest to the charge, but there every push has an equal one against it.',
          'At the center, each bit of the ring is cancelled by the bit across from it, so the field is zero there. That is the weakest point near the ring, not the strongest.',
          'Being close makes each little field big. It does not stop them from cancelling each other.')
        : ch(T(R), R, 'wrong-exponent', 'This comes from a field formula with the wrong power of distance on the bottom.',
          `This is the peak of $\\frac{x}{x^2 + R^2}$, which leaves out part of the distance. The field is $\\frac{kQx}{(x^2 + R^2)^{3/2}}$, and its peak is at $${f3(A)}$ cm.`,
          'One factor is from one over distance squared. The extra one half power is from the cosine, which is x over the slanted distance.'),
    ];
    return {
      idea: 'A ring\'s field is zero at its center and zero far away, so it peaks in between. Calculus finds where.',
      simple: 'Sit too close to the middle of a ring of fans and the winds cancel. Sit too far and they are weak. Somewhere between is the windiest spot.',
      concepts: ['charge', 'field', 'symmetry', 'slope', 'ratio'],
      figure: fig,
      stem: `A thin ring of radius $R = ${R}$ cm carries positive charge spread evenly. On its axis, a distance $x$ from the center, the field at point P is $E = \\frac{kQx}{(x^2 + R^2)^{3/2}}$, as shown. At what distance $x$ is the field strongest?`,
      hint: 'At the strongest point, dE/dx = 0.',
      ...ordered(vals),
      steps: [
        { title: 'Take the derivative.', text: '$\\frac{dE}{dx} = kQ\\,\\frac{(x^2 + R^2) - 3x^2}{(x^2 + R^2)^{5/2}}$.', figure: fig },
        { title: 'Set it to zero.', text: 'The top must be zero: $x^2 + R^2 = 3x^2$, so $x^2 = \\frac{R^2}{2}$.', figure: g },
        { title: 'Solve for the distance.', text: `$x = \\frac{R}{\\sqrt{2}} = \\frac{${R}}{\\sqrt{2}} = ${f3(A)}$ cm.`, figure: null },
      ],
      mistakes: [
        { id: 'closest-strongest', text: '**The center has zero field.** Opposite bits cancel there.' },
        { id: 'skip-root', text: '**Take the root.** The equation gives x².' },
      ],
      more: 'Why there has to be a peak: the field is zero at the center and fades to zero far away, so it must rise and then fall. **Check:** the top of the derivative is positive for small $x$ and negative for large $x$, so this is a maximum. **Units check:** cm in, cm out.',
    };
  },
};

// ---- rod, point on its perpendicular bisector ----
const BIS = [[0.3, 0.4, 0.5], [0.4, 0.3, 0.5], [0.6, 0.8, 1], [0.8, 0.6, 1], [0.5, 1.2, 1.3]];
const bisVals = (p) => { const [d, , h] = BIS[p.k], c = 9 * p.Q; return { R: c / (d * h), mid: c / d ** 2, end: c / h ** 2, two: (2 * c) / (d * h) }; };
const bisector = {
  ...base('em-l3-bisector', 3, 'Field beside the middle of a charged rod', 3, 'number'),
  gold: { k: 0, Q: 2, alt: 'zero' },
  params: (r) => ({ k: Math.floor(r() * BIS.length), Q: pick(r, [2, 4, 5, 10]), alt: r() < 0.5 ? 'zero' : 'double' }),
  solve: (p) => bisVals(p).R,
  traps: (p) => { const v = bisVals(p); return { 'same-distance': [v.mid, v.end], ...(p.alt === 'zero' ? { 'all-cancel': [0] } : { 'fixed-density': [v.two] }) }; },
  make(p) {
    const [d, half, h] = BIS[p.k], { Q } = p, v = bisVals(p), T = (x) => (x === 0 ? '$0$' : `$${f3(x)}$ N/C`);
    const fig = (x = {}) => ({ kind: 'rod-bisector', params: x, alt: 'An upright charged rod of length L, with point P a distance d straight out from its middle.' });
    const calc = `\\frac{kQ}{d\\sqrt{d^2 + (L/2)^2}} = \\frac{(9.0 \\times 10^9)(${Q} \\times 10^{-9})}{(${d})(${h})}`;
    const vals = [
      ch(T(v.R), v.R, null, 'Matching bits above and below the middle cancel up and down, and the outward parts add.',
        `Right. The up and down parts cancel in pairs. The outward parts add to $E = ${calc} = ${f3(v.R)}$ N/C.`,
        'The answer lies between two simple guesses: all the charge at the middle (too strong) and all of it at the ends (too weak).'),
      ch(T(v.mid), v.mid, 'same-distance', 'This squeezes the whole rod into a point at its middle, which is the closest spot.',
        `This uses $\\frac{kQ}{d^2}$, as if every bit were at the middle. Most of the rod is farther than ${d} m and pushes at a slant, so the real field is weaker: ${f3(v.R)} N/C.`,
        'This shortcut gets good only when the point is much farther away than the rod is long.'),
      ch(T(v.end), v.end, 'same-distance', 'This puts every bit at the far ends of the rod, which is the longest distance.',
        `This uses $${h}$ m, the distance to the ends, for all of the charge. Bits near the middle are closer and push harder, so the real field is stronger: ${f3(v.R)} N/C.`,
        'Every bit has its own distance. That is the reason you need an integral here.'),
      p.alt === 'zero'
        ? ch(T(0), 0, 'all-cancel', 'Only the up and down parts cancel; every bit also pushes outward.',
          'The top half pushes P down and out, and the bottom half pushes it up and out. Up and down cancel, but both push outward, so those parts add.',
          'Zero field at this distance would need charge on both sides of P. All of this rod is on one side.')
        : ch(T(v.two), v.two, 'fixed-density', 'This gives each half of the rod the full charge; each half has only half of it.',
          `This counts the top half and the bottom half as charge $Q$ each, for a total of $2Q$. Each half holds $\\frac{Q}{2}$, so the field is ${f3(v.R)} N/C.`,
          'Using symmetry to do half the integral is smart. Just give that half only its own share of the charge.'),
    ];
    return {
      idea: 'Beside the middle of a rod, matching bits cancel along the rod. Add only the parts that point straight out.',
      simple: 'Many kids in a line push you from one side. Kids at the top push a little down. Kids at the bottom push a little up. Together they push you straight out.',
      concepts: ['charge', 'field', 'symmetry', 'integral', 'vector'],
      figure: fig(),
      stem: `A thin rod of length $L = ${f3(2 * half)}$ m carries $+${Q}$ nC spread evenly. Point P is a distance $d = ${d}$ m straight out from the middle of the rod, as shown. What is the size of the electric field at P? ($k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$, and $\\int \\frac{dy}{(d^2 + y^2)^{3/2}} = \\frac{y}{d^2\\sqrt{d^2 + y^2}}$)`,
      hint: 'Keep only the part of each bit\'s field that points straight out from the rod.',
      ...ordered(vals),
      steps: [
        { title: 'Use the mirror image.', text: 'Each bit above the middle has a twin below. Their parts along the rod cancel, and their outward parts add.', figure: fig({ pieces: true }) },
        { title: 'Add the outward parts.', text: '$E = \\int \\frac{k\\lambda\\,dy}{d^2 + y^2}\\cdot\\frac{d}{\\sqrt{d^2 + y^2}} = \\frac{kQ}{d\\sqrt{d^2 + (L/2)^2}}$.', figure: fig() },
        { title: 'Put in the numbers.', text: `$\\sqrt{${d}^2 + ${half}^2} = ${h}$ m, so $E = ${calc} = ${f3(v.R)}$ N/C.`, figure: null },
      ],
      mistakes: [
        { id: 'same-distance', text: '**Every bit has its own distance.** One distance for all is a guess.' },
        { id: p.alt === 'zero' ? 'all-cancel' : 'fixed-density', text: p.alt === 'zero' ? '**Only the parts along the rod cancel.** The outward parts add.' : '**Half the rod holds half the charge.** Do not count it twice.' },
      ],
      more: 'Why $\\frac{d}{\\sqrt{d^2 + y^2}}$: it is the cosine of the slant, the share of each push that points straight out. **Limiting cases:** far away $E \\to \\frac{kQ}{d^2}$, a point charge; for a very long rod $E \\to \\frac{2k\\lambda}{d}$. **Units check:** (N·m²/C²)(C)/m² = N/C.',
    };
  },
};

// ---- total charge from a changing charge per length ----
const LAM = [[3, 1], [4, 1], [0.5, 1], [2, 3], [0.5, 2]]; // [L in m, n] with λ = αxⁿ
const lamVals = (p) => { const [L, n] = LAM[p.k], a = p.a; return { R: (a * L ** (n + 1)) / (n + 1), box: a * L ** (n + 1), end: a * L ** n, der: n * a * L ** (n - 1) }; };
const totalCharge = {
  ...base('em-l3-total-charge', 3, 'Total charge from a changing charge per length', 2, 'number'),
  gold: { k: 0, a: 4 },
  params: (r) => ({ k: Math.floor(r() * LAM.length), a: pick(r, [2, 4, 6, 12]) }),
  solve: (p) => lamVals(p).R,
  traps: (p) => { const v = lamVals(p); return { 'assume-uniform': [v.box], 'fixed-density': [v.end], 'slope-not-sum': [v.der] }; },
  make(p) {
    const [L, n] = LAM[p.k], { a } = p, v = lamVals(p), T = (x) => `$${f3(x)}$ nC`, xn = n === 1 ? 'x' : `x^${n}`, Ln = n === 1 ? `${L}` : `${L}^${n}`;
    const fig = { kind: 'rod-density', params: {}, alt: 'A thin rod along the x axis from x = 0 to x = L, with charge packed more tightly toward the far end.' };
    const g = { kind: 'graph', params: { y: 'λ', x: 'x', points: Array.from({ length: 30 }, (_, i) => [i / 29, (i / 29) ** n]) }, alt: 'The charge per length grows along the rod; the area under the curve is the total charge.' };
    const sum = `\\int_0^{${L}} ${a}${xn}\\,dx = \\frac{${a}(${L})^${n + 1}}{${n + 1}}`;
    const vals = [
      ch(T(v.R), v.R, null, 'Add up the small charges along the rod, which is an integral.',
        `Right. A piece of width $dx$ holds $dq = \\lambda\\,dx$. Adding them all: $Q = ${sum} = ${f3(v.R)}$ nC.`,
        'The total charge is the area under the graph of charge per length. An integral is exactly that area.'),
      ch(T(v.box), v.box, 'assume-uniform', 'This treats the whole rod as if it were as crowded as its far end.',
        `This multiplies the charge per length at the far end, $${a}(${Ln})$ nC/m, by the full length. The rod is less crowded everywhere else, so the total is only ${f3(v.R)} nC.`,
        'Multiplying works only if the charge is spread evenly. On the graph it is the box around the curve, not the area under it.'),
      ch(T(v.end), v.end, 'fixed-density', 'This is the charge per length at the far end, not a total charge.',
        `$${a}(${Ln}) = ${f3(v.end)}$ is the value of $\\lambda$ at $x = ${L}$ m, in nC/m. It says how crowded one spot is. Adding up the whole rod gives ${f3(v.R)} nC.`,
        'Units catch it: a charge per length is in nC/m, but a total charge must be in nC.'),
      ch(T(v.der), v.der, 'slope-not-sum', 'This takes a derivative, but a total needs the opposite: an integral.',
        `This is the slope of $\\lambda$ at the far end, which says how fast the crowding changes. To get a total, add up the pieces: $Q = ${f3(v.R)}$ nC.`,
        'Ask what you want. A rate of change needs a derivative; a total needs an integral.'),
    ];
    return {
      idea: 'When charge is spread unevenly, cut the rod into small pieces and add up the charge on each one.',
      simple: 'Jam is spread thin at one end of the toast and thick at the other. You cannot use the thick end for all of it. Add up the jam bite by bite.',
      concepts: ['charge', 'integral', 'chargeDensity', 'slope'],
      figure: fig,
      stem: `A thin rod lies on the x axis from $x = 0$ to $x = L$, where $L = ${L}$ m. Its charge per length grows along the rod as $\\lambda = ${a}${xn}$, with $x$ in meters and $\\lambda$ in nC/m, as shown. What is the total charge on the rod?`,
      hint: 'A piece of width dx holds charge λ dx. Add up all the pieces.',
      ...ordered(vals),
      steps: [
        { title: 'Find the charge on one piece.', text: `A piece of width $dx$ at position $x$ holds $dq = \\lambda\\,dx = ${a}${xn}\\,dx$.`, figure: fig },
        { title: 'Add up the pieces.', text: `$Q = ${sum}$.`, figure: g },
        { title: 'Work it out.', text: `$Q = ${f3(v.R)}$ nC.`, figure: null },
      ],
      mistakes: [
        { id: 'assume-uniform', text: '**Length times density needs even charge.** Otherwise use an integral.' },
        { id: 'slope-not-sum', text: '**A total is an integral.** A derivative gives a rate.' },
      ],
      more: `Why the answer is $\\frac{1}{${n + 1}}$ of the box: the area under $${xn}$ is that fraction of the rectangle around it. **Limiting case:** a rod of no length has no charge. **Units check:** (nC/m)(m) = nC.`,
    };
  },
};

// ---- a ring with a small gap ----
const gapE = (p) => (9 * p.l * p.s) / p.R ** 2 / 100 * 10000; // λ in nC/m, s and R in cm → N/C
const gapRing = {
  ...base('em-l3-gap', 3, 'Field at the center of a ring with a gap', 3, 'number and direction'),
  gold: { l: 5, s: 2, R: 10, pos: true },
  params: (r) => ({ l: pick(r, [2, 4, 5, 8]), s: pick(r, [1, 2]), R: pick(r, [10, 20]), pos: r() < 0.5 }),
  solve: (p) => `${f3(gapE(p))}|${p.pos ? 'toward' : 'away'}`,
  traps: (p) => { const t = p.pos ? 'toward' : 'away', o = p.pos ? 'away' : 'toward'; return { 'attract-repel': [`${f3(gapE(p))}|${o}`], 'all-cancel': ['0'], 'scalar-add': [`${f3((2 * Math.PI * 9 * p.l) / (p.R / 100))}|${t}`] }; },
  make(p) {
    const { l, s, R, pos } = p, E = gapE(p), big = (2 * Math.PI * 9 * l) / (R / 100), t = pos ? 'toward' : 'away', o = pos ? 'away' : 'toward';
    const W = (x, d) => `$${f3(x)}$ N/C, ${d === 'toward' ? 'toward the gap' : 'away from the gap'}`, sg = pos ? '+' : '-', kind = pos ? 'positive' : 'negative';
    const fig = (x = {}) => ({ kind: 'gap-ring', params: { sign: pos ? '+' : '−', ...x }, alt: `A thin ${kind} ring with a small gap at its right side, and point P at its center.` });
    const choices = [
      ch(W(E, t), `${f3(E)}|${t}`, null, 'Everything cancels except the bit straight across from the gap, which has no partner.',
        `Right. Each bit is cancelled by the one across from it, except the bit facing the gap. It acts like a point charge $\\lambda s$: $E = \\frac{k\\lambda s}{R^2} = ${f3(E)}$ N/C. ${pos ? 'Positive charge pushes away from itself, so the field points toward the gap' : 'The field points toward negative charge, so it points away from the gap'}.`,
        'This is much quicker than an integral over almost the whole ring. Look for the one piece that has no partner.'),
      ch(W(E, o), `${f3(E)}|${o}`, 'attract-repel', 'The size is right, but the leftover charge is across from the gap, so the direction flips.',
        `The size is right. The bit with no partner is across from the gap, and it is ${kind}. ${pos ? 'Its field points away from it, toward the gap' : 'Its field points toward it, away from the gap'}.`,
        'Find the leftover charge first. Then use the rule: fields point away from positive charge and toward negative charge.'),
      ch('$0$', '0', 'all-cancel', 'A full ring gives zero, but the gap leaves one bit with nothing to cancel it.',
        'A complete ring gives zero at its center because every bit has a partner across from it. The gap removes one partner, so one bit\'s field is left over.',
        'A full ring is the gap ring plus the missing piece. If the total is zero, those two fields must be equal and opposite.'),
      ch(W(big, t), `${f3(big)}|${t}`, 'scalar-add', 'This adds the size of every bit\'s field, but almost all of them cancel.',
        `This adds up the whole ring as plain numbers, $\\frac{k\\lambda(2\\pi R)}{R^2}$. Bits across from each other push opposite ways and cancel, leaving only one small bit: ${f3(E)} N/C.`,
        'It is the field the ring\'s charge would make if it were all squeezed into one spot. Spread in a circle, it fights itself.'),
    ];
    return {
      idea: 'In a ring, opposite bits cancel. With a small gap, only the bit across from the gap is left.',
      simple: 'Kids stand in a circle and all push a ball in the middle. It stays still. One kid leaves, and the kid across from the empty spot wins.',
      concepts: ['charge', 'field', 'symmetry', 'chargeDensity', 'integral'],
      figure: fig(),
      stem: `A thin ring of radius $R = ${R}$ cm has charge per length $\\lambda = ${sg}${l}$ nC/m, except for a small gap of width $s = ${s}$ cm, as shown. What is the electric field at the center, point P? ($k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$)`,
      hint: 'Match each bit with the one straight across. Which bit has no partner?',
      choices, answer: 0,
      steps: [
        { title: 'Cancel in pairs.', text: 'Bits straight across from each other make equal and opposite fields at P, so they cancel.', figure: fig() },
        { title: 'Find the bit with no partner.', text: `Across from the gap sits a bit of length $s$ with charge $\\lambda s = ${sg}${f3((l * s) / 100)}$ nC.`, figure: fig({ net: t, mark: true }) },
        { title: 'Treat it as a point charge.', text: `$E = \\frac{k|\\lambda| s}{R^2} = \\frac{(9.0 \\times 10^9)(${f3((l * s) / 100)} \\times 10^{-9})}{(${R / 100})^2} = ${f3(E)}$ N/C, ${t === 'toward' ? 'toward the gap' : 'away from the gap'}.`, figure: null },
      ],
      mistakes: [
        { id: 'all-cancel', text: '**A gap breaks the pattern.** One bit has no partner.' },
        { id: 'attract-repel', text: '**Look across from the gap.** That is where the leftover charge is.' },
      ],
      more: 'Another way to see it: gap ring = full ring + a small piece of opposite charge in the gap (superposition). The full ring gives zero, so only the small piece counts. **Limiting case:** shrink the gap to nothing and the field goes to zero. **Units check:** (N·m²/C²)(C)/m² = N/C.',
    };
  },
};

// ===============================================================================================================
// Lesson 4
// ---- net flux through a cube when the field changes with x ----
const boxVals = (p) => { const s2 = p.s ** 2, g = p.up ? 1 : -1; return { R: g * p.a * p.s ** 3, one: g * p.a * (p.d + p.s) * s2, sum: g * p.a * (2 * p.d + p.s) * s2 }; };
const boxFlux = {
  ...base('em-l4-changing-field', 4, 'Net flux when the field changes with position', 2, 'number with sign'),
  gold: { a: 20, s: 2, d: 1, up: true },
  params: (r) => ({ a: pick(r, [10, 20, 30, 50]), s: pick(r, [1, 2]), d: pick(r, [1, 2, 3]), up: r() < 0.5 }),
  solve: (p) => boxVals(p).R,
  traps: (p) => { const v = boxVals(p); return { 'one-face': [v.one], 'drop-sign': [v.sum], 'closed-zero': [0] }; },
  make(p) {
    const { a, s, d, up } = p, v = boxVals(p), T = (x) => (x === 0 ? '$0$' : `$${x > 0 ? '+' : ''}${f3(x)}\\ \\text{N·m}^2/\\text{C}$`), sg = up ? '' : '-';
    const E1 = a * d, E2 = a * (d + s), A = s * s, fig = { kind: 'flux-box', params: { up }, alt: `A cube of side s in a field along the x axis. The field points ${up ? 'right' : 'left'} and is stronger at the right face than at the left face.` };
    const vals = [
      ch(T(v.R), v.R, null, 'Field that leaves counts as plus, field that enters counts as minus, and the two faces differ.',
        `Right. At the right face $|E| = ${E2}$ N/C and at the left face $|E| = ${E1}$ N/C. ${up ? 'Field leaves on the right and enters on the left' : 'Field enters on the right and leaves on the left'}, so the net is $${up ? `(${E2} - ${E1})` : `(${E1} - ${E2})`}(${A}) = ${f3(v.R)}$.`,
        `The net flux is ${up ? 'positive, so there must be positive' : 'negative, so there must be negative'} charge inside the cube. Gauss's law tells you how much.`),
      ch(T(v.one), v.one, 'one-face', 'This is the flux through the right face only; the left face counts too.',
        `This uses only the right face, $${up ? '' : '-'}(${E2})(${A})$. The left face carries $${up ? '-' : '+'}(${E1})(${A})$. Adding both gives $${f3(v.R)}$.`,
        'Go around the box and write one flux for every face. Only the four faces along the field give zero.'),
      ch(T(v.sum), v.sum, 'drop-sign', 'This adds both faces with the same sign, but field enters one and leaves the other.',
        `This adds the two sizes. Field goes in through one face and out through the other, so their signs are opposite: the net is $${f3(v.R)}$.`,
        'The outward direction is right on the right face and left on the left face. The field points one way, so one of them is negative.'),
      ch(T(0), 0, 'closed-zero', 'In and out would match only if the field were the same at both faces.',
        `The field is not uniform: it is ${E1} N/C at one face and ${E2} N/C at the other. In and out do not match, so the net flux is $${f3(v.R)}$.`,
        'Zero net flux means no net charge inside. A field that grows along its own direction has to start on some charge.'),
    ];
    return {
      idea: 'Net flux is what leaves minus what enters. If the field is stronger on one side, the two do not cancel.',
      simple: 'Count people going into a store and people coming out. If more come out than went in, some were already inside. Flux works the same way.',
      concepts: ['field', 'flux', 'gauss', 'charge'],
      figure: fig,
      stem: `The electric field in a region points along the x axis and is given by $E_x = ${sg}${a}x$, with $x$ in meters and $E_x$ in N/C. A cube of side $s = ${s}$ m has its left face at $x = ${d}$ m, as shown. What is the net electric flux out of the cube?`,
      hint: 'Only two faces matter. Find the field at each one, and which way is out.',
      ...ordered(vals),
      steps: [
        { title: 'Find which faces count.', text: 'The field runs along the top, bottom, front and back faces, so their flux is zero. Only the left and right faces count.', figure: fig },
        { title: 'Find the flux through each.', text: `Each has area ${A} m². Right, at $x = ${d + s}$ m: $${up ? '+' : '-'}(${E2})(${A}) = ${up ? '+' : '-'}${E2 * A}$. Left, at $x = ${d}$ m: $${up ? '-' : '+'}(${E1})(${A}) = ${up ? '-' : '+'}${E1 * A}$.`, figure: fig },
        { title: 'Add them.', text: `$\\Phi = ${up ? `${E2 * A} - ${E1 * A}` : `-${E2 * A} + ${E1 * A}`} = ${f3(v.R)}\\ \\text{N·m}^2/\\text{C}$.`, figure: null },
      ],
      mistakes: [
        { id: 'drop-sign', text: '**In is minus, out is plus.** One face of each here.' },
        { id: 'one-face', text: '**Count every face.** The left face matters too.' },
      ],
      more: `The charge inside is $q = \\varepsilon_0\\Phi = ${f3(8.85 * v.R)} \\times 10^{-12}$ C. **Limiting case:** in a uniform field the two faces cancel and the net flux is zero, wherever the cube is. **Units check:** (N/C)(m²) = N·m²/C.`,
    };
  },
};

// ---- flux through a dome or cone in a uniform field ----
const DOME = { dome: [2, 'half of a hollow ball', 'dome'], cone2: [2, 'a cone with slanted side $2R$', 'cone'], cone3: [3, 'a cone with slanted side $3R$', 'cone'] };
const domeFlux = {
  ...base('em-l4-dome', 4, 'Flux through a curved surface', 2, 'symbolic'),
  gold: { shape: 'dome', right: true },
  params: (r) => ({ shape: pick(r, ['dome', 'cone2', 'cone3']), right: r() < 0.5 }),
  solve: (p) => (p.right ? 1 : -1),
  traps: (p) => { const g = p.right ? 1 : -1; return { 'curved-area': [g * DOME[p.shape][0]], 'closed-zero': [0], 'flux-sign': [-g] }; },
  make(p) {
    const [n, words, kind] = DOME[p.shape], g = p.right ? 1 : -1, T = (x) => coef(x, '\\pi R^2E'), dir = p.right ? 'right' : 'left';
    const fig = (cap) => ({ kind: 'dome', params: { shape: kind, dir, cap }, alt: `A ${kind} with an open circular end of radius R on its left side, in a uniform field E pointing to the ${dir}.` });
    const vals = [
      ch(T(g), g, null, 'Every field line through the curved part also crosses the flat circle at its open end.',
        `Right. Close the ${kind} with a flat circle. No charge is inside, so the total flux is zero, and the curved part must carry what the circle carries: $\\pi R^2E$. The field ${p.right ? 'leaves through the curved part, so it is positive' : 'enters through the curved part, so it is negative'}.`,
        'The shape of the curved part never matters. A dome, a cone or a floppy bag with the same rim all have the same flux.'),
      ch(T(g * n), g * n, 'curved-area', 'The field is slanted against most of the curved surface, so you cannot use its whole area.',
        `This multiplies $E$ by the full curved area, $${n}\\pi R^2$. That works only where the field meets the surface head-on. Counting lines through the flat circle gives $\\pi R^2E$.`,
        'What counts is the shadow the surface casts along the field. Here that shadow is a circle of radius R.'),
      ch(T(0), 0, 'closed-zero', 'Zero is for the closed shape; this surface is only the curved part.',
        'A closed surface with no charge inside has zero total flux. Here the flat end is left out, so the curved part alone carries a flux equal and opposite to that of the flat circle.',
        'Always check if the surface is closed before using the zero rule. An open bowl is not closed.'),
      ch(T(-g), -g, 'flux-sign', 'The size is right, but the sign depends on whether the field goes in or out.',
        `The size is right. With the outside as the positive direction, the field pointing ${dir} ${p.right ? 'goes out through the curved part, so the flux is positive' : 'comes in through the curved part, so the flux is negative'}.`,
        'Draw one field line and follow it through. If it passes from inside to outside, count it as plus.'),
    ];
    return {
      idea: 'With no charge inside, the flux through a curved cap equals the flux through the flat opening it covers.',
      simple: 'Water flows through a round hoop into a net. All the water that passes the hoop passes the net. The net\'s shape does not matter.',
      concepts: ['field', 'flux', 'gauss', 'fieldLine', 'charge'],
      figure: fig(false),
      stem: `A surface has the shape of ${words}. Its open end is a circle of radius $R$, and it sits in a uniform electric field $E$ pointing ${dir}, along its axis, as shown. Taking outward as positive, what is the flux through the curved surface? No charge is inside.`,
      hint: 'Imagine closing the open end with a flat circle. What is the total flux then?',
      ...ordered(vals),
      steps: [
        { title: 'Close the surface.', text: 'Add a flat circle of radius $R$ over the open end. Now the surface is closed.', figure: fig(true) },
        { title: 'Use Gauss\'s law.', text: 'No charge is inside, so the total is zero: $\\Phi_{curved} + \\Phi_{flat} = 0$.', figure: fig(true) },
        { title: 'Find the flat part.', text: `The field ${p.right ? 'enters' : 'leaves'} through the flat circle: $\\Phi_{flat} = ${p.right ? '-' : '+'}\\pi R^2E$. So $\\Phi_{curved} = ${p.right ? '+' : '-'}\\pi R^2E$.`, figure: null },
      ],
      mistakes: [
        { id: 'curved-area', text: '**Do not use the whole curved area.** Use the flat opening.' },
        { id: 'flux-sign', text: '**Out is plus, in is minus.** Follow one field line.' },
      ],
      more: 'Why the shape cannot matter: field lines have nowhere to start or stop inside, so each one that goes in must come out. **Limiting case:** flatten the surface until it is the circle itself and the flux has the same size. **Units check:** (m²)(N/C) = N·m²/C.',
    };
  },
};

// ---- flux and field when the sphere and the charge change ----
const sphereFlux = {
  ...base('em-l4-bigger-sphere', 4, 'Flux when the surface grows', 1, 'ratio'),
  gold: { m: 3, n: 2 },
  params: (r) => ({ m: pick(r, [2, 3, 5, 0.5]), n: pick(r, [2, 3]) }),
  valid: (p) => distinct([p.m, p.m / p.n ** 2, p.m * p.n ** 2, 1]),
  solve: (p) => p.m,
  traps: (p) => ({ 'flux-is-field': [p.m / p.n ** 2], 'flux-is-area': [p.m * p.n ** 2], 'ignore-change': [1] }),
  make(p) {
    const { m, n } = p, T = (x) => coef(x, '\\Phi'), w = { 2: 'doubled', 3: 'tripled', 5: 'made 5 times as large', 0.5: 'halved' }, word = { 2: 'twice', 3: 'three times' };
    const fig = (q = '+q', rx = 48) => ({ kind: 'gauss-surface', params: { rx, ry: rx, charges: [{ x: 150, y: 100, q }] }, alt: `A spherical surface S centered on a point charge ${q}.` });
    const vals = [
      ch(T(m), m, null, 'Flux through a closed surface depends only on the charge inside it.',
        `Right. $\\Phi = \\frac{q_{in}}{\\varepsilon_0}$ has no radius in it. Only the charge changed what counts, so the flux becomes $${FR(m)}$ times as large.`,
        'On a bigger sphere the field is weaker, but there is more area. The two changes cancel exactly, because one goes as 1/r² and the other as r².'),
      ch(T(m / n ** 2), m / n ** 2, 'flux-is-field', 'This is how the field at the surface changes, not the flux.',
        `The field at the surface does drop by ${n ** 2} because of the larger radius. But the area grows by ${n ** 2}, which makes up for it. The flux depends only on the charge: $${FR(m)}\\Phi$.`,
        'Field is how strong it is at one point. Flux is the total through the whole surface.'),
      ch(T(m * n ** 2), m * n ** 2, 'flux-is-area', 'A bigger surface does not catch more lines when it already surrounds the charge.',
        `The area does grow by ${n ** 2}, but the field on it weakens by the same amount. The number of lines leaving the charge is fixed, so the flux is $${FR(m)}\\Phi$.`,
        'Every line from the charge already crossed the small sphere. A bigger one cannot catch lines that were never there.'),
      ch(T(1), 1, 'ignore-change', 'The size of the surface does not matter, but the charge inside does.',
        `It is true that changing the radius does nothing. But the charge inside was ${w[m]}, and flux is proportional to it, so the flux is $${FR(m)}\\Phi$.`,
        'Check each change on its own. One of them matters here and the other does not.'),
    ];
    return {
      idea: 'Flux through a closed surface depends only on the charge inside. The size of the surface does not matter.',
      simple: 'Put a lamp inside a paper ball. All its light passes through the paper. A bigger paper ball still lets through the same light.',
      concepts: ['charge', 'flux', 'gauss', 'field', 'ratio'],
      figure: fig(),
      stem: `A spherical surface S is centered on a point charge $+q$, as shown. The electric flux through S is $\\Phi$. The charge is then ${w[m]}, and the radius of S is made ${word[n]} as large. What is the new flux through S?`,
      hint: 'Does Gauss\'s law have a radius in it?',
      ...ordered(vals),
      steps: [
        { title: 'Write Gauss\'s law.', text: '$\\Phi = \\frac{q_{in}}{\\varepsilon_0}$. The radius does not appear.', figure: fig() },
        { title: 'See why the radius drops out.', text: `The field on the surface falls by ${n ** 2} while the area grows by ${n ** 2}. Their product stays the same.`, figure: fig('+q', 78) },
        { title: 'Use the new charge.', text: `The charge inside is ${FR(m).includes('frac') ? 'half' : `${m} times`} as large, so the new flux is $${FR(m)}\\Phi$.`, figure: null },
      ],
      mistakes: [
        { id: 'flux-is-field', text: '**Flux is not field.** The field drops, the flux does not.' },
        { id: 'flux-is-area', text: '**A bigger surface is not more flux.** The charge inside decides.' },
      ],
      more: 'Why this works only for a one over r squared field: if the field fell off in any other way, the area would not make up for it. **Limiting case:** an empty surface has zero total flux at any size. **Units check:** C ÷ (C²/(N·m²)) = N·m²/C.',
    };
  },
};

// ---- find the hidden charge from the flux ----
const hiddenVals = (p) => ({ R: p.tot - p.q1, tot: p.tot, add: p.tot + p.q1, out: p.tot - p.q1 - p.out });
const hidden = {
  ...base('em-l4-hidden-charge', 4, 'Finding a charge from the flux', 2, 'number with sign'),
  gold: { tot: 3, q1: 5, out: 4 },
  params: (r) => ({ tot: pick(r, [2, 3, 4, -2, -3]), q1: pick(r, [1, 5, 6, -1, -5]), out: pick(r, [4, 7, -4, -7]) }),
  valid: (p) => { const v = hiddenVals(p); return v.R !== 0 && distinct(Object.values(v)); },
  solve: (p) => hiddenVals(p).R,
  traps: (p) => { const v = hiddenVals(p); return { 'one-source': [v.tot], 'drop-sign': [v.add], 'outside-counts': [v.out] }; },
  make(p) {
    const { tot, q1, out } = p, v = hiddenVals(p), s = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x)} nC`, sx = (x) => `${x > 0 ? '+' : ''}${x}`, T = (x) => `$${x === 0 ? '0' : sx(x)}$ nC`;
    const phi = Math.round((tot * 1e-9) / 8.85e-12);
    const fig = (solved) => ({ kind: 'gauss-surface', params: { rx: 84, charges: [{ x: 115, y: 108, q: s(q1) }, { x: 185, y: 108, q: solved ? s(v.R) : '?' }, { x: 285, y: 100, q: s(out) }] }, alt: `A closed surface S with a ${s(q1)} charge and an unknown charge inside, and a ${s(out)} charge outside.` });
    const vals = [
      ch(T(v.R), v.R, null, 'The flux gives the total charge inside; take away the one you know.',
        `Right. $q_{in} = \\varepsilon_0\\Phi = ${sx(tot)}$ nC is the total inside. One charge is $${sx(q1)}$ nC, so the other is $${tot} - (${q1}) = ${sx(v.R)}$ nC.`,
        'You never needed the positions of the charges or the shape of the surface. That is the power of Gauss\'s law.'),
      ch(T(v.tot), v.tot, 'one-source', 'This is the total charge inside, which includes the known charge.',
        `$\\varepsilon_0\\Phi = ${sx(tot)}$ nC is the sum of both charges inside. Take away the known $${sx(q1)}$ nC to find the other one: $${sx(v.R)}$ nC.`,
        'Gauss\'s law can only tell you the sum. Anything more has to come from what you already know.'),
      ch(T(v.add), v.add, 'drop-sign', 'This adds the known charge to the total instead of taking it away.',
        `The two charges inside add up to $${sx(tot)}$ nC. So the unknown one is the total minus the known one: $${tot} - (${q1}) = ${sx(v.R)}$ nC.`,
        'Check by adding your answer to the known charge. The sum has to match the total from the flux.'),
      ch(T(v.out), v.out, 'outside-counts', 'The charge outside the surface adds nothing to the net flux.',
        `This also takes away the $${sx(out)}$ nC charge, but it is outside S. Its lines enter and leave again, so it is not part of $q_{in}$. The answer is $${sx(v.R)}$ nC.`,
        'The outside charge does change the field on the surface. It just does not change the total flux.'),
    ];
    return {
      idea: 'Flux tells you the total charge inside a closed surface. Subtract what you know to find what is hidden.',
      simple: 'A closed box weighs ten pounds. You know one toy inside weighs six. The other must weigh four. A toy outside the box does not count.',
      concepts: ['charge', 'flux', 'gauss', 'field', 'fieldLine'],
      figure: fig(),
      stem: `Two small charges are inside a closed surface S and one is outside, as shown. One charge inside is $${sx(q1)}$ nC, the other inside is unknown (marked ?), and the one outside is $${sx(out)}$ nC. The net flux out of S is $${sx(phi)}\\ \\text{N·m}^2/\\text{C}$. What is the unknown charge? ($\\varepsilon_0 = 8.85 \\times 10^{-12}\\ \\text{C}^2/(\\text{N·m}^2)$)`,
      hint: 'First find the total charge inside from the flux.',
      ...ordered(vals),
      steps: [
        { title: 'Find the total inside.', text: `$q_{in} = \\varepsilon_0\\Phi = (8.85 \\times 10^{-12})(${phi}) = ${tot} \\times 10^{-9}$ C, which is $${sx(tot)}$ nC.`, figure: fig() },
        { title: 'Leave out the outside charge.', text: 'Its field lines pass into S and back out, so its net flux is zero.', figure: null },
        { title: 'Subtract the known charge.', text: `$${tot} - (${q1}) = ${sx(v.R)}$ nC.`, figure: fig(true) },
      ],
      mistakes: [
        { id: 'one-source', text: '**Flux gives the total.** Take away the charge you know.' },
        { id: 'outside-counts', text: '**Outside charges do not count.** Their lines go in and back out.' },
      ],
      more: 'Why flux finds hidden charge: each nanocoulomb inside sends out about 113 N·m²/C of flux, wherever it sits. **Limiting case:** if the two charges inside were equal and opposite, the net flux would be zero. **Units check:** (C²/(N·m²))(N·m²/C) = C.',
    };
  },
};

// ---- share of the flux through a cube with the charge on its face, edge or corner ----
const SPOT = {
  face: [2, 'the center of one face', 'Two', [6, 'a charge at the center of the cube, where the 6 faces share the flux']],
  edge: [4, 'the middle of one edge', 'Four', [8, 'a charge at a corner, where 8 cubes meet']],
  corner: [8, 'one corner', 'Eight', [4, 'a charge on an edge, where 4 cubes meet']],
};
const cubeShare = {
  ...base('em-l4-cube-share', 4, 'Flux through a cube with a charge on its surface', 3, 'symbolic'),
  gold: { at: 'edge', m: 1 },
  params: (r) => ({ at: pick(r, ['face', 'edge', 'corner']), m: pick(r, [1, 2, 4]) }),
  solve: (p) => p.m / SPOT[p.at][0],
  traps: (p) => ({ 'whole-flux': [p.m], 'closed-zero': [0], 'symmetry-miss': [p.m / SPOT[p.at][3][0]] }),
  make(p) {
    const { at, m } = p, [N, where, Word, [wn, wtext]] = SPOT[at], R = m / N, q = m === 1 ? 'q' : `${m}q`;
    const T = (x) => { if (x === 0) return '$0$'; const t = FR(x).match(/^\\frac\{(\d+)\}\{(\d+)\}$/); const [a, b] = t ? [+t[1], +t[2]] : [x, 1]; return `$\\frac{${a === 1 ? '' : a}q}{${b === 1 ? '' : b}\\varepsilon_0}$`; };
    const fig = { kind: 'cube', params: { at, label: `+${q}` }, alt: `A cube with a point charge +${q} at ${where}.` };
    const vals = [
      ch(T(R), R, null, 'Picture enough equal cubes around the charge to surround it, then share the flux equally.',
        `Right. ${Word} equal cubes fit around a charge at ${where}. Together they surround it and catch all of $\\frac{${q}}{\\varepsilon_0}$. By symmetry each gets $\\frac{1}{${N}}$ of it.`,
        'Gauss\'s law needs the charge to be clearly inside. Adding more cubes puts it inside a bigger shape, where the law is easy to use.'),
      ch(T(m), m, 'whole-flux', 'The cube gets all the flux only if the charge is fully inside it.',
        `This is the flux from the whole charge. At ${where}, only part of the space around the charge is in this cube. The rest of the lines head out the other way and never enter it.`,
        'Stand where the charge is and look around. What fraction of the directions point into the cube?'),
      ch(T(0), 0, 'closed-zero', 'The charge is not outside the cube; some of its lines go straight through it.',
        `Zero is for a charge outside, whose lines enter and leave. Here lines start on the cube's own surface and leave through its far faces. ${Word} equal cubes share the flux, so this one gets $\\frac{1}{${N}}$.`,
        'Lines that start at the charge and go into this cube never had to enter through a face. They only leave.'),
      ch(T(m / wn), m / wn, 'symmetry-miss', 'The sharing idea is right, but the number of equal shares is off.',
        `This shares the flux ${wn} ways, which fits ${wtext}. For a charge at ${where}, ${N} cubes surround it, so the share is $\\frac{1}{${N}}$.`,
        'Face: 2 cubes meet. Edge: 4 cubes meet. Corner: 8 cubes meet. Sketch the neighbors instead of memorizing.'),
    ];
    return {
      idea: 'Surround the charge with equal copies of the cube. By symmetry, each copy gets the same share of the flux.',
      simple: 'Cut a pizza through its middle. Each equal slice gets the same share. Here, the cubes around the charge are the slices.',
      concepts: ['charge', 'flux', 'gauss', 'symmetry', 'fieldLine', 'field'],
      figure: fig,
      stem: `A point charge $+${q}$ sits at ${where} of an imaginary cube, as shown. What is the total electric flux that passes out through the cube?`,
      hint: 'How many equal cubes would you need to completely surround the charge?',
      ...ordered(vals),
      steps: [
        { title: 'Surround the charge.', text: `${Word} equal cubes meet at ${where}. Together they close in the charge completely.`, figure: fig },
        { title: 'Find the total flux.', text: `All the cubes together catch $\\frac{${q}}{\\varepsilon_0}$, by Gauss's law.`, figure: fig },
        { title: 'Share it equally.', text: `No cube is special, so each gets $\\frac{1}{${N}}$ of it: $\\Phi = ${T(R).slice(1, -1)}$.`, figure: null },
      ],
      mistakes: [
        { id: 'symmetry-miss', text: '**Count the cubes that meet there.** Face 2, edge 4, corner 8.' },
        { id: 'whole-flux', text: '**Only part of the flux enters.** The rest goes into the neighbors.' },
      ],
      more: 'Why not use Gauss\'s law on this cube alone: the charge is on the surface, so it is neither inside nor outside. **Check:** add up all the cubes and you get the whole $\\frac{q}{\\varepsilon_0}$ back. **Units check:** C ÷ (C²/(N·m²)) = N·m²/C.',
    };
  },
};

// ===============================================================================================================
// Lesson 5
// ---- field of a long line of charge ----
const lineVals = (p) => { const r = p.r / 100; return { R: (18 * p.l) / r, sph: (9 * p.l) / r ** 2, cm: (18 * p.l) / p.r, inv: 18 * p.l * r }; };
const longLine = {
  ...base('em-l5-line', 5, 'Field of a long charged wire', 2, 'number'),
  gold: { l: 2, r: 30 },
  params: (r) => ({ l: pick(r, [2, 4, 5, 10]), r: pick(r, [20, 30, 60, 90]) }),
  solve: (p) => lineVals(p).R,
  traps: (p) => { const v = lineVals(p); return { 'wrong-surface': [v.sph], 'unit-slip': [v.cm], 'ratio-inverted': [v.inv] }; },
  make(p) {
    const { l, r } = p, v = lineVals(p), T = (x) => `$${f3(x)}$ N/C`, fig = { kind: 'line-cylinder', params: {}, alt: 'A long charged wire with an imaginary cylinder of radius r and length L around it, and point P on the cylinder.' };
    const vals = [
      ch(T(v.R), v.R, null, 'A cylinder around the wire fits the symmetry, and the field falls as one over distance.',
        `Right. For a cylinder, $E(2\\pi rL) = \\frac{\\lambda L}{\\varepsilon_0}$, so $E = \\frac{2k\\lambda}{r} = \\frac{2(9.0 \\times 10^9)(${l} \\times 10^{-9})}{${r / 100}} = ${f3(v.R)}$ N/C.`,
        'The length L cancels. It has to, since you could have chosen any length for the imaginary cylinder.'),
      ch(T(v.sph), v.sph, 'wrong-surface', 'This uses the rule for a point charge, but a long wire spreads its field differently.',
        `This puts $\\lambda$ into $\\frac{kQ}{r^2}$, the rule for a point charge. A wire needs a cylinder, whose side area grows as $r$ and not $r^2$, so $E = \\frac{2k\\lambda}{r} = ${f3(v.R)}$ N/C.`,
        'Units catch it: λ is in C/m, so kλ/r² comes out in N/(C·m), which is not a field.'),
      ch(T(v.cm), v.cm, 'unit-slip', 'The distance must be in meters, not centimeters.',
        `This divides by ${r} instead of ${r / 100}. The constant $k$ is in meters, so ${r} cm must become ${r / 100} m. The field is 100 times larger: ${f3(v.R)} N/C.`,
        'Change every length to meters before you do anything else. Then this slip cannot happen.'),
      ch(T(v.inv), v.inv, 'ratio-inverted', 'The distance goes on the bottom: farther away means a weaker field.',
        `This multiplies by the distance. The field lines spread out as you move away, so the field must get weaker: $E = \\frac{2k\\lambda}{r} = ${f3(v.R)}$ N/C.`,
        'Test a formula by imagining a huge distance. The field should fade, not grow.'),
    ];
    return {
      idea: 'For a long wire, wrap it in an imaginary cylinder. Gauss\'s law then gives a field that falls as one over distance.',
      simple: 'A long garden hose with tiny holes sprays water all around. Farther away, the water spreads over a wider circle. Twice as far means half as much.',
      concepts: ['charge', 'field', 'gauss', 'chargeDensity', 'symmetry', 'flux', 'fieldLine'],
      figure: fig,
      stem: `A very long straight wire carries $+${l}$ nC on each meter of its length. An imaginary cylinder of radius $r = ${r}$ cm and length $L$ is drawn around it, as shown. What is the size of the electric field at point P on the side of the cylinder? ($k = 9.0 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$)`,
      hint: 'No flux goes through the flat ends. What is the area of the curved side?',
      ...ordered(vals),
      steps: [
        { title: 'Find the flux.', text: 'The field points straight out, so no flux passes the flat ends. Through the side it is $E(2\\pi rL)$.', figure: fig },
        { title: 'Use Gauss\'s law.', text: 'The cylinder holds charge $\\lambda L$, so $E(2\\pi rL) = \\frac{\\lambda L}{\\varepsilon_0}$ and $E = \\frac{\\lambda}{2\\pi\\varepsilon_0r} = \\frac{2k\\lambda}{r}$.', figure: fig },
        { title: 'Put in the numbers.', text: `$E = \\frac{2(9.0 \\times 10^9)(${l} \\times 10^{-9})}{${r / 100}} = ${f3(v.R)}$ N/C.`, figure: null },
      ],
      mistakes: [
        { id: 'wrong-surface', text: '**Wire: cylinder. Ball: sphere.** Match the surface to the shape.' },
        { id: 'unit-slip', text: '**Centimeters to meters first.** Then use k.' },
      ],
      more: 'Why $\\frac{1}{r}$ and not $\\frac{1}{r^2}$: lines from a wire spread out around it but not along it, so the area they cover grows only as $r$. **Limiting case:** far from a real wire with ends, it looks like a point charge and $\\frac{1}{r^2}$ returns. **Units check:** (N·m²/C²)(C/m)/m = N/C.',
    };
  },
};

// ---- coaxial cable: between or outside ----
const coaxVals = (p) => ({ in: p.a, all: p.a + p.b, out: p.b, mag: p.a + Math.abs(p.b) });
const coax = {
  ...base('em-l5-coax', 5, 'Field in and around a coaxial cable', 2, 'symbolic'),
  gold: { a: 3, b: -5, out: false },
  params: (r) => ({ a: pick(r, [1, 2, 3, 4]), b: pick(r, [-1, -2, -3, -5, -6]), out: r() < 0.5 }),
  valid: (p) => p.a !== -p.b,
  solve: (p) => (p.out ? p.a + p.b : p.a),
  traps: (p) => { const v = coaxVals(p); return p.out ? { 'one-source': [v.in, v.out], 'drop-sign': [v.mag] } : { 'outside-counts': [v.all], 'one-source': [v.out], 'drop-sign': [v.mag] }; },
  make(p) {
    const { a, b, out } = p, v = coaxVals(p), R = out ? v.all : v.in, lam = (x) => `${x < 0 ? '-' : '+'}${Math.abs(x) === 1 ? '' : Math.abs(x)}\\lambda`, way = (x) => (x > 0 ? 'outward' : 'inward');
    const T = (x) => `$\\frac{${2 * Math.abs(x)}k\\lambda}{r}$, ${way(x)}`, fl = (x) => lam(x).replace('-', '−').replace('\\lambda', 'λ');
    const fig = { kind: 'coax', params: { inner: fl(a), outer: fl(b), out }, alt: `End view of a cable: a wire with charge per length ${fl(a)} inside a thin tube with charge per length ${fl(b)}. Point P is ${out ? 'outside the tube' : 'between the wire and the tube'}.` };
    const rule = `An imaginary cylinder through P holds ${out ? `both, $${lam(a)}$ and $${lam(b)}$, a total of $${lam(v.all)}$` : `only the wire, $${lam(a)}$`} per unit length`;
    const right = ch(T(R), R, null, out ? 'Outside, the cylinder through the point holds both the wire and the tube.' : 'Between them, the cylinder through the point holds only the wire.',
      `Right. ${rule}. So the field is $\\frac{2k}{r}$ times that, which is $\\frac{${2 * Math.abs(R)}k\\lambda}{r}$ pointing ${way(R)}.`,
      out ? 'If the wire and tube had equal and opposite charge, the field outside would be zero. Real cables use this to keep signals in.' : 'The tube\'s own charge makes no field anywhere inside it. Its pushes from all sides cancel.');
    const wrong = out ? [
      ch(T(v.in), v.in, 'one-source', 'This counts only the wire, but the tube is also inside the cylinder through the point.',
        `This uses only the wire. P is outside the tube, so a cylinder through P holds the tube as well. The total inside is $${lam(v.all)}$ per unit length.`,
        'The tube does not act as a wall that stops the wire\'s field, and it adds a field of its own outside.'),
      ch(T(v.out), v.out, 'one-source', 'This counts only the tube, but the wire at the center is inside too.',
        `This uses only the tube. The wire at the center is also inside the cylinder through P, so add both: $${lam(a)}$ and $${lam(b)}$ make $${lam(v.all)}$.`,
        'Nearest is not the same as only. Everything inside the imaginary cylinder counts.'),
    ] : [
      ch(T(v.all), v.all, 'outside-counts', 'The tube is outside the cylinder through the point, so its charge does not count.',
        `This adds the tube's charge. P is inside the tube, so a cylinder through P holds only the wire, $${lam(a)}$ per unit length.`,
        'Draw the imaginary cylinder through P first. Then list what is inside it, and stop there.'),
      ch(T(v.out), v.out, 'one-source', 'The tube makes no field inside itself; here only the wire counts.',
        `This uses only the tube's charge. Inside a long, evenly charged tube, its own field is zero. The field at P comes from the wire, $${lam(a)}$ per unit length.`,
        'It is the same idea as a charged hollow ball: no field inside from the ball\'s own charge.'),
    ];
    const mag = ch(T(v.mag), v.mag, 'drop-sign', out ? 'The tube has negative charge, so it takes away from the total instead of adding.' : 'This adds both sizes, but the tube does not count here at all.',
      `This adds the sizes of both charges and ignores the minus sign. ${rule}, so the field is $\\frac{${2 * Math.abs(R)}k\\lambda}{r}$ ${way(R)}.`,
      'Keep the signs when you add charge inside a surface. The sign of the total also tells you the direction.');
    return {
      idea: 'Draw an imaginary cylinder through the point. Only the charge inside it makes the net field there.',
      simple: 'You stand between two round fences. Only what is inside your circle pulls on you. The outer fence pulls equally from all sides, so it cancels.',
      concepts: ['charge', 'field', 'gauss', 'chargeDensity', 'symmetry'],
      figure: fig,
      stem: `A long cable is made of a thin wire with charge per length $${lam(a)}$ at the center of a long thin tube with charge per length $${lam(b)}$, as shown from one end. Point P is a distance $r$ from the center, ${out ? 'outside the tube' : 'between the wire and the tube'}. What is the electric field at P?`,
      hint: 'Draw a cylinder through P around the wire. What is inside it?',
      choices: [right, ...wrong, mag], answer: 0,
      steps: [
        { title: 'Draw a cylinder through P.', text: 'Center it on the wire, with radius $r$ and length $L$. By symmetry $E$ is the same all around its side.', figure: fig },
        { title: 'Count the charge inside.', text: `${rule}.`, figure: fig },
        { title: 'Use Gauss\'s law.', text: `$E(2\\pi rL) = \\frac{q_{in}}{\\varepsilon_0}$ gives $\\frac{${2 * Math.abs(R)}k\\lambda}{r}$, pointing ${way(R)} because the charge inside is ${R > 0 ? 'positive' : 'negative'}.`, figure: null },
      ],
      mistakes: [
        { id: out ? 'one-source' : 'outside-counts', text: out ? '**Count everything inside.** Outside the tube, that means both.' : '**Leave out the tube.** It is outside the cylinder through P.' },
        { id: 'drop-sign', text: '**Keep the minus sign.** Opposite charges partly cancel.' },
      ],
      more: 'Why the tube makes no field inside itself: a cylinder inside the tube with no wire holds no charge, so $E = 0$ there. **Limiting case:** with equal and opposite charges, the field outside is zero. **Units check:** (N·m²/C²)(C/m)/m = N/C.',
    };
  },
};

// ---- charge inside a ball whose density changes ----
const RHO = { 1: ['\\alpha r', 4], 2: ['\\alpha r^2', 5], '-1': ['\\frac{\\alpha}{r}', 2] };
const rhoVals = (p) => { const n = p.n, h = p.half ? 0.5 : 1; return { R: (4 * h ** (n + 3)) / (n + 3), uni: (4 / 3) * h ** (n + 3), box: 4 * h ** (n + 3), thin: h ** (n + 3) / (n + 3) }; };
const rhoBall = {
  ...base('em-l5-shells', 5, 'Charge in a ball whose density changes', 3, 'symbolic'),
  gold: { n: 1, half: false },
  params: (r) => ({ n: pick(r, [1, 2, -1]), half: r() < 0.5 }),
  solve: (p) => rhoVals(p).R,
  traps: (p) => { const v = rhoVals(p); return { 'assume-uniform': [v.uni, v.box], 'lost-shell-area': [v.thin] }; },
  make(p) {
    const { n, half } = p, v = rhoVals(p), [rho] = RHO[n], e = n + 3, RR = `R^${e}`, T = (x) => coef(x, `\\pi\\alpha ${RR}`), top = half ? '\\frac{R}{2}' : 'R', lim = half ? 'R/2' : 'R';
    const fig = { kind: 'ball-shell', params: { half }, alt: `A ball of radius R with a thin shell of radius r and thickness dr marked inside it${half ? ', and a dashed sphere at half the radius' : ''}.` };
    const int = `\\int_0^{${lim}} ${rho}\\,(4\\pi r^2)\\,dr`;
    const vals = [
      ch(T(v.R), v.R, null, 'Cut the ball into thin shells, each with its own density, and add them up.',
        `Right. A shell of radius $r$ and thickness $dr$ has volume $4\\pi r^2\\,dr$. So $q = ${int} = ${T(v.R).slice(1, -1)}$.`,
        'Shells are the right slices because the density is the same everywhere on one shell. Any other cut would mix densities.'),
      ch(T(v.uni), v.uni, 'assume-uniform', 'This multiplies by the whole volume, as if the density were the same everywhere.',
        `This takes the density at the edge, $r = ${top}$, and multiplies by the volume $\\frac{4}{3}\\pi r^3$. The density changes with $r$, so you have to add thin shells: $${T(v.R).slice(1, -1)}$.`,
        n > 0 ? 'The edge is the most crowded part here, so this guess is too big. The inside holds less than that.' : 'The edge is the least crowded part here, so this guess is too small. The middle is more crowded.'),
      ch(T(v.box), v.box, 'assume-uniform', 'This skips the integral and multiplies the edge density by area times radius.',
        `This multiplies the edge density by $4\\pi r^2$ and then by the full radius. Shells closer to the center are smaller, so adding them up gives only $\\frac{1}{${e}}$ of that.`,
        'An integral is not the last slice times the number of slices. Each slice has its own size.'),
      ch(T(v.thin), v.thin, 'lost-shell-area', 'This leaves out most of the area of each shell.',
        `A shell's volume is $4\\pi r^2\\,dr$: the area of a sphere times its thickness. This answer uses $\\pi r^2$, the area of a flat circle, so it is 4 times too small.`,
        'Picture peeling an orange. The peel covers the whole surface, which is four times the area of a slice through the middle.'),
    ];
    return {
      idea: 'When the density depends only on distance from the center, add up thin shells, each with volume four pi r squared dr.',
      simple: 'An onion is made of thin layers. Some layers are more crowded than others. Count the charge in each layer, then add them all.',
      concepts: ['charge', 'density', 'integral', 'gauss', 'field'],
      figure: fig,
      stem: `A ball of radius $R$ has charge density $\\rho = ${rho}$, where $r$ is the distance from its center and $\\alpha$ is a constant. A thin shell of thickness $dr$ is marked, as shown. How much charge is ${half ? 'within a distance $\\frac{R}{2}$ of the center' : 'in the whole ball'}?`,
      hint: 'A thin shell has volume 4πr² dr.',
      ...ordered(vals),
      steps: [
        { title: 'Find the charge in one shell.', text: `$dq = \\rho\\,dV = ${rho}\\,(4\\pi r^2)\\,dr$.`, figure: fig },
        { title: 'Add up the shells.', text: `$q = ${int}$, from the center out to $${top}$.`, figure: fig },
        { title: 'Work out the integral.', text: `The integrand is $4\\pi\\alpha r^${n + 2 === 1 ? '{1}' : n + 2}$, so $q = \\frac{4\\pi\\alpha r^${e}}{${e}}$ at $r = ${top}$, which is $${T(v.R).slice(1, -1)}$.`, figure: null },
      ],
      mistakes: [
        { id: 'assume-uniform', text: '**Density times volume needs even charge.** Otherwise add shells.' },
        { id: 'lost-shell-area', text: '**Shell area is 4πr².** Not πr².' },
      ],
      more: `What comes next: put this charge into Gauss's law, $E(4\\pi r^2) = \\frac{q_{in}}{\\varepsilon_0}$, to get the field. **Limiting case:** as the radius shrinks to zero, so does the charge inside. **Units check:** $\\rho$ is in C/m³, and times a volume in m³ that gives C.`,
    };
  },
};

// ---- when Gauss's law alone gives the field ----
const YES = [
  ['a very long, evenly charged wire', 'a cylinder around the wire', 'It looks the same all around and all along the wire'],
  ['an evenly charged solid ball', 'a sphere around its center', 'It looks the same from every direction'],
  ['a very large, evenly charged flat sheet', 'a short box that cuts through the sheet', 'Every spot on the sheet looks like every other'],
  ['a very long, evenly charged thick pipe', 'a cylinder around its center line', 'It looks the same all around and all along the pipe'],
];
const NO = [
  ['a short, evenly charged rod', 'Near the ends the field tilts and weakens, so it is not the same along a cylinder'],
  ['an evenly charged solid cube', 'The field is different in front of a face than it is near a corner'],
  ['an evenly charged thin ring', 'The field changes from point to point on any sphere or cylinder you draw around it'],
  ['two equal point charges side by side', 'No single sphere or cylinder has the same field strength all over it'],
  ['an evenly charged flat disk', 'Near the rim the field spreads sideways, so it is not the same across the disk'],
];
const which = {
  ...base('em-l5-which', 5, 'When Gauss\'s law gives the field', 2, 'which one'),
  gold: { y: 0, no: [0, 1, 2] },
  params: (r) => { const a = [0, 1, 2, 3, 4], no = []; while (no.length < 3) no.push(a.splice(Math.floor(r() * a.length), 1)[0]); return { y: Math.floor(r() * YES.length), no: no.sort() }; },
  solve: (p) => `yes${p.y}`,
  traps: (p) => ({ 'gauss-always': p.no.map((i) => `no${i}`) }),
  make(p) {
    const Y = YES[p.y], cap = (s) => s[0].toUpperCase() + s.slice(1);
    const fig = { kind: 'gauss-surface', params: { rx: 70, ry: 70, charges: [{ x: 150, y: 100, q: '+q' }] }, alt: 'A point charge +q at the center of an imaginary spherical surface S.' };
    const choices = [
      ch(cap(Y[0]), `yes${p.y}`, null, 'Its shape is so regular that the field has the same strength all over a well-chosen surface.',
        `Right. ${Y[2]}. On ${Y[1]}, $E$ has one value wherever flux passes. So the flux is just $E$ times an area, and you can solve for $E$.`,
        'You need to know the direction of the field from symmetry first. Gauss\'s law then supplies only the size.'),
      ...p.no.map((i) => ch(cap(NO[i][0]), `no${i}`, 'gauss-always', 'The law is still true here, but the field is not the same all over any simple surface.',
        `${NO[i][1]}. Gauss's law still gives the total flux, but $E$ cannot be pulled out of the integral, so you cannot solve for it. Add up small pieces instead.`,
        'True and useful are different things. The law holds for every closed surface, but it finds the field only when symmetry helps.')),
    ];
    return {
      idea: 'Gauss\'s law is always true, but it gives the field only when symmetry makes the field constant on some surface.',
      simple: 'You know ten cookies were shared by five kids. If the shares were equal, each got two. If not, the total does not tell you.',
      concepts: ['charge', 'field', 'flux', 'gauss', 'symmetry', 'integral'],
      figure: fig,
      stem: 'For a point charge $+q$, Gauss\'s law gives the field quickly, because the field has the same strength everywhere on the sphere S, as shown. For which of these can Gauss\'s law alone also give the size of the field nearby?',
      hint: 'For which one can you draw a surface where the field has the same strength everywhere it passes through?',
      choices, answer: 0,
      steps: [
        { title: 'See why the point charge works.', text: 'On the sphere, $E$ is the same everywhere and points straight out, so the flux is $E(4\\pi r^2)$.', figure: fig },
        { title: 'Look for the same kind of pattern.', text: `${Y[2]}. The matching surface is ${Y[1]}.`, figure: null },
        { title: 'Rule out the others.', text: 'Shapes with ends, edges, corners or rims have a field that changes from place to place on any surface you draw.', figure: { kind: 'field-lines', params: { charges: [{ x: 115, y: 100, q: 1 }, { x: 205, y: 100, q: 1 }] }, alt: 'Field lines of two equal charges: crowded in some places and spread out in others, so no simple surface has one field strength.' } },
      ],
      mistakes: [
        { id: 'gauss-always', text: '**Always true is not always useful.** You need symmetry to solve for E.' },
        { id: 'symmetry-miss', text: '**Watch for ends and edges.** They spoil the pattern.' },
      ],
      more: 'Why symmetry is needed: $\\oint \\vec{E}\\cdot d\\vec{A}$ adds up the field over the whole surface. One sum cannot tell you many different values. **Limiting case:** very close to the middle of a disk, the edges are far away and it acts like a large sheet. **Check:** only balls, long cylinders and large sheets pass this test.',
    };
  },
};

// ---- field inside and outside a thick charged layer ----
const SLAB = [[0.5, '\\frac{d}{2}'], [1 / 3, '\\frac{d}{3}'], [2, '2d'], [3, '3d']];
const slab = {
  ...base('em-l5-slab', 5, 'Field inside and outside a thick charged slab', 3, 'ratio'),
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SLAB.length) }),
  solve: (p) => Math.min(1, SLAB[p.k][0]),
  traps: (p) => { const x = SLAB[p.k][0]; return x < 1 ? { 'thin-sheet': [1], 'insulator-conducts': [0], 'ratio-inverted': [1 / x] } : { 'wrong-surface': [1 / x, 1 / x ** 2], 'grows-outside': [x] }; },
  make(p) {
    const [x, xs] = SLAB[p.k], inside = x < 1, R = Math.min(1, x), T = (v) => coef(v, 'E_0');
    const fig = { kind: 'slab-field', params: { x }, alt: `A large flat layer seen edge-on, reaching a distance d on each side of its middle plane, with point P a distance x from the middle, ${inside ? 'inside' : 'outside'} the layer.` };
    const g = { kind: 'graph', params: { x: 'x', y: 'E', points: [[0, 0], [1, 1], [3.5, 1]], marks: [[1, 1, 'surface']] }, alt: 'The field grows in a straight line inside the layer and stays constant outside.' };
    const vals = inside ? [
      ch(T(R), R, null, 'Inside, a box out to the point holds only part of the charge, in step with the distance.',
        `Right. A box reaching from $-x$ to $x$ holds charge $\\rho(2xA)$ and has flux $2EA$, so $E = \\frac{\\rho x}{\\varepsilon_0}$. At $x = ${xs}$ that is $${FR(x)}$ of the surface value.`,
        'At the middle plane the field is zero, because equal charge pushes from both sides. It grows evenly from there.'),
      ch(T(1), 1, 'thin-sheet', 'The field stays constant outside the layer, but not inside it.',
        `This treats the layer as a thin sheet, with the same field at every distance. Inside the layer, some of the charge is beyond P and pushes back, so the field is smaller: $${T(R).slice(1, -1)}$.`,
        'A thin sheet has no inside. Once the sheet has thickness, what happens inside is a separate question.'),
      ch(T(0), 0, 'insulator-conducts', 'The field is zero inside a metal, but this layer holds charge all through it.',
        `Zero field inside is the rule for metals, where charge moves to the surface. Here the charge is spread through the layer and stays put, so the field is $${T(R).slice(1, -1)}$ at P.`,
        'It is zero at exactly one place: the middle plane, by symmetry.'),
      ch(T(1 / x), 1 / x, 'ratio-inverted', 'The field is strongest at the surface, so inside it cannot be larger than that.',
        `This flips the ratio. Closer to the middle there is less charge inside the box, so the field is smaller: $E = \\frac{\\rho x}{\\varepsilon_0}$ gives $${T(R).slice(1, -1)}$.`,
        'Inside the layer, E grows with x. A point nearer the middle must have the weaker field.'),
    ] : [
      ch(T(1), 1, null, 'Outside, a box holds all of the charge, and moving away does not change that.',
        `Right. Outside, the box holds the full charge $\\rho(2dA)$ and has flux $2EA$, so $E = \\frac{\\rho d}{\\varepsilon_0}$. There is no $x$ in it, so the field at $${xs}$ is still $E_0$.`,
        'Field lines from a large layer run straight out and never spread apart. Lines that stay equally spaced mean a constant field.'),
      ch(T(1 / x), 1 / x, 'wrong-surface', 'One over distance is for a long wire, not for a large flat layer.',
        `This uses the rule for a long wire, $E \\propto \\frac{1}{r}$. Lines from a wire spread out around it. Lines from a large layer stay parallel, so the field does not fade: it is still $E_0$.`,
        'Match the rule to the shape: ball 1/r², wire 1/r, sheet or layer constant.'),
      ch(T(1 / x ** 2), 1 / x ** 2, 'wrong-surface', 'One over distance squared is for a ball or a point charge, not a large layer.',
        `This uses the rule for a point charge, $E \\propto \\frac{1}{r^2}$. The layer is so large that its lines run parallel and never spread, so the field at P is still $E_0$.`,
        'Only from very far away, where a real layer looks small, would it act like a point charge.'),
      ch(T(x), x, 'grows-outside', 'The field grows only while more charge is being included, which stops at the surface.',
        `This carries the inside rule, $E = \\frac{\\rho x}{\\varepsilon_0}$, past the surface. Beyond $x = d$ there is no more charge to include, so the field stops growing and stays at $E_0$.`,
        'Ask what is inside the box at P. Making the box wider in empty space adds nothing.'),
    ];
    return {
      idea: 'Inside a thick layer, the field grows with distance from the middle. Outside, it stays the same at every distance.',
      simple: 'Stand in the middle of a big crowd and pushes cancel. Walk toward the edge and one side wins. Past the edge, the push stops growing.',
      concepts: ['charge', 'field', 'gauss', 'density', 'symmetry', 'flux', 'ratio', 'fieldLine', 'conductor', 'insulator'],
      figure: fig,
      stem: `A very large flat layer of insulating material has charge spread evenly through it. It reaches a distance $d$ on each side of its middle plane, and the field at its surface is $E_0$. Point P is a distance $x = ${xs}$ from the middle plane, as shown. What is the size of the field at P?`,
      hint: 'Draw a box centered on the middle plane that reaches out to P. How much charge is in it?',
      ...ordered(vals),
      steps: [
        { title: 'Draw a box to P.', text: 'Center it on the middle plane, with end area $A$. Flux leaves through both ends: $\\Phi = 2EA$.', figure: fig },
        { title: 'Count the charge inside.', text: inside ? 'The box reaches from $-x$ to $x$, so it holds $\\rho(2xA)$ and $E = \\frac{\\rho x}{\\varepsilon_0}$.' : 'Only the layer part of the box holds charge: $\\rho(2dA)$, so $E = \\frac{\\rho d}{\\varepsilon_0}$.', figure: g },
        { title: 'Compare with the surface.', text: `At the surface $E_0 = \\frac{\\rho d}{\\varepsilon_0}$. ${inside ? `So $\\frac{E}{E_0} = \\frac{x}{d} = ${FR(x)}$.` : 'That is the same as at P, so $E = E_0$.'}`, figure: null },
      ],
      mistakes: [
        { id: inside ? 'thin-sheet' : 'wrong-surface', text: inside ? '**Inside, count only the charge in the box.** The rest cancels.' : '**A large layer\'s field does not fade.** Its lines never spread.' },
        { id: inside ? 'insulator-conducts' : 'grows-outside', text: inside ? '**This is not a metal.** Charge fills the whole layer.' : '**No more charge past the surface.** The field stops growing.' },
      ],
      more: 'Why it matches a thin sheet outside: the layer has charge per area $\\sigma = 2\\rho d$, and $\\frac{\\sigma}{2\\varepsilon_0} = \\frac{\\rho d}{\\varepsilon_0}$. **Limiting case:** at the middle plane the field is zero. **Units check:** (C/m³)(m) ÷ (C²/(N·m²)) = N/C.',
    };
  },
};

export const LESSON3 = [arcCenter, ringMax, bisector, totalCharge, gapRing];
export const LESSON4 = [boxFlux, domeFlux, sphereFlux, hidden, cubeShare];
export const LESSON5 = [longLine, coax, rhoBall, which, slab];
