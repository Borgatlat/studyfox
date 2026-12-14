// Key ideas and mistakes for Mechanics Unit 6 (energy and momentum of rotating systems). concepts.js merges them in; same shape as there. DOM-free.
export const SYSTEM_CONCEPTS = {
  'm-krot': { term: 'Rotational kinetic energy', word: /rotational kinetic energ|energy (of|in) (the|its|their) (spin|spinning)|spin energy/i,
    kid: 'A spinning top does not go anywhere, but it still has energy. Every bit of it is moving around. More spin means more energy.',
    real: '$K = \\frac{1}{2}I\\omega^2$, in joules. It is the sum of $\\frac{1}{2}mv^2$ for all the small pieces. Something that rolls has this and $\\frac{1}{2}Mv_{cm}^2$ too.' },
  'm-rotwork': { term: 'Work done by a torque', word: /(work|joules?).{0,40}\btorque|torque.{0,30}\bwork\b/i,
    kid: 'Turn a stiff crank. The harder you twist and the farther you turn it, the more tired you get. Twist times turn is the work.',
    real: '$W = \\int\\tau\\,d\\theta$, with the angle in radians. For a steady torque $W = \\tau\\Delta\\theta$. The work of the net torque is $\\Delta(\\frac{1}{2}I\\omega^2)$, and the power is $\\tau\\omega$.' },
  'm-angmom': { term: 'Angular momentum', word: /angular momentum/i,
    kid: 'A spinning wheel wants to keep spinning. Angular momentum says how much turning it carries. A heavy, wide wheel that spins fast carries a lot.',
    real: 'For a spinning object $L = I\\omega$. For a small object on any path, $L = mvr\\sin\\theta$, which is momentum times its closest distance to the point.' },
  'm-angimp': { term: 'Angular impulse', word: /angular impulse/i,
    kid: 'Give a playground ride a push. A hard push adds more spin than a soft one. A long push adds more than a short one.',
    real: '$\\int\\tau\\,dt = \\Delta L$. It is the area under a graph of torque against time.' },
  'm-lconserve': { term: 'Conservation of angular momentum', word: /angular momentum( about [^.]{0,30})? (is|stays|was|\*\*is\*\*) (conserved|the same|kept)|conserv(ation of|es?) angular momentum|(keeps?|keep) (its|the) angular momentum/i,
    kid: 'A skater pulls both arms in and whirls faster. Nobody pushed. The same amount of turning now belongs to a narrower shape, so the shape has to turn faster.',
    real: 'If the net torque from outside is zero, $L$ stays the same: $I\\omega = I\'\\omega\'$. Kinetic energy does not have to stay the same.' },
  'm-orbit-energy': { term: 'Energy of an orbit', word: /round orbit|energy of (an|the|its|a round) orbit/i,
    kid: 'A planet sits at the bottom of a deep well. Everything that circles it is still inside that well, so its energy counts as below zero.',
    real: 'For a round orbit $K = \\frac{GMm}{2r}$, $U = -\\frac{GMm}{r}$ and $E = -\\frac{GMm}{2r}$, with $r$ measured from the center. A total below zero means that it cannot leave.' },
  'm-ellipse': { term: 'Oval orbits', word: /\boval\b|ellip(se|tical)/i,
    kid: 'Some orbits are stretched circles. The moving thing rushes past the Sun when it is close and crawls when it is far away.',
    real: 'The exact name is ellipse, and the Sun sits at one focus. Both $L$ and $E$ stay the same all the way around. At the nearest and farthest points, $v_1r_1 = v_2r_2$.' },
  'm-escape': { term: 'Escape speed', word: /\bescap(e|es|ing)\b/i,
    kid: 'Throw a ball harder and it goes higher. Throw it at one certain speed, and it never comes back. That is the escape speed.',
    real: 'Set the total energy to zero: $\\frac{1}{2}mv^2 - \\frac{GMm}{R} = 0$, so $v = \\sqrt{\\frac{2GM}{R}}$. The mass of the thing that leaves does not matter.' },
};

const M = (name, idea, fix, kind, params) => ({ name, idea, fix, figure: { kind, params } });
const bars = (...panels) => ({ panels: panels.map(([title, ...b]) => ({ title, bars: b })) });
const K = (v, t = 'K') => [t, v, 'qf-net'], L = (v, t = 'L') => [t, v, 'qf-acc2'], SP = (v, t = 'spin') => [t, v, 'qf-acc2'], H = (v, t = 'height') => [t, v, 'qf-neg'];
const WT = { x: [0, 4, 1], y: [0, 4, 1], xl: 't', yl: 'ω', curves: [{ pts: [[0, 1], [4, 4]] }] }, TT = { x: [0, 4, 1], y: [0, 4, 1], xl: 't', yl: 'τ', curves: [{ pts: [[0, 0], [1, 4], [4, 0]] }] };
const motor = { x: [0, 10, 2], y: [0, 12, 2], xl: 't', yl: 'F', curves: [{ pts: [[0, 4], [3, 12], [10, 0]] }, { pts: [[0, 8], [10, 8]], dash: true, cls: 'qf-pos' }] };
const roll = (more = {}) => ({ deg: 26, items: [{ shape: 'ball', at: 0.5, R: 26 }], ...more });
const two = { deg: 26, flat: true, items: [{ shape: 'hoop', at: 0.86, R: 13, name: 'ring', ny: -20 }, { shape: 'disk', at: 0.6, R: 13, name: 'disk', ny: -20 }] };
const spinner = { panels: [{ arms: 1, w: 'ω', turn: 80, title: 'arms out' }, { arms: 0, w: 'ω′', turn: 150, title: 'arms in' }] };
const clay = { drop: { shape: 'lump', at: 0.55, w: 26 }, spin: 'ω', r: 'r' }, hit = { names: { P: 'P', M: 'M', L: 'L', m: 'm', v: 'v' } }, pin = { F: 1, names: { P: 'P', v: 'v', F: 'F' } };
const energies = (k) => [['K', k, 'qf-net'], ['U', -2 * k, 'qf-neg'], ['E', -k, 'qf-acc']], orbits = { panels: [{ title: 'small orbit', bars: energies(0.46) }, { title: 'big orbit', bars: energies(0.23) }] };
const oval = { show: ['v', 'r'], names: { near: 'P', far: 'Q' } }, shapes = (a, b) => ({ panels: [{ shape: 'disk', R: a, name: 'A' }, { shape: 'disk', R: b, name: 'B' }] });
const swing = { deg: 0, ghost: [90], w: { at: 0.5, label: 'Mg' } }, tip = { deg: 90, px: 190, py: 40, len: 118, v: [[0.5, 46], [1, 92]] };
export const SYSTEM_MISTAKES = {
  // Energy and work of turning
  'm-krot-no-square': M('Forgetting to square the angular speed', 'Twice the spin means twice the energy.', 'K = ½Iω². The spin is squared, so twice the spin means four times the energy.', 'bars', bars(['ω', K(0.22)], ['2ω', K(0.88)])),
  'm-krot-linear': M('Squaring neither the size nor the spin', 'Energy grows in step with the size and the spin.', 'The radius is squared inside I, and the spin is squared in K. Mark both squares before you put numbers in.', 'shapes', shapes(26, 52)),
  'm-work-tau-time': M('Multiplying the torque by the time', 'Torque times time is work.', 'Torque times time is the change in angular momentum. Work is torque times angle.', 'plot', WT),
  'm-work-area-only': M('Calling the angle the work', 'The area under any graph is the work.', 'Under an ω graph, the area is the angle. Multiply it by the torque to get the work.', 'plot', { ...WT, shade: [[[0, 1], [4, 4]]] }),
  'm-work-slope': M('Using the slope for the work', 'The slope of the spin graph leads to the work.', 'The slope is α, and τ/α is the rotational inertia. For the work you need the angle, which is the area.', 'plot', WT),
  'm-brake-positive': M('Forgetting the sign of the work of a brake', 'Work is always positive.', 'A brake takes energy away, so its work is negative. The energy at the end is less than at the start.', 'ebars', { panels: [{ title: 'start', bars: [K(0.78)] }, { title: 'work', bars: [['W', -0.78, 'qf-pos']] }] }),
  'm-rev-not-rad': M('Using turns in place of radians', 'Turns per second can go straight into the formula.', 'One turn is 2π rad. Multiply the turns per second by 2π to get ω in rad/s.', 'wheels', { disks: [{ cx: 160, cy: 104, R: 60, turn: 'ccw', tr: [-250, 80] }] }),
  'm-lever-ignored': M('Comparing forces and forgetting the arms', 'The bigger force wins.', 'For turning, compare force times distance from the axis. A small force at the rim can beat a big one near the middle.', 'wheels', { disks: [{ cx: 160, cy: 96, R: 74, pts: [{ at: 180, r: 3, arrows: [{ deg: 90, len: 30, cls: 'qf-pos' }] }] }, { cx: 160, cy: 96, R: 22, pts: [{ at: 180, r: 3, arrows: [{ deg: -90, len: 66, cls: 'qf-acc' }] }] }] }),
  'm-k-peak-force': M('Thinking the energy peaks with the force', 'When the push gets weaker, the energy drops.', 'A weaker push still adds energy, as long as it twists harder than friction. The energy peaks when the two are equal.', 'plot', { ...motor, dots: [[3, 12]] }),
  'm-k-turn-backward': M('Mixing up growing and shrinking', 'Either crossing point will do.', 'When the push rises above the limit, the energy stops shrinking and starts growing. When it falls below, it is the other way around.', 'plot', { ...motor, dots: [[1.5, 8], [5.33, 8]] }),
  'm-ke-only-spin': M('Leaving out the energy of the falling part', 'All of the energy goes into the spin.', 'The falling object moves too. Give every moving thing its own kinetic energy.', 'spool', { show: ['a', 'al'] }),
  'm-rod-point': M('Giving the speed of the wrong point', 'A rod has one speed.', 'It has one angular speed. The speed is rω, so it grows with the distance from the pivot.', 'swingrod', tip),
  'm-rod-as-ball': M('Treating a rod like a ball at its end', 'All of the mass is at the free end.', 'The mass is spread out. Use the center of mass for the height and ⅓ML² for the inertia.', 'swingrod', swing),
  'm-rod-cm-drop': M('Using how far the tip drops', 'The whole rod comes down by its full length.', 'The weight acts at the middle. So use how far the middle comes down, which is only half as much.', 'swingrod', swing),
  // Angular momentum
  'm-L-full-r': M('Using the whole distance', 'L is m times v times the distance right now.', 'Only the part of the distance across the motion counts. That is the closest distance of the line.', 'passby', { names: { d: 'this one', r: 'not this' } }),
  'm-L-along': M('Using the distance along the path', 'The distance along the path is the lever arm.', 'Motion straight at a point or away from it gives no turning. Use the part across the motion.', 'passby', { show: ['d', 's'], names: { d: 'this one', s: 'not this' } }),
  'm-L-line-zero': M('Thinking a straight path has no angular momentum', 'Only things that move in circles have it.', 'Anything that passes a point at a distance has some. It is zero only if the path goes through the point.', 'passby', { sweep: [[-0.8, -0.4], [0.2, 0.6]], at: 0.6 }),
  'm-angimp-box': M('Using a rectangle for a triangle', 'The area is the top torque times the time.', 'The torque has its top value only for a moment. A triangle has half of that area.', 'plot', { ...TT, shade: [[[0, 0], [1, 4], [4, 0]]] }),
  'm-angimp-gave-L': M('Stopping at the angular momentum', 'The area under a torque graph is the spin.', 'The area is the change in L = Iω. Divide by I to get the spin.', 'plot', { ...TT, shade: [[[0, 0], [1, 4], [4, 0]]] }),
  'm-skater-energy': M('Thinking the energy stays when the arms come in', 'If L is kept, K is kept too.', 'K = L²/2I. With the same L and a smaller I, the energy is bigger. The muscles did the work.', 'skater', spinner),
  'm-skater-both': M('Thinking a faster spin means more angular momentum', 'Faster means more of everything.', 'The inertia dropped by the same factor. Only a torque from outside can change L.', 'skater', spinner),
  'm-skater-less': M('Looking only at the inertia', 'Less inertia means less energy.', 'The spin grows too, and it is squared in K = ½Iω². So the energy goes up.', 'bars', bars(['arms out', K(0.4)], ['arms in', K(0.8)])),
  'm-star-same': M('Keeping the spin and not the angular momentum', 'Nothing twists it, so it turns at the same rate.', 'What stays the same is Iω. If I gets smaller, ω has to get bigger.', 'wheels', { disks: [{ cx: 96, R: 58, turn: 'ccw' }, { cx: 240, R: 22, turn: 'ccw', tr: [0, 280] }] }),
  'm-star-backward': M('Making the smaller one slower', 'A smaller object turns more slowly.', 'With the same angular momentum, the smaller one spins faster. So each turn takes less time.', 'wheels', { disks: [{ cx: 96, R: 58, turn: 'ccw' }, { cx: 240, R: 22, turn: 'ccw', tr: [0, 280] }] }),
  'm-drop-energy': M('Keeping the energy when something sticks to a turntable', 'Use energy before and after.', 'Getting it up to speed takes rubbing, and that makes heat. Only the angular momentum stays the same.', 'table', clay),
  'm-drop-same': M('Thinking something dropped straight down changes nothing', 'It has no spin, so it does not matter.', 'It has to be brought up to speed. The turntable pays for that with its own spin.', 'table', clay),
  'm-hit-linear': M('Using ordinary momentum when there is a pivot', 'Momentum is kept in every collision.', 'The pivot pushes on the rod during the hit. Use the angular momentum about the pivot instead.', 'rodhit', pin),
  'm-hit-rod-only': M('Leaving out what stuck', 'Only the rod turns after the hit.', 'What sticks goes around too. Add its mL² to the rotational inertia.', 'rodhit', { after: true, names: { P: 'P' } }),
  'm-kept-both': M('Overlooking the push of the hinge', 'Nothing from outside pushes during the hit.', 'The hinge holds the door in place, and that takes a force. So the linear momentum changes.', 'rodhit', pin),
  'm-kept-linear': M('Thinking momentum is kept in every hit', 'Collisions always keep linear momentum.', 'Only if no outside force acts. A hinge or a pivot is an outside force.', 'rodhit', pin),
  'm-kept-energy': M('Thinking no friction means no energy loss', 'A smooth hinge keeps the kinetic energy.', 'The loss is in the sticking itself. Things bend and warm up when they stick.', 'rodhit', hit),
  // Rolling
  'm-climb-same': M('Thinking equal speeds give equal heights', 'Same speed at the bottom means same height at the top.', 'The energy of the spin counts too. More rotational inertia means more energy at the same speed.', 'ramp', two),
  'm-climb-easy': M('Thinking easy to spin means it goes higher', 'Less rotational inertia keeps it going longer.', 'Less inertia also means less energy in the spin. So there is less to turn into height.', 'ramp', two),
  'm-roll-friction-loss': M('Thinking friction wastes energy in rolling', 'Friction always turns energy into heat.', 'The point that touches the ground is at rest. So static friction does no work, and no energy is lost.', 'roll', { layer: 'sum', pts: ['center', 'bottom'] }),
  'm-race-heavy': M('Thinking the heavier one rolls faster', 'More weight pulls harder, so it wins.', 'More mass is also harder to speed up and to spin up. The mass cancels.', 'ramp', { deg: 24, items: [{ shape: 'disk', at: 0.8, R: 22 }, { shape: 'disk', at: 0.45, R: 14 }] }),
  'm-race-big': M('Thinking the bigger one rolls faster', 'A bigger wheel covers more ground.', 'A bigger wheel also turns less often. The radius cancels, and only the shape decides.', 'ramp', { deg: 24, items: [{ shape: 'disk', at: 0.8, R: 24 }, { shape: 'disk', at: 0.45, R: 12 }] }),
  'm-race-tie': M('Thinking everything rolls down equally fast', 'The same height gives the same speed.', 'The same height gives the same energy for each kilogram. But each shape puts a different share into its spin.', 'bars', bars(['ring', K(0.45, 'moving'), SP(0.45)], ['disk', K(0.6, 'moving'), SP(0.3)])),
  'm-roll-no-spin': M('Leaving out the energy of the spin', 'All of the height turns into speed.', 'Something that rolls also spins. Part of the energy goes into ½Iω².', 'bars', bars(['top', H(0.9)], ['bottom', K(0.6, 'moving'), SP(0.3)])),
  'm-roll-subtract': M('Taking the spin off the height', 'Take the fraction in the spin energy away from mgh.', 'The spin energy depends on the final speed. Write both energies with v² and add them first.', 'bars', bars(['top', H(0.9)], ['bottom', K(0.6, 'moving'), SP(0.3)])),
  'm-roll-slide': M('Treating rolling like sliding', 'It speeds up at g sin θ.', 'That is for sliding without friction. For rolling, friction points up the ramp and spins it.', 'ramp', roll({ ws: 'mg sin θ', f: { dir: 'up', label: 'f' } })),
  'm-roll-gave-friction': M('Giving the share of friction', 'Any part of the pull is the acceleration.', 'One share of mg sin θ is the friction force. The rest speeds up the center. Check which one is asked for.', 'bars', bars(['the pull', ['all', 0.9, 'qf-neg']], ['split into', K(0.6, 'a'), SP(0.3, 'f')])),
  'm-roll-friction-guess': M('Finding friction with the wrong acceleration', 'Use a = g sin θ to find the friction first.', 'Friction changes a, so you do not know a yet. Keep it as a letter in both equations.', 'ramp', roll({ ws: 'mg sin θ', f: { dir: 'up', label: 'f' } })),
  'm-friction-against-motion': M('Pointing static friction against the motion', 'Friction always points against the motion.', 'Static friction acts against the slip that would happen. On a ramp that slip is down the ramp, so friction points up.', 'ramp', roll({ slip: { dir: 'down', label: 'would slide' }, f: { dir: 'up', label: 'f' }, go: { dir: 'up', label: 'v' } })),
  'm-friction-helps-motion': M('Thinking friction drives a ball up a ramp', 'Friction pushes the way it rolls.', 'That needs an engine that twists the wheel. Without one, only the slip that would happen decides.', 'ramp', roll({ slip: { dir: 'down', label: 'would slide' }, f: { dir: 'up', label: 'f' } })),
  'm-slip-keeps': M('Forgetting that sliding slows it down', 'It keeps its starting speed.', 'While it slides, kinetic friction pulls backward. It loses speed until the edge keeps up with the center.', 'glide', { v: 60, w: 90, f: { dir: -1, label: 'f' } }),
  'm-slip-energy': M('Keeping the energy while it slides', 'No energy is lost, because it ends up rolling.', 'It slides first, and sliding makes heat. Use forces and torques until it rolls.', 'glide', { panels: [{ v: 60, f: { dir: -1 }, title: 'sliding' }, { v: 42, w: 150, title: 'rolling' }] }),
  'm-slip-gave-lost': M('Giving the speed that was lost', 'The change in speed is the final speed.', 'Take the change away from the starting speed. Most of the speed is still there.', 'glide', { panels: [{ v: 60, f: { dir: -1 }, title: 'sliding' }, { v: 42, w: 150, title: 'rolling' }] }),
  // Orbits
  'm-orbit-energy-upside': M('Turning the radius fraction upside down', 'A bigger orbit has an energy of bigger size.', 'E = −GMm/2r. The radius is on the bottom, so far away the energy gets close to zero.', 'ebars', orbits),
  'm-orbit-energy-square': M('Squaring the radius in the energy', 'Gravity goes with 1/r², so the energy does too.', 'The force has r². The energy is the integral of the force, so it has only r.', 'ebars', orbits),
  'm-orbit-fast-high': M('Thinking higher orbits are faster', 'Farther out means faster.', 'Gravity is weaker far away, so a slower speed is enough. High orbits are slow.', 'ebars', orbits),
  'm-orbit-minus': M('Forgetting that the energy of an orbit is negative', 'A smaller number means less energy.', 'Below zero, a smaller size is closer to zero. That means more energy, not less.', 'ebars', orbits),
  'm-orbit-e-same': M('Thinking every orbit has the same energy', 'Energy is conserved, so it cannot change.', 'It is the same along one orbit. To change orbits, the engines have to do work.', 'ebars', orbits),
  'm-orbit-oval-same': M('Thinking the speed on an oval orbit is steady', 'An orbit has one speed.', 'Only a round orbit does. On an oval, it is fast when it is close and slow when it is far away.', 'oval', oval),
  'm-orbit-oval-square': M('Squaring the distance in the angular momentum', 'The speed goes with 1/r².', 'L = mvr has a plain r. Three times the distance means one third of the speed at these two points.', 'oval', oval),
  'm-orbit-oval-root': M('Using the round-orbit speed on an oval', 'v = √(GM/r) works at every point.', 'That formula is only for round orbits. On an oval, use mvr at the two ends.', 'oval', oval),
  'm-escape-no-root': M('Forgetting the root in the escape speed', 'The escape speed is 2GM/R.', 'That is the speed squared. Take the root.', 'ebars', { panels: [{ title: 'at the surface', bars: [['K', 0.75, 'qf-net'], ['U', -0.75, 'qf-neg'], ['E', 0, 'qf-acc']] }] }),
  'm-escape-mass-only': M('Leaving the radius out of the escape speed', 'Only the mass of the planet matters.', 'It also matters how far the surface is from the center. A bigger radius makes it easier to leave.', 'shapes', shapes(30, 54)),
  'm-escape-upside': M('Putting the radius on top', 'A bigger planet is always harder to leave.', 'With the same mass, a bigger radius means weaker gravity at the surface. So R is on the bottom.', 'shapes', shapes(30, 54)),
};
