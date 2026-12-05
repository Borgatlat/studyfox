// Shows the whole site in the student's language with Google's free Website Translator. It only loads after someone picks a
// language other than English, so English pages never contact Google. Google reads the choice from its googtrans cookie, so a
// change sets the cookie and reloads. Math (KaTeX), code and practice tests stay as they are (translate="no").
import { store } from './store.js';

// Google's codes where they differ from ours (js/i18n.js LANGS).
const GOOGLE = { zh: 'zh-CN' };
const code = (lang) => GOOGLE[lang] || lang;
const SCRIPT = 'https://translate.google.com/translate_a/element.js?cb=sfTranslateReady';

function setCookie(value) {
  const host = location.hostname, parts = host.split('.');
  const domains = ['', host, parts.length > 1 ? `.${parts.slice(-2).join('.')}` : ''].filter((d, i, a) => a.indexOf(d) === i);
  for (const d of domains) {
    const dom = d ? `; domain=${d}` : '';
    document.cookie = value ? `googtrans=${value}; path=/${dom}; SameSite=Lax` : `googtrans=; path=/${dom}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}
const cookieLang = () => /(?:^|;\s*)googtrans=\/en\/([^;]+)/.exec(document.cookie)?.[1] || 'en';

/** The language the page should show, from the student's settings (synced with their account). */
export const siteLang = () => store.data().settings.lang || 'en';
/** True when Google is translating the page. */
export const translating = () => siteLang() !== 'en' && cookieLang() !== 'en';

// Never translate math, code, or anything marked translate="no" by a page (practice tests, the question runner).
function keepMath() {
  const mark = () => document.querySelectorAll('.katex:not([translate]), .katex-display:not([translate]), code:not([translate]), pre:not([translate]), .dcg-container:not([translate])').forEach((el) => el.setAttribute('translate', 'no'));
  mark();
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
}

let loaded = false;
function load() {
  if (loaded) return; loaded = true;
  const box = document.createElement('div');
  box.id = 'sfGoogleTranslate'; box.hidden = true;
  document.body.appendChild(box);
  window.sfTranslateReady = () => {
    try { new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'sfGoogleTranslate'); } catch (e) { console.warn('Translation could not start', e); }
  };
  const s = document.createElement('script');
  s.src = SCRIPT; s.async = true;
  s.onerror = () => console.warn('Google Translate could not load. The page stays in English.');
  document.head.appendChild(s);
}

/** Call once at startup: makes the page match the saved language. */
export function initSiteTranslate() {
  const lang = siteLang();
  document.documentElement.lang = lang;
  if (lang === 'en') { if (cookieLang() !== 'en') setCookie(''); return; }
  if (cookieLang() !== code(lang)) setCookie(`/en/${code(lang)}`);
  keepMath();
  load();
}

/** Switch the site's language: save it, then reload so every part of the page (and Google) starts fresh in it. */
export function switchLanguage(lang) {
  const s = store.data().settings;
  if ((s.lang || 'en') === lang && cookieLang() === (lang === 'en' ? 'en' : code(lang))) return;
  s.lang = lang;
  if (lang === 'en') s.english = '';
  store.save();
  setCookie(lang === 'en' ? '' : `/en/${code(lang)}`);
  location.reload();
}
