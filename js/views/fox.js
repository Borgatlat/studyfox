// Ask your fox (canvas: Tutor, TutorAdvice, TutorCheck). The student's own fox is their tutor.
// Chats are kept on this device; answers come from netlify/functions/fox.mjs.
import { esc, timeAgo } from '../util.js';
import { sfIcon } from '../ui/icon.js';
import { chats, deleteChat, foxName, setFoxName, weakSkills, dueForReview } from '../fox/api.js';
import { mountChat, foxFace } from '../fox/chat.js';
import { shortTitle, typeInto } from '../fox/write.js';

export function foxView(root, params = {}) {
  let cur = null, chat = null;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');

  function starters() {
    const weak = weakSkills();
    return [
      ['brain', 'Teach me a skill', 'Percent chains, vertex form, torque, transitions, anything.', 'Teach me a skill I keep missing. Start by asking me which one, then teach it step by step with a quick check.'],
      ['plan', 'What should I study?', weak.length ? `Starts from your weakest skills: ${weak.slice(0, 2).join(', ')}.` : 'Answer a few questions first and it uses your results.', 'What should I study next, and how? Use my weakest skills.'],
      ['traps', 'Why was my answer wrong?', 'Paste the question and your answer. It finds the slip.', 'I got a question wrong. I’ll paste it and my answer: help me find my mistake without just giving me the answer.'],
      ['test', 'Make me practice questions', 'New ones like the ones you missed, checked right here.', 'Make me a practice question on my weakest skill, then check my answer.'],
    ];
  }

  const rowHTML = (c) => `<div class="ft-ci${chat && c.id === chat.id ? ' on' : ''}"><button type="button" data-open="${esc(c.id)}" title="${esc(c.title || 'New chat')}" ${chat && c.id === chat.id ? 'aria-current="true"' : ''}><b>${esc(shortTitle(c.title) || 'New chat')}</b><span>${esc(timeAgo(c.ts))}</span></button><button type="button" class="ft-del" data-del="${esc(c.id)}" aria-label="Delete this chat">×</button></div>`;

  function draw() {
    const list = chats();
    const name = foxName();
    root.innerHTML = `
    <div class="ft-page sf-wrap">
      <nav class="ft-nav" aria-label="Your chats">
        <button type="button" class="go green ft-new" id="ftNew">New chat</button>
        <div class="ft-k">YOUR CHATS</div>
        <div class="ft-list">${list.length ? list.map(rowHTML).join('') : '<p class="ft-none">Your chats show up here.</p>'}</div>
        <div class="ft-see"><b>What your fox sees:</b> your messages, the page and question you ask from, the skills you miss most, short notes on what you’ve learned with it (kept on this device), and your fox’s name. StudyFox sends these to OpenAI, the AI company that writes the answers. Don’t share your name, school or anything private. Your chat list is saved on this device.</div>
      </nav>
      <section class="ft-main" aria-label="Chat">
        <div class="ft-head">
          ${foxFace(52)}
          <div><h1 class="qb-h1">Ask ${name ? esc(name) : 'your fox'}</h1>
            <p class="ft-sub">A tutor for SAT, ACT and AP. It helps you think it through, one step at a time. <button type="button" class="ft-name" id="ftName">${name ? 'Rename your fox' : 'Name your fox'}</button></p></div>
        </div>
        <div id="ftChat"></div>
      </section>
    </div>`;
    const due = dueForReview();
    const intro = `${due.length ? `<div class="ft-review"><span><b>Due for review:</b> ${esc(due.slice(0, 3).join(', '))}${due.length > 3 ? ` and ${due.length - 3} more` : ''}</span><button type="button" class="go green sm" data-follow="Start my review">Review with your fox</button></div>` : ''}<div class="ft-starters">${starters().map(([ic, t, s, prompt]) => `<button type="button" class="ft-start" data-follow="${esc(prompt)}">${sfIcon(ic, 32)}<span><b>${esc(t)}</b><span>${esc(s)}</span></span></button>`).join('')}</div>`;
    cur?.destroy();
    cur = mountChat(root.querySelector('#ftChat'), {
      chat, intro, context: { page: 'Ask your fox (the tutor page)' },
      onChange: (c) => { chat = c; drawNav(); },
    });
  }
  function drawNav() {
    const nav = root.querySelector('.ft-list');
    if (!nav) return;
    const list = chats();
    const isNew = chat && !nav.querySelector(`[data-open="${CSS.escape(chat.id)}"]`);
    nav.innerHTML = list.map(rowHTML).join('');
    const t = isNew && nav.querySelector('.ft-ci.on b');
    if (t) typeInto(t, t.textContent);
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'ftNew') { chat = null; draw(); cur.focus(); }
    else if (b.dataset.open) { chat = chats().find((c) => c.id === b.dataset.open) || null; draw(); }
    else if (b.dataset.del) { deleteChat(b.dataset.del); if (chat?.id === b.dataset.del) chat = null; draw(); }
    else if (b.id === 'ftName') {
      const n = prompt('What’s your fox’s name?', foxName());
      if (n != null) { setFoxName(n); draw(); }
    }
  });
  draw();
  if (q.get('q')) cur.send(q.get('q'));
  void params;
  return () => cur?.destroy();
}
