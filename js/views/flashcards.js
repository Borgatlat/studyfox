// Flashcards: library, editor/import, review (spaced repetition, js/srs.js), Learn, Test, Match, share links.
import { icon, sticker } from '../ui/icon-map.js';
import { foxSVG, cleanAvatar } from '../avatar.js';
import { memberCards, myAvatar } from '../members.js';
import { $, $$, esc, toast, uid, b64enc, b64dec, fmtTime, rng, newSeed } from '../util.js';
import { store } from '../store.js';
import { BUILTIN_DECKS } from '../content/decks.js';
import { modal, confirmBox } from '../tools.js';
import { parseImport, importPrefs } from '../cardimport.js';
import { db, cloudEnabled } from '../cloud.js';
import { uiIcon, sfIcon } from '../ui/icon.js';
import { today } from '../store.js';
import { KNOWN_DAYS, NEW_PER_DAY, counts, nextDue, nextText, withIds } from '../srs.js';
import { deckCounts, deckProg, deckQueue, freshLeft, learnCard, learnLevel, missCards, rateCard, resetDeck, resetLearn, toggleStar } from '../cards-data.js';

const getSet = (id) => BUILTIN_DECKS.find((d) => d.id === id) || store.getSet(id);
const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const shuffle = (a) => rng(newSeed()).shuffle(a);

function notFound(root) { root.innerHTML = `<div class="page narrow"><h1>Set not found</h1><a class="btn" href="#/flashcards">Back to flashcards</a></div>`; }

// A deck tile (canvas: Flashcards). `big` is the "Your decks" style with progress.
function setCard(s, big = false) {
  const c = big ? deckCounts(s) : null, pct = c && s.cards.length ? Math.round((100 * c.learned) / s.cards.length) : 0;
  const href = `#/flashcards/${encodeURIComponent(s.id)}`;
  if (!big) return `<a class="fc-card" href="${href}"><span class="fc-k">${esc(s.tag || 'Your deck')}</span><b>${esc(s.title)}</b><span class="fc-n">${s.cards.length} cards</span></a>`;
  return `<a class="fc-card big" href="${href}">
    <span class="fc-k">${sfIcon('flashcards', 32)}${esc(s.tag || 'Your deck')}</span>
    <span><b>${esc(s.title)}</b><span class="fc-n">${s.cards.length} cards</span></span>
    <span class="fc-p"><span class="hd-bar"><i style="width:${pct}%"></i></span><span><span class="${c.due ? 'on' : ''}">${c.due ? `${c.due} due today` : c.learned ? `${c.learned} of ${s.cards.length} learned` : c.fresh < c.total ? 'Started' : 'Not started'}</span><em>${c.due ? 'Review' : 'Study'}</em></span></span>
  </a>`;
}

export function libraryView(root) {
  const st = { q: '', tag: 'All' };
  const tags = ['All', ...new Set(BUILTIN_DECKS.map((d) => d.tag).filter(Boolean))];
  function draw() {
    const hit = (s) => !st.q || norm(`${s.title} ${s.desc || ''} ${s.tag || ''}`).includes(norm(st.q));
    const studied = BUILTIN_DECKS.filter((d) => store.data().setProgress[d.id]?.last);
    const mine = [...store.sets(), ...studied].filter(hit);
    const built = BUILTIN_DECKS.filter((s) => hit(s) && (st.tag === 'All' || s.tag === st.tag));
    $('#lists', root).innerHTML = `
      <section class="cr-sec"><h2>Your decks</h2>
        ${mine.length ? `<div class="fc-grid big">${mine.map((s) => setCard(s, true)).join('')}</div>`
          : `<div class="fc-empty">${sfIcon('flashcards', 48)}<span><b>No decks yet.</b> Paste your notes and they turn into cards, or study a free deck below.</span><a class="go green" href="#/flashcards/new">Make your first deck</a></div>`}
      </section>
      <section class="cr-sec fc-by"><h2>Decks by course</h2>
        <div class="qb-chipsrow" role="group" aria-label="Filter decks by subject">${tags.map((t) => `<button type="button" class="qb-chip" data-tag="${esc(t)}" aria-pressed="${st.tag === t}">${esc(t)}</button>`).join('')}</div>
        ${built.length ? `<div class="fc-grid">${built.map((s) => setCard(s)).join('')}</div>` : `<p class="hd-empty">No decks match that. Try a shorter word, or pick <b>All</b>.</p>`}
      </section>`;
  }
  root.innerHTML = `
  <div class="cr fcl sf-wrap">
    <div class="qb-head">
      <div><h1 class="qb-h1">Flashcards</h1><p class="sf-lead">Study a ready-made deck, or <b>turn your own notes</b> into one. Flashcards, Learn, Test and Match, with no ads and no limits.</p></div>
      <div class="fcl-ctas"><a class="go green lg" href="#/flashcards/new">Make a deck from your notes</a><label class="cr-search">${uiIcon('search')}<input id="search" type="search" placeholder="Search decks" aria-label="Search decks"></label></div>
    </div>
    <div id="lists"></div>
  </div>`;
  $('#search', root).addEventListener('input', (e) => { st.q = e.target.value; draw(); });
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-tag]'); if (b) { st.tag = b.dataset.tag; draw(); } });
  draw();
}
// ---------- Editor ----------
export function editView(root, { id } = {}) {
  const existing = id ? store.getSet(id) : null;
  if (id && !existing) return notFound(root);
  const set = existing ? { ...JSON.parse(JSON.stringify(existing)), cards: withIds(existing.cards) } : { title: '', desc: '', cards: [{ t: '', d: '' }, { t: '', d: '' }, { t: '', d: '' }] };
  function rowHTML(c, i) {
    return `<div class="edit-row card" data-i="${i}"${c.id ? ` data-id="${esc(c.id)}"` : ''}><div class="row between"><span class="muted">${i + 1}</span><button class="icon-btn" data-del="${i}" title="Delete card" aria-label="Delete card">${icon('trash')}</button></div>
      <div class="grid2"><label>Term<textarea rows="1" data-f="t">${esc(c.t)}</textarea></label><label>Definition<textarea rows="1" data-f="d">${esc(c.d)}</textarea></label></div></div>`;
  }
  function draw() {
    root.innerHTML = `
    <div class="page narrow-wide">
      <div class="row between wrap gap"><h1>${existing ? 'Edit set' : 'Create a new study set'}</h1><div class="row gap"><button class="btn" id="importBtn">${uiIcon('add')} Import</button><button class="btn primary" id="save">${existing ? 'Save' : 'Create'}</button></div></div>
      <div class="card stack"><label>Title<input id="title" value="${esc(set.title)}" placeholder='e.g. "Unit 3 vocab"'></label><label>Description<textarea id="desc" rows="2" placeholder="Add a description…">${esc(set.desc)}</textarea></label></div>
      <div id="rows" class="stack">${set.cards.map(rowHTML).join('')}</div>
      <button class="btn block dashed" id="addRow">＋ Add card</button>
      <div class="row end"><button class="btn primary lg" id="save2">${existing ? 'Save' : 'Create'}</button></div>
    </div>`;
    autosize();
  }
  const autosize = () => $$('textarea', root).forEach((t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; });
  function sync() {
    set.title = $('#title', root).value; set.desc = $('#desc', root).value;
    $$('.edit-row', root).forEach((r) => { const i = +r.dataset.i; set.cards[i] = { ...(r.dataset.id ? { id: r.dataset.id } : {}), t: $('[data-f=t]', r).value, d: $('[data-f=d]', r).value }; });
  }
  function save() {
    sync();
    const cards = set.cards.map((c) => ({ ...(c.id ? { id: c.id } : {}), t: c.t.trim(), d: c.d.trim() })).filter((c) => c.t || c.d); // each card keeps its id, and its progress
    if (!set.title.trim()) return toast('Give your set a title.', 'bad');
    if (cards.length < 2) return toast('Add at least two cards.', 'bad');
    const sid = store.upsertSet({ ...(existing || {}), title: set.title.trim(), desc: set.desc.trim(), cards });
    toast('Saved!', 'good'); location.hash = '#/flashcards/' + sid;
  }
  root.addEventListener('input', (e) => { if (e.target.tagName === 'TEXTAREA') { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 2 + 'px'; } });
  root.addEventListener('keydown', (e) => {
    // Tab from the last definition adds a new card, like Quizlet
    if (e.key === 'Tab' && !e.shiftKey && e.target.dataset.f === 'd' && e.target.closest('.edit-row') === $$('.edit-row', root).at(-1)) {
      e.preventDefault(); sync(); set.cards.push({ t: '', d: '' }); draw(); $$('.edit-row', root).at(-1).querySelector('textarea').focus();
    }
  });
  root.addEventListener('click', (e) => {
    const t = e.target;
    if (t.id === 'addRow') { sync(); set.cards.push({ t: '', d: '' }); draw(); $$('.edit-row', root).at(-1).querySelector('textarea').focus(); }
    if (t.closest('[data-del]')) { sync(); set.cards.splice(+t.closest('[data-del]').dataset.del, 1); if (!set.cards.length) set.cards.push({ t: '', d: '' }); draw(); }
    if (t.id === 'save' || t.id === 'save2') save();
    if (t.id === 'importBtn') {
      sync();
      const pr = importPrefs(store.data().settings);
      const dot = (name, v) => `<input type="radio" name="${name}" value="${v}" ${pr[name] === v ? 'checked' : ''}>`;
      const radio = (name, v, label) => `<label class="radio">${dot(name, v)} ${label}</label>`;
      const m = modal(`<p class="muted">Copy and paste your data from Word, Excel, Google Docs, or Quizlet's export.</p>
        <textarea id="impText" rows="9" placeholder="Word 1&#9;Definition 1&#10;Word 2&#9;Definition 2"></textarea>
        <div class="grid2"><div><b>Between term and definition</b>${radio('sep', 'tab', 'Tab')}${radio('sep', 'comma', 'Comma')}${radio('sep', 'dash', 'Dash ( - )')}
          <label class="radio custom-sep">${dot('sep', 'custom')} Custom<input id="cSep" maxlength="20" placeholder="e.g. :" value="${esc(pr.cSep)}"></label></div>
        <div><b>Between cards</b>${radio('row', 'nl', 'New line')}${radio('row', 'semi', 'Semicolon')}
          <label class="radio custom-sep">${dot('row', 'custom')} Custom<input id="cRow" maxlength="20" placeholder="e.g. |" value="${esc(pr.cRow)}"></label></div></div>
        <p class="muted small">Custom separators can be any text. Use \\n for a new line and \\t for a tab.</p>
        <div class="muted small" id="impPrev">0 cards detected</div>
        <div class="row end gap"><button class="btn ghost" data-close>Cancel</button><button class="btn primary" id="impGo">Import</button></div>`, { title: 'Import cards', wide: true });
      const opts = () => ({
        sep: m.el.querySelector('[name=sep]:checked').value, row: m.el.querySelector('[name=row]:checked').value,
        cSep: $('#cSep', m.el).value, cRow: $('#cRow', m.el).value,
      });
      const parse = () => { const o = opts(); return parseImport($('#impText', m.el).value, o.sep, o.row, o.cSep, o.cRow); };
      // Typing in a custom box picks that option.
      const pick = (e) => { if (e.target.id === 'cSep' || e.target.id === 'cRow') e.target.closest('label').querySelector('input[type=radio]').checked = true; };
      const prev = (e) => { pick(e); $('#impPrev', m.el).textContent = `${parse().length} cards detected`; };
      m.el.addEventListener('input', prev);
      m.el.addEventListener('change', prev);
      $('#impGo', m.el).onclick = () => {
        const cards = parse();
        if (!cards.length) return toast('No cards found. Check your separators.', 'bad');
        store.data().settings.importSep = opts(); store.save();
        set.cards = set.cards.filter((c) => c.t || c.d).concat(cards); m.close(); draw(); toast(`Imported ${cards.length} cards.`, 'good');
      };
    }
  });
  draw();
}

// ---------- Set overview + flip viewer ----------
export function setView(root, { id }) {
  const s = getSet(id);
  if (!s) return notFound(root);
  const { p } = deckProg(s);
  p.last = Date.now(); store.save(); // shows the set under "Pick up where you left off"
  // Review (the default): due cards and today's new ones, rated Again, Hard, Good or Easy (js/srs.js).
  // Practice: every card in a Know / Still learning round that doesn't change the schedule. The round is saved in the
  // deck's progress, which the app shares, so leaving the page doesn't lose it.
  const ids = () => deckProg(s).ids, at = (cid) => ids().indexOf(cid);
  const all = () => s.cards.map((_, i) => i);
  const valid = (a = []) => a.filter((i) => i < s.cards.length);
  const sv = p.session?.size ? p.session : null;
  const st = { mode: sv ? 'practice' : 'review', i: 0, flipped: false, back: false, shuffled: !!sv?.shuffle, starredOnly: !!sv?.starred,
    queue: sv ? valid(sv.queue) : all(), known: valid(sv?.known), learning: valid(sv?.learning), size: sv?.size || s.cards.length, rated: 0 };
  const deck = () => st.queue;
  const saveRound = () => { p.session = st.mode === 'practice' ? { queue: st.queue, known: st.known, learning: st.learning, size: st.size, shuffle: st.shuffled, starred: st.starredOnly } : null; store.save(); };
  function newRound(only) {
    let q = only || all();
    if (st.starredOnly && !only) q = q.filter((i) => p.stars.includes(ids()[i]));
    st.mode = 'practice';
    st.queue = st.shuffled ? shuffle(q) : q; st.known = []; st.learning = []; st.size = st.queue.length; st.i = 0; st.flipped = false;
    saveRound(); drawCard();
  }
  function sort(knowIt) {
    const ci = st.queue[st.i];
    if (ci == null) return;
    p.studied = (p.studied || 0) + 1; p.last = Date.now();
    store.data().activity[today()] = (store.data().activity[today()] || 0) + 1;
    (knowIt ? st.known : st.learning).push(ci);
    st.queue = st.queue.filter((x) => x !== ci); st.flipped = false;
    saveRound(); drawCard();
  }
  function rateNow(grade) {
    const cid = st.cur;
    if (!cid || !st.flipped || st.mode !== 'review') return;
    rateCard(s, cid, grade); st.rated++; st.flipped = false;
    drawCard(); draw(true);
  }

  const cardHTML = (ci, rateRow) => {
    const c = s.cards[ci], cid = ids()[ci], on = p.stars.includes(cid);
    const front = st.back ? c.d : c.t, backTxt = st.back ? c.t : c.d;
    const starBtn = `<span class="fs-star${on ? ' on' : ''}" role="button" tabindex="0" data-star="${esc(cid)}" aria-label="${on ? 'Unstar' : 'Star'} this card">${uiIcon('star', 20)}</span>`;
    return `<div class="fs-wrap${st.flipped ? ' flipped' : ''}" id="fsWrap">
        <div class="fs-scene"><button type="button" class="fs-card" id="flip" aria-label="${esc(front)}. Click to flip.">
          <span class="fs-in">
            <span class="fs-face front">${starBtn}<small>${st.back ? 'DEFINITION' : 'TERM'}</small><span class="fs-term">${esc(front)}</span></span>
            <span class="fs-face back">${starBtn}<small>${esc(st.back ? 'TERM' : c.t)}</small><span class="fs-def">${esc(backTxt)}</span></span>
          </span>
        </button></div>
        <div class="fs-show"><button type="button" class="go lg" data-showans>Show answer</button><span>Or click the card. Space flips it.</span></div>
        ${rateRow}
      </div>`;
  };
  function drawCard() {
    const box = $('#viewer', root);
    const bar = (n, label) => { const b = $('#fsBar', root), l = $('#fsLabel', root); if (b) b.style.width = `${n}%`; if (l) l.textContent = label; };
    if (st.mode === 'review') {
      const q = deckQueue(s), now = Date.now(), { p: pr, ids: list } = deckProg(s);
      const c = counts(list, pr, now), left = q.length;
      bar(st.rated + left ? (100 * st.rated) / (st.rated + left) : 100, left ? `${left} to go${st.rated ? `, ${st.rated} done` : ''}` : '');
      if (!left) {
        st.cur = null;
        const next = nextDue(list, pr, now), fresh = c.fresh && !freshLeft();
        box.innerHTML = `<div class="fs-done">${sfIcon('correct', 64)}<h2>${st.rated ? 'All caught up.' : 'Nothing due right now.'}</h2>
          <p>${st.rated ? `You reviewed <b>${st.rated} card${st.rated === 1 ? '' : 's'}</b>. ` : ''}${next ? `The next ${next - now < 2 * 864e5 && new Date(next).getDate() !== new Date(now).getDate() ? 'cards come back tomorrow' : `card comes back ${new Date(next).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}`}.` : ''}${fresh ? ` That’s ${NEW_PER_DAY} new cards for today, so the rest wait for tomorrow.` : ''}</p>
          <div class="fs-done-b"><button type="button" class="go green lg" data-round="all">Practice every card</button><a class="go ghost lg" href="#/flashcards">Back to decks</a></div>
          <p class="fs-n">Practice doesn’t change when cards come back.</p></div>`;
        return;
      }
      st.cur = q[0];
      const ci = at(q[0]), e = pr.cards[q[0]], isNew = !e;
      const grades = [['Again', 1, 'again'], ['Hard', 2, 'hard'], ['Good', 3, 'good'], ['Easy', 4, 'easy']];
      box.innerHTML = `<p class="fs-kind">${isNew ? 'New card' : e.s === 'learn' ? 'Learning' : 'Review'}</p>${cardHTML(ci, `<div class="fs-rate"><b>How well did you know it?</b><div role="group" aria-label="Rate this card">
          ${grades.map(([l, g, c2]) => `<button type="button" class="fs-r ${c2}" data-grade="${g}" title="Shortcut: ${g}"><b>${l}</b><span>${nextText(e, g, now)}</span></button>`).join('')}
        </div></div>`)}
        <div class="fs-nav"><div class="fs-piles"><span><i class="k"></i>Due <b>${c.due}</b></span><span><i class="l"></i>New today <b>${Math.min(c.fresh, freshLeft())}</b></span></div></div>`;
      return;
    }
    const d = deck();
    const piles = `<div class="fs-piles"><span><i class="k"></i>Know <b>${st.known.length}</b></span><span><i class="l"></i>Still learning <b>${st.learning.length}</b></span></div>`;
    const label = !st.size ? '' : d.length ? `Practice: card ${st.size - d.length + 1} of ${st.size}` : `All ${st.size} cards`;
    if (!st.size) { box.innerHTML = `<div class="fs-done"><p>No starred cards yet. Tap the star on a card to save it here.</p></div>${opts()}`; bar(0, ''); return; }
    if (!d.length) {
      bar(100, label);
      box.innerHTML = `<div class="fs-done">${sfIcon('correct', 64)}<h2>${st.learning.length ? 'Round done.' : 'Deck done.'}</h2>
        <p>You know <b>${st.known.length} card${st.known.length === 1 ? '' : 's'}</b>.${st.learning.length ? ` ${st.learning.length} ${st.learning.length === 1 ? 'is' : 'are'} still worth another look.` : ''}</p>
        <div class="fs-done-b">${st.learning.length ? `<button type="button" class="go green lg" data-round="learning">Study the ${st.learning.length} again</button>` : ''}<button type="button" class="go${st.learning.length ? ' line' : ' green'} lg" data-round="all">Restart all cards</button><button type="button" class="go ghost lg" data-mode="review">Back to review</button></div></div>${piles}`;
      return;
    }
    st.i = Math.min(st.i, d.length - 1);
    bar(((st.size - d.length) / st.size) * 100, label);
    box.innerHTML = `${cardHTML(d[st.i], `<div class="fs-rate two"><b>Did you know it?</b><div role="group" aria-label="Sort this card">
          <button type="button" class="fs-r again" data-sort="0" title="Shortcut: 1"><b>Still learning</b><span>See it again</span></button><button type="button" class="fs-r good" data-sort="1" title="Shortcut: 2"><b>Know it</b><span>Set it aside</span></button>
        </div></div>`)}
      <div class="fs-nav"><button type="button" class="fs-arrow" data-nav="-1" aria-label="Previous card">${uiIcon('chevron-back', 20)}</button>${piles}<button type="button" class="fs-arrow" data-nav="1" aria-label="Next card">${uiIcon('chevron-forward', 20)}</button></div>
      ${opts()}`;
  }
  const opts = () => `<div class="fs-opts"><button type="button" class="qb-chip" aria-pressed="${st.shuffled}" data-opt="shuffle">${uiIcon('shuffle')} Shuffle</button><button type="button" class="qb-chip" aria-pressed="${st.starredOnly}" data-opt="starred">${uiIcon('star')} Starred only</button><button type="button" class="qb-chip" aria-pressed="${st.back}" data-opt="side">${uiIcon('swap-horizontal')} Definition first</button><button type="button" class="qb-chip" data-mode="review">${uiIcon('refresh')} Back to review</button></div>`;
  // headOnly: only the counts in the header change (after a rating), so the card isn't redrawn twice.
  function draw(headOnly) {
    const { ids: list, p: pr } = deckProg(s), c = counts(list, pr, Date.now()), sid = encodeURIComponent(s.id);
    const lead = `${s.desc ? `${esc(s.desc)} ` : ''}<b>${s.cards.length} cards</b>: ${c.due ? `<b>${c.due} due today</b>, ` : ''}${c.learned} learned, ${c.fresh} new.`;
    if (headOnly) { const l = $('#fsLead', root); if (l) l.innerHTML = lead; return; }
    root.innerHTML = `
    <div class="fs sf-wrap">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/flashcards">Flashcards</a><span aria-hidden="true">/</span><span aria-current="page">${esc(s.title)}</span></nav>
      <div class="fs-head">
        <div><span class="cr-k">${sfIcon('flashcards', 32)}${esc(s.tag || (s.builtin ? 'Free deck' : 'Your deck'))}</span><h1 class="qb-h1">${esc(s.title)}</h1>
          <p class="sf-lead" id="fsLead">${lead}</p></div>
        <div class="fs-modes">
          <a class="fs-mode" href="#/flashcards/${sid}/learn">${sfIcon('tutor', 24)}Learn</a>
          <a class="fs-mode" href="#/flashcards/${sid}/test">${sfIcon('test', 24)}Test</a>
          <a class="fs-mode" href="#/flashcards/${sid}/match">${sfIcon('race', 24)}Match</a>
          <button type="button" class="fs-mode" id="setShareBtn">${sfIcon('share', 24)}Share</button>
        </div>
      </div>
      <section class="fs-stage" aria-label="Study">
        <div class="fs-top"><span class="fs-bar"><i id="fsBar"></i></span><span id="fsLabel" role="status"></span></div>
        <div id="viewer"></div>
      </section>
      <div class="fs-meta">
        <span>${s.builtin ? 'Free study deck. Make a copy to edit it.' : 'Your deck.'} Cards come back right before you’d forget them, with up to ${NEW_PER_DAY} new cards a day across your decks.</span>
        <span class="fs-meta-b">${s.builtin ? '<button type="button" class="go line sm" id="copyBtn">Make an editable copy</button>' : `<a class="go line sm" href="#/flashcards/${sid}/edit">${uiIcon('create')} Edit</a><button type="button" class="go line sm" id="exportBtn">Export</button><button type="button" class="go line sm danger" id="delBtn">${uiIcon('trash')} Delete</button>`}${Object.keys(pr.cards).length ? '<button type="button" class="go line sm" id="resetProg">Reset progress</button>' : ''}</span>
      </div>
      <section class="cr-sec"><h2>Every card <span>${s.cards.length}</span></h2>
        <div class="fs-terms">${s.cards.map((card, i) => { const cid = list[i], e = pr.cards[cid], on = pr.stars.includes(cid); return `<div class="fs-term"><b>${esc(card.t)}</b><span>${esc(card.d)}</span><span class="fs-term-s">${e?.s === 'review' && e.ivl >= KNOWN_DAYS ? '<em>Learned</em>' : ''}<span class="fs-star${on ? ' on' : ''}" role="button" tabindex="0" data-star="${esc(cid)}" aria-label="${on ? 'Unstar' : 'Star'} ${esc(card.t)}">${uiIcon('star', 20)}</span></span></div>`; }).join('')}</div>
      </section>
    </div>`;
    drawCard();
  }
  function go(n) { if (st.mode !== 'practice') return; const d = deck(); if (!d.length) return; st.i = (st.i + n + d.length) % d.length; st.flipped = false; drawCard(); }
  root.addEventListener('click', (e) => {
    const t = e.target;
    const star = t.closest('[data-star]');
    if (star) { e.stopPropagation(); toggleStar(s, star.dataset.star); return draw(); }
    if (t.closest('#flip') || t.closest('[data-showans]')) { st.flipped = !st.flipped; $('#fsWrap', root)?.classList.toggle('flipped', st.flipped); return; }
    const nav = t.closest('[data-nav]'); if (nav) return go(+nav.dataset.nav);
    const grade = t.closest('[data-grade]'); if (grade) return rateNow(+grade.dataset.grade);
    const opt = t.closest('[data-opt]')?.dataset.opt;
    // Shuffle only reorders the cards you haven't sorted yet; the piles stay.
    if (opt === 'shuffle') { st.shuffled = !st.shuffled; st.queue = st.shuffled ? shuffle(st.queue) : all().filter((i) => st.queue.includes(i)); st.i = 0; st.flipped = false; saveRound(); drawCard(); }
    if (opt === 'starred') { st.starredOnly = !st.starredOnly; newRound(); }
    if (t.closest('[data-mode]')) { st.mode = 'review'; st.flipped = false; saveRound(); return drawCard(); }
    const srt = t.closest('[data-sort]'); if (srt) return sort(srt.dataset.sort === '1');
    const rnd = t.closest('[data-round]')?.dataset.round;
    if (rnd) return newRound(rnd === 'learning' ? [...st.learning] : undefined);
    if (opt === 'side') { st.back = !st.back; st.flipped = false; drawCard(); }
    if (t.id === 'copyBtn') { const nid = store.upsertSet({ title: s.title + ' (copy)', desc: s.desc, cards: s.cards.map((c) => ({ ...c })) }); toast('Copied to your sets.', 'good'); location.hash = '#/flashcards/' + nid + '/edit'; }
    if (t.id === 'delBtn') confirmBox(`Delete "${esc(s.title)}"? This can't be undone.`, { ok: 'Delete', danger: true }).then((ok) => { if (ok) { store.deleteSet(s.id); location.hash = '#/flashcards'; } });
    if (t.id === 'resetProg') confirmBox('Start this deck over? Every card goes back to new. This can’t be undone.', { ok: 'Reset', danger: true }).then((ok) => { if (ok) { resetDeck(s); st.mode = 'review'; st.rated = 0; draw(); } });
    if (t.id === 'exportBtn') modal(`<p class="muted">Tab-separated. Paste into a spreadsheet or another flashcard app.</p><textarea rows="10" readonly>${esc(s.cards.map((c) => `${c.t}\t${c.d}`).join('\n'))}</textarea>`, { title: 'Export', wide: true });
    if (t.closest('#setShareBtn')) {
      const url = `${location.origin}${location.pathname}#/share/${b64enc(JSON.stringify({ t: s.title, d: s.desc, c: s.cards.map((c) => [c.t, c.d]) }))}`;
      const m = modal(`<p>Anyone with this link can view and save a copy of this set. No account needed.</p><div class="row gap"><input id="shareUrl" readonly value="${esc(url)}"><button class="btn primary" id="copyUrl">Copy</button></div>${url.length > 8000 ? '<p class="warnline small">This set is large, so the link is very long. Some apps may cut it off; use Export instead.</p>' : ''}`, { title: 'Share this set' });
      $('#copyUrl', m.el).onclick = () => { navigator.clipboard?.writeText(url).then(() => toast('Link copied!', 'good'), () => { $('#shareUrl', m.el).select(); }); };
    }
  });
  const onKey = (e) => {
    if (e.target.closest('input,textarea') || document.querySelector('.modal-wrap')) return;
    if (e.key === ' ') { e.preventDefault(); $('#flip', root)?.click(); }
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (st.mode === 'review' && /^[1-4]$/.test(e.key)) rateNow(+e.key);
    if (st.mode === 'practice' && (e.key === '1' || e.key === '2')) sort(e.key === '2');
  };
  addEventListener('keydown', onKey);
  draw();
  return () => removeEventListener('keydown', onKey);
}

// ---------- Learn (adaptive: multiple choice → written → mastered) ----------
export function learnView(root, { id }) {
  const s = getSet(id);
  if (!s) return notFound(root);
  if (s.cards.length < 4) { root.innerHTML = `<div class="page narrow"><h1>Learn needs at least 4 cards</h1><a class="btn" href="#/flashcards/${encodeURIComponent(id)}">Back</a></div>`; return; }
  const ids = deckProg(s).ids;
  const st = { round: [], pos: 0, answered: false, withTerm: false, roundResults: [] };
  const lvl = (i) => learnLevel(s, ids[i]);
  const mastered = () => s.cards.filter((_, i) => lvl(i) >= 2).length;

  function newRound() {
    const pool = shuffle(s.cards.map((_, i) => i).filter((i) => lvl(i) < 2));
    pool.sort((a, b) => lvl(b) - lvl(a)); // finish nearly-learned terms first
    st.round = pool.slice(0, 7); st.pos = 0; st.roundResults = [];
    draw();
  }
  const promptOf = (i) => (st.withTerm ? s.cards[i].d : s.cards[i].t);
  const answerOf = (i) => (st.withTerm ? s.cards[i].t : s.cards[i].d);

  function draw() {
    const total = s.cards.length, m = mastered();
    const head = `<div class="learn-head"><a class="small" href="#/flashcards/${encodeURIComponent(id)}">← ${esc(s.title)}</a><div class="bar"><i class="good" style="width:${(100 * m) / total}%"></i></div><span class="muted small">${m} / ${total} mastered</span>
      <label class="small toggle"><input type="checkbox" id="withTerm" ${st.withTerm ? 'checked' : ''}> Answer with term</label></div>`;
    if (m === total) {
      root.innerHTML = `<div class="page narrow">${head}<div class="card center-card"><div class="big-emoji">${sticker('trophy')}</div><h2>You've mastered every term!</h2><p class="muted">Keep them fresh with a practice test or a round of Match.</p><div class="row gap center"><a class="btn primary" href="#/flashcards/${encodeURIComponent(id)}/test">Take a test</a><button class="btn" id="restart">Start over</button></div></div></div>`;
      return;
    }
    if (st.pos >= st.round.length) {
      const right = st.roundResults.filter(Boolean).length;
      root.innerHTML = `<div class="page narrow">${head}<div class="card center-card"><h2>Round complete</h2><p class="muted">${right} of ${st.roundResults.length} correct this round. ${mastered()} of ${s.cards.length} terms mastered overall.</p><button class="btn primary lg" id="next">Continue</button></div></div>`;
      return;
    }
    const i = st.round[st.pos];
    const written = lvl(i) >= 1;
    let body;
    if (!written) {
      const others = shuffle(s.cards.map((_, j) => j).filter((j) => j !== i && norm(answerOf(j)) !== norm(answerOf(i)))).slice(0, 3);
      const opts = shuffle([i, ...others]);
      body = `<p class="muted small">Choose the matching ${st.withTerm ? 'term' : 'definition'}</p><div class="learn-opts">${opts.map((j, k) => `<button class="lopt" data-opt="${j}"><span class="letter">${k + 1}</span>${esc(answerOf(j))}</button>`).join('')}</div>`;
    } else {
      body = `<p class="muted small">Type the ${st.withTerm ? 'term' : 'definition'}</p><form id="wform" class="row gap"><input id="win" autocomplete="off" placeholder="Type the answer"><button class="btn primary">Answer</button></form><button class="link sm" id="dontknow">Don't know?</button>`;
    }
    root.innerHTML = `<div class="page narrow">${head}<div class="card learn-card"><span class="tag ${written ? 'mid' : ''}">${written ? 'Written' : 'Multiple choice'}</span><div class="learn-prompt">${esc(promptOf(i))}</div>${body}<div id="lfb"></div></div></div>`;
    $('#win', root)?.focus();
  }
  function grade(ok, i, typed) {
    if (st.answered) return;
    st.answered = true;
    learnCard(s, ids[i], ok);
    st.roundResults.push(ok);
    if (!ok) st.round.push(i); // see it again this round
    $$('.lopt', root).forEach((b) => { const j = +b.dataset.opt; b.disabled = true; if (j === i) b.classList.add('correct'); });
    $('#lfb', root).innerHTML = ok
      ? `<div class="feedback ok"><b>${rng(newSeed()).pick(['Nice!', 'Great job!', 'Correct!', "You've got it!"])}</b></div>`
      : `<div class="feedback bad"><b>Not quite.</b> Correct answer: <b>${esc(answerOf(i))}</b>${typed != null ? `<br><span class="muted">You wrote: ${esc(typed) || '—'}</span> <button class="link sm" id="override">I was right</button>` : ''}</div>`;
    const cont = document.createElement('button');
    cont.className = 'btn primary'; cont.id = 'cont'; cont.textContent = 'Continue';
    $('#lfb', root).appendChild(cont); cont.focus();
    $('#override', root)?.addEventListener('click', () => { learnCard(s, ids[i], true); learnCard(s, ids[i], true); st.round.pop(); st.roundResults[st.roundResults.length - 1] = true; store.save(); advance(); });
  }
  function advance() { st.pos++; st.answered = false; draw(); }
  root.addEventListener('click', (e) => {
    const t = e.target;
    const o = t.closest('[data-opt]');
    if (o && !st.answered) { const i = st.round[st.pos], j = +o.dataset.opt; if (j !== i) o.classList.add('wrong'); grade(j === i, i); }
    if (t.id === 'cont') advance();
    if (t.id === 'next') newRound();
    if (t.id === 'dontknow') grade(false, st.round[st.pos], '');
    if (t.id === 'restart') { resetLearn(s); newRound(); }
  });
  root.addEventListener('change', (e) => { if (e.target.id === 'withTerm') { st.withTerm = e.target.checked; st.answered = false; draw(); } });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const i = st.round[st.pos], v = $('#win', root).value;
    const a = norm(answerOf(i)), g = norm(v);
    grade(!!g && (g === a || (a.length > 12 && a.includes(g) && g.length >= a.length * 0.6)), i, v);
  });
  const onKey = (e) => { if (!e.target.closest('input') && /^[1-4]$/.test(e.key)) $$('.lopt', root)[+e.key - 1]?.click(); };
  addEventListener('keydown', onKey);
  newRound();
  return () => removeEventListener('keydown', onKey);
}

// ---------- Test ----------
export function testView(root, { id }) {
  const s = getSet(id);
  if (!s) return notFound(root);
  if (s.cards.length < 4) { root.innerHTML = `<div class="page narrow"><h1>Tests need at least 4 cards</h1><a class="btn" href="#/flashcards/${encodeURIComponent(id)}">Back</a></div>`; return; }
  const cfg = { n: Math.min(20, s.cards.length), tf: true, mc: true, wr: true, withTerm: false };
  let qs = null, graded = false;

  function build() {
    const types = ['tf', 'mc', 'wr'].filter((t) => cfg[t]);
    const order = shuffle(s.cards.map((_, i) => i)).slice(0, cfg.n);
    const ans = (i) => (cfg.withTerm ? s.cards[i].t : s.cards[i].d);
    const prm = (i) => (cfg.withTerm ? s.cards[i].d : s.cards[i].t);
    qs = order.map((i, k) => {
      const type = types[k % types.length];
      if (type === 'tf') {
        const truth = Math.random() < 0.5;
        const shown = truth ? i : shuffle(s.cards.map((_, j) => j).filter((j) => j !== i))[0];
        return { type, i, prompt: prm(i), shown: ans(shown), correct: truth };
      }
      if (type === 'mc') {
        const opts = shuffle([i, ...shuffle(s.cards.map((_, j) => j).filter((j) => j !== i && ans(j) !== ans(i))).slice(0, 3)]);
        return { type, i, prompt: prm(i), opts: opts.map(ans), correct: opts.indexOf(i) };
      }
      return { type, i, prompt: prm(i), correct: ans(i) };
    });
    qs = shuffle(qs).sort((a, b) => ['tf', 'mc', 'wr'].indexOf(a.type) - ['tf', 'mc', 'wr'].indexOf(b.type));
    graded = false;
    drawTest();
  }
  function drawSetup() {
    root.innerHTML = `<div class="page narrow"><a class="small" href="#/flashcards/${encodeURIComponent(id)}">← ${esc(s.title)}</a><h1>Set up your test</h1>
      <div class="card stack">
        <label>Questions (max ${s.cards.length})<input type="number" id="n" min="1" max="${s.cards.length}" value="${cfg.n}"></label>
        <label class="toggle"><input type="checkbox" id="tf" ${cfg.tf ? 'checked' : ''}> True / False</label>
        <label class="toggle"><input type="checkbox" id="mc" ${cfg.mc ? 'checked' : ''}> Multiple choice</label>
        <label class="toggle"><input type="checkbox" id="wr" ${cfg.wr ? 'checked' : ''}> Written</label>
        <label class="toggle"><input type="checkbox" id="withTerm" ${cfg.withTerm ? 'checked' : ''}> Answer with term (instead of definition)</label>
        <button class="btn primary lg" id="create">Create test</button>
      </div></div>`;
  }
  function drawTest() {
    root.innerHTML = `<div class="page narrow"><a class="small" href="#/flashcards/${encodeURIComponent(id)}">← ${esc(s.title)}</a>
      <div class="row between"><h1>Test</h1><button class="btn ghost sm" id="setup">Options</button></div>
      <div id="score"></div>
      <form id="testForm" class="stack">${qs.map((q, k) => `
        <div class="card tq" data-k="${k}"><div class="row between"><span class="muted small">${k + 1} of ${qs.length} · ${q.type === 'tf' ? 'True or false' : q.type === 'mc' ? 'Multiple choice' : 'Written'}</span><span class="tq-mark"></span></div>
          <div class="tq-prompt">${esc(q.prompt)}</div>
          ${q.type === 'tf' ? `<div class="tq-shown">${esc(q.shown)}</div><div class="row gap"><label class="chip"><input type="radio" name="q${k}" value="true"> True</label><label class="chip"><input type="radio" name="q${k}" value="false"> False</label></div>` : ''}
          ${q.type === 'mc' ? `<div class="tq-opts">${q.opts.map((o, j) => `<label class="chip block"><input type="radio" name="q${k}" value="${j}"> ${esc(o)}</label>`).join('')}</div>` : ''}
          ${q.type === 'wr' ? `<input name="q${k}" autocomplete="off" placeholder="Type the answer">` : ''}
          <div class="tq-fb"></div></div>`).join('')}
        <button class="btn primary lg" id="submitTest">Submit test</button>
      </form></div>`;
  }
  function grade() {
    const f = new FormData($('#testForm', root)), missed = [];
    let right = 0;
    qs.forEach((q, k) => {
      const v = f.get('q' + k);
      const ok = q.type === 'tf' ? v === String(q.correct) : q.type === 'mc' ? +v === q.correct && v != null : norm(v || '') === norm(q.correct);
      if (ok) right++;
      const card = $(`.tq[data-k="${k}"]`, root);
      card.classList.add(ok ? 'right' : 'wrongq');
      $('.tq-mark', card).innerHTML = ok ? '<span class="ok">✓ Correct</span>' : '<span class="bad">✗ Incorrect</span>';
      if (!ok) $('.tq-fb', card).innerHTML = `Correct answer: <b>${esc(q.type === 'tf' ? (q.correct ? 'True' : `False (it's "${s.cards[q.i][cfg.withTerm ? 't' : 'd']}")`) : q.type === 'mc' ? q.opts[q.correct] : q.correct)}</b>`;
      if (!ok) missed.push(deckProg(s).ids[q.i]);
    });
    missCards(s, missed); // a missed card that was learned comes back today
    if (qs.length) { const d = store.data(); d.activity[today()] = (d.activity[today()] || 0) + qs.length; }
    store.save();
    graded = true;
    $$('input', $('#testForm', root)).forEach((i) => (i.disabled = true));
    $('#submitTest', root).remove();
    $('#score', root).innerHTML = `<div class="card score-hero slim"><div class="score-main"><span class="muted">Your score</span><b>${Math.round((100 * right) / qs.length)}%</b><span class="muted small">${right} of ${qs.length} correct</span></div><button class="btn primary" id="again">New test</button></div>`;
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  root.addEventListener('click', (e) => {
    const t = e.target;
    if (t.id === 'create') {
      cfg.n = Math.max(1, Math.min(s.cards.length, +$('#n', root).value || 10));
      ['tf', 'mc', 'wr', 'withTerm'].forEach((k) => (cfg[k] = $('#' + k, root).checked));
      if (!cfg.tf && !cfg.mc && !cfg.wr) return toast('Pick at least one question type.');
      build();
    }
    if (t.id === 'setup') drawSetup();
    if (t.id === 'again') build();
  });
  root.addEventListener('submit', (e) => { e.preventDefault(); if (!graded) grade(); });
  build();
}

// ---------- Match ----------
// Leaderboard key: built-in decks by id; personal sets by a hash of their cards, so every copy of a
// shared set competes on one board. The pair count is part of the key so times are comparable.
function boardKey(s, pairs) {
  if (s.builtin) return `${s.id}:${pairs}`;
  let h = 5381;
  for (const ch of s.cards.map((c) => `${c.t}\u0001${c.d}`).sort().join('\u0002')) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `set-${h.toString(36)}-${s.cards.length}:${pairs}`;
}
// "Daniel Johnson" shows as "Daniel J." on the public board.
const boardName = (n) => { const [a, b] = String(n || 'Student').trim().split(/\s+/); return (b ? `${a} ${b[0]}.` : a).slice(0, 40); };

async function fetchBoard(key) {
  if (!cloudEnabled) return [];
  const c = await db();
  const [{ data, error }, { data: blocks }] = await Promise.all([
    c.from('match_scores').select('user_id,name,seconds').eq('set_key', key).order('seconds').limit(300),
    c.from('match_blocks').select('blocked'),
  ]);
  if (error) throw error;
  const seen = new Set((blocks || []).map((b) => b.blocked));
  const top = data.filter((r) => !seen.has(r.user_id) && seen.add(r.user_id)).slice(0, 10);
  // Player numbers, shown instead of names when "Hide names" is on (supabase/member_numbers.sql).
  // Foxes come with them (supabase/fox_avatars.sql).
  const byId = await memberCards(c, top.map((r) => r.user_id));
  return top.map((r) => ({ ...r, no: byId.get(r.user_id)?.no, avatar: byId.get(r.user_id)?.avatar }));
}

export function matchView(root, { id }) {
  const s = getSet(id);
  if (!s) return notFound(root);
  const p = store.progress(s.id);
  const pairs = Math.min(6, s.cards.length);
  const key = boardKey(s, pairs);
  const me = store.user();
  let tiles = [], sel = null, start = 0, penalty = 0, left = 0, iv = null, busy = false, tab = 'all';

  const fmt = (x) => `${Number(x).toFixed(1)}s`;
  const boardHTML = () => `<div class="card match-board"><div class="row between wrap gap"><h2 class="h3">${icon('chart')} Leaderboard</h2>
      <div class="row gap wrap"><label class="consent small"><input type="checkbox" id="hideNames" ${store.data().settings.hideNames ? 'checked' : ''}> <span>Hide names</span></label>
      <div class="seg sm" id="boardTab"><button data-tab="all" class="${tab === 'all' ? 'on' : ''}">Everyone</button><button data-tab="me" class="${tab === 'me' ? 'on' : ''}">My times</button></div></div></div>
      <div id="boardBody"><p class="muted small">Loading...</p></div></div>`;
  async function drawBoard() {
    const el = $('#boardBody', root); if (!el) return;
    if (tab === 'me') {
      const mine = (p.matchTimes || []).slice().sort((a, b) => a.s - b.s).slice(0, 10);
      el.innerHTML = mine.length ? `<ol class="board">${mine.map((r) => `<li><span>${new Date(r.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span><b>${fmt(r.s)}</b></li>`).join('')}</ol>` : '<p class="muted small">Play a round to see your times here.</p>';
      return;
    }
    try {
      const rows = await fetchBoard(key);
      if (tab !== 'all' || !$('#boardBody', root)) return;
      // "Hide names" (Settings, or the box above the board) shows other players by number: Player #123.
      const hide = !!store.data().settings.hideNames;
      el.innerHTML = rows.length ? `<ol class="board">${rows.map((r, i) => { const mine = me?.cloud && r.user_id === me.id; const nm = mine || !hide ? r.name : (r.no ? `Player #${r.no}` : `Player ${i + 1}`); return `<li class="${mine ? 'you' : ''}"><span class="board-who">${foxSVG(mine ? myAvatar() : cleanAvatar(r.avatar, r.user_id), { size: 30 })}${esc(nm)}${mine ? ' (you)' : ''}</span><b>${fmt(r.seconds)}${me?.cloud && !mine ? ` <button class="btn ghost sm" data-report="${esc(r.user_id)}" data-name="${esc(r.name)}">Report</button> <button class="btn ghost sm" data-block="${esc(r.user_id)}" data-name="${esc(nm)}">Block</button>` : ''}</b></li>`; }).join('')}</ol>`
        : '<p class="muted small">No times yet. Be the first on the board.</p>';
      if (!me?.cloud) el.insertAdjacentHTML('beforeend', '<p class="muted small">Sign in with an account that syncs to post your times here.</p>');
    } catch { el.innerHTML = '<p class="muted small">The leaderboard could not load.</p>'; }
  }

  function intro() {
    clearInterval(iv);
    root.innerHTML = `<div class="page narrow center-page"><a class="small" href="#/flashcards/${encodeURIComponent(id)}">← ${esc(s.title)}</a><div class="big-emoji">${sticker('puzzle')}</div><h1>Ready to play?</h1><p class="muted">Match ${pairs} terms with their definitions as fast as you can. Wrong matches add 1 second.</p>${p.matchBest ? `<p>Your best: <b>${fmt(p.matchBest)}</b></p>` : ''}<button class="btn primary lg" id="startMatch">Start game</button>${boardHTML()}</div>`;
    drawBoard();
  }
  function play() {
    const picks = shuffle(s.cards.map((_, i) => i)).slice(0, pairs);
    tiles = shuffle(picks.flatMap((i) => [{ i, txt: s.cards[i].t, kind: 't' }, { i, txt: s.cards[i].d, kind: 'd' }]));
    left = picks.length; sel = null; penalty = 0; busy = false; start = performance.now();
    root.innerHTML = `<div class="page"><div class="row between"><a class="small" href="#/flashcards/${encodeURIComponent(id)}">← ${esc(s.title)}</a><b class="match-time" id="mt">0.0s</b></div>
      <div class="match-grid">${tiles.map((t, k) => `<button class="tile" data-k="${k}">${esc(t.txt)}</button>`).join('')}</div></div>`;
    iv = setInterval(() => { const el = $('#mt', root); if (el) el.textContent = fmt((performance.now() - start) / 1000 + penalty); }, 100);
  }
  async function done() {
    clearInterval(iv);
    const time = Math.round(((performance.now() - start) / 1000 + penalty) * 10) / 10;
    const best = !p.matchBest || time < p.matchBest;
    if (best) p.matchBest = time;
    p.matchTimes = [...(p.matchTimes || []), { s: time, at: Date.now() }].slice(-50);
    store.save();
    root.innerHTML = `<div class="page narrow center-page"><div class="big-emoji">${best ? sticker('medal') : sticker('stopwatch')}</div><h1>${time.toFixed(1)} seconds</h1><p class="muted">${best ? 'New personal best!' : `Your best is ${fmt(p.matchBest)}.`}</p><div class="row gap center"><button class="btn primary lg" id="startMatch">Play again</button><a class="btn" href="#/flashcards/${encodeURIComponent(id)}">Back to set</a></div>${boardHTML()}</div>`;
    if (me?.cloud && cloudEnabled && time >= 1) {
      try { const c = await db(); await c.from('match_scores').insert({ set_key: key, name: boardName(me.name), seconds: time }); } catch {}
    }
    drawBoard();
  }
  root.addEventListener('click', (e) => {
    if (e.target.id === 'startMatch') return play();
    if (e.target.id === 'hideNames') { store.data().settings.hideNames = e.target.checked; store.save(); return drawBoard(); }
    const bt = e.target.closest('[data-tab]'); if (bt) { tab = bt.dataset.tab; root.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === bt)); return drawBoard(); }
    const rep = e.target.closest('[data-report]');
    if (rep) return db().then((c) => c.from('match_reports').insert({ set_key: key, reported_user: rep.dataset.report, name: rep.dataset.name })).then(({ error }) => toast(error ? error.message : 'Report sent. We review reports within 24 hours.', error ? 'bad' : 'good'));
    const blk = e.target.closest('[data-block]');
    if (blk) return confirmBox(`Block ${blk.dataset.name}? You will no longer see their times on any leaderboard.`, { ok: 'Block', danger: true }).then(async (yes) => {
      if (!yes) return;
      const { error } = await (await db()).from('match_blocks').upsert({ blocked: blk.dataset.block });
      if (error) toast(error.message, 'bad'); else drawBoard();
    });
    const b = e.target.closest('.tile');
    // Ignore matched tiles (even mid-animation) and clicks while a wrong pair is flashing.
    if (!b || busy || b.classList.contains('match') || b.classList.contains('gone')) return;
    const k = +b.dataset.k;
    if (sel === null) { sel = k; b.classList.add('sel'); return; }
    if (sel === k) { b.classList.remove('sel'); sel = null; return; }
    const a = tiles[sel], c = tiles[k], bs = $(`.tile[data-k="${sel}"]`, root);
    sel = null; bs.classList.remove('sel');
    if (a.i === c.i && a.kind !== c.kind) {
      [b, bs].forEach((x) => { x.classList.add('match'); setTimeout(() => x.classList.add('gone'), 250); });
      if (--left === 0) setTimeout(done, 300);
    } else {
      penalty += 1; busy = true;
      [b, bs].forEach((x) => x.classList.add('miss'));
      setTimeout(() => { [b, bs].forEach((x) => x.classList.remove('miss')); busy = false; }, 400);
    }
  });
  intro();
  return () => clearInterval(iv);
}

// ---------- Import from share link ----------
export function importView(root, { data }) {
  let o;
  try { o = JSON.parse(b64dec(data)); if (!Array.isArray(o.c)) throw 0; } catch { root.innerHTML = `<div class="page narrow"><h1>This share link is broken</h1><p class="muted">It may have been cut off when it was copied.</p><a class="btn" href="#/flashcards">Go to flashcards</a></div>`; return; }
  const cards = o.c.map(([t, d]) => ({ t: String(t), d: String(d) }));
  root.innerHTML = `<div class="page narrow-wide"><span class="tag">Shared set</span><h1>${esc(o.t)}</h1>${o.d ? `<p class="muted">${esc(o.d)}</p>` : ''}
    <div class="row gap"><button class="btn primary" id="saveShared">Save to my sets</button><a class="btn ghost" href="#/flashcards">Cancel</a></div>
    <div class="term-list">${cards.map((c) => `<div class="term card"><div class="t">${esc(c.t)}</div><div class="d">${esc(c.d)}</div></div>`).join('')}</div></div>`;
  $('#saveShared', root).onclick = () => { const nid = store.upsertSet({ title: o.t, desc: o.d || '', cards }); toast('Saved to your sets!', 'good'); location.hash = '#/flashcards/' + nid; };
}
