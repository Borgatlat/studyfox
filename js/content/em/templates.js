// The 6 gold twins: original StudyFox questions modeled on the skill and trap of a private reference question
// (docs/courses/EM_QUESTION_STYLE.md). DOM-free, shared by the website, the app and tools/em-gold/check.mjs.
// Each one is a template:
//   make(p)    builds the full question from parameters: stem, figure, choices (each with why, "explain more" and,
//              for wrong ones, the mistake id from mistakes.mjs), steps with figures, common mistakes, Explain more
//   params(r)  picks fresh parameters for a remix, from a random function r()
//   valid(p)   optional: rejects parameters whose choices would collide
//   solve(p)   recomputes the right answer independently of make(), so the checker can compare
//   traps(p)   recomputes what each mistake gives: { mistakeId: [values] }; every wrong choice must be one of these
//   gold       the parameters of the hand-reviewed version
// The gold question is make(gold). A remix is make(params(rng(seed))), with word choices shuffled.
// tools/em-gold/check.mjs checks the gold questions and many remixes of each.
const K = 8.99e9;

export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** A fraction n/d as TeX, reduced. */
const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? `${n}` : `\\frac{${n}}{${d}}`; };
/** A factor like 3 or 1/3 as TeX. */
const fx = (x) => (x >= 1 ? `${Math.round(x)}` : `\\frac{1}{${Math.round(1 / x)}}`);
/** Two significant figures, no exponent (the values here are between 0.001 and 1000). */
const sig2 = (x) => { if (x === 0) return '0'; const s = Number(x.toPrecision(2)); return s >= 10 ? String(Math.round(s)) : String(s); };
const oneDecimal = (x) => (Number.isInteger(x) ? `${x}.0` : String(x));
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/** Shuffle word choices for a remix, keeping track of the answer. Numeric and table choices keep their order. */
export function shuffleChoices(q, r) {
  if (q.ordered) return q;
  const idx = q.choices.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { ...q, choices: idx.map((i) => q.choices[i]), answer: idx.indexOf(q.answer) };
}
/** Put numeric choices in increasing order (as the AP exam does). The right choice must be listed first. */
const ordered = (choices) => { const right = choices[0]; const c = [...choices].sort((a, b) => a.val - b.val); return { choices: c, answer: c.indexOf(right), ordered: true }; };

// ---------------------------------------------------------------------------------------------------------------
// 1. Charged pendulum in a field, gravity changes (reference r06)
const FACT = { 2: 'double', 3: 'triple', 0.5: 'halve', [1 / 3]: 'divide by 3' };
const act = (M, C) => `${cap(FACT[M])} the mass and ${FACT[C]} the charge.`;
const PEND_PAIRS = { 4: [[2, 0.5]], 6: [[2, 1 / 3], [3, 0.5]], 9: [[3, 1 / 3]] }; // (mass ×M, charge ×C) with C/M = 1/n
const pendulum = {
  id: 'em-gold-1', ref: 'r06', unit: 8, concept: 'Charged pendulum in a uniform field', difficulty: 3, format: 'which change works',
  gold: { n: 4, weaker: true, pair: 0 },
  params: (r) => { const n = pick(r, [4, 6, 9]); return { n, weaker: r() < 0.6, pair: Math.floor(r() * PEND_PAIRS[n].length) }; },
  solve: () => 1, // qE/(mg) relative to Earth must be exactly 1
  // What each mistake gives for qE/(mg) compared with Earth. G = new gravity ÷ Earth's.
  traps: (p) => { const G = p.weaker ? 1 / p.n : p.n; return { 'ratio-direction': [1 / G ** 2], 'ignore-change': [1 / G] }; },
  make(p) {
    const G = p.weaker ? 1 / p.n : p.n; // new g ÷ Earth's g
    let [M, C] = PEND_PAIRS[p.n][p.pair];
    if (!p.weaker) [M, C] = [C, M]; // stronger gravity: q/m must go up instead
    const place = p.weaker ? `a moon whose surface gravity is $\\frac{1}{${p.n}}$ of Earth's` : `a planet whose surface gravity is ${p.n} times Earth's`;
    const gTxt = p.weaker ? `\\frac{1}{${p.n}}g` : `${p.n}g`;
    const rel = (m, c) => c / m / G; // qE/mg compared with Earth
    const swing = (x) => (x > 1 ? `$${sig2(x)}$ times bigger, and the thread swings out farther` : `only $${fx(x)}$ as big, and the thread hangs closer to vertical`);
    const wrongC = p.weaker ? p.n : 1 / p.n;
    const choices = [
      { text: act(M, C), val: rel(M, C), mistake: null, short: 'Both pulls on the bead change by the same amount, so the string keeps the same slant.',
        why: `Right. The angle depends only on $\\frac{qE}{mg}$. Gravity becomes $${gTxt}$, so $\\frac{q}{m}$ must change by the same factor, $${fx(G)}$. This choice multiplies the charge by $${fx(C)}$ and the mass by $${fx(M)}$, so $\\frac{q}{m}$ changes by $${fx(C / M)}$. The ratio is back where it started.`,
        more: `Another way to see it: the thread lines up with the total of the weight and the electric force, so the same angle means the same-shaped force triangle. The weight changes by $${fx(G)}$ (from $g$) times $${fx(M)}$ (from the mass), which is $${fx(G * M)}$ overall. The electric force changes by $${fx(C)}$ (from the charge). Both forces change by the same factor, so the triangle keeps its shape.` },
      { text: act(C, M), val: rel(C, M), mistake: 'ratio-direction', short: p.weaker ? 'This makes the sideways push even stronger compared with the weight. You need it weaker.' : 'This makes the sideways push even weaker compared with the weight. You need it stronger.',
        why: `This changes $\\frac{q}{m}$ the wrong way. It multiplies $\\frac{q}{m}$ by $${fx(M / C)}$, and gravity already changed the ratio by $${fx(1 / G)}$, so $\\frac{qE}{mg}$ ends up ${swing(rel(C, M))}.`,
        more: `How to catch this: write the ratio that has to stay fixed, $\\frac{qE}{mg}$, and put in only the gravity change first: $\\frac{qE}{m(${gTxt})}$. That tells you whether the ratio is now too big or too small, and so whether $\\frac{q}{m}$ must go down or up. Guessing "make up for it" without writing the ratio is how the direction gets flipped.` },
      { text: p.weaker ? `Multiply the charge by ${p.n} and keep the mass.` : `Divide the charge by ${p.n} and keep the mass.`, val: rel(1, wrongC), mistake: 'ratio-direction', short: p.weaker ? 'More charge means a bigger sideways push, but you need a smaller one.' : 'Less charge means a smaller sideways push, but you need a bigger one.',
        why: `Changing only the charge could do it, but this goes the wrong way. It multiplies $\\frac{qE}{mg}$ by $${fx(wrongC)}$ on top of the gravity change, so the ratio ends up ${swing(rel(1, wrongC))}.`,
        more: `The fix using the charge alone would be to ${p.weaker ? `divide the charge by ${p.n}` : `multiply the charge by ${p.n}`}. A quick test for any choice: multiply its effect on $\\frac{q}{m}$ by gravity's effect on $\\frac{1}{g}$. You need the product to be exactly 1.` },
      { text: 'Nothing; the angle does not depend on gravity.', val: rel(1, 1), mistake: 'ignore-change', short: 'Gravity is one of the two pulls that set the slant, so changing it changes the angle.',
        why: `Gravity is the force holding the bead down, so it matters. With $g$ changed to $${gTxt}$ and nothing else changed, $\\frac{qE}{mg}$ is ${swing(rel(1, 1))}.`,
        more: 'This idea comes from the regular pendulum, where the period has nothing to do with the angle you release it from. Here the angle is set by a balance between two forces, and one of them is the weight $mg$. Any time an angle comes from a balance of forces, every force in the balance matters.' },
    ];
    return {
      idea: 'The angle depends only on how hard the field pushes sideways compared with how hard gravity pulls down.',
      simple: `Picture a ball on a string with a fan blowing on it from the side. The fan pushes it sideways. Gravity pulls it down. The string ends up slanted somewhere in between. ${p.weaker ? 'On the moon, gravity pulls much less, so the same fan would push the ball out farther.' : 'On the big planet, gravity pulls much more, so the ball would hang closer to straight down.'} To keep the same slant, the sideways push and the downward pull must change by the same amount. The right choice does exactly that.`,
      concepts: ['field', 'force', 'tension', 'charge', 'ratio', 'tangent'],
      figure: { kind: 'pendulum-field', params: { angle: 'θ', field: 'right', label: 'E' }, alt: 'A small bead hangs on a thread, pushed sideways by a horizontal electric field pointing right, so the thread makes angle θ with the vertical.' },
      stem: `A plastic bead with mass $m$ and charge $+q$ dangles on a light thread in a lab on Earth. A uniform sideways electric field $E$ pushes on it, so the thread settles at angle $\\theta$ from straight down, as shown. The setup is rebuilt, with the same field $E$, on ${place}. Which change to the bead keeps the thread at angle $\\theta$ there?`,
      hint: 'Write the two force-balance equations and divide them. What single ratio sets the angle?',
      choices, answer: 0,
      steps: [
        { title: 'List the pushes and pulls on the bead.', text: 'Draw the forces on the bead: weight $mg$ straight down, electric force $qE$ sideways (along the field, since the charge is positive), and tension $T$ along the thread.',
          figure: { kind: 'force-arrows', params: { forces: ['mg down', 'qE right', 'T along thread'] }, alt: 'Free-body diagram: weight down, electric force right, tension up and to the left along the thread.' } },
        { title: 'The bead is still, so the pulls balance.', text: 'The bead is at rest, so the forces balance. Split the tension into parts. Vertical: $T\\cos\\theta = mg$. Horizontal: $T\\sin\\theta = qE$.',
          figure: { kind: 'force-components', params: { force: 'T', parts: ['T cos θ up', 'T sin θ left'] }, alt: 'The tension arrow split into an upward part T cos θ, which balances mg, and a sideways part T sin θ, which balances qE.' } },
        { title: 'Find the one number that sets the angle.', text: 'Divide the horizontal equation by the vertical one; $T$ cancels: $\\tan\\theta = \\frac{qE}{mg}$. The angle stays the same only if $\\frac{qE}{mg}$ stays the same.',
          figure: { kind: 'force-triangle', params: { legs: ['qE', 'mg'], angle: 'θ' }, alt: 'A right triangle with a vertical side mg and a horizontal side qE. The angle at the top is θ, and tan θ = qE/mg.' } },
        { title: 'See what the new gravity does by itself.', text: `There, $g$ becomes $${gTxt}$. With nothing else changed, $\\frac{qE}{m(${gTxt})} = ${fx(1 / G)}\\cdot\\frac{qE}{mg}$. To bring it back, $\\frac{q}{m}$ must be multiplied by $${fx(G)}$.`,
          figure: { kind: 'force-triangle-compare', params: { left: 'Earth: θ', right: p.weaker ? 'smaller mg: bigger angle' : 'bigger mg: smaller angle' }, alt: `Two force triangles. On Earth the angle is θ. With ${p.weaker ? 'weaker gravity the vertical side is shorter, so the angle is bigger' : 'stronger gravity the vertical side is longer, so the angle is smaller'}.` } },
        { title: 'Test each choice.', text: `Test each choice by how it changes $\\frac{qE}{mg}$. ${choices.map((c) => `"${c.text.replace(/\.$/, '')}" gives $\\times ${fx(c.val)}$.`).join(' ')} Only "${act(M, C).replace(/\.$/, '')}" gives exactly 1.`,
          figure: { kind: 'ratio-bars', params: { target: 1, bars: choices.map((c) => c.val) }, alt: 'Bars showing how each choice changes qE/mg compared with Earth. Only one bar lands exactly on 1.' } },
      ],
      mistakes: [
        { id: 'ratio-direction', text: `${p.weaker ? 'Weaker' : 'Stronger'} gravity already ${p.weaker ? 'lets the field push the bead out farther' : 'pulls the bead closer to vertical'}. So the electric push must get ${p.weaker ? '**weaker**' : '**stronger**'} compared to the weight, not the other way.` },
        { id: 'ignore-change', text: 'The question changed $g$ for you. It counts as a change just like the ones you choose, so it goes into the ratio too.' },
      ],
      more: 'Why only the ratio matters: the thread can point in any direction, so it lines up with the total of the other two forces. That total points along the slanted side of a right triangle whose other sides are $mg$ and $qE$, so only the shape of the triangle, $\\frac{qE}{mg}$, sets the angle. **Limiting case:** with no gravity at all, the thread would lie flat ($\\theta = 90°$) for any charge. **Units check:** $qE$ is in newtons (C·N/C) and $mg$ is in newtons (kg·m/s²), so $\\frac{qE}{mg}$ has no units, as a tangent must.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 2. Grounded metal vs grounded insulator near a charged rod (reference r03)
const grounding = {
  id: 'em-gold-2', ref: 'r03', unit: 10, concept: 'Grounding a conductor vs an insulator', difficulty: 3, format: 'sign pair',
  gold: { rod: 1, metal: 'metal', ins: 'solid plastic' },
  params: (r) => ({ rod: r() < 0.5 ? 1 : -1, metal: pick(r, ['copper', 'aluminum', 'steel']), ins: pick(r, ['solid plastic', 'glass', 'hard rubber']) }),
  solve: (p) => `M${-p.rod}I0`,
  traps: (p) => ({ 'ground-neutral': ['M0I0'], 'insulator-conducts': [`M${-p.rod}I${-p.rod}`], 'induction-sign': [`M${p.rod}I0`] }),
  make(p) {
    const s = (x) => (x > 0 ? '> 0' : x < 0 ? '< 0' : '= 0');
    const pos = p.rod > 0;
    const rodS = pos ? 'positively' : 'negatively', rodW = pos ? 'positive' : 'negative';
    const flow = pos ? 'pulls electrons up the wire from the ground onto' : 'pushes electrons off and down the wire into the ground from';
    const metalEnd = pos ? 'negative' : 'positive';
    const choices = [
      { text: `$Q_M ${s(-p.rod)}$ and $Q_I = 0$`, val: `M${-p.rod}I0`, mistake: null, short: `Electrons can travel through ${p.metal} to the wire, but they can't travel through ${p.ins}.`,
        why: `Right. Electrons in the ${p.metal} are free to move, so the ${rodW} rod ${flow} sphere M, leaving it ${metalEnd}. Electrons in ${p.ins} are stuck to their molecules, so none can travel through it to the wire. Sphere I only polarizes and keeps a net charge of zero.`,
        more: `A check for any grounding question has two parts. Can charge get from the ground to this object? Does anything nearby pull or push it? For the ${p.metal} sphere, yes and yes, so charge flows. For the ${p.ins} sphere, charge can't cross the material, so the wire touching its surface does nothing.` },
      { text: '$Q_M = 0$ and $Q_I = 0$', val: 'M0I0', mistake: 'ground-neutral', short: 'A ground wire does not always make things neutral. Near a charged rod, charge flows on or off.',
        why: `This assumes a ground wire always makes an object neutral. A ground wire lets charge flow until things balance. With a ${rodW} rod nearby, balance means the metal sphere ends up ${metalEnd}.`,
        more: 'The "ground means neutral" idea is true only when nothing charged is nearby. Picture the rod moving far away: the extra charge on the metal would flow back through the wire and the sphere would end up neutral. Bring the rod back and the charge returns.' },
      { text: `$Q_M ${s(-p.rod)}$ and $Q_I ${s(-p.rod)}$, with $Q_M = Q_I$`, val: `M${-p.rod}I${-p.rod}`, mistake: 'insulator-conducts', short: `Electrons in ${p.ins} can't move through it, so no charge can reach the wire.`,
        why: `This treats ${p.ins} like metal. In an insulator, each molecule can stretch a little (polarize), but electrons can't flow across the sphere and down the wire, so no charge enters or leaves sphere I.`,
        more: 'Polarizing and charging are different. Polarizing moves charge a tiny distance inside each molecule, so the object still has zero net charge. Charging means charge enters or leaves. An insulator can be charged by rubbing or touching, but not through a wire, because the charge can\'t move through the material to reach it.' },
      { text: `$Q_M ${s(p.rod)}$ and $Q_I = 0$`, val: `M${p.rod}I0`, mistake: 'induction-sign', short: `Only electrons move. The rod ${pos ? 'pulls them in' : 'pushes them out'}, so the metal turns ${metalEnd}.`,
        why: `This has the metal sphere's sign backward. Only electrons move in a metal. The ${pos ? 'positive rod attracts electrons, so electrons come up from the ground' : 'negative rod repels electrons, so electrons leave down the wire'}, making sphere M ${metalEnd}.`,
        more: 'A rule to remember: a grounded conductor near a charged rod always ends up with the opposite sign of the rod. Charge with the rod\'s own sign is pushed as far away as it can go, and the ground is the farthest place it can go.' },
    ];
    return {
      idea: 'A ground wire lets electrons flow only where they can travel, so the metal gets charged and the insulator does not.',
      simple: `Think of the Earth as a huge bank of electrons, and the wire as a road to the bank. In the metal ball, electrons can travel down the road. The ${rodW} rod ${pos ? 'pulls electrons toward it, so some come up the road from the bank' : 'pushes electrons away, so some leave down the road to the bank'}. Now the metal ball has ${pos ? 'extra electrons, so it is negative' : 'missing electrons, so it is positive'}. In the ${p.ins} ball, every electron is stuck in its own seat. They can lean, but they can't reach the road. So that ball stays neutral.`,
      concepts: ['charge', 'electron', 'conductor', 'insulator', 'ground', 'polarize', 'potential'],
      figure: { kind: 'spheres-stands', params: { spheres: [{ label: 'M', fill: 'solid' }, { label: 'I', fill: 'hatched' }], rod: pos ? '+' : '−', ground: true }, alt: `Two setups side by side. In each, a ${rodS} charged rod is held near a sphere on a non-conducting stand, and a wire runs from the sphere to the ground. Sphere M is ${p.metal}; sphere I is ${p.ins}.` },
      stem: `Sphere M (${p.metal}) and sphere I (${p.ins}) start neutral, are equal in size, and rest on stands that don't conduct. A wire runs from each sphere down to the ground. Identical ${rodS} charged rods are held equally close to the two spheres without touching them, as shown. With the rods still nearby, what are their net charges $Q_M$ and $Q_I$?`,
      hint: 'Which material lets electrons travel all the way to the wire?',
      choices, answer: 0,
      steps: [
        { title: 'Know which materials let electrons travel.', text: `In a metal like ${p.metal}, some electrons are free to move through the whole object and through any wire touching it. In an insulator like ${p.ins}, electrons can shift slightly inside each molecule but can't travel from place to place.`,
          figure: { kind: 'dipoles', params: { compare: ['metal: free electrons drift', 'insulator: molecules stretch'] }, alt: 'Left: a metal with loose electrons moving through it. Right: an insulator whose molecules are slightly stretched, each keeping its own electrons.' } },
        { title: 'Follow the electrons in the metal sphere.', text: `Sphere M: the ${rodW} rod ${pos ? 'attracts' : 'repels'} electrons. The ground can give or take as many electrons as needed, so the rod ${flow} sphere M. Sphere M ends up ${metalEnd}: $Q_M ${s(-p.rod)}$.`,
          figure: { kind: 'spheres-stands', params: { spheres: [{ label: 'M', charges: pos ? 'minus near rod' : 'plus near rod' }], rod: pos ? '+' : '−', ground: true, arrows: pos ? 'electrons up the wire' : 'electrons down the wire' }, alt: `Electrons move ${pos ? 'from the ground up the wire onto' : 'off the metal sphere and down the wire into the ground from'} the metal sphere.` } },
        { title: 'See what happens in the insulating sphere.', text: `Sphere I: the rod ${pos ? 'pulls' : 'pushes'} each molecule's electrons slightly ${pos ? 'toward' : 'away from'} it, so one side of the sphere is a little negative and the other a little positive. That's polarization. No electrons can cross the ${p.ins} to reach the wire, so none enter or leave: $Q_I = 0$.`,
          figure: { kind: 'spheres-stands', params: { spheres: [{ label: 'I', charges: 'dipoles' }], rod: pos ? '+' : '−', ground: true }, alt: 'Inside the insulating sphere, many tiny molecules are stretched. Nothing moves along the wire.' } },
        { title: 'Put the two answers together.', text: `So $Q_M ${s(-p.rod)}$ and $Q_I = 0$.`, figure: null },
      ],
      mistakes: [
        { id: 'ground-neutral', text: '**Grounding does not mean neutral.** A ground wire lets charge flow until things balance. Near a charged rod, balance means the metal ends up with the opposite charge of the rod.' },
        { id: 'insulator-conducts', text: '**A wire can only reach charge that can move.** Touching a wire to an insulator does nothing, because its charges can\'t travel to the wire.' },
        { id: 'induction-sign', text: '**Only electrons move, and the ground takes or gives them.** So the metal always gets the opposite sign of the rod.' },
      ],
      more: `Why the ground supplies or takes electrons: the Earth is so large that adding or removing a few electrons doesn't change its potential. Charge flows until the metal sphere is at the same potential as the ground. The ${rodW} rod ${pos ? 'raises' : 'lowers'} the potential near it, so charge of the opposite sign flows onto the sphere to bring it back to ground level. **Limiting case:** move the rod very far away and the needed charge drops to zero, so a grounded sphere with nothing nearby is neutral. That's where the "ground makes it neutral" idea comes from, and why it fails when a charge is nearby. **Units check:** only signs here, no formula needed.`,
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 3. Signs of U and of work when charges are pushed together (reference r20)
const ROWS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const signs = {
  id: 'em-gold-3', ref: 'r20', unit: 9, concept: 'Signs of potential energy and work', difficulty: 3, format: 'sign table',
  gold: { a: 1, b: 3, who: 'ext' },
  params: (r) => { const s1 = r() < 0.5 ? 1 : -1, s2 = r() < 0.5 ? 1 : -1; return { a: s1 * pick(r, [1, 2]), b: s2 * pick(r, [2, 3, 4]), who: r() < 0.6 ? 'ext' : 'field' }; },
  solve: (p) => { const u = Math.sign(p.a * p.b); return `${u}${p.who === 'ext' ? u : -u}`; },
  // Sign pairs "U W": swapping whose work it is flips W; getting U's sign wrong flips U; mixing up attract/repel flips both.
  traps: (p) => { const u = Math.sign(p.a * p.b), w = p.who === 'ext' ? u : -u; return { 'work-who': [`${u}${-w}`], 'U-sign': [`${-u}${w}`], 'attract-repel': [`${-u}${-w}`] }; },
  make(p) {
    const q = (x) => `${x > 0 ? '+' : '-'}${Math.abs(x) === 1 ? '' : Math.abs(x)}Q`;
    const like = p.a * p.b > 0, U = like ? 1 : -1, W = p.who === 'ext' ? U : -U, ext = p.who === 'ext';
    const Wsym = ext ? 'W_{ext}' : 'W_E';
    const Wname = ext ? 'the work done by the hands' : 'the work done by the electric force';
    const word = (x) => (x > 0 ? 'Positive' : 'Negative');
    const mag = Math.abs(p.a * p.b);
    const Utex = `${U > 0 ? '+' : '-'}\\frac{${mag === 1 ? '' : mag}kQ^2}{d}`;
    const choices = ROWS.map(([u, w], i) => {
      const base = { text: 'ABCD'[i], val: `${u}${w}` };
      if (u === U && w === W) return { ...base, mistake: null, short: like ? (ext ? 'Matching charges push apart. Squeezing them together stores energy, and the hands put that energy in.' : 'Matching charges push apart. Energy gets stored, and the electric push works against the motion.') : (ext ? 'Opposite charges pull together. Energy is released, and the hands hold them back.' : 'Opposite charges pull together. Energy is released, and the electric pull helps the motion.'),
        why: `Right. ${like ? 'Like' : 'Opposite'} charges give $U_E = ${Utex}$, which is ${like ? 'positive' : 'negative'}. ${ext ? `The hands' work goes into stored energy: $W_{ext} = \\Delta U_E$, also ${like ? 'positive' : 'negative'}.` : `The electric force's work is the opposite of the change in stored energy: $W_E = -\\Delta U_E$, which is ${like ? 'negative' : 'positive'}.`}`,
        more: `A direction check confirms it. The beads ${like ? 'repel' : 'attract'}, so the electric force on each points ${like ? 'away from' : 'toward'} the other bead while the beads move toward each other. ${ext ? `The hands push opposite to the electric force: ${like ? 'inward, along the motion, so positive work' : 'outward, holding them back, so negative work'}.` : `The electric force points ${like ? 'against the motion, so negative work' : 'along the motion, so positive work'}.`}` };
      if (u === U) return { ...base, mistake: 'work-who', short: `That is the sign of the ${ext ? "electric push's" : "hands'"} work. The hands and the electric push always have opposite signs.`,
        why: `The energy sign is right, but this is the sign of the ${ext ? 'electric force\'s' : 'hands\''} work, not ${Wname}. Moving slowly, the hands and the electric force push in opposite directions, so their works have opposite signs.`,
        more: 'Keep two equations side by side: $W_{ext} = +\\Delta U_E$ and $W_E = -\\Delta U_E$. Read the question again to see whose work it wants, then use the matching equation.' };
      if (w === W) return { ...base, mistake: 'U-sign', short: `${like ? 'Matching' : 'Opposite'} charges give ${like ? 'positive' : 'negative'} stored energy, not ${like ? 'negative' : 'positive'}.`,
        why: `The work sign matches, but the energy sign is wrong. $U_E = \\frac{kq_1q_2}{r}$: the product $(${q(p.a)})(${q(p.b)})$ is ${like ? 'positive' : 'negative'}, so $U_E$ is ${like ? 'positive' : 'negative'}. This row also breaks the rule that $${Wsym}$ and $U_E$ have ${ext ? 'the same sign' : 'opposite signs'} here.`,
        more: 'Don\'t decide the sign of $U_E$ from "closer" alone. Closer means higher energy for charges that repel and lower energy for charges that attract. Multiply the signs of the charges: that is the sign of $U_E$.' };
      return { ...base, mistake: 'attract-repel', short: `These are the signs for charges that ${like ? 'attract' : 'repel'}, but these charges ${like ? 'repel' : 'attract'}.`,
        why: `Both signs are flipped. This is the answer for a pair that ${like ? 'attracts (opposite charges)' : 'repels (like charges)'}. Here the charges are $${q(p.a)}$ and $${q(p.b)}$, which ${like ? 'repel' : 'attract'}.`,
        more: 'Start every charge question by drawing the push or pull arrow between the two charges. Like signs: arrows pointing apart. Opposite signs: arrows pointing together. Every other sign in the problem follows from that arrow.' };
    });
    return {
      idea: `${like ? 'Matching charges push apart, so squeezing them together stores energy.' : 'Opposite charges pull together, so letting them come closer releases energy.'} The signs of the work follow from that.`,
      simple: (like ? 'Two matching charges are like two magnets turned to push each other away. Squeezing them together takes effort, and that effort gets stored, like squishing a spring. So the stored energy is positive.' : 'Two opposite charges are like two magnets that snap together. As they come closer, they give up energy, like a ball rolling downhill. So the stored energy ends up negative.') + ' ' + (ext ? (like ? 'The hands push the same way the beads move, so the hands put energy in. Their work is positive.' : 'The hands must hold the beads back so they move slowly. They push against the motion, so their work is negative.') : (like ? 'The electric push points the other way from the motion, so it takes energy out. Its work is negative.' : 'The electric pull points the same way the beads move, so its work is positive.')),
      concepts: ['charge', 'potentialEnergy', 'work', 'force', 'field', 'kinetic'],
      figure: { kind: 'charges-shape', params: { shape: 'line', charges: [q(p.a), q(p.b)], gap: 'd' }, alt: `Two small beads a distance d apart: the left one has charge ${q(p.a)} and the right one has charge ${q(p.b)}.` },
      stem: `Two small beads carry charges $${q(p.a)}$ and $${q(p.b)}$ and begin a very long way from each other. A person's hands slowly push the beads closer until they are $d$ apart, as shown, then hold them still. Call the stored electric energy of the pair at the end $U_E$, and ${Wname} on the beads during the move $${Wsym}$. Which row gives the correct signs?\n\n| | $U_E$ | $${Wsym}$ |\n|---|---|---|\n${ROWS.map(([u, w], i) => `| ${'ABCD'[i]} | ${word(u)} | ${word(w)} |`).join('\n')}`,
      hint: `Do these two charges attract or repel? Which way does ${ext ? 'each hand' : 'the electric force'} push compared with the motion?`,
      choices, answer: ROWS.findIndex(([u, w]) => u === U && w === W), ordered: true,
      steps: [
        { title: 'Write down the energy rule for two charges.', text: 'Potential energy of two point charges, with zero energy when they are very far apart: $U_E = \\frac{kq_1q_2}{r}$, where $k = 8.99\\times10^9\\ \\text{N·m}^2/\\text{C}^2$ and $r$ is the distance between them.',
          figure: { kind: 'charges-shape', params: { shape: 'line', charges: ['q₁', 'q₂'], gap: 'r' }, alt: 'Two charges q₁ and q₂ separated by distance r.' } },
        { title: 'Put in these charges to get the sign.', text: `Here $q_1 = ${q(p.a)}$, $q_2 = ${q(p.b)}$ and $r = d$: $U_E = \\frac{k(${q(p.a)})(${q(p.b)})}{d} = ${Utex}$. So $U_E$ is **${like ? 'positive' : 'negative'}**.`,
          figure: { kind: 'energy-bars', params: { from: 0, to: U, label: 'U_E' }, alt: `An energy bar starting at zero (far apart) and ending ${like ? 'above' : 'below'} zero (at distance d).` } },
        { title: ext ? 'Follow the energy the hands put in.' : 'Follow the energy the electric push gives or takes.', text: ext ? `The beads start and end at rest, so their kinetic energy doesn't change. All the hands' work goes into stored energy: $W_{ext} = \\Delta U_E = ${Utex} - 0$. So $W_{ext}$ is **${like ? 'positive' : 'negative'}**.` : `The electric force's work is the negative of the change in stored energy: $W_E = -\\Delta U_E = -\\left(${Utex} - 0\\right)$. So $W_E$ is **${like ? 'negative' : 'positive'}**.`,
          figure: { kind: 'energy-flow', params: { from: ext ? 'hands' : 'field', to: 'U_E', sign: W }, alt: ext ? `An arrow showing energy ${like ? 'going from the hands into' : 'coming out of'} the stored energy of the pair.` : `An arrow showing the electric force ${like ? 'taking energy from the motion and storing it' : 'releasing stored energy'}.` } },
        { title: 'Double-check with the push directions.', text: `Direction check: the beads ${like ? 'repel' : 'attract'}. ${ext ? `The hands must push ${like ? 'them together, the same way they move' : 'back against the pull, opposite to how they move'}, so the hands' work is ${like ? 'positive' : 'negative'}.` : `The electric force points ${like ? 'away from the motion' : 'along the motion'}, so its work is ${like ? 'negative' : 'positive'}.`}`,
          figure: { kind: 'force-arrows', params: { forces: [ext ? 'F_hands' : 'F_E', 'motion'], same: ext === like }, alt: `The force arrow on each bead points ${ext === like ? 'the same way as' : 'opposite to'} its motion.` } },
      ],
      mistakes: [
        { id: 'work-who', text: '**External work and the field\'s work have opposite signs.** Moving slowly, $W_{ext} = -W_E = \\Delta U_E$. Decide whose work the question asks about before choosing a sign.' },
        { id: 'U-sign', text: '**"Closer" alone doesn\'t tell you the sign of $U_E$.** Like charges: $U_E > 0$. Opposite charges: $U_E < 0$.' },
      ],
      more: 'Why "slowly" matters: if the beads sped up, part of the hands\' work would become kinetic energy, and the clean link between work and $\\Delta U_E$ would break. Moving slowly keeps kinetic energy near zero. **Limiting case:** leave the beads very far apart and $U_E \\to 0$, so no work is done at all. **Units check:** $\\frac{kQ^2}{d}$ has units $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}^2}{\\text{m}} = \\text{N·m} = \\text{J}$.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 4. Net Coulomb force from two perpendicular forces (reference r14)
const coulombVals = (p) => {
  const F = (qq) => (K * Math.abs(p.q0 * qq) * 1e-12) / p.r ** 2;
  const F1 = F(p.q1), F2 = F(p.q2);
  return { F1, F2, net: Math.hypot(F1, F2), sum: F1 + F2, big: Math.max(F1, F2), noSquare: Math.hypot(F1, F2) * p.r, diff: Math.abs(F1 - F2), noRoot: F1 ** 2 + F2 ** 2 };
};
const coulomb = {
  id: 'em-gold-4', ref: 'r14', unit: 8, concept: 'Net Coulomb force from perpendicular forces', difficulty: 2, format: 'number',
  gold: { q0: 4, q1: 3, q2: -3, r: 0.3, trap: 'diff' },
  params: (r) => ({ q0: pick(r, [2, 3, 4, 5]), q1: pick(r, [1, 2, 3, 4, 6]) * (r() < 0.5 ? 1 : -1), q2: pick(r, [1, 2, 3, 4, 6]) * (r() < 0.5 ? 1 : -1), r: pick(r, [0.2, 0.3, 0.4, 0.5]), trap: r() < 0.5 ? 'diff' : 'root' }),
  valid: (p) => { const v = coulombVals(p); return new Set([v.net, v.sum, v.big, v.noSquare, p.trap === 'root' ? v.noRoot : v.diff].map(sig2)).size === 5 && v.noRoot >= 0.001; },
  solve: (p) => `${sig2(Math.sqrt((K * p.q0 * p.q1 * 1e-12 / p.r ** 2) ** 2 + (K * p.q0 * p.q2 * 1e-12 / p.r ** 2) ** 2))} N`,
  traps: (p) => {
    const a = Math.abs(K * p.q0 * p.q1 * 1e-12) / (p.r * p.r), b = Math.abs(K * p.q0 * p.q2 * 1e-12) / (p.r * p.r);
    return { 'scalar-add': [a + b], 'one-source': [a > b ? a : b], 'r-not-r2': [Math.sqrt(a * a + b * b) * p.r], 'skip-root': [a * a + b * b], 'opposite-cancel': [Math.abs(a - b)] };
  },
  make(p) {
    const { F1, F2, net, sum, big, noSquare, diff, noRoot } = coulombVals(p);
    const qtex = (x) => `${x > 0 ? '+' : '-'}${Math.abs(x)}.0\\ \\mu\\text{C}`;
    const qtxt = (x) => `${x > 0 ? '+' : '−'}${Math.abs(x)}.0 μC`;
    const rr = p.r.toFixed(2);
    const dir1 = p.q0 * p.q1 > 0 ? '-x' : '+x', dir2 = p.q0 * p.q2 > 0 ? '-y' : '+y';
    const lr = dir1 === '-x' ? 'left' : 'right', ud = dir2 === '-y' ? 'down' : 'up';
    const angle = Math.round((Math.atan2(F2, F1) * 180) / Math.PI);
    const N = (x) => `${sig2(x)} N`;
    const vals = [
      { text: N(net), val: net, mistake: null, short: 'Each push is found separately, then the two are added as arrows at a right angle.',
        why: `Right. The forces are $${sig2(F1)}$ N and $${sig2(F2)}$ N and they are perpendicular, so the net force is $\\sqrt{${sig2(F1)}^2 + ${sig2(F2)}^2} \\approx ${sig2(net)}$ N, pointing ${ud} and to the ${lr}.`,
        more: `Two perpendicular forces always add to something between the bigger one ($${sig2(big)}$ N) and their plain sum ($${sig2(sum)}$ N). $${sig2(net)}$ N is in that range, which is a quick way to catch a slip before you even check the arithmetic.` },
      { text: N(sum), val: sum, mistake: 'scalar-add', short: 'The pushes point different ways, so you cannot just add the numbers.',
        why: `This adds the two forces as plain numbers, $${sig2(F1)} + ${sig2(F2)}$. That only works when forces point the same way. These point along the $x$- and $y$-axes, so use the Pythagorean theorem.`,
        more: 'Plain addition gives the biggest possible total, when both arrows line up. Perpendicular arrows partly "miss" each other, so the total is always less than the sum. Sketch the two arrows tip to tail: the net force is the hypotenuse of the triangle they make.' },
      { text: N(big), val: big, mistake: 'one-source', short: 'The bead feels a push from both other beads, not just one.',
        why: `This is the force from just one bead (the one on the ${F1 >= F2 ? '$x$' : '$y$'}-axis${F1 === F2 ? '; both forces are this size' : ''}). The bead at the origin feels both forces at once, and they must be added as vectors.`,
        more: 'Before calculating, list every other charge in the picture. Each one makes its own force on the charge you care about. The net force is the vector sum of all of them.' },
      { text: N(noSquare), val: noSquare, mistake: 'r-not-r2', short: 'Coulomb\'s law uses the distance squared. This used the plain distance.',
        why: `This divides by $r$ instead of $r^2$. Coulomb's law divides by the distance **squared**: $(${rr})^2 = ${sig2(p.r ** 2)}\\ \\text{m}^2$.`,
        more: 'Force falls off with the distance squared: twice as far away means a quarter of the push. Units catch it too: $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}^2}{\\text{m}}$ comes out in N·m, which is energy, not force.' },
      p.trap === 'root' ? { text: N(noRoot), val: noRoot, mistake: 'skip-root', short: 'This forgot the last step: taking the square root.',
        why: `This is $${sig2(F1)}^2 + ${sig2(F2)}^2$ without the square root at the end. The Pythagorean theorem gives the net force **squared**, so you still need $\\sqrt{\\phantom{x}}$ to get back to newtons.`,
        more: 'Units catch this one: squaring newtons gives N², which is not a force. Whenever you add squares, finish by taking the square root, then check the answer is between the bigger force and the plain sum.' }
      : { text: N(diff), val: diff, mistake: 'opposite-cancel', short: 'The pushes are at a right angle, so neither one can cancel the other.',
        why: 'This subtracts the forces, as if they pointed in opposite directions. One force is along the $x$-axis and the other along the $y$-axis, so neither can cancel the other.',
        more: 'Forces cancel only when they point in opposite directions along the same line. The signs of the charges decide which way each force points, but these two beads sit on different axes, so their forces stay perpendicular whatever the signs.' },
    ];
    return {
      idea: 'Find each push separately, then add them like arrows. Pushes at a right angle add with the right-triangle rule.',
      simple: `The bead in the corner gets pushed or pulled by two other beads. One push points ${lr}, the other points ${ud}. Walk 3 steps ${lr} and then 4 steps ${ud}. You end up 5 steps from the start, not 7, because you went two different ways. Forces add the same way. So we find each push, then use the right-triangle rule to add them.`,
      concepts: ['charge', 'force', 'coulomb', 'vector'],
      figure: { kind: 'charges-axes', params: { charges: [{ at: [0, 0], q: qtxt(p.q0) }, { at: [p.r, 0], q: qtxt(p.q1) }, { at: [0, p.r], q: qtxt(p.q2) }], unit: 'm' }, alt: `Axes in meters. A ${qtxt(p.q0)} bead at the origin, a ${qtxt(p.q1)} bead at x = ${rr} m on the x-axis, and a ${qtxt(p.q2)} bead at y = ${rr} m on the y-axis.` },
      stem: `Three small charged beads are placed on $x$–$y$ axes (distances in meters), as shown: $${qtex(p.q0)}$ at $(0, 0)$, $${qtex(p.q1)}$ at $(${rr}, 0)$, and $${qtex(p.q2)}$ at $(0, ${rr})$. How strong is the total electric force on the bead at $(0, 0)$?`,
      hint: 'Find each force\'s size and direction first. Are they along the same line?',
      ...ordered(vals),
      steps: [
        { title: 'Get the rule and the distances.', text: `Coulomb's law gives the size of the force between two charges: $F = \\frac{k|q_1q_2|}{r^2}$, with $k = 8.99\\times10^9\\ \\text{N·m}^2/\\text{C}^2$. Convert microcoulombs: $1\\ \\mu\\text{C} = 10^{-6}$ C. Both other beads are $${rr}$ m from the origin.`,
          figure: { kind: 'charges-axes', params: { charges: [{ at: [0, 0], q: qtxt(p.q0) }, { at: [p.r, 0], q: qtxt(p.q1) }, { at: [0, p.r], q: qtxt(p.q2) }], unit: 'm', distances: true }, alt: `The two outer beads, each ${rr} m from the origin, one along each axis.` } },
        { title: 'Find the push from the bead on the x-axis.', text: `Force from the $${qtex(p.q1)}$ bead: $F_1 = \\frac{(8.99\\times10^9)(${Math.abs(p.q0)}.0\\times10^{-6})(${Math.abs(p.q1)}.0\\times10^{-6})}{(${rr})^2} = ${sig2(F1)}$ N. The charges ${p.q0 * p.q1 > 0 ? 'have the same sign, so they repel' : 'have opposite signs, so they attract'}: this force on the origin bead points in the $${dir1}$ direction.`,
          figure: { kind: 'force-arrows', params: { at: [0, 0], forces: [`F₁ = ${sig2(F1)} N toward ${dir1}`] }, alt: `At the origin, an arrow of ${sig2(F1)} N pointing ${lr}.` } },
        { title: 'Find the push from the bead on the y-axis.', text: `Force from the $${qtex(p.q2)}$ bead: $F_2 = \\frac{(8.99\\times10^9)(${Math.abs(p.q0)}.0\\times10^{-6})(${Math.abs(p.q2)}.0\\times10^{-6})}{(${rr})^2} = ${sig2(F2)}$ N. The charges ${p.q0 * p.q2 > 0 ? 'have the same sign, so they repel' : 'have opposite signs, so they attract'}: this force points in the $${dir2}$ direction.`,
          figure: { kind: 'force-arrows', params: { at: [0, 0], forces: [`F₂ = ${sig2(F2)} N toward ${dir2}`] }, alt: `At the origin, an arrow of ${sig2(F2)} N pointing ${ud}.` } },
        { title: 'Add the two pushes as arrows.', text: `The forces are perpendicular ($${dir1}$ and $${dir2}$), so the net force is the hypotenuse: $F_{net} = \\sqrt{(${sig2(F1)})^2 + (${sig2(F2)})^2} = ${sig2(net)}$ N, pointing ${ud} and to the ${lr}, about ${angle}° from the $x$-axis.`,
          figure: { kind: 'force-triangle', params: { legs: [`${sig2(F1)} N`, `${sig2(F2)} N`], hyp: `${sig2(net)} N` }, alt: `The two forces placed tip to tail form a right triangle; the hypotenuse is the net force, ${sig2(net)} N.` } },
      ],
      mistakes: [
        { id: 'scalar-add', text: `**Forces add as arrows, not as numbers.** These two can add to anything from $${sig2(diff)}$ N (opposite) to $${sig2(sum)}$ N (same direction). Perpendicular gives $${sig2(net)}$ N.` },
        { id: 'r-not-r2', text: '**Square the distance in Coulomb\'s law.** Twice as far away means a quarter of the push, not half.' },
        { id: 'opposite-cancel', text: '**Opposite signs don\'t mean the forces cancel.** What matters is the direction each force points.' },
      ],
      more: 'Why the signs set the directions: each force lies along the line joining the two charges. Like charges push the origin bead away from the other bead; unlike charges pull it toward the other bead. Getting each direction first, then the size, prevents most sign errors. **Limiting case:** if one outer bead had no charge, the net force would just be the other force. **Units check:** $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}\\cdot\\text{C}}{\\text{m}^2} = \\text{N}$.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 5. Potential from two charges at different distances after the charges change (reference r30)
const potential = {
  id: 'em-gold-5', ref: 'r30', unit: 9, concept: 'Potential from two charges at different distances', difficulty: 2, format: 'number in V',
  gold: { a: 2, b: 3, m1: 2, m2: 3 },
  params: (r) => ({ a: pick(r, [2, 3]), b: pick(r, [1, 2, 3, 4]), m1: pick(r, [2, 3, 4]), m2: pick(r, [2, 3, 4]) }),
  valid: (p) => { const v = [(p.a * p.m1 + p.b * p.m2) / (p.a + p.b), (p.m1 + p.m2) / 2, (p.m1 + p.m2 * p.b) / (1 + p.b), p.m1 + p.m2, p.m1 * p.m2]; return p.m1 !== p.m2 && new Set(v.map((x) => x.toFixed(6))).size === 5; },
  solve: (p) => `$${fr(p.m1 * p.a + p.m2 * p.b, p.a + p.b)}V$`,
  // In units of the old potential V: averaging, adding or multiplying the factors; or treating both beads as equally far.
  traps: (p) => ({ 'combine-factors': [(p.m1 + p.m2) / 2, p.m1 + p.m2, p.m1 * p.m2], 'same-distance': [(p.m1 + p.m2 * p.b) / (1 + p.b)] }),
  make(p) {
    const { a, b, m1, m2 } = p;
    const ch = (n) => `${n === 1 ? '' : n}q`;
    const Vtex = (n, d) => `${fr(n, d)}V`.replace(/^1V$/, 'V');
    const before = fr(a + b, a), after = fr(a * m1 + b * m2, a);
    const heavier = b / a > 1 ? 'bead 2' : b / a < 1 ? 'bead 1' : null;
    const vals = [
      { text: `$${Vtex(a * m1 + b * m2, a + b)}$`, val: (a * m1 + b * m2) / (a + b), mistake: null, short: 'Work out each bead\'s share, change each share, then add the new shares.',
        why: `Right. The beads add $\\frac{kq}{r}$ and $${fr(b, a)}\\frac{kq}{r}$, so $V = ${before}\\frac{kq}{r}$. After the change they add $${m1}\\frac{kq}{r}$ and $${fr(b * m2, a)}\\frac{kq}{r}$, a total of $${after}\\frac{kq}{r}$, which is $${Vtex(a * m1 + b * m2, a + b)}$.`,
        more: `A sanity check: the answer must land between the two factors, ${Math.min(m1, m2)} and ${Math.max(m1, m2)}, because each bead's share grows by its own factor.${heavier ? ` It sits closer to the factor for ${heavier}, which contributed more at the start.` : ' Both beads contributed equally at the start, so it sits exactly halfway.'}` },
      { text: `$${Vtex(m1 + m2, 2)}$`, val: (m1 + m2) / 2, mistake: 'combine-factors', short: 'An average treats both beads as equally important, but they are not.',
        why: `This averages the two factors, $\\frac{${m1} + ${m2}}{2}$. An average only works if both beads contributed the same amount at the start. Here bead 2 contributed $${fr(b, a)}$ as much as bead 1.`,
        more: 'Averages hide the weights. Each factor should be weighted by how much its bead contributed. Writing V as two separate pieces does that weighting for you automatically.' },
      { text: `$${Vtex(m1 + m2 * b, 1 + b)}$`, val: (m1 + m2 * b) / (1 + b), mistake: 'same-distance', short: 'Bead 2 is farther away, so each bit of its charge counts less.',
        why: `This treats both beads as the same distance from X. Bead 2 is ${a} times as far, so each coulomb of its charge adds only $\\frac{1}{${a}}$ as much potential.`,
        more: 'Every piece of a potential has its own distance: $V_i = \\frac{kq_i}{r_i}$. Before adding, write each $r_i$ next to its charge so none gets dropped.' },
      { text: `$${m1 + m2}V$`, val: m1 + m2, mistake: 'combine-factors', short: 'Adding the \"times\" numbers together has no meaning here.',
        why: `This adds the factors, $${m1} + ${m2}$. Factors multiply their own piece of $V$; adding factors together has no physical meaning.`,
        more: 'Test the idea on a simple case: if both charges were doubled, the potential would double, but adding the factors would say it goes up by 4. So adding factors can\'t be right.' },
      { text: `$${m1 * m2}V$`, val: m1 * m2, mistake: 'combine-factors', short: 'Each \"times\" number only changes its own bead\'s share, not the whole total.',
        why: `This multiplies the factors, $${m1} \\times ${m2}$. Each factor only scales its own bead's share of $V$, not the whole thing.`,
        more: 'Multiplying factors works when changes are applied one after another to the same thing, like doubling and then tripling one charge. Here the two changes act on two different pieces, which then get added.' },
    ];
    return {
      idea: 'Each bead adds its own share of potential. Change each share, then add them again.',
      simple: 'Think of potential like points in a game. Bead 1 gives point X some points, and bead 2 gives some too. Bead 2 is farther away, so each bit of its charge gives fewer points. When the charges change, each bead\'s points change by a different amount. So you can\'t multiply the old total by one number. Work out each bead\'s new points, then add them up.',
      concepts: ['charge', 'potential', 'ratio', 'field'],
      figure: { kind: 'charges-shape', params: { shape: 'point-two-charges', charges: ['+q', `+${ch(b)}`], dist: ['r', `${a}r`], point: 'X' }, alt: `Point X with a +q bead a distance r away on one side and a +${ch(b)} bead a distance ${a}r away on the other side.` },
      stem: `Two small charged beads sit near point X, as shown. Bead 1 holds $+q$ and is $r$ from X; bead 2 holds $+${ch(b)}$ and is $${a}r$ from X. Together they create a potential $V$ at X (zero far away from everything). If bead 1's charge becomes $${ch(m1)}$ and bead 2's becomes $${ch(m2 * b)}$, what does the potential at X become?`,
      hint: 'Write V as two separate pieces, one for each bead.',
      ...ordered(vals),
      steps: [
        { title: 'Potentials add like regular numbers.', text: 'Potential is a number with a sign, not an arrow, so contributions just add: $V = \\frac{kq_1}{r_1} + \\frac{kq_2}{r_2}$, where $r_1$ and $r_2$ are the distances from each charge to the point.',
          figure: { kind: 'charges-shape', params: { shape: 'point-two-charges', labels: ['kq₁/r₁', 'kq₂/r₂'] }, alt: 'Each bead labeled with its own share of the potential at X.' } },
        { title: 'Add up the shares before the change.', text: `Before: $V = \\frac{k(q)}{r} + \\frac{k(${ch(b)})}{${a}r} = \\frac{kq}{r} + ${fr(b, a)}\\frac{kq}{r} = ${before}\\frac{kq}{r}$.`,
          figure: { kind: 'bar-compare', params: { stack: [1, b / a], unit: 'kq/r', label: 'before' }, alt: `A stacked bar: 1 unit from bead 1 plus ${sig2(b / a)} from bead 2, a total of ${sig2((a + b) / a)} units of kq/r.` } },
        { title: 'Add up the shares after the change.', text: `After (charges $${ch(m1)}$ and $${ch(m2 * b)}$): $V_{new} = \\frac{k(${ch(m1)})}{r} + \\frac{k(${ch(m2 * b)})}{${a}r} = ${m1}\\frac{kq}{r} + ${fr(m2 * b, a)}\\frac{kq}{r} = ${after}\\frac{kq}{r}$.`,
          figure: { kind: 'bar-compare', params: { stack: [m1, (m2 * b) / a], unit: 'kq/r', label: 'after' }, alt: `A stacked bar: ${m1} units from bead 1 plus ${sig2((m2 * b) / a)} from bead 2, a total of ${sig2((a * m1 + b * m2) / a)} units of kq/r.` } },
        { title: 'Compare after with before.', text: `Compare: $\\frac{V_{new}}{V} = ${after} \\div ${before} = ${fr(a * m1 + b * m2, a + b)}$, so $V_{new} = ${Vtex(a * m1 + b * m2, a + b)}$.`,
          figure: { kind: 'bar-compare', params: { before: [1, b / a], after: [m1, (m2 * b) / a] }, alt: 'The before and after bars side by side. The after bar is the answer times as tall.' } },
      ],
      mistakes: [
        { id: 'combine-factors', text: '**Scale each piece, then add.** When each charge changes by a different factor, the total doesn\'t change by either factor, or by their sum, product or average.' },
        { id: 'same-distance', text: '**Each charge has its own distance.** A charge twice as far away adds half as much potential per coulomb.' },
      ],
      more: 'Why potential adds as plain numbers: potential is energy per coulomb, and energies add like money in a bank account, with no direction. That\'s why $V$ problems are often easier than field problems, where you\'d have to add arrows. **Limiting case:** if both charges were multiplied by the same factor, $V$ would simply be multiplied by that factor. The answer only gets tricky because the factors differ. **Units check:** $\\frac{kq}{r}$ has units $\\frac{\\text{N·m}^2}{\\text{C}^2}\\cdot\\frac{\\text{C}}{\\text{m}} = \\frac{\\text{J}}{\\text{C}} = \\text{V}$.',
    };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// 6. Dielectric slab with the battery disconnected (reference r23)
const dielectric = {
  id: 'em-gold-6', ref: 'r23', unit: 10, concept: 'Dielectric with the battery disconnected', difficulty: 2, format: 'number',
  gold: { V0: 12, kappa: 4 },
  params: (r) => ({ V0: pick(r, [6, 9, 12, 15, 18, 24]), kappa: pick(r, [2, 3, 4, 5, 6]) }),
  valid: (p) => { const V = p.V0 / p.kappa; return Number.isInteger(V * 10) && new Set([p.kappa, 1 / p.kappa, p.V0 - V, p.kappa ** 2].map(String)).size === 4; },
  solve: (p) => `$${Math.round((p.V0 * 10) / ((p.V0 / p.kappa) * 10))}$`,
  traps: (p) => ({ 'ratio-inverted': [1 / p.kappa], 'difference-not-ratio': [p.V0 - p.V0 / p.kappa], 'wrong-power': [p.kappa * p.kappa] }),
  make(p) {
    const V = p.V0 / p.kappa, Vs = oneDecimal(V);
    const vals = [
      { text: `$${p.kappa}$`, val: p.kappa, mistake: null, short: 'The charge is stuck on the plates, so the meter drops by exactly κ.',
        why: `Right. With the battery gone, the charge $Q$ is stuck on the plates. $Q = C_0V_0 = \\kappa C_0V$, so $\\kappa = \\frac{V_0}{V} = \\frac{${p.V0}}{${Vs}} = ${p.kappa}$.`,
        more: `Two quick checks: $\\kappa$ must be at least 1 (vacuum is exactly 1), and with the charge fixed the voltage must go **down** when a slab goes in. A drop from ${p.V0} V to ${Vs} V is a factor of ${p.kappa}, so both checks pass.` },
      { text: `$${fr(1, p.kappa)}$`, val: 1 / p.kappa, mistake: 'ratio-inverted', short: 'κ is never smaller than 1. This ratio is upside down.',
        why: `This flips the ratio, $\\frac{${Vs}}{${p.V0}}$. A dielectric constant is never less than 1: the slab always increases capacitance, so with the same charge the voltage drops by the factor $\\kappa$.`,
        more: 'When you\'re not sure which way a ratio goes, test it with a fact you know for certain. Here: $\\kappa \\ge 1$ for every material. Any answer below 1 is upside down.' },
      { text: `$${sig2(p.V0 - V)}$`, val: p.V0 - V, mistake: 'difference-not-ratio', short: 'The slab changes things by \"times\", so divide. Do not subtract.',
        why: `This subtracts the voltages, $${p.V0} - ${Vs}$. The slab changes $C$ by a **factor**, so compare the voltages with a ratio, not a difference.`,
        more: `A sharper test: imagine charging to twice the voltage. The slab is the same, so $\\kappa$ can't change. Both readings double, so the ratio stays ${p.kappa} while the difference doubles. That means the difference can't be $\\kappa$.` },
      { text: `$${p.kappa ** 2}$`, val: p.kappa ** 2, mistake: 'wrong-power', short: 'Nothing here gets squared. The voltage drops by κ, not κ squared.',
        why: `This is $${p.kappa}^2$, as if the voltage depended on $\\kappa^2$. With $Q$ fixed, $V = \\frac{Q}{C}$ drops by exactly $\\kappa$. Nothing here goes as $\\kappa^2$.`,
        more: 'Before scaling, write the formula that links the two things. Here it is $V = \\frac{Q}{C}$, which has no squares in it. So the voltage changes by $\\kappa$, never by $\\kappa^2$.' },
    ];
    return {
      idea: 'With the battery unhooked, the charge cannot change, so the voltage drops by exactly the slab\'s number, κ.',
      simple: `Unhooking the battery traps the charge on the plates, like closing the lid on a jar of marbles. Sliding in the plastic does not add or remove any charge. But the plastic's atoms lean and weaken the push between the plates, so the meter reads less. It dropped from ${p.V0} to ${Vs}, which is ${p.kappa} times smaller. That number is κ.`,
      concepts: ['capacitor', 'dielectric', 'potential', 'charge', 'polarize', 'field', 'ratio'],
      figure: { kind: 'plates', params: { slab: true, meter: 'V', battery: false }, alt: 'A parallel-plate capacitor with a voltmeter across its plates and an insulating slab filling the gap. No battery is connected.' },
      stem: `Hook a $${p.V0}$ V battery to an empty pair of metal plates until they charge up, then unhook it and attach a meter that reads $${p.V0}$ V across the plates. Next, slide a plastic slab in until it fills the space between them. The meter drops to $${Vs}$ V. What is the dielectric constant $\\kappa$ of that plastic?`,
      hint: 'With the battery gone, which quantity can\'t change: charge or voltage?',
      ...ordered(vals),
      steps: [
        { title: 'With the battery gone, the charge is stuck.', text: 'With the battery unhooked, the charge on the plates has nowhere to go. The meter only measures; it lets no charge through. So the charge $Q$ stays the same the whole time.',
          figure: { kind: 'plates', params: { battery: 'removed', labels: ['+Q', '−Q'] }, alt: 'The battery is unhooked; the plates keep +Q and −Q because there is no path for charge to leave.' } },
        { title: 'Charge equals capacitance times voltage.', text: `Capacitance links charge and voltage: $Q = CV$. Before the slab: $Q = C_0(${p.V0}\\ \\text{V})$.`,
          figure: { kind: 'plates', params: { slab: false, field: 'strong', meter: `${p.V0} V` }, alt: `Empty plates with a strong field between them; the meter reads ${p.V0} V.` } },
        { title: 'The slab multiplies the capacitance by κ.', text: `$\\kappa$ (the Greek letter kappa) is the slab's "dielectric constant": how many times more charge the plates can hold per volt with the slab in. So $C = \\kappa C_0$. After the slab: $Q = \\kappa C_0(${Vs}\\ \\text{V})$.`,
          figure: { kind: 'plates', params: { slab: true, field: 'weaker inside slab', bound: true, meter: `${Vs} V` }, alt: 'Inside the slab, the molecules line up so their charges partly cancel the field between the plates, lowering the voltage.' } },
        { title: 'Set the two charges equal and solve.', text: `The charge is the same, so $C_0(${p.V0}\\ \\text{V}) = \\kappa C_0(${Vs}\\ \\text{V})$. Divide both sides by $C_0(${Vs}\\ \\text{V})$: $\\kappa = \\frac{${p.V0}}{${Vs}} = ${p.kappa}$.`, figure: null },
      ],
      mistakes: [
        { id: 'battery-state', text: '**Battery connected or not changes everything.** Disconnected: $Q$ stays fixed and $V$ drops by $\\kappa$. Still connected: $V$ stays fixed and $Q$ grows by $\\kappa$.' },
        { id: 'ratio-inverted', text: '**$\\kappa$ is never less than 1.** If your answer is a fraction, the ratio is upside down.' },
      ],
      more: `Why the voltage drops: the slab's molecules polarize, with their negative ends toward the positive plate. Those shifted charges create a field opposite to the plates' field, so the field inside is $\\frac{1}{\\kappa}$ as strong. Voltage is field times distance ($V = Ed$), so it also drops by $\\kappa$. **Limiting case:** $\\kappa = 1$ (no slab, just vacuum) leaves the voltage at ${p.V0} V. **Units check:** $\\kappa = \\frac{${p.V0}\\ \\text{V}}{${Vs}\\ \\text{V}}$ has no units, as a dielectric constant must.`,
    };
  },
};

export const TEMPLATES = [pendulum, grounding, signs, coulomb, potential, dielectric];

export const finish = (t, p, id) => ({ id, template: t.id, ref: t.ref, unit: t.unit, lesson: t.lesson, concept: t.concept, ...(t.topic ? { topic: t.topic } : {}), ...(t.short ? { short: true } : {}), difficulty: t.difficulty, format: t.format, params: p, ...t.make(p) });

/** The hand-reviewed gold version of each template. */
export const GOLD = TEMPLATES.map((t) => finish(t, t.gold, t.id));

/** A remix: same skill and traps, new numbers or situation. The same seed always gives the same remix. */
export function remix(t, seed) {
  const r = rng(seed);
  let p = null;
  for (let tries = 0; tries < 50 && !p; tries++) { const c = t.params(r); if (!t.valid || t.valid(c)) p = c; }
  return shuffleChoices(finish(t, p || t.gold, `${t.id}-r${seed}`), r);
}

// Helpers shared with the unit files (unit8.js, ...).
export { K, pick, gcd, fr, fx, sig2, oneDecimal, cap, ordered };
