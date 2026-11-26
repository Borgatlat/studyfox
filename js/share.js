// Share sheet: pick what to share (streak, progress, or the site), then send it by text, email,
// or as an Instagram story image in one of several designs. The story image is drawn on a canvas at 1080x1920.
import { toast, esc } from './util.js';
import { openDialog } from './ui/dialog.js';
import { bindHolo } from './ui/holo.js';
import { data } from './data/index.js';
import { shareMessage } from './share-text.js';
import { referralUrl, myNumber, loadMember, ordinal, myAvatar, foxStats, foxUnlocked } from './members.js';
import { foxSVG, PARTS, isUnlocked } from './avatar.js';
import { db } from './cloud.js';
import { store } from './store.js';

const W = 1080, H = 1920;
const FOX = 'M8 6l16 14h16l16-14-2 30-22 24-22-24z';

// Card designs. Flat, printed-looking colors with a little paper grain, so they read like a
// poster or a notebook page rather than a glowing gradient. Each paints its own background.
// Seeded random so a card looks the same every time it's drawn.
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function grain(g, alpha, seed = 7, light = false) {
  const r = rng(seed); g.fillStyle = light ? '#fff' : '#000';
  for (let i = 0; i < 9000; i++) { g.globalAlpha = r() * alpha; g.fillRect(r() * W, r() * H, 2, 2); }
  g.globalAlpha = 1;
}
// A wobbly marker stroke, like someone underlined it by hand.
function scribble(g, x, y, w, color, thick = 22) {
  const r = rng(Math.round(w) + 3);
  g.strokeStyle = color; g.lineWidth = thick; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y + 6);
  for (let i = 1; i <= 8; i++) g.lineTo(x + (w * i) / 8, y + 6 - i * 1.4 + (r() - .5) * 9);
  g.stroke();
  g.lineWidth = thick * .45; g.globalAlpha = .7; g.beginPath(); g.moveTo(x + w * .08, y + 30);
  g.quadraticCurveTo(x + w * .5, y + 18 + (r() - .5) * 10, x + w * .82, y + 26); g.stroke(); g.globalAlpha = 1;
}
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, sans-serif';

const THEMES = [
  { id: 'paper', name: 'Paper', ink: '#23201b', accent: '#23201b', sub: 'rgba(35,32,27,.62)', mark: 'rgba(242,170,40,.75)', paint(g) {
    g.fillStyle = '#f4ede0'; g.fillRect(0, 0, W, H); grain(g, .07, 11);
    // a faint coffee ring, the kind every desk notebook has
    g.strokeStyle = 'rgba(140,100,60,.10)'; g.lineWidth = 14; g.beginPath(); g.arc(880, 1500, 150, .4, 5.9); g.stroke();
  } },
  { id: 'chalk', name: 'Chalk', ink: '#f3f1ea', accent: '#f6d77a', sub: 'rgba(243,241,234,.66)', mark: 'rgba(243,241,234,.55)', paint(g) {
    g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, W, H); grain(g, .10, 5, true);
    // half-erased smudges
    const r = rng(19); g.fillStyle = 'rgba(255,255,255,.022)';
    for (let i = 0; i < 6; i++) { g.save(); g.translate(r() * W, r() * H); g.rotate(r() - .5); g.fillRect(-260, -50, 520, 100); g.restore(); }
    g.fillStyle = '#7a5a3a'; g.fillRect(0, H - 46, W, 46); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, H - 46, W, 6);
  } },
  { id: 'sticky', name: 'Sticky', ink: '#2a2418', accent: '#2a2418', sub: 'rgba(42,36,24,.62)', mark: 'rgba(230,80,60,.6)', tilt: -.025, paint(g) {
    g.fillStyle = '#c9a77c'; g.fillRect(0, 0, W, H); grain(g, .12, 3);
    g.save(); g.translate(W / 2, H / 2 + 20); g.rotate(-.025);
    g.fillStyle = 'rgba(60,40,10,.28)'; g.fillRect(-440, -770, 900, 1620);
    g.fillStyle = '#fbe58a'; g.fillRect(-460, -790, 900, 1620);
    g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(-460, -790, 900, 90);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.save(); g.translate(0, -795); g.rotate(.06); g.fillRect(-130, -32, 260, 64); g.restore();
    g.restore();
  } },
  { id: 'ink', name: 'Ink', ink: '#ece6d8', accent: '#ece6d8', sub: 'rgba(236,230,216,.6)', mark: 'rgba(232,110,70,.85)', paint(g) {
    g.fillStyle = '#1c2230'; g.fillRect(0, 0, W, H); grain(g, .08, 23, true);
    g.strokeStyle = 'rgba(236,230,216,.25)'; g.lineWidth = 3; g.strokeRect(54, 54, W - 108, H - 108);
  } },
  { id: 'bold', name: 'Bold', ink: '#141414', accent: '#141414', sub: 'rgba(20,20,20,.7)', mark: '#ffffff', sans: true, paint(g) {
    g.fillStyle = '#f5c518'; g.fillRect(0, 0, W, H); grain(g, .06, 31);
    g.fillStyle = '#141414'; g.fillRect(0, H - 360, W, 360);
  } },
];

function drawCard(kind, themeId = 'paper', fox = null) {
  const m = typeof kind === 'string' ? shareMessage(kind) : kind;
  const t = THEMES.find((x) => x.id === themeId) || THEMES[0];
  const cv = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = cv.getContext('2d');
  t.paint(g);
  g.save();
  if (t.tilt) { g.translate(W / 2, H / 2); g.rotate(t.tilt); g.translate(-W / 2, -H / 2); }
  const X = 130, head = t.sans ? SANS : SERIF;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  // small fox + wordmark, top left, like a letterhead
  g.save(); g.translate(X, 230); g.scale(1.6, 1.6);
  const p = new Path2D(FOX); g.fillStyle = '#e8892a'; g.fill(p);
  g.fillStyle = '#fff8ec'; g.fill(new Path2D('M10 36l22 24 22-24-12-4-10 9-10-9z'));
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(23, 28, 3, 0, 7); g.arc(41, 28, 3, 0, 7); g.fill(); g.fill(new Path2D('M26.5 54h11L32 60z'));
  g.restore();
  g.fillStyle = t.ink; g.font = `700 54px ${head}`; g.fillText('StudyFox', X + 120, 300);
  // The student's own fox, if they chose to show it (an <img> of foxSVG, loaded before drawing).
  if (fox?.complete && fox.naturalWidth) g.drawImage(fox, W - 130 - 400, 360, 400, 400);
  // label, then the big number
  g.fillStyle = t.sub; g.font = `600 48px ${SANS}`; g.fillText(m.title, X, 820);
  const long = m.big.length > 6;
  const bigSize = long ? 210 : 440;
  g.font = `${t.sans ? 900 : 700} ${bigSize}px ${head}`;
  const bw = Math.min(g.measureText(m.big).width, W - X - 90);
  const by = 820 + 40 + bigSize * .82;
  scribble(g, X - 10, by + 24, bw + 20, t.mark, t.id === 'bold' ? 26 : 22);
  g.fillStyle = t.accent; g.fillText(m.big, X, by, W - X - 90);
  g.fillStyle = t.ink; g.font = `${t.sans ? 600 : 'italic 400'} 64px ${head}`;
  wrap(g, m.small, X, by + 170, W - X - 130, 82);
  // Signed-in students' cards carry their referral link, so a friend can type it in.
  const link = referralUrl(store.user() ? myNumber() : null).replace(/^https?:\/\//, '');
  const footInk = t.id === 'bold' ? '#f5c518' : t.ink;
  g.fillStyle = footInk; g.font = `700 ${link.length > 18 ? 54 : 70}px ${SANS}`; g.fillText(link, X, 1700, W - X - 90);
  g.globalAlpha = .7; g.font = `400 44px ${SANS}`; g.fillText('Free. No ads. No paywalls.', X, 1770); g.globalAlpha = 1;
  g.restore();
  return cv;
}
function wrap(g, text, x, y, max, lh) {
  let line = '';
  for (const w of text.split(' ')) {
    if (g.measureText(line + w).width > max && line) { g.fillText(line.trim(), x, y); y += lh; line = ''; }
    line += w + ' ';
  }
  g.fillText(line.trim(), x, y);
}
const toBlob = (cv) => new Promise((r) => cv.toBlob(r, 'image/png'));

// What the preview card shows for each theme (the same designs the image export paints).
const PREVIEW = {
  paper: { bg: '#f3ecdf', ink: '#1d1d1b', soft: '#7a7266', accent: '#f2c14e', ring: '#ffffff' },
  chalk: { bg: '#2f4a3a', ink: '#f4f1e8', soft: '#b9c8bd', accent: '#f2c14e', ring: '#f4f1e8' },
  sticky: { bg: '#f6e27a', ink: '#1d1d1b', soft: '#6f6630', accent: '#e07a35', ring: '#ffffff' },
  ink: { bg: '#1b2230', ink: '#f3f0e8', soft: '#a3abba', accent: '#8dbbe0', ring: '#f3f0e8' },
  bold: { bg: '#f2c14e', ink: '#1d1d1b', soft: '#6b4f12', accent: '#1f6b47', ring: '#ffffff' },
};
const SVG = {
  text: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9l-4 3v-3H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>',
  email: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M3 5.5l7 5 7-5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>',
  story: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="4" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="10" cy="10" r="3.2" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="14" cy="6" r="1" fill="currentColor"/></svg>',
  copy: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3 3 0 0 0 4.2 0l3-3a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-3 3a3 3 0 0 0 4.2 4.2l1-1" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  logo: '<svg width="18" height="16" viewBox="-2 2 70 62" aria-hidden="true"><path d="M8 6l16 14h16l16-14-2 30-22 24-22-24z" fill="var(--fox)"/><path d="M10 36l22 24 22-24-12-4-10 9-10-9z" fill="var(--fox-cream)"/></svg>',
};

/** What a card says: the shared wording (share-text.js), plus the fox card, which is web-only for now. */
function cardFor(kind) {
  const url = referralUrl(store.user() ? myNumber() : null);
  const p = data.unlockProgress();
  if (kind === 'fox') return { kicker: 'Meet my fox', big: 'I study on StudyFox', small: 'Make your own fox and study any class for free.', fox: true, foil: wearsEarned(),
    title: 'Meet my fox', text: `I made my fox on StudyFox. Free courses, AP practice, and SAT and ACT prep: ${url}` };
  const m = shareMessage(kind);
  if (kind === 'streak') return { ...m, kicker: 'Study streak', big: `${p.streak} ${p.streak === 1 ? 'day' : 'days'}`, small: p.streak ? `${p.streak === 1 ? 'One day' : `${p.streak} days`} in a row on StudyFox. Come keep me company.` : 'Starting a study streak on StudyFox. Join me.', fox: true, foil: true };
  if (kind === 'progress') return { ...m, kicker: 'My progress', big: `${p.questions.toLocaleString()} questions`, small: `${p.lessons} ${p.lessons === 1 ? 'lesson' : 'lessons'} finished. Every answer explained.`, fox: true, foil: true };
  return { ...m, kicker: 'Study for free', big: 'StudyFox', small: 'Free courses, AP practice, SAT and ACT prep.', fox: false, foil: false };
}
function wearsEarned() {
  const a = myAvatar(), s = foxStats(), had = foxUnlocked();
  return Object.entries(PARTS).some(([k, list]) => { const it = list.find((x) => x.id === a[k]); return it?.unlock && isUnlocked(it, s, had); });
}

const KINDS_IN = [['fox', 'My fox'], ['streak', 'Streak'], ['progress', 'Progress'], ['site', 'StudyFox']];

/** The Share dialog (canvas: Share). Signed-out visitors can share StudyFox itself. */
export function openShare(start = 'streak') {
  const signedIn = !!store.user();
  const kinds = signedIn ? KINDS_IN : [['site', 'StudyFox']];
  let kind = kinds.some(([k]) => k === start) ? start : kinds[0][0], theme = 'paper', showFox = signedIn;
  try { const saved = localStorage.getItem('sf_share_theme'); if (THEMES.some((t) => t.id === saved)) theme = saved; } catch {}
  try { if (localStorage.getItem('sf_share_fox') === '0') showFox = false; } catch {}
  // The fox as an image the export canvas can draw (an SVG data URL doesn't taint the canvas).
  const foxImg = new Image();
  if (signedIn) foxImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(foxSVG(myAvatar(), { size: 400, bg: 'none' }));
  const exportCard = () => { const c = cardFor(kind); return drawCard({ title: c.kicker, big: c.big.replace(/ (days?|questions)$/, ''), small: c.small, text: c.text }, theme, showFox && c.fox ? foxImg : null); };

  const d = openDialog({ title: 'Share', cls: 'sh', body: `
    ${kinds.length > 1 ? `<div class="sh-seg" role="tablist" aria-label="What to share">${kinds.map(([k, l]) => `<button type="button" role="tab" data-k="${k}">${l}</button>`).join('')}</div>` : ''}
    <div class="sh-stage"><div class="sh-card holo" data-holo id="shCard" data-live="share-card"></div></div>
    <div class="sh-themes" role="radiogroup" aria-label="Card color">${THEMES.map((t) => `<button type="button" role="radio" class="sh-theme" data-t="${t.id}"><span style="background:${PREVIEW[t.id].bg}"><i style="background:${PREVIEW[t.id].ink}"></i></span>${t.name}</button>`).join('')}</div>
    ${signedIn ? '<label class="sh-foxopt"><input type="checkbox" id="shFox"> Show my fox on the card</label>' : ''}
    <div class="sh-link" id="shLink"></div>
    <p class="sh-msg" id="shText"></p>
    <div class="sh-actions">
      <button type="button" class="sh-act" data-a="text">${SVG.text}Text</button>
      <button type="button" class="sh-act" data-a="email">${SVG.email}Email</button>
      <button type="button" class="sh-act" data-a="story">${SVG.story}Instagram story</button>
      <button type="button" class="sh-act" data-a="copy">${SVG.copy}<span>Copy link</span></button>
    </div>
    <button type="button" class="sh-save" data-a="save">Save image</button>` });
  const el = d.el;
  const stopHolo = bindHolo(el);

  const draw = () => {
    const c = cardFor(kind), pv = PREVIEW[theme] || PREVIEW.paper, no = signedIn ? myNumber() : null;
    el.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === kind)));
    el.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.t === theme)));
    const card = el.querySelector('#shCard');
    card.dataset.foil = String(!!c.foil);
    card.style.cssText = `background:${pv.bg};color:${pv.ink}`;
    card.innerHTML = `<div class="sh-top">${SVG.logo}<b>StudyFox</b></div>
      ${c.fox && showFox ? `<div class="sh-fox" style="box-shadow:0 0 0 4px ${pv.ring}">${foxSVG(myAvatar(), { size: 96 })}</div>` : '<div class="sh-gap"></div>'}
      <div class="sh-kicker" style="color:${pv.soft}">${esc(c.kicker)}</div><div class="sh-big">${esc(c.big)}</div><div class="sh-line" style="background:${pv.accent}"></div>
      <div class="sh-small">${esc(c.small)}</div>
      <div class="sh-foot"><b>${esc(referralUrl(no).replace(/^https?:\/\//, ''))}</b><span style="color:${pv.soft}">Free. No ads. No paywalls.</span></div>`;
    const fb = el.querySelector('#shFox'); if (fb) { fb.checked = showFox; fb.closest('label').hidden = !c.fox; }
    el.querySelector('#shText').textContent = c.text;
    el.querySelector('#shLink').innerHTML = no ? `<b>Your link.</b> You're student #${no}, the ${ordinal(no)} to join. Friends who sign up with it get your number filled in.` : store.user()?.cloud ? 'Loading your link…' : '';
  };
  el.addEventListener('click', async (e) => {
    const k = e.target.closest('[data-k]'); if (k) { kind = k.dataset.k; return draw(); }
    const tb = e.target.closest('[data-t]'); if (tb) { theme = tb.dataset.t; try { localStorage.setItem('sf_share_theme', theme); } catch {} return draw(); }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    const c = cardFor(kind);
    if (a === 'text') location.href = `sms:?&body=${encodeURIComponent(c.text)}`;
    else if (a === 'email') location.href = `mailto:?subject=${encodeURIComponent('Check out StudyFox')}&body=${encodeURIComponent(c.text)}`;
    else if (a === 'copy') {
      try { await navigator.clipboard.writeText(referralUrl(signedIn ? myNumber() : null)); const s = e.target.closest('[data-a]').querySelector('span'); s.textContent = 'Link copied'; setTimeout(() => { s.textContent = 'Copy link'; }, 2000); }
      catch { toast("Couldn't copy. Select the link on the card instead."); }
    } else if (a === 'story' || a === 'save') {
      const blob = await toBlob(exportCard());
      const file = new File([blob], `studyfox-${kind}.png`, { type: 'image/png' });
      if (a === 'story' && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], text: c.text }); return; } catch (err) { if (err?.name === 'AbortError') return; }
      }
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast(a === 'story' ? 'Image saved. Open Instagram, start a story, and pick it from your photos.' : 'Image saved.', 'good');
    }
  });
  el.querySelector('#shFox')?.addEventListener('change', (e) => { showFox = e.target.checked; try { localStorage.setItem('sf_share_fox', showFox ? '1' : '0'); } catch {} draw(); });
  d.dialog.addEventListener('close', stopHolo);
  draw();
  if (store.user()?.cloud && !myNumber()) loadMember(db()).then(() => { if (el.isConnected) draw(); });
  return d;
}
