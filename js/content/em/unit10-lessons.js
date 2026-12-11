// New Unit 10 practice questions written for lessons 9 (capacitors) and 10 (dielectrics, series and parallel).
// Not twins of reference questions; ref is null. Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const f3 = (x) => String(+x.toPrecision(3));
const FR = (x) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let d = 2; d <= 40; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return `\\frac{${n}}{${d}}`; }
  return f3(x);
};
const uF = (c) => `${c}\\ \\mu\\text{F}`;
const distinct = (vals) => new Set(vals.map((v) => v.toFixed(6))).size === vals.length;

// ---------------------------------------------------------------------------------------------------------------
// Lesson 9: how plate area and gap set a parallel-plate capacitance
const WORD = { 2: 'doubled', 3: 'tripled', 0.5: 'halved' };
const geometry = {
  id: 'em-l9-geometry', ref: null, lesson: 9, unit: 10, concept: 'How plate area and gap set capacitance', difficulty: 1, format: 'ratio',
  gold: { a: 2, b: 3 },
  params: (r) => ({ a: pick(r, [2, 3, 0.5]), b: pick(r, [2, 3, 0.5]) }),
  valid: (p) => p.a !== p.b && distinct([p.a / p.b, p.b / p.a, p.a * p.b, p.a / p.b ** 2]),
  solve: (p) => p.a / p.b,
  traps: (p) => ({ 'ratio-inverted': [p.b / p.a], 'combine-factors': [p.a * p.b], 'wrong-power': [p.a / p.b ** 2] }),
  make(p) {
    const { a, b } = p, R = a / b, T = (x) => `$${FR(x)}C$`.replace('$1C$', '$C$');
    const fig = { kind: 'plates', params: { labels: ['A', 'd'] }, alt: 'A parallel-plate capacitor with plate area A and gap d.' };
    const vals = [
      { text: T(R), val: R, mistake: null, short: 'Capacitance grows with plate area and shrinks as the gap widens.',
        why: `Right. $C = \\frac{\\varepsilon_0 A}{d}$. The area changes by ${a} and the gap by ${b}, so the capacitance changes by $\\frac{${a}}{${b}} = ${FR(R)}$.`,
        more: 'Bigger plates hold more charge at the same voltage. A wider gap means the same charge needs more voltage. Both effects multiply together.' },
      { text: T(b / a), val: b / a, mistake: 'ratio-inverted', short: 'This is upside down: more area must raise the capacitance, and a wider gap must lower it.',
        why: `This divides the gap change by the area change. In $C = \\frac{\\varepsilon_0 A}{d}$, the area is on top and the gap on the bottom, so the answer is $\\frac{${a}}{${b}}C$.`,
        more: 'Check each change on its own: does a bigger area make your answer bigger? Does a bigger gap make it smaller?' },
      { text: T(a * b), val: a * b, mistake: 'combine-factors', short: 'The gap is in the bottom of the formula, so its change divides instead of multiplying.',
        why: `This multiplies both changes. The gap sits in the denominator of $C = \\frac{\\varepsilon_0 A}{d}$, so its change divides: $\\frac{${a}}{${b}}C$.`,
        more: 'A wider gap always lowers the capacitance. If widening the gap raised your answer, a step went wrong.' },
      { text: T(a / b ** 2), val: a / b ** 2, mistake: 'wrong-power', short: 'The gap appears to the first power in this formula, not squared.',
        why: `This squares the gap change, as if the capacitance went as $\\frac{1}{d^2}$. It goes as $\\frac{1}{d}$, so the answer is $\\frac{${a}}{${b}}C$.`,
        more: 'One over d squared appears in Coulomb\'s law, not here. Between flat plates the field is the same everywhere, so the voltage is just field times gap.' },
    ];
    return {
      idea: 'A parallel-plate capacitance grows with the plate area and shrinks as the gap between the plates widens.',
      simple: 'A capacitor is like a parking lot for charge. A bigger lot holds more cars. Spreading the two sides of the lot apart makes it hold less.',
      concepts: ['capacitor', 'ratio', 'charge', 'potential', 'field', 'coulomb'],
      figure: fig,
      stem: `A parallel-plate capacitor has plates of area $A$ a gap $d$ apart, and its capacitance is $C$. The plate area is ${WORD[a]} and the gap is ${WORD[b]}. What is the new capacitance?`,
      hint: 'Write C = ε₀A/d before and after, then divide.',
      ...ordered(vals),
      steps: [
        { title: 'Write the capacitance.', text: 'For flat plates close together, $C = \\frac{\\varepsilon_0 A}{d}$.', figure: fig },
        { title: 'Apply both changes.', text: `$C' = \\frac{\\varepsilon_0 (${a}A)}{${b}d} = \\frac{${a}}{${b}}C = ${FR(R)}C$.`, figure: { kind: 'bar-compare', params: { before: [1], after: [R], names: ['before', 'after'], legend: false }, alt: 'Bars comparing the capacitance before and after.' } },
        { title: 'Check each change.', text: `The area change alone multiplies $C$ by ${a}; the gap change alone divides it by ${b}.`, figure: null },
      ],
      mistakes: [
        { id: 'ratio-inverted', text: '**Area on top, gap on the bottom.** More area, more capacitance.' },
        { id: 'wrong-power', text: '**The gap is not squared.** C goes as 1/d.' },
      ],
      more: 'Why area helps: charge spreads over the plates, so a bigger plate holds more charge at the same voltage. **Limiting case:** with the gap closing to zero, C grows without limit. **Units check:** $\\frac{\\varepsilon_0 A}{d}$ is in C²/(N·m) = F.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 9: energy stored in a charged capacitor
const energy = {
  id: 'em-l9-energy', ref: null, lesson: 9, unit: 10, concept: 'Energy stored in a capacitor', difficulty: 1, format: 'number',
  gold: { C: 4, V: 12 },
  params: (r) => ({ C: pick(r, [2, 4, 5, 10]), V: pick(r, [1.5, 3, 6, 9, 12]) }),
  valid: (p) => distinct([0.5 * p.C * p.V ** 2, p.C * p.V ** 2, p.C * p.V, 0.5 * p.C * p.V]),
  solve: (p) => 0.5 * p.C * p.V ** 2,
  traps: (p) => ({ 'no-half': [p.C * p.V ** 2], 'energy-is-charge': [p.C * p.V, 0.5 * p.C * p.V] }),
  make(p) {
    const { C, V } = p, U = 0.5 * C * V ** 2, T = (x) => `$${f3(x)}\\ \\mu\\text{J}$`;
    const fig = { kind: 'plates', params: { battery: 'on' }, alt: 'A parallel-plate capacitor connected to a battery.' };
    const vals = [
      { text: T(U), val: U, mistake: null, short: 'Stored energy is half the capacitance times the voltage squared.',
        why: `Right. $U = \\frac{1}{2}CV^2 = \\frac{1}{2}(${C}\\ \\mu\\text{F})(${V}\\ \\text{V})^2 = ${f3(U)}\\ \\mu\\text{J}$.`,
        more: 'The half appears because the voltage builds up from zero while charging. On average, each bit of charge was moved through half the final voltage.' },
      { text: T(C * V ** 2), val: C * V ** 2, mistake: 'no-half', short: 'This leaves out the half that comes from the voltage building up from zero.',
        why: `This uses $CV^2$. While charging, the voltage rises from 0 to ${V} V, so the average is half of that: $U = \\frac{1}{2}CV^2 = ${f3(U)}\\ \\mu\\text{J}$.`,
        more: 'The same half shows up in kinetic energy and spring energy, for the same reason: the push grows steadily from zero.' },
      { text: T(C * V), val: C * V, mistake: 'energy-is-charge', short: 'Capacitance times voltage is the charge on the plates, not the energy.',
        why: `$CV = ${C * V}\\ \\mu\\text{C}$ is the charge on each plate. Energy needs another factor of voltage and a half: $U = \\frac{1}{2}QV = ${f3(U)}\\ \\mu\\text{J}$.`,
        more: 'Units check: microfarads times volts give microcoulombs. Only microfarads times volts squared give microjoules.' },
      { text: T(0.5 * C * V), val: 0.5 * C * V, mistake: 'energy-is-charge', short: 'This is half the charge; the voltage must be squared to give energy.',
        why: `This is $\\frac{1}{2}CV$, half the charge. Energy is $\\frac{1}{2}QV = \\frac{1}{2}CV^2$, so the voltage appears squared: $${f3(U)}\\ \\mu\\text{J}$.`,
        more: 'Units check: this answer comes out in microcoulombs. An energy must come out in joules.' },
    ];
    return {
      idea: 'A charged capacitor stores energy equal to half its capacitance times the voltage squared.',
      simple: 'Pumping air into a tire gets harder as the pressure builds. Charging a capacitor is the same. That is where the half comes from.',
      concepts: ['capacitor', 'potentialEnergy', 'charge', 'potential', 'kinetic', 'ratio'],
      figure: fig,
      stem: `A $${uF(C)}$ capacitor is connected to a $${V}\\ \\text{V}$ battery until it is fully charged. How much energy is stored in it?`,
      hint: 'U = ½CV². Keep the microfarads and you get microjoules.',
      ...ordered(vals),
      steps: [
        { title: 'Find the charge.', text: `$Q = CV = (${C}\\ \\mu\\text{F})(${V}\\ \\text{V}) = ${C * V}\\ \\mu\\text{C}$.`, figure: fig },
        { title: 'Find the energy.', text: `$U = \\frac{1}{2}QV = \\frac{1}{2}(${C * V}\\ \\mu\\text{C})(${V}\\ \\text{V}) = ${f3(U)}\\ \\mu\\text{J}$.`, figure: { kind: 'plates', params: { battery: 'removed' }, alt: 'Once charged, the capacitor keeps its stored energy even with the battery unhooked.' } },
        { title: 'Check with the other form.', text: `$U = \\frac{1}{2}CV^2 = \\frac{1}{2}(${C})(${V})^2 = ${f3(U)}\\ \\mu\\text{J}$. The two agree.`, figure: null },
      ],
      mistakes: [
        { id: 'no-half', text: '**Keep the half.** U = ½CV², not CV².' },
        { id: 'energy-is-charge', text: '**CV is charge, not energy.** Energy needs V twice.' },
      ],
      more: 'Why the half: the first bit of charge moves through almost no voltage, the last through all of it. **Three forms:** $U = \\frac{1}{2}CV^2 = \\frac{1}{2}QV = \\frac{Q^2}{2C}$. **Units check:** F·V² = (C/V)·V² = C·V = J.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 9: pulling the plates apart, battery connected or unhooked
const NAMES = { Q: 'charge on each plate', V: 'voltage between the plates', E: 'electric field between the plates', U: 'energy stored in the capacitor' };
const pullFactor = (on, ask, n) => (on ? { Q: 1 / n, V: 1, E: 1 / n, U: 1 / n } : { Q: 1, V: n, E: 1, U: n })[ask];
const pullWrongs = (p) => {
  const r = pullFactor(p.on, p.ask, p.n), o = pullFactor(!p.on, p.ask, p.n), n = p.n;
  const rest = [n, 1 / n, 1, n * n].filter((v) => Math.abs(v - r) > 1e-9 && Math.abs(v - o) > 1e-9);
  return [[o, 'battery-state'], ...rest.map((v) => [v, Math.abs(v - n * n) < 1e-9 ? 'wrong-power' : Math.abs(v - 1) < 1e-9 ? 'ignore-change' : 'ratio-inverted'])];
};
const pull = {
  id: 'em-l9-pull', ref: null, lesson: 9, unit: 10, concept: 'Pulling capacitor plates apart', difficulty: 2, format: 'what happens',
  gold: { n: 2, on: false, ask: 'V' },
  params: (r) => ({ n: pick(r, [2, 3]), on: r() < 0.5, ask: pick(r, ['Q', 'V', 'E', 'U']) }),
  solve: (p) => pullFactor(p.on, p.ask, p.n),
  traps: (p) => { const t = {}; for (const [v, m] of pullWrongs(p)) (t[m] ||= []).push(v); return t; },
  make(p) {
    const { n, on, ask } = p, r = pullFactor(on, ask, n);
    const word = (v) => (Math.abs(v - 1) < 1e-9 ? 'It stays the same.' : Math.abs(v - n) < 1e-9 ? (n === 2 ? 'It doubles.' : 'It triples.') : Math.abs(v - 1 / n) < 1e-9 ? (n === 2 ? 'It halves.' : 'It drops to one third.') : `It becomes ${n * n} times as large.`);
    const fixed = on ? 'The battery stays connected, so the voltage stays fixed.' : 'The battery is unhooked, so the charge has nowhere to go and stays fixed.';
    const chain = on
      ? `$V$ stays the same. $C = \\frac{\\varepsilon_0 A}{d}$ drops by ${n}, so $Q = CV$ drops by ${n}, $E = \\frac{V}{d}$ drops by ${n}, and $U = \\frac{1}{2}CV^2$ drops by ${n}$.`
      : `$Q$ stays the same. $C$ drops by ${n}, so $V = \\frac{Q}{C}$ grows by ${n}$. $E = \\frac{\\sigma}{\\varepsilon_0}$ depends only on the charge, so it stays the same. $U = \\frac{Q^2}{2C}$ grows by ${n}$.`;
    const fig = { kind: 'plates', params: { battery: on ? 'on' : 'removed' }, alt: on ? 'A parallel-plate capacitor connected to a battery.' : 'A charged parallel-plate capacitor with its battery unhooked.' };
    const why = {
      'battery-state': `This is the answer for the battery ${on ? 'unhooked' : 'still connected'}. Here ${on ? 'the battery holds the voltage fixed' : 'the charge is fixed, since it has nowhere to go'}.`,
      'wrong-power': 'Nothing here goes as the gap squared. Capacitance goes as one over the gap, and everything else follows from it to the first power.',
      'ignore-change': `The ${NAMES[ask]} does change. ${on ? 'With the voltage held fixed, the smaller capacitance changes everything else.' : 'With the charge held fixed, the smaller capacitance changes the voltage and energy.'}`,
      'ratio-inverted': 'This goes the wrong way. A wider gap lowers the capacitance; trace what that does with the right quantity held fixed.',
    };
    const choices = [
      { text: word(r), val: r, mistake: null, short: on ? 'With the battery connected, the voltage is fixed; everything else follows from the smaller capacitance.' : 'With the battery unhooked, the charge is fixed; everything else follows from the smaller capacitance.',
        why: `Right. ${fixed} ${chain}`,
        more: on ? 'The energy drops even though you pull against the plates\' attraction: the battery takes back more energy than you put in.' : 'The energy grows because you pull the plates apart against their attraction. Your pull supplies the extra energy.' },
      ...pullWrongs(p).map(([v, m]) => ({ text: word(v), val: v, mistake: m,
        short: { 'battery-state': 'This would be right with the battery in the other state.', 'wrong-power': 'Nothing in a parallel-plate capacitor goes as the gap squared.', 'ignore-change': 'This quantity changes when the capacitance changes.', 'ratio-inverted': 'This change goes the wrong way for a wider gap.' }[m],
        why: `${why[m]} ${chain}`,
        more: 'First ask what the battery holds fixed: voltage if connected, charge if not. Then write each quantity in terms of the fixed one and C.' })),
    ];
    return {
      idea: 'First decide what stays fixed: the voltage if the battery is connected, the charge if it is not. Then follow the capacitance.',
      simple: 'A hose connected to the tap keeps its pressure. A sealed water balloon keeps its water. Which one you have changes what happens when you squeeze.',
      concepts: ['capacitor', 'charge', 'potential', 'field', 'potentialEnergy', 'density'],
      figure: fig,
      stem: `A parallel-plate capacitor is charged by a battery. ${on ? 'With the battery still connected, the' : 'The battery is then unhooked, and the'} plates are pulled apart until the gap is ${n} times as wide. What happens to the ${NAMES[ask]}?`,
      hint: 'Is the battery still connected? That decides whether V or Q stays fixed.',
      choices, answer: 0,
      steps: [
        { title: 'Decide what stays fixed.', text: fixed, figure: fig },
        { title: 'Find the new capacitance.', text: `$C = \\frac{\\varepsilon_0 A}{d}$, so making the gap ${n} times as wide divides $C$ by ${n}.`, figure: { kind: 'bar-compare', params: { before: [1], after: [1 / n], names: ['C before', 'C after'], legend: false }, alt: 'The capacitance before and after the plates are pulled apart.' } },
        { title: 'Follow each quantity.', text: chain, figure: null },
      ],
      mistakes: [
        { id: 'battery-state', text: '**Check the battery.** Connected: V fixed. Unhooked: Q fixed.' },
        { id: 'wrong-power', text: '**Nothing here is squared.** C goes as one over the gap.' },
      ],
      more: `Why the field stays put when unhooked: between the plates $E = \\frac{\\sigma}{\\varepsilon_0}$, and $\\sigma = \\frac{Q}{A}$ hasn't changed. **Limiting case:** a gap change of 1 changes nothing. **Units check:** $\\frac{V}{d}$ and $\\frac{\\sigma}{\\varepsilon_0}$ are both in N/C.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 9: the field between two charged plates
const EPS = 8.85e-12;
const plateField = {
  id: 'em-l9-plate-field', ref: null, lesson: 9, unit: 10, concept: 'Field between charged plates', difficulty: 2, format: 'number',
  gold: { Q: 4, A: 100, slip: 'area' },
  params: (r) => ({ Q: pick(r, [2, 4, 6, 9]), A: pick(r, [50, 100, 200]), slip: r() < 0.5 ? 'area' : 'charge' }),
  solve: (p) => (p.Q * 1e-9) / (EPS * p.A * 1e-4) / 1e3,
  traps: (p) => { const E = (p.Q * 1e-9) / (EPS * p.A * 1e-4) / 1e3; return { 'one-plate': [E / 2], 'sheet-conductor': [2 * E], 'unit-slip': [p.slip === 'area' ? E * 1e-4 : E * 1e3] }; },
  make(p) {
    const { Q, A } = p, s = (Q * 1e-9) / (A * 1e-4), E = s / EPS / 1e3, T = (x) => `$${f3(x)}\\ \\text{kN/C}$`;
    const fig = { kind: 'plates', params: {}, alt: 'Two parallel plates, positive on the left and negative on the right, with the field between them.' };
    const vals = [
      { text: T(E), val: E, mistake: null, short: 'Both plates add their fields between them, giving the charge density over epsilon-naught.',
        why: `Right. $\\sigma = \\frac{Q}{A} = \\frac{${Q} \\times 10^{-9}}{${A} \\times 10^{-4}} = ${f3(s)}\\ \\text{C/m}^2$, and $E = \\frac{\\sigma}{\\varepsilon_0} = ${f3(E)}\\ \\text{kN/C}$.`,
        more: 'Each plate alone makes σ/(2ε₀) on both sides. Between the plates the two fields point the same way and add; outside they cancel.' },
      { text: T(E / 2), val: E / 2, mistake: 'one-plate', short: 'That is the field of just one plate; the other plate doubles it between them.',
        why: `This uses $\\frac{\\sigma}{2\\varepsilon_0}$, the field of one plate alone. Between the plates both fields point from + to −, so they add: $E = \\frac{\\sigma}{\\varepsilon_0} = ${f3(E)}$ kN/C.`,
        more: 'Draw each plate\'s arrows in the gap: away from the positive plate and toward the negative one. They point the same way.' },
      { text: T(2 * E), val: 2 * E, mistake: 'sheet-conductor', short: 'This gives each plate the full sigma over epsilon-naught and then adds them.',
        why: `This gives each plate $\\frac{\\sigma}{\\varepsilon_0}$ and adds them. Each plate's charge sits on its inner face, and together they make $\\frac{\\sigma}{\\varepsilon_0}$ in all: $${f3(E)}$ kN/C.`,
        more: 'A Gaussian box with one face inside a plate\'s metal and one in the gap gives σ/ε₀ directly. That already counts both plates.' },
      p.slip === 'area' ? { text: T(E * 1e-4), val: E * 1e-4, mistake: 'unit-slip', short: 'The area was used in square centimeters; it must be in square meters.',
        why: `This uses $A = ${A}$ m². In square meters the area is $${A} \\times 10^{-4}\\ \\text{m}^2$, which makes the field $10^4$ times larger: $${f3(E)}$ kN/C.`,
        more: 'One square centimeter is 10⁻⁴ m², because each centimeter is 10⁻² m and area has two lengths.' }
        : { text: T(E * 1e3), val: E * 1e3, mistake: 'unit-slip', short: 'Nano means ten to the minus nine, not ten to the minus six.',
        why: `This reads ${Q} nC as $${Q} \\times 10^{-6}$ C, which is microcoulombs. A nanocoulomb is $10^{-9}$ C, so the field is 1000 times smaller: $${f3(E)}$ kN/C.`,
        more: 'Micro is 10⁻⁶ and nano is 10⁻⁹. Writing the power of ten next to each number before you start avoids this slip.' },
    ];
    return {
      idea: 'Between two oppositely charged plates, the field is the charge per area divided by epsilon-naught, the same everywhere in the gap.',
      simple: 'One plate pushes, the other pulls, in the same direction. Between them the two efforts add up. Outside they cancel out.',
      concepts: ['capacitor', 'charge', 'field', 'density', 'gauss'],
      figure: fig,
      stem: `Two large parallel plates, each of area $${A}\\ \\text{cm}^2$, carry charges $+${Q}$ nC and $-${Q}$ nC. They are close together compared with their size. What is the size of the electric field between them? ($\\varepsilon_0 = 8.85 \\times 10^{-12}\\ \\text{C}^2/\\text{N·m}^2$)`,
      hint: 'Find the charge per area in C/m², then divide by ε₀.',
      ...ordered(vals),
      steps: [
        { title: 'Find the charge per area.', text: `$\\sigma = \\frac{Q}{A} = \\frac{${Q} \\times 10^{-9}\\ \\text{C}}{${A} \\times 10^{-4}\\ \\text{m}^2} = ${f3(s)}\\ \\text{C/m}^2$.`, figure: fig },
        { title: 'Add the two plates\' fields.', text: 'Each plate makes $\\frac{\\sigma}{2\\varepsilon_0}$. Between them both point from + to −, so they add to $\\frac{\\sigma}{\\varepsilon_0}$.', figure: { kind: 'sheets', params: { signs: ['+σ', '−σ'], fields: [0, 'right', 0] }, alt: 'The two plates\' fields add between them and cancel outside.' } },
        { title: 'Divide by epsilon-naught.', text: `$E = \\frac{${f3(s)}}{8.85 \\times 10^{-12}} = ${f3(E * 1e3)}\\ \\text{N/C} = ${f3(E)}\\ \\text{kN/C}$.`, figure: null },
      ],
      mistakes: [
        { id: 'one-plate', text: '**Both plates count.** Between them the fields add to σ/ε₀.' },
        { id: 'unit-slip', text: '**Convert cm² to m².** Multiply by 10⁻⁴.' },
      ],
      more: 'Why the field is uniform: each plate is so large that it looks the same from anywhere in the gap. **Limiting case:** outside the plates the two fields cancel, so E = 0. **Units check:** $\\frac{\\text{C/m}^2}{\\text{C}^2/(\\text{N·m}^2)} = \\text{N/C}$.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 9: a spherical capacitor
const K = 8.99e9;
const sphereCap = {
  id: 'em-l9-spherical', ref: null, lesson: 9, unit: 10, concept: 'Capacitance of a spherical capacitor', difficulty: 3, format: 'number',
  gold: { a: 4, m: 1.5 },
  params: (r) => ({ a: pick(r, [2, 4, 5]), m: pick(r, [1.5, 3]) }),
  solve: (p) => { const a = p.a, b = a * p.m; return ((a * b) / (b - a)) * 1e-2 / K * 1e12; },
  traps: (p) => { const a = p.a, b = a * p.m, pf = (x) => x * 1e-2 / K * 1e12; return { 'flat-plates': [pf((a * a) / (b - a))], 'isolated-sphere': [pf(b), pf(a)] }; },
  make(p) {
    const a = p.a, b = a * p.m, pf = (x) => x * 1e-2 / K * 1e12, C = pf((a * b) / (b - a)), T = (x) => `$${f3(x)}\\ \\text{pF}$`;
    const fig = { kind: 'shells', params: {}, alt: 'A metal sphere of radius a carrying +Q inside a concentric thin shell of radius b carrying −Q.' };
    const vals = [
      { text: T(C), val: C, mistake: null, short: 'Add up the field from the sphere to the shell to get the voltage, then divide the charge by it.',
        why: `Right. Between them $E = \\frac{kQ}{r^2}$, so $V = kQ\\left(\\frac{1}{a} - \\frac{1}{b}\\right) = \\frac{kQ(b - a)}{ab}$. Then $C = \\frac{Q}{V} = \\frac{ab}{k(b - a)} = ${f3(C)}$ pF.`,
        more: 'Only the inner sphere\'s charge makes a field in the gap; the shell\'s charge makes none inside it. That is why the field is just kQ/r².' },
      { text: T(pf((a * a) / (b - a))), val: pf((a * a) / (b - a)), mistake: 'flat-plates', short: 'The flat-plate rule only works when the gap is tiny compared with the radius.',
        why: `This uses $\\frac{\\varepsilon_0 A}{d}$ with $A = 4\\pi a^2$ and $d = b - a$. The field is not uniform between curved plates, so find $V$ by adding up the field: $C = \\frac{ab}{k(b - a)}$.`,
        more: 'When b is barely bigger than a, ab is almost a², and the two answers agree. Here the gap is too wide for that.' },
      { text: T(pf(b)), val: pf(b), mistake: 'isolated-sphere', short: 'A sphere alone has capacitance r over k, but the inner sphere and shell work as a pair.',
        why: `This is $\\frac{b}{k}$, the capacitance of the outer shell on its own. The capacitor's voltage is the difference between sphere and shell: $V = kQ\\left(\\frac{1}{a} - \\frac{1}{b}\\right)$.`,
        more: 'An isolated sphere is the limit where the outer shell moves out to infinity, b → ∞. Then ab/(b − a) → a.' },
      { text: T(pf(a)), val: pf(a), mistake: 'isolated-sphere', short: 'This treats the inner sphere as if the outer shell were not there.',
        why: `This is $\\frac{a}{k}$, the inner sphere alone. The shell's $-Q$ lowers the voltage between them, which raises the capacitance to $\\frac{ab}{k(b - a)} = ${f3(C)}$ pF.`,
        more: 'Bringing an opposite charge close lowers the voltage for the same charge. Lower voltage for the same charge means more capacitance.' },
    ];
    return {
      idea: 'For curved plates, find the voltage by adding up the field across the gap. Then the capacitance is the charge over that voltage.',
      simple: 'A ball inside a hollow ball can hold charge. The closer the two surfaces, the more it holds. Far apart, it acts like the small ball alone.',
      concepts: ['capacitor', 'charge', 'field', 'potential', 'integral', 'gauss'],
      figure: fig,
      stem: `A capacitor is made of a metal sphere of radius $a = ${a}$ cm inside a thin concentric metal shell of radius $b = ${b}$ cm. The sphere carries $+Q$ and the shell $-Q$, as shown. What is its capacitance? ($k = 8.99 \\times 10^9\\ \\text{N·m}^2/\\text{C}^2$)`,
      hint: 'Find V between sphere and shell from the field kQ/r², then C = Q/V.',
      ...ordered(vals),
      steps: [
        { title: 'Find the field in the gap.', text: 'A Gaussian sphere between them holds only $+Q$, so $E = \\frac{kQ}{r^2}$ there.', figure: fig },
        { title: 'Add up the field to get the voltage.', text: `$V = \\int_a^b \\frac{kQ}{r^2}dr = kQ\\left(\\frac{1}{a} - \\frac{1}{b}\\right) = \\frac{kQ(b - a)}{ab}$.`, figure: { kind: 'falloff-graph', params: { curves: ['V', 'E'] }, alt: 'In the gap, the field E falls off as one over r squared and the potential V as one over r.' } },
        { title: 'Divide the charge by the voltage.', text: `$C = \\frac{ab}{k(b - a)} = \\frac{(${a / 100})(${b / 100})}{(8.99 \\times 10^9)(${f3((b - a) / 100)})} = ${f3(C)}\\ \\text{pF}$.`, figure: null },
      ],
      mistakes: [
        { id: 'flat-plates', text: '**Curved plates need the integral.** ε₀A/d is for flat plates.' },
        { id: 'isolated-sphere', text: '**Use the voltage between the two.** Not one sphere alone.' },
      ],
      more: 'Why it depends only on shape: doubling Q doubles every field and the voltage, so Q/V stays fixed. **Limiting cases:** b → ∞ gives the lone sphere, a/k; b close to a gives the flat-plate rule. **Units check:** m ÷ (N·m²/C²) = C²/(N·m) = F.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 10: one capacitor in series with a parallel pair
const mixed = {
  id: 'em-l10-mixed', ref: null, lesson: 10, unit: 10, concept: 'Equivalent capacitance of a mixed circuit', difficulty: 2, format: 'number',
  gold: { c1: 6, c2: 2, c3: 4 },
  params: (r) => ({ c1: pick(r, [2, 3, 4, 6, 12]), c2: pick(r, [1, 2, 3, 4, 6]), c3: pick(r, [2, 3, 4, 6]) }),
  valid: (p) => { const { c1, c2, c3 } = p; return distinct([c1 * (c2 + c3) / (c1 + c2 + c3), c1 + (c2 * c3) / (c2 + c3), c1 + c2 + c3, (c3 * (c1 + c2)) / (c1 + c2 + c3)]); },
  solve: (p) => (p.c1 * (p.c2 + p.c3)) / (p.c1 + p.c2 + p.c3),
  traps: (p) => { const { c1, c2, c3 } = p; return { 'swap-rules': [c1 + (c2 * c3) / (c2 + c3)], 'one-rule': [c1 + c2 + c3, (c3 * (c1 + c2)) / (c1 + c2 + c3)] }; },
  make(p) {
    const { c1, c2, c3 } = p, P = c2 + c3, R = (c1 * P) / (c1 + P), sw = c1 + (c2 * c3) / (c2 + c3), all = c1 + c2 + c3, ser = (c3 * (c1 + c2)) / (c1 + c2 + c3), T = (x) => `$${f3(x)}\\ \\mu\\text{F}$`;
    const fig = { kind: 'cap-circuit', params: { layout: 'mixed', labels: ['C_1', 'C_2', 'C_3'] }, alt: 'A battery connected to C_1, which is in series with C_2 and C_3 in parallel.' };
    const vals = [
      { text: T(R), val: R, mistake: null, short: 'Add the parallel pair first, then combine that with the first capacitor in series.',
        why: `Right. Parallel: $C_2 + C_3 = ${P}\\ \\mu\\text{F}$. Series with $C_1$: $\\frac{1}{C} = \\frac{1}{${c1}} + \\frac{1}{${P}}$, so $C = \\frac{${c1} \\cdot ${P}}{${c1} + ${P}} = ${f3(R)}\\ \\mu\\text{F}$.`,
        more: 'The series answer is always smaller than either part. Here it is below both C₁ and the pair, a quick check.' },
      { text: T(sw), val: sw, mistake: 'swap-rules', short: 'This uses the resistor rules: capacitors add in parallel and combine as reciprocals in series.',
        why: `This combines the pair as reciprocals and then adds $C_1$. For capacitors it is the other way round: the parallel pair adds to ${P} μF, and the series step uses reciprocals: $${f3(R)}\\ \\mu\\text{F}$.`,
        more: 'Parallel plates side by side act like one plate with a bigger area, so their capacitances add. That is the opposite of resistors.' },
      { text: T(all), val: all, mistake: 'one-rule', short: 'Only the pair is in parallel; the first capacitor is in series with them.',
        why: `This adds all three as if they were all in parallel. $C_1$ carries the same charge as the pair, so it is in series with them: $${f3(R)}\\ \\mu\\text{F}$.`,
        more: 'Capacitors are in parallel only if both of their ends connect to the same two points. Trace each end with your finger.' },
      { text: T(ser), val: ser, mistake: 'one-rule', short: 'This pairs the wrong two: the first capacitor does not share both ends with the second.',
        why: `This adds $C_1 + C_2$ and puts $C_3$ in series with them. In the circuit, $C_2$ and $C_3$ are the pair that connect to the same two points, so they add first: ${P} μF. Then the series step gives $${f3(R)}\\ \\mu\\text{F}$.`,
        more: 'Combine the innermost group first. Redraw the circuit with that group as one capacitor, and repeat.' },
    ];
    return {
      idea: 'Capacitors side by side add; capacitors in a row combine as reciprocals. Simplify the innermost group first.',
      simple: 'Two buckets side by side hold more together. Buckets stacked in a chain act like a smaller bucket. Combine the side-by-side ones first.',
      concepts: ['capacitor', 'combining', 'charge', 'potential'],
      figure: fig,
      stem: `Three capacitors are connected to a battery, as shown. $C_1 = ${uF(c1)}$ is in series with $C_2 = ${uF(c2)}$ and $C_3 = ${uF(c3)}$, which are in parallel with each other. What is the equivalent capacitance?`,
      hint: 'Which two share both ends? Combine those first.',
      ...ordered(vals),
      steps: [
        { title: 'Combine the parallel pair.', text: `$C_2$ and $C_3$ share both ends, so they add: $C_{23} = ${c2} + ${c3} = ${P}\\ \\mu\\text{F}$.`, figure: fig },
        { title: 'Combine in series.', text: `$\\frac{1}{C} = \\frac{1}{${c1}} + \\frac{1}{${P}}$, so $C = \\frac{${c1} \\cdot ${P}}{${c1} + ${P}} = ${f3(R)}\\ \\mu\\text{F}$.`, figure: { kind: 'cap-circuit', params: { layout: 'series', labels: ['C_1', 'C_23'] }, alt: 'The circuit redrawn: C_1 in series with the combined pair C_23.' } },
        { title: 'Check the size.', text: `A series result is smaller than each part: $${f3(R)} < ${c1}$ and $${f3(R)} < ${P}$.`, figure: null },
      ],
      mistakes: [
        { id: 'swap-rules', text: '**Capacitors are the opposite of resistors.** Parallel adds.' },
        { id: 'one-rule', text: '**Find each group.** Combine the inner group first.' },
      ],
      more: 'Why parallel adds: both capacitors get the battery\'s voltage, so their charges add, and $C = \\frac{Q}{V}$. Series pieces carry the same charge, so their voltages add instead. **Units check:** μF + μF = μF.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 10: the voltage across one of two capacitors in series
const seriesV = {
  id: 'em-l10-series-voltage', ref: null, lesson: 10, unit: 10, concept: 'Voltage across capacitors in series', difficulty: 2, format: 'number',
  gold: { c1: 2, c2: 4, V: 12 },
  params: (r) => ({ c1: pick(r, [2, 3, 4, 6]), c2: pick(r, [2, 3, 4, 6]), V: pick(r, [12, 18, 24]) }),
  valid: (p) => p.c1 !== p.c2,
  solve: (p) => (p.V * p.c2) / (p.c1 + p.c2),
  traps: (p) => ({ 'ratio-inverted': [(p.V * p.c1) / (p.c1 + p.c2)], 'equal-split': [p.V / 2], 'swap-rules': [p.V] }),
  make(p) {
    const { c1, c2, V } = p, Cs = (c1 * c2) / (c1 + c2), Q = Cs * V, V1 = (V * c2) / (c1 + c2), T = (x) => `$${f3(x)}\\ \\text{V}$`;
    const fig = { kind: 'cap-circuit', params: { layout: 'series', labels: ['C_1', 'C_2'], V: 'V' }, alt: 'A battery of voltage V connected to C_1 and C_2 in series.' };
    const vals = [
      { text: T(V1), val: V1, mistake: null, short: 'Both carry the same charge, so the smaller capacitor takes the larger share of the voltage.',
        why: `Right. $C = \\frac{${c1} \\cdot ${c2}}{${c1} + ${c2}} = ${f3(Cs)}\\ \\mu\\text{F}$, so $Q = CV = ${f3(Q)}\\ \\mu\\text{C}$. Then $V_1 = \\frac{Q}{C_1} = \\frac{${f3(Q)}}{${c1}} = ${f3(V1)}$ V.`,
        more: `Check: $V_2 = \\frac{${f3(Q)}}{${c2}} = ${f3(V - V1)}$ V, and the two add to the battery's ${V} V.` },
      { text: T(V - V1), val: V - V1, mistake: 'ratio-inverted', short: 'This is the voltage across the other capacitor; the smaller one gets the bigger share.',
        why: `This splits the voltage in proportion to the capacitances. With equal charges, $V = \\frac{Q}{C}$, so the split goes the other way: $V_1 = ${f3(V1)}$ V.`,
        more: 'A small capacitor needs a big voltage to hold the same charge as a big one. That is why it takes more of the voltage.' },
      { text: T(V / 2), val: V / 2, mistake: 'equal-split', short: 'The voltage splits evenly only when the two capacitors are equal.',
        why: `This splits the battery's voltage in half. Equal halves need equal capacitances; here the charges are equal, so $V_1 = \\frac{Q}{C_1} = ${f3(V1)}$ V.`,
        more: 'Ask what the two have in common. In series it is the charge, not the voltage.' },
      { text: T(V), val: V, mistake: 'swap-rules', short: 'Only capacitors in parallel each get the full battery voltage.',
        why: `This gives $C_1$ the whole battery voltage, as if it were in parallel. In series, the two voltages add to ${V} V, so each gets part: $V_1 = ${f3(V1)}$ V.`,
        more: 'Walk around the loop: the battery\'s rise must equal the sum of the drops across the capacitors.' },
    ];
    return {
      idea: 'Capacitors in series carry the same charge, so the voltage splits with the smaller capacitor taking more.',
      simple: 'Two water tanks fill through one pipe, so they get the same amount. The narrow tank fills higher. The smaller capacitor gets the higher voltage.',
      concepts: ['capacitor', 'combining', 'charge', 'potential'],
      figure: fig,
      stem: `Capacitors $C_1 = ${uF(c1)}$ and $C_2 = ${uF(c2)}$ are connected in series to a battery of voltage $V = ${V}$ V, as shown. What is the voltage across $C_1$?`,
      hint: 'Series capacitors carry the same charge. Find it from the equivalent capacitance.',
      ...ordered(vals),
      steps: [
        { title: 'Find the equivalent capacitance.', text: `$\\frac{1}{C} = \\frac{1}{${c1}} + \\frac{1}{${c2}}$, so $C = ${f3(Cs)}\\ \\mu\\text{F}$.`, figure: fig },
        { title: 'Find the shared charge.', text: `$Q = CV = (${f3(Cs)})(${V}) = ${f3(Q)}\\ \\mu\\text{C}$ on each capacitor.`, figure: { kind: 'bar-compare', params: { before: [Q], after: [Q], names: ['charge on C_1', 'charge on C_2'], legend: false }, alt: 'Both capacitors in series carry the same charge.' } },
        { title: 'Find the voltage across the first.', text: `$V_1 = \\frac{Q}{C_1} = \\frac{${f3(Q)}}{${c1}} = ${f3(V1)}$ V.`, figure: null },
      ],
      mistakes: [
        { id: 'equal-split', text: '**Series means equal charge.** The voltages split as one over C.' },
        { id: 'ratio-inverted', text: '**Smaller capacitor, bigger voltage.** V = Q/C.' },
      ],
      more: `Why the charge is shared: the plates between the two capacitors start neutral and stay connected only to each other, so they get $+Q$ and $-Q$. **Shortcut:** $V_1 = V\\frac{C_2}{C_1 + C_2}$. **Units check:** μC ÷ μF = V.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 10: a slab that fills half the gap or half the area
const partialSlab = {
  id: 'em-l10-partial-slab', ref: null, lesson: 10, unit: 10, concept: 'A dielectric slab that fills part of a capacitor', difficulty: 3, format: 'ratio',
  gold: { part: 'area', k: 3 },
  params: (r) => ({ part: r() < 0.5 ? 'area' : 'gap', k: pick(r, [2, 3, 4, 5]) }),
  solve: (p) => (p.part === 'area' ? (1 + p.k) / 2 : (2 * p.k) / (1 + p.k)),
  traps: (p) => ({ 'swap-rules': [p.part === 'area' ? (2 * p.k) / (1 + p.k) : (1 + p.k) / 2], 'fills-all': [p.k], 'ratio-inverted': [1 / p.k] }),
  make(p) {
    const { part, k } = p, area = part === 'area', ser = (2 * k) / (1 + k), par = (1 + k) / 2, R = area ? par : ser, T = (x) => `$${FR(x)}C_0$`;
    const fig = { kind: 'plates', params: { part }, alt: area ? 'A capacitor with a slab of constant κ filling the whole gap over the bottom half of the plates.' : 'A capacitor with a slab of constant κ covering the whole plate area but filling only the left half of the gap.' };
    const split = area ? 'The slab half and the air half sit side by side, each with half the area and the full gap. They are in parallel.' : 'The slab half and the air half sit one after the other, each with the full area and half the gap. They are in series.';
    const calc = area ? `Each half alone: air $\\frac{1}{2}C_0$, slab $\\frac{\\kappa}{2}C_0$. In parallel they add: $C = \\frac{1 + \\kappa}{2}C_0 = ${FR(par)}C_0$.` : `Each half alone: air $2C_0$, slab $2\\kappa C_0$. In series: $C = \\frac{(2C_0)(2\\kappa C_0)}{2C_0 + 2\\kappa C_0} = \\frac{2\\kappa}{1 + \\kappa}C_0 = ${FR(ser)}C_0$.`;
    const vals = [
      { text: T(R), val: R, mistake: null, short: area ? 'Side by side, the two halves act like capacitors in parallel, so they add.' : 'One after the other, the two halves act like capacitors in series.',
        why: `Right. ${split} ${calc}`,
        more: 'The answer is between C₀ (no slab) and κC₀ (a full slab), as it must be. Partly filling it gives part of the gain.' },
      { text: T(area ? ser : par), val: area ? ser : par, mistake: 'swap-rules', short: area ? 'These halves share the same two plates side by side, so they are in parallel, not series.' : 'These halves sit one after the other between the plates, so they are in series, not parallel.',
        why: `This uses the wrong combining rule. ${split} ${calc}`,
        more: 'Ask whether charge passes from one piece to the other (series) or the two pieces sit side by side on the same plates (parallel).' },
      { text: T(k), val: k, mistake: 'fills-all', short: 'Kappa times the capacitance is only for a slab that fills the whole space.',
        why: `This multiplies by $\\kappa = ${k}$, as if the slab filled everything. It fills only half, so split the capacitor in two: ${calc}`,
        more: 'A partial slab always gives less than κC₀. Some of the field still sits in air.' },
      { text: T(1 / k), val: 1 / k, mistake: 'ratio-inverted', short: 'A dielectric always raises capacitance; it never lowers it.',
        why: `This divides by $\\kappa$. A slab weakens the field for the same charge, which lowers the voltage and raises $C = \\frac{Q}{V}$. ${calc}`,
        more: 'Dividing by κ is right for the voltage when the charge is fixed, not for the capacitance.' },
    ];
    return {
      idea: 'Split a partly filled capacitor into an air part and a slab part, then combine them in series or in parallel.',
      simple: 'Half a window glazed with thick glass still lets some cold in. A half-filled capacitor gets only part of the slab\'s boost. Split it into two parts.',
      concepts: ['capacitor', 'dielectric', 'combining', 'charge', 'field', 'potential'],
      figure: fig,
      stem: `A parallel-plate capacitor has capacitance $C_0$ with air between its plates. A slab with dielectric constant $\\kappa = ${k}$ is slid in. ${area ? 'It fills the whole gap but covers only half the plate area' : 'It covers the whole plate area but fills only half the gap'}, as shown. What is the new capacitance?`,
      hint: 'Treat the slab part and the air part as two capacitors. Are they side by side or one after the other?',
      ...ordered(vals),
      steps: [
        { title: 'Split it into two capacitors.', text: split, figure: fig },
        { title: 'Find each part and combine.', text: calc, figure: { kind: 'cap-circuit', params: { layout: area ? 'parallel' : 'series', labels: ['air', 'slab'], battery: area ? false : true }, alt: area ? 'The air part and the slab part in parallel.' : 'The air part and the slab part in series.' } },
        { title: 'Check the range.', text: `The answer, $${FR(R)}C_0$, is between $C_0$ and $\\kappa C_0 = ${k}C_0$.`, figure: null },
      ],
      mistakes: [
        { id: 'fills-all', text: '**κC₀ is only for a full slab.** Split it into parts.' },
        { id: 'swap-rules', text: '**Side by side: parallel. One after the other: series.**' },
      ],
      more: 'Why splitting works: the boundary between slab and air lies along the field (parallel) or across it (series), so each part behaves like its own capacitor. **Limiting case:** κ = 1 gives back C₀. **Units check:** the answer is a multiple of C₀.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Lesson 10: bound charge on the faces of a dielectric slab
const bound = {
  id: 'em-l10-bound', ref: null, lesson: 10, unit: 10, concept: 'Bound charge on a dielectric', difficulty: 3, format: 'symbolic',
  gold: { k: 4, ask: 'bound' },
  params: (r) => ({ k: pick(r, [3, 4, 5, 6]), ask: r() < 0.5 ? 'bound' : 'field' }),
  solve: (p) => (p.ask === 'bound' ? (p.k - 1) / p.k : 1 / p.k),
  traps: (p) => (p.ask === 'bound' ? { 'bound-free': [1 / p.k], 'all-cancel': [1], 'ratio-inverted': [p.k - 1] } : { 'bound-free': [(p.k - 1) / p.k], 'ignore-change': [1], 'ratio-inverted': [p.k] }),
  make(p) {
    const { k } = p, R = (k - 1) / k;
    if (p.ask === 'field') return boundField(p);
    const fig = { kind: 'plates', params: { slab: true, bound: true }, alt: 'A capacitor filled with a dielectric slab; thin layers of opposite bound charge sit on the slab\'s faces next to each plate.' };
    const vals = [
      { text: `$\\frac{${k - 1}}{${k}}\\sigma$`, val: R, mistake: null, short: 'The bound charge cancels just enough of the plates\' charge to cut the field by kappa.',
        why: `Right. The field drops from $\\frac{\\sigma}{\\varepsilon_0}$ to $\\frac{\\sigma}{\\kappa\\varepsilon_0}$, so the net charge the field sees is $\\frac{\\sigma}{\\kappa}$. The bound charge makes up the rest: $\\sigma - \\frac{\\sigma}{${k}} = \\frac{${k - 1}}{${k}}\\sigma$.`,
        more: 'The bound charge is always less than the plates\' own charge, so the field is weakened but never reversed.' },
      { text: `$\\frac{1}{${k}}\\sigma$`, val: 1 / k, mistake: 'bound-free', short: 'That is what is left after the bound charge cancels part of the plates\' charge.',
        why: `$\\frac{\\sigma}{${k}}$ is the net charge density the field sees. The bound charge is the part that was cancelled: $\\sigma - \\frac{\\sigma}{${k}} = \\frac{${k - 1}}{${k}}\\sigma$.`,
        more: 'Write net = plate charge − bound charge, then solve for the bound charge.' },
      { text: '$\\sigma$', val: 1, mistake: 'all-cancel', short: 'If the bound charge matched the plates exactly, the field in the slab would be zero.',
        why: `Equal bound charge would cancel the field entirely, as in a metal. A dielectric only weakens the field by $\\kappa = ${k}$, so the bound charge is $\\frac{${k - 1}}{${k}}\\sigma$.`,
        more: 'A metal is like a dielectric with κ → ∞: then the bound charge does approach σ.' },
      { text: `$${k - 1}\\sigma$`, val: k - 1, mistake: 'ratio-inverted', short: 'Bound charge bigger than the plates\' charge would flip the field inside the slab.',
        why: `This is larger than $\\sigma$. Then the net charge would change sign and the field in the slab would point backward. The bound charge is $\\sigma\\left(1 - \\frac{1}{${k}}\\right) = \\frac{${k - 1}}{${k}}\\sigma$.`,
        more: 'Check against the limits: κ = 1 (no slab) must give no bound charge, and large κ must approach σ.' },
    ];
    return {
      idea: 'A dielectric polarizes, putting bound charge on its faces that cancels part of the plates\' charge and weakens the field.',
      simple: 'Put a crowd between two magnets and everyone turns a little. The turned crowd partly blocks the magnets. A dielectric weakens the field the same way.',
      concepts: ['capacitor', 'dielectric', 'charge', 'field', 'density', 'polarize'],
      figure: fig,
      stem: `A parallel-plate capacitor's plates carry charge densities $+\\sigma$ and $-\\sigma$, and the battery has been removed. A slab with dielectric constant $\\kappa = ${k}$ fills the gap. Its molecules line up, leaving bound charge on its two faces, as shown. What is the size of the bound charge density on each face?`,
      hint: 'The slab divides the field by κ. What net charge density would give that field?',
      ...ordered(vals),
      steps: [
        { title: 'Find the field without the slab.', text: 'With only the plates, $E_0 = \\frac{\\sigma}{\\varepsilon_0}$.', figure: { kind: 'plates', params: {}, alt: 'The capacitor without the slab.' } },
        { title: 'Find the field with the slab.', text: `The slab divides it by $\\kappa$: $E = \\frac{\\sigma}{${k}\\varepsilon_0}$. So the net charge density the field sees is $\\frac{\\sigma}{${k}}$.`, figure: fig },
        { title: 'Find the bound charge.', text: `Net = plates − bound: $\\frac{\\sigma}{${k}} = \\sigma - \\sigma_b$, so $\\sigma_b = \\frac{${k - 1}}{${k}}\\sigma$.`, figure: null },
      ],
      mistakes: [
        { id: 'bound-free', text: '**σ/κ is what is left.** The bound charge is the part cancelled.' },
        { id: 'all-cancel', text: '**A dielectric only weakens the field.** Only a metal cancels it.' },
      ],
      more: 'Why the faces: inside the slab, the lined-up molecules\' ends cancel each other. Only the layers at the two faces are left uncancelled. **Limiting cases:** κ = 1 gives zero; large κ approaches σ. **Units check:** a charge density, C/m².',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// The field-in-the-slab version of the bound charge question.
function boundField(p) {
  const { k } = p, fig = { kind: 'plates', params: { slab: true, bound: true }, alt: 'A capacitor filled with a dielectric slab; thin layers of opposite bound charge sit on the slab\'s faces next to each plate.' };
  const vals = [
    { text: `$\\frac{1}{${k}}E_0$`, val: 1 / k, mistake: null, short: 'The bound charge cancels part of the plates\' charge, weakening the field by kappa.',
      why: `Right. The bound charge on the slab's faces is $\\frac{${k - 1}}{${k}}\\sigma$, opposite to the nearby plate. The field sees $\\sigma - \\frac{${k - 1}}{${k}}\\sigma = \\frac{\\sigma}{${k}}$, so $E = \\frac{E_0}{${k}}$.`,
      more: 'With the battery removed, the plates\' charge is fixed. So the voltage, E times d, also drops by κ, and the capacitance rises by κ.' },
    { text: `$\\frac{${k - 1}}{${k}}E_0$`, val: (k - 1) / k, mistake: 'bound-free', short: 'This is the share of the field the bound charge cancels, not what is left.',
      why: `The bound charge cancels $\\frac{${k - 1}}{${k}}$ of the plates' charge. What is left for the field is the other part: $1 - \\frac{${k - 1}}{${k}} = \\frac{1}{${k}}$, so $E = \\frac{E_0}{${k}}$.`,
      more: 'Write the field as coming from the net charge density: plates minus bound. Then divide by epsilon-naught.' },
    { text: '$E_0$', val: 1, mistake: 'ignore-change', short: 'The slab\'s bound charge changes the field even though the plates\' charge is unchanged.',
      why: `The plates' charge is unchanged, but the slab's bound charge partly cancels it. The field inside drops to $\\frac{E_0}{${k}}$.`,
      more: 'The field depends on all the charge nearby, not only the charge on the plates. The slab adds bound charge of its own.' },
    { text: `$${k}E_0$`, val: k, mistake: 'ratio-inverted', short: 'A dielectric weakens the field inside it; it never strengthens it.',
      why: `This multiplies by $\\kappa$. The bound charge opposes the plates' charge, so the field gets weaker: $\\frac{E_0}{${k}}$. It is the capacitance that grows by $\\kappa$.`,
      more: 'Remember which way each quantity moves when a slab goes in with the charge fixed: C up by κ; V and E down by κ.' },
  ];
  return {
    idea: 'A dielectric polarizes, putting bound charge on its faces that cancels part of the plates\' charge and weakens the field.',
    simple: 'Put a crowd between two magnets and everyone turns a little. The turned crowd partly blocks the magnets. A dielectric weakens the field the same way.',
    concepts: ['capacitor', 'dielectric', 'charge', 'field', 'density', 'polarize', 'potential'],
    figure: fig,
    stem: `A parallel-plate capacitor's plates carry charge densities $+\\sigma$ and $-\\sigma$, and the battery has been removed. The field between them is $E_0$. A slab with dielectric constant $\\kappa = ${k}$ is slid in to fill the gap. Its molecules line up, leaving bound charge on its two faces, as shown. What is the field inside the slab now?`,
    hint: 'How much of the plates\' charge does the bound charge cancel?',
    ...ordered(vals),
    steps: [
      { title: 'Start with the field from the plates.', text: 'Without the slab, $E_0 = \\frac{\\sigma}{\\varepsilon_0}$.', figure: { kind: 'plates', params: {}, alt: 'The capacitor without the slab.' } },
      { title: 'Subtract the bound charge.', text: `The slab's faces carry $\\frac{${k - 1}}{${k}}\\sigma$, opposite to the plates, so the net is $\\frac{\\sigma}{${k}}$.`, figure: fig },
      { title: 'Find the new field.', text: `$E = \\frac{\\sigma}{${k}\\varepsilon_0} = \\frac{E_0}{${k}}$.`, figure: null },
    ],
    mistakes: [
      { id: 'bound-free', text: '**What is cancelled is not what is left.** The field sees σ/κ.' },
      { id: 'ratio-inverted', text: '**A slab weakens the field.** It is C that grows by κ.' },
    ],
    more: 'Why the field drops: the lined-up molecules put negative charge next to the positive plate and positive charge next to the negative one. **Limiting case:** κ = 1 changes nothing. **Units check:** a multiple of $E_0$, in N/C.',
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Lesson 10: a charged capacitor connected to an uncharged one
const reconnect = {
  id: 'em-l10-reconnect', ref: null, lesson: 10, unit: 10, concept: 'Sharing charge between two capacitors', difficulty: 2, format: 'number',
  gold: { c1: 4, c2: 2, V: 12 },
  params: (r) => ({ c1: pick(r, [2, 3, 4, 6]), c2: pick(r, [2, 3, 4, 6]), V: pick(r, [12, 24, 30]) }),
  valid: (p) => p.c1 !== p.c2,
  solve: (p) => (p.c1 * p.V) / (p.c1 + p.c2),
  traps: (p) => ({ 'equal-split': [p.V / 2], 'ignore-change': [p.V], 'ratio-inverted': [(p.c2 * p.V) / (p.c1 + p.c2)] }),
  make(p) {
    const { c1, c2, V } = p, Q = c1 * V, Vf = Q / (c1 + c2), T = (x) => `$${f3(x)}\\ \\text{V}$`;
    const fig = { kind: 'cap-circuit', params: { layout: 'parallel', battery: false, labels: ['C_1', 'C_2'] }, alt: 'Two capacitors, C_1 and C_2, connected to each other with no battery.' };
    const vals = [
      { text: T(Vf), val: Vf, mistake: null, short: 'The charge is conserved and spreads until both capacitors have the same voltage.',
        why: `Right. $Q = C_1V_0 = (${c1})(${V}) = ${Q}\\ \\mu\\text{C}$ is conserved. Connected, they share one voltage and act like ${c1} + ${c2} = ${c1 + c2} μF, so $V = \\frac{${Q}}{${c1 + c2}} = ${f3(Vf)}$ V.`,
        more: 'Some energy is lost as heat in the wires while charge flows, even though the charge itself is conserved.' },
      { text: T(V / 2), val: V / 2, mistake: 'equal-split', short: 'Halving the voltage only happens when the two capacitors are equal.',
        why: `This halves the voltage. The charge spreads in proportion to capacitance, not equally: $V = \\frac{C_1V_0}{C_1 + C_2} = ${f3(Vf)}$ V.`,
        more: 'Bigger capacitors take a bigger share of the charge at the same voltage, since Q = CV.' },
      { text: T(V), val: V, mistake: 'ignore-change', short: 'Charge flows onto the uncharged capacitor, so the voltage must drop.',
        why: `This keeps the starting voltage. Once connected, charge flows onto $C_2$, so less is left on $C_1$ and its voltage drops to $${f3(Vf)}$ V.`,
        more: 'The voltage stays at its starting value only if a battery holds it there. Here the battery was disconnected.' },
      { text: T((c2 * V) / (c1 + c2)), val: (c2 * V) / (c1 + c2), mistake: 'ratio-inverted', short: 'This puts the second capacitance on top; the charge started on the first.',
        why: `This uses $\\frac{C_2V_0}{C_1 + C_2}$. The charge to share came from $C_1$, so $V = \\frac{C_1V_0}{C_1 + C_2} = ${f3(Vf)}$ V.`,
        more: 'Check a limit: if C₂ were tiny, almost no charge would leave C₁, and the voltage should stay near the starting value.' },
    ];
    return {
      idea: 'When a charged capacitor is joined to an uncharged one, the charge is conserved and both end at one shared voltage.',
      simple: 'Connect a full water tank to an empty one with a pipe. Water flows until both levels match. The total water stays the same.',
      concepts: ['capacitor', 'charge', 'potential', 'conservation', 'combining', 'potentialEnergy'],
      figure: fig,
      stem: `Capacitor $C_1 = ${uF(c1)}$ is charged to $${V}$ V and disconnected from its battery. It is then connected across an uncharged capacitor $C_2 = ${uF(c2)}$, as shown. What is the final voltage across them?`,
      hint: 'The total charge stays the same. In the end, both share one voltage.',
      ...ordered(vals),
      steps: [
        { title: 'Find the charge to share.', text: `$Q = C_1V_0 = (${c1}\\ \\mu\\text{F})(${V}\\ \\text{V}) = ${Q}\\ \\mu\\text{C}$.`, figure: { kind: 'plates', params: { battery: 'removed' }, alt: 'C_1 charged, with its battery unhooked.' } },
        { title: 'Share it at one voltage.', text: `Joined, they are in parallel: $C = ${c1} + ${c2} = ${c1 + c2}\\ \\mu\\text{F}$, holding the same ${Q} μC.`, figure: fig },
        { title: 'Find the voltage.', text: `$V = \\frac{Q}{C} = \\frac{${Q}}{${c1 + c2}} = ${f3(Vf)}$ V.`, figure: null },
      ],
      mistakes: [
        { id: 'equal-split', text: '**Shares go by capacitance.** Equal only for equal capacitors.' },
        { id: 'ignore-change', text: '**No battery holds the voltage.** It drops as charge spreads.' },
      ],
      more: `Why energy is lost: before, $U = \\frac{Q^2}{2C_1}$; after, $\\frac{Q^2}{2(C_1 + C_2)}$, which is smaller. The difference heats the wires. **Limiting case:** $C_2 \\to 0$ leaves ${V} V. **Units check:** μC ÷ μF = V.`,
    };
  },
};

export const UNIT10_LESSONS = [geometry, energy, pull, plateField, sphereCap, mixed, seriesV, partialSlab, bound, reconnect];
