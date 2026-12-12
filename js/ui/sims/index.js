// The physics simulations a lesson (or, later, the AI tutor) can place with a block:
//   { type: 'sim', kind: 'incline-race', params: { angle: 30 }, try: 'Make the ramp steeper…' }
// Each entry says what the sim shows and which params it takes ([min, max, default, unit]), so a tool that
// writes lessons can pick one and set it up. Sims load on demand (js/ui/sims/*.js).
export const SIMS = {
  'motion-graphs': { title: 'Motion graphs', about: 'A cart with position and velocity graphs drawn as it moves.', params: { x0: [0, 10, 2, 'm'], v0: [-5, 5, 1, 'm/s'], a: [-3, 3, 1, 'm/s²'] }, load: () => import('./motion.js').then((m) => m.motionGraphs) },
  projectile: { title: 'Projectile launcher', about: 'Launch angle, speed and height; path, components, range, max height, time.', params: { v: [5, 30, 20, 'm/s'], angle: [0, 90, 45, '°'], h: [0, 20, 0, 'm'] }, load: () => import('./motion.js').then((m) => m.projectile) },
  circular: { title: 'Circular motion', about: 'Velocity is tangent, net force points to the center; F = mv²/r.', params: { r: [1, 5, 3, 'm'], v: [1, 10, 4, 'm/s'], m: [0.5, 5, 1, 'kg'] }, load: () => import('./motion.js').then((m) => m.circular) },
  'incline-forces': { title: 'Block on a ramp', about: 'Free-body diagram on a ramp; static vs. kinetic friction; slides or stays.', params: { angle: [0, 60, 25, '°'], mus: [0, 1, 0.5, ''], muk: [0, 1, 0.3, ''], m: [1, 10, 2, 'kg'] }, load: () => import('./forces.js').then((m) => m.inclineForces) },
  'incline-race': { title: 'Sliding vs. rolling race', about: 'A frictionless sliding box races a rolling disk, hoop or ball down a ramp.', params: { shape: [['disk', 'hoop', 'sphere'], 'disk'], L: [1, 10, 5, 'm'], angle: [5, 60, 30, '°'] }, load: () => import('./forces.js').then((m) => m.inclineRace) },
  'tip-over': { title: 'Tip it over', about: 'Tilt a block; it falls once its center of mass is past the edge of its base.', params: { tilt: [0, 45, 9, '°'], w: [20, 120, 60, 'cm'], h: [40, 220, 200, 'cm'] }, load: () => import('./forces.js').then((m) => m.tipOver) },
  seesaw: { title: 'Balance the beam', about: 'Two masses on a beam; net torque decides which way it tips.', params: { m1: [1, 10, 4, 'kg'], d1: [0.5, 5, 3, 'm'], m2: [1, 10, 6, 'kg'], d2: [0.5, 5, 2, 'm'] }, load: () => import('./forces.js').then((m) => m.seesaw) },
  'energy-ramp': { title: 'Energy on a track', about: 'Kinetic, potential and thermal energy on a U-shaped track, with optional friction.', params: { h: [0.5, 3.5, 3, 'm'], friction: [0, 0.3, 0, ''] }, load: () => import('./energy.js').then((m) => m.energyRamp) },
  'collision-carts': { title: 'Colliding carts', about: 'Elastic, partly elastic or sticking collisions; momentum and kinetic energy before and after.', params: { kind: [['elastic', 'partly', 'stick'], 'elastic'], m1: [0.5, 5, 1, 'kg'], v1: [-4, 4, 3, 'm/s'], m2: [0.5, 5, 2, 'kg'], v2: [-4, 4, 0, 'm/s'] }, load: () => import('./energy.js').then((m) => m.collisionCarts) },
  'spring-shm': { title: 'Mass on a spring', about: 'Simple harmonic motion: position graph, energy bars, T = 2π√(m/k).', params: { m: [0.5, 5, 1, 'kg'], k: [5, 100, 40, 'N/m'], A: [0.1, 0.5, 0.3, 'm'] }, load: () => import('./energy.js').then((m) => m.springShm) },
  pendulum: { title: 'Pendulum', about: 'Measured period vs. the small-angle formula; Earth, Moon or Jupiter gravity.', params: { L: [0.2, 2.5, 1, 'm'], angle: [5, 80, 20, '°'] }, load: () => import('./energy.js').then((m) => m.pendulum) },
  buoyancy: { title: 'Float or sink', about: 'Object and fluid density decide floating; buoyant force vs. weight.', params: { rho: [100, 3000, 600, 'kg/m³'], V: [1, 8, 4, 'L'] }, load: () => import('./energy.js').then((m) => m.buoyancy) },
  circuit: { title: 'Series and parallel', about: 'Two bulbs and a battery; current, power and brightness in series or parallel.', params: { mode: [['series', 'parallel'], 'series'], V: [1.5, 12, 6, 'V'], R1: [1, 20, 6, 'Ω'], R2: [1, 20, 6, 'Ω'] }, load: () => import('./em.js').then((m) => m.circuit) },
  charges: { title: 'Charges and fields', about: 'Two point charges: Coulomb force on each and the field around them.', params: { q1: [-5, 5, 3, 'μC'], q2: [-5, 5, -2, 'μC'], r: [0.1, 1, 0.4, 'm'] }, load: () => import('./em.js').then((m) => m.charges) },
  induction: { title: 'Charging by induction', about: 'Bring a charged rod near a sphere, ground it, and remove them in either order; net charge and potential at each step; metal or insulator.', params: { rod: [['negative', 'positive'], 'negative'], material: [['metal', 'insulator'], 'metal'] }, load: () => import('./electro.js').then((m) => m.inductionSim) },
  'charge-share': { title: 'Sharing charge by touch', about: 'Three identical metal spheres; touch any two and they split their total charge evenly.', params: { qA: [-12, 12, 8, 'nC'], qB: [-12, 12, -4, 'nC'], qC: [-12, 12, 0, 'nC'] }, load: () => import('./electro.js').then((m) => m.chargeShare) },
  'field-map': { title: 'Field lines and equipotentials', about: 'One to four charges you drag, with field lines, equipotential lines and a test point that reads E and V.', params: { set: [['one', 'opposite', 'alike', 'four'], 'opposite'], show: [['lines', 'equi', 'both'], 'both'] }, load: () => import('./electro.js').then((m) => m.fieldMap) },
  'plate-energy': { title: 'A charge between plates', about: 'A proton, electron or alpha particle let go between charged plates; potential energy turns into kinetic energy.', params: { particle: [['proton', 'electron', 'alpha'], 'proton'], V: [50, 500, 200, 'V'], x0: [0, 2, 0, 'cm'] }, load: () => import('./electro.js').then((m) => m.plateEnergy) },
  'capacitor-lab': { title: 'Capacitor lab', about: 'Change the gap, area and dielectric slab with the battery connected or removed; C, V, Q, E and U.', params: { battery: [['connected', 'removed'], 'connected'], slab: [['yes', 'no'], 'yes'], V: [1.5, 12, 6, 'V'], d: [1, 4, 2, 'mm'], A: [50, 200, 100, 'cm²'], kappa: [1, 8, 3, ''], fill: [0, 100, 0, '%'] }, load: () => import('./electro.js').then((m) => m.capacitorLab) },
  wave: { title: 'A traveling wave', about: 'A wave on a string; v = fλ; a point on the string only moves up and down.', params: { f: [0.5, 3, 1, 'Hz'], v: [0.5, 4, 2, 'm/s'], A: [0.1, 0.8, 0.5, 'm'] }, load: () => import('./em.js').then((m) => m.wave) },
};

/** Mount a sim block into host. Returns a cleanup function (sync), even while the sim is still loading. */
export function mountSim(host, b) {
  const def = SIMS[b.kind];
  if (!def) { host.innerHTML = ''; return () => {}; }
  let stop = null, gone = false;
  host.innerHTML = `<div class="sim-loading">Loading the ${def.title.toLowerCase()} simulation…</div>`;
  def.load().then((fn) => { if (!gone && host.isConnected) stop = fn(host, { ...(b.params || {}), try: b.try || '' }); })
    .catch(() => { host.innerHTML = '<div class="sim-loading">This simulation couldn’t load.</div>'; });
  return () => { gone = true; stop?.(); };
}
