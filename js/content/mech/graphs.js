// What the height, the slope and the area of every important graph mean, for Mechanics (Units 1 to 6) and E&M (Units 9 to 13): one list for the "Read this graph" boxes in the lessons, the
// table in the lesson "Height, slope or area?", and the tests. A lesson that draws a graph which is not in this list fails
// tests/mech.test.js, so a new kind of graph cannot be added without saying what it means. DOM-free.

/**
 * y, x: the letters on the axes. yn, xn: their names. slope, area: what they mean, in up to two short lines, or null for "no special name".
 * su, au: the unit trick (divide for a slope, multiply for an area). unit: the unit it is first taught in.
 * shape: the small curve in the drawing (see figures-graphs.js). note: one extra sentence under the box. frq: only free-response questions use it.
 * Left out on purpose, because no source we have ever asks for them: friction against normal force, torque against angular acceleration,
 * rotational kinetic energy against angle.
 */
export const GRAPHS = [
  { id: 'x-t', unit: 1, y: 'x', x: 't', yn: 'position', xn: 'time', slope: 'velocity', area: null, su: 'm ÷ s = m/s' },
  { id: 'v-t', unit: 1, y: 'v', x: 't', yn: 'velocity', xn: 'time', slope: 'acceleration', area: 'displacement', su: 'm/s ÷ s = m/s²', au: 'm/s × s = m' },
  { id: 'a-t', unit: 1, y: 'a', x: 't', yn: 'acceleration', xn: 'time', slope: null, area: 'change in\nvelocity', au: 'm/s² × s = m/s' },
  { id: 'a-F', unit: 2, frq: true, shape: 'line', y: 'a', x: 'F', yn: 'acceleration', xn: 'net force', slope: '1 divided by\nthe mass', area: null, su: 'm/s² ÷ N = 1/kg', note: 'Steep means light: a small force already gives a big acceleration.' },
  { id: 'Fs-x', unit: 2, y: 'F', x: 'x', yn: 'spring force', xn: 'stretch', slope: 'spring\nconstant k', area: 'energy\nstored', su: 'N ÷ m = N/m', au: 'N × m = J', shape: 'line', note: 'The energy part is for Unit 3. For now, remember: a steep line is a stiff spring.' },
  { id: 'F-x', unit: 3, y: 'F', x: 'x', yn: 'net force', xn: 'position', slope: null, area: 'change in\nkinetic energy', au: 'N × m = J' },
  { id: 'K-x', unit: 3, y: 'K', x: 'x', yn: 'kinetic energy', xn: 'position', slope: 'net force', area: null, su: 'J ÷ m = N', note: 'This is the same link backward. A flat part means no net force, however high the line is.' },
  { id: 'U-x', unit: 3, y: 'U', x: 'x', yn: 'potential energy', xn: 'position', slope: 'minus\nthe force', area: null, su: 'J ÷ m = N', shape: 'valley' },
  { id: 'W-t', unit: 3, y: 'W', x: 't', yn: 'work done so far', xn: 'time', slope: 'power', area: null, su: 'J ÷ s = W' },
  { id: 'P-t', unit: 3, y: 'P', x: 't', yn: 'power', xn: 'time', slope: null, area: 'work', au: 'W × s = J' },
  { id: 'F-t', unit: 4, y: 'F', x: 't', yn: 'net force', xn: 'time', slope: null, area: 'change in\nmomentum', au: 'N × s = kg·m/s', note: 'The slope only tells how quickly the force changes. It has no special name in this course, so it is a favorite wrong choice.' },
  { id: 'p-t', unit: 4, y: 'p', x: 't', yn: 'momentum', xn: 'time', slope: 'net force', area: null, su: 'kg·m/s ÷ s = N' },
  { id: 'theta-t', unit: 5, y: 'θ', x: 't', yn: 'angle', xn: 'time', slope: 'angular\nvelocity', area: null, su: 'rad ÷ s = rad/s' },
  { id: 'omega-t', unit: 5, y: 'ω', x: 't', yn: 'angular velocity', xn: 'time', slope: 'angular\nacceleration', area: 'angle\nturned', su: 'rad/s ÷ s = rad/s²', au: 'rad/s × s = rad' },
  { id: 'alpha-t', unit: 5, y: 'α', x: 't', yn: 'angular acceleration', xn: 'time', slope: null, area: 'change in\nangular velocity', au: 'rad/s² × s = rad/s' },
  { id: 'tau-theta', unit: 6, y: 'τ', x: 'θ', yn: 'net torque', xn: 'angle', slope: null, area: 'change in\nkinetic energy', au: 'N·m × rad = J' },
  { id: 'tau-t', unit: 6, y: 'τ', x: 't', yn: 'net torque', xn: 'time', slope: null, area: 'change in angular\nmomentum', au: 'N·m × s = kg·m²/s' },
  { id: 'L-t', unit: 6, y: 'L', x: 't', yn: 'angular momentum', xn: 'time', slope: 'net torque', area: null, su: 'kg·m²/s ÷ s = N·m' },
  // E&M
  { id: 'E-x', unit: 9, y: 'E', x: 'x', yn: 'electric field', xn: 'position', slope: null, area: 'drop in\npotential', au: 'V/m × m = V', note: 'Along the field the potential goes down, so $\\Delta V$ is minus this area.' },
  { id: 'V-x', unit: 9, y: 'V', x: 'x', yn: 'electric potential', xn: 'position', slope: 'minus the\nelectric field', area: null, su: 'V ÷ m = V/m', shape: 'valley' },
  { id: 'Q-V', unit: 10, y: 'Q', x: 'V', yn: 'charge', xn: 'voltage', slope: 'capacitance', area: 'energy\nstored', su: 'C ÷ V = F', au: 'C × V = J', shape: 'line', note: 'The line starts at zero, so the area is a triangle: $\\frac{1}{2}QV$.' },
  { id: 'V-I', unit: 11, y: 'V', x: 'I', yn: 'voltage', xn: 'current', slope: 'resistance', area: null, su: 'V ÷ A = Ω', shape: 'line' },
  { id: 'I-t', unit: 11, y: 'I', x: 't', yn: 'current', xn: 'time', slope: null, area: 'charge', au: 'A × s = C', shape: 'fall' },
  { id: 'Q-t', unit: 11, y: 'Q', x: 't', yn: 'charge on a capacitor', xn: 'time', slope: 'current', area: null, su: 'C ÷ s = A', shape: 'level' },
  { id: 'flux-t', unit: 13, y: 'Φ', x: 't', yn: 'magnetic flux', xn: 'time', slope: 'minus the\ninduced emf', area: null, su: 'Wb ÷ s = V' },
];
export const graphOf = (id) => GRAPHS.find((g) => g.id === id);
const flat = (s) => s.replace('\n', ' ');

/** A "Read this graph" box for a lesson: three small drawings, and the units under them. */
export function graphBox(id) {
  const g = graphOf(id);
  const says = [`The height is the ${g.yn}`, g.slope ? `the slope is the ${flat(g.slope)}`.replace('the minus', 'minus').replace('the 1 ', '1 ') : 'the slope has no special name', g.area ? `the area is the ${flat(g.area)}` : 'the area has no special name'].join(', ');
  const caption = [g.su && `Slope: ${g.su}.`, g.au && `Area: ${g.au}.`, g.note].filter(Boolean).join(' ');
  return { type: 'figure', graph: id, figure: { kind: 'readgraph', params: { id, tall: 168 }, alt: `Read this graph: ${g.yn} against ${g.xn}. ${says}.` }, caption };
}

/** The table of one or more units as HTML, for the lesson that puts everything together. */
export const graphTable = (units) => `<table class="data"><thead><tr><th>Graph</th><th>Slope</th><th>Area</th></tr></thead><tbody>${GRAPHS.filter((g) => units.includes(g.unit))
  .map((g) => `<tr><td>${g.yn[0].toUpperCase() + g.yn.slice(1)} <b>${g.y}</b> against ${g.xn} <b>${g.x}</b></td><td>${g.slope ? flat(g.slope) : '–'}</td><td>${g.area ? flat(g.area) : '–'}</td></tr>`).join('')}</tbody></table>`;

/** Graph questions from every unit, for the quiz "Graphs only" (js/content/quizzes.js). Lesson 21 has the rest. */
export const GRAPH_QUESTIONS = ['mech-l1-area', 'mech-l1-flatspot', 'mech-l1-chute', 'mech-l8-graph', 'mech-l9-pads', 'mech-l9-points', 'mech-l10-power', 'mech-l11-triangle', 'mech-l11-compare', 'mech-l11-slope', 'mech-l13-graphs', 'mech-l13-grow', 'mech-l17-graph', 'mech-l18-push'];
