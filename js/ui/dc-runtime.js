// A small runtime for canvas "Design" pages: renders an x-dc template ({{path}} bindings, <sc-for>, <sc-if>,
// <dc-import name="Icon">, onClick/onInput/... handlers) with the page's own Component class, so canvas pages
// can run inside the site as they are. Pages are copied in by tools/build-canvas-pages.mjs.
// Updates patch the existing DOM (no rebuild), so focus, scroll and a slider being dragged are kept.
import { sfIcon, SF_NAMES } from './icon.js';

export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(patch) {
    this.state = { ...this.state, ...(typeof patch === 'function' ? patch(this.state) : patch) };
    if (this.__schedule) this.__schedule();
  }
}

const BOOL = new Set(['disabled', 'checked', 'hidden', 'selected', 'readonly', 'required', 'open', 'multiple']);
const ONE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

function lookup(path, scope) {
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
  if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
  const [head, ...rest] = path.split('.');
  let v;
  for (let s = scope; s; s = s.__up) if (Object.prototype.hasOwnProperty.call(s, head)) { v = s[head]; break; }
  for (const k of rest) v = v == null ? undefined : v[k];
  return v;
}
const interp = (str, scope) => str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); });

function iconNode(node, scope) {
  const kind = interp(node.getAttribute('kind') || '', scope);
  const size = +interp(node.getAttribute('size') || '32', scope) || 32;
  const t = document.createElement('template');
  // Canvas icon sizes are free-form; the site's StudyFox icons come in fixed sizes, so snap to the nearest.
  const snap = [24, 32, 40, 48, 56, 64].reduce((a, b) => (Math.abs(b - size) < Math.abs(a - size) ? b : a));
  t.innerHTML = SF_NAMES.includes(kind) ? sfIcon(kind, snap) : '';
  const svg = t.content.firstElementChild;
  if (svg) { svg.setAttribute('width', size); svg.setAttribute('height', size); }
  return svg ? [svg] : [];
}

// Template node -> real nodes for this scope.
function build(node, scope, refs) {
  if (node.nodeType === 3) return [document.createTextNode(node.data.includes('{{') ? interp(node.data, scope) : node.data)];
  if (node.nodeType !== 1) return [];
  const tag = node.localName;
  const kids = (s) => [...node.childNodes].flatMap((c) => build(c, s, refs));
  if (tag === 'sc-for') {
    const list = lookup((node.getAttribute('list') || '').replace(/^\{\{|\}\}$/g, '').trim(), scope) || [];
    const as = node.getAttribute('as') || 'item';
    return [...list].flatMap((item, i) => kids({ [as]: item, [`${as}Index`]: i, __up: scope }));
  }
  if (tag === 'sc-if') {
    const m = (node.getAttribute('value') || '').match(ONE);
    return m && lookup(m[1], scope) ? kids(scope) : [];
  }
  if (tag === 'dc-import') return node.getAttribute('name') === 'Icon' ? iconNode(node, scope) : [];
  if (tag === 'helmet') return [];
  const el = document.createElementNS(node.namespaceURI, tag);
  for (const { name, value } of node.attributes) {
    if (name.startsWith('hint-')) continue;
    const one = value.match(ONE);
    if (/^on[a-z]/i.test(name) && one) {
      const fn = lookup(one[1], scope);
      if (typeof fn === 'function') (el.__dc ||= {})[name.slice(2).toLowerCase()] = fn;
      continue;
    }
    if (name === 'ref' && one) { const fn = lookup(one[1], scope); if (typeof fn === 'function') refs.push([fn, el]); continue; }
    if (one) {
      const v = lookup(one[1], scope);
      if (BOOL.has(name)) { if (v && v !== 'false') el.setAttribute(name, ''); continue; }
      if (v == null || v === false && !name.startsWith('aria-')) continue;
      el.setAttribute(name, String(v));
    } else el.setAttribute(name, value.includes('{{') ? interp(value, scope) : value);
  }
  if ((tag === 'input' || tag === 'textarea' || tag === 'select') && el.hasAttribute('value')) el.__value = el.getAttribute('value');
  for (const c of kids(scope)) el.appendChild(c);
  return [el];
}

// Event handlers live in el.__dc and are called through one dispatcher per event type.
function wire(el) {
  if (el.nodeType !== 1) return;
  if (el.__dc) for (const ev of Object.keys(el.__dc)) {
    (el.__dcOn ||= new Set());
    if (!el.__dcOn.has(ev)) { el.__dcOn.add(ev); el.addEventListener(ev, (e) => { const f = el.__dc?.[ev]; if (f) f(e); }); }
  }
  if (el.__value != null && el.value !== el.__value) el.value = el.__value;
  for (const c of el.children) wire(c);
}

// Make `from` look like `to`, keeping nodes that didn't change.
function morph(from, to) {
  if (from.nodeType === 3) { if (from.data !== to.data) from.data = to.data; return; }
  // Math the page already typeset (KaTeX fills .tx[data-tex] itself): keep it while the formula is the same.
  if (from.hasAttribute('data-tex') && from.getAttribute('data-tex') === to.getAttribute('data-tex')) return;
  // A spot the host page fills itself (a video player, say): keep it while its key is the same.
  if (from.hasAttribute('data-keep') && from.getAttribute('data-keep') === to.getAttribute('data-keep')) return;
  for (const a of [...from.attributes]) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
  for (const a of to.attributes) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
  from.__dc = to.__dc;
  if (to.__value != null) { from.__value = to.__value; if (from.value !== to.__value && document.activeElement !== from) from.value = to.__value; }
  if (to.__dc) for (const ev of Object.keys(to.__dc)) {
    (from.__dcOn ||= new Set());
    if (!from.__dcOn.has(ev)) { from.__dcOn.add(ev); from.addEventListener(ev, (e) => { const f = from.__dc?.[ev]; if (f) f(e); }); }
  }
  morphKids(from, [...to.childNodes]);
}
function morphKids(parent, next) {
  const cur = [...parent.childNodes];
  next.forEach((n, i) => {
    const c = cur[i];
    if (!c) { parent.appendChild(n); wire(n); return; }
    if (c.nodeType === n.nodeType && (c.nodeType === 3 || (c.localName === n.localName && c.namespaceURI === n.namespaceURI))) morph(c, n);
    else { parent.replaceChild(n, c); wire(n); }
  });
  for (let i = next.length; i < cur.length; i++) cur[i].remove();
}

/**
 * Mount a canvas page. page = { css, html, props, make } from js/canvas/<key>.js.
 * afterRender(host) runs after every render, for parts the site fills in itself ([data-keep] spots).
 * Returns a cleanup function.
 */
export function mountCanvasPage(host, page, propsOverride = {}, { afterRender } = {}) {
  const Component = page.make(DCLogic);
  const inst = new Component({ ...page.props, ...propsOverride });
  const tpl = document.createElement('template');
  tpl.innerHTML = page.html;
  const style = document.createElement('style');
  style.textContent = page.css;
  style.dataset.canvasPage = '';
  document.head.appendChild(style);
  let alive = true, queued = false, first = true;
  const render = () => {
    queued = false;
    if (!alive) return;
    const refs = [];
    const vals = inst.renderVals() || {};
    const nodes = [...tpl.content.childNodes].flatMap((n) => build(n, vals, refs));
    if (first) { host.replaceChildren(...nodes); nodes.forEach(wire); first = false; }
    else morphKids(host, nodes);
    refs.forEach(([fn, el]) => { const real = el.isConnected ? el : null; if (real) fn(real); });
    afterRender?.(host);
  };
  // setState batches: several calls in a row cause one render.
  inst.__schedule = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  render();
  inst.componentDidMount?.();
  return () => { alive = false; try { inst.componentWillUnmount?.(); } catch { /* page already gone */ } style.remove(); };
}
