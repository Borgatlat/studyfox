// About StudyFox (canvas: About, AboutPhone).
// The text is still editable in Supabase (site_pages, slug 'about'; Admin > Content > People and pages):
// each section's style picks its layout here. The built-in copy below is used until that loads.
// Team cards come from the contributors list; top sharers and the student count from the data layer.
import { esc } from '../util.js';
import { foxSVG, cleanAvatar } from '../avatar.js';
import { PEOPLE, bySection } from '../content/people.js';
import { onContent } from '../content/live.js';
import { socials } from '../content/socials.js';
import { withRanks } from '../members.js';
import { data } from '../data/index.js';
import { courseCount } from './home.js';
import { reveal } from '../ui/reveal.js';
import { BETTERU_URL, CREATOR, CREATOR_SITE, CREATOR_EMAIL, INSTAGRAM, SUPPORT_EMAIL } from '../config.js';

const initials = (n) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const stripIcons = (html) => String(html || '').replace(/\{\{icon:[a-z-]+\}\}/g, '');

function person(p, lead) {
  const face = p.image_url ? `<img class="ab-face" src="${esc(p.image_url)}" alt="" width="56" height="56" loading="lazy">` : `<span class="ab-face ab-initials" aria-hidden="true">${esc(initials(p.name))}</span>`;
  const name = p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name);
  return `<div class="ab-person${lead ? ' lead' : ''}">${face}<div><b>${name}</b><span>${esc(p.role || '')}</span>${p.blurb ? `<p>${esc(p.blurb)}</p>` : ''}</div></div>`;
}
const teamHTML = () => {
  const groups = bySection().filter((g) => ['creator', 'contributor', 'support'].includes(g.id));
  return `<div class="ab-team">${groups.flatMap((g) => g.people.map((p) => person(p, g.id === 'creator'))).join('')}</div>`;
};

/** One section from site_pages, laid out by its style. */
function section(x) {
  const h = (cls = 'sp-h2') => (x.title ? `<h2 class="${cls}">${esc(x.title)}</h2>` : '');
  const html = stripIcons(x.html);
  if (x.style === 'team') return `<section class="reveal ab-sec">${h()}${teamHTML()}<a class="link-go ab-all" href="#/contributors">All contributors and top sharers</a></section>`;
  if (x.style === 'motto') {
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const motto = tmp.querySelector('.motto'); const title = motto ? motto.textContent : ''; motto?.remove();
    return `<section class="reveal ab-motto">${x.title ? `<div class="sp-eyebrow">${esc(x.title)}</div>` : ''}${title ? `<h2>${esc(title)}</h2>` : ''}<div class="ab-motto-body">${tmp.innerHTML}</div></section>`;
  }
  if (x.image) return `<section class="reveal ab-me"><img class="ab-portrait" src="${esc(x.image)}" alt="${esc(x.image_alt || '')}" loading="lazy"><div class="sf-card ab-me-card"><div class="sp-eyebrow">${esc(x.title || 'About me')}</div><div class="ab-rich">${html}</div></div></section>`;
  if (x.style === 'plain') return `<section class="reveal ab-sec">${h()}<div class="ab-rich">${html}</div></section>`;
  // card: a lead quote (p.about-quote) gets its own card beside the rest, like the canvas
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  const quote = tmp.querySelector('.about-quote');
  if (quote) { quote.remove(); return `<section class="reveal ab-two"><div class="sf-card">${h()}<p class="ab-quote">${quote.innerHTML}</p></div><div class="sf-card ab-rich">${tmp.innerHTML}</div></section>`; }
  return `<section class="reveal sf-card ab-rich ab-block">${h()}${html}</section>`;
}

function sharerRow(r) {
  return `<li><span class="ab-rank">${r.rank}</span><span class="fox-ring" style="--s:44px">${foxSVG(cleanAvatar(r.avatar, r.no), { size: 44 })}</span><span class="ab-who"><b>${esc(r.name || 'Student')}</b><span>user #${r.no}</span></span><span class="ab-n">${r.referrals} ${r.referrals === 1 ? 'friend' : 'friends'}</span></li>`;
}

function page(p) {
  const nStu = data.cachedStudentsCount();
  const foxes = data.sampleFoxes();
  const sections = (p.sections || []).filter((x) => !/get in touch/i.test(x.title || ''));
  return `<main class="sf-wrap ab">
    <section class="sf-card ab-hero rise">
      <div class="ab-hero-fox" aria-hidden="true">${[1, 0, 2].map((i, k) => `<span class="fox-ring" style="--s:${k === 1 ? 168 : 120}px">${foxSVG(foxes[i], { size: k === 1 ? 168 : 120 })}</span>`).join('')}</div>
      <div class="sp-eyebrow">About StudyFox</div>
      <h1 class="sf-h1 ab-h1">${esc(p.title)}</h1>
      ${p.intro ? `<p class="sf-lead ab-lead">${esc(p.intro)}</p>` : ''}
      <div class="ab-chips"><span class="ab-chip"><b>${courseCount()}</b> courses</span><span class="ab-chip"><b>0</b> ads</span><span class="ab-chip"><b>$0</b> forever</span><span class="ab-chip${nStu ? '' : ' is-loading'}" data-live="students-count"><b class="ab-stu">${nStu ? nStu.toLocaleString() : ''}</b> students</span></div>
    </section>
    ${sections.map(section).join('')}
    <section class="reveal ab-two ab-end">
      <div class="sf-card" data-live="top-sharers">
        <div class="ab-board-h"><h2 class="sp-h2 sm">Top sharers</h2><button type="button" class="ab-share" id="abShare">Share StudyFox</button></div>
        <p class="ab-muted">Students who brought the most friends to StudyFox.</p>
        <ol class="ab-board" id="abBoard" aria-busy="true"><li class="ab-wait">Loading…</li></ol>
        <a class="link-go" href="#/contributors/sharers">See everyone</a>
      </div>
      <div class="ab-side">
        <div class="sf-card"><h2 class="sp-h2 sm">Get in touch</h2><p class="ab-p">To reach me, ${esc(CREATOR)}, email <a href="mailto:${CREATOR_EMAIL}">${CREATOR_EMAIL}</a>. For help with your account or to report a problem, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> or use the <a href="#/contact">contact page</a>.</p></div>
        <div class="sf-card ab-follow"><h2 class="sp-h2 sm">Follow StudyFox</h2><p class="ab-muted">New courses, features, and study tips.</p>
          <div class="ab-socials">${socials().map((l) => `<a class="ab-soc" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join('')}</div></div>
      </div>
    </section>
  </main>`;
}

export function aboutView(root) {
  let stopped = false;
  const draw = () => {
    if (stopped) return;
    root.innerHTML = page(PEOPLE.pages.about?.sections?.length ? PEOPLE.pages.about : ABOUT);
    reveal(root);
    root.querySelector('#abShare').onclick = () => import('../share.js').then((m) => m.openShare('site'));
    data.studentsCount().then((n) => { const c = root.querySelector('[data-live="students-count"]'); if (c && n > 0) { c.querySelector('.ab-stu').textContent = n.toLocaleString(); c.classList.remove('is-loading'); } });
    data.topSharers(5).then((list) => {
      const ol = root.querySelector('#abBoard'); if (!ol) return;
      ol.removeAttribute('aria-busy');
      ol.innerHTML = list.length ? withRanks(list).map(sharerRow).join('') : '<li class="ab-wait">No one yet. Share StudyFox and you could be first.</li>';
    }).catch(() => { const ol = root.querySelector('#abBoard'); if (ol) ol.innerHTML = '<li class="ab-wait">Couldn’t load the list right now.</li>'; });
  };
  draw();
  const off = onContent(draw);
  return () => { stopped = true; off?.(); };
}

// Built-in copy, used until site_pages loads. Keep in step with the 'about' row.
const ABOUT = {
  title: 'Free, because everyone deserves the resources to learn.',
  intro: 'StudyFox gives every high school student free courses for every AP class, AP practice questions, SAT and ACT prep, and flashcards. No ads, no paywalls, no premium tier, and no limits.',
  sections: [
    { style: 'motto', title: 'What we carry', html: `<p class="motto">Men for Others</p><p>The motto of my school, Strake Jesuit, comes from Fr. Pedro Arrupe, S.J., who challenged students to put their gifts to work for other people. StudyFox is my way of living it: build something useful, then give it to anyone who needs it.</p>` },
    { style: 'card', title: "Why it's completely free", html: `<p class="about-quote">Where you go to school, or how much your family can spend on tutoring, shouldn't decide how well you can prepare.</p><p>Test prep and tutoring can cost hundreds or thousands of dollars, and a lot of students simply go without. StudyFox exists so they don't have to. Every course, practice question, practice test, and flashcard is free for every student, and it's going to stay that way.</p><p>StudyFox doesn't sell your data or show ads. It's kept running by the people who built it, and by anyone who chooses to <a href="#/donate">chip in</a>.</p>` },
    { style: 'plain', title: 'Our values', html: `<div class="about-values">
<div class="card"><h3>For others</h3><p>If you can make something that helps people, you should give it away. Serving others is the reason StudyFox exists.</p></div>
<div class="card"><h3>Care for the whole person</h3><p><i>Cura personalis.</i> You're a student, not a score. Learn at your own pace, with no streak guilt or pressure tactics.</p></div>
<div class="card"><h3>Always the more</h3><p><i>Magis.</i> Good isn't done. Courses and questions get better every week from what students tell us.</p></div>
<div class="card"><h3>Open to growth</h3><p>Mistakes are how you learn. Every practice question explains the answer, so a wrong one still moves you forward.</p></div>
<div class="card"><h3>Resources for everyone</h3><p>Every AP subject, SAT and ACT, in 25+ languages, for students at any school.</p></div>
<div class="card"><h3>No catch</h3><p>No ads, no paywalls, no selling your data. You make an account so your progress follows you, and that's it.</p></div>
</div>` },
    { style: 'card', title: 'About me', image: 'assets/shots/daniel-johnson-portrait.jpg', image_alt: `Portrait of ${CREATOR}`, html: `<h2 class="sp-h2">I'm ${CREATOR}, the creator of StudyFox.</h2><ul class="about-facts">
<li><b>School</b>Strake Jesuit College Prep, Houston, Texas, class of 2027</li>
<li><b>Faith</b>Catholic, and the reason StudyFox is free</li>
<li><b>Running</b>Cross country and track</li>
<li><b>Fitness</b>I run a lot, lift, and play sports for recreation</li>
<li><b>Apps</b>Co-founder of <a href="${BETTERU_URL}" target="_blank" rel="noopener">Better U LLC</a>, and president of the SJ App Club</li>
<li><b>Technology</b>Tinkering with anything I can take apart or build, from websites to games</li>
<li><b>Languages</b>English and Spanish, learning Mandarin and German</li>
<li><b>Leadership</b>House Captain of Faber House, and House Council (our student council)</li>
<li><b>Service</b>National Honor Society, and a mission trip to Guatemala with Orphan Outreach</li>
</ul><p class="ab-links"><a href="mailto:${CREATOR_EMAIL}">${CREATOR_EMAIL}</a><a href="${CREATOR_SITE}" target="_blank" rel="noopener">johnsontexas.com</a><a href="https://instagram.com/${INSTAGRAM}" target="_blank" rel="noopener">@${INSTAGRAM}</a></p>` },
    { style: 'team', title: 'The people behind StudyFox', html: '' },
  ],
};
