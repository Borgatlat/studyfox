// Mock exams: library, upload and setup (canvas: MockLibrary, MockUpload, MockSettings). The exam itself, its results and
// the print version are in mock-exam.js.
import { esc, toast } from '../util.js';
import { confirmBox } from '../tools.js';
import { sfIcon } from '../ui/icon.js';
import { CLASSES, FRIENDS, MAX_PAGES, examFrom, exams, full, getDraft, getExam, makeQuestions, minutesFor, newRun, pickItems, removeExam, saveDraft, saveExam, scoreExam } from '../mock.js';
import { DEMO, mockCall } from '../mock-api.js';

const ICON = { Physics: 'physics', Precalculus: 'precalc', Calculus: 'calculus', Geometry: 'area' };
export const classIcon = (c, size) => sfIcon(ICON[c] || 'formulas', size);
const some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const day = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const steps = (n) => `<ol class="mck-steps">${['Upload', 'Check', 'Take it'].map((t, i) => `<li${i + 1 === n ? ' aria-current="step"' : ''}>${i + 1} ${t}</li>`).join('')}</ol>`;
const demoNote = DEMO ? '<p class="mck-note amber" role="note"><b>Sample on localhost.</b> There’s no server here, so whatever you upload, you get the same sample exam. Your file isn’t sent anywhere.</p>' : '';

// ---------- My mock exams ----------
export function mockLibraryView(root) {
  let filter = 'All';
  const draw = () => {
    const list = exams(), draft = getDraft(), classes = ['All', ...new Set(list.map((e) => e.class))];
    if (!classes.includes(filter)) filter = 'All';
    root.innerHTML = `<div class="page mck">
      <div class="mck-top"><div><h1 class="qb-h1">My mock exams</h1><p class="mck-sub">Every exam you’ve made from your own homework and tests. They’re saved on this device. Your photos aren’t.</p></div>
        <a class="go green" href="#/mock/new">Make a new one</a></div>
      ${draft ? `<div class="mck-note"><span><b>${esc(draft.class || 'Your exam')} isn’t finished.</b> ${draft.go ? `${draft.questions?.length || 0} of ${draft.items.length} questions are ready.` : 'You still need to check the settings.'}</span><a class="go sm green" href="#/mock/new">Continue</a></div>` : ''}
      ${list.length ? `${classes.length > 2 ? `<div class="mck-chips" role="group" aria-label="Filter by class">${classes.map((c) => `<button type="button" class="mck-chip" data-f="${esc(c)}" aria-pressed="${c === filter}">${esc(c)}</button>`).join('')}</div>` : ''}
      <ul class="mck-list">${list.filter((e) => filter === 'All' || e.class === filter).map((e) => {
        const s = e.run?.done ? scoreExam(e) : null, n = e.questions.length;
        return `<li>${classIcon(e.class, 48)}<div class="t"><a href="#/mock/${e.id}${s ? '/results' : ''}">${esc(e.title)}</a><span>${[day(e.created), some(n, 'question'), { Easier: 'Easier', Harder: 'Harder' }[e.diff] || 'Same difficulty', e.demo ? 'Sample' : e.from].map((x) => `<span>${esc(x)}</span>`).join('')}</span></div>
          <div class="s"><b>${s ? `${s.got} of ${s.of}` : e.run ? 'Not finished' : 'Not started'}</b><span>${s ? (s.toScore ? `points, ${some(s.toScore, 'question')} to score` : 'points') : ''}</span></div>
          <div class="a">${s ? `<a class="go sm line" href="#/mock/${e.id}/results">See results</a><button type="button" class="go sm line" data-retake="${e.id}">Retake</button>` : `<a class="go sm line" href="#/mock/${e.id}">${e.run ? 'Resume' : 'Start'}</a>`}<a class="go sm line" href="#/mock/${e.id}/print">Print</a><button type="button" class="go sm line" data-harder="${e.id}">Make harder</button><button type="button" class="go sm ghost" data-del="${e.id}" aria-label="Delete ${esc(e.title)}">Delete</button></div></li>`;
      }).join('')}</ul>` : `<div class="mck-empty">${sfIcon('mockexam', 64)}<h2>No mock exams yet</h2><p>Upload a past test, quiz or homework. You’ll get a new exam like it, with every answer worked out.</p><a class="go" href="#/mock/new">Make a mock exam</a></div>`}
    </div>`;
  };
  root.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.f) { filter = t.dataset.f; draw(); }
    if (t.dataset.retake) retake(t.dataset.retake);
    if (t.dataset.harder) another(getExam(t.dataset.harder), { diff: 'Harder' }, t);
    if (t.dataset.del && await confirmBox('Delete this exam and its score from this device? This can’t be undone.', { ok: 'Delete', danger: true })) { removeExam(t.dataset.del); draw(); }
  });
  draw();
}

export function retake(id) {
  const e = getExam(id); if (!e) return;
  e.run = newRun();
  saveExam(e); location.hash = `#/mock/${id}`;
}

/** Start setting up a new exam from one already made: harder, or only some topics. It uses a turn like any other. */
export async function another(e, { diff = 'Same', topics = [] } = {}, btn) {
  if (getDraft() && !await confirmBox(getDraft().go ? 'You have an unfinished exam that already used your turn. Replace it?' : 'You have an exam you haven’t finished setting up. Replace it?', { ok: 'Replace' })) return;
  if (btn) btn.disabled = true;
  try {
    const r = await mockCall({ action: 'again' });
    saveDraft(draftFrom(e.outline, r.ticket, { from: 'From an earlier exam', diff, topics, demo: e.demo }));
    location.hash = '#/mock/new';
  } catch (x) { toast(x.message); } finally { if (btn) btn.disabled = false; }
}

const draftFrom = (outline, ticket, o = {}) => ({ outline, ticket, class: outline.class, unit: outline.unit, diff: 'Same', length: 'Same', timer: 'Same', custom: 0, mode: 'test', topics: [], demo: false, ...o });

// ---------- Upload, check the settings, make it ----------
export function mockNewView(root) {
  let pages = [], busy = '', error = '', mine = false, access = null, gone = false, making = false, stop = false, loadError = '';
  let d = getDraft();
  const set = (patch) => { Object.assign(d, patch); saveDraft(d); };
  const lockHTML = (a) => (a.state === 'locked' ? `<div class="mck-lock"><div>${sfIcon('invite', 48)}<h2>More mock exams unlock when ${FRIENDS} friends join</h2></div><div class="mck-dots" role="img" aria-label="${a.friends} of ${FRIENDS} friends joined">${[0, 1, 2].map((i) => `<i class="${i < a.friends ? 'on' : ''}"></i>`).join('')}</div><p>You’ve used your free exam. ${a.friends ? `${some(a.friends, 'friend')} joined so far.` : 'No friends have joined yet.'} After ${FRIENDS}, you can make one every week.</p><button type="button" class="go green" id="mckInvite">Invite friends</button></div>`
    : a.state === 'wait' ? `<div class="mck-note"><span><b>That’s your exam for this week.</b> You can make the next one on ${new Date(`${a.next}T12:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}.</span></div>` : '');

  function uploadHTML() {
    const a = access?.access, no = a && (a.state === 'locked' || a.state === 'wait'), paused = access && !access.budget, isFull = full();
    return `${crumbs(1)}<h1 class="qb-h1">Make a mock exam</h1><p class="mck-sub">Upload a past test, quiz or homework. We’ll write a new exam like it, with every answer worked out.</p>${demoNote}
      <div class="mck-cols"><section aria-label="Upload" class="mck-main">
        ${loadError ? `<div class="mck-note red" role="alert"><span>${esc(loadError)}</span></div>` : ''}
        ${a?.state === 'free' && !DEMO ? `<div class="mck-note">${sfIcon('invite', 32)}<span><b>Your first one is free.</b> After that, mock exams unlock when ${FRIENDS} friends join, and you can make one a week.</span></div>` : ''}
        ${paused ? '<div class="mck-note amber"><span><b>Mock exams are paused.</b> They’ve used this month’s budget and will be back on the 1st.</span></div>' : no ? lockHTML(a) : isFull ? '<div class="mck-note amber"><span><b>This device has 20 exams, the most it can keep.</b> Delete one in <a href="#/mock">My mock exams</a> to make another.</span></div>' : `
        <div class="mck-drop" id="mckDrop">${sfIcon('mockexam', 48)}<b>Drop photos or a PDF</b><span>JPG, PNG or PDF. Up to ${MAX_PAGES} pages and about 4 MB. iPhone HEIC photos work in Safari.</span>
          <div class="mck-row"><label class="go green mck-cam">Take a photo<input type="file" accept="image/*" capture="environment" class="sr-only" data-files></label><label class="go line">Choose files<input type="file" accept="image/*,application/pdf" multiple class="sr-only" data-files></label></div></div>
        ${pages.length ? `<div class="mck-pages">${pages.map((p, i) => `<figure>${p.pdf ? `<span class="pdf">PDF</span>` : `<img src="${p.url}" alt="Page ${i + 1}">`}<figcaption>${p.pdf ? esc(p.name) : `Page ${i + 1}`}</figcaption><button type="button" data-rm="${i}" aria-label="Remove ${p.pdf ? 'the PDF' : `page ${i + 1}`}">×</button></figure>`).join('')}</div>` : ''}
        ${error ? `<p class="mck-err" role="alert">${esc(error)}</p>` : ''}
        <label class="mck-check"><input type="checkbox" id="mckMine"${mine ? ' checked' : ''}><span>I’m allowed to use this for practice. It isn’t a test I’m taking now, one my class hasn’t finished, or a take-home exam.</span></label>
        <button type="button" class="go mck-go" id="mckRead"${pages.length && mine && !busy ? '' : ' disabled'}>${busy ? esc(busy) : 'Check what we found'}</button>`}
      </section><aside class="mck-side">
        <div class="mck-box"><h2>For a clear photo</h2><ul><li>Flat on the table, shot from straight above.</li><li>Good light, with no shadow from your phone.</li><li>The whole page inside the frame.</li></ul></div>
        <div class="mck-box"><h2>Cover names and grades</h2><p>Hide your name, your teacher’s name, your school and any grades before you take the photo.</p></div>
        <div class="mck-box"><h2>What happens to your pages</h2><p>We don’t keep them. They’re sent to OpenAI to be read, and OpenAI may keep them for up to 30 days for safety checks. We keep a short outline and the new exam on this device. <a href="#/privacy">Privacy</a></p></div>
        <div class="mck-box"><h2>Subjects</h2><p>Math from Algebra 1 to Calculus, and physics. Others are coming soon.</p></div>
      </aside></div>`;
  }
  const crumbs = (n) => `<div class="mck-crumb"><a href="#/mock">My mock exams</a><span aria-hidden="true">/</span><span>New</span>${steps(n)}</div>`;
  const seg = (key, label, opts) => `<div class="mck-set"><h3>${label}</h3><div class="mck-seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${d[key] === v}">${t}</button>`).join('')}</div></div>`;

  function settingsHTML() {
    const topics = [...new Set(d.outline.items.map((q) => q.topic))], items = pickItems(d.outline, d), mins = minutesFor(d.outline, items);
    const n = (t) => items.filter((q) => q.type === t).length;
    return `${crumbs(2)}<h1 class="qb-h1">Here’s what we found</h1><p class="mck-sub">Fix anything that’s off, then pick how hard and how long.</p>${demoNote}
      ${d.outline.badPages?.length ? `<div class="mck-note amber"><span><b>We couldn’t read page ${d.outline.badPages.join(', ')}.</b> You can keep going without ${d.outline.badPages.length > 1 ? 'them' : 'it'}, or start over with a clearer photo.</span></div>` : ''}
      <div class="mck-cols"><section class="mck-main mck-form">
        <div class="mck-set mck-two"><label><h3>Class</h3><select id="mckClass">${CLASSES.map((c) => `<option${c === d.class ? ' selected' : ''}>${c}</option>`).join('')}</select></label><label><h3>Unit</h3><input id="mckUnit" maxlength="80" value="${esc(d.unit)}" placeholder="Optional"></label></div>
        <div class="mck-set"><h3>Topics</h3><p class="mck-n">Tap one to leave it out.</p><div class="mck-chips">${topics.map((t) => `<button type="button" class="mck-chip" data-topic="${esc(t)}" aria-pressed="${!d.topics.length || d.topics.includes(t)}">${esc(t)}</button>`).join('')}</div></div>
        ${seg('diff', 'Difficulty', [['Easier', 'Easier'], ['Same', 'Same'], ['Harder', 'Harder']])}
        ${seg('length', 'Length', [['Shorter', 'Shorter'], ['Same', 'Same as yours'], ['Longer', 'Longer']])}
        ${seg('timer', 'Timer', [['Same', `${mins} min`], ['Off', 'Off'], ['Custom', 'Custom']])}
        ${d.timer === 'Custom' ? `<label class="mck-min">Minutes <input type="number" id="mckMin" min="1" max="240" value="${d.custom || mins}"></label>` : d.timer === 'Same' ? `<p class="mck-n">${d.outline.minutes ? 'From the time printed on your test.' : 'An estimate. Your pages didn’t show a time.'}</p>` : ''}
        <div class="mck-set"><h3>Mode</h3><div class="mck-modes">${[['test', 'Test mode', 'No hints. You see every answer at the end.'], ['practice', 'Practice mode', 'Hints when you want them. Check each answer as you go.']].map(([v, t, s]) => `<button type="button" data-set="mode" data-v="${v}" aria-pressed="${d.mode === v}"><b>${t}</b><span>${s}</span></button>`).join('')}</div></div>
      </section><aside class="mck-side"><div class="mck-box mck-sum"><h2>${some(items.length, 'question')}</h2><dl><dt>Multiple choice</dt><dd>${n('mc')}</dd><dt>Short answer</dt><dd>${n('short')}</dd><dt>Free response</dt><dd>${n('free')}</dd><dt>Points</dt><dd>${items.reduce((s, q) => s + q.points, 0)}</dd></dl>
        <p class="mck-n">Same question types as your pages, with new numbers and wording. ${items.length < d.outline.items.length || d.outline.items.length < 25 ? '' : 'An exam can have up to 25.'}</p>
        ${error ? `<p class="mck-err" role="alert">${esc(error)}</p>` : ''}
        <button type="button" class="go green mck-go" id="mckMake"${busy || !items.length ? ' disabled' : ''}>${busy ? esc(busy) : 'Make my exam'}</button>
        <p class="mck-n">Takes a few minutes. Keep this tab open. ${DEMO ? '' : 'This uses your turn.'}</p>
        <button type="button" class="go ghost" id="mckOver">Start over</button></div></aside></div>`;
  }

  function buildHTML() {
    const n = d.questions?.length || 0, of = d.items.length;
    return `${crumbs(3)}<div class="mck-build"><h1 class="qb-h1">${making ? 'Building your exam' : 'Your exam isn’t finished'}</h1>
      <p class="mck-sub">${esc([d.class, d.unit, some(of, 'question')].filter(Boolean).join(' · '))}</p>${demoNote}
      <div class="mck-prog" role="progressbar" aria-label="Questions ready" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${n}"><i style="width:${(100 * n) / of}%"></i></div>
      <p class="mck-count" role="status"><b>${n} of ${of}</b> questions written and checked</p>
      <ul class="mck-how"><li>Written with the same types and topics as yours, with new numbers and wording.</li><li>Multiple-choice and short answers are solved a second time without seeing the answer, and have to match. Longer free response gets a second read.</li><li>Any question that fails is replaced, or left out after 3 tries.</li></ul>
      ${error ? `<p class="mck-err" role="alert">${esc(error)}</p>` : ''}
      <div class="mck-row">${making ? `<button type="button" class="go line" id="mckStop"${stop ? ' disabled' : ''}>${stop ? 'Stopping…' : 'Pause'}</button>` : `<button type="button" class="go green" id="mckMore">Continue</button>${n ? `<button type="button" class="go line" id="mckUse">Use these ${n}</button>` : ''}<button type="button" class="go ghost" id="mckDrop2">Discard</button>`}</div>
      <p class="mck-n">Keep this tab open. If it closes, come back here and continue within 24 hours.</p></div>`;
  }

  function draw() {
    if (gone) return;
    const on = document.activeElement?.id;
    root.innerHTML = `<div class="page mck">${!d ? uploadHTML() : d.go ? buildHTML() : settingsHTML()}</div>`;
    if (on) root.querySelector(`#${CSS.escape(on)}`)?.focus({ preventScroll: true });
  }

  // ---------- Photos: shrunk here, so they're small enough to send ----------
  async function addFiles(files) {
    error = '';
    for (const f of files) {
      const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      if (pdf) {
        if (f.size > 4e6) { error = 'That PDF is over 4 MB. Try photos of the pages instead.'; continue; }
        if (pages.length) { error = 'Use one PDF or photos, not both. Remove what’s there first.'; continue; }
        pages = [{ pdf: true, name: f.name, url: await dataURL(f) }];
      } else if (pages.some((p) => p.pdf)) error = 'Use one PDF or photos, not both. Remove the PDF first.';
      else if (pages.length >= MAX_PAGES) error = `${MAX_PAGES} pages is the most for one exam.`;
      else try { pages.push({ url: await shrink(f) }); } catch { error = `We couldn’t open ${f.name}. Try a JPG or PNG, or a screenshot of it.`; }
    }
    draw();
  }

  async function readPages() {
    busy = 'Reading your pages…'; error = ''; draw();
    try {
      const pdf = pages[0].pdf, r = await mockCall({ action: 'read', mine, pages: pages.map((p) => p.url) });
      if (gone) return;
      d = draftFrom(r.outline, r.ticket, { from: pdf ? 'From your PDF' : `From your ${some(pages.length, 'photo')}`, demo: !!r.demo });
      pages = []; // the pages are done with
      if (!saveDraft(d)) toast('This device is low on space, so your setup won’t survive a reload.');
    } catch (e) { error = e.message; if (e.data?.access) access = { ...access, access: e.data.access }; if (e.data?.budget) access = { ...access, budget: false }; }
    busy = ''; draw(); scrollTo(0, 0);
  }

  async function begin() {
    const items = pickItems(d.outline, d);
    busy = 'Starting…'; error = ''; draw();
    try {
      const r = await mockCall({ action: 'start', ticket: d.ticket, n: items.length });
      set({ go: r.go, items, questions: [], tries: {}, minutes: d.timer === 'Off' ? 0 : d.timer === 'Custom' ? d.custom || minutesFor(d.outline, items) : minutesFor(d.outline, items) });
    } catch (e) { error = e.message; if (e.data?.expired) { d = null; saveDraft(null); } }
    busy = ''; draw(); scrollTo(0, 0);
    if (d?.go) run();
  }

  async function run() {
    if (making) return;
    making = true; stop = false; error = ''; draw();
    let how = 'stopped';
    try { how = await makeQuestions(d, { send: mockCall, stopped: () => stop || gone, onProgress: draw }); } catch (e) { error = `${e.message} Your questions so far are saved.`; if (e.data?.expired) error = 'This exam setup expired.'; }
    making = false; stop = false;
    if (gone) return;
    if (how === 'empty' && !error) {
      const back = await mockCall({ action: 'giveback', go: d.go }).catch(() => ({}));
      d = null; saveDraft(null); error = `None of the questions passed our checks, so there’s no exam.${back.ok ? ' Your turn was given back.' : ''} Try different pages.`;
      await load();
    } else if (how === 'done') return finish();
    draw();
  }

  function finish() {
    const e = examFrom(d);
    if (!saveExam(e)) { error = full() ? 'This device already has 20 exams. Delete one in My mock exams, then come back and press Continue.' : 'This device is out of space, so the exam can’t be saved. Free some space, then press Continue.'; return draw(); }
    d = null; saveDraft(null);
    root.innerHTML = `<div class="page mck">${crumbs(3)}<div class="mck-build">${sfIcon('mockexam', 64)}<h1 class="qb-h1">Your exam is ready</h1><p class="mck-sub">${esc([e.title, some(e.questions.length, 'question'), e.minutes ? `${e.minutes} minutes` : 'no timer'].join(' · '))}</p>
      ${e.short ? `<p class="mck-note amber"><span>${some(e.short, 'question')} didn’t make it, so the exam is a little shorter.</span></p>` : ''}
      <div class="mck-row"><a class="go green" href="#/mock/${e.id}">Start exam</a><a class="go line" href="#/mock/${e.id}/print">Print it instead</a></div><p class="mck-n">Saved to My mock exams on this device. The AI can still make mistakes. If something looks wrong, report it from your results.</p></div></div>`;
    scrollTo(0, 0);
  }

  async function load() {
    try { access = await mockCall({ action: 'status' }); loadError = ''; } catch (e) { loadError = e.message; }
  }

  root.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.rm) { pages.splice(+t.dataset.rm, 1); error = ''; return draw(); }
    if (t.dataset.set) { set({ [t.dataset.set]: t.dataset.v }); return draw(); }
    if (t.dataset.topic) {
      const all = [...new Set(d.outline.items.map((q) => q.topic))], cur = d.topics.length ? d.topics : all, x = t.dataset.topic;
      const next = cur.includes(x) ? cur.filter((y) => y !== x) : [...cur, x];
      if (!next.length) return toast('Keep at least one topic.');
      set({ topics: next.length === all.length ? [] : next }); return draw();
    }
    if (t.id === 'mckInvite') return document.getElementById('inviteBtn')?.click();
    if (t.id === 'mckRead') return readPages();
    if (t.id === 'mckMake') return begin();
    if (t.id === 'mckMore') return run();
    if (t.id === 'mckStop') { stop = true; return draw(); }
    if (t.id === 'mckUse') return finish();
    if ((t.id === 'mckOver' && await confirmBox('Start over with new pages? This setup will be deleted. It hasn’t used your turn.', { ok: 'Start over' })) || (t.id === 'mckDrop2' && await confirmBox('Discard this exam? It already used your turn.', { ok: 'Discard', danger: true }))) { d = null; saveDraft(null); error = ''; draw(); }
  });
  root.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-files]')) { const f = [...t.files]; t.value = ''; return addFiles(f); }
    if (t.id === 'mckMine') { mine = t.checked; return draw(); }
    if (t.id === 'mckClass') set({ class: t.value });
    if (t.id === 'mckUnit') set({ unit: t.value.trim().slice(0, 80) });
    if (t.id === 'mckMin') set({ custom: Math.min(240, Math.max(1, Math.round(+t.value) || 1)) });
  });
  root.addEventListener('dragover', (e) => { if (e.target.closest('#mckDrop')) { e.preventDefault(); } });
  root.addEventListener('drop', (e) => { if (e.target.closest('#mckDrop')) { e.preventDefault(); addFiles([...e.dataTransfer.files]); } });

  draw();
  load().then(() => { if (!d) draw(); });
  return () => { gone = true; };
}

const dataURL = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).replace(/^data:[^;,]*/, 'data:application/pdf')); r.onerror = no; r.readAsDataURL(f); });
/** A photo as a JPEG of at most about 750 KB (5 of them fit in one request). This also drops its location data. */
async function shrink(f) {
  const img = await createImageBitmap(f, { imageOrientation: 'from-image' });
  for (const [side, q] of [[1900, 0.82], [1900, 0.65], [1600, 0.6], [1300, 0.55]]) {
    const k = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', q);
    if (url.length < 1.05e6 || side === 1300) { img.close?.(); return url; }
  }
}

export { mockExamView, mockResultsView, mockPrintView } from './mock-exam.js';
