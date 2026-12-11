// Unit 9 twins about electric potential: graphs along a path, zero-potential points, equipotential maps and V–x slopes.
import { pick } from './templates.js';

const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const range = (n, a, b) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

// ---------------------------------------------------------------------------------------------------------------
// The graph of potential along a path past two equal charges (reference r16)
// Charges at x = ±1. 'between': S → T along the line joining them (x from −0.75 to 0.75). 'bisector': S → T up the middle (y from −1.5 to 1.5).
const pathCurves = (p) => {
  const ts = range(31, p.along === 'between' ? -0.75 : -1.5, p.along === 'between' ? 0.75 : 1.5), s = p.q;
  const V = (t) => (p.along === 'between' ? 1 / Math.abs(t + 1) + 1 / Math.abs(1 - t) : 2 / Math.hypot(1, t));
  const E = (t) => (p.along === 'between' ? 1 / (t + 1) ** 2 - 1 / (1 - t) ** 2 : (2 * t) / (1 + t * t) ** 1.5); // the field along the path
  const one = (t) => (p.along === 'between' ? 1 / Math.abs(t + 1) : 1 / Math.hypot(1, t + 0.0001) * (t < 0 ? 1.6 : 0.6)); // nearer charge only
  return {
    right: ts.map((t) => [t, s * V(t)]),
    field: ts.map((t) => [t, s * E(t)]),
    zero: ts.map((t) => [t, s * (V(t) - V(0))]),
    one: ts.map((t) => [t, s * (p.along === 'between' ? one(t) : 1 / Math.hypot(1.6, t + 1.5))]),
  };
};
const KINDS9 = ['right', 'field', 'zero', 'one'];
const pathGraph = {
  id: 'em-u9-path-graph', ref: 'r16', unit: 9, concept: 'Potential along a path past two equal charges', difficulty: 3, format: 'pick a graph',
  gold: { along: 'between', q: 1, perm: [2, 0, 3, 1] },
  params: (r) => {
    const perm = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    return { along: r() < 0.5 ? 'between' : 'bisector', q: r() < 0.5 ? 1 : -1, perm };
  },
  solve: (p) => `graph ${p.perm[0] + 1}`,
  traps: (p) => ({ 'mix-V-E': [`graph ${p.perm[1] + 1}`], 'opposite-cancel': [`graph ${p.perm[2] + 1}`], 'one-source': [`graph ${p.perm[3] + 1}`] }),
  make(p) {
    const c = pathCurves(p), pos = p.q > 0, sgn = pos ? '+' : '−', mid = p.along === 'between';
    const slots = []; KINDS9.forEach((k, i) => { slots[p.perm[i]] = { points: c[k], label: `graph ${p.perm[i] + 1}` }; });
    const G = (k) => `graph ${p.perm[KINDS9.indexOf(k)] + 1}`;
    const shape = mid ? (pos ? 'dips to a low point at M but stays positive' : 'rises to a high point at M but stays negative') : (pos ? 'rises to a peak at M and stays positive' : 'falls to a low point at M and stays negative');
    const fig = { kind: 'path-charges', params: { q: sgn, along: p.along }, alt: `Two equal ${pos ? 'positive' : 'negative'} charges. A path runs from S to T ${mid ? 'along the line between them' : 'up the middle, crossing the line between them at M'}.` };
    const grid = { kind: 'graph-grid', params: { graphs: slots, y: 'V' }, alt: 'Four small graphs of potential against position along the path, labeled graph 1 to graph 4.' };
    const both = { kind: 'graph-grid', params: { graphs: slots, y: 'V', path: { q: sgn, along: p.along } }, alt: `${fig.alt} Below, four small graphs of potential along the path, labeled graph 1 to graph 4.` };
    const choices = [
      { text: Cap(G('right')), val: G('right'), mistake: null, short: `Two ${pos ? 'positive' : 'negative'} charges add their potentials, so V never reaches zero and is ${mid ? 'smallest in size' : 'biggest in size'} at M.`,
        why: `Right. Potential adds as plain numbers: $V = \\frac{kq}{r_1} + \\frac{kq}{r_2}$. Both terms are ${pos ? 'positive' : 'negative'} everywhere, so V never crosses zero. Along this path it ${shape}.`,
        more: mid ? 'Near either charge one term blows up, so V is biggest in size at the ends. At M both distances are as large as they get on this path, so V is smallest in size there, but not zero.' : 'M is the point on this path closest to both charges, so both terms are biggest there. Moving away along the middle, both distances grow and V fades toward zero.' },
      { text: Cap(G('field')), val: G('field'), mistake: 'mix-V-E', short: 'That graph crosses zero at M and changes sign. That is how the field behaves, not the potential.',
        why: `This graph matches the field along the path, which is zero at M and points opposite ways on each side. Potential is a plain number with no direction, so the two charges' potentials add, never cancel.`,
        more: 'At M the two fields cancel because they point opposite ways. The two potentials add because potential has no direction.' },
      { text: Cap(G('zero')), val: G('zero'), mistake: 'opposite-cancel', short: 'The two charges have the same sign, so their potentials add at M instead of cancelling.',
        why: `This graph has V = 0 at M. That would need the charges' potentials to cancel, which happens only between opposite charges. Here both are ${pos ? 'positive' : 'negative'}, so at M, $V = \\frac{2kq}{d}$, not zero.`,
        more: 'Zero potential at a midpoint is a feature of a positive and a negative charge of equal size. With like charges, the potential at the midpoint is double one charge\'s.' },
      { text: Cap(G('one')), val: G('one'), mistake: 'one-source', short: 'That graph follows only one charge. The other charge adds its own potential everywhere.',
        why: `This graph changes steadily from one end to the other, as if only one charge were there. The second charge adds a matching contribution, which makes the graph symmetric about M.`,
        more: 'The setup is a mirror image across M, so the potential graph must be a mirror image too. A graph that is lopsided must be missing a charge.' },
    ];
    return {
      idea: 'Potential from two like charges adds as plain numbers. It never cancels, and its graph is a mirror image about the middle.',
      simple: 'Two campfires warm you at once. Standing between them, you feel heat from both, and they add up. They never cancel each other out. Potential from two like charges works the same way.',
      concepts: ['charge', 'potential', 'field', 'symmetry', 'slope'],
      figure: both,
      stem: `Two equal ${pos ? 'positive' : 'negative'} charges are fixed in place, as shown. A path runs from point S to point T ${mid ? 'along the line between them, passing the midpoint M' : 'along the line through their midpoint M, at right angles to the line joining them'}. The four graphs show possible plots of the electric potential V along the path from S to T. Which one is correct: graph 1, graph 2, graph 3, or graph 4?`,
      hint: 'Does potential have a direction? Can two like charges\' potentials cancel?',
      choices, answer: 0,
      steps: [
        { title: 'Potential adds as plain numbers.', text: `Each charge adds $\\frac{kq}{r}$, with its sign. Both charges are ${pos ? 'positive' : 'negative'}, so both terms are ${pos ? 'positive' : 'negative'} everywhere, and V can never be zero.`,
          figure: grid },
        { title: 'Use the mirror symmetry about M.', text: 'The setup looks the same reflected across M, so the graph must be a mirror image about M. That rules out any lopsided graph.',
          figure: fig },
        { title: `Find where V is biggest in size.`, text: mid ? 'Near either charge, one distance is tiny, so V is huge in size at both ends. At M both distances are large, so V is smallest in size there.' : 'At M the path is closest to both charges, so V is biggest in size there. Farther out, both distances grow and V fades.', figure: null },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Potential isn\'t the field.** Fields can cancel at M; like-charge potentials never do.' },
        { id: 'opposite-cancel', text: '**Only opposite charges give zero at the midpoint.** Like charges double it.' },
      ],
      more: `Why fields cancel but potentials don't: field is an arrow, and the two arrows at M point opposite ways. Potential is a number, so it only adds. **Limiting case:** far along the path, V fades toward zero. **Check:** the field at each point is minus the slope of the correct graph, and its slope is zero at M, matching the zero field there.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Potential at points equally far from +Q and −Q (reference r19)
const dipolePoints = {
  id: 'em-u9-dipole-points', ref: 'r19', unit: 9, concept: 'Potential at points equally far from opposite charges', difficulty: 2, format: 'comparison',
  gold: { flip: false, ya: 55, yb: 165 },
  params: (r) => ({ flip: r() < 0.5, ya: pick(r, [35, 55, 70]), yb: pick(r, [140, 160, 180]) }),
  solve: () => 'zero-E',
  traps: () => ({ 'mix-V-E': ['nonzero', 'zero-zero', 'nearer'] }),
  make(p) {
    const L = p.flip ? -1 : 1, near = Math.abs(p.ya - 100) < Math.abs(p.yb - 100) ? 'A' : 'B', far = near === 'A' ? 'B' : 'A';
    const fig = { kind: 'field-lines', params: { charges: [{ x: 160 - 70 * L, y: 100, q: 1 }, { x: 160 + 70 * L, y: 100, q: -1 }], points: [{ x: 160, y: p.ya, label: 'A' }, { x: 160, y: p.yb, label: 'B' }] }, alt: `A positive charge and an equal negative charge, with field lines between them. Points A and B lie on the line halfway between them, ${near} closer to the charges.` };
    const choices = [
      { text: 'The potential is zero at both points, but the electric field is not zero at either.', val: 'zero-E', mistake: null, short: 'Each point is equally far from both charges, so their potentials cancel. Their fields, though, point the same way.',
        why: 'Right. At each point $V = \\frac{kQ}{r} + \\frac{k(-Q)}{r} = 0$, because the distances are equal. But both fields point toward the negative charge\'s side, so they add to a field that is not zero.',
        more: 'Potential is a number, so equal and opposite contributions cancel. Field is an arrow, and here both arrows lean toward the negative charge, so their sideways parts add.' },
      { text: 'The potential is not zero at either point, because there is an electric field at both.', val: 'nonzero', mistake: 'mix-V-E', short: 'A field tells you how potential changes, not what its value is.',
        why: 'This assumes a nonzero field means a nonzero potential. The field is the slope of potential, not its value. On the middle line, $V = \\frac{kQ}{r} - \\frac{kQ}{r} = 0$ even though the field is not zero.',
        more: 'Think of a hillside right at sea level: it can be at zero height and still slope steeply. Zero potential with a strong field is the same idea.' },
      { text: 'The potential is zero at both points, so the electric field is zero at both too.', val: 'zero-zero', mistake: 'mix-V-E', short: 'Zero potential doesn\'t mean zero field. The field depends on how potential changes nearby.',
        why: 'Zero potential doesn\'t mean zero field. Move slightly toward the positive charge and V rises; move toward the negative one and V falls. That change means there is a field.',
        more: 'The field points from the positive charge\'s side toward the negative charge\'s side, straight across the middle line, at every point on it.' },
      { text: `The potential is greater at ${near} than at ${far}, because ${near} is closer to the charges.`, val: 'nearer', mistake: 'mix-V-E', short: `Being closer makes the field at ${near} stronger, but the potential is still zero.`,
        why: `Point ${near} is closer, so the field there is stronger. But at every point on the middle line the two potentials cancel exactly, whatever the distance. So both are zero.`,
        more: 'Closer to the charges, each charge\'s potential is bigger, but the two still cancel. Only the field, which is an arrow, gets stronger.' },
    ];
    return {
      idea: 'Halfway between equal and opposite charges, their potentials cancel, but their fields point the same way and add.',
      simple: 'A person who gives you five dollars and another who takes five leave you with nothing extra. But if both push you the same way, you still move. Potential cancels; field does not.',
      concepts: ['charge', 'potential', 'field', 'fieldLine', 'vector', 'equipotential', 'slope'],
      figure: fig,
      stem: `A charge $+Q$ and a charge $-Q$ are fixed in place, as shown with their field lines. Point A and point B both lie on the line halfway between the charges, so each is equally far from $+Q$ and $-Q$. Which statement about the electric potential and the electric field at point A and point B is correct? (Take the potential far away to be zero.)`,
      hint: 'Potential is a plain number; field is an arrow. Add each separately.',
      choices, answer: 0,
      steps: [
        { title: 'Add the potentials as numbers.', text: 'Each point is a distance $r$ from both charges, so $V = \\frac{kQ}{r} + \\frac{k(-Q)}{r} = 0$. This holds at every point on the middle line.',
          figure: { kind: 'charges-shape', params: { charges: ['+Q', '−Q'], dist: ['r', 'r'], point: 'A', at: 0.5 }, alt: 'Point A equally far from +Q and −Q.' } },
        { title: 'Add the fields as arrows.', text: 'The positive charge\'s field points away from it, and the negative charge\'s field points toward it. On the middle line both lean the same way, toward the negative charge\'s side, so they add.',
          figure: fig },
        { title: 'Compare the two results.', text: 'So at both points the potential is zero and the field is not. A zero potential says nothing about whether the field is zero.', figure: null },
      ],
      mistakes: [
        { id: 'mix-V-E', text: '**Zero potential is not zero field.** Field is the slope of potential, not its value.' },
        { id: 'opposite-cancel', text: '**Opposite charges cancel potential, not field.** Their fields add on the middle line.' },
      ],
      more: 'Why the field is not zero: moving off the middle line toward $+Q$, V rises; toward $-Q$, it falls. That slope is the field, pointing toward lower potential. **Limiting case:** very far up the middle line, both V and the field fade to zero. **Check:** the middle line is an equipotential, and the field crosses it at a right angle, as field lines always cross equipotentials.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Which way a released charge moves on an equipotential map (reference r28)
const equiMove = {
  id: 'em-u9-equi-move', ref: 'r28', unit: 9, concept: 'Which way a released charge moves', difficulty: 2, format: 'claim and reason',
  gold: { up: true, electron: true },
  params: (r) => ({ up: r() < 0.5, electron: r() < 0.7 }),
  // up: potential increases to the right. Positive charges go toward lower V; electrons toward higher V.
  solve: (p) => ((p.up === p.electron) ? 'right' : 'left'),
  traps: (p) => { const right = p.up === p.electron ? 'right' : 'left'; return { [p.electron ? 'with-field' : 'ignore-q-sign']: [right === 'right' ? 'left' : 'right'], 'stays-equipotential': ['along'], 'mix-V-E': ['still'] }; },
  make(p) {
    const values = p.up ? [10, 20, 30, 40] : [40, 30, 20, 10], dir = p.up === p.electron ? 'right' : 'left', other = dir === 'right' ? 'left' : 'right';
    const who = p.electron ? 'An electron' : 'A proton', whoL = p.electron ? 'electron' : 'proton', fieldDir = p.up ? 'left' : 'right';
    const hi = p.up ? 'right' : 'left';
    const base = { values, particle: { at: 1.5, label: whoL, sign: p.electron ? '−' : '+' } };
    const choices = [
      { text: `To the ${dir}, toward ${dir === hi ? 'higher' : 'lower'} potential, because ${p.electron ? 'a negative charge is pushed against the field' : 'a positive charge is pushed along the field'}.`, val: dir, mistake: null, short: p.electron ? 'Negative charges are pushed opposite to the field, which means toward higher potential.' : 'Positive charges are pushed along the field, which means toward lower potential.',
        why: `Right. The field points from high to low potential, here to the ${fieldDir}. The force on the ${whoL} is $qE$, ${p.electron ? 'and its negative charge makes the force point opposite to E' : 'pointing the same way as E'}: to the ${dir}.`,
        more: p.electron ? 'An electron loses potential energy moving to higher potential, since $\\Delta U = q\\Delta V$ with $q < 0$. Like a ball rolling downhill, it moves the way that lowers its energy.' : 'A proton loses potential energy moving to lower potential. It moves the way that lowers its energy, like a ball rolling downhill.' },
      { text: `To the ${other}, toward ${other === hi ? 'higher' : 'lower'} potential, because ${p.electron ? 'charges move along the field' : 'charges move toward higher potential'}.`, val: other, mistake: p.electron ? 'with-field' : 'ignore-q-sign', short: p.electron ? 'The field shows the push on a positive charge. An electron is pushed the opposite way.' : 'A positive charge loses energy moving to lower potential, so that is the way it goes.',
        why: p.electron ? `The field arrows show the push on a positive charge. The ${whoL} is negative, so the force $qE$ points opposite to E: to the ${dir}, not the ${other}.` : `A proton gains energy moving to higher potential, so it won't go that way on its own. It is pushed along the field, to the ${dir}.`,
        more: 'Write F = qE with the sign of q. A negative q flips the force arrow relative to the field arrow.' },
      { text: 'Up or down the page, along the dashed line it starts on, because no work is needed to move along it.', val: 'along', mistake: 'stays-equipotential', short: 'The force crosses equipotential lines at right angles, so it can\'t push the charge along one.',
        why: 'Moving along an equipotential line takes no work, but that doesn\'t make the charge move that way. The force is perpendicular to the lines, so a charge released from rest moves straight across them.',
        more: 'Equipotential lines are like the lines on a hiking map. A ball released on a hillside rolls straight downhill, across those lines, not along them.' },
      { text: 'It stays where it is, because the potential is the same everywhere along its line.', val: 'still', mistake: 'mix-V-E', short: 'What matters is how potential changes from line to line, and it does change here.',
        why: `Potential is constant along the line, but it changes from one line to the next. That change is the field, $E = \\frac{10\\ \\text{V}}{\\text{spacing}}$, pointing ${fieldDir}, so there is a force on the ${whoL}.`,
        more: 'A charge stays put only where the field is zero, which means the potential is the same in every direction around it, not just along one line.' },
    ];
    return {
      idea: 'Positive charges move toward lower potential, along the field. Negative charges move toward higher potential, against the field.',
      simple: 'A ball let go on a hill rolls downhill. A helium balloon let go floats up. Positive charges act like the ball. Negative charges act like the balloon.',
      concepts: ['charge', 'potential', 'field', 'equipotential', 'electron', 'work', 'force', 'vector', 'potentialEnergy'],
      figure: { kind: 'equipotentials', params: base, alt: `Four vertical dashed equipotential lines at ${values.join(', ')} V from left to right, with field arrows pointing ${fieldDir}. ${who} sits between the 20 V and 30 V lines.` },
      stem: `The dashed lines are equipotential lines at ${values.map((v) => `${v} V`).join(', ')}, from left to right, and the arrows labeled $E$ show the electric field, as shown. ${who} is released from rest between the 20 V and 30 V lines. Which way does it start to move, and why?`,
      hint: 'Which way does the field point? Is the particle positive or negative?',
      choices, answer: 0,
      steps: [
        { title: 'The field points toward lower potential.', text: `The potentials ${p.up ? 'rise' : 'fall'} from left to right, so the field points to the ${fieldDir}, from high potential to low.`,
          figure: { kind: 'equipotentials', params: { values }, alt: `The field arrows point ${fieldDir}, toward lower potential.` } },
        { title: 'Use the sign of the charge.', text: `The force is $F = qE$. The ${whoL} is ${p.electron ? 'negative, so the force points opposite to the field' : 'positive, so the force points along the field'}: to the ${dir}.`,
          figure: { kind: 'equipotentials', params: { ...base, move: dir }, alt: `The ${whoL} pushed to the ${dir}.` } },
        { title: 'Check with energy.', text: `Moving ${dir}, the ${whoL} goes to ${dir === hi ? 'higher' : 'lower'} potential, so $\\Delta U = q\\Delta V$ is negative: it loses potential energy, as anything released from rest must.`, figure: null },
      ],
      mistakes: [
        { id: 'with-field', text: '**Only positive charges move along the field.** Negative charges go the other way.' },
        { id: 'stays-equipotential', text: '**Charges cross equipotential lines.** The force is perpendicular to them.' },
      ],
      more: `Why the force crosses the lines: moving along a line takes no work, so the force has no part along it. **Limiting case:** with all four lines at the same potential, there would be no field and no force. **Units check:** the field here is about $\\frac{10\\ \\text{V}}{\\text{spacing}}$, in V/m, which equals N/C.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Ranking field strength from the slopes of a V–x graph (reference r29)
const VX = [[0, 6, 4, 4, -2], [2, 2, 8, 5, 4], [1, 7, 6, 0, 0], [8, 6, 6, 1, 4], [-3, 1, 7, 7, 5], [5, 2, 3, 3, 9]];
const rank = (obj, desc = true) => Object.entries(obj).sort((a, b) => (desc ? b[1] - a[1] : a[1] - b[1])).map((e) => e[0]).join(' > ');
const vxInfo = (p) => {
  const V = VX[p.k], segs = p.segs, labels = ['A', 'B', 'C'];
  const pts = V.map((v, i) => [i, v]), marks = [], slope = {}, height = {}, signed = {};
  segs.forEach((sg, i) => { const x = sg + 0.5, v = (V[sg] + V[sg + 1]) / 2, sl = V[sg + 1] - V[sg]; marks.push([x, v, labels[i]]); slope[labels[i]] = Math.abs(sl); height[labels[i]] = v; signed[labels[i]] = sl; });
  return { pts, marks, slope, height, signed };
};
const vxSlope = {
  id: 'em-u9-vx-slope', ref: 'r29', unit: 9, concept: 'Ranking field strength from a V–x graph', difficulty: 2, format: 'ranking',
  gold: { k: 2, segs: [0, 1, 3] },
  params: (r) => { const all = [[0, 1, 3], [0, 2, 3], [1, 2, 3], [0, 1, 2]]; return { k: Math.floor(r() * VX.length), segs: pick(r, all) }; },
  valid: (p) => {
    const { slope, height, signed } = vxInfo(p);
    const uniq = (o) => new Set(Object.values(o)).size === 3;
    const ranks = [rank(slope), rank(height), rank(signed), rank(slope, false)];
    return uniq(slope) && uniq(height) && uniq(signed) && new Set(ranks).size === 4;
  },
  solve: (p) => rank(vxInfo(p).slope),
  traps: (p) => { const { slope, height, signed } = vxInfo(p); return { 'V-not-slope': [rank(height)], 'signed-slope': [rank(signed)], 'ratio-inverted': [rank(slope, false)] }; },
  make(p) {
    const { pts, marks, slope, height, signed } = vxInfo(p);
    const fig = { kind: 'graph', params: { points: pts, marks, x: 'x', y: 'V' }, alt: `A graph of potential V against position x made of straight pieces, with point A, point B and point C marked on three of the pieces.` };
    const R = (s) => `$${s.split(' > ').map((l) => `E_${l}`).join(' > ')}$`;
    const list = (o) => ['A', 'B', 'C'].map((l) => `${l}: ${o[l]}`).join(', ');
    const choices = [
      { text: R(rank(slope)), val: rank(slope), mistake: null, short: 'Field strength is the steepness of the graph, whichever way it slopes.',
        why: `Right. $|E| = \\left|\\frac{\\Delta V}{\\Delta x}\\right|$, the size of the slope. The slopes' sizes, in volts per unit of x, are ${list(slope)}.`,
        more: 'Height doesn\'t matter and neither does whether the line rises or falls. A rising line and a falling line of the same steepness have fields of the same strength, pointing opposite ways.' },
      { text: R(rank(height)), val: rank(height), mistake: 'V-not-slope', short: 'This ranks by how high the graph is, not by how steep.',
        why: `This orders the points by their potential: ${list(height)}. The field depends on how fast V changes, the slope, not on V itself.`,
        more: 'A flat line high up has zero field. A steep line near zero has a strong field. Always look at steepness.' },
      { text: R(rank(signed)), val: rank(signed), mistake: 'signed-slope', short: 'A falling line is just as strong as a rising one of the same steepness.',
        why: `This ranks by the signed slopes, ${list(signed)}, treating downhill pieces as weak. Strength uses the size of the slope; the sign only sets the field's direction.`,
        more: 'The field is $E_x = -\\frac{dV}{dx}$. The minus sign and the slope\'s sign together tell you the direction. The strength is the size.' },
      { text: R(rank(slope, false)), val: rank(slope, false), mistake: 'ratio-inverted', short: 'This ranks the gentlest slope as the strongest field, which is backwards.',
        why: 'This orders the points from gentlest to steepest. A steeper slope means the potential changes faster, which means a stronger field.',
        more: 'Picture equipotential lines: where the graph is steep, lines for equal steps of V are packed close together, and packed lines mean a strong field.' },
    ];
    return {
      idea: 'The field strength is how steep the V–x graph is, whether it rises or falls, not how high it sits.',
      simple: 'Think of the graph as a hill. A ball rolls hardest where the hill is steepest, not where it is highest. Field strength works the same way.',
      concepts: ['potential', 'field', 'slope', 'charge', 'potentialEnergy', 'equipotential'],
      figure: fig,
      stem: 'The graph shows the electric potential V along the x-axis, as shown. Point A, point B and point C are marked on three straight pieces of the graph. Which ranks the strength of the electric field at the three points, from greatest to least?',
      hint: 'Is the field set by the height of the graph or by its steepness?',
      choices, answer: 0,
      steps: [
        { title: 'Field strength is the size of the slope.', text: 'The field along x is $E_x = -\\frac{\\Delta V}{\\Delta x}$. Its strength is the size of the slope, ignoring whether the line rises or falls.',
          figure: fig },
        { title: 'Read each piece\'s slope.', text: `Each piece spans one unit of x. The changes in V are ${list(signed)}, so the sizes of the slopes are ${list(slope)}.`,
          figure: { kind: 'graph', params: { points: pts, marks }, alt: 'The same graph, showing how much V changes along each marked piece.' } },
        { title: 'Rank by steepness.', text: `From steepest to gentlest: ${R(rank(slope))}.`, figure: null },
      ],
      mistakes: [
        { id: 'V-not-slope', text: '**Read steepness, not height.** A high flat line has zero field.' },
        { id: 'signed-slope', text: '**Use the size of the slope.** Falling lines can be strong fields too.' },
      ],
      more: 'Why the slope: the field tells you how much potential energy a charge gains or loses per meter, which is how fast V changes with x. **Limiting case:** on a flat piece the field is zero. **Units check:** a slope in V/m is the same as N/C.',
    };
  },
};

export const UNIT9_POTENTIAL = [pathGraph, dipolePoints, equiMove, vxSlope];
