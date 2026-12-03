// Checks typed answers on mock exams: numbers ("2 ± √5", "7.3 m", "x = 2, 3") and expressions that may be written in
// another form ("2(x+1)" for "2x+2"). Used by the page and by netlify/functions/mock.mjs. It never runs text as code.
const FN = { sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan };
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };

const tidy = (s) => String(s ?? '').replace(/[−–—]/g, '-').replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUP[c]).join('')})`)
  .replace(/√\s*(\d+\.?\d*|[a-z])/gi, 'sqrt($1)').replace(/√/g, 'sqrt').replace(/\*\*/g, '^').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').replace(/\^\((-?\d+)\)/g, '^$1').trim();

/** Value of an expression. vars: { x: 2 }. "2x(x+1)" multiplies. Throws on anything it doesn't understand. */
export function evaluate(src, vars = {}) {
  const s = tidy(src).replace(/\s+/g, '');
  if (!s || s.length > 200) throw new Error('empty or too long');
  let i = 0, depth = 0;
  const eat = (c) => s[i] === c && ++i;
  const sum = () => { let v = product(); for (;;) { if (eat('+')) v += product(); else if (eat('-')) v -= product(); else return v; } };
  const product = () => {
    let v = unary();
    for (;;) { if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else if (i < s.length && /[a-z(]/i.test(s[i])) v *= power(); else return v; }
  };
  const unary = () => { if (++depth > 100) throw new Error('too deep'); const v = eat('-') ? -unary() : eat('+') ? unary() : power(); depth--; return v; };
  const power = () => { const b = atom(); return eat('^') ? b ** unary() : b; };
  const paren = () => { const v = sum(); if (!eat(')')) throw new Error('missing )'); return v; };
  function atom() {
    if (eat('(')) return paren();
    const n = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (n) { i += n[0].length; return +n[0]; }
    const f = /^(sqrt|abs|ln|log|exp|asin|acos|atan|sin|cos|tan)\(/.exec(s.slice(i).toLowerCase());
    if (f) { i += f[0].length; return FN[f[1]](paren()); }
    if (s.slice(i, i + 2) === 'pi') { i += 2; return Math.PI; }
    if (/[a-z]/i.test(s[i] || '')) { const c = s[i++]; if (Object.hasOwn(vars, c)) return vars[c]; if (c === 'e') return Math.E; }
    throw new Error('unexpected');
  }
  const v = sum();
  if (i !== s.length) throw new Error('unexpected');
  return v;
}

const close = (a, b, tol) => Math.abs(a - b) <= Math.max(1e-9, tol * Math.max(Math.abs(a), Math.abs(b)));

/** "x = 2 or x = -3" -> [2, -3]; "2 ± √5" -> two numbers; "7.3 m" with units "m" -> [7.3]. null when it can't be read. */
export function readNumbers(text, units = '') {
  let s = tidy(text).replace(/\+\s*\/?\s*-(?=\s*(sqrt|\d|\())/g, (m) => (/\//.test(m) ? '±' : m));
  if (units) { const u = tidy(units).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); s = s.replace(new RegExp(`(?<![a-z])${u}(?![a-z])`, 'gi'), ' '); }
  s = s.replace(/^[([{]\s*(.*,.*)[)\]}]$/, '$1').replace(/°|degrees/gi, '');
  const parts = s.split(/\s*(?:,|;|\bor\b|\band\b)\s*/i).map((p) => p.replace(/^\s*[a-z]\w?\s*(?:\([a-z0-9.]+\))?\s*(?:=|≈)\s*/i, '').replace(/^(about|approximately|≈)\s*/i, '').trim()).filter(Boolean);
  try {
    const out = parts.flatMap((p) => (p.includes('±') ? ['+', '-'].map((x) => evaluate(p.replace('±', x))) : [evaluate(p)]));
    return out.length && out.every(Number.isFinite) ? out : null;
  } catch { return null; }
}

/** Same numbers, in any order unless they're a point. Allows 1% for rounded decimals. A whole number has
 *  to be exact, or within 0.5% if the student typed a decimal (19.98 for 20). */
export function sameNumbers(got, want, ordered = false) {
  if (!got || got.length !== want.length) return false;
  const ok = (a, b) => (Number.isInteger(b) ? close(a, b, Number.isInteger(a) ? 1e-6 : 0.005) : close(a, b, 0.01));
  if (ordered) return got.every((a, i) => ok(a, want[i]));
  const left = [...want];
  return got.every((a) => { const i = left.findIndex((b) => ok(a, b)); if (i < 0) return false; left.splice(i, 1); return true; });
}

const side = (s) => { const t = tidy(s); const m = /^\s*[a-z]\w?(?:\([a-z]\))?'?\s*=(.*)$/i.exec(t); return m ? m[1] : t; };
/** Two expressions with the same value at several test points, so "2(x+1)" matches "2x+2". */
export function sameExpression(a, b) {
  const names = [...new Set((side(b).replace(/sqrt|abs|ln|log|exp|asin|acos|atan|sin|cos|tan|pi/gi, '').match(/[a-z]/gi) || []))];
  let used = 0;
  for (let k = 0; k < 8; k++) {
    const v = Object.fromEntries(names.map((n, i) => [n, 0.37 + k * 0.83 + i * 1.29]));
    let x, y;
    try { x = evaluate(side(a), v); y = evaluate(side(b), v); } catch { return false; }
    if (!Number.isFinite(x) && !Number.isFinite(y)) continue;
    if (!close(x, y, 1e-6)) return false;
    used++;
  }
  return used >= 3;
}

const ANY = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((c, i) => [c, 1.1 + i / 7]));
const readable = (s) => { try { evaluate(side(s), ANY); return true; } catch { return false; } };
/** true, false, or null when it can't be read or graded here, so the student compares it themself. */
export function checkTyped(q, text) {
  if (!String(text ?? '').trim()) return q.grade === 'self' ? null : false;
  if (q.grade === 'number') { const n = readNumbers(text, q.units); return n ? sameNumbers(n, q.values, !!q.ordered) : null; }
  if (q.grade === 'expression') return sameExpression(text, q.expression) || (readable(text) ? false : null);
  return null;
}
