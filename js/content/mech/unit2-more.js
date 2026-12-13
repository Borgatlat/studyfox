// AP Physics C: Mechanics, Unit 2 question templates for lessons 5 (friction, springs and pulleys), 6 (drag and terminal speed) and
// 7 (circular motion and gravity). Same shape and helpers as unit2.js. Exam-style twins name a private reference in `ref`. DOM-free.
import { pick, ordered, cap, fr } from '../em/templates.js';
import { f3, distinct, F } from './unit1.js';
import { curve } from './figures.js';
import { C, S, aN, withIdeas, rad, one, MS2 } from './unit2.js';

const G = 9.8, frac = (a, b) => (a === b ? '' : fr(a, b)), N2 = (x) => `$${f3(x)}$ N`, acc = (x) => `$${f3(x)}${MS2}$`;

// ===== Lesson 5: friction, springs and pulleys =================================================================
const SLIDERS = [['book', 'cafeteria tray'], ['soap box', 'wet cutting board'], ['phone', 'wooden shelf'], ['brick', 'metal sheet']];
const PULLED = [['brick', 'tabletop'], ['wooden block', 'countertop'], ['textbook', 'desk'], ['shoe', 'gym floor']];
const tray = {
  id: 'mech-l5-tray', ref: 'm60', lesson: 5, unit: 2, topic: '2.7', concept: 'What to measure to find friction', difficulty: 2, format: 'which quantities',
  gold: { k: 'tilt', o: 0 },
  params: (r) => ({ k: pick(r, ['tilt', 'tilt', 'flat']), o: pick(r, [0, 1, 2, 3]) }),
  solve: (p) => (p.k === 'tilt' ? 'θ' : 'P m'),
  traps: (p) => (p.k === 'tilt' ? { 'm-mass-matters': ['θ m', 'θ m v'], 'm-speed-matters': ['v', 'θ v'] } : { 'm-need-normal': ['P'], 'm-speed-matters': ['P v', 'P m v'] }),
  make(p) {
    const tilt = p.k === 'tilt', [it, on] = (tilt ? SLIDERS : PULLED)[p.o], g = (more, alt) => (tilt ? F('board', { item: '', ...more }, alt) : F('fbd', { shape: 'box', ground: true, cy: 104, ...more }, alt));
    const pull = { deg: 0, len: 66, label: 'P', cls: 'qf-acc' };
    const tiltChoices = [
      C('The angle $\\theta$ and nothing else', 'θ', null, 'The mass and the speed both drop out, so the angle is enough.', 'Right. At a steady speed, $mg\\sin\\theta = \\mu N = \\mu mg\\cos\\theta$. The mass cancels, and $\\mu = \\tan\\theta$.', 'The steady speed did its job already. It told you that the forces balance. Its value never goes into the equation.'),
      C('The angle $\\theta$ and the mass $m$', 'θ m', 'm-mass-matters', 'The mass is on both sides of the equation, so it cancels.', 'The mass makes the pull down the slope bigger, and it makes the normal force bigger by the same factor. So it cancels, and you do not need to know it.', 'Glue a second one on top and it still slides at the same angle. Twice the pull and twice the grip leave the balance the same.'),
      C('The speed $v$ and nothing else', 'v', 'm-speed-matters', 'The value of the speed tells you nothing about the grip.', 'A steady speed means the forces balance. But a slow steady speed and a fast one give the same equation, so the value of $v$ never appears.', 'Kinetic friction between dry surfaces is the same at any speed. That is why the formula has no speed in it.'),
      C('The angle $\\theta$, the mass $m$ and the speed $v$', 'θ m v', 'm-mass-matters', 'Two of these drop out when you write the balance of forces.', 'Write it out: $mg\\sin\\theta = \\mu mg\\cos\\theta$. There is no $v$ in it, and $m$ cancels. Only $\\theta$ is left.', 'More data is not always more useful. Solve with letters first, and see which ones are still there at the end.'),
    ];
    const flatChoices = [
      C('The pull $P$ and the mass $m$', 'P m', null, 'The pull gives the friction, and the mass gives the normal force.', 'Right. At a steady speed, the friction equals $P$. On a level surface $N = mg$. So $\\mu = \\frac{P}{mg}$, and both are needed.', 'A coefficient compares two forces. So you need a way to find each one: how hard it rubs, and how hard it is pressed together.'),
      C('The pull $P$ and nothing else', 'P', 'm-need-normal', 'That gives the friction force, but not the normal force.', '$P$ equals the friction force. To get $\\mu$ you also have to divide by the normal force, which is $mg$ here. So you need the mass.', 'A heavy crate and a light box can have the same grip number. The pulls are very different because the masses are.'),
      C('The pull $P$ and the speed $v$', 'P v', 'm-speed-matters', 'Friction does not depend on the speed, but it does depend on the normal force.', 'The value of $v$ never enters the equation. What is missing is the normal force, and for that you need the mass.', 'Pull it slowly or quickly, and the scale shows about the same force, as long as the speed is steady.'),
      C('The pull $P$, the mass $m$ and the speed $v$', 'P m v', 'm-speed-matters', 'One of these never appears in the equation.', 'From $P = \\mu mg$ you get $\\mu = \\frac{P}{mg}$. There is no $v$ in it. The speed only has to be steady.', 'Solve with letters first. The letters that are left at the end are the things you have to measure.'),
    ];
    const N = tilt ? { dir: 'N', label: 'N' } : { deg: 90, len: 48, label: 'N', cls: 'qf-acc2' }, fk = tilt ? { dir: 'f', label: 'f' } : { deg: 180, len: 66, label: 'f', cls: 'qf-pos' }, w = tilt ? { dir: 'w', label: 'mg' } : { deg: -90, len: 48, label: 'mg', cls: 'qf-neg' };
    return {
      idea: tilt ? 'At a steady speed the forces balance, and on a slope the mass cancels out.' : 'Friction divided by the normal force gives the coefficient, so you need both forces.',
      simple: tilt ? 'Tilt a tray slowly until a book just glides down. A grippy tray needs a steep tilt. A slippery one needs a small tilt. So the tilt alone tells you the grip.' : 'Drag something across a table at a steady speed. Your pull matches the rubbing. But a heavy thing rubs harder, so you need to know its mass too.',
      concepts: ['m-friction', 'm-mu', 'm-normal', 'm-equilibrium'],
      figure: tilt ? g({ v: 'v' }, `A ${it} sliding down a tilted ${on}. The angle between it and the table is theta.`) : g({ forces: [pull, { deg: 0, len: 44, label: 'v', off: [30, -34], cls: 'qf-net' }] }, `A ${it} pulled to the right with force P over a level surface, moving at speed v.`),
      stem: tilt ? `To learn how grippy a ${on} is, a student raises one end of it. With one end up at an angle $\\theta$, a ${it} of mass $m$ glides down with steady speed $v$, as shown. Which of these does the student need to know to work out $\\mu_k$? Assume $g$ is known.`
        : `A student pulls a ${it} of mass $m$ over a level ${on} with a spring scale. It moves with steady speed $v$, and the scale shows a level pull of size $P$, as shown. Which of these does the student need to know to work out $\\mu_k$? Assume $g$ is known.`,
      hint: 'Write the balance of forces with letters. Which letters are left when you solve for the coefficient?',
      choices: tilt ? tiltChoices : flatChoices, answer: 0,
      steps: tilt ? [
        S('Draw the forces.', 'Gravity pulls straight down. The surface pushes straight out with $N$. Friction points up the slope, against the sliding.', g({ forces: [N, fk, w] }, 'The object with the normal force, friction up the slope, and the weight.')),
        S('Balance each direction.', 'Steady speed means no acceleration. Along the slope: $f = mg\\sin\\theta$. Into the slope: $N = mg\\cos\\theta$.', g({ forces: [fk, w] }, 'Friction up the slope and the weight straight down.')),
        S('Solve for the coefficient.', '$\\mu_k = \\frac{f}{N} = \\frac{mg\\sin\\theta}{mg\\cos\\theta} = \\tan\\theta$. Only the angle is left.'),
      ] : [
        S('Draw the forces.', 'Gravity and the normal force point down and up. The pull points right, and friction points left.', g({ forces: [pull, N, fk, w] }, 'The object with four forces: pull, friction, normal force and weight.')),
        S('Balance each direction.', 'Steady speed means no acceleration. Left and right: $f = P$. Up and down: $N = mg$.', g({ forces: [pull, fk] }, 'The pull and the friction, equal in size.')),
        S('Solve for the coefficient.', '$\\mu_k = \\frac{f}{N} = \\frac{P}{mg}$. The pull and the mass are both in it. The speed is not.'),
      ],
      mistakes: [tilt ? { id: 'm-mass-matters', text: '**On a slope the mass cancels.** It is in the pull and in the grip.' } : { id: 'm-need-normal', text: '**Friction alone is not enough.** Divide by the normal force.' }, { id: 'm-speed-matters', text: '**Steady speed means balance.** Its value does not matter.' }],
      more: tilt ? 'This is a real lab method. To find the static coefficient instead, raise the end slowly until it just starts to slip. At that angle, $\\mu_s = \\tan\\theta$.' : 'Tilt the surface instead and you would not need a scale at all. If it slides down at a steady speed, $\\mu_k = \\tan\\theta$.',
    };
  },
};

const PAIRS = [[3, 5], [2, 3], [2, 5], [3, 4], [5, 8], [3, 7]], ms = (n) => (n === 1 ? 'm' : `${n}m`);
const buckets = {
  id: 'mech-l5-buckets', ref: 'm57', lesson: 5, unit: 2, topic: '2.5', concept: 'Two masses over a pulley', difficulty: 2, format: 'expression',
  gold: { i: 0, ask: 'a', o: 0 },
  params: (r) => ({ i: Math.floor(r() * PAIRS.length), ask: pick(r, ['a', 'a', 'T']), o: pick(r, [0, 1, 2]) }),
  solve: (p) => { const [a, b] = PAIRS[p.i]; return p.ask === 'a' ? (b - a) / (b + a) : (2 * a * b) / (a + b); },
  traps: (p) => { const [a, b] = PAIRS[p.i]; return p.ask === 'a' ? { 'm-pulley-free': [1], 'm-pulley-one-mass': [(b - a) / a, (b - a) / b], 'm-pulley-flip': [(a + b) / (b - a)] } : { 'm-tension-weight': [a, b], 'm-only-ma': [b - a] }; },
  make(p) {
    const [a, b] = PAIRS[p.i], A = ms(a), B = ms(b), M = a + b, ask = p.ask === 'a', o = ['bucket', 'sandbag', 'basket'][p.o], x = (u, v) => `$${frac(u, v)}g$`, t = (u, v) => `$${fr(u, v)}mg$`;
    const g = (more, alt) => F('pulley', { bucket: p.o !== 1, l: A, r: B, ...more }, alt);
    return {
      idea: 'The extra weight on one side has to move both loads, so divide it by the total mass.',
      simple: 'Two friends hang from a rope over a wheel. The heavier one sinks and the lighter one rises. They move together, and much more slowly than a free fall.',
      concepts: ['m-pulley', 'm-tension', 'm-force', 'm-acceleration'],
      figure: g({}, `Two loads, ${A} and ${B}, hanging on the two sides of a pulley.`),
      stem: ask ? `A ${o} of mass $${A}$ and a ${o} of mass $${B}$ are tied to the two ends of a very light cord. The cord hangs over a light pulley that turns freely, as shown. Someone holds them still and then lets go. How large is the acceleration of the heavier ${o}?`
        : `A ${o} of mass $${A}$ and a ${o} of mass $${B}$ are tied to the two ends of a very light cord. The cord hangs over a light pulley that turns freely, as shown. Someone holds them still and then lets go. What is the tension in the cord while they move?`,
      hint: ask ? 'What is the net force on the pair? How much mass has to speed up?' : 'Find the acceleration of the pair first. Then look at just one of the two loads.',
      ...ordered(ask ? [
        C(x(b - a, M), (b - a) / M, null, 'The difference in weight pulls, and both masses have to move.', `Right. The net force on the pair is $${B}g - ${A}g = ${ms(b - a)}g$. The total mass is $${M}m$. So $a = \\frac{${ms(b - a)}g}{${M}m} = ${fr(b - a, M)}g$.`, 'Check the extremes. If the two were equal, nothing would move. If one had no mass, the other would fall freely at g.'),
        C('$g$', 1, 'm-pulley-free', `It is tied to the other ${o}, so it cannot fall freely.`, `Free fall needs the weight to be the only force. Here the cord also pulls up on the heavier ${o}, so it falls more slowly than $g$.`, 'Cut the cord and both would fall at g. As long as they are tied, each one holds the other back.'),
        C(x(b - a, a), (b - a) / a, 'm-pulley-one-mass', 'This divides by the lighter mass only.', `The net force on the pair is right. But dividing by $${A}$ means only the lighter ${o} speeds up. Both do, so use $${M}m$.`, 'The cord makes them one system. The whole system has to be moved by the leftover weight.'),
        C(x(b - a, b), (b - a) / b, 'm-pulley-one-mass', 'This divides by the heavier mass only.', `The net force on the pair is right. But dividing by $${B}$ forgets that the lighter ${o} has to speed up too. Use the total, $${M}m$.`, 'Think of pulling a sled with a friend on it. The friend has to speed up as well, so their mass counts.'),
        C(x(M, b - a), M / (b - a), 'm-pulley-flip', 'This fraction is upside down. Nothing here can beat free fall.', `This gives more than $g$. The net force is the difference, so it goes on top. The total mass goes on the bottom.`, 'A quick test catches this one. An object held back by a cord has to fall more slowly than g.'),
      ] : [
        C(t(2 * a * b, M), (2 * a * b) / M, null, 'The tension is between the two weights, so one side sinks and the other rises.', `Right. $a = ${fr(b - a, M)}g$. For the lighter ${o}, $T - ${A}g = ${A}a$. So $T = ${A}g\\left(1 + ${fr(b - a, M)}\\right) = ${fr(2 * a * b, M)}mg$.`, 'Check that it is in between. It must be more than the light weight, which rises, and less than the heavy weight, which sinks.'),
        C(t(b, 1), b, 'm-tension-weight', `If the tension matched this weight, the heavier ${o} would not move.`, `$${B}g$ is the weight of the heavier ${o}. If the cord pulled that hard, the forces on it would balance and it could not speed up.`, 'Tension equals weight only for something that hangs at rest or moves at a steady speed.'),
        C(t(a, 1), a, 'm-tension-weight', `If the tension matched this weight, the lighter ${o} would not move.`, `$${A}g$ is the weight of the lighter ${o}. To speed it up, the cord has to pull harder than its weight.`, 'When something accelerates upward, the upward pull has to win. So it must be larger than the weight.'),
        C(t(b - a, 1), b - a, 'm-only-ma', 'This is the net force on the pair, not the pull of the cord.', `$${B}g - ${A}g = ${ms(b - a)}g$ is the leftover force that moves the pair. The tension is a force inside the pair. To find it, look at one ${o} alone.`, 'If the two were equal, this would give zero tension. But the cord would still be holding both of them up.'),
      ]),
      steps: [
        S('Treat the pair as one system.', `They share one cord, so they have the same size of acceleration, $a$. The weights pull opposite ways along the cord.`, g({ a: 'a' }, 'The two loads with arrows showing one going up and one going down.')),
        S('Divide the net force by the total mass.', `$a = \\frac{${B}g - ${A}g}{${A} + ${B}} = ${fr(b - a, M)}g$.`, g({ forces: true, names: { wl: `${A}g`, wr: `${B}g` }, bucket: false }, 'The tension and the weight drawn on each load.')),
        ask ? S('Check the size.', `The answer is less than $g$. That makes sense, because the lighter ${o} holds the heavier one back.`) : S('Look at one load alone.', `For the lighter ${o}: $T - ${A}g = ${A}a$, so $T = ${A}(g + a) = ${fr(2 * a * b, M)}mg$.`),
      ],
      mistakes: ask ? [{ id: 'm-pulley-one-mass', text: '**Both masses have to move.** Divide by the total.' }, { id: 'm-pulley-free', text: '**Tied is not free fall.**' }] : [{ id: 'm-tension-weight', text: '**Accelerating means the tension is not the weight.**' }, { id: 'm-only-ma', text: '**The net force on the pair is not the tension.**' }],
      more: 'In letters, $a = \\frac{m_2 - m_1}{m_1 + m_2}g$ and $T = \\frac{2m_1m_2}{m_1 + m_2}g$. If the pulley itself were heavy, some force would be needed to spin it. You will meet that in Unit 5.',
    };
  },
};

const stat = {
  id: 'mech-l5-static', ref: null, lesson: 5, unit: 2, topic: '2.7', concept: 'Static or kinetic friction', difficulty: 2, format: 'number with units',
  gold: { m: 20, s: 0.5, k: 0.3, P: 70 },
  params: (r) => ({ m: pick(r, [10, 15, 20, 25, 30]), s: pick(r, [0.5, 0.6, 0.7]), k: pick(r, [0.3, 0.4]), P: pick(r, [35, 40, 50, 60, 70, 80, 100, 120, 150, 180]) }),
  valid: (p) => { const N = p.m * G, q = p.P / (p.s * N); return (q > 0.45 && q < 0.92 || q > 1.1 && q < 1.5) && distinct([p.P, p.s * N, p.k * N, p.P - p.k * N || 0.001]); },
  solve: (p) => (p.P <= p.s * p.m * G ? p.P : p.k * p.m * G),
  traps: (p) => { const N = p.m * G; return p.P <= p.s * N ? { 'm-static-max': [p.s * N], 'm-kinetic-while-still': [p.k * N], 'm-no-motion-no-friction': [0] } : { 'm-static-max': [p.s * N], 'm-friction-equals-push': [p.P], 'm-only-ma': [p.P - p.k * N] }; },
  make(p) {
    const { m, s, k, P } = p, N = m * G, max = s * N, kin = k * N, still = P <= max, o = 'crate';
    const g = (forces, alt) => F('fbd', { shape: 'box', ground: true, cy: 104, forces }, alt), push = { deg: 0, len: 64, label: 'P', cls: 'qf-acc' }, fl = (len) => ({ deg: 180, len, label: 'f', cls: 'qf-pos' }), up = { deg: 90, len: 50, label: 'N', cls: 'qf-acc2' }, dn = { deg: -90, len: 50, label: 'mg', cls: 'qf-neg' };
    return {
      idea: 'First check if the push beats the largest static friction. Only then do you know which friction to use.',
      simple: 'Lean gently on a heavy couch and it stays put. The floor pushes back just as hard as you do. Push hard enough and it breaks loose and slides.',
      concepts: ['m-friction', 'm-mu', 'm-normal', 'm-force'],
      figure: g([push], 'A crate at rest on a level floor with a push P to the right.'),
      stem: `A $${m}$ kg ${o} sits at rest on a level floor. The coefficients of friction are $\\mu_s = ${s.toFixed(2)}$ and $\\mu_k = ${k.toFixed(2)}$. Someone pushes it sideways with a steady force $P = ${P}$ N, as shown. How large is the friction force on it? Use $g = 9.8${MS2}$.`,
      hint: 'What is the largest static friction the floor can give? Is the push bigger or smaller than that?',
      ...ordered(still ? [
        C(N2(P), P, null, 'The push is below the limit, so static friction matches it.', `Right. The limit is $\\mu_sN = (${s})(${f3(N)}) = ${f3(max)}$ N. The push is only $${P}$ N, so the ${o} stays at rest and friction matches the push.`, 'Static friction is a smart force. It gives exactly as much as is needed, up to its limit, and not a bit more.'),
        C(N2(max), max, 'm-static-max', 'This is the largest static friction possible, not what acts now.', `$\\mu_sN = ${f3(max)}$ N is the limit. If friction pushed back that hard against $${P}$ N, the ${o} would speed up backward on its own.`, 'The s formula is an upper limit. Use it as an equals sign only when the object is just about to slip.'),
        C(N2(kin), kin, 'm-kinetic-while-still', 'Kinetic friction acts only when it slides, and it does not slide.', `$\\mu_kN = ${f3(kin)}$ N is for sliding. The push, $${P}$ N, is below the limit of $${f3(max)}$ N, so it never starts to slide.`, 'Decide first: does it move or not? The two coefficients belong to two different situations.'),
        C('$0$ N', 0, 'm-no-motion-no-friction', 'Something has to cancel the push, or it would start to move.', `If friction were zero, the $${P}$ N push would be the net force and the ${o} would speed up. It stays at rest, so friction must cancel the push.`, 'Zero motion means zero net force. It does not mean zero for each force.'),
      ] : [
        C(N2(kin), kin, null, 'The push beats the limit, so it slides and kinetic friction acts.', `Right. The limit is $\\mu_sN = ${f3(max)}$ N, and $${P}$ N beats it. So the ${o} slides, and $f = \\mu_kN = (${k})(${f3(N)}) = ${f3(kin)}$ N.`, 'Once it slides, friction is the same no matter how hard you push. The extra push goes into speeding it up.'),
        C(N2(max), max, 'm-static-max', 'This is the limit before it slips, but it is already sliding.', `$\\mu_sN = ${f3(max)}$ N is the most that static friction can do. The push is larger, so the ${o} slides and kinetic friction takes over.`, 'That is why a couch is hard to get going but easier to keep going. The grip drops once it slides.'),
        C(N2(P), P, 'm-friction-equals-push', 'Friction matches the push only while nothing slides.', `Friction equal to $${P}$ N would keep the ${o} at rest. But the floor can give at most $${f3(max)}$ N before it slips.`, 'Static friction matches the push up to a limit. Compare the push with that limit before you use this idea.'),
        C(N2(P - kin), P - kin, 'm-only-ma', 'This is the net force, not the friction.', `$${P} - ${f3(kin)} = ${f3(P - kin)}$ N is what is left over to speed up the ${o}. The friction itself is $${f3(kin)}$ N.`, 'Read the question again. It asks for one force, and this is the total of two.'),
      ]),
      steps: [
        S('Find the normal force.', `The floor is level and nothing else pushes up or down, so $N = mg = (${m})(9.8) = ${f3(N)}$ N.`, g([up, dn], 'The normal force up and the weight down, equal in size.')),
        S('Find the limit of static friction.', `The floor can give at most $\\mu_sN = (${s})(${f3(N)}) = ${f3(max)}$ N. The push is $${P}$ N, which is ${still ? 'less' : 'more'}.`, g([push, fl(still ? 64 : 40)], `The push to the right and friction to the left${still ? ', equal in size' : ', with friction smaller'}.`)),
        still ? S('It stays at rest.', `No acceleration means the forces balance. So friction equals the push, $${P}$ N.`) : S('It slides, so use kinetic friction.', `$f = \\mu_kN = (${k})(${f3(N)}) = ${f3(kin)}$ N.`),
      ],
      mistakes: still ? [{ id: 'm-static-max', text: '**$\\mu_sN$ is a limit,** not the value every time.' }, { id: 'm-kinetic-while-still', text: '**Use $\\mu_k$ only if it slides.**' }] : [{ id: 'm-friction-equals-push', text: '**Friction matches the push only below the limit.**' }, { id: 'm-static-max', text: '**Once it slides, use $\\mu_k$.**' }],
      more: 'A graph of friction against push shows the whole story. It rises in step with the push, reaches a peak at the limit, then drops to a flat line once the object slides.',
    };
  },
};

const ramp = {
  id: 'mech-l5-ramp', ref: null, lesson: 5, unit: 2, topic: '2.7', concept: 'Sliding down a rough ramp', difficulty: 2, format: 'number with units',
  gold: { th: 35, mu: 0.2, o: 0 },
  params: (r) => ({ th: pick(r, [25, 30, 35, 40]), mu: pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const s = Math.sin(rad(p.th)), c = Math.cos(rad(p.th)); return s - p.mu > 0.04 && distinct([s - p.mu * c, s, s - p.mu, c - p.mu * s]); },
  solve: (p) => G * (Math.sin(rad(p.th)) - p.mu * Math.cos(rad(p.th))),
  traps: (p) => { const s = Math.sin(rad(p.th)), c = Math.cos(rad(p.th)); return { 'm-no-friction': [G * s], 'm-normal-weight': [G * s - p.mu * G], 'm-sin-cos': [G * (c - p.mu * s)] }; },
  make(p) {
    const { th, mu } = p, o = ['suitcase', 'wooden box', 'sled'][p.o], T = ramp.traps(p), a = ramp.solve(p), D = `${th}°`, s = Math.sin(rad(th)), c = Math.cos(rad(th)), m2 = mu.toFixed(2);
    const g = (forces, alt, more = {}) => F('fbd', { shape: 'box', tilt: -th, cy: 100, forces, ...more }, alt), N = { deg: 90 - th, len: 46, label: 'N', cls: 'qf-acc2' }, fk = { deg: 180 - th, len: 34, label: 'f', cls: 'qf-pos' }, w = { deg: -90, len: 62, label: 'mg', cls: 'qf-neg' };
    return {
      idea: 'Split the weight into a part along the ramp and a part into the ramp, then subtract friction.',
      simple: 'A slide does two things with your weight. Some of it pulls you down the slide. The rest presses you on and makes you rub.',
      concepts: ['m-friction', 'm-mu', 'm-normal', 'm-force', 'm-acceleration', 'm-vector'],
      figure: F('slope', { deg: th, at: 0.72, go: 'down', theta: D }, `A box sliding down a ramp that makes an angle of ${th} degrees with the ground.`),
      stem: `A ${o} slides down a ramp that makes an angle of $${D}$ with the ground, as shown. The coefficient of kinetic friction is $${m2}$. What is the size of its acceleration? Use $g = 9.8${MS2}$.`,
      hint: 'Tilt your axes along the ramp. Which part of the weight presses into the ramp?',
      ...ordered([
        C(acc(a), a, null, 'The pull along the ramp, minus the friction, divided by the mass.', `Right. $a = g\\sin ${D} - \\mu_kg\\cos ${D} = 9.8(${f3(s)}) - (${m2})(9.8)(${f3(c)}) = ${f3(a)}${MS2}$.`, 'The mass cancelled, so a full one and an empty one slide the same way. That is why the problem did not need to give it.'),
        C(acc(T['m-no-friction'][0]), T['m-no-friction'][0], 'm-no-friction', 'This is the acceleration on ice, with no friction.', `$g\\sin ${D} = ${f3(G * s)}${MS2}$ is only the pull of gravity along the ramp. Friction points up the ramp and takes some of that away.`, 'Friction can only slow the sliding down. So the true answer has to be smaller than this one.'),
        C(acc(T['m-normal-weight'][0]), T['m-normal-weight'][0], 'm-normal-weight', 'This uses the full weight as the normal force.', `This takes away $\\mu_kg$, as if $N = mg$. On a ramp only part of the weight presses into the surface: $N = mg\\cos ${D}$.`, 'Think of a very steep wall. Almost nothing presses you into it, so there is almost no friction.'),
        C(acc(T['m-sin-cos'][0]), T['m-sin-cos'][0], 'm-sin-cos', 'Sine and cosine are swapped.', `The pull along the ramp is $mg\\sin ${D}$, not $mg\\cos ${D}$. The part into the ramp is the one that uses cosine.`, 'Test it with a flat floor, where the angle is zero. Nothing should slide, and the sine of zero is zero.'),
      ]),
      steps: [
        S('Draw the forces.', 'Three forces: the weight straight down, the normal force straight out of the ramp, and friction up the ramp.', g([N, fk, w], 'A box on a slope with the normal force, friction up the slope, and the weight.')),
        S('Balance the direction into the ramp.', `It does not jump off or sink in. So $N = mg\\cos ${D}$, and $f = \\mu_kN = \\mu_kmg\\cos ${D}$.`, g([N, w], 'The normal force and the weight, with a dashed line straight into the slope.', { lines: [{ deg: -90 - th, len: 62 * c }] })),
        S('Use the second law along the ramp.', `$mg\\sin ${D} - \\mu_kmg\\cos ${D} = ma$. The mass cancels, and $a = ${f3(a)}${MS2}$.`),
      ],
      mistakes: [{ id: 'm-normal-weight', text: '**On a ramp, $N = mg\\cos\\theta$.** It is less than the weight.' }, { id: 'm-sin-cos', text: '**Along the ramp is sine.** Check it with a flat floor.' }],
      more: 'If the answer had come out negative, the object would slow down as it slides. That happens when $\\mu_k$ is bigger than $\\tan\\theta$.',
    };
  },
};

const table = {
  id: 'mech-l5-table', ref: null, lesson: 5, unit: 2, topic: '2.5', concept: 'A block on a table tied to a hanging one', difficulty: 3, format: 'number with units',
  gold: { a: 4, b: 2, mu: 0.2 },
  params: (r) => ({ a: pick(r, [2, 3, 4, 5, 6]), b: pick(r, [1, 2, 3, 4]), mu: pick(r, [0.1, 0.2, 0.25, 0.3]) }),
  valid: (p) => { const x = p.b - p.mu * p.a, M = p.a + p.b; return x > 0.3 && distinct([x / M, p.b / M, x / p.b, (p.b - p.mu * M) / M]) && p.b - p.mu * M > 0.1; },
  solve: (p) => (G * (p.b - p.mu * p.a)) / (p.a + p.b),
  traps: (p) => ({ 'm-no-friction': [(G * p.b) / (p.a + p.b)], 'm-pulley-one-mass': [(G * (p.b - p.mu * p.a)) / p.b], 'm-wrong-block': [(G * (p.b - p.mu * (p.a + p.b))) / (p.a + p.b)] }),
  make(p) {
    const { a, b, mu } = p, M = a + b, x = table.solve(p), T = table.traps(p), m2 = mu.toFixed(2), g = (more, alt) => F('pulley', { mode: 'table', l: 'A', r: 'B', ...more }, alt), fk = mu * a * G, W = b * G;
    return {
      idea: 'One weight pulls, friction holds back, and both blocks have to speed up.',
      simple: 'A cat hangs from a tablecloth and the dishes slide along. The cat pulls forward. The rubbing of the table holds back. The cat and the dishes all speed up together.',
      concepts: ['m-pulley', 'm-friction', 'm-mu', 'm-force', 'm-acceleration'],
      figure: g({}, 'Block A on a table, tied by a cord over a pulley to block B, which hangs off the edge.'),
      stem: `Block A, with a mass of $${one(a)}$ kg, lies on a rough table. A light cord runs from it over a light pulley that turns freely, down to block B, as shown. Block B has a mass of $${one(b)}$ kg and hangs in the air. The coefficient of kinetic friction is $${m2}$. Once they are moving, how large is their acceleration? Use $g = 9.8${MS2}$.`,
      hint: 'What pulls the pair forward? What holds it back? How much mass has to speed up?',
      ...ordered([
        C(acc(x), x, null, 'The hanging weight, minus friction, moves both blocks.', `Right. The weight of B pulls with $${f3(W)}$ N and friction on A takes away $${f3(fk)}$ N. So $a = \\frac{${f3(W)} - ${f3(fk)}}{${M}} = ${f3(x)}${MS2}$.`, 'The tension does not appear. It is inside the system: it pulls A forward and B back by the same amount, so it cancels.'),
        C(acc(T['m-no-friction'][0]), T['m-no-friction'][0], 'm-no-friction', 'This is the acceleration on a perfectly smooth table.', `This leaves out friction. The table is rough, and it pulls back on A with $\\mu_km_Ag = ${f3(fk)}$ N.`, 'It is a good first step, though. The real answer has to be a little smaller than the one without friction.'),
        C(acc(T['m-pulley-one-mass'][0]), T['m-pulley-one-mass'][0], 'm-pulley-one-mass', 'This divides by the mass of B only, but A moves too.', `The net force is right, but it has to speed up both blocks. Divide by $${a} + ${b} = ${M}$ kg, not by $${b}$ kg.`, 'The cord ties them together. If B speeds up, A has to speed up just as much.'),
        C(acc(T['m-wrong-block'][0]), T['m-wrong-block'][0], 'm-wrong-block', 'Only block A presses on the table, so only its mass goes into friction.', `This uses both masses in the friction. But B hangs in the air and does not press on the table. The normal force is $m_Ag$.`, 'Ask which object touches the rough surface. Only that one rubs, and only its normal force counts.'),
      ]),
      steps: [
        S('Find the friction on A.', `A presses on the table with $m_Ag$. So $f = \\mu_km_Ag = (${m2})(${a})(9.8) = ${f3(fk)}$ N.`, g({ f: 'f' }, 'The two blocks with a friction arrow on block A pointing away from the pulley.')),
        S('Find the net force along the cord.', `The weight of B pulls forward: $(${b})(9.8) = ${f3(W)}$ N. Friction pulls back. The tension cancels inside the pair.`, g({ forces: true, f: 'f', a: 'a', names: { wr: 'm_{B}g' } }, 'The two blocks with the tension, the friction and the weight of B.')),
        S('Divide by the total mass.', `$a = \\frac{${f3(W)} - ${f3(fk)}}{${a} + ${b}} = ${f3(x)}${MS2}$.`),
      ],
      mistakes: [{ id: 'm-pulley-one-mass', text: '**Both blocks speed up.** Divide by the total mass.' }, { id: 'm-wrong-block', text: '**Only the block on the table has friction.**' }],
      more: `To get the tension, look at B alone: $m_Bg - T = m_Ba$, so $T = ${b}(9.8 - ${f3(x)}) = ${f3(b * (G - x))}$ N. It is less than the weight of B, because B speeds up downward.`,
    };
  },
};

const springs = {
  id: 'mech-l5-springs', ref: null, lesson: 5, unit: 2, topic: '2.8', concept: 'Two springs together', difficulty: 2, format: 'number with units',
  gold: { m: 2, k: 200, how: 'side' },
  params: (r) => ({ m: pick(r, [1, 2, 3, 4]), k: pick(r, [100, 200, 250, 400]), how: pick(r, ['side', 'line']) }),
  solve: (p) => (100 * p.m * G * (p.how === 'side' ? 0.5 : 2)) / p.k,
  traps: (p) => { const x = (100 * p.m * G) / p.k, s = p.how === 'side'; return { 'm-spring-swap': [s ? 2 * x : x / 2], 'm-spring-one': [x], 'm-mass-not-weight': [(x * (s ? 0.5 : 2)) / G] }; },
  make(p) {
    const { m, k, how } = p, side = how === 'side', x = (100 * m * G) / k, ans = springs.solve(p), T = springs.traps(p), num = (v) => `$${f3(v)}$ cm`, g = (more, alt) => F('springs', { mode: how, k: ['k', 'k'], m: 'm', ...more }, alt), W = m * G;
    return {
      idea: side ? 'Side by side, each spring carries half of the load, so the stretch is half as big.' : 'One below the other, each spring carries the whole load, so the stretches add up.',
      simple: side ? 'Two friends carry a heavy bag together. Each one feels half of it. Two springs side by side share the load in the same way.' : 'Tie two rubber bands end to end and pull. Both of them feel your whole pull. Each one stretches, so you get twice the stretch.',
      concepts: ['m-spring', 'm-weight', 'm-equilibrium'],
      figure: g({}, side ? 'A block hanging from two equal springs side by side.' : 'A block hanging from two equal springs, one attached below the other.'),
      stem: `A block of mass $m = ${one(m)}$ kg hangs at rest from two light, equal springs, as shown. They are attached ${side ? 'side by side, so each one is tied to the block' : 'one below the other, so only the lower one is tied to the block'}. Each spring has $k = ${k}$ N/m. How far does the block move down, compared with springs that are not stretched? Use $g = 9.8${MS2}$.`,
      hint: 'How much of the weight does each spring have to hold?',
      ...ordered([
        C(num(ans), ans, null, side ? 'Each spring holds half of the weight.' : 'Each spring holds all of the weight, and both stretches count.', side ? `Right. $2kx = mg$, so $x = \\frac{${f3(W)}}{2(${k})}$ m, which is $${f3(ans)}$ cm.` : `Right. Each spring stretches $\\frac{mg}{k} = ${f3(x)}$ cm. The block moves down by both stretches together, $${f3(ans)}$ cm.`, side ? 'Together the two act like one spring that is twice as stiff. That is why cars use one spring at each wheel to share the load.' : 'Together the two act like one spring that is half as stiff. A long spring is easier to stretch than a short one for the same reason.'),
        C(num(T['m-spring-swap'][0]), T['m-spring-swap'][0], 'm-spring-swap', side ? 'This is the answer for springs tied end to end.' : 'This is the answer for springs side by side.', side ? 'This adds the two stretches. That is for one spring hanging below the other. Side by side, the springs share the weight and stretch together.' : 'This shares the weight between the springs. That is for springs side by side. Here the upper spring holds everything below it, so each one carries the full weight.', 'Cut one spring in your mind. Side by side, the other one still holds on. End to end, everything falls.'),
        C(num(x), x, 'm-spring-one', 'This is the stretch with just one spring.', `$\\frac{mg}{k} = ${f3(x)}$ cm is for a single spring. ${side ? 'The second spring takes half of the load.' : 'The second spring adds its own stretch.'}`, 'If a second spring made no difference, nobody would ever add one. Ask what job it does here.'),
        C(num(T['m-mass-not-weight'][0]), T['m-mass-not-weight'][0], 'm-mass-not-weight', 'This uses the mass in place of the weight.', `This puts $${m}$ where the force should be. A spring is pulled by a force in newtons: $mg = (${m})(9.8) = ${f3(W)}$ N.`, 'Check the units. A spring constant is in newtons per meter, so you need newtons on top to get meters.'),
      ]),
      steps: [
        S('Find the load on each spring.', side ? `Both springs pull up on the block, so together they hold $mg = ${f3(W)}$ N. Each one holds half.` : `The lower spring holds the block. The upper spring holds the lower spring and the block. Both springs are light, so each one carries $mg = ${f3(W)}$ N.`, g({}, 'The block hanging from the two springs.')),
        S('Use the spring force.', side ? `At rest, $kx + kx = mg$. So the springs act like one with a constant of $2k = ${2 * k}$ N/m.` : `Each spring stretches by $\\frac{mg}{k} = \\frac{${f3(W)}}{${k}}$ m, which is $${f3(x)}$ cm.`, F('springs', { mode: 'one', k: [side ? '2k' : 'k'], m: 'm', x: 'x', forces: [side ? '2kx' : 'kx', 'mg'] }, 'One spring with the spring force up and the weight down.')),
        S('Find the total stretch.', side ? `$x = \\frac{${f3(W)}}{${2 * k}}$ m, which is $${f3(ans)}$ cm. Both springs stretch by this same amount.` : `The block moves down by both stretches: $${f3(x)} + ${f3(x)} = ${f3(ans)}$ cm.`),
      ],
      mistakes: [{ id: 'm-spring-swap', text: '**Side by side: stiffer. End to end: softer.**' }, { id: 'm-mass-not-weight', text: '**Springs feel force.** Turn kilograms into newtons first.' }],
      more: 'In letters, side by side gives $k_{total} = k_1 + k_2$. End to end gives $\\frac{1}{k_{total}} = \\frac{1}{k_1} + \\frac{1}{k_2}$. The total of springs end to end is always softer than the softest one.',
    };
  },
};

// ===== Lesson 6: drag and terminal speed =======================================================================
const WORD = { 1: '', 2: 'two', 3: 'three', 4: 'four' };
const shuttle = {
  id: 'mech-l6-shuttle', ref: 'm56', lesson: 6, unit: 2, topic: '2.9', concept: 'Terminal speed from a drag formula', difficulty: 2, format: 'expression',
  gold: { n: 2, N: 2, c: 'c' },
  params: (r) => ({ n: pick(r, [2, 2, 1]), N: pick(r, [2, 3, 4]), c: pick(r, ['b', 'c', 'D']) }),
  solve: (p) => `${p.n === 2 ? 'root' : 'plain'} ${p.N}`,
  traps: (p) => ({ 'm-drag-root': [`${p.n === 2 ? 'plain' : 'root'} ${p.N}`], 'm-drag-one-mass': [`${p.n === 2 ? 'root' : 'plain'} 1`], 'm-drag-net': ['net'] }),
  make(p) {
    const { n, N, c } = p, sq = n === 2, D = sq ? `${c}v^2` : `${c}v`, top = (q) => `${q === 1 ? '' : q}mg`, ex = (root, q) => (root ? `$\\sqrt{\\frac{${top(q)}}{${c}}}$` : `$\\frac{${top(q)}}{${c}}$`), W = top(N);
    const g = (forces, alt) => F('fbd', { shape: 'shuttle', cy: 106, forces }, alt), w = { deg: -90, len: 52, label: W, cls: 'qf-neg' }, dr = (len) => ({ deg: 90, len, label: 'F_D', off: [0, -24], cls: 'qf-acc' });
    return {
      idea: 'At terminal speed the drag matches the total weight, so set them equal and solve for the speed.',
      simple: 'A badminton birdie speeds up at first. Then the air pushes up as hard as gravity pulls down. From then on, its speed stays the same.',
      concepts: ['m-drag', 'm-terminal', 'm-weight', 'm-force'],
      figure: g([{ deg: -90, len: 46, label: 'v', off: [44, -20], cls: 'qf-net' }], 'A badminton birdie falling nose first, with an arrow v pointing down.'),
      stem: `A player pushes ${WORD[N]} badminton birdies together, one inside the other, so that they fall as one object. Each birdie has mass $m$. At speed $v$, the air pushes up on the stack with a force of size $${D}$, where $${c}$ is a constant. Dropped from high up, the stack ends up falling at a steady speed. What is that speed?`,
      hint: 'What is the acceleration when the speed is steady? What does that say about the two forces?',
      choices: [
        C(ex(sq, N), `${sq ? 'root' : 'plain'} ${N}`, null, 'The drag matches the total weight, and then you solve for the speed.', `Right. Steady speed means $a = 0$, so $${D} = ${W}$. ${sq ? 'Divide by the constant, then take the square root.' : 'Divide by the constant. There is no square here, so no root.'}`, sq ? 'So four times the weight gives only twice the speed. That is a pattern worth remembering for drag that goes as the speed squared.' : 'So twice the weight gives twice the speed. That holds only when the drag goes as the first power of the speed.'),
        C(ex(!sq, N), `${sq ? 'plain' : 'root'} ${N}`, 'm-drag-root', sq ? 'This is the speed squared. One square root is missing.' : 'There is a square root too many. The drag has no square in it.', sq ? `From $${D} = ${W}$ you get $v^2 = \\frac{${W}}{${c}}$. That is $v^2$, not $v$.` : `From $${D} = ${W}$ you get $v = \\frac{${W}}{${c}}$ right away. The square root belongs to drag that goes as $v^2$.`, 'Look at the power of the speed in the drag formula. It decides whether a root is needed at the end.'),
        C(ex(sq, 1), `${sq ? 'root' : 'plain'} 1`, 'm-drag-one-mass', 'This is the terminal speed of just one birdie.', `The stack falls as one object, so gravity pulls with $${W}$. This answer uses the weight of only one birdie.`, 'A stack is heavier but has about the same shape. So it has to fall faster than a single one to get enough drag.'),
        C(`$${W} - ${D}$`, 'net', 'm-drag-net', 'This is the net force. It still has the speed in it.', `$${W} - ${D}$ is the net force, in newtons. At terminal speed it is zero. Set it equal to zero and solve for $v$.`, 'An answer for v cannot have v in it. And its units have to be meters per second, not newtons.'),
      ], answer: 0,
      steps: [
        S('Draw the forces on the stack.', `Gravity pulls down with $${W}$. Drag pushes up with $${D}$, and it grows as the stack speeds up.`, g([w, dr(26)], 'The weight down and a smaller drag force up.')),
        S('Say what steady speed means.', `A steady speed means $a = 0$, so the net force is zero: $${W} - ${D} = 0$.`, g([w, dr(52)], 'The weight down and an equal drag force up.')),
        S('Solve for the speed.', sq ? `$${D} = ${W}$, so $v^2 = \\frac{${W}}{${c}}$ and $v = \\sqrt{\\frac{${W}}{${c}}}$.` : `$${D} = ${W}$, so $v = \\frac{${W}}{${c}}$.`),
      ],
      mistakes: [{ id: 'm-drag-root', text: '**Check the power of v.** Only a square needs a square root.' }, { id: 'm-drag-one-mass', text: '**Use the whole weight** of whatever falls.' }],
      more: 'You never had to solve a differential equation. Terminal speed is the one part of a drag problem that needs only a balance of forces.',
    };
  },
};

const FALL = [['A skydiver', 'steps out of a hovering balloon'], ['A table tennis ball', 'is dropped from a tall tower'], ['A leaf', 'drops straight down from a tall tree'], ['A hailstone', 'starts to fall from a cloud']];
const lv = (t) => 1 - Math.exp(-1.5 * t), de = (t) => Math.exp(-1.5 * t);
const DROP_GRAPHS = {
  v: [['ok', 'The speed starts at zero, rises quickly at first, then levels off.', lv], ['m-drag-off', 'The speed starts at zero and rises in a straight line the whole time.', (t) => t / 3], ['m-terminal-zero', 'The speed rises to a peak and then drops back to zero.', (t) => 2.3 * t * Math.exp(-1.2 * t) * Math.max(0, 1 - t / 3) * 1.9], ['m-curve-accel', 'The speed starts at zero and rises more and more steeply.', (t) => (t / 3) ** 2]],
  a: [['ok', 'The acceleration starts large, drops quickly at first, then fades to zero.', de], ['m-drag-off', 'The acceleration stays at the same large value the whole time.', () => 0.9], ['m-accel-follows-speed', 'The acceleration starts at zero, rises, then levels off at a large value.', lv], ['m-gap-line', 'The acceleration drops in a straight line until it reaches zero.', (t) => 1 - t / 3]],
};
const graph = {
  id: 'mech-l6-graph', ref: null, lesson: 6, unit: 2, topic: '2.9', concept: 'Graphs of falling with drag', difficulty: 2, format: 'graph choices',
  gold: { ask: 'v', o: 0 },
  params: (r) => ({ ask: pick(r, ['v', 'a']), o: pick(r, [0, 1, 2, 3]) }),
  solve: () => 'ok',
  traps: (p) => Object.fromEntries(DROP_GRAPHS[p.ask].slice(1).map(([id]) => [id, [id]])),
  make(p) {
    const { ask } = p, [who, does] = FALL[p.o], sp = ask === 'v', it = who.replace(/^A /, ''), plot = (f, y, alt) => F('sketches', { panels: [{ y, pts: curve(f, 0, 3, 24), range: [0, 1.05] }] }, alt);
    const WHY = {
      ok: ['Drag grows with speed, so the net force and the acceleration shrink to zero.', sp ? 'Right. At first only gravity acts, so the speed rises quickly. As drag grows, the acceleration shrinks. The graph gets flatter until the speed is steady.' : 'Right. At first only gravity acts, so the acceleration is $g$. As the speed grows, drag takes away more and more, until the acceleration is zero.', 'Link the two graphs. The acceleration is the slope of the speed graph. Where the speed levels off, the acceleration has to be zero.'],
      'm-drag-off': ['This leaves the air out. It is right only where there is no air.', sp ? 'A straight line means a constant acceleration. But drag grows with the speed, so the acceleration keeps getting smaller and the graph has to bend.' : 'A constant acceleration means that gravity is the only force. Here drag grows with the speed and cancels more and more of it.', 'On the Moon there is no air, and this graph would be right there. On Earth the air pushes back.'],
      'm-terminal-zero': ['At terminal speed it still falls. It just stops speeding up.', 'A speed that drops to zero means it stops in the air. Drag can only grow until it matches the weight. After that the speed stays the same.', 'If it slowed down, the drag would drop below the weight. Then gravity would win and speed it up again.'],
      'm-curve-accel': ['This would mean that the acceleration keeps growing.', 'A graph that gets steeper means more and more acceleration. Drag does the opposite. It takes away more of the net force as the speed grows.', 'For this shape, some force would have to push harder and harder downward. Gravity does not change, and drag points up.'],
      'm-accel-follows-speed': ['This is the shape of the speed graph, not of the acceleration.', 'The speed starts at zero and levels off. The acceleration does the reverse. It starts at $g$, when there is no drag yet, and fades away.', 'At the very start there is no speed, so there is no drag. That is when the net force is the largest.'],
      'm-gap-line': ['The start and end are right, but it has to be a curve.', 'Drag grows quickly while the speed grows quickly, and slowly later on. So the acceleration drops fast at first and then eases toward zero.', 'A straight line would hit zero at one exact moment. With drag, the speed only gets closer and closer to its final value.'],
    };
    const f3p = (len, t) => ({ shape: 'dot', title: t, cy: 108, forces: [{ deg: -90, len: 50, label: 'mg', cls: 'qf-neg' }, ...(len ? [{ deg: 90, len, label: 'F_D', cls: 'qf-acc' }] : [])] });
    const start = F('fbd', { shape: 'dot', cy: 80, forces: [{ deg: -90, len: 56, label: 'mg', cls: 'qf-neg' }] }, 'The falling object just after it starts, with only its weight acting.');
    return {
      idea: 'Drag grows with speed, so a falling object speeds up less and less until its speed is steady.',
      simple: 'Run into the wind. The faster you go, the harder the air pushes back. A falling thing feels the same, until the air pushes as hard as gravity pulls.',
      concepts: ['m-drag', 'm-terminal', 'm-acceleration', 'm-slope'],
      figure: { ...start, params: { ...start.params, forces: [{ deg: -90, len: 56, label: sp ? 'v' : 'a', off: [26, -20], cls: 'qf-net' }] }, alt: `A falling object with an arrow pointing down, labeled ${sp ? 'v for its speed' : 'a for its acceleration'}.` },
      stem: `${who} ${does}, starting from rest. The air pushes up with a drag force that grows with speed. Which graph shows the ${sp ? 'speed $v$' : 'acceleration $a$'} of the ${it} during the fall, with time $t$ on the other axis?`,
      hint: 'How big is the drag at the very start? What happens to the net force as the speed grows?',
      choices: DROP_GRAPHS[ask].map(([id, say, fn]) => C(say, id, id === 'ok' ? null : id, ...WHY[id], { figure: plot(fn, ask, say) })), answer: 0,
      steps: [
        S('Look at the start.', 'At rest there is no drag. Only gravity acts, so $a = g$.', start),
        S('Follow the forces.', 'The speed grows, so the drag grows. The net force $mg - F_D$ gets smaller and smaller.', F('fbd', { panels: [f3p(0, 'start'), f3p(28, 'later'), f3p(50, 'steady')] }, 'Three moments: only weight at the start, a smaller drag later, and an equal drag at steady speed.')),
        S('Look at the end.', sp ? 'When the drag matches the weight, $a = 0$. The speed graph is flat there, but it is not at zero.' : 'When the drag matches the weight, $a = 0$. It gets there along a curve, not a straight line.', plot(sp ? lv : de, ask, sp ? 'Speed rising and leveling off.' : 'Acceleration dropping toward zero.')),
      ],
      mistakes: sp ? [{ id: 'm-terminal-zero', text: '**Terminal speed is not zero speed.** It is steady speed.' }, { id: 'm-drag-off', text: '**With drag, the acceleration is not constant.**' }] : [{ id: 'm-accel-follows-speed', text: '**The speed grows while the acceleration shrinks.**' }, { id: 'm-drag-off', text: '**With drag, the acceleration is not constant.**' }],
      more: 'For drag of size $bv$, the curves are exact exponentials: $v = v_T(1 - e^{-bt/m})$ and $a = ge^{-bt/m}$. After a time of $\\frac{m}{b}$, the speed has reached about 63% of its final value.',
    };
  },
};

const PART = { '1/2': [1, 2, 'half'], '1/3': [1, 3, 'one third'], '2/3': [2, 3, 'two thirds'], '1/4': [1, 4, 'one fourth'], '3/4': [3, 4, 'three fourths'] };
const part = {
  id: 'mech-l6-part', ref: null, lesson: 6, unit: 2, topic: '2.9', concept: 'Acceleration before terminal speed', difficulty: 3, format: 'expression',
  gold: { q: '1/2', n: 2, o: 0 },
  params: (r) => ({ q: pick(r, Object.keys(PART)), n: pick(r, [1, 2]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const [a, b] = PART[p.q], x = a / b; return distinct([1 - x ** p.n, 1 - x ** (3 - p.n), x ** p.n, 1]); },
  solve: (p) => { const [a, b] = PART[p.q]; return 1 - (a / b) ** p.n; },
  traps: (p) => { const [a, b] = PART[p.q], x = a / b; return { 'm-drag-power': [1 - x ** (3 - p.n)], 'm-drag-no-weight': [x ** p.n], 'm-drag-off': [1] }; },
  make(p) {
    const { n, q } = p, [a, b, w] = PART[q], o = ['skydiver', 'raindrop', 'hailstone'][p.o], sq = n === 2, D = sq ? 'cv^2' : 'bv', A = a ** n, B = b ** n, A2 = a ** (3 - n), B2 = b ** (3 - n), num = (u, v) => `$${fr(u, v)}g$`;
    const g = (len, alt) => F('fbd', { shape: 'dot', cy: 100, forces: [{ deg: -90, len: 78, label: 'mg', cls: 'qf-neg' }, ...(len ? [{ deg: 90, len: Math.max(22, 78 * len), label: 'F_D', cls: 'qf-acc' }] : [])] }, alt);
    return {
      idea: 'Use terminal speed to learn how big the drag is, then scale it down for the slower speed.',
      simple: 'At top speed the air holds up all of the weight. Go slower and the air holds up only a part of it. Gravity uses the rest to speed you up.',
      concepts: ['m-drag', 'm-terminal', 'm-force', 'm-acceleration'],
      figure: F('fbd', { shape: 'dot', cy: 84, forces: [{ deg: -90, len: 56, label: 'v', off: [26, -20], cls: 'qf-net' }] }, 'A falling object with an arrow v pointing down.'),
      stem: `A ${o} falls from rest through still air. At speed $v$, the drag force on it has size $${D}$, where $${sq ? 'c' : 'b'}$ is a constant. Its terminal speed is $v_T$. What is its acceleration at the moment when its speed is ${w} of $v_T$?`,
      hint: 'At terminal speed, how big is the drag compared with the weight? Now scale it to the slower speed.',
      ...ordered([
        C(num(B - A, B), 1 - A / B, null, 'The drag is a known part of the weight, and the rest causes the acceleration.', `Right. At $v_T$ the drag equals $mg$. At ${w} of that speed, the drag is $${sq ? `\\left(${fr(a, b)}\\right)^2` : fr(a, b)}mg${sq ? ` = ${fr(A, B)}mg` : ''}$. The net force is $${fr(B - A, B)}mg$, so $a = ${fr(B - A, B)}g$.`, 'You never needed the mass, the constant, or any numbers. Comparing with terminal speed does all the work.'),
        C(num(B2 - A2, B2), 1 - A2 / B2, 'm-drag-power', sq ? 'This scales the drag with the speed, not with its square.' : 'This scales the drag with the square of the speed.', sq ? `Here the drag goes as $v^2$. So ${w} of the speed gives $${fr(A, B)}$ of the drag, not $${fr(A2, B2)}$ of it.` : `Here the drag goes as $v$, the first power. So ${w} of the speed gives $${fr(A, B)}$ of the drag, not $${fr(A2, B2)}$ of it.`, 'Always look back at the drag formula that the question gives you. It may be a first power or a square.'),
        C(num(A, B), A / B, 'm-drag-no-weight', 'This is the drag divided by the mass, with the weight left out.', `The drag alone would give $${fr(A, B)}g$, pointing up. Gravity pulls down with $g$. Subtract to get $${fr(B - A, B)}g$ downward.`, 'Two forces act on it. Draw both arrows before you write the second law.'),
        C('$g$', 1, 'm-drag-off', 'That is true only at the very start, before there is any drag.', `The acceleration is $g$ only when the speed is zero. At ${w} of terminal speed, the drag already cancels $${fr(A, B)}$ of the weight.`, 'As the speed grows, the acceleration shrinks from g all the way down to zero.'),
      ]),
      steps: [
        S('Use the terminal speed.', `At $v_T$ the acceleration is zero, so the drag there equals the weight, $mg$.`, g(1, 'The drag and the weight, equal in size.')),
        S('Scale the drag.', `The drag goes as ${sq ? '$v^2$' : '$v$'}. At ${w} of $v_T$, it is $${fr(A, B)}mg$.`, g(A / B, 'A smaller drag force up and the full weight down.')),
        S('Use the second law.', `$mg - ${fr(A, B)}mg = ma$, so $a = ${fr(B - A, B)}g$, pointing down.`),
      ],
      mistakes: [{ id: 'm-drag-power', text: '**Check the power of v in the drag formula.**' }, { id: 'm-drag-no-weight', text: '**Net force is weight minus drag,** not drag alone.' }],
      more: 'The same idea works while something falls faster than its terminal speed, such as just after a parachute opens. Then the drag is bigger than the weight, and the acceleration points up.',
    };
  },
};

const coast = {
  id: 'mech-l6-coast', ref: null, lesson: 6, unit: 2, topic: '2.9', concept: 'Slowing down by drag', difficulty: 3, format: 'number with units',
  gold: { m: 60, b: 20, N: 3, o: 0 },
  params: (r) => ({ m: pick(r, [40, 50, 60, 80, 90]), b: pick(r, [10, 15, 20, 25]), N: pick(r, [2, 3, 4, 5]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => p.m / p.b > 1.5 && distinct([(p.m / p.b) * Math.log(p.N), (p.m / p.b) * (1 - 1 / p.N), (p.m / p.b) * p.N, (p.b / p.m) * Math.log(p.N)]),
  solve: (p) => (p.m / p.b) * Math.log(p.N),
  traps: (p) => ({ 'm-constant-a': [(p.m / p.b) * (1 - 1 / p.N)], 'm-log': [(p.m / p.b) * p.N], 'm-tau-flip': [(p.b / p.m) * Math.log(p.N)] }),
  make(p) {
    const { m, b, N } = p, o = ['kayak', 'small raft', 'pond-cleaning robot'][p.o], T = coast.traps(p), t = coast.solve(p), w = { 2: 'half', 3: 'one third', 4: 'one fourth', 5: 'one fifth' }[N], num = (x) => `$${f3(x)}$ s`, V = (x) => Math.exp(-x);
    const g = (more, alt) => F('sketches', { panels: [{ y: 'v', left: 70, pts: curve(V, 0, 3, 24), range: [0, 1.05], levels: [[1, 'v₀'], [1 / N, `v₀/${N}`]], ...more }], at: [[Math.log(N), '']] }, alt);
    return {
      idea: 'When the slowing depends on the speed, separate the variables and integrate. A logarithm appears.',
      simple: 'Stop paddling and the boat slows down fast at first. As it slows, the water pulls back less. So it takes longer and longer to lose speed.',
      concepts: ['m-drag', 'm-separate', 'm-integral', 'm-force'],
      figure: g({}, 'A curve of speed against time that starts at v0 and drops quickly at first, then more slowly.'),
      stem: `${aN(m)} $${m}$ kg ${o} glides over a still pond after its push stops. The only sideways force is drag from the water, of size $F = bv$ with $b = ${b}$ kg/s. Its speed drops as graphed. How long does it take for the speed to drop to ${w} of its starting value $v_0$?`,
      hint: 'The acceleration depends on the speed. Put everything with $v$ on one side and everything with $t$ on the other.',
      ...ordered([
        C(num(t), t, null, 'Separating the variables gives a logarithm.', `Right. $\\frac{dv}{v} = -\\frac{b}{m}dt$ gives $\\ln\\frac{v}{v_0} = -\\frac{b}{m}t$. So $t = \\frac{m}{b}\\ln ${N} = \\frac{${m}}{${b}}(${f3(Math.log(N))}) = ${f3(t)}$ s.`, 'The starting speed cancelled. Fast or slow, it always takes the same time to drop to the same fraction.'),
        C(num(T['m-constant-a'][0]), T['m-constant-a'][0], 'm-constant-a', 'This assumes it keeps slowing down as hard as it did at the start.', `This uses the starting deceleration, $\\frac{bv_0}{m}$, for the whole time. As the ${o} slows, the drag gets weaker, so it really takes longer.`, 'A straight line from the start of the curve hits the level too early. The real curve bends away from it.'),
        C(num(T['m-log'][0]), T['m-log'][0], 'm-log', 'The logarithm is missing.', `This is $\\frac{m}{b}$ times $${N}$. Integrating $\\frac{dv}{v}$ gives $\\ln v$, so the time is $\\frac{m}{b}$ times $\\ln ${N}$.`, 'Whenever a rate of change is proportional to the thing itself, expect an exponential, or a logarithm when you solve for time.'),
        C(num(T['m-tau-flip'][0]), T['m-tau-flip'][0], 'm-tau-flip', 'The mass and the drag constant are swapped.', `This uses $\\frac{b}{m}$. Check the units: $\\frac{m}{b}$ is kg divided by kg/s, which is seconds. $\\frac{b}{m}$ is one over seconds.`, 'It also makes sense. A heavier boat should take longer to slow down, so the mass has to be on top.'),
      ]),
      steps: [
        S('Write the second law.', `Drag is the only sideways force, and it points backward: $m\\frac{dv}{dt} = -bv$.`, F('fbd', { shape: 'dot', cy: 100, forces: [{ deg: 180, len: 66, label: 'bv', cls: 'qf-pos' }, { deg: 0, len: 46, label: 'v', off: [10, -32], cls: 'qf-net' }] }, 'An object moving right, with the drag force bv pointing left.')),
        S('Separate the variables.', `Put $v$ on one side and $t$ on the other: $\\frac{dv}{v} = -\\frac{b}{m}\\,dt$.`, g({ pts2: [[0, 1], [1, 0]] }, 'The speed curve with a dashed straight line that starts with the same slope.')),
        S('Integrate both sides.', `From $v_0$ to $\\frac{v_0}{${N}}$: $\\ln\\frac{1}{${N}} = -\\frac{b}{m}t$. So $t = \\frac{m}{b}\\ln ${N}$.`, g({}, 'The speed curve with the time marked where it reaches the wanted level.')),
        S('Put in the numbers.', `$t = \\frac{${m}}{${b}}(${f3(Math.log(N))}) = ${f3(t)}$ s.`),
      ],
      mistakes: [{ id: 'm-constant-a', text: '**The acceleration changes,** so $v = v_0 + at$ does not work.' }, { id: 'm-log', text: '**Integrating $\\frac{1}{v}$ gives $\\ln v$.**' }],
      more: 'The time $\\frac{m}{b}$ is called the time constant. After each time constant, the speed is down to about 37% of what it was. You will see the same math with charging capacitors.',
    };
  },
};

// ===== Lesson 7: circular motion and gravity ===================================================================
const swing = {
  id: 'mech-l7-swing', ref: null, lesson: 7, unit: 2, topic: '2.10', concept: 'Forces in a vertical circle', difficulty: 2, format: 'number with units',
  gold: { m: 0.5, r: 0.8, v: 4, at: 'bottom', o: 0 },
  params: (r) => ({ m: pick(r, [0.2, 0.4, 0.5, 1, 2]), r: pick(r, [0.5, 0.8, 1, 1.2]), v: pick(r, [3, 4, 5, 6]), at: pick(r, ['top', 'bottom']), o: pick(r, [0, 1]) }),
  valid: (p) => { const c = (p.m * p.v ** 2) / p.r, w = p.m * G; return c > 1.3 * w && distinct([c, c + w, c - w, w]); },
  solve: (p) => (p.m * p.v ** 2) / p.r + (p.at === 'top' ? -1 : 1) * p.m * G,
  traps: (p) => ({ 'm-circle-no-weight': [(p.m * p.v ** 2) / p.r], 'm-circle-sign': [(p.m * p.v ** 2) / p.r + (p.at === 'top' ? 1 : -1) * p.m * G], 'm-tension-weight': [p.m * G] }),
  make(p) {
    const { m, r, v, at } = p, top = at === 'top', c = (m * v * v) / r, w = m * G, T = swing.solve(p), bad = swing.traps(p)['m-circle-sign'][0], [it, tie] = [['ball', 'cord'], ['small bucket of water', 'rope']][p.o], op = top ? '-' : '+', no = top ? '+' : '-';
    const ar = (dir, len, label, cls, x = {}) => ({ dir, len, label, cls, ...x }), side = { lx: 12, anchor: 'start' };
    const g = (arrows, alt) => F('circle', { cord: true, at: top ? 90 : 270, R: 70, arrows }, alt), tt = ar('in', top ? 30 : 52, 'T', 'qf-acc', side), mg = ar(-90, top ? 22 : 22, 'mg', 'qf-neg', top ? { lx: -10, anchor: 'end' } : side);
    return {
      idea: 'Add up the forces toward the center and set the total equal to mass times speed squared over radius.',
      simple: 'Swing a ball on a string in a big upright circle. At the bottom the string has to hold the ball up and also bend its path. That is when it pulls hardest.',
      concepts: ['m-centripetal', 'm-tension', 'm-weight', 'm-force'],
      figure: F('circle', { cord: true, at: top ? 90 : 270, R: 70, arrows: [{ dir: top ? 180 : 0, len: 52, label: 'v', cls: 'qf-net' }] }, `An object on a ${tie} at the ${at} of an upright circle, with its velocity v pointing sideways.`),
      stem: `A ${it} with a mass of $${one(m)}$ kg swings in an upright circle on a ${tie} of length $${one(r)}$ m. At the ${at} of the circle its speed is $v = ${one(v)}$ m/s, as shown. How hard does the ${tie} pull on it there? Use $g = 9.8${MS2}$.`,
      hint: `At the ${at}, which way is the center? Does gravity point toward it or away from it?`,
      ...ordered([
        C(N2(T), T, null, top ? 'Gravity helps to pull it toward the center, so the rest comes from the pull.' : 'The pull has to beat gravity and also bend the path.', `Right. Toward the center: $${top ? 'T + mg' : 'T - mg'} = \\frac{mv^2}{r}$. So $T = ${f3(c)} ${op} ${f3(w)} = ${f3(T)}$ N.`, top ? 'At the top both forces point down, toward the center. So they work as a team, and the pull can be smaller.' : 'At the bottom the center is above. The pull points to it and gravity points away. So the pull has to do extra work.'),
        C(N2(c), c, 'm-circle-no-weight', 'This is the total force toward the center, not only the pull.', `$\\frac{mv^2}{r} = ${f3(c)}$ N is what all the forces toward the center must add up to. Gravity is one of them, so the pull is not the whole story.`, 'Think of it as a job that has to be done. Find out which forces share it, or get in the way, at that spot.'),
        C(N2(bad), bad, 'm-circle-sign', `Gravity is on the wrong side. This is right for the ${top ? 'bottom' : 'top'}.`, `At the ${at}, gravity points ${top ? 'toward' : 'away from'} the center. So it ${top ? 'helps, and you subtract it from what the pull has to do' : 'gets in the way, and the pull has to be larger'}.`, 'Draw the two arrows at that spot. Then mark the center. The picture tells you the sign.'),
        C(N2(w), w, 'm-tension-weight', 'This would be the pull if it just hung there at rest.', `$mg = ${f3(w)}$ N is only the weight. It moves in a circle, so there has to be a net force toward the center.`, 'A thing that hangs still needs no net force. A thing whose path bends always does.'),
      ]),
      steps: [
        S('Draw the forces.', `Gravity pulls down. The ${tie} pulls toward the center, which is ${top ? 'below' : 'above'} it.`, g([tt, mg], `The pull of the cord and the weight drawn at the ${at} of the circle.`)),
        S('Add the forces toward the center.', `${top ? 'Both point to the center: $T + mg$.' : 'The pull points to the center and gravity points away: $T - mg$.'} This has to equal $\\frac{mv^2}{r}$.`, g([ar('in', 46, 'net', 'qf-net', side)], 'One arrow for the net force, pointing to the center.')),
        S('Solve for the pull.', `$\\frac{mv^2}{r} = \\frac{(${f3(m)})(${f3(v)})^2}{${f3(r)}} = ${f3(c)}$ N and $mg = ${f3(w)}$ N. So $T = ${f3(c)} ${op} ${f3(w)} = ${f3(T)}$ N.`),
      ],
      mistakes: [{ id: 'm-circle-sign', text: '**Where is the center?** That decides if gravity helps or not.' }, { id: 'm-circle-no-weight', text: '**$\\frac{mv^2}{r}$ is the total,** not one force.' }],
      more: 'At the top there is a slowest speed that still keeps the cord tight. Set $T = 0$ there: $mg = \\frac{mv^2}{r}$, so $v = \\sqrt{gr}$. Any slower and it falls out of the circle.',
    };
  },
};

const bend = {
  id: 'mech-l7-bend', ref: null, lesson: 7, unit: 2, topic: '2.10', concept: 'Fastest speed on a flat curve', difficulty: 2, format: 'number with units',
  gold: { d: 80, mu: 0.5, o: 0 },
  params: (r) => ({ d: pick(r, [50, 60, 80, 100, 120]), mu: pick(r, [0.3, 0.4, 0.5, 0.6, 0.8]), o: pick(r, [0, 1, 2]) }),
  valid: (p) => { const x = p.mu * G * (p.d / 2); return distinct([Math.sqrt(x), x, Math.sqrt(2 * x), Math.sqrt((G * p.d) / 2 / p.mu)]); },
  solve: (p) => Math.sqrt((p.mu * G * p.d) / 2),
  traps: (p) => ({ 'm-circle-root': [(p.mu * G * p.d) / 2], 'm-circle-diameter': [Math.sqrt(p.mu * G * p.d)], 'm-circle-invert': [Math.sqrt((G * p.d) / 2 / p.mu)] }),
  make(p) {
    const { d, mu } = p, r = d / 2, o = [['car', 'traffic circle'], ['truck', 'round test track'], ['go-kart', 'round race track']][p.o], v = bend.solve(p), T = bend.traps(p), num = (x) => `$${f3(x)}$ m/s`, m2 = mu.toFixed(2);
    const g = (arrows, alt, more = {}) => F('circle', { item: 'car', track: true, at: 0, R: 70, cx: 140, arrows, ...more }, alt);
    return {
      idea: 'Friction is the only force toward the center, so its limit sets the fastest speed.',
      simple: 'Run in a tight circle on grass and your shoes grip. Try it on ice and you slide straight off. The grip is what bends your path.',
      concepts: ['m-centripetal', 'm-friction', 'm-mu', 'm-normal'],
      figure: g([{ dir: 'tan', len: 50, label: 'v', cls: 'qf-net' }], `A ${o[0]} on a flat, round road seen from above, with its velocity v pointing along the road.`),
      stem: `A ${o[0]} drives around a flat ${o[1]} at a steady speed $v$, as shown from above. The middle of the road forms a circle that is $${d}$ m across. The coefficient of static friction between the tires and the road is $${m2}$. What is the fastest it can go without sliding? Use $g = 9.8${MS2}$.`,
      hint: 'Which force points to the center here? What is the most that this force can be?',
      ...ordered([
        C(num(v), v, null, 'The largest friction supplies the whole force toward the center.', `Right. $\\mu_smg = \\frac{mv^2}{r}$, and the mass cancels. With $r = ${f3(r)}$ m, $v = \\sqrt{\\mu_sgr} = \\sqrt{(${m2})(9.8)(${f3(r)})} = ${f3(v)}$ m/s.`, 'The mass cancelled, so one speed limit works for a small car and a loaded truck alike.'),
        C(num(T['m-circle-root'][0]), T['m-circle-root'][0], 'm-circle-root', 'This is the speed squared. Take the square root.', `$\\mu_sgr = ${f3(v * v)}$ is $v^2$, in m²/s². The speed is its square root.`, `Compare it with real life. ${f3(v * v)} m/s would be about ${Math.round(v * v * 2.237)} miles per hour around a small circle.`),
        C(num(T['m-circle-diameter'][0]), T['m-circle-diameter'][0], 'm-circle-diameter', 'This uses the distance across the circle, not the radius.', `The circle is $${d}$ m across, so its radius is $${f3(r)}$ m. In $\\frac{mv^2}{r}$, $r$ is measured from the center to the road.`, 'Questions like to give the distance across. Underline the word before you put a number in.'),
        C(num(T['m-circle-invert'][0]), T['m-circle-invert'][0], 'm-circle-invert', 'This divides by the grip, so a slippery road would allow more speed.', `This is $\\sqrt{\\frac{gr}{\\mu_s}}$. With less grip, it gives a higher speed, which cannot be right. $\\mu_s$ has to be on top.`, 'Test a formula with an extreme case. On perfect ice the grip is zero, and the top speed should be zero too.'),
      ]),
      steps: [
        S('Find the force toward the center.', 'The road is flat. The normal force and gravity are up and down, so only friction can point to the center.', g([{ dir: 'in', len: 50, label: 'f', cls: 'qf-pos' }, { dir: 'tan', len: 50, label: 'v', cls: 'qf-net' }], 'The car with friction pointing to the center and its velocity along the road.')),
        S('Use the largest friction.', `The tires do not slide on the road, so it is static friction. Its limit is $\\mu_sN = \\mu_smg$.`, F('fbd', { shape: 'car', ground: true, cy: 104, forces: [{ deg: 90, len: 46, label: 'N', cls: 'qf-acc2' }, { deg: -90, len: 46, label: 'mg', cls: 'qf-neg' }, { deg: 180, len: 60, label: 'f', cls: 'qf-pos' }] }, 'The car seen from behind, with the normal force, the weight, and friction toward the center.')),
        S('Set it equal to the force needed.', `$\\mu_smg = \\frac{mv^2}{r}$, so $v = \\sqrt{\\mu_sgr} = ${f3(v)}$ m/s, with $r = ${f3(r)}$ m.`),
      ],
      mistakes: [{ id: 'm-circle-diameter', text: '**Across is the diameter.** Cut it in half.' }, { id: 'm-circle-root', text: '**Do not forget the square root.**' }],
      more: 'Highway curves are tilted so that the normal force also points partly to the center. Then a car needs less friction, or at one special speed, none at all.',
    };
  },
};

// Something stuck to a rolling wheel. Where it is now, and which way its acceleration points (always to the axle). The bottom counts too:
// there it is at rest for an instant, but its velocity is still changing.
const SPOTS = {
  bottom: { at: 270, where: 'touches the road', in: ['Straight up', 'up'], v: 'forward', out: ['Straight down', 'into the road'], go: ['Forward, the way the wheel rolls', 'm-accel-velocity'] },
  top: { at: 90, where: 'is at the very top of the wheel', in: ['Straight down', 'down'], v: 'forward', out: ['Straight up', 'away from the axle'], go: ['Forward, the way the wheel rolls', 'm-accel-velocity'] },
  front: { at: 0, where: 'is at the very front of the wheel', in: ['Straight backward', 'back'], v: 'down along the rim', out: ['Straight forward', 'away from the axle'], go: ['Straight down, along the rim', 'm-accel-velocity'] },
  back: { at: 180, where: 'is at the very back of the wheel', in: ['Straight forward', 'forward'], v: 'up along the rim', out: ['Straight backward', 'away from the axle'], go: ['Straight up, along the rim', 'm-accel-velocity'] },
};
const wheel = {
  id: 'mech-l7-wheel', ref: 'm82', lesson: 7, unit: 2, topic: '2.10', concept: 'Acceleration of a point on a rolling wheel', difficulty: 2, format: 'direction',
  gold: { s: 'bottom', o: 0 },
  params: (r) => ({ s: pick(r, Object.keys(SPOTS)), o: pick(r, [0, 1, 2]) }),
  solve: () => 'ok',
  traps: () => ({ 'm-circle-outward': ['m-circle-outward'], 'm-accel-velocity': ['m-accel-velocity'], 'm-steady-no-accel': ['m-steady-no-accel'] }),
  make(p) {
    const s = SPOTS[p.s], [who, ride, bit] = [['A student', 'bike', 'dab of white paint'], ['A nurse', 'wheelchair', 'piece of tape'], ['A mail carrier', 'hand cart', 'bit of chewing gum']][p.o], verb = ride === 'bike' ? 'rides a' : 'pushes a';
    const g = (arrows, alt, more = {}) => F('circle', { wheel: true, at: s.at, R: 66, arrows, name: 'P', nx: s.at === 180 ? -14 : s.at === 0 ? 14 : 13, ny: s.at === 270 ? -12 : s.at === 90 ? -8 : 4, na: s.at === 180 ? 'end' : 'start', ...more }, alt);
    const inn = { dir: 'in', len: 40, label: 'a', cls: 'qf-pos', ...(s.at % 180 ? { lx: -10, anchor: 'end' } : {}) };
    return {
      idea: 'At a steady speed, the acceleration of a point on a wheel points to the axle.',
      simple: 'Swing a key on a string in a circle. Your hand pulls the key inward the whole time. A spot on a wheel is like the key, and the axle is like your hand.',
      concepts: ['m-acceleration', 'm-centripetal', 'm-velocity'],
      figure: g([], `A wheel rolling to the right on a level road. A spot P is on its rim.`, { roll: 'forward' }),
      stem: `${who} ${verb} ${ride} in a straight line at a steady speed along a level road. A small ${bit}, P, sticks to the outside of one tire. The figure shows the wheel, which rolls forward to the right, at the instant when P ${s.where}. Which way does the acceleration of P point at that instant?`,
      hint: 'Sit on the moving axle and watch P. What kind of path do you see?',
      choices: [
        C(`${s.in[0]}, toward the axle`, 'ok', null, 'P goes around the axle at a steady speed, so it accelerates toward the axle.', `Right. Seen from the axle, P moves in a circle at a steady speed. On a circle like that, the acceleration always points to the center. Here that is ${s.in[1]}.`, 'The axle itself moves at a steady speed in a straight line. So it adds nothing to the acceleration, and you see the same one from the road.'),
        C(`${s.out[0]}, away from the axle`, 'm-circle-outward', 'm-circle-outward', 'Nothing pulls P outward. The tire holds it in.', `Without the tire, P would fly off in a straight line. The tire keeps bending its path inward, so the acceleration points inward too.`, 'The feeling of being thrown outward in a turning car is your body trying to go straight. The car is what accelerates you, toward the inside of the turn.'),
        C(s.go[0], 'm-accel-velocity', 'm-accel-velocity', 'This is about the way things move, not the way the velocity changes.', `Acceleration shows how the velocity **changes**. The speed on the circle is steady and only the direction turns, so the change points to the axle.`, 'Velocity and acceleration can point in very different directions. On a circle at a steady speed, they are at a right angle.'),
        C('It has none, because the speed is steady', 'm-steady-no-accel', 'm-steady-no-accel', 'The bike has no acceleration, but P does. Its direction keeps turning.'.replace('bike', ride), `The ${ride} moves in a straight line at a steady speed, so its acceleration is zero. But P goes around in a circle, and a velocity that turns is a velocity that changes.`, p.s === 'bottom' ? 'P even stops for an instant when it touches the road. But its velocity is changing right then: a moment later, it moves up.' : 'Steady speed is not the same as steady velocity. Velocity includes the direction.'),
      ], answer: 0,
      steps: [
        { title: 'Ride along with the axle.', text: 'From the road, the path of P looks complicated. From the axle, P just goes around in a circle.', why: 'The axle moves at a steady velocity. Watching from something like that never changes an acceleration, so you may pick the easy view.', figure: g([{ dir: 'back', len: 46, label: 'v', cls: 'qf-net' }], 'Seen from the axle, P moves along the rim with velocity v.') },
        { title: 'Look at the speed.', text: 'The wheel turns steadily. So P goes around the circle at a steady speed.', why: `The ${ride} has a steady speed, so the wheel must turn at a steady rate. No part of the acceleration is needed to speed P up or slow it down.`, figure: F('circle', { wheel: true, at: 60, R: 66, arrows: [{ dir: 'back', len: 40, label: 'v', cls: 'qf-net' }], also: [], marks: [[150, '', 0, 0], [240, '', 0, 0], [330, '', 0, 0]] }, 'P at several places on the rim. Its speed is the same at all of them.') },
        { title: 'Find which way the velocity changes.', text: 'A moment later, the velocity of P has turned a little toward the axle. The change points to the **center**: $a = \\frac{v^2}{r}$.', why: 'Something that goes straight on would leave the circle. To stay on it, the path has to bend inward at every moment.', figure: g([{ dir: 'back', len: 46, label: 'v', cls: 'qf-net' }, inn], 'The velocity along the rim and the acceleration toward the axle.') },
        { title: 'Point to the axle.', text: `Here P ${s.where}. The axle is ${{ bottom: 'straight above', top: 'straight below', front: 'straight behind', back: 'straight ahead of' }[p.s]} it. So the acceleration points ${s.in[0].toLowerCase()}.`, why: 'Use the picture, not a formula. Find the center, and draw the arrow from P toward it.', figure: g([inn], 'Only the acceleration, from P toward the axle.') },
      ],
      check: 'Try the other side of the wheel. There the arrow flips around, but it still points to the axle. Center, not up or down, is the rule.',
      see: { kind: 'circular', params: { r: 2, v: 4, m: 1 }, say: 'Watch the two arrows as the object goes around. The velocity follows the circle, and the other arrow always points to the center.' },
      mistakes: [{ id: 'm-steady-no-accel', text: '**Steady speed can still mean acceleration,** if the direction turns.' }, { id: 'm-circle-outward', text: '**On a circle, the acceleration points in,** never out.' }],
      more: 'From the road, the top of a rolling wheel moves at twice the speed of the axle. The spot that touches the road is at rest for an instant. Yet both have the same size of acceleration.',
    };
  },
};

const high = {
  id: 'mech-l7-high', ref: null, lesson: 7, unit: 2, topic: '2.6', concept: 'Gravity far above a planet', difficulty: 2, format: 'expression',
  gold: { k: 2, o: 0 },
  params: (r) => ({ k: pick(r, [2, 3, 4, 5]), o: pick(r, [0, 1, 2, 3]) }),
  solve: (p) => 1 / (p.k + 1) ** 2,
  traps: (p) => ({ 'm-height-not-radius': [1 / p.k ** 2], 'm-inverse-first': [1 / (p.k + 1)], 'm-gravity-same': [1] }),
  make(p) {
    const { k } = p, [it, body] = [['space probe', 'Earth'], ['weather satellite', 'Earth'], ['lander', 'Mars'], ['spacecraft', 'Venus']][p.o], n = k + 1, h = `${k}R`, num = (b) => `$\\frac{W}{${b}}$`;
    const g = (more, alt) => F('planet', { R: 'R', h, pr: Math.min(62, 250 / (k + 1)), hpx: k * Math.min(62, 250 / (k + 1)), ...more }, alt);
    return {
      idea: 'Gravity depends on the distance to the center of the planet, and it goes as one over that distance squared.',
      simple: 'Walk away from a campfire and it feels cooler quickly. Gravity also gets weaker as you move away. Count the steps from the center of the planet, not from its surface.',
      concepts: ['m-gravitation', 'm-weight'],
      figure: g({}, `A planet of radius R with an object at a height of ${k} R above its surface.`),
      stem: `On the surface of ${body}, the gravitational force on a ${it} has size $W$. Later the ${it} is at a height of $${h}$ above the surface, where $R$ is the radius of ${body}, as shown. What is the size of the gravitational force on it there?`,
      hint: 'How many radii is it from the center?',
      ...ordered([
        C(num(n * n), 1 / (n * n), null, 'Measured from the center, and squared.', `Right. Its distance from the center is $R + ${h} = ${n}R$. The force goes as $\\frac{1}{r^2}$, so it is $\\frac{1}{${n}^2} = \\frac{1}{${n * n}}$ of $W$.`, 'You did not need the mass of the planet or G. Comparing with the surface makes them cancel.'),
        C(num(k * k), 1 / (k * k), 'm-height-not-radius', 'This uses the height above the ground, not the distance to the center.', `This takes $r = ${h}$. But $r$ starts at the center of ${body}, so you have to add one more radius: $r = ${n}R$.`, 'If height were the right distance, the pull at ground level would be infinite. That is a good way to remember it.'),
        C(num(n), 1 / n, 'm-inverse-first', 'The distance is right, but it has to be squared.', `It is $${n}$ times as far from the center, so the force is $${n}^2 = ${n * n}$ times weaker, not $${n}$ times.`, 'Light from a lamp fades the same way. Three times as far means nine times dimmer, because it spreads over a bigger area.'),
        C('$W$', 1, 'm-gravity-same', 'Gravity stays the same only close to the surface.', `At a few kilometers up, gravity hardly changes. But $${h}$ is a huge height, so the pull is much weaker there.`, 'Writing mg with the surface value of g is a shortcut. It works for buildings and mountains, not for satellites far away.'),
      ]),
      steps: [
        S('Find the distance to the center.', `$r = R + ${h} = ${n}R$.`, g({ sum: 'r' }, 'The planet with the full distance from its center to the object marked.')),
        S('Write the force law.', '$F = \\frac{GMm}{r^2}$. Only $r$ changed, so compare the two values of $\\frac{1}{r^2}$.', F('planet', { two: ['M', 'm'], F: 'F', d: 'r' }, 'Two bodies pulling on each other with equal forces, a distance r apart.')),
        S('Compare with the surface.', `$\\frac{F}{W} = \\frac{R^2}{(${n}R)^2} = \\frac{1}{${n * n}}$, so $F = \\frac{W}{${n * n}}$.`),
      ],
      mistakes: [{ id: 'm-height-not-radius', text: '**Measure from the center.** Add the radius to the height.' }, { id: 'm-inverse-first', text: '**Square the distance.**' }],
      more: 'The same fraction works for $g$. At this height, a dropped tool would accelerate at that same fraction of the surface value. It does not depend on the mass of the tool.',
    };
  },
};

const orbit = {
  id: 'mech-l7-orbit', ref: null, lesson: 7, unit: 2, topic: '2.6', concept: 'Comparing two orbits', difficulty: 3, format: 'expression',
  gold: { s: 2, ask: 'v', o: 0 },
  params: (r) => ({ s: pick(r, [2, 3]), ask: pick(r, ['v', 'T']), o: pick(r, [0, 1, 2]) }),
  solve: (p) => (p.ask === 'v' ? 1 / p.s : p.s ** 3),
  traps: (p) => (p.ask === 'v' ? { 'm-orbit-power': [1 / p.s ** 2, 1 / p.s ** 4], 'm-orbit-direct': [p.s] } : { 'm-orbit-power': [p.s ** 2, p.s ** 4], 'm-orbit-direct': [1 / p.s ** 3] }),
  make(p) {
    const { s, ask } = p, k = s * s, sp = ask === 'v', [it, body] = [['satellites', 'Earth'], ['moons', 'a planet'], ['space probes', 'Mars']][p.o], q = sp ? 'v' : 'T', num = (a, b) => `$${frac(a, b) || ''}${q}$`;
    const g = (more, alt) => F('circle', { center: 'planet', R: s === 2 ? 23 : 18, pr: s === 2 ? 9 : 7, at: 25, name: 'A', also: [{ R: 92, at: 140, label: 'B', anchor: 'end', lx: -10 }], ...more }, alt);
    return {
      idea: 'Gravity supplies the force toward the center, so each distance has its own speed.',
      simple: 'Planets near the Sun race around it. Planets far away crawl. Farther out the pull is weaker, so they must move more slowly to stay on their circle.',
      concepts: ['m-gravitation', 'm-centripetal', 'm-force'],
      figure: g({}, `Two objects, A and B, on round paths around the same planet. B is ${k} times as far from the center as A.`),
      stem: `Two ${it}, A and B, move in round orbits about ${body}, as shown${s === 2 ? '' : ' (not drawn to scale)'}. The orbit of B has $${k}$ times the radius of the orbit of A. ${sp ? 'A moves with speed $v$. What is the speed of B?' : 'A takes a time $T$ for one trip around. How long does B take?'}`,
      hint: 'Set the gravitational force equal to the force needed for a circle. Solve for the speed.',
      ...ordered(sp ? [
        C(num(1, s), 1 / s, null, 'The speed goes as one over the square root of the radius.', `Right. $\\frac{GMm}{r^2} = \\frac{mv^2}{r}$ gives $v = \\sqrt{\\frac{GM}{r}}$. With $${k}$ times the radius, the speed is $\\frac{1}{\\sqrt{${k}}} = \\frac{1}{${s}}$ as big.`, 'The mass of the satellite cancelled. A heavy one and a light one at the same distance move at the same speed.'),
        C(num(1, k), 1 / k, 'm-orbit-power', 'The square root is missing.', `From $v^2 = \\frac{GM}{r}$, it is $v^2$ that drops to $\\frac{1}{${k}}$. The speed itself drops to $\\frac{1}{${s}}$.`, 'Solve for v all the way to the end before you compare. Stopping at v squared is a common slip.'),
        C(num(1, k * k), 1 / (k * k), 'm-orbit-power', 'This is how the force changes, not the speed.', `The gravitational force drops to $\\frac{1}{${k}^2} = \\frac{1}{${k * k}}$. The speed follows its own rule, from setting that force equal to $\\frac{mv^2}{r}$.`, 'A bigger circle also needs less force to bend the path. So the speed does not have to drop as much as the pull does.'),
        C(num(s, 1), s, 'm-orbit-direct', 'Farther satellites move more slowly, not faster.', `This has it upside down. Farther out the pull is weaker. A satellite moving faster there would fly away from its circle.`, 'The space station is close and circles in about 90 minutes. The Moon is far away and takes about a month.'),
      ] : [
        C(num(s ** 3, 1), s ** 3, null, 'A longer path at a lower speed takes much longer.', `Right. The path is $${k}$ times as long and the speed is $\\frac{1}{${s}}$ as big. So the time is $${k} \\times ${s} = ${s ** 3}$ times as long.`, 'This is the pattern that Kepler found for the planets: the time squared goes as the radius cubed.'),
        C(num(k, 1), k, 'm-orbit-power', 'This counts the longer path but not the lower speed.', `The path is $${k}$ times as long. But B also moves more slowly, at $\\frac{1}{${s}}$ of the speed. That makes the trip $${s}$ times longer again.`, 'Time is distance divided by speed. Here both of them change, so check each one.'),
        C(num(k * k, 1), k * k, 'm-orbit-power', 'This follows the force law, not the rule for time.', `$${k}^2 = ${k * k}$ is how much weaker the force is. The time goes as $r^{3/2}$, and $${k}^{3/2} = ${s ** 3}$.`, 'Each quantity in an orbit has its own power of the radius. Work it out from the force each time.'),
        C(num(1, s ** 3), 1 / s ** 3, 'm-orbit-direct', 'A farther orbit takes longer, not less time.', `This has it upside down. B goes farther and moves more slowly, so one trip has to take longer.`, 'Mercury goes around the Sun in 88 days. Neptune is much farther out, and it needs about 165 years.'),
      ]),
      steps: [
        S('Let gravity do the job.', 'Gravity is the only force, and it points to the center. So $\\frac{GMm}{r^2} = \\frac{mv^2}{r}$.', g({ arrows: [{ dir: 'in', len: 18, label: '', cls: 'qf-pos' }, { dir: 'tan', len: 34, label: 'v', cls: 'qf-net' }], name: '' }, 'An object on the inner path with gravity pointing to the center and its velocity along the path.')),
        S('Solve for the speed.', `$v = \\sqrt{\\frac{GM}{r}}$. With $${k}$ times the radius, the speed of B is $\\frac{1}{${s}}$ of the speed of A.`, g({}, 'The two paths again.')),
        sp ? S('Check that it makes sense.', 'Farther out, the pull is weaker. So B has to move more slowly to stay on its circle.') : S('Find the time.', `$T = \\frac{2\\pi r}{v}$. The path is $${k}$ times as long and the speed is $\\frac{1}{${s}}$ as big. So B takes $${s ** 3}T$.`),
      ],
      mistakes: [{ id: 'm-orbit-direct', text: '**Farther means slower.**' }, { id: 'm-orbit-power', text: '**Work out the power of r** from the force. Do not guess it.' }],
      more: 'Putting $v = \\frac{2\\pi r}{T}$ into the force equation gives $T^2 = \\frac{4\\pi^2}{GM}r^3$. Measure one moon\'s distance and time, and you can work out the mass of its planet.',
    };
  },
};

export const MECH_L5 = [tray, buckets, stat, ramp, table, springs].map(withIdeas);
export const MECH_L6 = [shuttle, graph, part, coast].map(withIdeas);
export const MECH_L7 = [swing, wheel, bend, high, orbit].map(withIdeas);
