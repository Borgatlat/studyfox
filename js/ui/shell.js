// Header (signed-out and signed-in variants) and footer, built once and used on every page.
// Focus pages (tests, flashcard study, lessons) hide the header themselves (body.testing).
import { esc } from '../util.js';
import { store } from '../store.js';
import { foxSVG } from '../avatar.js';
import { LANGS } from '../i18n.js';
import { data } from '../data/index.js';
import { goBtn } from './button.js';
import { logoSVG } from './logo.js';
import { STUDYFOX_INSTAGRAM, STUDYFOX_TIKTOK } from '../config.js';

export const NAV = [
  ['/practice', 'SAT &amp; ACT', ['/practice', '/review', '/exams', '/test', '/results', '/party', '/speed', '/hardest', '/formulas', '/calculator']],
  ['/ap', 'AP', ['/ap']],
  ['/learn', 'Courses', ['/learn']],
  ['/flashcards', 'Flashcards', ['/flashcards', '/share']],
  ['/news', 'News', ['/news']],
  ['/about', 'About', ['/about', '/contributors']],
];
const isCurrent = (path, prefixes) => prefixes.some((p) => path === p || path.startsWith(p + '/'));
// The 12 languages in the header menu; the rest are under "More languages" (Settings).
const MENU_LANGS = ['en', 'es', 'zh', 'vi', 'ar', 'fr', 'pt', 'ko', 'hi', 'tl', 'ht', 'ur'];
export const INVITE_GOAL = 3;

const ICON = {
  share: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="flex:none"><path d="M8 10V2.5M5 5.2 8 2.2l3 3M3.5 8.5v4.2c0 .6.4 1 1 1h7c.6 0 1-.4 1-1V8.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  globe: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" style="flex:none"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M2.5 10h15M10 2.5c2.2 2.1 3.2 4.6 3.2 7.5s-1 5.4-3.2 7.5M10 2.5C7.8 4.6 6.8 7.1 6.8 10s1 5.4 3.2 7.5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>',
  chev: '<svg class="sf-lang-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" stroke="var(--green)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  invite: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" style="flex:none"><circle cx="8" cy="7" r="3" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M2.5 16.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M15.5 6.5v5M13 9h5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
};

function langMenu() {
  const cur = store.data().settings.lang || 'en';
  const name = (LANGS.find((l) => l[0] === cur) || LANGS[0])[2];
  const items = MENU_LANGS.map((c) => LANGS.find((l) => l[0] === c)).filter(Boolean);
  return `<details class="sf-lang" id="langMenu">
    <summary class="sfh-pill" aria-label="Language: ${esc(name)}">${ICON.globe}<span class="sf-lang-label">${esc(name)}</span>${ICON.chev}</summary>
    <div class="sf-lang-menu">${items.map(([c, , nat]) => `<button type="button" class="sf-lang-item" data-lang="${c}" lang="${c}"${c === cur ? ' aria-current="true"' : ''}>${esc(nat)}${c === cur ? ICON.check : ''}</button>`).join('')}
      <a class="sf-lang-all" href="#/settings?section=language">More languages</a></div>
  </details>`;
}

/** The header's inner HTML for the current path. `extra` adds Admin when the student is an admin. */
export function headerHTML(path, { admin = false } = {}) {
  const u = store.user();
  const links = NAV.map(([href, label, pre]) => `<a href="#${href}"${isCurrent(path, pre) ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const right = u
    ? (() => {
      const friends = data.unlockProgress().friends || 0;
      return `<button type="button" class="sfh-pill" id="inviteBtn" aria-label="Invite friends, ${Math.min(friends, INVITE_GOAL)} of ${INVITE_GOAL} joined">${ICON.invite}<span class="sfh-share-l">Invite friends</span><span class="sfh-count">${Math.min(friends, INVITE_GOAL)}/${INVITE_GOAL}</span></button>
        ${langMenu()}
        <div class="sfh-wrapd"><button type="button" class="sfh-acct" id="acctBtn" aria-haspopup="menu" aria-expanded="false" aria-label="Your account">${foxSVG(data.accountFox(), { size: 34 })}</button>
          <div class="sfh-drop" id="acctMenu" role="menu" hidden>
            <div class="who"><b>${esc(u.name || 'Student')}</b>${esc(u.email || '')}</div>
            <a role="menuitem" href="#/dashboard">Home</a><a role="menuitem" href="#/plan">Study plan</a><a role="menuitem" href="#/finals">Finals study planner</a><a role="menuitem" href="#/progress">Your progress</a><a role="menuitem" href="#/mock">Mock exams</a><a role="menuitem" href="#/fox">Your fox</a><a role="menuitem" href="#/classes">Classes</a><a role="menuitem" href="#/settings">Settings</a><a role="menuitem" href="#/contact">Support</a>${admin ? '<a role="menuitem" href="#/admin">Admin</a>' : ''}
            <div class="sep"></div>
            <button type="button" role="menuitem" id="themeBtn">Dark mode</button>
            <button type="button" role="menuitem" id="signOutBtn">Sign out</button>
          </div></div>`;
    })()
    : `<button type="button" class="sfh-pill sfh-share" id="shareBtn" aria-label="Share StudyFox">${ICON.share}<span class="sfh-share-l">Share</span></button>
      ${langMenu()}
      <a class="sfh-login" href="#/login">Log in</a>
      ${goBtn('Sign up free', { href: '#/signup' })}`;
  return `<div class="sfh-in">
    <a href="#/" class="sfh-logo" aria-label="StudyFox home" translate="no">${logoSVG()}StudyFox</a>
    <nav class="sfh-links" aria-label="Main">${links}</nav>
    <div class="sfh-right">${right}
      <button type="button" class="sfh-pill sfh-menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false">${ICON.menu}</button>
    </div>
  </div>
  <nav class="sfh-sheet" aria-label="Main">${links}${u ? '' : '<a href="#/login">Log in</a>'}</nav>`;
}

export function footerHTML() {
  return `<footer class="sff"><div class="sff-in">
    <div class="sff-cols">
      <div class="sff-brand"><a href="#/" class="sfh-logo" translate="no">${logoSVG()}StudyFox</a><p>Free study material for the SAT, ACT, AP, and school.</p></div>
      <nav aria-label="Study"><h2>Study</h2><a href="#/practice">SAT &amp; ACT</a><a href="#/ap">AP</a><a href="#/learn">Courses</a><a href="#/flashcards">Flashcards</a></nav>
      <nav aria-label="StudyFox"><h2>StudyFox</h2><a href="#/about">About</a><a href="#/news">News</a><a href="#/contact">Contact</a><a href="#/donate">Donate</a></nav>
      <nav aria-label="Follow and legal"><h2>Follow</h2><a href="https://www.instagram.com/${STUDYFOX_INSTAGRAM}/" target="_blank" rel="noopener">Instagram @${STUDYFOX_INSTAGRAM}</a><a href="https://www.tiktok.com/@${STUDYFOX_TIKTOK}" target="_blank" rel="noopener">TikTok @${STUDYFOX_TIKTOK}</a><a href="#/privacy">Privacy</a><a href="#/terms">Terms</a></nav>
    </div>
    <p class="sff-legal">SAT®, AP®, and ACT® are trademarks of their respective owners, which are not affiliated with and do not endorse this site.</p>
  </div></footer>`;
}

/** Wire up the header once: menus, language picks, the bottom line after scrolling. */
export function bindHeader(nav, { onLang, onSignOut, onInvite, onShare, onTheme }) {
  // The bottom line fades in once the page scrolls: a 1 px sentinel at the top, watched by IntersectionObserver.
  let s = document.getElementById('topSentinel');
  if (!s) {
    s = document.createElement('div'); s.id = 'topSentinel'; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
    document.body.prepend(s);
  }
  new IntersectionObserver(([e]) => nav.classList.toggle('is-scrolled', !e.isIntersecting)).observe(s);
  const closeAll = (except) => {
    nav.querySelectorAll('details.sf-lang[open]').forEach((d) => d !== except && d.removeAttribute('open'));
    const m = nav.querySelector('#acctMenu'); if (m && except !== m) { m.hidden = true; nav.querySelector('#acctBtn')?.setAttribute('aria-expanded', 'false'); }
  };
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t.closest('#nav')) { closeAll(); document.body.classList.remove('nav-open'); return; }
    const lang = t.closest('[data-lang]');
    if (lang) { onLang(lang.dataset.lang); closeAll(); return; }
    if (t.closest('#acctBtn')) { const m = nav.querySelector('#acctMenu'); const open = m.hidden; closeAll(); m.hidden = !open; nav.querySelector('#acctBtn').setAttribute('aria-expanded', String(open)); return; }
    if (t.closest('#signOutBtn')) { closeAll(); onSignOut(); return; }
    if (t.closest('#themeBtn')) { onTheme(); return; }
    if (t.closest('#inviteBtn')) { onInvite(); return; }
    if (t.closest('#shareBtn')) { onShare(); return; }
    if (t.closest('#menuBtn')) { const o = document.body.classList.toggle('nav-open'); t.closest('#menuBtn').setAttribute('aria-expanded', String(o)); return; }
    if (t.closest('a')) { closeAll(); document.body.classList.remove('nav-open'); }
    if (t.closest('details.sf-lang')) closeAll(t.closest('details.sf-lang'));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAll(); document.body.classList.remove('nav-open'); } });
}
