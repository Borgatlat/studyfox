import { $, esc, toast, passwordProblem, PASSWORD_HINT } from '../util.js';
import { studyPicker, setStudying } from '../studying.js';
import { icon } from '../ui/icon-map.js';
import { sfIcon, uiIcon } from '../ui/icon.js';
import { store } from '../store.js';
import { confirmBox } from '../tools.js';
import { langOptions, profOptions } from '../i18n.js';
import { switchLanguage } from '../site-translate.js';
import { TERMS_VERSION } from './legal.js';
import { cloudEnabled, signInWith, cloudSignOut, deleteAccount, linkedProviders, linkProvider, emailSignUp, emailSignIn, resetPassword, updatePassword } from '../cloud.js';
import { a11yCardHTML, wireA11y } from '../a11y.js';
import { appearanceCardHTML, wireAppearance } from '../appearance.js';
import { fetchStatus } from './news.js';
import { db } from '../cloud.js';
import { loadMember, referralUrl, updateMemberProfile, ordinal, myAvatar } from '../members.js';
import { openShare } from '../share.js';
import { foxSVG } from '../avatar.js';
import { goBtn } from '../ui/button.js';
import { pendingRef } from '../members.js';
import { LOOK_OPTIONS } from '../test-look.js';

// Where to go after signing in: the page a guest was bounced from, else the dashboard.
export function takeAfterLogin() {
  let h = null;
  try { h = sessionStorage.getItem('sf_after_login'); sessionStorage.removeItem('sf_after_login'); } catch {}
  return h && !/^#\/(login|signup)?$/.test(h) ? h : '#/dashboard';
}

const GOOGLE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.2a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>';
const APPLE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3-1.5z"/></svg>';
const MICROSOFT = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M2 2h9.5v9.5H2z"/><path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z"/><path fill="#00A4EF" d="M2 12.5h9.5V22H2z"/><path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z"/></svg>';
const PROVIDERS = [['google', 'Google', GOOGLE], ['apple', 'Apple', APPLE], ['azure', 'Microsoft', MICROSOFT]];
const providerName = (id) => (PROVIDERS.find((p) => p[0] === id) || [, 'Google'])[1];

const socialHTML = () => `
  <div class="stack social">
    <button class="btn block lg" type="button" data-oauth="google">${GOOGLE}Continue with Google</button>
    <button class="btn block lg apple" type="button" data-oauth="apple">${APPLE}Continue with Apple</button>
    <button class="btn block lg" type="button" data-oauth="azure">${MICROSOFT}Continue with Microsoft</button>
  </div>
  <div class="or"><span>or use email</span></div>`;
const agreeHTML = () => `<p class="muted small center">By continuing, you agree to the <a href="#/terms">Terms of Use</a> and <a href="#/privacy">Privacy Policy</a>.</p>`;
export const recordAgreement = () => { store.data().settings.legal = { version: TERMS_VERSION, at: new Date().toISOString() }; store.save(); };

// English speakers aren't asked about English proficiency.
const langFields = (lang, prof) => `
  <label>Primary language<select name="lang" id="lang">${langOptions(lang)}</select></label>
  <label id="profWrap" ${lang === 'en' ? 'hidden' : ''}>How well do you read English?<select name="english" id="english">${profOptions(prof || 'intermediate')}</select>
    <span class="muted small">The SAT is in English. We'll explain things in your language so you can learn the material, then practice it in English.</span></label>`;
const wireLang = (root) => { $('#lang', root).onchange = (e) => { $('#profWrap', root).hidden = e.target.value === 'en'; }; };

function authPage(root, mode) {
  const signup = mode === 'signup';
  const invitedBy = signup ? pendingRef() : '';
  root.innerHTML = `
  <div class="au">
    <main class="au-card">
      <nav class="au-tabs" aria-label="Sign up or log in">
        <a href="#/signup"${signup ? ' aria-current="page"' : ''}>Sign up</a><a href="#/login"${signup ? '' : ' aria-current="page"'}>Log in</a>
      </nav>
      ${invitedBy ? `<div class="au-invite"><span class="au-invite-n" aria-hidden="true">#${esc(invitedBy)}</span><span><b>A friend invited you.</b> Student #${esc(invitedBy)} shared StudyFox with you. Make your account and they get the credit.</span></div>` : ''}
      <h1>${signup ? 'Make your free account' : 'Welcome back'}</h1>
      <p class="au-sub">${signup ? 'It saves your progress, your streak and your review set. Free, no ads.' : 'Log in to pick up where you left off.'}</p>
      <div class="au-sso">${PROVIDERS.map(([id, name, logo]) => `<button class="au-sso-btn" type="button" data-oauth="${id}">${logo}Continue with ${name}</button>`).join('')}</div>
      <div class="au-or"><span>or</span></div>
      <form id="authForm" class="au-form" novalidate>
        ${signup ? '<label>First name<input name="name" autocomplete="given-name" required placeholder="Your first name"></label>' : ''}
        <label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>
        <label>Password<input name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required minlength="${signup ? 8 : 1}" placeholder="${signup ? PASSWORD_HINT : ''}"></label>
        ${signup ? '' : '<button class="au-link" type="button" id="forgot">Forgot your password?</button>'}
        <div class="form-err" id="err" role="alert"></div>
        ${goBtn(signup ? 'Sign up with email' : 'Log in with email', { type: 'submit', tone: 'green', size: 'lg', cls: 'au-go' })}
      </form>
      <p class="au-terms">By continuing you agree to the <a href="#/terms">Terms</a> and <a href="#/privacy">Privacy Policy</a>.</p>
      ${cloudEnabled ? '' : '<p class="au-note">Running on this device only: accounts and progress stay in this browser.</p>'}
    </main>
    <p class="au-switch">${signup ? 'Already have an account?' : 'New to StudyFox?'} <a href="${signup ? '#/login' : '#/signup'}">${signup ? 'Log in' : 'Sign up free'}</a></p>
  </div>`;
  root.querySelectorAll('[data-oauth]').forEach((b) => b.addEventListener('click', async () => {
    const err = $('#err', root); err.textContent = '';
    try { b.disabled = true; await signInWith(b.dataset.oauth); } catch (ex) { err.textContent = ex.message; b.disabled = false; }
  }));
  $('#authForm', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const err = $('#err', root);
    err.textContent = '';
    if (!/^\S+@\S+\.\S+$/.test(f.email || '')) { err.textContent = 'Please enter a valid email address.'; return; }
    if (signup && passwordProblem(f.password)) { err.textContent = passwordProblem(f.password); return; }
    if (!f.password) { err.textContent = 'Enter your password.'; return; }
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
    try {
      if (!cloudEnabled) {
        if (signup) { await store.signup(f); location.hash = '#/welcome'; return; }
        await store.login(f.email, f.password); toast('Signed in.', 'good'); location.hash = takeAfterLogin(); return;
      }
      // Cloud accounts: cloud.js picks up the new session, downloads progress, and moves on from this page.
      const r = signup ? await emailSignUp(f) : await emailSignIn(f.email, f.password);
      if (r.confirm) {
        $('#authForm', root).innerHTML = `<div class="banner"><b>Check your email.</b> We sent a link to ${esc(f.email)}. Open it to ${r.moved ? 'finish moving your account to the cloud' : 'confirm your account'}, then sign in.</div>`;
        // An existing device-only account keeps working here while they confirm.
        if (r.moved) await store.login(f.email, f.password);
        return;
      }
      if (signup) location.hash = '#/welcome';
    } catch (ex) { err.textContent = ex.message; btn.disabled = false; }
  });
  // Email sign-up kill switch (admin console): hide the email form and point to the other sign-in options.
  if (signup && cloudEnabled) fetchStatus().then((st) => {
    if (st?.email_signup !== false || !$('#authForm', root)) return;
    $('#authForm', root).outerHTML = `<div class="banner au-paused">Email sign-up is paused right now. Create your account with Google, Apple, or Microsoft above. Already have an email account? <a href="#/login">Sign in</a>.</div>`;
  }).catch(() => {});
  $('#forgot', root)?.addEventListener('click', async () => {
    const email = $('[name=email]', root).value.trim(), err = $('#err', root);
    if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Type your email above first, then tap "Forgot your password?"'; return; }
    try { await resetPassword(email); toast('If that email has an account, a reset link is on its way.', 'good'); } catch (ex) { err.textContent = ex.message; }
  });
}
export const loginView = (root) => authPage(root, 'login');
export const signupView = (root) => authPage(root, 'signup');

export function settingsView(root) {
  const u = store.user();
  const s = store.data().settings;
  const NAV = [['profile', 'Profile'], ['study', 'Study'], ['language', 'Language'], ['look', 'Look and accessibility'], ['privacy', 'Privacy'], ...(u?.cloud ? [['signin', 'Sign-in']] : []), ['backup', 'Backup'], ['delete', u?.cloud ? 'Delete account' : 'Reset progress']];
  root.innerHTML = `
  <div class="st sf-wrap">
    <h1 class="qb-h1">Settings</h1>
    <div class="st-cols">
      <nav class="st-nav" aria-label="Settings sections">${NAV.map(([id, n], k) => `<a href="#/settings" data-jump="${id}" class="${k === 0 ? 'on' : ''}${id === 'delete' ? ' red' : ''}">${n}</a>`).join('')}</nav>
      <div class="st-main">
        <section class="st-sec" id="st-profile">
          <h2>Profile</h2>
          <a class="st-fox" href="#/fox">${foxSVG(myAvatar(), { size: 64 })}<span><b>Your fox</b><span>Change its fur, face, shirt, hat and glasses.</span></span>${uiIcon('chevron-forward', 20)}</a>
          ${u ? `<div class="st-row"><label>Name<input id="name" value="${esc(u.name)}"></label><label>Email<input value="${esc(u.email || '')}" readonly class="ro" placeholder="No email on this account"></label></div>
          <p class="st-note">${u.cloud ? `You sign in${u.provider === 'email' ? ' with your email' : ` with <b>${providerName(u.provider)}</b>`}. Your progress is saved to the cloud and syncs across your devices.` : 'This account lives on this device only. Sign out and sign back in to move it to the cloud.'}</p>` : ''}
          <div class="st-save"><button class="go dark" data-save type="button">Save</button>${u ? '<button class="go line" id="logout" type="button">Sign out</button>' : ''}</div>
        </section>
        ${u?.cloud ? `<section class="st-sec" id="memberCard"><h2>Your StudyFox number</h2><p class="st-note">Loading...</p></section>` : ''}
        <section class="st-sec" id="st-study">
          <h2>Study</h2>
          <div class="st-row">
            <label>Main test<select id="focus"><option ${s.focus === 'SAT' ? 'selected' : ''}>SAT</option><option ${s.focus === 'ACT' ? 'selected' : ''}>ACT</option></select></label>
            <label>Test date<input id="testDate" type="date" value="${esc(s.testDate || '')}"></label>
            <label>SAT target score<input id="tSAT" type="number" min="400" max="1600" step="10" value="${s.target.SAT}"></label>
            <label>ACT target score<input id="tACT" type="number" min="1" max="36" value="${s.target.ACT}"></label>
          </div>
          <div class="st-block"><b>What you're studying for</b><div id="studyPick"></div></div>
          <label class="st-block">Practice look<select id="practiceLook">${LOOK_OPTIONS.map(([v, n]) => `<option value="${v}" ${(s.practiceLook || 'studyfox') === v ? 'selected' : ''}>${n}</option>`).join('')}</select><span class="st-note">How SAT, ACT and AP practice looks when you start. You can switch it in any session.</span></label>
          <div class="st-save"><button class="go dark" data-save type="button">Save</button></div>
        </section>
        <section class="st-sec" id="st-language">
          <h2>Language</h2>
          <p class="st-note">SAT, ACT and AP questions stay in English, like the real tests.</p>
          ${langFields(s.lang || 'en', s.english)}
          <div class="st-save"><button class="go dark" data-save type="button">Save</button></div>
        </section>
        <section class="st-sec" id="st-look">
          <h2>Look and accessibility</h2>
          <label class="st-block">Theme<select id="theme"><option value="system">Match system</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
          <div class="st-save"><button class="go dark" data-save type="button">Save</button></div>
          ${appearanceCardHTML()}
          ${a11yCardHTML()}
        </section>
        <section class="st-sec" id="st-privacy">
          <h2>Privacy</h2>
          <label class="a11y-toggle"><span><b>Hide other students' names</b><span class="muted small">Shows other players by their player number (Player #123) on the Match leaderboard and Top sharers. Your own name still shows to you.</span></span><input type="checkbox" class="switch" id="hideNamesSet" ${s.hideNames ? 'checked' : ''}></label>
          <label class="consent"><input type="checkbox" id="emails" ${s.emails ? 'checked' : ''}> <span>Email me about new courses, features and study opportunities.</span></label>
          <div class="st-save"><button class="go dark" data-save type="button">Save</button></div>
        </section>
        ${u?.cloud ? `<section class="st-sec" id="st-signin">
          <h2>Sign-in</h2>
          <p class="st-note">Connect more than one sign-in method so any of them opens this same account with the same progress.</p>
          <div id="links" class="st-links"><p class="st-note">Loading...</p></div>
          ${u.provider === 'email' ? `<form class="st-block" id="pwForm"><label>New password<input type="password" name="pw" autocomplete="new-password" minlength="8" required placeholder="${PASSWORD_HINT}"></label><div class="st-save"><button class="go line">Change password</button></div></form>` : ''}
        </section>` : ''}
        <section class="st-sec" id="st-backup">
          <h2>Export a backup</h2>
          <p class="st-p">${u?.cloud ? 'Your progress is saved in this browser and backed up to your account automatically. You can also download a copy <b>any time</b>.' : 'Everything is stored in this browser. Download a copy of your progress, decks and review set <b>any time</b>, or sign in to sync across devices.'}</p>
          <div class="st-save"><button class="go line" id="exportBtn" type="button">${sfIcon('share', 24)}Export backup</button><label class="go line">Import backup<input type="file" id="importIn" accept=".json,application/json" hidden></label></div>
        </section>
        <section class="st-sec danger" id="st-delete">
          <h2>${u?.cloud ? 'Delete account' : 'Reset progress'}</h2>
          <p class="st-p">${u?.cloud ? 'Deleting your account removes your progress, decks, streak and review set from our servers and this device.' : 'Resetting deletes your scores, review set and flashcard decks on this device.'} <b>It can't be undone.</b> Export a backup first if you might want them later.</p>
          <div class="st-save"><button class="go line red" id="resetBtn" type="button">Reset all progress</button>${u?.cloud ? '<button class="go red" id="deleteBtn" type="button">Delete account</button>' : ''}</div>
        </section>
        ${u ? `<div class="hd-signout"><span>Signed in as ${esc(u.email || u.name)}</span><button class="go line" id="logout2" type="button">${uiIcon('log-out')} Sign out</button></div>` : ''}
      </div>
    </div>
  </div>`;
  $('#theme', root).value = s.theme;
  $('#pwForm', root)?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = passwordProblem(e.target.pw.value);
    if (bad) { toast(bad, 'bad'); return; }
    try { await updatePassword(e.target.pw.value); e.target.reset(); toast('Password changed.', 'good'); } catch (ex) { toast(ex.message, 'bad'); }
  });
  if (/reset=1/.test(location.hash)) $('#pwForm', root)?.scrollIntoView();
  if (u?.cloud) memberCard($('#memberCard', root), u);
  wireLang(root);
  wireA11y(root);
  wireAppearance(root);
  $('#hideNamesSet', root).onchange = (e) => { store.data().settings.hideNames = e.target.checked; store.save(); toast('Saved.', 'good'); };
  if (u?.cloud) linkedProviders().then((have) => {
    const box = $('#links', root); if (!box) return;
    box.innerHTML = PROVIDERS.map(([id, name, logo]) => `<div class="row between gap"><span class="row gap">${logo}<b>${name}</b></span>${have.includes(id)
      ? `<span class="tag">${icon('check')} Connected</span>` : `<button class="btn sm" data-link="${id}">Connect ${name}</button>`}</div>`).join('');
    box.onclick = async (e) => {
      const b = e.target.closest('[data-link]'); if (!b) return;
      try { b.disabled = true; await linkProvider(b.dataset.link); } catch (ex) { toast(ex.message, 'bad'); b.disabled = false; }
    };
  }).catch(() => { const box = $('#links', root); if (box) box.innerHTML = '<p class="muted small">Could not load sign-in methods.</p>'; });
  let studying = s.studying || [];
  if ($('#studyPick', root)) studyPicker($('#studyPick', root), studying, (ids) => { studying = ids; });
  const save = () => {
    setStudying(studying);
    if (u) store.updateProfile({ name: $('#name', root).value.trim() || u.name });
    if (u?.cloud) updateMemberProfile(db(), $('#name', root).value.trim() || u.name);
    const em = $('#emails', root).checked; if (em !== !!s.emails) { s.emails = em; s.emailsAt = new Date().toISOString(); }
    const lang = $('#lang', root).value, langChanged = lang !== (s.lang || 'en');
    Object.assign(s, { focus: $('#focus', root).value, testDate: $('#testDate', root).value, theme: $('#theme', root).value, practiceLook: $('#practiceLook', root).value });
    s.english = lang === 'en' ? '' : $('#english', root).value;
    s.target = { SAT: +$('#tSAT', root).value || 1400, ACT: +$('#tACT', root).value || 30 };
    store.save(); store.emit();
    if (langChanged) return switchLanguage(lang); // reloads in the new language
    toast('Saved.', 'good');
  };
  root.querySelectorAll('[data-save]').forEach((b) => { b.onclick = save; });
  root.querySelector('.st-nav').addEventListener('click', (e) => {
    const a = e.target.closest('[data-jump]'); if (!a) return;
    e.preventDefault();
    root.querySelectorAll('.st-nav a').forEach((x) => x.classList.toggle('on', x === a));
    const sec = root.querySelector(`#st-${a.dataset.jump}`);
    sec?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  for (const id of ['#logout', '#logout2']) $(id, root)?.addEventListener('click', async () => { if (u?.cloud) await cloudSignOut(); store.logout(); location.hash = '#/'; });
  $('#deleteBtn', root)?.addEventListener('click', async () => {
    if (!(await confirmBox('This permanently deletes your account, synced progress, and leaderboard times from our servers and this device. It cannot be undone.', { ok: 'Delete my account', danger: true }))) return;
    try { await deleteAccount(); store.resetAll(); await cloudSignOut(); store.logout(); toast('Your account was deleted.'); location.hash = '#/'; } catch (ex) { toast(ex.message, 'bad'); }
  });
  $('#exportBtn', root).onclick = () => {
    const blob = new Blob([store.exportAll()], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `studyfox-backup-${new Date().toISOString().slice(0, 10)}.json` });
    a.click(); URL.revokeObjectURL(a.href);
  };
  $('#importIn', root).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { store.importAll(await f.text()); toast('Backup imported.', 'good'); settingsView(root); } catch (ex) { toast(ex.message, 'bad'); }
  };
  $('#resetBtn', root).onclick = async () => {
    if (await confirmBox('This permanently deletes your scores, mistake log, and flashcard sets on this device.', { ok: 'Reset everything', danger: true })) { store.resetAll(); toast('Progress reset.'); settingsView(root); }
  };
}

// Blocking prompt for signed-in users who haven't accepted the current Terms (OAuth sign-ins, or after a policy update).
export function requireAgreement() {
  const s = store.data().settings;
  if (!store.user() || !s.onboarded || s.legal?.version === TERMS_VERSION || document.querySelector('.agree-gate')) return;
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap agree-gate';
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Terms of Use"><div class="modal-head"><h3>${s.legal ? 'We updated our Terms' : 'One more step'}</h3></div><div class="modal-body stack">
    <p>${s.legal ? 'Our Terms of Use or Privacy Policy changed. Please review and accept them to keep using StudyFox.' : 'Before you start, please review and accept our Terms of Use and Privacy Policy.'}</p>
    <label class="consent"><input type="checkbox" id="gateAgree"> <span>I'm 13 or older, and I agree to the <a href="#/terms" target="_blank">Terms of Use</a> and <a href="#/privacy" target="_blank">Privacy Policy</a>.</span></label>
    <div class="row end gap"><button class="btn ghost" data-out>Sign out</button><button class="btn primary" data-ok disabled>Continue</button></div></div></div>`;
  const box = wrap.querySelector('#gateAgree'), ok = wrap.querySelector('[data-ok]');
  box.onchange = () => { ok.disabled = !box.checked; };
  ok.onclick = () => { recordAgreement(); wrap.remove(); };
  wrap.querySelector('[data-out]').onclick = async () => { if (store.user()?.cloud) await cloudSignOut(); store.logout(); wrap.remove(); location.hash = '#/'; };
  document.body.appendChild(wrap);
}

// User number: every account is numbered in the order it joined (#1 was the first student), and a
// student's link fills in their number when a friend signs up. Low-key on purpose: StudyFox is free.
function memberCard(box, u) {
  loadMember(db()).then((m) => {
    if (!box.isConnected) return;
    if (!m) { box.innerHTML = `<h2 class="h3">${icon('users')} Your StudyFox number</h2><p class="muted small">Couldn't load your number right now. Try again later.</p>`; return; }
    const link = referralUrl(m.no);
    box.innerHTML = `<h2 class="h3">${icon('users')} Your StudyFox number</h2>
      <div class="member-no"><span class="member-big">#${m.no}</span><span class="muted">You're the ${ordinal(m.no)} student to join StudyFox. Numbers go in the order people sign up, and they never change.</span></div>
      <p class="small">If a friend could use free study help, send them your link. When they sign up with it, your number is filled in for them${m.referrals ? `, and so far <b>${m.referrals} ${m.referrals === 1 ? 'friend has' : 'friends have'}</b> joined with it` : ''}.</p>
      <div class="row gap wrap"><input class="grow" readonly value="${esc(link)}" aria-label="Your referral link" id="refLink"><button class="btn sm" id="copyRef">${icon('link')} Copy link</button><button class="btn sm ghost" id="shareRef">${icon('arrow')} Share</button></div>
      <label class="consent"><input type="checkbox" id="showBoard" ${m.show_on_leaderboard ? 'checked' : ''}> <span>Show my first name on <a href="#/contributors">Top sharers</a> if friends join with my link</span></label>`;
    box.onclick = async (e) => {
      if (e.target.closest('#copyRef')) { try { await navigator.clipboard.writeText(link); toast('Link copied.', 'good'); } catch { $('#refLink', box).select(); } }
      if (e.target.closest('#shareRef')) openShare('site');
    };
    $('#showBoard', box).onchange = (e) => { updateMemberProfile(db(), u.name || m.display_name, e.target.checked).then(() => toast('Saved.', 'good')); };
  });
}
