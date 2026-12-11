// Unit 10 twins: charging by induction and grounding, sharing charge by contact, and parallel-plate capacitors.
// Same template shape as templates.js.
import { pick, ordered } from './templates.js';

const word = (s) => (s > 0 ? 'positive' : s < 0 ? 'negative' : 'neutral');
const sgn = (s) => (s > 0 ? '+' : s < 0 ? '−' : '0');
const nc = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x)} nC`;
const ladder = (o) => {
  // A ranking with ties, greatest first, such as "B > A = C".
  const e = Object.entries(o).sort((a, b) => b[1] - a[1]);
  return e.map(([k], i) => (i === 0 ? k : `${e[i - 1][1] === e[i][1] ? ' = ' : ' > '}${k}`)).join('');
};
const sumLabel = (o) => Object.entries(o).map(([k, v]) => `${k}: ${nc(v)}`).join(', ');
const shuffle4 = (r) => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------------------------------------------------------------------------------------------------------------
// Electroscope charged by induction (reference r01)
const electroscopeInduction = {
  id: 'em-u10-electroscope', ref: 'r01', unit: 10, concept: 'Charging an electroscope by induction', difficulty: 2, format: 'sign pair',
  gold: { s: -1 },
  params: (r) => ({ s: r() < 0.5 ? 1 : -1 }),
  solve: (p) => `${p.s}|${-p.s}`,
  traps: (p) => ({ 'induction-sign': [`${p.s}|${p.s}`, `${-p.s}|${-p.s}`], 'ground-neutral': [`${p.s}|0`] }),
  make(p) {
    const s = p.s, rod = word(s), pair = (a, b) => `Step 1: leaves ${word(a)}; Step 4: leaves ${word(b)}`;
    const fig = (o, cap) => ({ kind: 'electroscope', params: { rod: o.rod ? sgn(s) : null, finger: !!o.finger, spread: o.spread ?? 1, leaves: o.leaves, caption: cap } });
    const choices = [
      { text: pair(s, -s), val: `${s}|${-s}`, mistake: null, short: `Near the rod the leaves match it; after grounding, the electroscope keeps the opposite charge.`,
        why: `Right. The ${rod} rod ${s < 0 ? 'pushes electrons down into the leaves, so they become negative' : 'pulls electrons up to the knob, leaving the leaves positive'}. The finger then lets electrons ${s < 0 ? 'escape to the ground' : 'flow in from the ground'}, so once the finger and rod are gone the electroscope is ${word(-s)}.`,
        more: 'The rod never touches the electroscope, so none of its own charge moves across. Every change comes from electrons shifting inside the metal or flowing through the finger.' },
      { text: pair(s, s), val: `${s}|${s}`, mistake: 'induction-sign', short: 'Grounding next to the rod leaves the opposite charge behind, not the rod\'s charge.',
        why: `This gives the electroscope the rod's sign at the end, as if the rod's charge had moved onto it. The rod never touches the knob. While the finger touches, electrons ${s < 0 ? 'flee to the ground, leaving a positive' : 'come up from the ground, leaving a negative'} electroscope.`,
        more: 'Induction always leaves the opposite sign: the nearby rod drives like charge away through the ground and holds unlike charge close.' },
      { text: pair(-s, -s), val: `${-s}|${-s}`, mistake: 'induction-sign', short: 'With the rod near and no ground, the far leaves get the same sign as the rod.',
        why: `Step 4 is right, but step 1 is backward. A ${rod} rod ${s < 0 ? 'repels electrons away from the knob, down to the leaves' : 'attracts electrons up to the knob, away from the leaves'}, so the leaves are ${rod} before grounding.`,
        more: 'Inside the metal, the side nearest the rod gets the opposite sign, and the far side, the leaves, gets the same sign as the rod.' },
      { text: pair(s, 0), val: `${s}|0`, mistake: 'ground-neutral', short: 'The finger was removed before the rod, so charge was trapped on the electroscope.',
        why: 'This assumes touching the ground always leaves the electroscope neutral. Here the finger is removed while the rod is still near, so the extra (or missing) electrons cannot flow back. The electroscope stays charged.',
        more: 'Order matters. Remove the rod first and the electrons flow back through the finger, leaving it neutral. Remove the finger first and the charge is locked in.' },
    ];
    return {
      idea: 'A nearby rod pushes electrons around inside the metal. Grounding with the rod near traps the opposite charge.',
      simple: 'Imagine a crowd in a hallway pushed back by a bully. Open a side door, and some people leave. Close the door, and the bully goes. Now the hallway has fewer people than before.',
      concepts: ['charge', 'electron', 'induction', 'ground', 'conductor'],
      figure: { kind: 'electroscope', params: { rod: sgn(s), spread: 1 }, alt: `A ${rod} rod held above the metal knob of a neutral electroscope, with its two thin leaves spread apart.` },
      stem: `A ${rod} rod is held near the knob of a neutral metal electroscope without touching it, as shown. Step 1: the leaves spread. Step 2: a finger touches the knob. Step 3: the finger is removed. Step 4: the rod is taken away. What is the charge on the leaves at step 1 and at step 4?`,
      hint: 'Where do the electrons go when the rod comes near? Which way do they flow through the finger?',
      choices, answer: 0,
      steps: [
        { title: 'The rod pushes electrons around inside the metal.', text: `The ${rod} rod ${s < 0 ? 'repels electrons down to the leaves' : 'pulls electrons up to the knob'}. The leaves become ${rod} and spread apart.`,
          figure: { ...fig({ rod: true, leaves: sgn(s) }, 'step 1'), alt: `The leaves have a ${rod} charge and spread apart.` } },
        { title: 'The finger connects the metal to the ground.', text: `Through the finger, electrons ${s < 0 ? 'escape to the ground, pushed by the rod' : 'come up from the ground, pulled by the rod'}. The leaves fall together.`,
          figure: { ...fig({ rod: true, finger: true, spread: 0.2 }, 'step 2'), alt: 'The finger touches the knob and the leaves fall together.' } },
        { title: 'Remove the finger, then the rod.', text: `With the finger gone, the charge can't flow back. Once the rod leaves, the ${word(-s)} charge spreads over the whole electroscope, and the leaves spread again.`,
          figure: { ...fig({ leaves: sgn(-s) }, 'step 4'), alt: `The leaves have a ${word(-s)} charge and spread apart.` } },
      ],
      mistakes: [
        { id: 'induction-sign', text: '**Induction gives the opposite sign.** The rod\'s own charge never moves across.' },
        { id: 'ground-neutral', text: '**Grounding doesn\'t always make things neutral.** It depends on what is nearby when the ground is removed.' },
      ],
      more: 'Why the leaves spread: both leaves carry the same sign, so they push each other apart. **Limiting case:** if the rod were taken away before the finger, electrons would flow back through the finger and the electroscope would end up neutral. **Check:** the total charge of the electroscope changes only in steps 2 and 3, when the finger provides a path.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Sharing charge among identical spheres (references r02 and r11)
const SPHERES = [[12, -4, 6], [16, 4, -6], [-8, 12, 10], [20, -12, -2], [-10, 2, 14], [18, 6, -16], [-14, -2, 12]];
// A touches B, then B touches C. The final charge on C, by the right method and by three slips.
const shareC = ([a, b, c]) => ({ right: ((a + b) / 2 + c) / 2, halve: a / 4, stale: (b + c) / 2, nosplit: (a + b) / 2 + c });
const shareRank = {
  id: 'em-u10-share-rank', ref: 'r02', unit: 10, concept: 'Charge after identical spheres touch in turn', difficulty: 2, format: 'number',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * SPHERES.length) }),
  valid: (p) => { const v = Object.values(shareC(SPHERES[p.k])); return new Set(v).size === 4 && v.every((x) => Number.isInteger(x * 2)); },
  solve: (p) => shareC(SPHERES[p.k]).right,
  traps: (p) => { const v = shareC(SPHERES[p.k]); return { 'share-halve': [v.halve, v.nosplit], 'ignore-change': [v.stale] }; },
  make(p) {
    const [a, b, c] = SPHERES[p.k], v = shareC([a, b, c]), ab = (a + b) / 2;
    const sp = (vals) => ({ kind: 'spheres-stands', params: { rod: null, spheres: ['A', 'B', 'C'].map((l, i) => ({ label: l, text: nc(vals[i]).replace(' nC', '') })) } });
    const N = (x) => `$${x}\\ \\text{nC}$`;
    const vals = [
      { text: N(v.right), val: v.right, mistake: null, short: 'Each touch splits the two spheres\' total evenly, using their charges at that moment.',
        why: `Right. A and B share $${a} + (${b}) = ${a + b}$ nC, so B has $${ab}$ nC. Then B and C share $${ab} + (${c}) = ${ab + c}$ nC, so C ends with $${v.right}$ nC.`,
        more: 'Identical metal spheres end at the same potential when they touch, and identical spheres at the same potential hold equal charge. So each touch splits the total exactly in half.' },
      { text: N(v.halve), val: v.halve, mistake: 'share-halve', short: 'Touching spheres share their total charge, not half of one sphere\'s charge.',
        why: `This halves A's charge at each touch, as if B and C were neutral. B starts with ${nc(b)} and C with ${nc(c)}, so each touch must add both charges first, then split.`,
        more: 'Halving works only when one sphere starts neutral. With charge on both, add first, then split.' },
      { text: N(v.stale), val: v.stale, mistake: 'ignore-change', short: 'B\'s charge had already changed when it touched C; use its new charge.',
        why: `This uses B's starting charge, ${nc(b)}, when B touches C. But B already shared with A and now holds $${ab}$ nC. So C ends with $\\frac{${ab} + (${c})}{2} = ${v.right}$ nC.`,
        more: 'Go through the touches in order, updating each sphere\'s charge as you go, like a running bank balance.' },
      { text: N(v.nosplit), val: v.nosplit, mistake: 'share-halve', short: 'After adding the two charges, split the total between the two spheres.',
        why: `This adds B's and C's charges but gives the whole total to C. The two identical spheres split it: each gets $\\frac{${ab + c}}{2} = ${v.right}$ nC.`,
        more: 'Check with the total: before the second touch, B and C hold $' + (ab + c) + '$ nC together, and after it they must still hold that much together.' },
    ];
    return {
      idea: 'When identical metal spheres touch, they split their combined charge equally. Track each touch in order.',
      simple: 'Two friends pour their money into one pile and split it evenly. If one friend owes money, that counts as negative. Each new split uses what they have right now.',
      concepts: ['charge', 'conductor', 'potential'],
      figure: { ...sp([a, b, c]), alt: `Three identical metal spheres on non-conducting stands: A has ${nc(a)}, B has ${nc(b)}, and C has ${nc(c)}.` },
      stem: `Three identical metal spheres on non-conducting stands start with charges A: ${nc(a)}, B: ${nc(b)}, and C: ${nc(c)}, as shown (in nC). Sphere A touches sphere B and they are separated. Then sphere B touches sphere C and they are separated. What is the final charge on sphere C?`,
      hint: 'Each touch: add the two charges, then split evenly. Use each sphere\'s charge at that moment.',
      ...ordered(vals),
      steps: [
        { title: 'A and B share their total.', text: `Total: $${a} + (${b}) = ${a + b}$ nC. Each gets $${ab}$ nC.`,
          figure: { ...sp([ab, ab, c]), alt: `After the first touch: A and B each have ${nc(ab)}; C still has ${nc(c)}.` } },
        { title: 'B and C share their total.', text: `B now has $${ab}$ nC. Total with C: $${ab} + (${c}) = ${ab + c}$ nC. Each gets $${v.right}$ nC.`,
          figure: { ...sp([ab, v.right, v.right]), alt: `After the second touch: B and C each have ${nc(v.right)}.` } },
        { title: 'Check that charge was kept.', text: `Before: $${a} + (${b}) + (${c}) = ${a + b + c}$ nC. After: $${ab} + ${v.right} + ${v.right} = ${ab + 2 * v.right}$ nC. The total is unchanged.`, figure: null },
      ],
      mistakes: [
        { id: 'share-halve', text: '**Add, then split.** Both spheres\' charges go into the share.' },
        { id: 'ignore-change', text: '**Use the latest charge.** Update each sphere after every touch.' },
      ],
      more: `Why the total is kept: charge can't be made or destroyed, only moved. **Limiting case:** if B and C started neutral, C would end with a quarter of A's charge, $${a / 4}$ nC. **Units check:** every step adds and halves charges, so the answer stays in nC.`,
    };
  },
};

// One sphere touching two others in turn: rank its charge at three times (reference r11)
const P_CASES = [[-12, 4, -16], [-8, 12, -10], [-4, 8, -6], [4, -12, 8], [4, -16, 10], [8, -16, 12], [-8, -16, -6]];
const timeRun = (p0, q, r, mode) => {
  const t2 = mode === 'halve' ? p0 / 2 : (p0 + q) / 2;
  const t3 = mode === 'halve' ? t2 / 2 : mode === 'stale' ? (p0 + r) / 2 : (t2 + r) / 2;
  return { 1: p0, 2: t2, 3: t3 };
};
const tLadder = (o) => ladder(o).replace(/(\d)/g, 't$1');
const shareTimes = {
  id: 'em-u10-share-times', ref: 'r11', unit: 10, concept: 'One sphere\'s charge over a series of touches', difficulty: 2, format: 'ranking',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * P_CASES.length) }),
  valid: (p) => { const [a, b, c] = P_CASES[p.k]; return new Set(['right', 'halve', 'stale'].map((m) => tLadder(timeRun(a, b, c, m))).concat(tLadder(Object.fromEntries(Object.entries(timeRun(a, b, c, 'right')).map(([k, v]) => [k, Math.abs(v)]))))).size === 4; },
  solve: (p) => tLadder(timeRun(...P_CASES[p.k], 'right')),
  traps: (p) => { const [a, b, c] = P_CASES[p.k]; return { 'share-halve': [tLadder(timeRun(a, b, c, 'halve'))], 'ignore-change': [tLadder(timeRun(a, b, c, 'stale'))], 'drop-sign': [tLadder(Object.fromEntries(Object.entries(timeRun(a, b, c, 'right')).map(([k, v]) => [k, Math.abs(v)])))] }; },
  make(p) {
    const [a, b, c] = P_CASES[p.k], R = timeRun(a, b, c, 'right'), H = timeRun(a, b, c, 'halve'), S = timeRun(a, b, c, 'stale');
    const Abs = Object.fromEntries(Object.entries(R).map(([k, v]) => [k, Math.abs(v)]));
    const L = (s) => `$${s.replace(/t(\d)/g, 'Q_$1')}$`;
    const fig = (vals) => ({ kind: 'spheres-stands', params: { rod: null, spheres: [{ label: 'P', text: nc(vals[0]).replace(' nC', '') }, { label: 'Q', text: nc(vals[1]).replace(' nC', '') }, { label: 'R', text: nc(vals[2]).replace(' nC', '') }] } });
    const choices = [
      { text: L(tLadder(R)), val: tLadder(R), mistake: null, short: 'Each touch averages P\'s charge at that moment with the other sphere\'s.',
        why: `Right. Time 1: $Q_1 = ${a}$ nC. P and Q share $${a} + (${b})$, so $Q_2 = ${R[2]}$ nC. P and R share $${R[2]} + (${c})$, so $Q_3 = ${R[3]}$ nC.`,
        more: 'Each touch is an average because identical spheres split their total evenly. Always average with the current charge, not the starting one.' },
      { text: L(tLadder(H)), val: tLadder(H), mistake: 'share-halve', short: 'The other sphere\'s charge joins the share, so P doesn\'t just lose half.',
        why: `This halves P's charge at each touch, as if Q and R were neutral. Q has ${nc(b)} and R has ${nc(c)}, so each touch averages: $Q_2 = \\frac{${a} + (${b})}{2} = ${R[2]}$ nC.`,
        more: 'Halving is a special case of averaging, when the other sphere has zero charge. Here neither does, or at least not both.' },
      { text: L(tLadder(S)), val: tLadder(S), mistake: 'ignore-change', short: 'By the time P touches R, its charge has already changed.',
        why: `This uses P's starting charge, ${nc(a)}, for the second touch. After touching Q, P holds $${R[2]}$ nC, so $Q_3 = \\frac{${R[2]} + (${c})}{2} = ${R[3]}$ nC.`,
        more: 'Keep a running record of P\'s charge after each event, and use the latest value for the next touch.' },
      { text: L(tLadder(Abs)), val: tLadder(Abs), mistake: 'drop-sign', short: 'Negative charges rank below positive ones, whatever their size.',
        why: 'This ranks by the size of the charge, ignoring its sign. A charge of −8 nC is less than +2 nC, because it sits lower on the number line.',
        more: 'When a question asks for the greatest charge, signs count. When it asks for the greatest amount or size of charge, they don\'t. Read which one it asks.' },
    ];
    return {
      idea: 'Each touch averages P\'s current charge with the other sphere\'s. Keep a running record of P\'s charge.',
      simple: 'Pour your juice into a friend\'s glass and split it evenly. Then do it again with another friend. Each time, you start with what you have now, not what you had at first.',
      concepts: ['charge', 'conductor', 'potential'],
      figure: { ...fig([a, b, c]), alt: `Three identical metal spheres on non-conducting stands: P has ${nc(a)}, Q has ${nc(b)}, and R has ${nc(c)}.` },
      stem: `Three identical metal spheres start with charges P: ${nc(a)}, Q: ${nc(b)}, and R: ${nc(c)}, as shown (in nC). At time 1, nothing has happened. Sphere P then touches Q and is separated from it; this is time 2. Then P touches R and is separated; this is time 3. Which ranks P's charges $Q_1$, $Q_2$ and $Q_3$ at the three times, from greatest to least?`,
      hint: 'Average P\'s current charge with the other sphere at each touch.',
      choices, answer: 0,
      steps: [
        { title: 'Time 2: P touches Q.', text: `P and Q share $${a} + (${b}) = ${a + b}$ nC, so $Q_2 = ${R[2]}$ nC.`, figure: { ...fig([R[2], R[2], c]), alt: `After P touches Q: P and Q each hold ${nc(R[2])}.` } },
        { title: 'Time 3: P touches R.', text: `P and R share $${R[2]} + (${c}) = ${R[2] + c}$ nC, so $Q_3 = ${R[3]}$ nC.`, figure: { ...fig([R[3], R[2], R[3]]), alt: `After P touches R: P and R each hold ${nc(R[3])}.` } },
        { title: 'Rank the three values.', text: `$Q_1 = ${a}$, $Q_2 = ${R[2]}$, $Q_3 = ${R[3]}$ nC, so ${L(tLadder(R))}.`, figure: null },
      ],
      mistakes: [
        { id: 'share-halve', text: '**Average, don\'t halve.** Halving only works with a neutral partner.' },
        { id: 'ignore-change', text: '**Use P\'s latest charge.** Each touch starts from the result of the last one.' },
      ],
      more: `Why averaging: two identical spheres in contact end at the same potential, which for identical spheres means equal charge. **Check:** after each touch, the pair's total is unchanged; for example $${R[2]} + ${R[2]} = ${a} + (${b})$. **Limiting case:** touching P to many neutral spheres in turn halves its charge each time.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Two grounded spheres, wires removed at different times (reference r10)
const groundOrder = {
  id: 'em-u10-ground-order', ref: 'r10', unit: 10, concept: 'When the ground wire is removed matters', difficulty: 3, format: 'final charges',
  gold: { s: 1, first: 'X' },
  params: (r) => ({ s: r() < 0.5 ? 1 : -1, first: r() < 0.5 ? 'X' : 'Y' }),
  // first: the sphere whose wire is cut while the rod is still near.
  solve: (p) => (p.first === 'X' ? `${-p.s}|0` : `0|${-p.s}`),
  traps: (p) => { const both = `${-p.s}|${-p.s}`, none = '0|0', same = p.first === 'X' ? `${p.s}|0` : `0|${p.s}`; return { 'ignore-change': [both], 'ground-neutral': [none], 'induction-sign': [same] }; },
  make(p) {
    const s = p.s, rod = word(s), early = p.first, late = early === 'X' ? 'Y' : 'X';
    const pair = (x, y) => `X: ${word(x)}; Y: ${word(y)}`;
    const val = (e, l) => (early === 'X' ? `${e}|${l}` : `${l}|${e}`), txt = (e, l) => (early === 'X' ? pair(e, l) : pair(l, e));
    const fig = (sp, arrows) => ({ kind: 'spheres-stands', params: { rod: sgn(s), ground: true, spheres: sp, arrows } });
    const choices = [
      { text: txt(-s, 0), val: val(-s, 0), mistake: null, short: `${early} lost its ground path while the rod held charge in place; ${late} still had its path when the rod left.`,
        why: `Right. With the rod near, electrons ${s > 0 ? 'flow up each wire onto' : 'flow down each wire off'} both spheres. ${early}'s wire is cut first, trapping that charge: ${early} ends ${word(-s)}. For ${late}, the rod leaves while the wire is still on, so the electrons flow back and ${late} ends neutral.`,
        more: 'Grounding lets a sphere settle to whatever charge its surroundings want. With the rod gone and the wire still attached, the sphere wants zero charge, and gets it.' },
      { text: txt(-s, -s), val: val(-s, -s), mistake: 'ignore-change', short: `${late} was still grounded after the rod left, so its extra charge flowed away.`,
        why: `This treats both spheres as ending charged. But ${late}'s wire was still attached when the rod was taken away. Nothing then held the induced charge, so it flowed back through the wire, leaving ${late} neutral.`,
        more: 'A wire to ground keeps working until it is removed. Ask what the sphere wants at the moment the wire comes off.' },
      { text: txt(0, 0), val: val(0, 0), mistake: 'ground-neutral', short: `${early}'s wire was cut while the rod was near, so its charge was trapped.`,
        why: `This assumes grounding always leaves a sphere neutral. When ${early}'s wire was cut, the ${rod} rod was still near, holding ${s > 0 ? 'extra electrons on' : 'electrons off'} the sphere. That charge stayed after the rod left.`,
        more: 'Grounding makes a sphere neutral only if nothing charged is nearby when the wire is removed.' },
      { text: txt(s, 0), val: val(s, 0), mistake: 'induction-sign', short: 'Induction leaves the opposite charge of the rod, never the same charge.',
        why: `This gives ${early} the rod's own sign. The rod never touches ${early}. A ${rod} rod ${s > 0 ? 'pulls electrons up the wire onto' : 'pushes electrons down the wire off'} the sphere, so the trapped charge is ${word(-s)}.`,
        more: 'Like charge is driven away through the ground and unlike charge is held close, so the sphere always ends opposite to the rod.' },
    ];
    return {
      idea: 'A ground wire lets charge flow until it is removed. Cut it while the rod is near and the charge is trapped.',
      simple: 'A door lets people in and out of a room. While a crowd outside pushes, close the door and the room stays full. If the crowd leaves first, people walk back out before you close it.',
      concepts: ['charge', 'electron', 'induction', 'ground', 'conductor'],
      figure: { ...fig([{ label: 'X' }, { label: 'Y' }]), alt: `Two identical neutral metal spheres, X and Y, on non-conducting stands. Each has a ${rod} rod held near it and a wire to the ground.` },
      stem: `Two identical neutral metal spheres, X and Y, are each connected to the ground by a wire, and identical ${rod} rods are held near each, as shown. For sphere ${early}, the wire is removed first, then the rod. For sphere ${late}, the rod is removed first, then the wire. What is the final charge on each sphere?`,
      hint: 'At the moment each wire comes off, is the rod still nearby?',
      choices, answer: 0,
      steps: [
        { title: 'The rods move electrons through the wires.', text: `A ${rod} rod ${s > 0 ? 'pulls electrons up from the ground onto' : 'pushes electrons from the sphere down into the ground from'} each sphere, so both become ${word(-s)} while the rods are near.`,
          figure: { ...fig([{ label: 'X' }, { label: 'Y' }], s > 0 ? 'electrons up the wire' : 'electrons down the wire'), alt: `Electrons ${s > 0 ? 'flow up the wires onto' : 'flow down the wires from'} both spheres.` } },
        { title: `${early}: wire off, then rod off.`, text: `With the wire gone, the charge on ${early} has no way out. When the rod leaves, ${early} keeps its ${word(-s)} charge.`,
          figure: { kind: 'spheres-stands', params: { rod: null, spheres: [{ label: early, text: sgn(-s) }] }, alt: `Sphere ${early} ends ${word(-s)}.` } },
        { title: `${late}: rod off, then wire off.`, text: `With the rod gone but the wire still on, the extra charge flows back, so ${late} is neutral when the wire is finally removed.`, figure: null },
      ],
      mistakes: [
        { id: 'ignore-change', text: '**The wire works until it\'s removed.** What happens before that still counts.' },
        { id: 'ground-neutral', text: '**Grounding doesn\'t always neutralize.** A nearby rod can hold charge in place.' },
      ],
      more: 'Why order matters: a grounded sphere always settles to the charge its surroundings call for. With the rod near, that is a charge opposite to the rod; with it gone, zero. Cutting the wire freezes whatever it is at that moment. **Check:** only electrons move, so a sphere ends positive by losing them and negative by gaining them.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// A grounded conductor near a fixed charge (reference r21)
const groundedNear = {
  id: 'em-u10-grounded-near', ref: 'r21', unit: 10, concept: 'Net charge of a grounded conductor near a charge', difficulty: 2, format: 'sign',
  gold: { s: 1, obj: 'can' },
  params: (r) => ({ s: r() < 0.5 ? 1 : -1, obj: pick(r, ['can', 'sphere', 'plate']) }),
  solve: (p) => -p.s,
  traps: (p) => ({ 'ground-neutral': [0, 'zero-split'], 'induction-sign': [p.s] }),
  make(p) {
    const s = p.s, obj = { can: 'metal can', sphere: 'metal sphere', plate: 'metal plate' }[p.obj], Q = s > 0 ? '+Q' : '−Q', Qx = s > 0 ? '+Q' : '-Q';
    const fig = (arrows, charges) => ({ kind: 'spheres-stands', params: { point: Q, rod: sgn(s), ground: true, arrows, spheres: [{ label: obj.split(' ')[1], charges }] } });
    const choices = [
      { text: `It is ${word(-s)}.`, val: -s, mistake: null, short: `The nearby charge ${s > 0 ? 'pulls electrons up from' : 'pushes electrons down into'} the ground, leaving the ${obj} ${word(-s)}.`,
        why: `Right. The ground is a huge supply of electrons. The ${word(s)} charge ${s > 0 ? 'attracts electrons, which flow up the wire onto' : 'repels electrons, which flow down the wire out of'} the ${obj}. So it has a net ${word(-s)} charge.`,
        more: `The ${obj} settles where the potential matches the ground's. The nearby ${Q} would raise ${s > 0 ? '' : 'or lower '}its potential, so charge of the opposite sign flows in to cancel that.` },
      { text: 'It is neutral, because it is connected to the ground.', val: 0, mistake: 'ground-neutral', short: 'A ground wire keeps the potential at zero, not the charge.',
        why: `Grounding fixes the ${obj}'s potential, not its charge. To keep its potential at zero next to ${Q}, it must hold some ${word(-s)} charge, which flows through the wire.`,
        more: 'Far from all other charges, zero potential does mean zero charge. Next to a charge, it doesn\'t.' },
      { text: `It is ${word(s)}, the same as the nearby charge.`, val: s, mistake: 'induction-sign', short: 'A nearby charge drives away like charge and holds unlike charge close.',
        why: `This gives the ${obj} the nearby charge's sign. But ${Q} ${s > 0 ? 'pulls electrons toward itself, up the wire' : 'pushes electrons away from itself, down the wire'}, so the ${obj} ends ${word(-s)}.`,
        more: 'Induction through a ground always gives the opposite sign. The charge never jumps across the gap.' },
      { text: `It is neutral overall, with ${word(-s)} charge on the near side and ${word(s)} charge on the far side.`, val: 'zero-split', mistake: 'ground-neutral', short: 'That is what happens without a ground wire. The wire lets charge leave or arrive.',
        why: `This describes an isolated ${obj}: charges separate but the total stays zero. With the wire, the far-side ${word(s)} charge ${s > 0 ? 'is cancelled by electrons coming up from the ground' : 'escapes to the ground as electrons leave'}, leaving a net ${word(-s)} charge.`,
        more: 'Without a path to the ground, an object can only polarize. With a path, it can gain or lose charge.' },
    ];
    return {
      idea: 'A grounded conductor near a charge gains charge of the opposite sign through the ground wire.',
      simple: 'Picture a magnet near a bowl of iron filings. The magnet pulls filings toward it. If more filings can slide in from a pile, the bowl fills up. The ground is that pile for electrons.',
      concepts: ['charge', 'electron', 'ground', 'conductor', 'induction', 'polarize', 'potential'],
      figure: { ...fig(), alt: `A ${obj} on a non-conducting stand, connected by a wire to the ground, near a small fixed charge ${Q}.` },
      stem: `A ${obj} on a non-conducting stand is connected to the ground by a wire. A small charge $${Qx}$ is fixed nearby, without touching it, as shown. What is the net charge on the ${obj}?`,
      hint: 'Which way do electrons flow through the wire?',
      choices, answer: 0,
      steps: [
        { title: 'The nearby charge pushes or pulls electrons.', text: `The ${word(s)} charge ${s > 0 ? 'attracts' : 'repels'} the metal's free electrons.`, figure: { ...fig(), alt: `The fixed charge ${Q} next to the grounded ${obj}.` } },
        { title: 'Electrons flow through the ground wire.', text: `Electrons ${s > 0 ? 'flow up from the ground onto' : 'flow out of the metal into the ground from'} the ${obj}.`,
          figure: { ...fig(s > 0 ? 'electrons up the wire' : 'electrons down the wire', s > 0 ? 'minus near rod' : 'plus near rod'), alt: `Electrons ${s > 0 ? 'flow up the wire' : 'flow down the wire'}.` } },
        { title: 'Read the net charge.', text: `The ${obj} ${s > 0 ? 'gained' : 'lost'} electrons, so its net charge is ${word(-s)}.`, figure: null },
      ],
      mistakes: [
        { id: 'ground-neutral', text: '**Grounding fixes potential, not charge.** Near another charge, a grounded object is charged.' },
        { id: 'induction-sign', text: '**Induction gives the opposite sign.** Like charge is driven into the ground.' },
      ],
      more: `Why it is the opposite sign: the ${obj} must stay at the ground's potential, zero. ${Q} alone would make that potential ${word(s)}, so charge of the other sign flows in to cancel it. **Limiting case:** move ${Q} far away and the ${obj} returns to neutral. **Check:** only electrons move, through the wire.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Voltage across a parallel-plate capacitor (reference r24)
const PL = [[2, 1], [1, 2], [3, 1], [1, 3], [2, 3], [3, 2]];
const coefText = (n, d) => (n === d ? '' : d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);
const plateVoltage = {
  id: 'em-u10-plate-voltage', ref: 'r24', unit: 10, concept: 'Voltage across a parallel-plate capacitor', difficulty: 1, format: 'symbolic',
  gold: { k: 0 },
  params: (r) => ({ k: Math.floor(r() * PL.length) }),
  // Plate area cA, gap md. Right: ΔV = (m/c)·Qd/(ε0A).
  solve: (p) => { const [c, m] = PL[p.k]; return `V:${m}/${c}`; },
  traps: (p) => { const [c, m] = PL[p.k]; return { 'ratio-inverted': [`C:${c}/${m}`, `V:${c}/${m}`], 'mix-V-E': [`E:1/${c}`] }; },
  make(p) {
    const [c, m] = PL[p.k];
    const A = c === 1 ? 'A' : `${c}A`, d = m === 1 ? 'd' : `${m}d`;
    const choices = [
      { text: `$${coefText(m, c)}\\frac{Qd}{\\varepsilon_0 A}$`, val: `V:${m}/${c}`, mistake: null, short: 'Voltage is charge divided by capacitance, and a wider gap means less capacitance.',
        why: `Right. $C = \\frac{\\varepsilon_0 (${A})}{${d}}$, so $\\Delta V = \\frac{Q}{C} = \\frac{Q(${d})}{\\varepsilon_0 (${A})} = ${coefText(m, c)}\\frac{Qd}{\\varepsilon_0 A}$.`,
        more: 'Another way: the field between the plates is $E = \\frac{Q}{\\varepsilon_0 (' + A + ')}$, and the voltage is that field times the gap, ' + d + '.' },
      { text: `$${coefText(c, m)}\\frac{\\varepsilon_0 A Q}{d}$`, val: `C:${c}/${m}`, mistake: 'ratio-inverted', short: 'This multiplies by the capacitance instead of dividing by it.',
        why: `This uses $\\Delta V = QC$. The definition is $C = \\frac{Q}{\\Delta V}$, so $\\Delta V = \\frac{Q}{C}$. Dividing by $C = \\frac{\\varepsilon_0 (${A})}{${d}}$ puts the gap on top.`,
        more: 'Units catch it: $Q \\cdot C$ is $\\text{C}^2/\\text{V}$, not volts.' },
      { text: `$${coefText(c, m)}\\frac{Qd}{\\varepsilon_0 A}$`, val: `V:${c}/${m}`, mistake: 'ratio-inverted', short: 'A bigger area lowers the voltage; a wider gap raises it. This has them flipped.',
        why: `This has the right form but the scale factors flipped. A plate area of ${A} and a gap of ${d} make the voltage $\\frac{${m}}{${c}}$ times $\\frac{Qd}{\\varepsilon_0 A}$, not $\\frac{${c}}{${m}}$ times.`,
        more: 'Sanity check: spreading the same charge over more area weakens the field, so the voltage drops. A wider gap means the field acts over more distance, so the voltage grows.' },
      { text: `$${coefText(1, c)}\\frac{Q}{\\varepsilon_0 A}$`, val: `E:1/${c}`, mistake: 'mix-V-E', short: 'That is the field between the plates. Multiply by the gap to get the voltage.',
        why: `This is the field, $E = \\frac{Q}{\\varepsilon_0 (${A})}$, in N/C. The voltage is the field times the gap: $\\Delta V = E \\cdot ${d}$.`,
        more: 'Units: $\\frac{Q}{\\varepsilon_0 A}$ is in V/m. Multiplying by a distance in meters gives volts.' },
    ];
    return {
      idea: 'Voltage across a capacitor is its charge divided by its capacitance. More area lowers it; a wider gap raises it.',
      simple: 'Pour water into a wide tub and it stays shallow. Pour it into a narrow cup and it rises high. A capacitor with big plates is the wide tub. Its voltage stays low.',
      concepts: ['capacitor', 'charge', 'potential', 'field', 'ratio'],
      figure: { kind: 'plates', params: {}, alt: `Two parallel metal plates, each of area ${A}, a distance ${d} apart, one with charge +Q and one with −Q.` },
      stem: `A capacitor is made of two parallel metal plates, each of area $${A}$, a distance $${d}$ apart with air between them. The plates carry charges $+Q$ and $-Q$. What is the voltage between the plates?`,
      hint: 'Find the capacitance first, then use ΔV = Q/C.',
      choices, answer: 0,
      steps: [
        { title: 'Find the capacitance.', text: `For parallel plates, $C = \\frac{\\varepsilon_0 \\cdot \\text{area}}{\\text{gap}} = \\frac{\\varepsilon_0 (${A})}{${d}}$.`, figure: { kind: 'plates', params: {}, alt: 'The two plates with their area and gap.' } },
        { title: 'Divide the charge by the capacitance.', text: `$\\Delta V = \\frac{Q}{C} = \\frac{Q \\cdot ${d}}{\\varepsilon_0 (${A})} = ${coefText(m, c)}\\frac{Qd}{\\varepsilon_0 A}$.`, figure: { kind: 'plates', params: { meter: true }, alt: 'A meter across the plates reads the voltage.' } },
        { title: 'Check with the field.', text: `The field is $E = \\frac{Q}{\\varepsilon_0 (${A})}$, and the voltage is $E$ times the gap ${d}, which gives the same answer.`, figure: null },
      ],
      mistakes: [
        { id: 'ratio-inverted', text: '**Divide by C.** $\\Delta V = Q/C$, and the gap goes on top.' },
        { id: 'mix-V-E', text: '**Field times gap gives voltage.** $\\frac{Q}{\\varepsilon_0 A}$ alone is the field.' },
      ],
      more: `Why area lowers the voltage: the same charge spread over a bigger area makes a weaker field. Why the gap raises it: the voltage is the field times the distance it acts over. **Limiting case:** as the gap shrinks to zero, the voltage goes to zero. **Units check:** $\\frac{\\text{C} \\cdot \\text{m}}{(\\text{C}^2/\\text{N·m}^2)\\,\\text{m}^2} = \\frac{\\text{N·m}}{\\text{C}} = \\text{V}$.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Charging a sphere by induction: claim and reason (reference r25)
const inductionReason = {
  id: 'em-u10-induction-reason', ref: 'r25', unit: 10, concept: 'Why a sphere charged by induction has its sign', difficulty: 2, format: 'claim and reason',
  gold: { s: 1 },
  params: (r) => ({ s: r() < 0.5 ? 1 : -1 }),
  solve: (p) => `${-p.s}:electrons`,
  traps: (p) => ({ 'positive-moves': [`${-p.s}:positive`], 'ground-neutral': ['0:ground'], 'induction-sign': [`${p.s}:rod`] }),
  make(p) {
    const s = p.s, rod = word(s), fig = (o) => ({ kind: 'spheres-stands', params: { rod: o.rod === false ? null : sgn(s), ground: !!o.ground, arrows: o.arrows, spheres: [{ label: 'S', charges: o.charges, text: o.text }] } });
    const flow = s > 0 ? 'electrons flowed from the ground onto the sphere' : 'electrons flowed off the sphere into the ground';
    const choices = [
      { text: `It is ${word(-s)}, because ${flow} while the rod was near.`, val: `${-s}:electrons`, mistake: null, short: 'Only electrons move in metal; the rod drove them along the wire.',
        why: `Right. The ${rod} rod ${s > 0 ? 'pulled electrons up the wire onto' : 'pushed electrons down the wire off'} the sphere. Removing the wire first trapped that change, so the sphere is ${word(-s)}.`,
        more: `In a metal, the positive nuclei are locked in place. A metal ${s > 0 ? 'turns negative by gaining' : 'turns positive by losing'} electrons.` },
      { text: `It is ${word(-s)}, because positive charges flowed ${s > 0 ? 'off the sphere into' : 'from'} the ground.`, val: `${-s}:positive`, mistake: 'positive-moves', short: 'The sign is right, but positive charges don\'t move in metals; electrons do.',
        why: `The claim is right but the reason is wrong. Positive charge in a metal sits in nuclei fixed in place. The sphere became ${word(-s)} because ${flow}.`,
        more: 'A sentence about positive charge flowing is a shortcut that hides what really happens. On a test that asks for a reason, name the electrons.' },
      { text: 'It is neutral, because it was connected to the ground.', val: '0:ground', mistake: 'ground-neutral', short: 'The wire was removed while the rod was still near, so charge was trapped.',
        why: `This assumes grounding always leaves zero charge. The wire was removed while the ${rod} rod still held electrons ${s > 0 ? 'on' : 'off'} the sphere, so the sphere stayed ${word(-s)}.`,
        more: 'A grounded sphere ends neutral only if the rod is gone before the wire is removed.' },
      { text: `It is ${rod}, because charge moved from the rod to the sphere.`, val: `${s}:rod`, mistake: 'induction-sign', short: 'The rod never touched the sphere, so none of its charge moved across.',
        why: `The rod never touched the sphere, so no charge passed between them. The sphere's charge came through the ground wire, and it is ${word(-s)}, the opposite of the rod.`,
        more: 'Charging by contact gives the same sign as the rod. Charging by induction, through a ground, gives the opposite sign.' },
    ];
    return {
      idea: 'With a rod near and a ground wire attached, electrons flow through the wire. Cut the wire first, and the sphere keeps the opposite charge.',
      simple: 'Only the electrons in metal can move. A rod nearby pushes or pulls them through the wire. Close off the wire, and the sphere is stuck with extra or missing electrons.',
      concepts: ['charge', 'electron', 'induction', 'ground', 'conductor', 'insulator', 'polarize'],
      figure: { ...fig({}), alt: `A ${rod} rod held near a neutral metal sphere S on a non-conducting stand.` },
      stem: `A ${rod} rod is held near a neutral metal sphere S on a non-conducting stand, as shown. A wire then connects the sphere to the ground. With the rod still near, the wire is removed, and then the rod is taken away. Which statement about the sphere's final charge is correct?`,
      hint: 'Which charges can move in a metal, and which way did they go through the wire?',
      choices, answer: 0,
      steps: [
        { title: 'The rod shifts the electrons.', text: `The ${rod} rod ${s > 0 ? 'pulls electrons to the near side' : 'pushes electrons to the far side'} of the sphere.`, figure: { ...fig({ charges: s > 0 ? 'minus near rod' : 'plus near rod' }), alt: 'Charge separates inside the sphere.' } },
        { title: 'Electrons flow through the ground wire.', text: `With the wire attached, ${flow}.`, figure: { ...fig({ ground: true, arrows: s > 0 ? 'electrons up the wire' : 'electrons down the wire' }), alt: `Electrons ${s > 0 ? 'flow up the wire onto the sphere' : 'flow down the wire off the sphere'}.` } },
        { title: 'Cut the wire, then remove the rod.', text: `The sphere keeps its ${s > 0 ? 'extra' : 'missing'} electrons, so it is ${word(-s)}.`, figure: { ...fig({ rod: false, text: sgn(-s) }), alt: `The sphere ends ${word(-s)}.` } },
      ],
      mistakes: [
        { id: 'positive-moves', text: '**Only electrons move in metals.** Positive nuclei stay put.' },
        { id: 'ground-neutral', text: '**Order matters.** Removing the wire before the rod traps the charge.' },
      ],
      more: 'Why the opposite sign: the rod drives like charge away and holds unlike charge close, and the ground supplies or absorbs electrons as needed. **Limiting case:** a sphere made of an insulator would only polarize; no electrons would flow through it to or from the wire. **Check:** the rod\'s own charge is unchanged at the end, since it never touched anything.',
    };
  },
};

export const UNIT10 = [electroscopeInduction, shareRank, shareTimes, groundOrder, groundedNear, plateVoltage, inductionReason];
