// Which physics simulations go in which course lesson (js/ui/sims/index.js has the kinds).
// They're added when the lesson opens (withSims), so they show for lessons stored in Supabase too, without
// changing the database. They go after the explanation and before the quick check.
const S = (kind, tryThis, params) => ({ type: 'sim', kind, try: tryThis, ...(params ? { params } : {}) });

const KINEMATICS = [
  S('motion-graphs', 'Set the acceleration to 0: the position graph becomes a straight line. Then make the velocity and acceleration opposite signs and watch the cart slow down, stop and turn around.'),
  S('projectile', 'Keep the speed at 20 m/s and try 30° and 60°. Same range. Then raise the launch height and see which angle goes farthest now.'),
];
const FORCES = [
  S('incline-forces', 'Raise the angle slowly until the block slips. Check it against tan θ = μₛ. Then change the mass: does the slipping angle move?'),
];
const CIRCULAR = S('circular', 'Double the speed and watch the force bar: it goes up 4 times. Double the radius instead and it’s cut in half.');
const ENERGY = [
  S('energy-ramp', 'With no friction the skater always comes back to the start height. Add friction and watch thermal energy grow while the total stays the same.'),
];
const MOMENTUM = [
  S('collision-carts', 'Make the carts stick together: momentum before and after still match, but kinetic energy drops. Then try equal masses with an elastic collision.'),
];
const TORQUE = [
  S('seesaw', 'Put 4 kg at 3 m on the left. Where does 6 kg have to go on the right to balance? Check: m₁d₁ = m₂d₂.'),
  S('tip-over', 'Find the tipping angle, then make the block wider. A wider base can tilt further before the center of mass passes the edge.'),
];
const ROLLING = [
  S('incline-race', 'Switch between the disk, hoop and ball. The hoop is slowest because all its mass is far from the center. Changing the angle never changes who wins.'),
];
const SHM = [
  S('spring-shm', 'Double the mass: the period goes up by √2, not 2. Change the amplitude: the period doesn’t change at all.'),
  S('pendulum', 'Compare the measured period with the formula at 10° and at 70°. Then go to the Moon.'),
];

export const PHYSICS_SIMS = {
  physics: {
    motion: KINEMATICS,
    forces: FORCES,
    energy: ENERGY,
    momentum: MOMENTUM,
    'circuits-waves': [
      S('circuit', 'Switch from series to parallel and watch both bulbs get brighter. Then make R₂ much bigger in each setup.'),
      S('wave', 'Raise the frequency: the wavelength gets shorter, but the speed stays the same.'),
    ],
  },
  'ap-physics-1': {
    u1: KINEMATICS,
    u2: [...FORCES, CIRCULAR],
    u3: ENERGY,
    u4: MOMENTUM,
    u5: TORQUE,
    u6: ROLLING,
    u7: SHM,
    u8: [S('buoyancy', 'Find the density where the block just floats in water. Then switch to oil and seawater: how much of it is under now?')],
  },
  'ap-physics-c-mech': {
    kinematics: KINEMATICS,
    dynamics: [...FORCES, CIRCULAR],
    energy: ENERGY,
    momentum: MOMENTUM,
    rotation: [...ROLLING, ...TORQUE],
    oscillations: SHM,
  },
  'ap-physics-2': {
    electrostatics: [S('charges', 'Make the charges the same sign, then opposite. Halve the distance and the force goes up 4 times. Make q₁ much bigger than q₂: are the forces still equal?')],
    circuits: [S('circuit', 'In series, the same current goes through both bulbs. In parallel, each gets the full battery voltage. Which setup draws more current from the battery?')],
    waves: [S('wave', 'Change the frequency and the speed and check λ = v / f each time.')],
  },
  'ap-physics-c-em': {
    gauss: [S('charges', 'Look at the field arrows around one charge: they point straight out (or in) and fade with distance, like 1/r².')],
    potential: [S('charges', 'Like charges repel, so pushing them together takes work and raises the potential energy. Which way does it go for opposite charges?')],
    circuits: [S('circuit', 'Find the equivalent resistance in series and in parallel, then check it against the battery current.', { V: 12, R1: 4, R2: 12 })],
  },
};

/** The lesson's blocks with its simulations added before the first quick check (or at the end). */
export function withSims(blocks, courseId, lessonId) {
  const add = PHYSICS_SIMS[courseId]?.[lessonId];
  if (!add?.length || blocks.some((b) => b.type === 'sim')) return blocks;
  const out = blocks.slice();
  const at = out.findIndex((b) => b.type === 'break');
  out.splice(at < 0 ? out.length : at, 0, ...add);
  return out;
}
