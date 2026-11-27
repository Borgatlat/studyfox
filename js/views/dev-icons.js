// /dev/icons: both icon sets for review (docs/STUDYFOX_ICONS.md, section 6). Development only.
import { sfIcon, uiIcon, SF_ICON_META, UI_NAMES } from '../ui/icon.js';

const GROUPS = [['features', 'Features'], ['app', 'App'], ['subjects', 'Subjects'], ['tools', 'Study tools']];
const TONES = [['gray', 'var(--gray)'], ['ink', 'var(--ink)'], ['green', 'var(--green)']];

export function devIconsView(root) {
  root.innerHTML = `<main class="sf-wrap di">
    <header><h1 class="sf-h3">Icons</h1><p class="sf-body">StudyFox's ${SF_ICON_META.length} illustrated icons and the ${UI_NAMES.length} allowed Ionicons utility glyphs. Development only.</p></header>
    ${GROUPS.map(([g, title]) => `<section class="di-sec"><h2>${title}</h2><div class="di-grid">
      ${SF_ICON_META.filter((i) => i.group === g).map((i) => `<figure class="di-card">
        <div class="di-sizes">${sfIcon(i.name, 24)}${sfIcon(i.name, 48)}${sfIcon(i.name, 64)}</div>
        <figcaption><b>${i.label}</b><code>${i.name}</code></figcaption></figure>`).join('')}
    </div></section>`).join('')}
    <section class="di-sec"><h2>Ionicons utility glyphs</h2><p class="sf-small">16 and 20 px, in gray, ink and green. Controls only, never at feature size.</p>
      <div class="di-ui">${UI_NAMES.map((n) => `<div class="di-ui-row"><code>${n}</code>${TONES.map(([, c]) => `<span style="color:${c}">${uiIcon(n, 16)}${uiIcon(n, 20)}</span>`).join('')}</div>`).join('')}</div>
    </section>
  </main>`;
}
