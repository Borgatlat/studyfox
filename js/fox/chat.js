// The chat itself (messages, quick prompts, input), shared by the Ask your fox page and the side panel.
import { esc } from '../util.js';
import { foxSVG } from '../avatar.js';
import { data } from '../data/index.js';
import { askFox, leftToday, saveChat, notePractice, DAILY } from './api.js';
import { renderAnswer, followupsHTML, md } from './render.js';
import { writeOut } from './write.js';

// The prompts students reach for most. Hints come first on purpose: trying first is how learning sticks.
export const QUICK = ['Give me a small hint', 'Check my work', 'Why is my answer wrong?', 'Explain the idea', 'Make a similar problem'];

export const foxFace = (size = 36) => `<span class="ft-face" aria-hidden="true">${foxSVG(data.accountFox(), { size })}</span>`;

/**
 * Mount a chat in el. opts: { chat ({ id, title, msgs }), context, placeholder, onChange(chat), intro (html shown before
 * the first message) }. Returns { send(text), destroy() }.
 */
export function mountChat(el, opts = {}) {
  const chat = opts.chat || { id: Date.now().toString(36), title: '', msgs: [] };
  let busy = false;
  const stops = [];
  let finish = () => {};
  el.classList.add('ft-chat');
  el.innerHTML = `
    <div class="ft-intro">${opts.intro || ''}</div>
    <div class="ft-log" aria-live="polite"></div>
    <div class="ft-quick" role="group" aria-label="Quick prompts">${QUICK.map((q) => `<button type="button" class="ft-chip" data-follow="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form class="ft-form">
      <label class="ft-in"><span class="sr-only">Ask your fox</span><textarea rows="1" placeholder="${esc(opts.placeholder || 'Ask anything, or paste a problem…')}"></textarea></label>
      <button type="submit" class="ft-send" aria-label="Send"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 15 V3 M3.5 8.5 L9 3 L14.5 8.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </form>
    <div class="ft-foot"><span class="ft-left"></span><span>Your fox can be wrong. Check important answers.</span><span>Messages are sent to OpenAI. Don’t share private details.</span></div>`;
  const log = el.querySelector('.ft-log'), ta = el.querySelector('textarea'), form = el.querySelector('form');
  const left = () => { el.querySelector('.ft-left').textContent = `${leftToday()} of ${DAILY} questions left today`; };

  function bubble(m) {
    if (m.role === 'user') {
      const d = document.createElement('div');
      d.className = 'ft-me';
      d.innerHTML = `<p>${md(m.content).replace(/^<p>|<\/p>$/g, '')}</p>`;
      log.appendChild(d);
      return;
    }
    const d = document.createElement('div');
    d.className = 'ft-fox';
    d.innerHTML = `${foxFace(36)}<div class="ft-body"></div>`;
    log.appendChild(d);
    const body = d.querySelector('.ft-body');
    if (m.error) { body.innerHTML = `<p class="ft-err">${esc(m.error)}</p>`; return; }
    let ans; try { ans = JSON.parse(m.content); } catch { ans = { blocks: [{ type: 'text', md: m.content }] }; }
    stops.push(renderAnswer(body, ans, { onFollow: send, onPractice: (ok, sure, b) => notePractice(b.tag, ok, sure) }));
    if (ans.followups?.length && m === chat.msgs[chat.msgs.length - 1]) {
      const f = document.createElement('div');
      f.className = 'ft-follow'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Follow-up questions');
      f.innerHTML = followupsHTML(ans.followups);
      log.appendChild(f);
    }
  }
  function draw() {
    finish();
    stops.splice(0).forEach((s) => s());
    log.innerHTML = '';
    chat.msgs.forEach(bubble);
    el.querySelector('.ft-intro').hidden = chat.msgs.length > 0;
    left();
  }

  async function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true;
    chat.msgs.push({ role: 'user', content: text });
    if (!chat.title) chat.title = text.slice(0, 120);
    ta.value = '';
    draw();
    const wait = document.createElement('div');
    wait.className = 'ft-fox ft-wait';
    wait.innerHTML = `${foxFace(36)}<div class="ft-body"><span class="ft-dots" aria-label="Your fox is thinking"><i></i><i></i><i></i></span></div>`;
    log.appendChild(wait);
    wait.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    try {
      const history = chat.msgs.filter((m) => !m.error).map((m) => ({ role: m.role, content: m.content }));
      const ans = await askFox(history, opts.context || {});
      const { left: _l, ...keep } = ans;
      chat.msgs.push({ role: 'assistant', content: JSON.stringify(keep) });
    } catch (e) {
      chat.msgs.push({ role: 'assistant', content: '', error: e.message });
    }
    busy = false;
    saveChat(chat);
    opts.onChange?.(chat);
    draw();
    // Write the new answer out. The page follows along until the start of the answer reaches the top, so long answers are
    // read from the beginning. It stops following if the student scrolls up.
    const body = [...log.querySelectorAll('.ft-fox .ft-body')].pop(), follow = log.querySelector('.ft-follow');
    const panel = el.closest('.ft-panel-b'), box = panel || document.scrollingElement;
    let top = box.scrollTop, following = true;
    const keepUp = () => {
      if (box.scrollTop < top - 4) following = false;
      const a = body.getBoundingClientRect(), v = panel ? panel.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      const by = Math.min(a.bottom + 64 - v.bottom, a.top - v.top - (panel ? 60 : 130));
      if (following && by > 0) box.scrollTo({ top: box.scrollTop + by, behavior: 'instant' });
      top = box.scrollTop;
    };
    if (follow) follow.hidden = true;
    finish = writeOut(body, { onStep: keepUp, onDone: () => { if (follow) follow.hidden = false; keepUp(); } });
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); send(ta.value); });
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); } });
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(160, ta.scrollHeight)}px`; });
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-follow]'); if (b) send(b.dataset.follow); });
  draw();
  return { send, focus: () => ta.focus(), destroy: () => { finish(); stops.forEach((s) => s()); } };
}
