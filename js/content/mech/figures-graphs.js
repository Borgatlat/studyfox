// The "Read this graph" drawing: the same small graph three times, for its height, its slope and its area. What they mean comes from
// graphs.js. Added to the figure kit by figures.js. DOM-free.
import { graphOf, GRAPHS } from './graphs.js';

export function graphKinds({ label, line, dash, r1 }) {
  const sym = { symbol: true };
  const SHAPES = { rise: (u) => 0.2 + 0.72 * u ** 1.7, line: (u) => 0.92 * u, valley: (u) => 0.16 + 2.6 * (u - 0.42) ** 2, fall: (u) => 0.94 * Math.exp(-2 * u), level: (u) => 0.94 * (1 - Math.exp(-2.6 * u)) };

  /** id: a graph of graphs.js; only: 'height' | 'slope' | 'area' draws just that one, bigger. */
  function readgraph(p) {
    const g = graphOf(p.id) || GRAPHS[1], f = SHAPES[g.shape || 'rise'];
    const all = [['height', g.yn.replace(/^(angular|potential|kinetic|net|spring|electric|magnetic) /, '$1\n').replace(/^work done /, 'work done\n').replace(' on a capacitor', '\non a capacitor')], ['slope', g.slope], ['area', g.area]], show = p.only ? all.filter((q) => q[0] === p.only) : all, w = 320 / show.length;
    return show.map(([what, means], i) => {
      const x0 = i * w + 20, x1 = (i + 1) * w - 14, T = 40, B = 118, X = (u) => x0 + u * (x1 - x0), Y = (v) => B - v * (B - T), at = 0.68, off = means ? '' : ' opacity=".38"';
      const pts = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, k) => { const u = a + ((b - a) * k) / n; return `${r1(X(u))},${r1(Y(f(u)))}`; });
      let s = `<g${off}>` + line(x0, T - 8, x0, B, 1.5) + line(x0, B, x1 + 4, B, 1.5) + label(x0 - 9, T + 2, g.y, { size: 12, italic: true, ...sym }) + label(x1, B + 14, g.x, { size: 12, italic: true, ...sym });
      if (what === 'area' && means) s += `<path d="M${r1(X(0))},${B} L${pts(0, at).join(' L')} L${r1(X(at))},${B} Z" class="qf-acc3" fill="currentColor" opacity=".32"/>`;
      s += `<path d="M${pts(0, 1).join(' L')}" fill="none" class="qf-acc" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`;
      if (what === 'height') s += dash(X(at), B, X(at), Y(f(at))) + dash(x0, Y(f(at)), X(at), Y(f(at)));
      // On a straight graph a touching line would lie on top of it, so show rise and run instead.
      if (what === 'slope' && means && g.shape === 'line') s += `<g class="qf-pos">${line(X(0.3), Y(f(0.3)), X(0.8), Y(f(0.3)), 2.4)}${line(X(0.8), Y(f(0.3)), X(0.8), Y(f(0.8)), 2.4)}</g>`;
      else if (what === 'slope' && means) { const m = (f(at + 1e-4) - f(at - 1e-4)) / 2e-4, a = at - 0.36, b = at + 0.3, y = (u) => f(at) + m * (u - at); s += `<g class="qf-pos">${line(X(a), Y(y(a)), X(b), Y(y(b)), 2.4)}</g>`; }
      if (what === 'height' || (what === 'slope' && g.shape !== 'line')) s += `<circle cx="${r1(X(at))}" cy="${r1(Y(f(at)))}" r="3.8" fill="currentColor"/>`;
      s += '</g>' + label(x0 + (x1 - x0) / 2, 18, what, { size: 13, weight: 650, ...sym });
      const t = (means || 'no special\nname').split('\n');
      return s + t.map((q, k) => label(x0 + (x1 - x0) / 2, 148 + k * 15, q, { size: 11.5, weight: means ? 600 : 400, ...sym })).join('');
    }).join('');
  }
  return { readgraph };
}
