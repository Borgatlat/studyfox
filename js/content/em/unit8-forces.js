// Unit 8 twins about forces between point charges. Same template shape as templates.js (see the comment there).
// Each one keeps the skill, picture type, difficulty and trap of a private reference question (ref), with a new
// situation, numbers and wording.
import { K, pick, gcd, fr, ordered } from './templates.js';

const red = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
const DIR = { 0: 'to the right', 45: 'up and to the right', 90: 'straight up', 135: 'up and to the left', 180: 'to the left', 225: 'down and to the left', 270: 'straight down', 315: 'down and to the right' };
const norm = (a) => ((Math.round(a) % 360) + 360) % 360;

// ---------------------------------------------------------------------------------------------------------------
// Where the field between two charges is zero (reference r04)
const zeroPoint = {
  id: 'em-u8-zero-point', ref: 'r04', unit: 8, concept: 'Where the field from two charges is zero', difficulty: 2, format: 'claim about charges',
  gold: { n: 1, d: 3 },
  params: (r) => { const [n, d] = pick(r, [[1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5]]); return { n, d }; },
  solve: (p) => `same:${red(p.n ** 2, (p.d - p.n) ** 2)}`,
  traps: (p) => ({ 'r-not-r2': [`same:${red(p.n, p.d - p.n)}`], 'ratio-inverted': [`same:${red((p.d - p.n) ** 2, p.n ** 2)}`], 'opposite-cancel': [`opp:${red(p.n ** 2, (p.d - p.n) ** 2)}`] }),
  make(p) {
    const a = 2 * p.n, b = 2 * (p.d - p.n), L = a + b;
    const R = fr(a * a, b * b), Rplain = fr(a, b), Rinv = fr(b * b, a * a);
    const closer = a < b ? 'A' : 'B', smaller = a < b ? 'smaller' : 'bigger';
    const claim = (same, t) => `The charges have ${same ? 'the same sign' : 'opposite signs'}, and $|q_A| = ${t}\\,|q_B|$.`;
    const choices = [
      { text: claim(true, R), val: `same:${red(a * a, b * b)}`, mistake: null, short: 'Same signs make the two fields point opposite ways between them, and the nearer bead must be weaker.',
        why: `Right. Between two like charges the fields point opposite ways, so they can cancel. Equal sizes need $\\frac{|q_A|}{${a}^2} = \\frac{|q_B|}{${b}^2}$, so $|q_A| = ${R}\\,|q_B|$.`,
        more: `Bead ${closer} is closer to Z, so its charge must be ${closer === 'A' ? 'smaller' : 'bigger'} to make a field of equal size. Here $|q_A| = ${R}\\,|q_B|$, which is ${smaller} than $|q_B|$, as expected.` },
      { text: claim(true, Rplain), val: `same:${red(a, b)}`, mistake: 'r-not-r2', short: 'The field fades with the distance squared, so the distances must be squared too.',
        why: `This uses the distances without squaring them: $\\frac{${a}}{${b}}$. A point charge's field is $E = \\frac{k|q|}{r^2}$, so the charges compare as $\\frac{${a}^2}{${b}^2} = ${R}$.`,
        more: 'Field and force go as one over the distance squared. Twice as far means a quarter of the field. Using plain distances would be right only for potential, which goes as one over the distance.' },
      { text: claim(true, Rinv), val: `same:${red(b * b, a * a)}`, mistake: 'ratio-inverted', short: 'This puts the bigger charge on the closer bead. The closer bead needs the smaller charge.',
        why: `This flips the fraction. Z is ${a} cm from A and ${b} cm from B, so $|q_A| = \\frac{${a}^2}{${b}^2}|q_B| = ${R}\\,|q_B|$, not $${Rinv}\\,|q_B|$.`,
        more: `Sanity check: a bead closer to Z makes a stronger field for the same charge. To balance, the closer bead must carry less charge. Bead ${closer} is closer, so its charge must be the ${closer === 'A' ? 'smaller' : 'bigger'} one in $|q_A|$ versus $|q_B|$.` },
      { text: claim(false, R), val: `opp:${red(a * a, b * b)}`, mistake: 'opposite-cancel', short: 'Between opposite charges, both fields point the same way, toward the negative bead, so they add.',
        why: 'Opposite charges can\'t give zero field between them. A positive bead\'s field points away from it and a negative bead\'s field points toward it. Between them, both point toward the negative bead.',
        more: 'For opposite charges, a zero-field point can exist only outside the pair, on the side of the smaller charge. Between them, the two fields always add.' },
    ];
    const fig = { kind: 'charges-shape', params: { shape: 'point-two-charges', charges: ['q_A', 'q_B'], point: 'Z', at: a / L, dist: [`${a} cm`, `${b} cm`] }, alt: `Bead A on the left and bead B on the right, ${L} cm apart, with point Z between them, ${a} cm from A and ${b} cm from B.` };
    return {
      idea: 'The field can vanish between two charges only if they have the same sign, and the nearer one carries less charge.',
      simple: 'Two friends push a box from opposite sides. If the box does not move, the pushes are equal. A push fades fast as you move away. So the friend standing closer needs less strength.',
      concepts: ['charge', 'field', 'force', 'potential'],
      figure: fig,
      stem: `Two small beads, A and B, are fixed $${L}\\ \\text{cm}$ apart, as shown. Neither charge is zero. At point Z, between them, $${a}\\ \\text{cm}$ from A and $${b}\\ \\text{cm}$ from B, the net electric field is zero. What must be true about the charges $q_A$ and $q_B$?`,
      hint: 'Which way does each bead\'s field point at Z? Then set the two sizes equal.',
      choices, answer: 0,
      steps: [
        { title: 'Each bead makes its own field at Z.', text: 'A point charge makes a field of size $E = \\frac{k|q|}{r^2}$. The net field at Z is zero only if the two fields are equal in size and point in opposite directions.',
          figure: { kind: 'force-arrows', params: { forces: ['E_A', 'E_B'], opposite: true }, alt: 'At point Z, the field from A points one way and the field from B points the other way, with equal lengths.' } },
        { title: 'Only like charges give opposite fields between them.', text: 'A positive bead\'s field points away from it, and a negative bead\'s field points toward it. With opposite signs, both fields at Z point toward the negative bead and add. So the signs must match.',
          figure: { kind: 'field-lines', params: { charges: [{ x: 90, y: 100, q: 1 }, { x: 230, y: 100, q: -1 }] }, alt: 'Field lines from a positive bead to a negative bead. Between them, every line runs the same way, so the field there is never zero.' } },
        { title: 'Set the two field sizes equal.', text: `$\\frac{k|q_A|}{(${a})^2} = \\frac{k|q_B|}{(${b})^2}$. Cancel $k$ and multiply both sides by $${a}^2$: $|q_A| = \\frac{${a * a}}{${b * b}}|q_B| = ${R}\\,|q_B|$.`,
          figure: fig },
        { title: 'Check that the nearer bead is weaker.', text: `Z is closer to bead ${closer}, so bead ${closer} needs less charge to make the same field. The result agrees: $|q_A| = ${R}\\,|q_B|$.`, figure: null },
      ],
      mistakes: [
        { id: 'r-not-r2', text: '**Square the distances.** A field fades as one over the distance squared, so the charges compare as the squares of the distances.' },
        { id: 'opposite-cancel', text: '**Opposite charges don\'t cancel between them.** Their fields point the same way there, toward the negative bead.' },
        { id: 'ratio-inverted', text: '**The nearer bead gets the smaller charge.** Check your answer against that before choosing.' },
      ],
      more: `Why a zero point must be between like charges: just outside the pair, the nearer bead's field wins, so there is no balance close by. Between them, the fields point opposite ways, and somewhere they match. **Limiting case:** if Z were exactly halfway, the charges would be equal. **Units check:** $\\frac{(${a}\\ \\text{cm})^2}{(${b}\\ \\text{cm})^2}$ has no units, as a comparison of two charges must.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Net force on a corner of an equilateral triangle (reference r05)
const triangle = {
  id: 'em-u8-triangle', ref: 'r05', unit: 8, concept: 'Net force on a corner of an equilateral triangle', difficulty: 2, format: 'symbolic',
  gold: { m: 2, kind: 'mixed', left: 1, s: 1 },
  params: (r) => ({ m: pick(r, [1, 2, 3]), kind: r() < 0.5 ? 'same' : 'mixed', left: r() < 0.5 ? 1 : -1, s: r() < 0.5 ? 1 : -1 }),
  solve: (p) => (p.kind === 'same' ? Math.sqrt(3) * p.m : p.m),
  traps: (p) => (p.kind === 'same'
    ? { 'scalar-add': [2 * p.m], 'wrong-angle': [Math.SQRT2 * p.m], 'one-source': [p.m] }
    : { 'scalar-add': [2 * p.m], 'wrong-angle': [Math.SQRT2 * p.m], 'attract-repel': [Math.sqrt(3) * p.m], 'opposite-cancel': [0] }),
  make(p) {
    const m = p.m, same = p.kind === 'same';
    const sl = same ? p.s : p.left, sr = same ? p.s : -p.left; // signs of the bottom-left and bottom-right beads
    const qt = (s) => `${s > 0 ? '+' : '−'}${m === 1 ? '' : m}q`, qx = (s) => `${s > 0 ? '+' : '-'}${m === 1 ? '' : m}q`;
    const coef = (c) => (c === 0 ? '$0$' : `$${c === m * Math.sqrt(3) ? `${m === 1 ? '' : m}\\sqrt{3}` : c === m * Math.SQRT2 ? `${m === 1 ? '' : m}\\sqrt{2}` : c === 1 ? '' : c}\\,\\frac{kqQ}{s^2}$`);
    // Force on the top bead (+Q) from each bottom bead: repel points along the side away from it, attract points toward it.
    const dl = sl > 0 ? 60 : 240, dr = sr > 0 ? 120 : 300;
    const nx = Math.cos((dl * Math.PI) / 180) + Math.cos((dr * Math.PI) / 180), ny = Math.sin((dl * Math.PI) / 180) + Math.sin((dr * Math.PI) / 180);
    const net = norm((Math.atan2(ny, nx) * 180) / Math.PI);
    const F = `\\frac{k(${m === 1 ? '' : m}q)Q}{s^2}`;
    const fig = (arrows) => ({ kind: 'charges-shape', params: { shape: 'triangle', charges: ['+Q', qt(sl), qt(sr)], target: 0, side: 's', arrows } });
    const both = [{ at: 0, deg: dl, label: 'F_L' }, { at: 0, deg: dr, label: 'F_R', cls: 'qf-acc2' }];
    const right = same ? Math.sqrt(3) * m : m;
    const vals = [
      { text: coef(right), val: right, mistake: null, short: same ? 'The two equal pushes are 60° apart. Their sideways parts cancel and their upright parts add.' : 'One bead pushes and the other pulls. Their upright parts cancel and their sideways parts add.',
        why: same ? `Right. Each force has size $F = ${F}$, and they are $60°$ apart. Their horizontal parts cancel, and their vertical parts add: $2F\\cos 30° = \\sqrt{3}F$.` : `Right. Each force has size $F = ${F}$. One points along a side away from its bead, the other along the other side toward its bead, so they are $120°$ apart. Their vertical parts cancel: $2F\\cos 60° = F$.`,
        more: same ? 'The net force points straight along the triangle\'s middle line, through the top corner. That is where symmetric pushes always end up. Its size, $\\sqrt{3}F \\approx 1.73F$, is between $F$ and $2F$, as an angled sum must be.' : 'Two equal forces $120°$ apart always add to the same size as each one. Picture three equal forces $120°$ apart: they would cancel completely, so two of them must equal the third.' },
      { text: coef(2 * m), val: 2 * m, mistake: 'scalar-add', short: 'The two pushes point along different sides, so their sizes can\'t simply be added.',
        why: 'This adds the two forces as plain numbers: $F + F = 2F$. That only works when both point the same way. These point along two different sides of the triangle.',
        more: `Adding sizes gives the biggest possible total. Forces at an angle partly miss each other. Here they are ${same ? '$60°$' : '$120°$'} apart, so the total is less than $2F$.` },
      { text: coef(Math.SQRT2 * m), val: Math.SQRT2 * m, mistake: 'wrong-angle', short: 'The sides of this triangle meet at 60°, not at a right angle.',
        why: `This treats the two forces as perpendicular: $\\sqrt{F^2 + F^2} = \\sqrt{2}F$. The forces lie along the sides, which meet at $60°$, so the angle between the forces is ${same ? '$60°$' : '$120°$'}.`,
        more: 'The right-triangle rule only works for forces at $90°$. For other angles, split each force into horizontal and vertical parts, add the parts, then combine them.' },
      same ? { text: coef(m), val: m, mistake: 'one-source', short: 'The top bead feels both bottom beads at once, not just one.',
        why: `This is the force from just one bottom bead, $F = ${F}$. Both bottom beads act on the top bead, and their forces must be added as arrows.`,
        more: 'List every other charge before calculating. Each one makes its own force on the charge you care about. Here there are two, at the same distance and with the same size of charge.' }
        : { text: coef(Math.sqrt(3) * m), val: Math.sqrt(3) * m, mistake: 'attract-repel', short: 'One bottom bead is positive and one is negative, so one pushes and the other pulls.',
          why: 'This treats both bottom beads as pushing the top bead away. The negative bead pulls the top bead toward it instead, which changes the angle between the forces from $60°$ to $120°$.',
          more: 'Draw each arrow before doing any math. Like charges push apart, along the line joining them. Unlike charges pull together. The direction of each arrow sets the angle you add them with.' },
      ...(same ? [] : [{ text: coef(0), val: 0, mistake: 'opposite-cancel', short: 'The pushes don\'t point opposite ways, so they can\'t cancel completely.',
        why: 'This assumes the $+$ and $-$ beads cancel. Forces cancel only when they point in exactly opposite directions. These are $120°$ apart, so a force of size $F$ is left.',
        more: 'Opposite signs change the direction of a force, not whether it exists. Always find each direction from the geometry, then add.' }]),
    ];
    return {
      idea: 'Each bottom bead pushes or pulls along its own side of the triangle. Add the two forces as arrows, using the angle between them.',
      simple: 'Two dogs on leashes pull you in different directions. You do not get the full pull of both dogs. Some of their pulling cancels out. Only the part they share adds up.',
      concepts: ['charge', 'force', 'coulomb', 'vector', 'symmetry'],
      figure: { ...fig(), alt: `An equilateral triangle with sides s. The top corner holds +Q, the bottom left holds ${qt(sl)}, and the bottom right holds ${qt(sr)}.` },
      stem: `Three small charged beads sit at the corners of an equilateral triangle with sides $s$, as shown. The top bead has charge $+Q$; the bottom left bead has $${qx(sl)}$ and the bottom right bead has $${qx(sr)}$. What is the size of the net electric force on the top bead?`,
      hint: 'Find the direction of each force first. What angle do they make with each other?',
      ...ordered(vals),
      steps: [
        { title: 'Both bottom beads push or pull equally hard.', text: `Each bottom bead is a distance $s$ from the top bead and has charge of size $${m === 1 ? '' : m}q$. Coulomb's law gives each force the same size: $F = ${F}$.`,
          figure: { ...fig(), alt: 'The triangle with all three beads; both bottom beads are the same distance s from the top bead.' } },
        { title: 'Find which way each force points.', text: `The left bead is ${sl > 0 ? 'positive, so it pushes the top bead away along the left side' : 'negative, so it pulls the top bead toward it along the left side'}. The right bead is ${sr > 0 ? 'positive, so it pushes the top bead away along the right side' : 'negative, so it pulls the top bead toward it along the right side'}.`,
          figure: { ...fig(both), alt: 'Two arrows at the top bead, one along each side of the triangle, showing the force from each bottom bead.' } },
        { title: 'Add the two forces as arrows.', text: same ? `The arrows are $60°$ apart. Their horizontal parts cancel and their vertical parts add: $F_{net} = 2F\\cos 30° = \\sqrt{3}F = ${m === 1 ? '' : m}\\sqrt{3}\\,\\frac{kqQ}{s^2}$, pointing ${DIR[net]}.` : `The arrows are $120°$ apart. Their vertical parts cancel and their horizontal parts add: $F_{net} = 2F\\cos 60° = F = ${m === 1 ? '' : m}\\frac{kqQ}{s^2}$, pointing ${DIR[net]}.`,
          figure: { ...fig([...both, { at: 0, deg: net, label: 'net', cls: 'qf-net', len: 46 }]), alt: `The two forces and their sum, which points ${DIR[net]} from the top bead.` } },
      ],
      mistakes: [
        { id: 'wrong-angle', text: '**Read the angle from the shape.** Sides of an equilateral triangle meet at 60°. The right-triangle rule needs a right angle.' },
        { id: 'scalar-add', text: '**Forces add as arrows.** Two forces of size F add to anything from 0 to 2F, depending on the angle between them.' },
        { id: same ? 'one-source' : 'attract-repel', text: same ? '**Count every bead.** Both bottom beads act on the top bead.' : '**Check each sign before drawing.** A negative bead pulls the positive top bead toward it.' },
      ],
      more: `Why splitting into parts works: any force can be replaced by a horizontal push plus a vertical push. Parts along the same line simply add, with signs. **Limiting case:** if one bottom bead had no charge, the net force would just be $F$ from the other bead. **Units check:** $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}^2}{\\text{m}^2} = \\text{N}$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Which observation proves a charge and its sign (reference r12)
const attractProof = {
  id: 'em-u8-attract-proof', ref: 'r12', unit: 8, concept: 'What a push or a pull proves about charge', difficulty: 2, format: 'which observation',
  gold: { t: -1 },
  params: (r) => ({ t: r() < 0.5 ? 1 : -1 }),
  solve: (p) => `repel:${p.t}`,
  traps: (p) => ({ 'attract-proves-charge': [`attract:${-p.t}`], 'attract-repel': [`repel:${-p.t}`, `attract:${p.t}`] }),
  make(p) {
    const t = p.t, name = (s) => (s > 0 ? 'K' : 'M'), word = (s) => (s > 0 ? 'positive' : 'negative');
    const obs = (act, s) => `Bead L ${act === 'repel' ? 'pushes away from' : 'is pulled toward'} bead ${name(s)}.`;
    const choices = [
      { text: obs('repel', t), val: `repel:${t}`, mistake: null, short: `A push apart happens only between matching charges, and ${name(t)} is ${word(t)}.`,
        why: `Right. Only like charges repel. A neutral bead is never pushed away, so bead L must carry charge with the same sign as bead ${name(t)}: ${word(t)}.`,
        more: 'A push apart is the only test that proves both that an object is charged and which sign it has. That is why scientists check for repulsion, not attraction, when they test an unknown charge.' },
      { text: obs('attract', -t), val: `attract:${-t}`, mistake: 'attract-proves-charge', short: 'A charged bead also pulls on a neutral bead, so a pull alone proves nothing.',
        why: `This would happen if L were ${word(t)}, but also if L were neutral. Bead ${name(-t)} polarizes a neutral bead and pulls on it. A pull can't tell those two cases apart.`,
        more: `In a neutral bead near ${name(-t)}, the charges shift a tiny bit: the side facing ${name(-t)} gets slightly ${word(t)}. That near side is pulled more strongly than the far side is pushed, so the neutral bead moves toward ${name(-t)}.` },
      { text: obs('repel', -t), val: `repel:${-t}`, mistake: 'attract-repel', short: `This proves L matches ${name(-t)}, so L would be ${word(-t)}, not ${word(t)}.`,
        why: `Like charges repel. If L pushes away from bead ${name(-t)}, which is ${word(-t)}, then L is ${word(-t)} too. That proves the opposite of what we want.`,
        more: 'Say the rule out loud before using it: like charges repel, unlike charges attract. Then apply it to each bead\'s known sign.' },
      { text: obs('attract', t), val: `attract:${t}`, mistake: 'attract-repel', short: `A ${word(t)} bead would push away from ${name(t)}, not be pulled toward it.`,
        why: `If L were ${word(t)}, it would push away from bead ${name(t)}, which is also ${word(t)}. A pull toward ${name(t)} means L is ${word(-t)} or neutral.`,
        more: 'A pull rules out one sign but leaves two possibilities: the opposite sign, or no charge at all. That is why a pull is weak evidence.' },
    ];
    return {
      idea: 'Only a push apart proves that something is charged and which sign it has. A pull can also happen to a neutral object.',
      simple: 'A magnet pulls on a plain steel paper clip, even though the clip is not a magnet. Charged things work the same way. They pull on uncharged things too. But only matching charges push each other away.',
      concepts: ['charge', 'polarize', 'force'],
      figure: { kind: 'bead-pairs', params: { pairs: [{ a: 'K', as: '+', caption: 'positive' }, { a: 'M', as: '−', caption: 'negative' }, { a: 'L', as: '?', caption: 'unknown' }] }, alt: 'Three small beads: K is positive, M is negative, and L has an unknown charge, which might be zero.' },
      stem: `Bead K is known to be positive and bead M is known to be negative, as shown. Bead L has an unknown charge: it might be positive, negative, or neutral. You bring L close to one of the other beads at a time. Which single observation proves that L is ${word(t)}?`,
      hint: 'Can a neutral bead be pulled? Can it be pushed away?',
      choices, answer: 0,
      steps: [
        { title: 'A push apart proves matching charges.', text: 'Like charges repel and unlike charges attract. A neutral bead is never pushed away by a charged one, so a push apart proves both beads are charged with the same sign.',
          figure: { kind: 'bead-pairs', params: { pairs: [{ a: 'L', as: t > 0 ? '+' : '−', b: name(t), bs: t > 0 ? '+' : '−', act: 'repel' }] }, alt: `Bead L pushing away from bead ${name(t)}, both ${word(t)}.` } },
        { title: 'A pull can fool you.', text: 'A charged bead polarizes a neutral one: its charges shift slightly, leaving the near side opposite in sign. The near side is pulled harder than the far side is pushed, so the neutral bead is pulled in.',
          figure: { kind: 'bead-pairs', params: { pairs: [{ a: name(-t), as: -t > 0 ? '+' : '−', b: 'L', bs: '?', act: 'attract', caption: 'charged or neutral?' }] }, alt: `Bead L pulled toward bead ${name(-t)}; L could be ${word(t)} or neutral.` } },
        { title: `Pick the push from the ${word(t)} bead.`, text: `To prove L is ${word(t)}, L must push away from a bead known to be ${word(t)}. That is bead ${name(t)}.`,
          figure: { kind: 'bead-pairs', params: { pairs: [{ a: 'L', as: t > 0 ? '+' : '−', b: name(t), bs: t > 0 ? '+' : '−', act: 'repel', caption: `L is ${word(t)}` }] }, alt: `L repels ${name(t)}, which proves L is ${word(t)}.` } },
      ],
      mistakes: [
        { id: 'attract-proves-charge', text: '**A pull doesn\'t prove a charge.** Charged objects pull on neutral ones too, by polarizing them.' },
        { id: 'attract-repel', text: '**Like charges repel; unlike charges attract.** Apply the rule to the bead whose sign you know.' },
      ],
      more: 'Why the pull on a neutral bead never cancels: the shifted charges are slightly closer on the near side, and electric forces grow quickly as distance shrinks. So the near-side pull always wins. **Limiting case:** a bead far away from all others feels almost nothing either way, so tests must be done up close. **Check:** each observation either rules out one option (a pull) or pins down the sign (a push).',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Direction of the net force on a corner of a square (reference r13)
const CORNER = ['top left', 'top right', 'bottom right', 'bottom left'];
const OUT = [135, 45, 315, 225]; // outward diagonal from each corner
const square = {
  id: 'em-u8-square', ref: 'r13', unit: 8, concept: 'Direction of the net force on a corner of a square', difficulty: 2, format: 'direction',
  gold: { tgt: 1, s1: 1, st: 1 },
  params: (r) => ({ tgt: Math.floor(r() * 4), s1: r() < 0.5 ? 1 : -1, st: r() < 0.5 ? 1 : -1 }),
  // Along the outward diagonal, in units of kq²/a²: neighbors give √2 (like) and the far bead, 2q at √2·a, gives 1 (like).
  solve: (p) => { const out = p.st * p.s1 * Math.SQRT2 + p.st * -p.s1 * 1; return out > 0 ? OUT[p.tgt] : norm(OUT[p.tgt] + 180); },
  traps: (p) => {
    const like = p.st * p.s1 > 0, o = OUT[p.tgt];
    const sd = p.st * p.s1 * Math.SQRT2 + p.st * -p.s1 * 2; // the far bead treated as only a away
    // Each neighbor alone pushes (like) or pulls along its edge.
    const edges = [norm(o - 45), norm(o + 45)].map((e) => (like ? e : norm(e + 180)));
    return { 'same-distance': [sd > 0 ? o : norm(o + 180)], 'one-source': edges, 'opposite-cancel': ['zero'] };
  },
  make(p) {
    const like = p.st * p.s1 > 0, o = OUT[p.tgt], s2 = -p.s1;
    const q = (s, m = 1) => `${s > 0 ? '+' : '−'}${m === 1 ? '' : m}q`, qx = (s, m = 1) => `${s > 0 ? '+' : '-'}${m === 1 ? '' : m}q`;
    const charges = [0, 1, 2, 3].map((i) => (i === p.tgt ? q(p.st) : (i - p.tgt + 4) % 4 === 2 ? q(s2, 2) : q(p.s1)));
    const out = p.st * p.s1 * Math.SQRT2 + p.st * s2 * 1, right = out > 0 ? o : norm(o + 180);
    const edgeA = norm(o - 45), edgeB = norm(o + 45);
    const nb = [like ? edgeA : norm(edgeA + 180), like ? edgeB : norm(edgeB + 180)];
    const far = p.st * s2 > 0 ? o : norm(o + 180);
    const fig = (arrows) => ({ kind: 'charges-shape', params: { shape: 'square', charges, target: p.tgt, side: 'a', diagonal: !!arrows?.some((x) => x.far), arrows } });
    const C = CORNER[p.tgt];
    const choices = [
      { text: `${DIR[right][0].toUpperCase()}${DIR[right].slice(1)}, along the diagonal`, val: right, mistake: null, short: 'The two neighbors add to a push along the diagonal that beats the far bead, which is farther away.',
        why: `Right. The neighbors give $\\sqrt{2}F \\approx 1.41F$ along the diagonal, ${like ? 'outward' : 'inward'}. The far bead gives $F$ the other way. The net is about $0.41F$, pointing ${DIR[right]}.`,
        more: 'The far bead has twice the charge, but it is $\\sqrt{2}$ times farther away. Squaring that distance doubles it, which exactly undoes the doubled charge. So the far bead pushes no harder than one neighbor.' },
      { text: `${DIR[norm(right + 180)][0].toUpperCase()}${DIR[norm(right + 180)].slice(1)}, along the diagonal`, val: norm(right + 180), mistake: 'same-distance', short: 'The far bead is √2 times farther away than the neighbors, which cuts its force in half.',
        why: 'This treats the far bead as if it were a distance $a$ away, giving it a force of $2F$, which beats the neighbors\' $1.41F$. It is really $\\sqrt{2}\\,a$ away, so its force is $\\frac{2F}{2} = F$.',
        more: 'In a square, the diagonal is $\\sqrt{2}$ times a side. In Coulomb\'s law that distance gets squared, giving a factor of 2. Always measure each distance from the shape before using it.' },
      { text: `${DIR[nb[0]][0].toUpperCase()}${DIR[nb[0]].slice(1)}, along an edge`, val: nb[0], mistake: 'one-source', short: 'That is the force from just one neighbor. The other neighbor and the far bead push too.',
        why: 'This is the force from one neighbor only. The other neighbor pushes along the other edge, and the two together point along the diagonal.',
        more: 'Every other charge in the picture acts on the target bead. List them all, find each arrow, then add the arrows.' },
      { text: `${DIR[nb[1]][0].toUpperCase()}${DIR[nb[1]].slice(1)}, along an edge`, val: nb[1], mistake: 'one-source', short: 'That is the force from just one neighbor. The two neighbors together point along the diagonal.',
        why: 'This is the force from one neighbor only. Adding the matching force from the other neighbor turns the total toward the diagonal.',
        more: 'Two equal forces at a right angle add to a force along the line between them, $\\sqrt{2}$ times as big as each one.' },
      { text: 'There is no net force', val: 'zero', mistake: 'opposite-cancel', short: 'The pushes along the diagonal are not equal, so they don\'t cancel.',
        why: 'This assumes the far bead cancels the neighbors because its sign is opposite. Along the diagonal, the neighbors give $1.41F$ and the far bead gives $F$, so $0.41F$ is left.',
        more: 'Opposite signs only flip directions. Whether forces cancel depends on their sizes too. Compare the sizes along one line before deciding.' },
    ];
    return {
      idea: 'The two neighbors add to a push along the diagonal. The far corner bead pushes the other way, but its distance weakens it.',
      simple: 'Two friends tug you from two sides at once. Together they pull you at a slant between them. A third friend tugs from far away. Being farther, the third friend\'s tug is weaker.',
      concepts: ['charge', 'force', 'coulomb', 'vector', 'ratio', 'symmetry'],
      figure: { ...fig(), alt: `A square with sides a and a bead at each corner: ${charges.join(', ')}, starting at the top left and going clockwise. The ${C} bead is circled.` },
      stem: `Four small charged beads sit at the corners of a square with sides $a$, as shown. The ${C} bead has charge $${qx(p.st)}$. The two beads next to it each have $${qx(p.s1)}$, and the bead across the diagonal has $${qx(s2, 2)}$. Which way does the net electric force on the ${C} bead point?`,
      hint: 'Add the two neighbors first. Then compare that with the far bead, remembering its distance.',
      choices, answer: 0,
      steps: [
        { title: 'Each neighbor pushes or pulls along an edge.', text: `Each neighbor is a distance $a$ away, so each force has size $F = \\frac{kq^2}{a^2}$. The charges ${like ? 'match, so each neighbor pushes' : 'are opposite, so each neighbor pulls'} along its edge.`,
          figure: { ...fig([{ at: p.tgt, deg: nb[0], label: 'F' }, { at: p.tgt, deg: nb[1], label: 'F', cls: 'qf-acc2' }]), alt: 'Two arrows at the circled bead, one along each edge.' } },
        { title: 'The two neighbor forces add along the diagonal.', text: `The two forces are equal and perpendicular, so they add to $\\sqrt{2}F \\approx 1.41F$, pointing along the diagonal ${like ? 'away from' : 'toward'} the center.`,
          figure: { ...fig([{ at: p.tgt, deg: nb[0] }, { at: p.tgt, deg: nb[1], cls: 'qf-acc2' }, { at: p.tgt, deg: like ? o : norm(o + 180), label: '1.41F', cls: 'qf-net', len: 48 }]), alt: 'The two edge forces and their sum along the diagonal.' } },
        { title: 'The far bead is √2 times farther away.', text: `The diagonal is $\\sqrt{2}\\,a$ long. The far bead's force is $\\frac{k(2q)q}{(\\sqrt{2}a)^2} = \\frac{2kq^2}{2a^2} = F$. It ${p.st * s2 > 0 ? 'pushes' : 'pulls'} along the diagonal, pointing ${DIR[far]}.`,
          figure: { ...fig([{ at: p.tgt, deg: far, label: 'F', cls: 'qf-acc3', far: true }]), alt: 'The far bead\'s force along the diagonal, opposite to the neighbors\' sum.' } },
        { title: 'Compare the two pushes along the diagonal.', text: `Along the diagonal: $1.41F$ one way and $F$ the other. The net force is $0.41F$, pointing ${DIR[right]}.`, figure: null },
      ],
      mistakes: [
        { id: 'same-distance', text: '**Measure each distance.** The far corner is √2 times farther than the neighbors, which halves its force.' },
        { id: 'one-source', text: '**Count every bead.** Both neighbors act together, and so does the far bead.' },
        { id: 'opposite-cancel', text: '**Compare sizes, not just signs.** Opposite pushes cancel only when they are equal.' },
      ],
      more: 'Why the diagonal: the setup is symmetric about the diagonal through the circled bead, so the net force must lie along it. That is a quick way to rule out the edge choices before doing any math. **Limiting case:** with the far bead removed, the net force would be $\\sqrt{2}F$ along the diagonal. **Units check:** every force here is a multiple of $\\frac{kq^2}{a^2}$, which is in newtons.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Thread tension with a fixed charge below (reference r15)
const hanging = {
  id: 'em-u8-hanging', ref: 'r15', unit: 8, concept: 'Thread tension with a charge below', difficulty: 2, format: 'symbolic',
  gold: { sb: 1, sf: -1 },
  params: (r) => ({ sb: r() < 0.5 ? 1 : -1, sf: r() < 0.5 ? 1 : -1 }),
  // Encoded as "sign of the electric term|power of d": + adds the electric force to mg.
  solve: (p) => `${p.sb * p.sf > 0 ? -1 : 1}|2`,
  traps: (p) => { const s = p.sb * p.sf > 0 ? -1 : 1; return { 'attract-repel': [`${-s}|2`], 'one-source': ['0|2'], 'r-not-r2': [`${s}|1`] }; },
  make(p) {
    const like = p.sb * p.sf > 0, s = like ? -1 : 1;
    const qb = `${p.sb > 0 ? '+' : '−'}q`, qf = `${p.sf > 0 ? '+' : '−'}Q`, qbx = `${p.sb > 0 ? '+' : '-'}q`, qfx = `${p.sf > 0 ? '+' : '-'}Q`;
    const T = (c, pw) => `$T = mg${c === 0 ? '' : c > 0 ? ' + ' : ' - '}${c === 0 ? '' : `\\frac{k|qQ|}{d${pw === 2 ? '^2' : ''}}`}$`;
    const fig = (forces) => ({ kind: 'hang-charge', params: { top: qb, bottom: qf, gap: 'd', forces } });
    const choices = [
      { text: T(s, 2), val: `${s}|2`, mistake: null, short: like ? 'The fixed bead pushes the ball up, so the thread holds less than the weight.' : 'The fixed bead pulls the ball down, so the thread must hold the weight plus that pull.',
        why: `Right. The ball is at rest, so the forces balance. The electric force has size $\\frac{k|qQ|}{d^2}$ and points ${like ? 'up (like charges repel)' : 'down (unlike charges attract)'}. So $T ${like ? '+ \\frac{k|qQ|}{d^2} = mg' : '= mg + \\frac{k|qQ|}{d^2}'}$.`,
        more: like ? 'If the push grew bigger than the weight, the tension formula would go negative. A thread can\'t push, so it would go slack and the ball would rise.' : 'The thread has to hold up the ball and resist the pull below. That is like hanging a weight under the ball: the thread feels both.' },
      { text: T(-s, 2), val: `${-s}|2`, mistake: 'attract-repel', short: like ? 'Matching charges push apart, so the electric force points up, not down.' : 'Opposite charges pull together, so the electric force points down, not up.',
        why: `This has the electric force pointing the wrong way. The ball is ${qb} and the fixed bead is ${qf}: ${like ? 'like charges repel, so the force on the ball points up' : 'unlike charges attract, so the force on the ball points down'}.`,
        more: 'Draw the electric force arrow on the ball before writing any equation. Then each force up goes on one side of the balance, and each force down on the other.' },
      { text: T(0, 2), val: '0|2', mistake: 'one-source', short: 'The fixed bead below pushes or pulls on the ball, which changes the tension.',
        why: 'This leaves out the electric force. With only gravity, $T = mg$. But the charged bead below acts on the ball too, so the thread must balance it as well.',
        more: 'List every force on the ball: the thread pulling up, gravity pulling down, and the electric force from the bead below. Leave none out.' },
      { text: T(s, 1), val: `${s}|1`, mistake: 'r-not-r2', short: 'Coulomb\'s law divides by the distance squared, not the distance.',
        why: 'This divides by $d$ instead of $d^2$. Coulomb\'s law gives $F = \\frac{k|qQ|}{d^2}$.',
        more: 'Units catch it: $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}^2}{\\text{m}}$ gives N·m, which is energy, so it can\'t be added to the force $mg$.' },
    ];
    return {
      idea: 'The thread holds whatever is left after the electric push or pull. Find which way that push or pull points, then balance up against down.',
      simple: 'Hang a toy from a string. Someone below tugs the toy down, so the string pulls harder. If they push it up instead, the string gets an easier job.',
      concepts: ['charge', 'force', 'tension', 'coulomb', 'equilibrium'],
      figure: { ...fig(), alt: `A small ball with charge ${qb} hangs on a thread from the ceiling. A fixed bead with charge ${qf} sits directly below it, a distance d away.` },
      stem: `A small ball of mass $m$ and charge $${qbx}$ hangs at rest on a light thread. A fixed bead with charge $${qfx}$ sits directly below it, a distance $d$ away, as shown. What is the tension $T$ in the thread?`,
      hint: 'Does the bead below push the ball up or pull it down?',
      choices, answer: 0,
      steps: [
        { title: 'List every force on the ball.', text: 'Three forces act on the ball: the tension $T$ pulling up, its weight $mg$ pulling down, and the electric force $F_E$ from the bead below.',
          figure: { ...fig({ T: true, mg: true, FE: like ? 'up' : 'down' }), alt: 'The ball with three arrows: tension up, weight down, and the electric force.' } },
        { title: 'Find the electric force and its direction.', text: `Coulomb's law: $F_E = \\frac{k|qQ|}{d^2}$. The charges are ${like ? 'alike, so they repel: the force on the ball points up' : 'opposite, so they attract: the force on the ball points down'}.`,
          figure: { ...fig({ FE: like ? 'up' : 'down' }), alt: `The electric force on the ball, pointing ${like ? 'up, away from' : 'down, toward'} the bead below.` } },
        { title: 'Balance the forces up and down.', text: like ? 'Up equals down: $T + \\frac{k|qQ|}{d^2} = mg$, so $T = mg - \\frac{k|qQ|}{d^2}$.' : 'Up equals down: $T = mg + \\frac{k|qQ|}{d^2}$.',
          figure: { ...fig({ T: true, mg: true, FE: like ? 'up' : 'down' }), alt: 'The balanced forces on the ball.' } },
        { title: 'Check what happens with no charge below.', text: 'If $Q = 0$, the electric term disappears and $T = mg$, the tension for a plain hanging ball. The answer passes this check.', figure: null },
      ],
      mistakes: [
        { id: 'attract-repel', text: '**Draw the electric force first.** Like charges push apart; unlike charges pull together.' },
        { id: 'r-not-r2', text: '**Square the distance.** Coulomb\'s law has $d^2$ in the bottom.' },
        { id: 'one-source', text: '**List every force.** The bead below acts on the ball, even though it doesn\'t touch it.' },
      ],
      more: `Why balance works: the ball is at rest, so the net force is zero, and forces along one line simply add with signs. **Limiting case:** ${like ? 'if the push equals $mg$, the thread goes slack and the ball floats' : 'a stronger pull below simply loads the thread more'}. **Units check:** $\\frac{k|qQ|}{d^2}$ is in newtons, like $mg$.`,
    };
  },
};

export const UNIT8_FORCES = [zeroPoint, triangle, attractProof, square, hanging];
