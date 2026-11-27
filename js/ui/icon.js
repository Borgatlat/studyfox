// The two icon components (docs/STUDYFOX_ICONS.md).
//   sfIcon(name, size, label): StudyFoxIcon. The illustrated set; anything bigger than 20 px or that names a feature.
//   uiIcon(name, size):        UiIcon. Ionicons utility glyphs, 16 or 20 px, currentColor, inside controls only.
// Names are checked by tests/icons.test.js, so a typo fails `npm test` (this stack has no type checker).
import { SF_ICONS, SF_ICON_META } from './sf-icons.js';
import { UI_ICONS } from './ui-icons.js';

export const SF_SIZES = [24, 32, 40, 48, 56, 64];
export const UI_SIZES = [16, 20];
export const SF_NAMES = Object.keys(SF_ICONS);
export const UI_NAMES = Object.keys(UI_ICONS);
export { SF_ICON_META };

const warn = (msg) => { if (typeof console !== 'undefined') console.error(`[icons] ${msg}`); };
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * StudyFoxIcon. Never recolor it or put it on a tinted badge.
 * @param {keyof SF_ICONS} name  One of the 55 names.
 * @param {24|32|40|48|56|64} size
 * @param {string} [label] Only when no visible text next to it says the same thing.
 */
export function sfIcon(name, size = 32, label = '') {
  const icon = SF_ICONS[name];
  if (!icon) { warn(`unknown StudyFox icon "${name}"`); return ''; }
  if (!SF_SIZES.includes(size)) warn(`StudyFox icon size ${size} isn't one of ${SF_SIZES.join(', ')}`);
  const a11y = label ? `role="img" aria-label="${attr(label)}"` : 'aria-hidden="true"';
  return `<svg class="sf-icon" width="${size}" height="${size}" viewBox="${icon[0]}" ${a11y} focusable="false">${icon[1]}</svg>`;
}

/**
 * UiIcon. Decorative by default: put the aria-label on the button it sits in.
 * @param {keyof UI_ICONS} name  An allowed Ionicons glyph.
 * @param {16|20} size
 */
export function uiIcon(name, size = 16) {
  const inner = UI_ICONS[name];
  if (!inner) { warn(`"${name}" isn't an allowed Ionicons glyph`); return ''; }
  if (!UI_SIZES.includes(size)) warn(`UI icon size ${size} isn't 16 or 20`);
  return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" focusable="false">${inner}</svg>`;
}
