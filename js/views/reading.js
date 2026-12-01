// SAT Reading: question types and traps (canvas: ReadingCourse, ReadingDrill, ReadingTypes). The canvas page
// runs as it is through js/ui/dc-runtime.js (copied in by tools/build-canvas-pages.mjs); this view adds the
// video for each trap (assets/reading/t<n>, made by video/reading_videos.py) and the ?view= links.
import { mountCanvasPage } from '../ui/dc-runtime.js';
import { subtitledVideo } from '../ui/sub-video.js';

const VIEWS = { types: 'Question types', traps: 'Trap answers', drill: 'Spot the trap' };

export function readingView(main) {
  main.replaceChildren();
  const host = main.appendChild(document.createElement('div'));
  host.className = 'rd-host';
  host.innerHTML = '<p class="hd-empty">Loading…</p>';
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  let stop = null, gone = false;
  // One video per trap; kept playing while the student picks answers (data-keep in the template).
  const fill = (root) => {
    const spot = root.querySelector('.rd-vid[data-keep]');
    if (!spot) return;
    const n = spot.dataset.keep;
    if (spot.querySelector('video')?.dataset.n === n) return;
    const v = subtitledVideo(`assets/reading/t${n}`, `Video: trap ${n}`);
    v.dataset.n = n;
    v.className = 'rd-video';
    spot.replaceChildren(v);
  };
  import('../canvas/reading.js').then((page) => {
    if (gone || !host.isConnected) return;
    stop = mountCanvasPage(host, page, VIEWS[q.get('view')] ? { view: VIEWS[q.get('view')] } : {}, { afterRender: fill });
  });
  return () => { gone = true; stop?.(); };
}
