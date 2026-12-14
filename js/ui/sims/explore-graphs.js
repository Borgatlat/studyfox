// Interactive diagram: two graphs that belong together (force and momentum, power and work, ...). The height of the upper graph is the
// slope of the lower one, and the area under the upper graph is how much the lower one has grown. Built on kit.js, like explore.js.
import { C, s, set, fmt, card } from './kit.js';
import { axes, poly, txt } from './explore.js';

/** up: the rate; low: what it adds up to. u: the level axis. Each: [letter, name, unit]. */
export const GRAPH_PAIRS = {
  'x-v': { name: 'x and v', up: ['v', 'velocity', 'm/s'], low: ['x', 'displacement', 'm'], u: ['t', 's'] },
  'v-a': { name: 'v and a', up: ['a', 'acceleration', 'm/s²'], low: ['v', 'velocity', 'm/s'], u: ['t', 's'] },
  'K-F': { name: 'K and F', up: ['F', 'net force', 'N'], low: ['K', 'kinetic energy', 'J'], u: ['x', 'm'] },
  'W-P': { name: 'W and P', up: ['P', 'power', 'W'], low: ['W', 'work', 'J'], u: ['t', 's'] },
  'p-F': { name: 'p and F', up: ['F', 'net force', 'N'], low: ['p', 'momentum', 'kg·m/s'], u: ['t', 's'] },
  'omega-alpha': { name: 'ω and α', up: ['α', 'angular acceleration', 'rad/s²'], low: ['ω', 'angular velocity', 'rad/s'], u: ['t', 's'] },
  'L-tau': { name: 'L and τ', up: ['τ', 'net torque', 'N·m'], low: ['L', 'angular momentum', 'kg·m²/s'], u: ['t', 's'] },
};
/** r: the upper graph; sum: the lower one, starting from zero. The tests add up r in small pieces and compare. */
export const GRAPH_SHAPES = {
  flat: { name: 'Steady', r: () => 2, sum: (u) => 2 * u },
  rise: { name: 'Rising', r: (u) => 0.6 * u, sum: (u) => 0.3 * u * u },
  fall: { name: 'Falling', r: (u) => 3.6 - 0.6 * u, sum: (u) => 3.6 * u - 0.3 * u * u },
  cross: { name: 'Through zero', r: (u) => 3 - u, sum: (u) => 3 * u - (u * u) / 2 },
};

export function graphPair(host, p) {
  const c = card(host, { title: 'Two graphs, one story', label: 'Interactive diagram', viewBox: [0, 0, 360, 372], tryThis: p.try,
    guess: { q: 'The upper graph goes down through zero. What does the lower graph do at that moment?', options: ['It is zero too', 'It is at its highest', 'It is the steepest'], right: 1, do: 'Choose “Through zero” and drag the point to the middle.', after: 'While the upper graph is above zero, the lower one keeps growing. It stops growing right where the upper one reaches zero, so that is its top.' } });
  c.stage.style.maxWidth = '460px'; c.stage.style.margin = '0 auto'; c.stage.style.display = 'block';
  let pair = GRAPH_PAIRS[p.pair] ? p.pair : 'p-F', shape = GRAPH_SHAPES[p.shape] ? p.shape : 'rise';
  const scene = s('g', {}, c.stage);
  const draw = (at) => {
    const P = GRAPH_PAIRS[pair], f = GRAPH_SHAPES[shape], neg = shape === 'cross', r = f.r(at), sum = f.sum(at), [U, uu] = P.u;
    scene.replaceChildren();
    const a = axes(scene, { x: 34, y: 34, w: 290, h: 118, t: [0, 6], v: neg ? [-3, 4] : [0, 4], yl: `${P.up[0]} (${P.up[2]})`, xl: U });
    const b = axes(scene, { x: 34, y: 212, w: 290, h: 136, t: [0, 6], v: [0, neg ? 6 : 12], yl: `${P.low[0]} (${P.low[2]})`, xl: U });
    txt(scene, 324, 22, P.up[1], { size: 14, anchor: 'end', weight: 600 }); txt(scene, 324, 200, P.low[1], { size: 14, anchor: 'end', weight: 600 });
    // The area, in two parts when the graph goes below zero.
    const part = (from, to, fill) => to > from && s('path', { d: `M${a.X(from)},${a.Y(0)} ${poly(f.r, from, to, a.X, a.Y).replace('M', 'L')} L${a.X(to)},${a.Y(0)} Z`, fill, opacity: 0.28 }, scene);
    part(0, neg ? Math.min(at, 3) : at, C.orange); if (neg) part(3, at, C.red);
    s('line', { x1: a.X(at), y1: a.Y(Math.max(r, 0)), x2: b.X(at), y2: b.Y(0), stroke: C.line, 'stroke-width': 1.5, 'stroke-dasharray': '4 5' }, scene);
    s('path', { d: poly(f.r, 0, 6, a.X, a.Y), fill: 'none', stroke: C.blue, 'stroke-width': 3.2 }, scene);
    s('path', { d: poly(f.sum, 0, 6, b.X, b.Y), fill: 'none', stroke: C.blue, 'stroke-width': 3.2 }, scene);
    if (Math.abs(r) > 1e-9) s('line', { x1: a.X(at), y1: a.Y(0), x2: a.X(at), y2: a.Y(r), stroke: C.green, 'stroke-width': 4, 'stroke-linecap': 'round' }, scene);
    if (sum > 1e-9) s('line', { x1: b.X(at), y1: b.Y(0), x2: b.X(at), y2: b.Y(sum), stroke: C.orange, 'stroke-width': 4, 'stroke-linecap': 'round' }, scene);
    // The touching line, cut off so that it stays inside the lower graph.
    const top = neg ? 6 : 12, ends = [-1, 1].map((dir) => { let d = 1.3; if (r) { const room = dir * r > 0 ? (top - sum) / Math.abs(r) : sum / Math.abs(r); d = Math.min(d, room); } return Math.max(0, Math.min(6, at + dir * d)); });
    s('line', { x1: b.X(ends[0]), y1: b.Y(sum + r * (ends[0] - at)), x2: b.X(ends[1]), y2: b.Y(sum + r * (ends[1] - at)), stroke: C.green, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, scene);
    s('circle', { cx: a.X(at), cy: a.Y(r), r: 6, fill: C.ink }, scene); s('circle', { cx: b.X(at), cy: b.Y(sum), r: 6, fill: C.ink }, scene);
    const z = Math.abs(r) < 1e-6;
    c.readouts([[`Height above = slope below`, `${fmt(z ? 0 : r, 1)} <small>${P.up[2]}</small>`, C.green], [`Area above = height below`, `${fmt(sum, 1)} <small>${P.low[2]}</small>`, C.orange]]);
    if (z) c.status(shape === 'cross' ? `The ${P.low[1]} is at its highest` : `The ${P.low[1]} does not change here`, `The ${P.up[1]} is zero, so the lower graph is flat.`, 'ok');
    else if (r < 0) c.status(`The ${P.low[1]} is shrinking`, `The ${P.up[1]} is below zero. The red area is taken away.`, 'warn');
    else c.status(`The ${P.low[1]} is growing`, shape === 'flat' ? 'The upper graph is level, so the lower one is a straight line.' : shape === 'rise' ? 'The upper graph gets higher, so the lower one gets steeper.' : 'The upper graph gets lower, so the lower one gets flatter. But it still grows.', 'ok');
  };
  const pos = c.slider('Move the point', { min: 0, max: 6, step: 0.1, value: p.u ?? 2 }, draw);
  c.choice('Shape of the upper graph', Object.entries(GRAPH_SHAPES).map(([k, v]) => [k, v.name]), shape, (v) => { shape = v; draw(pos.value); });
  c.choice('Which two graphs', Object.entries(GRAPH_PAIRS).map(([k, v]) => [k, v.name]), pair, (v) => { pair = v; draw(pos.value); });
  set(c.stage, { 'aria-label': 'Two graphs, one above the other. The height of the upper one is the slope of the lower one.' });
  draw(pos.value);
  return c.destroy;
}
