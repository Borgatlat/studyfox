// Website only. Old icon names -> the new icon system (docs/STUDYFOX_ICONS.md, inventory in docs/REDESIGN_NOTES.md).
// icon(name) and sticker(name) keep their names so every page switched at once; each old name now draws its
// StudyFox icon (sfIcon) or Ionicons glyph (uiIcon). Where one old name means different things in different
// places, the call site uses sfIcon/uiIcon directly instead. tests/icons.test.js checks every mapping.
import { sfIcon, uiIcon } from './icon.js';
// js/icons.js (the old line icons) stays as it was: the phone app (mobile/) still draws with it.

/** Old name -> Ionicons utility glyph (controls only, 16 or 20 px). */
export const TO_UI = {
  arrow: 'chevron-forward', right: 'chevron-forward', left: 'chevron-back', up: 'chevron-up', down: 'chevron-down',
  x: 'close', check: 'checkmark', plus: 'add', trash: 'trash', edit: 'create', link: 'link', mail: 'mail',
  power: 'log-out', search: 'search', shuffle: 'shuffle', swap: 'swap-horizontal', star: 'star', expand: 'expand',
  grip: 'reorder-three', pause: 'pause', timer: 'timer', bookmark: 'bookmark', highlighter: 'brush', home: 'home',
  ruler: 'document-text', calculator: 'calculator', menu: 'menu', instagram: 'logo-instagram', tiktok: 'logo-tiktok',
};

/** Old name -> StudyFox icon (features, subjects, anything that names a thing). */
export const TO_SF = {
  news: 'news', megaphone: 'news', bell: 'bell', shield: 'privacy', heart: 'donate', coins: 'donate',
  flame: 'streak', bolt: 'speed', stopwatch: 'speed', clipboard: 'test', chart: 'progress', cards: 'flashcards',
  brain: 'tutor', tip: 'tutor', book: 'courses', grid: 'courses', integral: 'calculus', puzzle: 'flashcards',
  trophy: 'race', target: 'progress', users: 'invite', students: 'invite', student: 'profile', globe: 'language',
  upload: 'share', contrast: 'settings', ap: 'ap', sat: 'sat', act: 'sat', triangle: 'area', dna: 'biology',
  flask: 'chemistry', landmark: 'capitol', scale: 'capitol', code: 'code', leaf: 'environment', map: 'map',
  music: 'pen', palette: 'pen', scroll: 'scroll', calendar: 'calendar', bank: 'bank', mockexam: 'mockexam', mistakes: 'mistakes',
};

/** Course id -> StudyFox subject icon. Arts and music use `pen` until they're drawn (REDESIGN_NOTES, Icons to draw). */
export const COURSE_SF = {
  'algebra-1': 'precalc', geometry: 'area', precalc: 'precalc', calculus: 'calculus', statistics: 'statistics',
  'ap-precalc': 'precalc', 'ap-calc-bc': 'calculus', 'sat-math-algebra': 'sat', 'sat-math-data-geo': 'sat',
  'act-math': 'sat', desmos: 'desmos', biology: 'biology', chemistry: 'chemistry', physics: 'physics',
  'ap-bio': 'biology', 'ap-chem': 'chemistry', 'ap-enviro': 'environment', 'ap-physics-1': 'physics',
  'ap-physics-2': 'physics', 'ap-physics-c-mech': 'physics', 'ap-physics-c-em': 'physics', 'act-science': 'sat',
  'essay-writing': 'pen', 'ap-lang': 'pen', 'ap-lit': 'books', 'ap-seminar': 'books', grammar: 'pen',
  'act-english': 'sat', 'act-reading': 'sat', 'sat-rw': 'sat', history: 'scroll', apush: 'scroll',
  'ap-world': 'globe', 'ap-euro': 'castle', 'ap-afam': 'scroll', 'ap-gov': 'capitol', 'ap-comp-gov': 'capitol',
  'ap-macro': 'coins', 'ap-micro': 'market', 'ap-psych': 'brain', 'ap-hug': 'map', 'ap-csa': 'code',
  'ap-csp': 'code', 'ap-art-history': 'pen', 'ap-music-theory': 'pen', 'ap-art-design': 'pen',
  'ap-world-languages': 'language', 'how-to-learn': 'brain', 'test-strategy': 'test',
};

// Social platforms the new sets don't cover yet ([CHECK] in REDESIGN_NOTES): the old line drawings stay.
const LEGACY = {
  linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/>',
  'x-social': '<path d="M4.5 4.5l15 15M19.5 4.5l-15 15"/>',
  threads: '<path d="M16.5 10.5c-.6-3-2.6-4.5-5-4.5-3.3 0-5.5 2.6-5.5 6s2.2 6 5.5 6c2.6 0 4.5-1.5 4.5-3.6 0-2-1.7-3.2-4-3.2-1.8 0-3 .9-3 2.1 0 1.1 1 1.9 2.3 1.9 2.2 0 3.4-1.7 3.4-4.7"/>',
  discord: '<path d="M7 7.5c3.2-1.3 6.8-1.3 10 0l2 9.5c-1.6 1.3-3.2 2-4.8 2.3l-.9-1.6M7 7.5L5 17c1.6 1.3 3.2 2 4.8 2.3l.9-1.6M8 16c2.6 1 5.4 1 8 0"/><circle cx="9.5" cy="12.5" r="1" fill="currentColor"/><circle cx="14.5" cy="12.5" r="1" fill="currentColor"/>',
};

/** Every old icon name (the admin console's course icon picker lists these). */
export const ICON_NAMES = [...Object.keys(TO_UI), ...Object.keys(TO_SF), ...Object.keys(LEGACY)];

/** Icon name for a course: its own subject icon if mapped, else the icon picked in the admin console. */
export const courseIcon = (c) => (c && COURSE_SF[c.id] ? c.id : c?.icon || 'book');

const addCls = (svg, cls) => (cls ? svg.replace(/class="([^"]+)"/, `class="$1 ${cls}"`) : svg);

/**
 * @param {string} name An old icon name or a course id.
 * @param {{ fill?: boolean, cls?: string, size?: number }} [o] `fill` fills an outline glyph (starred, marked).
 *   `size`: 16 or 20 for glyphs (default 16), 24 to 64 for StudyFox icons (default 24).
 */
export function icon(name, { fill = false, cls = '', size } = {}) {
  if (TO_UI[name]) return addCls(uiIcon(TO_UI[name], size === 20 ? 20 : 16), [fill && 'is-filled', cls].filter(Boolean).join(' '));
  const sf = COURSE_SF[name] || TO_SF[name];
  if (sf) return addCls(sfIcon(sf, size && size >= 24 ? size : 24), cls);
  if (LEGACY[name]) return `<svg class="ui-icon ${cls}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LEGACY[name]}</svg>`;
  return '';
}

/** Old large illustrations -> StudyFox icons at 64 px. Trophy and medal use the closest icon until they're drawn. */
export const STICKER_SF = { trophy: 'race', medal: 'correct', puzzle: 'flashcards', stopwatch: 'speed', party: 'correct', target: 'progress', cards: 'flashcards', magnifier: 'search', mailbox: 'contact', book: 'courses' };
export function sticker(name) {
  return addCls(sfIcon(STICKER_SF[name] || 'fox', 64), 'sticker');
}
