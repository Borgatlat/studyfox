// "Ask your fox" from anywhere: a panel that slides in from the right with a chat that knows what's on screen
// (the page, and the question if there is one). Also the floating button study pages show.
import { mountChat, foxFace } from '../fox/chat.js';
import { foxName } from '../fox/api.js';

let open = null;

/** context: { page, question, choices, correct, picked, explanation }. ask: a first message to send, if any. */
export function openFox(context = {}, ask = '') {
  closeFox();
  const wrap = document.createElement('div');
  wrap.className = 'ft-panel-wrap';
  wrap.innerHTML = `<div class="ft-scrim" data-close></div>
    <aside class="ft-panel" role="dialog" aria-modal="true" aria-label="Ask your fox">
      <div class="ft-panel-h">${foxFace(40)}<div><b>Ask ${foxName() || 'your fox'}</b><span>${context.question || context.screen ? 'About what’s on your screen' : context.page ? `About ${context.page}` : 'Your study buddy'}</span></div>
        <a class="ft-full" href="#/ask">Open full chat</a><button type="button" class="ft-x" data-close aria-label="Close">×</button></div>
      <div class="ft-panel-b"></div>
    </aside>`;
  document.body.appendChild(wrap);
  const intro = `<p class="ft-hello">Stuck? Ask for a <b>small hint</b> first, or tell me what you tried and I’ll check it.</p>`;
  const chat = mountChat(wrap.querySelector('.ft-panel-b'), { context, intro, placeholder: context.question || context.screen ? 'Ask about this problem…' : 'Ask anything…' });
  const onKey = (e) => { if (e.key === 'Escape') closeFox(); };
  wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeFox(); if (e.target.closest('.ft-full')) closeFox(); });
  document.addEventListener('keydown', onKey);
  requestAnimationFrame(() => wrap.classList.add('in'));
  open = { wrap, chat, onKey };
  if (ask) chat.send(ask); else chat.focus();
}
export function closeFox() {
  if (!open) return;
  open.chat.destroy();
  document.removeEventListener('keydown', open.onKey);
  open.wrap.remove();
  open = null;
}

/** The round "Ask your fox" button in the corner of study pages. getContext() is read when it's tapped. */
export function foxButton(getContext = () => ({})) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ft-fab';
  b.innerHTML = `${foxFace(34)}<span>Ask your fox</span>`;
  b.addEventListener('click', async () => openFox(await getContext()));
  return b;
}
