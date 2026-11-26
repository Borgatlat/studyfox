// Button: the pill with the sliding arrow. Same markup for links and buttons.
const ARROW = '<span class="go-arr" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M2.5 8H13M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

/**
 * @param {string} label  Text (already escaped).
 * @param {object} o      href (link) or type (button); tone: 'ink' | 'green' | 'white' | 'ghost'; size: 'lg'; id; attrs.
 */
export function goBtn(label, o = {}) {
  const cls = ['go', o.tone && o.tone !== 'ink' ? o.tone : '', o.size === 'lg' ? 'lg' : '', o.cls || ''].filter(Boolean).join(' ');
  const id = o.id ? ` id="${o.id}"` : '';
  const extra = o.attrs ? ` ${o.attrs}` : '';
  return o.href != null
    ? `<a class="${cls}" href="${o.href}"${id}${extra}><span class="go-l">${label}</span>${ARROW}</a>`
    : `<button class="${cls}" type="${o.type || 'button'}"${id}${extra}><span class="go-l">${label}</span>${ARROW}</button>`;
}

export const arrowIcon = (w = 16) => `<svg width="${w}" height="${w}" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8H13M8.5 3.5 13 8l-4.5 4.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
