// Unit 8 twins about fields from charged arcs and field-line pictures. Same template shape as templates.js.
import { pick, ordered } from './templates.js';
import { fieldAt, fieldLine } from './figures.js';

const DIR = { 0: 'to the right', 90: 'straight up', 180: 'to the left', 270: 'straight down' };
const norm = (a) => ((Math.round(a) % 360) + 360) % 360;
const Cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------------------------------------------------------
// Direction of the field at the center of a charged arc (reference r07)
const arcDirection = {
  id: 'em-u8-arc-direction', ref: 'r07', unit: 8, concept: 'Field direction at the center of a charged arc', difficulty: 2, format: 'direction',
  gold: { deg: 90, mid: 0, s: -1 },
  params: (r) => ({ deg: pick(r, [90, 120, 180, 240]), mid: pick(r, [0, 90, 180, 270]), s: r() < 0.5 ? 1 : -1 }),
  solve: (p) => (p.s > 0 ? norm(p.mid + 180) : p.mid),
  traps: (p) => ({ 'attract-repel': [p.s > 0 ? p.mid : norm(p.mid + 180)], 'symmetry-miss': [norm(p.mid + 90), norm(p.mid - 90)], 'all-cancel': ['zero'] }),
  make(p) {
    const pos = p.s > 0, sign = pos ? '+' : '−', right = pos ? norm(p.mid + 180) : p.mid, wrongWay = norm(right + 180);
    const side = DIR[p.mid].replace('straight ', '').replace('to the ', ''); // where the arc's middle sits: right, up, left, down
    const base = { degrees: p.deg, mid: p.mid, sign, label: `${sign}Q`, axes: true };
    const perp = norm(p.mid + 90);
    const choices = [
      { text: Cap(DIR[right]), val: right, mistake: null, short: pos ? 'Matching pieces cancel sideways. What is left points away from the middle of the arc.' : 'Matching pieces cancel sideways. What is left points toward the middle of the arc.',
        why: `Right. Pair each bit of the arc with its mirror bit. Their sideways parts cancel, and their parts along the arc's middle line add. A ${pos ? 'positive arc pushes away from itself' : 'negative arc pulls toward itself'}, so the field at P points ${DIR[right]}.`,
        more: 'The mirror line runs from P through the middle of the arc. Every pair of mirror bits gives a field along that line, so the total must lie along it too. Then only the sign decides which way.' },
      { text: Cap(DIR[wrongWay]), val: wrongWay, mistake: 'attract-repel', short: pos ? 'A positive arc pushes a test charge away, so the field points away from the arc.' : 'A negative arc pulls a test charge in, so the field points toward the arc.',
        why: `This has the right line but the wrong way along it. The field shows the push on a small positive test charge. A ${pos ? 'positive arc pushes it away from the arc' : 'negative arc pulls it toward the arc'}.`,
        more: 'Field from positive charge points away from it; field from negative charge points toward it. Decide that first, then use symmetry for the line.' },
      { text: Cap(DIR[perp]), val: perp, mistake: 'symmetry-miss', short: 'The arc is a mirror image across the line through its middle, so sideways parts cancel.',
        why: `This points across the mirror line. For every bit of the arc that pushes ${DIR[perp].replace('straight ', '')}, its mirror bit pushes the opposite way just as hard. Those parts cancel.`,
        more: 'Whenever a shape has a mirror line through the point you care about, the field at that point must lie along the mirror line. Any part across it is cancelled by the mirror bit.' },
      { text: 'There is no field at P', val: 'zero', mistake: 'all-cancel', short: 'Only the sideways parts cancel. Every bit of the arc pushes the same way along the mirror line.',
        why: `This assumes symmetry cancels everything. A full ring would give zero at its center, but this arc covers only ${p.deg}°. Along the mirror line, every bit adds in the same direction.`,
        more: 'A full ring is symmetric in every direction, so its field at the center is zero. An arc is symmetric about only one line, so the field along that line survives.' },
    ];
    return {
      idea: 'Pair each bit of the arc with its mirror bit. Their sideways parts cancel, so the field points along the line through the arc\'s middle.',
      simple: 'Two kids push you from the front left and the front right, equally hard. Their sideways pushes cancel. Both still push you backward, so backward is where you go.',
      concepts: ['field', 'charge', 'symmetry', 'vector'],
      figure: { kind: 'arc', params: base, alt: `A thin arc covering ${p.deg}° of a circle, centered on point P, with its middle ${DIR[p.mid].replace('straight ', '').replace('to the ', 'to the ')} of P. The arc has total charge ${sign}Q spread evenly.` },
      stem: `A thin plastic rod is bent into an arc of a circle centered on point P. The arc covers $${p.deg}°$ and carries total charge $${pos ? '+' : '-'}Q$ spread evenly along it, as shown, with its middle ${side === 'up' || side === 'down' ? `straight ${side}` : `to the ${side}`} from P. Which way does the electric field at P point?`,
      hint: 'Pick a bit of the arc and its mirror bit. What happens to their sideways parts?',
      choices, answer: 0,
      steps: [
        { title: 'Pair up mirror bits of the arc.', text: `Pick a bit of the arc on one side of the middle, and its mirror bit on the other side. Both are the same distance from P and carry the same charge, so their fields at P have the same size.`,
          figure: { kind: 'arc', params: { ...base, pieces: true }, alt: 'Two matching bits of the arc, one each side of its middle, with the field each makes at P.' } },
        { title: 'Sideways parts cancel; the rest adds.', text: `Each field ${pos ? 'points away from its bit' : 'points toward its bit'}. The parts across the mirror line are equal and opposite, so they cancel. The parts along the mirror line point the same way and add.`,
          figure: { kind: 'arc', params: { ...base, pieces: true }, alt: 'The two fields at P: their sideways parts cancel and their parts along the mirror line add.' } },
        { title: 'Every pair adds the same way.', text: `Every pair of bits does the same thing, so the total field at P lies along the mirror line, pointing ${DIR[right]}.`,
          figure: { kind: 'arc', params: { ...base, net: right }, alt: `The net field at P, pointing ${DIR[right]}.` } },
      ],
      mistakes: [
        { id: 'symmetry-miss', text: '**Use the mirror line.** Mirror bits cancel each other\'s sideways parts.' },
        { id: 'all-cancel', text: '**Symmetry doesn\'t cancel everything.** Only a full ring gives zero at its center.' },
        { id: 'attract-repel', text: '**Positive pushes away, negative pulls in.** The field shows the push on a positive test charge.' },
      ],
      more: `Why the field is not zero: each pair's parts along the mirror line both point ${DIR[right]}, so nothing cancels them. **Limiting case:** as the arc grows into a full circle, pieces appear on the opposite side too, and at $360°$ the field at P drops to zero. **Units check:** the size works out to $\\frac{2kQ\\sin(\\theta/2)}{R^2\\theta}$, which is in N/C.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Two arcs with the same charge and radius (reference r08)
const ARC_PAIRS = [[60, 180], [60, 120], [120, 180], [60, 240]];
const arcsOf = (p) => (p.swap ? [...ARC_PAIRS[p.pair]].reverse() : ARC_PAIRS[p.pair]); // [arc at P, arc at S]
const g = (deg) => { const t = (deg * Math.PI) / 180; return Math.sin(t / 2) / t; }; // field at the center in units of 2kQ/R²
const twoArcs = {
  id: 'em-u8-two-arcs', ref: 'r08', unit: 8, concept: 'Comparing the fields of two charged arcs', difficulty: 3, format: 'ratio',
  gold: { pair: 0, swap: false },
  params: (r) => ({ pair: Math.floor(r() * ARC_PAIRS.length), swap: r() < 0.5 }),
  solve: (p) => { const [a, b] = arcsOf(p); return g(a) / g(b); },
  traps: (p) => { const [a, b] = arcsOf(p), t = (d) => Math.sin((d * Math.PI) / 360); return { 'fixed-density': [t(a) / t(b)], 'ratio-inverted': [g(b) / g(a)], 'scalar-add': [1] }; },
  make(p) {
    const [a, b] = arcsOf(p), rad = (d) => (d * Math.PI) / 180, sh = (d) => Math.sin(rad(d) / 2);
    const R = g(a) / g(b), fixed = sh(a) / sh(b), inv = g(b) / g(a), f2 = (x) => x.toFixed(2);
    const deg = (d) => `${d}°`, piText = (d) => ({ 60: '\\tfrac{\\pi}{3}', 120: '\\tfrac{2\\pi}{3}', 180: '\\pi', 240: '\\tfrac{4\\pi}{3}' }[d]);
    const fig = { kind: 'arc', params: { arcs: [{ degrees: a, mid: 90, sign: '+', label: 'Q', point: 'P' }, { degrees: b, mid: 90, sign: '+', label: 'Q', point: 'S' }] }, alt: `Two thin arcs of the same radius, each with charge Q. The first covers ${a}° and is centered on P; the second covers ${b}° and is centered on S.` };
    const vals = [
      { text: `$${f2(R)}$`, val: R, mistake: null, short: 'The shorter arc packs its charge closer together, and less of its field cancels.',
        why: `Right. An arc of angle $\\theta$ gives $E = \\frac{2kQ\\sin(\\theta/2)}{R^2\\theta}$ at its center. So $\\frac{E_P}{E_S} = \\frac{\\sin ${a / 2}° / ${piText(a)}}{\\sin ${b / 2}° / ${piText(b)}} \\approx ${f2(R)}$.`,
        more: 'Two effects help the shorter arc. Its charge per length is bigger, and its bits sit closer to the mirror line, so less of each bit\'s field cancels sideways.' },
      { text: `$${f2(fixed)}$`, val: fixed, mistake: 'fixed-density', short: 'Both arcs hold the same total charge, so the longer arc has less charge on each bit.',
        why: `This compares only $\\sin(\\theta/2)$, which is right when both arcs have the same charge per length. Here they share the same total charge, so the longer arc's charge per length is smaller, by a factor of $\\frac{${Math.min(a, b)}}{${Math.max(a, b)}}$.`,
        more: `Charge per length is $\\lambda = \\frac{Q}{R\\theta}$. Spreading the same $Q$ over a longer arc thins it out, which lowers that arc's field by the same factor.` },
      { text: `$${f2(inv)}$`, val: inv, mistake: 'ratio-inverted', short: 'This is the second arc\'s field over the first. The question asks for P over S.',
        why: `This is $\\frac{E_S}{E_P}$, the fraction upside down. Check: the shorter arc concentrates its charge and wastes less to cancelling. Here the shorter arc is at ${a < b ? 'P' : 'S'}, so the answer should be ${a < b ? 'above' : 'below'} 1.`,
        more: 'Before choosing, decide which field should be bigger. Then make sure your ratio is bigger or smaller than 1 to match.' },
      { text: '$1.00$', val: 1, mistake: 'scalar-add', short: 'Same total charge doesn\'t mean same field. The bits\' fields point in different directions.',
        why: 'This adds the fields of all the bits as plain numbers: every bit is a distance $R$ away, so the sizes total $\\frac{kQ}{R^2}$ for both arcs. But the bits\' fields point different ways and partly cancel.',
        more: 'The longer the arc, the more its fields point in different directions, and the more they cancel. A full ring with the same charge gives zero field at its center.' },
    ];
    return {
      idea: 'Same charge on a shorter arc gives a stronger field at the center. The charge is packed tighter, and less of it cancels.',
      simple: 'Two teams of kids push a box. In one team, everyone stands close together behind the box. In the other, they spread out around it. The packed team pushes harder, because the spread team partly push against each other.',
      concepts: ['field', 'charge', 'chargeDensity', 'symmetry', 'ratio'],
      figure: fig,
      stem: `Two thin plastic rods are bent into arcs of the same radius $R$, as shown. Each carries the same total charge $+Q$, spread evenly. The first arc covers $${a}°$ and is centered on point P. The second covers $${b}°$ and is centered on point S. What is the ratio $\\frac{E_P}{E_S}$ of the electric field strengths at the two centers?`,
      hint: 'Find the field at the center of an arc of angle θ with total charge Q. Remember that only the part along the mirror line survives.',
      ...ordered(vals),
      steps: [
        { title: 'Find each arc\'s charge per length.', text: `An arc of angle $\\theta$ (in radians) has length $R\\theta$. Its charge per length is $\\lambda = \\frac{Q}{R\\theta}$. The ${Math.min(a, b)}° arc is ${Math.max(a, b) / Math.min(a, b)} times more densely charged than the ${Math.max(a, b)}° arc.`,
          figure: { ...fig, alt: 'The two arcs side by side: the same charge Q spread over a short arc and a long arc.' } },
        { title: 'Only the part along the mirror line adds.', text: 'A bit of arc at angle $\\phi$ from the mirror line adds $\\frac{k\\lambda R\\,d\\phi}{R^2}\\cos\\phi$ along that line. Adding from $-\\theta/2$ to $\\theta/2$ gives $E = \\frac{2k\\lambda\\sin(\\theta/2)}{R} = \\frac{2kQ\\sin(\\theta/2)}{R^2\\theta}$.',
          figure: { kind: 'arc', params: { degrees: a, mid: 90, sign: '+', pieces: true, net: 270, point: 'P' }, alt: 'Two mirror bits of an arc and their fields; the sideways parts cancel and the net field points away from the arc.' } },
        { title: 'Divide the two fields.', text: `$\\frac{E_P}{E_S} = \\frac{\\sin ${a / 2}°/(${piText(a)})}{\\sin ${b / 2}°/(${piText(b)})} = \\frac{${sh(a).toFixed(3)} \\times ${(rad(b)).toFixed(3)}}{${sh(b).toFixed(3)} \\times ${(rad(a)).toFixed(3)}} \\approx ${f2(R)}$.`, figure: null },
      ],
      mistakes: [
        { id: 'fixed-density', text: '**Same total charge, different charge per length.** A longer arc spreads the same charge thinner.' },
        { id: 'scalar-add', text: '**Add the bits as arrows.** Bits of a long arc point their fields in very different directions.' },
        { id: 'ratio-inverted', text: '**Decide which is bigger first.** Then check that your ratio agrees.' },
      ],
      more: `Why $\\sin(\\theta/2)/\\theta$: the $1/\\theta$ is the thinner charge, and the $\\sin(\\theta/2)$ is what survives the cancelling. **Limiting case:** as $\\theta \\to 0$ the arc shrinks to a point charge and $E \\to \\frac{kQ}{R^2}$; at $\\theta = 360°$, $\\sin 180° = 0$ and the field vanishes. **Units check:** $\\frac{kQ}{R^2}$ is in N/C, and the ratio has no units.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Reading field strength from a field-line picture (reference r09)
const ROLES = ['near', 'line', 'mid', 'far']; // near the big charge between lines; on a line far out; between the charges; a far corner
const linesStrong = {
  id: 'em-u8-lines-strong', ref: 'r09', unit: 8, concept: 'Reading field strength from field lines', difficulty: 2, format: 'which point',
  gold: { big: 2, flip: false, perm: [0, 1, 2, 3] },
  params: (r) => {
    const perm = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    return { big: pick(r, [2, 3]), flip: r() < 0.5, perm };
  },
};
function linesSetup(p) {
    const X = (x) => (p.flip ? 320 - x : x);
    const qs = [{ x: X(105), y: 100, q: p.big }, { x: X(225), y: 100, q: 1 }];
    const n = 8 * p.big, between = Math.PI + Math.PI / n; // between two lines, pointing away from the other charge
    const dir = p.flip ? -1 : 1;
    const ln = fieldLine(qs, qs[1], p.flip ? 4 : 0); // the line leaving the small charge straight away from the big one
    const onLine = ln[Math.min(ln.length - 1, 14)];
    const pos = {
      near: { x: qs[0].x + dir * 30 * Math.cos(between), y: 100 + 30 * Math.sin(between) },
      line: { x: onLine[0], y: onLine[1] },
      mid: { x: qs[0].x + dir * ((120 * Math.sqrt(p.big)) / (1 + Math.sqrt(p.big)) + 4), y: 100 }, // just past the zero-field spot
      far: { x: X(160), y: 24 },
    };
    const names = ['A', 'B', 'C', 'D'], label = {};
    ROLES.forEach((role, i) => { label[role] = names[p.perm[i]]; });
    const points = ROLES.map((role) => ({ ...pos[role], label: label[role], E: fieldAt(qs, pos[role].x, pos[role].y) }));
    return { qs, points, label };
}
Object.assign(linesStrong, {
  solve(p) { const { points } = linesSetup(p); return points.reduce((m, q) => (q.E > m.E ? q : m)).label; },
  traps(p) { const { label } = linesSetup(p); return { 'on-line-strong': [label.line], 'scalar-add': [label.mid], 'same-distance': [label.far], 'lines-direction-only': ['equal'] }; },
  make(p) {
    const { qs, points, label } = linesSetup(p);
    const bigSide = p.flip ? 'right' : 'left';
    const fig = { kind: 'field-lines', params: { charges: qs, points: points.map(({ x, y, label: l }) => ({ x, y, label: l })) }, alt: `Field lines from two positive charges; the ${bigSide} one has more lines. Four points are marked: A, B, C and D.` };
    const order = [...points].sort((a, b) => a.label.localeCompare(b.label)).map((q) => q.label).join(', ');
    const choices = [
      { text: `Point ${label.near}`, val: label.near, mistake: null, short: 'The lines are packed most tightly there, right beside the bigger charge.',
        why: `Right. Field strength shows as how close together the lines are. Point ${label.near} sits right beside the bigger charge, where its lines are bunched tightly, so the field there is strongest.`,
        more: 'Even though no line passes exactly through it, the lines all around it are crowded. The field exists everywhere, not just on the drawn lines.' },
      { text: `Point ${label.line}`, val: label.line, mistake: 'on-line-strong', short: 'Sitting on a drawn line doesn\'t matter. Out there the lines are spread far apart.',
        why: `Point ${label.line} sits exactly on a drawn line, but far from both charges, where the lines spread out. A drawn line is just one sample; the spacing of nearby lines sets the strength.`,
        more: 'Drawing more lines would put a line through every point. The picture would still show the same strengths, because the spacing would still be widest far away.' },
      { text: `Point ${label.mid}`, val: label.mid, mistake: 'scalar-add', short: 'Between two positive charges, their fields point opposite ways and mostly cancel.',
        why: `Point ${label.mid} is between the two charges, so it can feel like both fields add up there. But between two positive charges, one field points left and the other right, so they largely cancel. Few lines pass through.`,
        more: 'Look at the picture: the lines from the two charges bend away from each other, leaving a nearly empty gap between them. Empty space in a field-line picture means a weak field.' },
      { text: `Point ${label.far}`, val: label.far, mistake: 'same-distance', short: 'That point is far from both charges, where the lines are spread widest.',
        why: `Point ${label.far} is far from both charges, so the lines there are spread widely apart. A big distance from all the charges means a weak field.`,
        more: 'A point charge\'s field shrinks as one over the distance squared. Double the distance and the field drops to a quarter, which is why the lines thin out so fast.' },
      { text: 'The field is equally strong at all four', val: 'equal', mistake: 'lines-direction-only', short: 'Field lines show strength too: the closer the lines, the stronger the field.',
        why: 'This treats the lines as showing only direction. They also show strength: where they crowd together the field is strong, and where they spread apart it is weak.',
        more: 'The number of lines leaving a charge is set by its size. As they spread out over a bigger and bigger area, their spacing grows, just as the field weakens.' },
    ];
    return {
      idea: 'Field lines show strength by how close together they are. Where lines crowd, the field is strong; where they spread, it is weak.',
      simple: 'Think of a map of hiking trails around a town. Near the town, trails are packed together. Far away, they spread out. Packed lines mean a strong field, just like busy trails mean you are near town.',
      concepts: ['field', 'fieldLine', 'charge', 'coulomb', 'ratio'],
      figure: fig,
      stem: `The picture shows field lines around two positive charges, with four points marked: ${order.split(', ').map((l) => `point ${l}`).join(', ').replace(/, (point \w)$/, ', and $1')}. At which point is the electric field strongest?`,
      hint: 'Look at how close together the lines are near each point, not whether a line passes through it.',
      choices, answer: 0,
      steps: [
        { title: 'Line spacing shows field strength.', text: 'The number of lines leaving a charge is fixed. As they spread out, the space between them grows, just as the field gets weaker. So crowded lines mean a strong field.',
          figure: { kind: 'field-lines', params: { charges: [{ x: 160, y: 100, q: 2 }] }, alt: 'Lines from a single charge: packed close to it and spread out far away.' } },
        { title: 'Compare the spacing at each point.', text: `Near point ${label.near}, beside the bigger charge, the lines are tightly packed. At points ${label.line} and ${label.far}, far from both charges, they are spread out. Between the charges, near point ${label.mid}, there are almost no lines.`,
          figure: fig },
        { title: 'The tightest spacing wins.', text: `So the field is strongest at point ${label.near}. Its size there is roughly $\\frac{k(${p.big}q)}{r^2}$ with a small $r$, much bigger than anywhere else marked.`, figure: null },
      ],
      mistakes: [
        { id: 'lines-direction-only', text: '**Lines show strength too.** Crowded lines mean a strong field.' },
        { id: 'on-line-strong', text: '**The field is everywhere.** Being on a drawn line doesn\'t make a point special.' },
        { id: 'scalar-add', text: '**Fields add as arrows.** Between two positive charges they point opposite ways.' },
      ],
      more: `Why spacing works: the lines leaving a charge spread over a sphere whose area grows as $r^2$, so the number per area falls as $\\frac{1}{r^2}$, exactly like Coulomb's law. **Limiting case:** at the point between the charges where the two fields exactly cancel, no lines pass at all. **Check:** the bigger charge has ${8 * p.big} lines and the smaller one has 8, in the same ratio as the charges, ${p.big} to 1.`,
    };
  },
});

export const UNIT8_FIELDS = [arcDirection, twoArcs, linesStrong];
