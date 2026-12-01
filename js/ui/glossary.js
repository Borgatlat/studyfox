// Tap-to-define for physics words used in lessons and explanations. The first time a term shows up in a
// section it gets a dotted underline; tapping it shows a short definition (with the formula) and an
// "Ask your fox" button. Turned on for physics pages in js/app.js.
import { tex, esc } from '../util.js';

export const GLOSSARY = {
  'parallel-axis theorem': ['If you know the rotational inertia $I_{cm}$ about an axis through the center of mass, then about any parallel axis a distance $d$ away, $I = I_{cm} + Md^2$. It only works starting from the center-of-mass axis, and $I$ is always smallest there.', 'parallel[- ]axis theorem'],
  'rotational inertia': ['How hard it is to change something’s spin: $I = \\sum mr^2$. Mass far from the axis counts much more, because of the $r^2$. Also called moment of inertia.', 'rotational inertia|moments? of inertia'],
  'center of mass': ['The average position of an object’s mass, $x_{cm} = \\frac{\\sum m x}{M}$. Gravity acts as if all the weight were there, and a free object’s center of mass moves as if all forces acted on it.', 'centers? of mass'],
  torque: ['The turning effect of a force: $\\tau = rF\\sin\\theta$, the force times its lever arm. Net torque causes angular acceleration, $\\tau_{net} = I\\alpha$.', 'torques?'],
  'lever arm': ['The perpendicular distance from the axis to the line the force acts along. Torque = force × lever arm.', 'lever arms?|moment arms?'],
  'angular momentum': ['Spin momentum: $L = I\\omega$ for a spinning object, or $L = mvr_\\perp$ for a point mass. It stays the same unless an outside torque acts.', 'angular momentum'],
  'angular velocity': ['How fast something spins, in radians per second: $\\omega = \\frac{\\Delta\\theta}{\\Delta t}$. A point at radius $r$ moves at $v = r\\omega$.', 'angular velocity|angular speed'],
  'angular acceleration': ['How fast the spin rate changes: $\\alpha = \\frac{\\Delta\\omega}{\\Delta t}$. A point at radius $r$ has tangential acceleration $a_t = r\\alpha$.', 'angular acceleration'],
  'rolling without slipping': ['The contact point doesn’t skid, so the center moves exactly one circumference per turn: $v = R\\omega$ and $a = R\\alpha$.', 'rolling without slipping|rolls without slipping'],
  impulse: ['A force over a time: $J = F\\Delta t$, the area under a force–time graph. Impulse equals the change in momentum, $J = \\Delta p$.', 'impulses?'],
  momentum: ['Mass times velocity, $p = mv$, a vector. The total momentum of a system stays the same unless an outside force acts.', 'linear momentum|momentum'],
  'elastic collision': ['A collision where kinetic energy is kept (and momentum too). Objects bounce apart without any energy turning into heat or sound.', 'elastic collisions?'],
  'inelastic collision': ['A collision where some kinetic energy turns into heat, sound or bending. Momentum is still kept. “Perfectly inelastic” means they stick together.', 'perfectly inelastic collisions?|inelastic collisions?'],
  'normal force': ['The push a surface gives, straight out of the surface. It’s only as big as it needs to be; on a ramp it’s $mg\\cos\\theta$, not $mg$.', 'normal forces?'],
  'static friction': ['Friction that keeps surfaces from sliding. It matches the pull up to a limit: $f_s \\le \\mu_s N$.', 'static friction'],
  'kinetic friction': ['Friction on surfaces that are sliding: $f_k = \\mu_k N$, opposite the sliding direction. Usually a bit less than the most static friction can give.', 'kinetic friction'],
  'net force': ['All the forces added as vectors. Newton’s second law: $F_{net} = ma$.', 'net forces?'],
  'free-body diagram': ['A sketch of one object with every force on it drawn as an arrow from the object. Only forces on that object, from other things.', 'free[- ]body diagrams?'],
  centripetal: ['“Center-seeking.” Moving in a circle needs a net force toward the center, $F = \\frac{mv^2}{r}$. It’s not a new kind of force: tension, gravity, friction or the normal force supplies it.', 'centripetal (?:force|acceleration)'],
  'simple harmonic motion': ['Back-and-forth motion where the restoring force is proportional to the displacement, $F = -kx$. The period doesn’t depend on the amplitude: $T = 2\\pi\\sqrt{m/k}$ for a spring.', 'simple harmonic motion|SHM'],
  'spring constant': ['How stiff a spring is: the force per meter of stretch in Hooke’s law, $F = -kx$, in N/m.', 'spring constants?'],
  'buoyant force': ['The upward push from a fluid, equal to the weight of the fluid the object pushes aside: $F_b = \\rho_{fluid} V_{sub} g$ (Archimedes’ principle).', 'buoyant forces?|buoyancy'],
  'kinetic energy': ['Energy of motion: $K = \\frac12 mv^2$, plus $\\frac12 I\\omega^2$ if it spins.', 'kinetic energy'],
  'potential energy': ['Stored energy from position: $U = mgh$ near Earth, $U = \\frac12 kx^2$ in a spring.', 'potential energy'],
  'work-energy theorem': ['The net work done on an object equals its change in kinetic energy: $W_{net} = \\Delta K$.', 'work[- ]energy theorem'],
  'conservation of energy': ['The total energy of a closed system stays the same; it only changes form (kinetic, potential, thermal). Friction moves mechanical energy into heat.', 'conservation of (?:mechanical )?energy'],
};

const SKIP = 'button, a, svg, code, pre, input, textarea, select, .katex, .gl-term, .ft-chat, .sim-stage, script, style';
const ORDER = Object.entries(GLOSSARY).sort((a, b) => b[0].length - a[0].length); // longer terms first
const RE = new RegExp(`\\b(${ORDER.map(([, [, re]]) => re).join('|')})\\b`, 'i');
const keyFor = (text) => ORDER.find(([, [, re]]) => new RegExp(`^(?:${re})$`, 'i').test(text))?.[0];

/** Mark glossary terms inside root (first use per paragraph). Safe to call again; marked text is skipped. */
export function glossarize(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.data.length > 4 && !n.parentElement?.closest(SKIP) && RE.test(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    // Once per section (a lesson part, a question, an explanation), so the page isn't covered in underlines.
    const block = n.parentElement.closest('section, article, details, figure, aside, form, .lb, .lb-question, .ex, .card') || root;
    const m = n.data.match(RE);
    if (!m) continue;
    const key = keyFor(m[1]);
    if (!key || block.querySelector(`.gl-term[data-term="${CSS.escape(key)}"]`) || block.querySelectorAll('.gl-term').length >= 3) continue;
    const after = n.splitText(m.index), rest = after.splitText(m[1].length);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gl-term'; b.dataset.term = key; b.textContent = after.data;
    b.setAttribute('aria-label', `${after.data}: show what it means`);
    after.replaceWith(b);
    void rest;
  }
}

let pop = null;
function closePop() { pop?.remove(); pop = null; }
document.addEventListener('click', (e) => {
  const t = e.target.closest('.gl-term');
  if (!t) { if (pop && (!e.target.closest('.gl-pop') || e.target.closest('[data-fox]'))) setTimeout(closePop); return; }
  e.preventDefault(); e.stopPropagation();
  closePop();
  const key = t.dataset.term, [def] = GLOSSARY[key];
  pop = document.createElement('div');
  pop.className = 'gl-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', key);
  pop.innerHTML = `<b>${esc(key[0].toUpperCase() + key.slice(1))}</b><p>${tex(def)}</p>
    <button type="button" class="ft-ask sm" data-fox="${esc(JSON.stringify({ page: document.title }))}" data-fox-ask="${esc(`Explain the ${key} with a short example, and give me one quick question to check I get it.`)}">Ask your fox for an example</button>`;
  document.body.appendChild(pop);
  const r = t.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
  pop.style.width = `${w}px`;
  pop.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left))}px`;
  pop.style.top = `${r.bottom + 8 + scrollY}px`;
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
addEventListener('hashchange', closePop);

/** Keep marking terms as the page changes (lessons re-render as you go). Returns a stop function. */
export function watchGlossary(root) {
  let timer = 0;
  const run = () => { timer = 0; try { glossarize(root); } catch { /* page changed under us */ } };
  const mo = new MutationObserver(() => { if (!timer) timer = setTimeout(run, 400); });
  mo.observe(root, { childList: true, subtree: true });
  run();
  return () => { mo.disconnect(); clearTimeout(timer); };
}
