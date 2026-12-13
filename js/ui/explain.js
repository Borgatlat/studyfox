// Makes the parts of a full explanation work (the HTML comes from js/qextra.js): "Next step", "Show all steps", and the
// slider under "See it move", which loads when it is opened. One call per page: const stop = watchExplain(root).
import { openSteps } from '../qextra.js';
import { mountSim } from './sims/index.js';

export function watchExplain(root) {
  const live = new Map(); // open "See it move" section -> cleanup
  const tidy = () => live.forEach((stop, el) => { if (!el.isConnected || !el.open) { stop(); live.delete(el); } });
  const onClick = (e) => {
    tidy();
    const b = e.target.closest('[data-step-next],[data-step-all]');
    if (!b) return;
    const walk = b.closest('[data-walk]'), items = [...walk.querySelectorAll('.qx-steps > li')], shut = items.filter((x) => x.hidden);
    (('stepAll' in b.dataset) ? shut : shut.slice(0, 1)).forEach((x) => { x.hidden = false; });
    openSteps(walk.dataset.walk, items.filter((x) => !x.hidden).length);
    if (items.every((x) => !x.hidden)) { walk.querySelector('.qx-walk-b').hidden = true; walk.querySelector('.qx-check').hidden = false; }
    if (shut[0]) { shut[0].focus({ preventScroll: true }); shut[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  };
  const onToggle = (e) => {
    const el = e.target;
    if (!el.matches?.('[data-see]')) return;
    tidy();
    if (el.open && !live.has(el)) live.set(el, mountSim(el.querySelector('.qx-see-host'), JSON.parse(decodeURIComponent(el.dataset.see))));
  };
  root.addEventListener('click', onClick);
  root.addEventListener('toggle', onToggle, true); // toggle doesn't bubble
  return () => { root.removeEventListener('click', onClick); root.removeEventListener('toggle', onToggle, true); live.forEach((stop) => stop()); live.clear(); };
}
