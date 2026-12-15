// App shell: navigation, theme, and a tiny hash router.
import { icon } from './ui/icon-map.js';
import { $, esc } from './util.js';
import { store } from './store.js';
import { initI18n } from './i18n.js';
import { initSiteTranslate, switchLanguage } from './site-translate.js';
import { homeView } from './views/home.js';
import { loginView, signupView, settingsView, requireAgreement } from './views/account.js';
import { initCloud } from './cloud.js';
import { welcomeView, ageBlockedView, ageBlockedUntil, needsOnboarding } from './views/welcome.js';
import { newsView, adminView, contactView, maintenanceHTML, fetchStatus } from './views/news.js';
import { isAdmin, db, cloudEnabled, cloudSignOut } from './cloud.js';
import { initContent } from './content/live.js';
import { checkAnnouncements } from './announce.js';
import { captureRef, loadMember } from './members.js';
import { loadAvatarItems } from './avatar.js';
import { foxView } from './avatar-editor.js';
import { applyA11y } from './a11y.js';
import { applyAppearance } from './appearance.js';
import { openShare } from './share.js';
import { headerHTML, footerHTML, bindHeader } from './ui/shell.js';
import { reveal } from './ui/reveal.js';
import { syncMotion } from './ui/motion.js';
import { DATA_MODE } from './data/mode.js';

// Pages other than the home page load on first visit, so the home page downloads and runs less code.
function lazy(load, name) {
  return (main, params) => {
    let done = null, gone = false;
    main.innerHTML = '<div class="page"><p class="muted">Loading…</p></div>';
    load().then((m) => {
      if (gone) return;
      done = m[name](main, params) || null;
      if (main.id === 'dashBody') main.querySelector('.page')?.classList.add('in-dash');
    }).catch((e) => { console.error(e); if (!gone) main.innerHTML = `<div class="page narrow"><h1>Could not load this page</h1><p>Check your connection and try again.</p><a class="btn" href="javascript:location.reload()">Reload</a></div>`; });
    return () => { gone = true; if (typeof done === 'function') done(); };
  };
}
const load_dashboard = () => import('./views/dashboard.js');
const dashboardView = lazy(load_dashboard, 'dashboardView');
const load_practice = () => import('./views/practice.js');
const practiceView = lazy(load_practice, 'practiceView');
const reviewView = lazy(load_practice, 'reviewView');
const load_exams = () => import('./views/exams.js');
const examsView = lazy(load_exams, 'examsView');
const load_results = () => import('./views/results.js');
const resultsView = lazy(load_results, 'resultsView');
const load_runner = () => import('./views/runner.js');
const runnerView = lazy(load_runner, 'runnerView');
const load_flashcards = () => import('./views/flashcards.js');
const libraryView = lazy(load_flashcards, 'libraryView');
const setView = lazy(load_flashcards, 'setView');
const editView = lazy(load_flashcards, 'editView');
const learnView = lazy(load_flashcards, 'learnView');
const testView = lazy(load_flashcards, 'testView');
const matchView = lazy(load_flashcards, 'matchView');
const importView = lazy(load_flashcards, 'importView');
const load_formulas = () => import('./views/formulas.js');
const formulasView = lazy(load_formulas, 'formulasView');
const calculatorView = lazy(load_formulas, 'calculatorView');
const partyView = lazy(() => import('./views/party.js'), 'partyView');
const load_learn = () => import('./views/learn.js');
const learnHubView = lazy(load_learn, 'learnHubView');
const courseView = lazy(load_learn, 'courseView');
const desmosCourseView = lazy(() => import('./views/desmos-course.js'), 'desmosCourseView');
const load_focus = () => import('./views/focus.js');
const load_mock = () => import('./views/mock.js');
const mockLibraryView = lazy(load_mock, 'mockLibraryView');
const mockNewView = lazy(load_mock, 'mockNewView');
const mockExamView = lazy(load_mock, 'mockExamView');
const mockResultsView = lazy(load_mock, 'mockResultsView');
const mockPrintView = lazy(load_mock, 'mockPrintView');
const load_plan = () => import('./views/plan.js');
const planView = lazy(load_plan, 'planView');
const planSetupView = lazy(load_plan, 'planSetupView');
const finalsView = lazy(() => import('./views/finals.js'), 'finalsView');
const load_ptest = () => import('./views/practice-test.js');
const practiceTestView = lazy(load_ptest, 'practiceTestView');
const practiceTestRunView = lazy(load_ptest, 'practiceTestRunView');
const progressView = lazy(() => import('./views/progress.js'), 'progressView');
const readingView = lazy(() => import('./views/reading.js'), 'readingView');
const foxTutorView = lazy(() => import('./views/fox.js'), 'foxView');
const focusSetupView = lazy(load_focus, 'focusSetupView');
const focusSessionView = lazy(load_focus, 'focusSessionView');
const load_physics = () => import('./views/physics.js');
const physicsCourseView = lazy(load_physics, 'physicsCourseView');
const physicsCCourseView = lazy(load_physics, 'physicsCCourseView');
const physicsLessonView = lazy(load_physics, 'physicsLessonView');
const labView = lazy(load_physics, 'labView');
const lessonView = lazy(load_learn, 'lessonView');
const load_legal = () => import('./views/legal.js');
const privacyView = lazy(load_legal, 'privacyView');
const termsView = lazy(load_legal, 'termsView');
const load_donate = () => import('./views/donate.js');
const donateView = lazy(load_donate, 'donateView');
const load_sponsor = () => import('./views/sponsor.js');
const sponsorView = lazy(load_sponsor, 'sponsorView');
const load_content_admin = () => import('./views/content-admin.js');
const contentAdminView = lazy(load_content_admin, 'contentAdminView');
const load_ap = () => import('./views/ap.js');
const apHubView = lazy(load_ap, 'apHubView');
const apCourseView = lazy(load_ap, 'apCourseView');
const load_classes = () => import('./views/classes.js');
const classesView = lazy(load_classes, 'classesView');
const classView = lazy(load_classes, 'classView');
const joinLinkView = lazy(load_classes, 'joinLinkView');
const load_about = () => import('./views/about.js');
const aboutView = lazy(load_about, 'aboutView');
const load_contributors = () => import('./views/contributors.js');
const contributorsView = lazy(load_contributors, 'contributorsView');
const sharersView = lazy(load_contributors, 'sharersView');
// Development only: the motion review page (docs/STUDYFOX_ANIMATIONS.md).
const devMotionView = lazy(() => import('./views/dev-motion.js'), 'devMotionView');

export const BRAND = 'StudyFox';

const routes = [
  ['/', homeView], ['/home', homeView], ['/login', loginView], ['/signup', signupView], ['/settings', settingsView], ['/fox', (root) => foxView(root, store.user()?.cloud ? db() : null)],
  ['/dashboard', dashboardView], ['/classes', classesView], ['/classes/:id', classView], ['/join/:code', joinLinkView], ['/practice', practiceView], ['/review', reviewView], ['/exams', examsView],
  ['/test', runnerView], ['/results/:id', resultsView],
  ['/flashcards', libraryView], ['/flashcards/new', editView], ['/flashcards/:id', setView], ['/flashcards/:id/edit', editView],
  ['/flashcards/:id/learn', learnView], ['/flashcards/:id/test', testView], ['/flashcards/:id/match', matchView], ['/share/:data', importView],
  ['/desmos', desmosCourseView], ['/reading', readingView], ['/ask', foxTutorView], ['/focus', focusSetupView], ['/focus/go', focusSessionView], ['/progress', progressView], ['/practice-test', practiceTestView], ['/practice-test/:id', practiceTestRunView], ['/mock', mockLibraryView], ['/mock/new', mockNewView], ['/mock/:id', mockExamView], ['/mock/:id/results', mockResultsView], ['/mock/:id/print', mockPrintView], ['/finals', finalsView], ['/plan', planView], ['/plan/setup', planSetupView], ['/physics', physicsCourseView], ['/physics-c', physicsCCourseView], ['/physics/:lesson', physicsLessonView], ['/lab', labView], ['/learn', learnHubView], ['/learn/:course', courseView], ['/learn/:course/:lesson', lessonView],
  ['/formulas', formulasView], ['/calculator', calculatorView], ['/party', partyView], ['/speed', partyView],
  ['/ap', apHubView], ['/ap/:course', apCourseView], ['/hardest', (m) => apCourseView(m, { course: 'hardest' })], ['/about', aboutView], ['/contributors', contributorsView], ['/contributors/sharers', sharersView], ['/news', newsView], ['/admin', adminView], ['/admin/content', contentAdminView], ['/contact', contactView],
  ['/donate', donateView], ['/sponsor', sponsorView], ['/privacy', privacyView], ['/terms', termsView], ['/welcome', welcomeView], ['/too-young', ageBlockedView],
];

function match(path) {
  for (const [pat, view] of routes) {
    const a = pat.split('/'), b = path.split('/');
    if (a.length !== b.length) continue;
    const params = {};
    if (a.every((seg, i) => (seg.startsWith(':') ? ((params[seg.slice(1)] = decodeURIComponent(b[i])), true) : seg === b[i]))) return { view, params, pat };
  }
  return null;
}

function applyTheme() {
  const t = store.data().settings.theme;
  if (t === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
  applyAppearance();
}

// Header and footer come from js/ui/shell.js.
function navHTML(path) { return headerHTML(path, { admin }); }

// Everything except these pages needs an account; guests are sent to sign in, then returned.
// Related pages share one nav item and show as tabs: settings and support inside the dashboard,
// and every SAT/ACT tool under SAT & ACT.
const TAB_GROUPS = {
  DASH: [['/dashboard', 'Home'], ['/classes', 'Classes'], ['/fox', 'Your fox'], ['/settings', 'Settings'], ['/contact', 'Support']],
  SAT: [['/practice', 'Question bank', 'target'], ['/exams', 'Practice tests', 'clipboard'], ['/party', 'Study Party', 'bolt'], ['/hardest', 'Hardest', 'flame'], ['/formulas', 'Formulas', 'ruler'], ['/calculator', 'Calculator', 'calculator']],
};
// Home, the SAT & ACT hub and Study Party have no tab bar (canvas): the account menu and the hub's own tiles hold those links.
const tabGroup = (pat) => !['/dashboard', '/practice', '/exams', '/party'].includes(pat) && Object.entries(TAB_GROUPS).find(([g, tabs]) => (g !== 'DASH' || store.user()) && tabs.some(([p]) => p === pat));
function tabShell(main, m, tabs) {
  main.innerHTML = `<div class="page dash-tabs"><nav class="tabs" aria-label="Sections">${tabs.map(([p, t, ic]) => `<a href="#${p}" class="${p === m.pat ? 'on' : ''}">${ic ? icon(ic) : ''}${t}</a>`).join('')}</nav></div><div id="dashBody"></div>`;
  // On phones the tab bar scrolls; keep the current tab in view.
  const on = main.querySelector('.tabs a.on'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 8;
  const body = $('#dashBody', main);
  const r = m.view(body, m.params);
  body.querySelector('.page')?.classList.add('in-dash');
  return r;
}

if (DATA_MODE === 'mock') routes.push(['/dev/motion', devMotionView], ['/dev/icons', lazy(() => import('./views/dev-icons.js'), 'devIconsView')]);
const PUBLIC = ['/dev/motion', '/dev/icons','/', '/about','/contributors', '/contributors/sharers', '/news', '/contact', '/donate', '/sponsor', '/login', '/signup', '/privacy', '/terms', '/too-young'];
export const AFTER_LOGIN = 'sf_after_login';

let cleanup = null;
// Maintenance mode from the admin console. Admins still see the site; sign-in stays open so they can get in.
let status = null, admin = false;
function router() {
  // Practice screens turn on the test-day look themselves; every other page uses the normal one.
  document.body.classList.remove('look-digital', 'look-act');
  // Signed-out pages sit on the gray marketing page color; app pages are white (canvas).
  { const p = (location.hash.slice(1) || '/').split('?')[0]; document.body.classList.toggle('page-mkt', ['/about', '/news', '/contributors', '/contributors/sharers', '/fox', '/home'].includes(p) || (p === '/' && !store.user())); }
  const path = (location.hash.slice(1) || '/').split('?')[0];
  if (status?.maintenance && !admin && !['/login', '/admin', '/privacy', '/terms'].includes(path)) {
    if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
    $('#nav').innerHTML = navHTML(path);
    $('#main').innerHTML = maintenanceHTML(status.message);
    document.title = `${BRAND} · Back soon`;
    return;
  }
  if (!store.user() && !PUBLIC.includes(path)) {
    try { sessionStorage.setItem(AFTER_LOGIN, location.hash); } catch {}
    location.replace('#/login');
    return;
  }
  if (!['/privacy', '/terms'].includes(path)) requireAgreement();
  // Under-13 sign-ups are blocked on this device until their 13th birthday.
  if (ageBlockedUntil() && ['/login', '/signup', '/welcome'].includes(path)) { location.replace('#/too-young'); return; }
  // New accounts finish onboarding (age, goals, terms) before using the site.
  if (needsOnboarding() && !['/welcome', '/privacy', '/terms'].includes(path)) {
    if (!['/', '/login', '/signup'].includes(path)) try { sessionStorage.setItem(AFTER_LOGIN, location.hash); } catch {}
    location.replace('#/welcome');
    return;
  }
  // Signed-in students land on their dashboard instead of the marketing page.
  const m = match(path === '/' && store.user() ? '/dashboard' : path) || match('/');
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  document.body.classList.remove('testing', 'nav-open', 'focus-page');
  $('#nav').innerHTML = navHTML(path === '/' && store.user() ? '/dashboard' : path);
  // Swap in a fresh <main> so click handlers that views attach to it don't pile up across visits.
  const old = $('#main'), main = old.dataset.shell ? old : old.cloneNode(false);
  if (main !== old) old.replaceWith(main);
  scrollTo(0, 0);
  try { cleanup = (tabGroup(m.pat) ? tabShell(main, m, tabGroup(m.pat)[1]) : m.view(main, m.params)) || null; }
  catch (e) { console.error(e); main.innerHTML = `<div class="page narrow"><h1>Something went wrong</h1><pre class="err">${esc(e.stack || e)}</pre><a class="btn" href="#/">Go home</a></div>`; }
  delete main.dataset.shell;
  reveal(main);
  foxCorner(path);
  glossaryFor(path, main);
  const title ={ '/': store.user() ? 'Dashboard' : 'Free Study Material for School', '/learn': 'Free Courses', '/privacy': 'Privacy Policy', '/terms': 'Terms of Use', '/speed': 'Study Party', '/party': 'Study Party', '/progress': 'Your progress', '/plan': 'Study plan', '/plan/setup': 'Study plan', '/finals': 'Finals study planner', '/donate': 'Donate', '/sponsor': 'Sponsor', '/news': 'News', '/contact': 'Contact', '/about': 'About', '/contributors': 'Contributors', '/contributors/sharers': 'Top sharers', '/admin': 'Admin', '/welcome': 'Welcome', '/too-young': 'Welcome' }[path] || (path.startsWith('/learn') ? 'Free Courses' : path.startsWith('/ap') ? 'AP Practice' : path.startsWith('/practice-test') ? 'Practice test' : path.startsWith('/mock') ? 'Mock exams' : null) || path.split('/')[1]?.replace(/^\w/, (c) => c.toUpperCase());
  document.title = `${BRAND} · ${title || 'Free Study Material for School'}`;
}

// "Ask your fox": a corner button on study pages that opens the tutor with what's on screen.
const FOX_PAGES = /^\/(learn\/[^/]+\/[^/]+|physics(-c)?(\/.+)?|lab|desmos|reading|review|results\/.+|ap\/.+|formulas|focus\/go)$/;
function foxCorner(path) {
  document.querySelector('.ft-fab')?.remove();
  import('./ui/fox-panel.js').then((m) => {
    m.closeFox();
    if (!FOX_PAGES.test(path) || document.querySelector('.ft-fab')) return;
    document.body.appendChild(m.foxButton(async () => {
      const h = document.querySelector('#main h1, #main h2');
      const page = `${document.title.replace(/^StudyFox · /, '')}${h ? `: ${h.textContent.trim().slice(0, 120)}` : ''} (${path})`;
      // The fox gets the problem on screen: exact details when a question offers them, else the visible text.
      const { questionOnScreen, screenText } = await import('./fox/screen.js');
      return { page, ...(questionOnScreen() || {}), screen: screenText() };
    }));
  });
}
// Physics pages: tap a term like "parallel-axis theorem" to see what it means (js/ui/glossary.js).
let stopGlossary = null;
function glossaryFor(path, main) {
  stopGlossary?.(); stopGlossary = null;
  if (!/^\/(physics|lab|learn\/(physics|ap-physics)|ap\/ap-physics)/.test(path)) return;
  import('./ui/glossary.js').then((m) => { if (main.isConnected) stopGlossary = m.watchGlossary(main); });
}
// Buttons anywhere can open the fox about a specific question: data-fox='{"question":…,"choices":[…],…}'.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fox]');
  if (!b) return;
  let ctx = {}; try { ctx = JSON.parse(b.dataset.fox); } catch { /* plain button */ }
  import('./ui/fox-panel.js').then((m) => m.openFox(ctx, b.dataset.foxAsk || ''));
});

// Ask the server for this student's user number once per sign-in (cached in settings for sharing).
let memberFor = null;
function syncMember() {
  const u = store.user();
  if (!u?.cloud) { memberFor = null; return; }
  if (memberFor === u.id) return;
  memberFor = u.id;
  // If the server isn't ready yet (session still restoring), try again shortly.
  loadMember(db()).then((m) => { if (!m && store.user()?.id === u.id) { memberFor = null; setTimeout(syncMember, 15000); } });
}

function boot() {
  captureRef();
  // Extra fox items added in Supabase (avatar_items). Only the fox page redraws when they arrive,
  // so nothing else (like a test in progress) is interrupted.
  if (cloudEnabled) loadAvatarItems(db()).then((n) => { if (n && /^#\/fox/.test(location.hash)) router(); });
  // index.html may already show the nav and home hero (data-shell); keep them and add the footer.
  if ($('#main[data-shell]')) { $('#nav').removeAttribute('data-shell'); document.body.insertAdjacentHTML('beforeend', footerHTML()); }
  else document.body.innerHTML = `<header id="nav" class="nav sfh"></header><main id="main"></main>` + footerHTML();
  $('#nav').classList.add('sfh');
  applyTheme();
  applyA11y(); syncMotion();
  initI18n();
  initSiteTranslate();
  initCloud();
  bindHeader($('#nav'), {
    onLang: (c) => switchLanguage(c), // the whole site switches (js/site-translate.js)
    onSignOut: async () => { if (store.user()?.cloud) await cloudSignOut(); store.logout(); location.hash = '#/'; },
    onInvite: () => openShare('site'),
    onShare: () => openShare(store.user() ? 'streak' : 'site'),
    onTheme: () => {
      const s = store.data().settings;
      const dark = document.documentElement.getAttribute('data-theme') === 'dark' || (!document.documentElement.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      s.theme = dark ? 'light' : 'dark'; store.save(); applyTheme();
    },
  });
  store.onChange(() => { applyTheme(); applyA11y(); syncMotion(); const p = (location.hash.slice(1) || '/').split('?')[0]; if (!['/privacy', '/terms', '/login', '/signup', '/welcome'].includes(p)) requireAgreement(); if (needsOnboarding() && !['/welcome', '/privacy', '/terms'].includes(p)) location.replace('#/welcome'); $('#nav').innerHTML = navHTML((location.hash.slice(1) || '/').split('?')[0]); });
  store.onChange(syncMember);
  syncMember();
  addEventListener('hashchange', router);
  // Courses, lessons, decks, and custom questions come from Supabase (editable in the admin console).
  // The saved copy shows immediately; if the server has newer content, redraw pages that show it.
  initContent(db()).then((changed) => {
    const p = (location.hash.slice(1) || '/').split('?')[0];
    // The signed-out home page only lists courses, which match the built-in copy; skip redrawing it.
    if (changed && /^\/($|learn|flashcards$|practice|dashboard)/.test(p) && !(p === '/' && !store.user())) router();
  });
  router();
  const refresh =() => Promise.all([fetchStatus().catch(() => null), isAdmin()]).then(([st, a]) => {
    const changed = !!st?.maintenance !== !!status?.maintenance || a !== admin;
    status = st; admin = a;
    // No App Store link anywhere in the redesign (ios_app_url is still kept in site_status).
    if (changed) router();
  });
  refresh();
  setInterval(refresh, 60000);
  // Pop-up announcements from the admin console: shortly after load, and again every few minutes.
  setTimeout(() => checkAnnouncements().catch(() => {}), 1500);
  setInterval(() => checkAnnouncements().catch(() => {}), 5 * 60000);
  addEventListener('hashchange', () => setTimeout(() => checkAnnouncements().catch(() => {}), 800), { once: true });
  store.onChange(() => isAdmin().then((a) => { if (a !== admin) { admin = a; router(); } }));
}

// Start once KaTeX is ready. If the page already finished loading, the load event won't fire again.
if (window.katex || document.readyState === 'complete') boot();
else addEventListener('load', boot, { once: true });
