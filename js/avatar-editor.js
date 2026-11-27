// The fox editor: a big preview, a tab per part, every choice drawn on a small fox, and Shuffle.
// Exclusive items show a lock and how to earn them. Used by the Your fox page (#/fox) and Settings.
import { foxSVG, PARTS, PART_NAMES, defaultAvatar, isUnlocked, unlockText, followUrl, followSet } from './avatar.js';
import { myAvatar, saveAvatar, foxStats, foxUnlocked, earnFoxItem } from './members.js';
import { icon } from './ui/icon-map.js';
import { esc, toast } from './util.js';
import { store } from './store.js';
import { data } from './data/index.js';
import { goBtn } from './ui/button.js';
import { fillBar, runFills } from './ui/fill.js';
import { bindHolo, foilSweep } from './ui/holo.js';
import { openShare } from './share.js';
import { uiIcon } from './ui/icon.js';

export function avatarCardHTML({ page = false } = {}) {
  return `<div class="card stack fox-card" id="foxCard">${page ? '' : '<h2 class="h3">Your fox</h2>'}
    <p class="muted small">This is you on your profile, the Match leaderboards, Top sharers, and your share images.</p>
    <div class="fox-edit"><div class="fox-big" id="foxBig"></div>
      <div class="grow stack"><div class="seg sm wrap" id="foxTabs">${Object.entries(PART_NAMES).map(([k, n], i) => `<button data-part="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
      <div class="fox-opts" id="foxOpts"></div>
      <button class="btn ghost sm" id="foxShuffle">${icon('shuffle')} Shuffle outfit</button></div></div></div>`;
}

export function wireAvatar(root, client) {
  const card = root.querySelector('#foxCard');
  if (!card) return;
  let a = myAvatar(), part = 'fur';
  const draw = () => {
    const stats = foxStats(), had = foxUnlocked();
    card.querySelector('#foxBig').innerHTML = foxSVG(a, { size: 150, title: 'Your fox' });
    const list = [...PARTS[part]].sort((x, y) => !!x.unlock - !!y.unlock);
    card.querySelector('#foxOpts').innerHTML = list.map((o) => {
      const open = isUnlocked(o, stats, had), on = a[part] === o.id;
      const how = o.unlock ? unlockText(o.unlock) : '';
      return `<button class="fox-opt${on ? ' on' : ''}${open ? '' : ' locked'}${o.unlock ? ' rare' : ''}" data-id="${o.id}" title="${esc(open ? o.name : `${o.name}: ${how}`)}" aria-label="${esc(open ? o.name : `${o.name}, locked. ${how}`)}" aria-pressed="${on}">
        ${foxSVG({ ...a, [part]: o.id }, { size: 56 })}${open ? '' : `<span class="fox-lock">${uiIcon('lock-closed')}</span>`}<span>${esc(o.name)}</span>${o.unlock ? `<em>${open ? 'Earned' : esc(how)}</em>` : ''}</button>`;
    }).join('');
  };
  const set = (next) => {
    a = next; draw(); saveAvatar(client, a);
    const nav = document.querySelector('.nav-fox');
    if (nav) nav.innerHTML = foxSVG(a, { size: 30 });
  };
  card.addEventListener('click', (e) => {
    const t = e.target.closest('[data-part]');
    if (t) { part = t.dataset.part; card.querySelectorAll('#foxTabs button').forEach((b) => b.classList.toggle('on', b === t)); draw(); return; }
    const o = e.target.closest('.fox-opt');
    if (o) {
      const item = PARTS[part].find((x) => x.id === o.dataset.id);
      if (!isUnlocked(item, foxStats(), foxUnlocked()) && followUrl(item)) {
        window.open(followUrl(item), '_blank', 'noopener');
        const set = followSet(item); set.forEach(([, x]) => earnFoxItem(x.id));
        toast(`Thanks for following! Unlocked: ${set.map(([, x]) => x.name).join(', ')}.`);
        return set({ ...a, [part]: o.dataset.id });
      }
      if (!isUnlocked(item, foxStats(), foxUnlocked())) return toast(`Locked. ${unlockText(item.unlock)} to earn the ${item.name.toLowerCase()}.`);
      return set({ ...a, [part]: o.dataset.id });
    }
    if (e.target.closest('#foxShuffle')) set({ ...defaultAvatar(), fur: a.fur });
  });
  draw();
}

/** The Make your fox page (#/fox; canvas: FoxMaker). A foil card when the fox wears an earned item. */
const ORDER = ['fur', 'eyes', 'mouth', 'shirt', 'color', 'hat', 'glasses'];
const LOCK = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5M2.5 5.5h7v5h-7z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/></svg>';
const SHUFFLE = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h3.5c2 0 3 1 4 3l1 2c1 2 2 3 4 3H17M14.5 11.5 17 14l-2.5 2.5M3 14h3.5c1.2 0 2-.4 2.7-1.2M11.8 7.2C12.5 6.4 13.3 6 14.5 6H17M14.5 3.5 17 6l-2.5 2.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GOALS = [['streak', 'Study streak', (n) => `${n} ${n === 1 ? 'day' : 'days'}`], ['questions', 'Questions answered', (n) => n.toLocaleString()], ['lessons', 'Lessons finished', String], ['shares', 'Friends who joined', String]];

export function foxView(root, client) {
  let a = myAvatar(), saved = { ...a }, part = 'fur', note = null;
  const stats = () => { const p = data.unlockProgress(); return { streak: p.streak, questions: p.questions, lessons: p.lessons, shares: p.friends }; };
  const open = (it) => isUnlocked(it, stats(), foxUnlocked());
  const item = (k, id) => PARTS[k].find((x) => x.id === id);
  const worn = () => ORDER.map((k) => item(k, a[k])).filter((it) => it?.unlock && open(it));
  const dirty = () => ORDER.some((k) => a[k] !== saved[k]);

  root.innerHTML = `<main class="sf-wrap fm">
    <header class="rise"><div class="sp-eyebrow">Your fox</div><h1 class="sf-h1 fm-h1">Make your fox</h1><p class="sf-lead fm-lead">Pick its fur, eyes, mouth, shirt, hat, and glasses. Some items you earn by studying.</p></header>
    <div class="fm-grid">
      <aside class="fm-side">
        <div class="sf-card fm-preview">
          <div class="fx-card holo" data-holo id="fxCard">
            <div class="fx-card-top"><span>StudyFox</span><span class="fx-tag" id="fxTag"></span></div>
            <div class="fm-big" id="fmBig"></div>
            <div class="fx-card-name">${esc(store.user()?.name || 'Your fox')}</div>
            <div class="fx-card-meta" id="fxMeta"></div>
          </div>
          <p class="vh" role="status" id="fmStatus"></p>
          <div class="fm-actions">${goBtn('Save fox', { tone: 'green', id: 'fmSave' })}<button type="button" class="fm-btn-line" id="fmShuffle">${SHUFFLE}Shuffle</button></div>
          <button type="button" class="fm-share" id="fmShare">Share your fox</button>
        </div>
        <div class="sf-card fm-earn" data-live="unlock-progress"><h2>Earn more items</h2><div id="fmGoals"></div></div>
      </aside>
      <section class="sf-card fm-pick" aria-label="Choose your fox's look">
        <div class="fm-tabs" role="tablist" aria-label="Parts">${ORDER.map((k) => `<button type="button" role="tab" class="fm-tab" data-part="${k}" aria-selected="${k === part}">${PART_NAMES[k]}</button>`).join('')}</div>
        <div class="fm-opts" id="fmOpts" role="tabpanel"></div>
        <div id="fmNote"></div>
      </section>
    </div></main>`;

  const drawCard = () => {
    const w = worn();
    const big = root.querySelector('#fmBig');
    big.innerHTML = foxSVG(a, { size: 220, title: 'Your fox' });
    big.querySelector('svg')?.classList.add('swap');
    const card = root.querySelector('#fxCard');
    card.dataset.foil = String(w.length > 0);
    root.querySelector('#fxTag').textContent = w.length ? 'Foil' : 'Standard';
    root.querySelector('#fxMeta').textContent = w.length ? `Wearing ${w.map((it) => it.name).join(' and ')}, earned by studying` : 'Wear an earned item to make your card foil';
    const btn = root.querySelector('#fmSave .go-l'); btn.textContent = dirty() ? 'Save fox' : 'Saved';
    root.querySelector('#fmSave').disabled = !dirty();
    root.querySelector('#fmStatus').textContent = `Your fox: ${ORDER.map((k) => item(k, a[k])?.name).filter(Boolean).join(', ')}`;
  };
  const drawOpts = () => {
    root.querySelector('#fmOpts').innerHTML = [...PARTS[part]].sort((x, y) => !!x.unlock - !!y.unlock).map((o) => {
      const ok = open(o), on = a[part] === o.id, earned = !!o.unlock && ok;
      return `<button type="button" class="fm-opt holo" data-holo data-holo-small data-id="${o.id}" data-foil="${earned}" data-locked="${!ok}" aria-pressed="${on}" aria-label="${esc(o.name + (ok ? '' : ', locked') + (on ? ', selected' : ''))}">
        <span class="fm-mini" aria-hidden="true">${foxSVG({ ...a, [part]: o.id }, { size: 72 })}</span><span class="fm-name">${esc(o.name)}</span>
        ${ok ? '' : `<span class="fm-lock" aria-hidden="true">${LOCK}</span>`}${earned ? '<span class="fm-earned">Earned</span>' : ''}</button>`;
    }).join('');
  };
  const drawNote = () => {
    root.querySelector('#fmNote').innerHTML = note ? `<div class="fm-note fade-in" role="status">${LOCK}<span><b>${esc(note.name)}</b> is locked. ${esc(note.how)}.${note.follow ? ` <button type="button" id="fmFollow">Follow to unlock it</button>` : ''}</span></div>` : '';
  };
  const drawGoals = () => {
    const s = stats();
    root.querySelector('#fmGoals').innerHTML = GOALS.map(([k, label, unit]) => {
      const have = s[k] || 0;
      const next = ORDER.flatMap((p) => PARTS[p]).filter((it) => it.unlock?.kind === k && it.unlock.n > have).sort((x, y) => x.unlock.n - y.unlock.n)[0];
      const pct = next ? Math.round((100 * have) / next.unlock.n) : 100;
      return `<div class="fm-goal"><div class="fm-goal-h"><span>${label}</span><b>${unit(have)}</b></div><div class="fm-bar">${fillBar(0, pct)}</div>
        <div class="fm-goal-n">${next ? `${(next.unlock.n - have).toLocaleString()} more for ${esc(next.name)}` : 'Everything unlocked'}</div></div>`;
    }).join('');
    runFills(root.querySelector('#fmGoals'));
  };
  const save = () => {
    saved = { ...a };
    saveAvatar(client, a);
    document.querySelectorAll('#acctBtn').forEach((b) => { b.innerHTML = foxSVG(a, { size: 34 }); });
    drawCard();
  };

  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-part]');
    if (t) { part = t.dataset.part; note = null; root.querySelectorAll('.fm-tab').forEach((b) => b.setAttribute('aria-selected', String(b === t))); drawOpts(); drawNote(); return; }
    const o = e.target.closest('.fm-opt');
    if (o) {
      const it = item(part, o.dataset.id);
      if (!open(it)) { note = { name: it.name, how: unlockText(it.unlock), follow: !!followUrl(it), item: it }; drawNote(); return; }
      a = { ...a, [part]: it.id }; note = null; drawCard(); drawOpts(); drawNote(); return;
    }
    if (e.target.closest('#fmFollow') && note?.item) {
      // Follow items unlock when tapped (we can't check follows): open the page, then unlock the whole set.
      window.open(followUrl(note.item), '_blank', 'noopener');
      const set = followSet(note.item); set.forEach(([, x]) => earnFoxItem(x.id));
      toast(`Thanks for following! Unlocked: ${set.map(([, x]) => x.name).join(', ')}.`, 'good');
      a = { ...a, [part]: note.item.id }; note = null; drawCard(); drawOpts(); drawNote();
      foilSweep(root.querySelector('#fxCard'));
      return;
    }
    if (e.target.closest('#fmSave')) return save();
    if (e.target.closest('#fmShuffle')) {
      const r = defaultAvatar(Math.random().toString(36));
      a = { ...r, fur: a.fur }; note = null; drawCard(); drawOpts(); drawNote(); return;
    }
    if (e.target.closest('#fmShare')) { if (dirty()) save(); openShare('fox'); }
  });

  drawCard(); drawOpts(); drawNote(); drawGoals();
  const stopHolo = bindHolo(root);
  // Leaving with unsaved changes keeps them, like before (the old page saved on every pick).
  return () => { stopHolo(); if (dirty()) save(); };
}

