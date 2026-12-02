// A small calculator that recomputes the tutor's arithmetic. It only understands numbers and the functions below;
// it never runs text as code.
const FN = {
  sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sind: (x) => Math.sin((x * Math.PI) / 180), cosd: (x) => Math.cos((x * Math.PI) / 180), tand: (x) => Math.tan((x * Math.PI) / 180),
};
const CONST = { pi: Math.PI, e: Math.E };

/** "2*(3+4)^2" -> 98. Throws on anything it doesn't understand. */
export function calc(src) {
  const s = String(src).replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/\s+/g, '');
  if (!s || s.length > 200) throw new Error('empty or too long');
  let i = 0, depth = 0;
  const eat = (c) => s[i] === c && ++i;
  function sum() { let v = product(); for (;;) { if (eat('+')) v += product(); else if (eat('-')) v -= product(); else return v; } }
  function product() { let v = unary(); for (;;) { if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else return v; } }
  function unary() { if (++depth > 100) throw new Error('too deep'); const v = eat('-') ? -unary() : eat('+') ? unary() : power(); depth--; return v; }
  function power() { const b = atom(); return eat('^') ? b ** unary() : b; } // right to left, and -3^2 is -9
  function atom() {
    if (eat('(')) { const v = sum(); if (!eat(')')) throw new Error('missing )'); return v; }
    const n = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
    if (n) { i += n[0].length; return +n[0]; }
    const w = /^[a-z]+/.exec(s.slice(i));
    if (w && Object.hasOwn(FN, w[0])) { i += w[0].length; if (!eat('(')) throw new Error('missing ('); const v = sum(); if (!eat(')')) throw new Error('missing )'); return FN[w[0]](v); }
    if (w && Object.hasOwn(CONST, w[0])) { i += w[0].length; return CONST[w[0]]; }
    throw new Error(`unexpected "${s.slice(i, i + 8)}"`);
  }
  const v = sum();
  if (i !== s.length) throw new Error(`unexpected "${s.slice(i, i + 8)}"`);
  if (!Number.isFinite(v)) throw new Error('not a number');
  return v;
}

/** Same value, allowing rounding (0.5%). Two whole numbers have to match exactly. */
export function matches(got, said) {
  const d = Math.abs(got - said);
  if (Number.isInteger(said) && Math.abs(got - Math.round(got)) < 1e-9) return d < 1e-9;
  return d <= Math.max(1e-9, 0.005 * Math.max(Math.abs(got), Math.abs(said)));
}

/** checks: [{ expression, result }]. Returns { ok: how many matched, bad: [what didn't match] }. */
export function recompute(checks) {
  let ok = 0; const bad = [];
  for (const c of (checks || []).slice(0, 12)) {
    let v;
    try { v = calc(c.expression); } catch { continue; } // can't read it: not counted as checked, and not called wrong
    if (matches(v, c.result)) ok++; else bad.push(`${c.expression} is ${+v.toPrecision(6)}, not ${c.result}`);
  }
  return { ok, bad };
}
