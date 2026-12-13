// Builds static, crawlable pages for search engines from StudyFox's content, plus sitemap.xml and an HTML sitemap.
// The app itself uses #/ routes, which Google treats as one page. These pages give every course, lesson and
// flashcard deck its own real URL with the full text in the HTML, and link into the interactive app.
//
// Run:  npm run seo        (pulls the latest content from Supabase; falls back to the built-in copy in js/content/)
// Re-run it after adding or editing lessons, then deploy.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSES, SUBJECTS } from '../js/content/courses.js';
import { BUILTIN_DECKS } from '../js/content/decks.js';
import { applyContent } from '../js/content/live.js';
import { icon } from '../js/icons.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, CREATOR, SITE_URL } from '../js/config.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = SITE_URL.replace(/\/$/, '');
const TODAY = new Date().toISOString().slice(0, 10);
const APP_ID = '6818336079'; // StudyFox on the App Store: the iPhone Safari banner offers to open or get the app.

// ---------- content ----------
async function loadLive() {
  const get = async (table, order) => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&order=${order}`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } });
    if (!r.ok) throw new Error(`${table}: ${r.status}`);
    return r.json();
  };
  try {
    const [courses, lessons, decks] = await Promise.all([get('courses', 'sort,id'), get('lessons', 'course_id,sort'), get('decks', 'sort')]);
    if (applyContent({ version: 'seo', courses, lessons, decks, questions: [], hidden: [] })) { console.log('Using live content from Supabase.'); return; }
  } catch (e) { console.warn('Could not reach Supabase, using the built-in content:', e.message); }
}
await loadLive();

// AP practice questions (table ap_questions), grouped by course. Units are tagged with the lesson title they belong to.
async function loadAPQuestions() {
  const out = new Map();
  try {
    for (let from = 0; ; from += 1000) {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/ap_questions?select=id,course_id,unit,difficulty,stem,choices,answer,expl&hidden=eq.false&challenge=eq.false&order=id`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, Range: `${from}-${from + 999}` } });
      if (!r.ok) throw new Error(`ap_questions: ${r.status}`);
      const rows = await r.json();
      for (const q of rows) { if (!out.has(q.course_id)) out.set(q.course_id, []); out.get(q.course_id).push(q); }
      if (rows.length < 1000) break;
    }
    console.log(`Loaded ${[...out.values()].reduce((n, a) => n + a.length, 0)} AP practice questions.`);
  } catch (e) { console.warn('Could not load AP questions, skipping practice pages:', e.message); }
  return out;
}
const AP_QS = await loadAPQuestions();

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (html) => String(html ?? '').replace(/<[^>]+>/g, ' ').replace(/\$([^$]+)\$/g, '$1').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:.]$/, '') + '…');
const slug = (s) => String(s).toLowerCase().replace(/^builtin-/, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SUBJECT_SLUG = Object.fromEntries(SUBJECTS.map((s) => [s, slug(s)]));
const coursesIn = (subject) => COURSES.filter((c) => c.subject === subject);
const courseUrl = (c) => `/courses/${c.id}/`;
const lessonUrl = (c, l) => `/courses/${c.id}/${l.id}/`;
const deckUrl = (d) => `/flashcards/${slug(d.id)}/`;

const urls = []; // { loc, priority, changefreq, section, title, desc }
const pages = []; // { path, html }
const cards = new Map(); // file -> { file, title, sub, kicker }: share images drawn by tools/build-card-images.py
const card = (file, title, sub, kicker = 'StudyFox', screen = '01-today') => { cards.set(file, { file, title, sub, kicker, screen }); return { file, title, sub, kicker }; };
const imgUrl = (im) => `${SITE}/assets/cards/${im.file}.jpg`;

const SCREEN_ALT = { '01-today': 'the Today screen', '03-set': 'a flashcard set', '04-quiz': 'a practice question with its explanation', '05-course': 'a course and its lessons', '06-lesson': 'a lesson', '07-study': 'flashcard study mode', '08-practice': 'practice by skill', '09-speed': 'speed practice', '10-progress': 'progress tracking' };
// The page's subject words in brand green (DESIGN.md: one loud headline, a word or two in green).
function greenTail(t) {
  const w = String(t).split(' '); const n = w.length <= 3 ? 1 : 2;
  return `${esc(w.slice(0, -n).join(' '))} <em>${esc(w.slice(-n).join(' '))}</em>`.trim();
}
// Two real app screens in tilted phones, the back one softer (as on the For teachers page).
const phoneStage = ([front, back], topic) => `<div class="t-stage p-stage">${back ? `<div class="t-phone t-back"><img src="/assets/screens/${back}.jpg" alt="${esc(`${topic} in the StudyFox app: ${SCREEN_ALT[back] || 'the app'}`)}" width="480" height="1040" loading="lazy"></div>` : ''}<div class="t-phone t-front"><img src="/assets/screens/${front}.jpg" alt="${esc(`${topic} in the StudyFox app: ${SCREEN_ALT[front] || 'the app'}`)}" width="480" height="1040" fetchpriority="high"></div></div>`;

function page({ path, title, desc, h1, crumbs = [], body, hero, phones, jsonld = [], priority = 0.6, changefreq = 'monthly', section, appLink, image, showImage = true }) {
  const url = SITE + path;
  const im = image || card('studyfox', 'StudyFox', 'Free study material for every AP class, SAT and ACT');
  const imAlt = `${im.title}: ${im.sub}`;
  const crumbLd = { '@type': 'BreadcrumbList', itemListElement: [{ name: 'StudyFox', path: '/' }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE + c.path })) };
  const ld = { '@context': 'https://schema.org', '@graph': [crumbLd, ...jsonld] };
  const fullTitle = `${title} · StudyFox`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(CREATOR)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="StudyFox">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${imgUrl(im)}">
<meta property="og:image:alt" content="${esc(imAlt)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="apple-itunes-app" content="app-id=${APP_ID}">
<meta name="twitter:image" content="${imgUrl(im)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/studyfox-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500..700&family=Instrument+Sans:wght@400..700&family=Source+Serif+4:wght@400;600&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/css/seo.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="/"><img src="/assets/logo-mark.svg" alt="" width="28" height="28">StudyFox</a>
<nav><a href="/courses/">Courses</a><a href="/ap/">AP</a><a href="/sat-act/">SAT &amp; ACT</a><a href="/flashcards/">Flashcards</a></nav></div></header>
<main class="wrap">
${crumbs.length ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">StudyFox</a>${crumbs.map((c, i) => i === crumbs.length - 1 ? ` <span>/</span> <span aria-current="page">${esc(c.name)}</span>` : ` <span>/</span> <a href="${c.path}">${esc(c.name)}</a>`).join('')}</nav>` : ''}
${hero || `<section class="p-hero${phones ? ' has-phones' : ''}"><div><p class="t-kicker">${esc(im.kicker || 'StudyFox')}</p><h1 class="t-h1">${greenTail(h1 || title)}</h1></div>${phones ? phoneStage(phones, h1 || title) : ''}</section>`}
${appLink ? `<p class="cta"><a class="btn" href="${appLink}">Open in StudyFox</a> <span>Free, no ads. Practice, track progress and quiz yourself in the app.</span></p>` : ''}
${body}
${showImage ? `<figure class="share-card"><img src="/assets/cards/${im.file}.jpg" alt="${esc(imAlt)}" width="1200" height="630" loading="lazy"><figcaption>${esc(im.title)} on StudyFox</figcaption></figure>` : ''}
</main>
<footer class="foot"><div class="wrap"><p>StudyFox is free study material for school, made by ${esc(CREATOR)}. No ads, no paywalls.</p>
<p><a href="/courses/">All courses</a> · <a href="/ap/">AP classes</a> · <a href="/sat-act/">SAT &amp; ACT prep</a> · <a href="/flashcards/">Flashcards</a> · <a href="/teachers/">For teachers</a> · <a href="/sitemap/">Site map</a> · <a href="/#/about">About</a> · <a href="/#/privacy">Privacy</a></p>
<p class="netlify-badge"><a href="https://www.netlify.com" target="_blank" rel="noopener"><img src="https://www.netlify.com/assets/badges/netlify-badge-color-accent.svg" alt="Deploys by Netlify" width="114" height="51"></a></p></div></footer>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body,{delimiters:[{left:'$',right:'$',display:false}],throwOnError:false})"></script>
</body>
</html>
`;
  pages.push({ path, html });
  urls.push({ loc: url, priority, changefreq, section, title, desc, image: imgUrl(im), imageTitle: imAlt });
}

const courseCard = (c) => `<li><a href="${courseUrl(c)}"><b>${esc(c.title)}</b></a><span class="meta">${esc(c.level || c.subject)} · ${c.lessons.length} lessons</span><p>${esc(c.blurb)}</p></li>`;
const totalLessons = COURSES.reduce((n, c) => n + c.lessons.length, 0);
const ap = COURSES.filter((c) => c.ap);
const prep = COURSES.filter((c) => c.subject === 'SAT & ACT');

// ---------- hubs ----------
page({
  path: '/courses/', phones: ['05-course', '06-lesson'], title: 'Free Online Courses for High School', priority: 0.9, changefreq: 'weekly', section: 'Hubs', appLink: '/#/learn', image: card('courses', 'Free Courses', `${COURSES.length} classes, ${totalLessons} lessons, all free`, 'StudyFox courses', '05-course'),
  desc: clip(`${COURSES.length} free courses and ${totalLessons} short lessons for high school: math, science, English, history, every AP subject, and SAT and ACT prep. Each lesson has worked examples and a quick check.`),
  crumbs: [{ name: 'Courses', path: '/courses/' }],
  body: `<p class="lede">${COURSES.length} free courses with ${totalLessons} short lessons. Each lesson explains the idea, works through examples, and ends with a quick check question.</p>
${SUBJECTS.filter((s) => coursesIn(s).length).map((s) => `<section><h2 id="${SUBJECT_SLUG[s]}">${esc(s)}</h2><ul class="cards">${coursesIn(s).map(courseCard).join('')}</ul></section>`).join('\n')}`,
  jsonld: [{ '@type': 'ItemList', name: 'StudyFox courses', itemListElement: COURSES.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + courseUrl(c), name: c.title })) }],
});

page({
  path: '/ap/', phones: ['04-quiz', '05-course'], title: 'Free AP Review for Every AP Class', priority: 0.9, changefreq: 'weekly', section: 'Hubs', appLink: '/#/ap', image: card('ap', 'AP Review', `Notes for all ${ap.length} AP classes, unit by unit`, 'StudyFox AP', '10-progress'),
  desc: clip(`Free AP review for ${ap.length} AP courses, including AP Biology, AP Chemistry, AP U.S. History, AP World, AP Psychology and AP Calculus: unit-by-unit lessons, practice questions and cram flashcards.`),
  crumbs: [{ name: 'AP classes', path: '/ap/' }],
  body: `<p class="lede">Unit-by-unit review for ${ap.length} AP courses, written to match the College Board course frameworks. Each unit is a short lesson with the key ideas, exam tips and a check question. Practice questions and cram flashcards are in the app.</p>
${SUBJECTS.filter((s) => ap.some((c) => c.subject === s)).map((s) => `<section><h2>AP ${esc(s)}</h2><ul class="cards">${ap.filter((c) => c.subject === s).map(courseCard).join('')}</ul></section>`).join('\n')}`,
  jsonld: [{ '@type': 'ItemList', name: 'AP courses', itemListElement: ap.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + courseUrl(c), name: c.title })) }],
});

page({
  path: '/sat-act/', phones: ['09-speed', '08-practice'], title: 'Free SAT and ACT Prep', priority: 0.9, changefreq: 'weekly', section: 'Hubs', appLink: '/#/practice', image: card('sat-act', 'SAT & ACT Prep', 'Lessons, practice tests and a question bank', 'StudyFox test prep', '09-speed'),
  desc: 'Free SAT and ACT prep: Desmos tricks, grammar rules, reading and math lessons, numbered practice tests, speed practice, formula sheets and a question bank. No ads, no paywalls.',
  crumbs: [{ name: 'SAT & ACT prep', path: '/sat-act/' }],
  body: `<p class="lede">Everything for the digital SAT and the ACT, free. Learn each section with the lessons below, then use the app for unlimited practice questions, numbered full-length and half-length practice tests, speed practice and score tracking.</p>
<h2>Lessons</h2><ul class="cards">${prep.map(courseCard).join('')}</ul>
<h2>Practice in the app</h2><ul class="plain">
<li><a href="/#/practice">SAT and ACT question bank</a>: practice by skill with explanations for every answer.</li>
<li><a href="/#/exams">Practice tests</a>: numbered SAT and ACT tests and subject half tests, scored like the real thing.</li>
<li><a href="/#/speed">Speed practice</a>: timed drills to build pace.</li>
<li><a href="/#/formulas">Formula sheets</a> and the built-in <a href="/#/calculator">Desmos calculator</a>.</li></ul>
<h2>Flashcards</h2><ul class="plain">${BUILTIN_DECKS.filter((d) => /SAT|ACT/.test(d.tag)).map((d) => `<li><a href="${deckUrl(d)}">${esc(d.title)}</a>: ${esc(d.desc)}</li>`).join('')}</ul>`,
});

page({
  path: '/flashcards/', phones: ['07-study', '03-set'], title: 'Free Flashcards for AP, SAT and ACT', priority: 0.8, changefreq: 'weekly', section: 'Hubs', appLink: '/#/flashcards', image: card('flashcards', 'Flashcards', `${BUILTIN_DECKS.length} free decks for AP, SAT and ACT`, 'StudyFox flashcards', '07-study'),
  desc: clip(`${BUILTIN_DECKS.length} free flashcard decks: SAT vocabulary, math formulas, grammar rules, and cram sets for AP Biology, Chemistry, U.S. History, World History, Psychology and more.`),
  crumbs: [{ name: 'Flashcards', path: '/flashcards/' }],
  body: `<p class="lede">Free flashcard decks you can study in the app with Learn, Test and Match modes, or copy and edit as your own.</p><ul class="cards">${BUILTIN_DECKS.map((d) => `<li><a href="${deckUrl(d)}"><b>${esc(d.title)}</b></a><span class="meta">${esc(d.tag)} · ${d.cards.length} cards</span><p>${esc(d.desc)}</p></li>`).join('')}</ul>`,
});

// ---------- AP practice question pages ----------
const PER_PAGE = 20;
const practiceUrl = (c, unit) => `/courses/${c.id}/practice/${unit ? slug(unit) + '/' : ''}`;
const fmtQ = (x) => (/<[a-z/]/i.test(String(x ?? '')) ? String(x) : esc(x));
function practiceUnits(c) {
  const qs = AP_QS.get(c.id) || [];
  const titles = c.lessons.map((l) => l.title);
  const by = new Map();
  for (const q of qs) { if (!by.has(q.unit)) by.set(q.unit, []); by.get(q.unit).push(q); }
  return [...by.entries()]
    .sort(([a], [b]) => ((titles.indexOf(a) + 1 || 999) - (titles.indexOf(b) + 1 || 999)) || a.localeCompare(b, undefined, { numeric: true }))
    .map(([unit, list]) => {
      // A fixed, even spread across difficulty, so the page stays the same between builds.
      const sorted = [...list].sort((x, y) => (x.difficulty || 0) - (y.difficulty || 0) || x.id - y.id);
      const step = Math.max(1, sorted.length / PER_PAGE);
      const shown = [];
      for (let i = 0; i < sorted.length && shown.length < PER_PAGE; i += step) shown.push(sorted[Math.floor(i)]);
      return { unit, total: list.length, shown, lesson: c.lessons.find((l) => l.title === unit) };
    });
}
const unitHeading = (c, unit) => (/^unit\b/i.test(unit) ? `${c.title} ${unit}` : `${c.title}: ${unit}`);

// ---------- courses and lessons ----------
for (const c of COURSES) {
  const crumbsC = [{ name: c.ap ? 'AP classes' : c.subject === 'SAT & ACT' ? 'SAT & ACT prep' : 'Courses', path: c.ap ? '/ap/' : c.subject === 'SAT & ACT' ? '/sat-act/' : '/courses/' }, { name: c.title, path: courseUrl(c) }];
  const deck = BUILTIN_DECKS.find((d) => slug(d.title).startsWith(slug(c.title)) || d.title.startsWith(c.title + ' '));
  const mins = c.lessons.reduce((n, l) => n + (l.mins || 0), 0);
  const pUnits = c.ap ? practiceUnits(c) : [];
  const pTotal = pUnits.reduce((n, u) => n + u.total, 0);
  const related = COURSES.filter((r) => r !== c && r.subject === c.subject && !!r.ap === !!c.ap).slice(0, 8);
  const faq = [
    { q: `Is this ${c.title} ${c.ap ? 'review' : 'course'} free?`, a: `Yes. All ${c.lessons.length} lessons${pTotal ? `, ${pTotal} practice questions` : ''}${deck ? ' and the flashcards' : ''} are free on StudyFox, with no paywall.` },
    { q: `What does ${c.title} cover?`, a: `${esc(c.lessons.slice(0, 6).map((l) => l.title).join(', '))}${c.lessons.length > 6 ? `, and ${c.lessons.length - 6} more lessons` : ''}.` },
    { q: `How long does it take?`, a: `About ${mins || c.lessons.length * 5} minutes of reading across ${c.lessons.length} short lessons. Each lesson ends with a check question.` },
    ...(pTotal ? [{ q: `Where can I find ${c.title} practice questions?`, a: `There are <a href="${practiceUrl(c)}">${pTotal} ${esc(c.title)} practice questions</a> sorted by unit, each with the answer and an explanation.` }] : []),
  ];
  const cImg = card(`course-${c.id}`, c.title, c.ap ? `Free review notes for every unit · ${c.lessons.length} lessons` : `Free course · ${c.lessons.length} lessons`, c.ap ? 'AP review' : (c.subject || 'Course'), '05-course');
  page({
    path: courseUrl(c), title: c.ap ? `${c.title} Review: Free Notes for Every Unit` : `${c.title}: Free Course`, h1: c.title, crumbs: crumbsC,
    priority: c.ap || c.subject === 'SAT & ACT' ? 0.8 : 0.7, section: 'Courses', phones: ['05-course', c.ap ? '04-quiz' : '06-lesson'], appLink: `/#/learn/${c.id}`, image: cImg,
    desc: clip(`Free ${c.title} ${c.ap ? 'review' : 'course'}: ${c.blurb}`),
    body: `<p class="lede">${esc(c.blurb)}</p><p class="meta">${esc(c.level || c.subject)} · ${c.lessons.length} lessons · about ${mins} minutes</p>
<h2>Lessons</h2><ol class="lessons">${c.lessons.map((l) => `<li><a href="${lessonUrl(c, l)}">${esc(l.title)}</a><span class="meta">${l.mins ? l.mins + ' min' : ''}</span><p>${esc(clip(strip(l.body), 160))}</p></li>`).join('')}</ol>
${pUnits.length ? `<h2>Practice questions</h2><p>${pTotal} ${esc(c.title)} practice questions with answers and explanations. <a href="${practiceUrl(c)}">See all practice questions</a>.</p><ul class="plain cols">${pUnits.map((u) => `<li><a href="${practiceUrl(c, u.unit)}">${esc(u.unit)}</a></li>`).join('')}</ul>` : ''}
${deck ? `<h2>Flashcards</h2><p><a href="${deckUrl(deck)}">${esc(deck.title)}</a>: ${deck.cards.length} cards.</p>` : ''}
<h2>Common questions</h2><dl class="faq">${faq.map((f) => `<div><dt>${esc(f.q)}</dt><dd>${f.a}</dd></div>`).join('')}</dl>
${related.length ? `<h2>Related courses</h2><ul class="plain cols">${related.map((r) => `<li><a href="${courseUrl(r)}">${esc(r.title)}</a></li>`).join('')}</ul>` : ''}`,
    jsonld: [{ '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })) }, { '@type': 'Course', name: c.title, description: c.blurb, url: SITE + courseUrl(c), inLanguage: 'en', isAccessibleForFree: true, educationalLevel: c.level || 'High school',
      provider: { '@type': 'Organization', name: 'StudyFox', sameAs: SITE, logo: SITE + '/assets/logo-512.png' }, image: imgUrl(cImg), offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' },
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${mins || 30}M` },
      syllabusSections: c.lessons.map((l) => ({ '@type': 'Syllabus', name: l.title })) }],
  });

  c.lessons.forEach((l, i) => {
    const prev = c.lessons[i - 1], next = c.lessons[i + 1];
    const ch = l.check;
    const checkHtml = ch ? `<section class="check"><h2>Check your understanding</h2><p>${ch.q}</p><ol type="A">${ch.choices.map((x) => `<li>${x}</li>`).join('')}</ol>
<details><summary>Show answer</summary><p><b>Answer: ${String.fromCharCode(65 + ch.answer)}.</b> ${ch.why || ''}</p></details></section>` : '';
    const text = strip(l.body);
    page({
      path: lessonUrl(c, l), title: `${l.title} · ${c.title}`, h1: l.title, crumbs: [...crumbsC, { name: l.title, path: lessonUrl(c, l) }],
      priority: 0.6, section: 'Lessons', image: card(`lesson-${c.id}-${slug(l.id)}`, l.title, `${c.title} · lesson ${i + 1} of ${c.lessons.length}`, c.ap ? `${c.title} review` : c.title, '06-lesson'), appLink: `/#/learn/${c.id}/${l.id}`,
      desc: clip(`${c.title}, ${l.title}: ${text}`),
      body: `<p class="meta">${esc(c.title)} · Lesson ${i + 1} of ${c.lessons.length}${l.mins ? ` · ${l.mins} min read` : ''}</p>
<article class="lesson">${l.body}</article>${checkHtml}${(() => { const pu = pUnits.find((u) => u.lesson === l); return pu ? `<p class="cta"><a class="btn" href="${practiceUrl(c, pu.unit)}">Practice ${esc(pu.unit)}</a> <span>${pu.total} questions with answers and explanations.</span></p>` : ''; })()}
<nav class="pager">${prev ? `<a href="${lessonUrl(c, prev)}">Previous: ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="${lessonUrl(c, next)}">Next: ${esc(next.title)}</a>` : `<a href="${courseUrl(c)}">Back to ${esc(c.title)}</a>`}</nav>`,
      jsonld: [
        { '@type': 'LearningResource', name: l.title, description: clip(text, 300), url: SITE + lessonUrl(c, l), learningResourceType: 'Lesson', isAccessibleForFree: true, image: `${SITE}/assets/cards/lesson-${c.id}-${slug(l.id)}.jpg`, inLanguage: 'en', educationalLevel: c.level || 'High school', timeRequired: l.mins ? `PT${l.mins}M` : undefined, isPartOf: { '@type': 'Course', name: c.title, url: SITE + courseUrl(c) }, author: { '@type': 'Person', name: CREATOR } },
        ...(ch ? [{ '@type': 'Quiz', name: `${l.title} check`, about: l.title, hasPart: [{ '@type': 'Question', eduQuestionType: 'Multiple choice', text: strip(ch.q), acceptedAnswer: { '@type': 'Answer', text: strip(ch.choices[ch.answer]) }, suggestedAnswer: ch.choices.filter((_, j) => j !== ch.answer).map((x) => ({ '@type': 'Answer', text: strip(x) })) }] }] : []),
      ],
    });
  });

  if (pUnits.length) {
    const crumbsP = [...crumbsC, { name: 'Practice questions', path: practiceUrl(c) }];
    page({
      path: practiceUrl(c), title: `${c.title} Practice Questions by Unit`, h1: `${c.title} Practice Questions`, crumbs: crumbsP,
      priority: 0.8, section: 'Practice', appLink: `/#/ap/${c.id}`, image: card(`practice-${c.id}`, `${c.title} Practice Questions`, `${pTotal} questions by unit, with answers and explanations`, 'AP practice', '08-practice'),
      desc: clip(`${pTotal} free ${c.title} practice questions sorted by unit, each with the answer and an explanation. Multiple choice in the style of the AP exam.`),
      body: `<p class="lede">${pTotal} multiple-choice ${esc(c.title)} practice questions, written to match the AP course units. Every question has the answer and an explanation. Pick a unit to start.</p>
<ol class="lessons">${pUnits.map((u) => `<li><a href="${practiceUrl(c, u.unit)}">${esc(u.unit)}</a><span class="meta">${u.total} questions</span></li>`).join('')}</ol>`,
    });
    pUnits.forEach((u, i) => {
      const prev = pUnits[i - 1], next = pUnits[i + 1];
      const head = unitHeading(c, u.unit);
      const qsHtml = u.shown.map((q, n) => `<section class="check"><h2>Question ${n + 1}</h2><p>${fmtQ(q.stem)}</p><ol type="A">${(q.choices || []).map((x) => `<li>${fmtQ(x)}</li>`).join('')}</ol>
<details><summary>Show answer</summary><p><b>Answer: ${String.fromCharCode(65 + q.answer)}.</b> ${fmtQ(q.expl || '')}</p></details></section>`).join('\n');
      page({
        path: practiceUrl(c, u.unit), title: `${head} Practice Questions`, h1: `${head} Practice Questions`, crumbs: [...crumbsP, { name: u.unit, path: practiceUrl(c, u.unit) }],
        priority: 0.7, section: 'Practice', appLink: `/#/ap/${c.id}`, image: card(`practice-${c.id}-${slug(u.unit)}`, `${head} Practice Questions`, `${u.total} questions with answers and explanations`, 'AP practice', '04-quiz'),
        desc: clip(`Free ${head} practice questions with answers and explanations. ${strip(u.shown[0]?.stem || '')}`),
        body: `<p class="meta">${esc(c.title)} · ${u.shown.length} of ${u.total} questions shown · answers and explanations included</p>
${u.lesson ? `<p>Review first: <a href="${lessonUrl(c, u.lesson)}">${esc(u.lesson.title)} lesson</a>.</p>` : ''}
${qsHtml}
<p class="cta"><a class="btn" href="/#/ap/${c.id}">Practice all ${u.total} questions</a> <span>The app picks questions you missed, tracks your score and explains every choice.</span></p>
<nav class="pager">${prev ? `<a href="${practiceUrl(c, prev.unit)}">Previous: ${esc(prev.unit)}</a>` : '<span></span>'}${next ? `<a href="${practiceUrl(c, next.unit)}">Next: ${esc(next.unit)}</a>` : `<a href="${practiceUrl(c)}">All ${esc(c.title)} units</a>`}</nav>`,
        jsonld: [{ '@type': 'Quiz', name: `${head} Practice Questions`, about: { '@type': 'Thing', name: u.unit }, educationalLevel: 'High school', isAccessibleForFree: true, inLanguage: 'en', url: SITE + practiceUrl(c, u.unit),
          hasPart: u.shown.map((q) => ({ '@type': 'Question', eduQuestionType: 'Multiple choice', text: strip(q.stem), acceptedAnswer: { '@type': 'Answer', text: strip(q.choices[q.answer]) }, suggestedAnswer: q.choices.filter((_, j) => j !== q.answer).map((x) => ({ '@type': 'Answer', text: strip(x) })) })) }],
      });
    });
  }
}

// ---------- flashcard decks ----------
for (const d of BUILTIN_DECKS) {
  page({
    path: deckUrl(d), title: `${d.title} Flashcards`, h1: d.title, crumbs: [{ name: 'Flashcards', path: '/flashcards/' }, { name: d.title, path: deckUrl(d) }],
    priority: 0.6, section: 'Flashcards', appLink: `/#/flashcards/${d.id}`, image: card(`deck-${slug(d.id)}`, d.title, `${d.cards.length} free flashcards`, 'Flashcards', '03-set'),
    desc: clip(`${d.cards.length} free ${d.title} flashcards. ${d.desc}`),
    body: `<p class="lede">${esc(d.desc)}</p><p class="meta">${esc(d.tag)} · ${d.cards.length} cards</p>
<dl class="deck">${d.cards.map((x) => `<div><dt>${x.t}</dt><dd>${x.d}</dd></div>`).join('')}</dl>`,
    jsonld: [{ '@type': 'LearningResource', name: d.title, description: d.desc, learningResourceType: 'Flashcards', isAccessibleForFree: true, url: SITE + deckUrl(d), author: { '@type': 'Person', name: CREATOR } }],
  });
}

// ---------- for teachers ----------
{
  const apBio = ap.find((c) => c.id === 'ap-bio' && AP_QS.has(c.id)) || ap.find((c) => AP_QS.has(c.id));
  const apQ = [...AP_QS.values()].reduce((n, l) => n + l.length, 0).toLocaleString("en-US");
  const tFaq = [
    { q: 'Is StudyFox free for teachers and students?', a: 'Yes. Every lesson, practice question, practice test and flashcard deck is free, with no ads and no paywall. There is nothing to buy for a class.' },
    { q: 'Do students need an account?', a: 'No, to read lessons and practice questions: every page on this site is open, so a link works for anyone. An account is needed to join a class, keep progress, and use the app\'s practice tests. Accounts are for students 13 and older.' },
    { q: 'Can I see how my students are doing?', a: 'A class shows a leaderboard of correct answers, and you can limit it to one subject so it tracks your course. It does not show you each student\'s individual answers or scores.' },
    { q: 'Does it work with Google Classroom, Canvas or Schoology?', a: 'Yes, by link. Every course, lesson, unit practice set and flashcard deck has its own address you can paste into an assignment or announcement, and the class invite link can be posted the same way.' },
    { q: 'Are the AP materials aligned to the College Board units?', a: 'Each AP course is organized by the College Board course framework units, and practice questions are sorted by those units. StudyFox is independent and is not affiliated with the College Board.' },
  ];
  page({
    path: '/teachers/', title: 'StudyFox for Teachers: Free AP, SAT and ACT Practice for Your Class', h1: 'StudyFox for teachers', priority: 0.8, changefreq: 'monthly', section: 'Hubs',
    image: card('teachers', 'StudyFox for Teachers', 'Free review, practice and flashcards for your class', 'For teachers', '04-quiz'),
    crumbs: [{ name: 'For teachers', path: '/teachers/' }],
    desc: clip(`Use StudyFox with your class: ${apQ} AP practice questions by unit, ${totalLessons} lessons, SAT and ACT practice tests and flashcards. Make a class, share sets, and post links in Google Classroom.`),
    hero: `<section class="t-hero">
<div class="t-copy"><p class="t-kicker">For teachers</p>
<h1 class="t-h1">Give your class <em>every unit</em>, already done.</h1>
<p class="t-lede">${apQ} AP practice questions, ${totalLessons} short lessons and SAT and ACT tests, sorted the way you teach. Make a class, post one link, and your students are in.</p>
<p class="t-actions"><a class="t-btn" href="/#/classes">Make a class</a><a class="t-link" href="#link-sheet">Get the link sheet ${icon('arrow')}</a></p></div>
<div class="t-stage" aria-hidden="true">
<div class="t-phone t-back"><img src="/assets/screens/05-course.jpg" alt="" width="480" height="1040" loading="lazy"></div>
<div class="t-phone t-front"><img src="/assets/screens/04-quiz.jpg" alt="" width="480" height="1040" fetchpriority="high"></div>
<p class="t-note"><svg viewBox="0 0 90 60" aria-hidden="true"><path d="M86 8C60 4 30 14 14 46M14 46l-2-14M14 46l13-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>explains every answer</p>
</div></section>`,
    body: `<section class="t-band">
<div class="t-feature"><span class="t-ico">${icon('users')}</span><h2>One code, whole class</h2><p>Make a Class and share its code or invite link. Only you share flashcard sets, and you can make a new code, remove members, or delete the class.</p></div>
<div class="t-feature"><span class="t-ico">${icon('trophy')}</span><h2>A leaderboard for your subject</h2><p>Students see who has the most correct answers. Set it to your course so it only counts that work.</p></div>
<div class="t-feature"><span class="t-ico">${icon('cards')}</span><h2>Sets you share once</h2><p>Share a flashcard set with the class. Students study it in Learn, Test and Match, or copy it and make it their own.</p></div>
</section>

<section class="t-split">
<div><p class="t-kicker">What's inside</p><h2 class="t-h2">Practice that <em>explains itself</em>.</h2>
<p>Every AP question is sorted by College Board unit and comes with the answer and an explanation, so homework doesn't wait for you to grade it.</p></div>
<ul class="t-stats">
<li><b>${apQ}</b><span>AP questions across ${ap.length} courses</span></li>
<li><b>${totalLessons}</b><span>short lessons, each with a check question</span></li>
<li><b>${BUILTIN_DECKS.length}</b><span>ready-made flashcard decks</span></li>
<li><b>SAT + ACT</b><span>numbered practice tests, drills and Desmos</span></li>
</ul></section>

<section><p class="t-kicker">Ways teachers use it</p><h2 class="t-h2">Five moments it <em>saves you</em> time.</h2>
<ol class="t-uses">
<li><span class="t-ico">${icon('target')}</span><div><b>Unit review before a test</b><p>Post the unit's practice page, like <a href="${practiceUrl(apBio)}">${esc(apBio.title)} practice questions</a>, as homework.</p></div></li>
<li><span class="t-ico">${icon('book')}</span><div><b>Catch-up for absent students</b><p>Send the lesson for the day they missed. A few minutes, with a check question at the end.</p></div></li>
<li><span class="t-ico">${icon('flame')}</span><div><b>AP exam season</b><p>In April, set the leaderboard to your subject and point everyone at the unit practice sets.</p></div></li>
<li><span class="t-ico">${icon('cards')}</span><div><b>Vocabulary and key terms</b><p>Share your own set, or use one of the <a href="/flashcards/">${BUILTIN_DECKS.length} ready-made decks</a>.</p></div></li>
<li><span class="t-ico">${icon('timer')}</span><div><b>SAT and ACT prep periods</b><p>Assign one numbered practice test so everyone takes the same one, then go over the hardest questions together.</p></div></li>
</ol></section>

<section class="t-steps"><p class="t-kicker">Setup</p><h2 class="t-h2">Ready <em>before the bell</em>.</h2>
<ol><li><b>Sign in</b> at studyfox.org and open <a href="/#/classes">Classes</a>.</li><li><b>Choose Class</b>, name it, and pick your subject.</li><li><b>Post the invite link</b> in Google Classroom, Canvas or Schoology.</li><li><b>Share sets</b> from the class page.</li></ol></section>

<section id="link-sheet"><p class="t-kicker">Link sheet</p><h2 class="t-h2">Every AP course, <em>one click</em> away.</h2>
<p>Paste any of these into an assignment. Each page lists the units with practice questions and answers.</p>
<ul class="t-links">${ap.filter((c) => AP_QS.has(c.id)).map((c) => `<li><a href="${practiceUrl(c)}">${esc(c.title)}</a></li>`).join('')}</ul>
<p class="meta">Also: <a href="/courses/">all courses</a> · <a href="/ap/">AP review notes</a> · <a href="/sat-act/">SAT and ACT prep</a> · <a href="/flashcards/">flashcards</a></p></section>

<section><p class="t-kicker">Questions</p><h2 class="t-h2">Before you <em>share it</em>.</h2><dl class="faq">${tFaq.map((f) => `<div><dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd></div>`).join('')}</dl>
<p>Need something for your class? <a href="/#/contact">Contact StudyFox</a>.</p></section>`,
    jsonld: [{ '@type': 'FAQPage', mainEntity: tFaq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      { '@type': 'WebPage', name: 'StudyFox for teachers', audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' }, isAccessibleForFree: true }],
  });
}

// ---------- HTML site map ----------
const sections = ['Hubs', 'Courses', 'Practice', 'Lessons', 'Flashcards'];
page({
  path: '/sitemap/', title: 'Site Map', priority: 0.3, section: 'Hubs', showImage: false,
  desc: `Every page on StudyFox: ${COURSES.length} courses, ${totalLessons} lessons and ${BUILTIN_DECKS.length} flashcard decks for high school, AP, SAT and ACT.`,
  crumbs: [{ name: 'Site map', path: '/sitemap/' }],
  body: `<p class="lede">Every page on StudyFox, grouped by course.</p>
<h2>Main pages</h2><ul class="plain"><li><a href="/">Home</a></li><li><a href="/courses/">All courses</a></li><li><a href="/ap/">AP classes</a></li><li><a href="/sat-act/">SAT and ACT prep</a></li><li><a href="/flashcards/">Flashcards</a></li><li><a href="/teachers/">For teachers</a></li></ul>
${SUBJECTS.filter((s) => coursesIn(s).length).map((s) => `<h2>${esc(s)}</h2>${coursesIn(s).map((c) => `<h3><a href="${courseUrl(c)}">${esc(c.title)}</a></h3><ul class="plain cols">${c.lessons.map((l) => `<li><a href="${lessonUrl(c, l)}">${esc(l.title)}</a></li>`).join('')}</ul>`).join('')}`).join('')}
<h2>AP practice questions</h2><ul class="plain cols">${ap.filter((c) => AP_QS.has(c.id)).map((c) => `<li><a href="${practiceUrl(c)}">${esc(c.title)} practice questions</a></li>`).join('')}</ul>
<h2>Flashcard decks</h2><ul class="plain cols">${BUILTIN_DECKS.map((d) => `<li><a href="${deckUrl(d)}">${esc(d.title)}</a></li>`).join('')}</ul>`,
});

// ---------- write ----------
for (const dir of ['courses', 'ap', 'sat-act', 'flashcards', 'sitemap', 'teachers']) rmSync(join(ROOT, dir), { recursive: true, force: true });
for (const p of pages) { const f = join(ROOT, p.path, 'index.html'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, p.html); }

const xmlEsc = (s) => esc(s).replace(/--/g, '- -');
const entry = (u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority.toFixed(1)}</priority>\n    <image:image><image:loc>${u.image}</image:loc></image:image>\n  </url>`;
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!--
  StudyFox sitemap (${SITE}/sitemap.xml), generated ${TODAY} by tools/build-seo.mjs. Do not edit by hand: run "npm run seo".

  StudyFox is free study material for high school by ${xmlEsc(CREATOR)}: ${COURSES.length} courses and ${totalLessons} lessons
  covering math, science, English, history, social science, computer science, the arts, every AP subject,
  and SAT and ACT prep, plus ${BUILTIN_DECKS.length} flashcard decks. Everything is free, with no ads and no paywalls.

  The interactive app runs at ${SITE}/ (routes after #/ are not separate pages). Each URL below is a static page
  with the full text of its content and a link into the app.

  Sections:
    Home and hubs ....... ${urls.filter((u) => u.section === 'Hubs').length + 1} pages: home, all courses, AP classes, SAT and ACT prep, flashcards, site map
    Courses ............. ${urls.filter((u) => u.section === 'Courses').length} pages: one overview per course with its lesson list
    Practice ............ ${urls.filter((u) => u.section === 'Practice').length} pages: AP practice questions by unit, with answers and explanations
    Lessons ............. ${urls.filter((u) => u.section === 'Lessons').length} pages: full lesson text, worked examples and a check question with the answer
    Flashcards .......... ${urls.filter((u) => u.section === 'Flashcards').length} pages: every card in each free deck

  Priority: 1.0 home, 0.9 hubs, 0.8 AP and SAT/ACT courses and the flashcard hub, 0.7 other courses, 0.6 lessons and decks.
-->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <!-- Home -->
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${SITE}/assets/og-image.png</image:loc></image:image>
    <image:image><image:loc>${SITE}/assets/logo-512.png</image:loc></image:image>
  </url>
${sections.map((s) => {
  if (s !== 'Lessons') return `\n  <!-- ${s} -->\n` + urls.filter((u) => u.section === s).map(entry).join('\n');
  return COURSES.map((c) => `\n  <!-- Lessons: ${xmlEsc(c.title)} (${c.lessons.length}) -->\n` + c.lessons.map((l) => entry(urls.find((u) => u.loc === SITE + lessonUrl(c, l)))).join('\n')).join('\n');
}).join('\n')}
</urlset>
`;
writeFileSync(join(ROOT, 'sitemap.xml'), xml);
mkdirSync(join(ROOT, 'assets/cards'), { recursive: true });
writeFileSync(join(ROOT, 'assets/cards/cards.json'), JSON.stringify([...cards.values()], null, 1));
const llms = `# StudyFox

> StudyFox (${SITE}) is free study material for high school by ${CREATOR}: ${COURSES.length} courses and ${totalLessons} lessons covering math, science, English, history, every AP subject, and SAT and ACT prep, plus AP practice questions with explanations and ${BUILTIN_DECKS.length} flashcard decks. No paywall. There is also an iPhone app: https://apps.apple.com/us/app/studyfox/id${APP_ID}

Every page below is plain HTML with the full lesson or question text. Full list: ${SITE}/sitemap.xml

## Hubs
- [All courses](${SITE}/courses/): every StudyFox course by subject
- [AP classes](${SITE}/ap/): unit-by-unit review for ${ap.length} AP courses
- [SAT and ACT prep](${SITE}/sat-act/): lessons, practice tests and a question bank
- [Flashcards](${SITE}/flashcards/): free decks for AP, SAT and ACT
- [For teachers](${SITE}/teachers/): how to use StudyFox with a class

## AP courses
${ap.map((c) => `- [${c.title}](${SITE}${courseUrl(c)}): ${clip(c.blurb, 140)}${AP_QS.has(c.id) ? ` Practice questions: ${SITE}${practiceUrl(c)}` : ''}`).join('\n')}

## Other courses
${COURSES.filter((c) => !c.ap).map((c) => `- [${c.title}](${SITE}${courseUrl(c)}): ${clip(c.blurb, 140)}`).join('\n')}

## Flashcard decks
${BUILTIN_DECKS.map((d) => `- [${d.title}](${SITE}${deckUrl(d)}): ${d.cards.length} cards`).join('\n')}
`;
writeFileSync(join(ROOT, 'llms.txt'), llms);
// The home page is the app, so crawlers see few links. Its <noscript> lists every course page (still a real link for crawlers).
{
  const home = join(ROOT, 'index.html');
  const links = `<noscript><p>StudyFox needs JavaScript to run. Browse the plain pages instead:</p><ul><li><a href="/courses/">All courses</a></li><li><a href="/ap/">AP classes</a></li><li><a href="/sat-act/">SAT and ACT prep</a></li><li><a href="/flashcards/">Flashcards</a></li>${COURSES.map((c) => `<li><a href="${courseUrl(c)}">${esc(c.title)}</a></li>`).join('')}</ul></noscript>`;
  writeFileSync(home, readFileSync(home, 'utf8').replace(/<noscript>[\s\S]*?<\/noscript>/, links));
}
writeFileSync(join(ROOT, 'tools/.indexnow-urls.json'), JSON.stringify([SITE + '/', ...urls.map((u) => u.loc)]));
console.log(`Wrote ${cards.size} image specs (run: python3 tools/build-card-images.py), ${pages.length} pages and sitemap.xml with ${urls.length + 1} URLs.`);
