// Interactive lesson player. Plays a lesson's blocks (js/content/blocks.js) one screen at a time,
// or all on one page. The student picks with the study style switch (opts.styleSwitch, saved in settings.lessonStyle);
// content_settings.lesson_player (editable in the admin console) is the starting choice.
// Classic lessons (HTML body + quick check) are converted to blocks, so every lesson plays here.
import { icon } from '../ui/icon-map.js';
import { $, esc, tex } from '../util.js';
import { store } from '../store.js';
import { setting } from '../content/settings.js';
import { blocksFor, screens as splitScreens, isQuestion, gradeInput, gradeMulti, gradeOrder, gradeMatch, videoSrc, youtubeId, stepParts } from '../content/blocks.js';
import { choiceNotes } from '../explain.js';
import { choiceBodyHTML, choiceHeadsHTML, choiceListClass, figureHTML, stemFigureHTML, ideaHTML, stepsXHTML, choicesXHTML, mistakesHTML, moreHTML, mistakeAt, fixHTML, isFull, seeHTML, restHTML, md as mdRich } from '../qextra.js';
import { watchExplain } from '../ui/explain.js';
import { noteMistake, noteRight } from '../misconceptions.js';
import { mountCalculator, toggleCalculator, destroyCalculator } from '../tools.js';
import { sfIcon } from '../ui/icon.js';
import { lookSwitchHTML, lookOn, setLook, toggleLook } from '../test-look.js';
import { mountSim } from '../ui/sims/index.js';
import { captionedVideo } from '../ui/sub-video.js';

const L = (i) => 'ABCDEFGH'[i];
/** A short fingerprint of a lesson's blocks, so saved answers are only used with the version they were given to. */
const sigOf = (flat) => { let h = 5381; for (const { b } of flat) for (const ch of `${b.type}|${b.q || b.title || ''}|${b.choices?.length || ''};`) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return h.toString(36); };
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Shuffle, but never hand back the solved order (that would make the question trivial).
const scramble = (n) => { const id = [...Array(n).keys()]; if (n < 2) return id; let s; do s = shuffle(id); while (s.every((v, i) => v === i)); return s; };

/**
 * Mount the player.
 * opts: { blocks?, lesson?, key, onFinish(score), finishHTML?, preview?, styleSwitch?, review?(answers) }
 * opts.check: { seed, blocks } is the final check (js/content/em/similar.js), added after the lesson. With it, every question has to be
 * answered before the lesson counts as finished, and `onReplay` starts over with a new check.
 * `styleSwitch` shows "Step by step / One page". `review` returns the weak-points HTML for the finish screen (js/views/review.js).
 * `preview` (admin editor) keeps nothing in the student's progress.
 * Returns a cleanup function.
 */
export function mountLessonPlayer(host, opts) {
  const cfg = setting('lesson_player');
  const base = opts.blocks || blocksFor(opts.lesson), must = !!opts.check?.blocks.length;
  const blocks = must ? [...base, ...opts.check.blocks] : base;
  const scr = splitScreens(blocks);
  const flat = scr.flatMap((s, si) => s.blocks.map((b) => ({ b, si })));
  const st = flat.map(({ b }) => init(b));
  const saved = !opts.preview && opts.key ? (store.data().lessonState || {})[opts.key] : null;
  // Answers are saved with the place, so a lesson picked up later still counts them. `sig` drops them if the lesson has changed.
  const inCheck = (i) => !!flat[i].b.check5, sig = sigOf(flat.filter((x) => !x.b.check5));
  if (saved?.sig === sig) for (const [i, a] of Object.entries(saved.a || {})) if (st[i] && (!inCheck(+i) || saved.seed === opts.check.seed)) Object.assign(st[i], JSON.parse(JSON.stringify(a)));
  let cur = Math.min(saved?.screen || 0, scr.length - 1), finished = false, alive = true;
  const calcs = new Map();
  const sims = new Map(); // block index -> cleanup
  const styleNow = () => (opts.styleSwitch && store.data().settings.lessonStyle) || (cfg.mode === 'scroll' ? 'page' : 'step');
  let steps = styleNow() !== 'page', watch = null, resume = !steps && cur > 0; // watch: sees which part is on screen in one-page style

  function init(b) {
    if (b.type === 'order') return { order: scramble(b.items.length), tries: 0 };
    if (b.type === 'match') return { right: scramble(b.pairs.length), pairing: b.pairs.map(() => -1), tries: 0 };
    if (b.type === 'multi') return { picked: [], tries: 0 };
    if (b.type === 'steps') return { shown: 1 };
    if (b.type === 'flip') return { flipped: [] };
    return { tries: 0, wrong: [] };
  }
  const resolved = (i) => !isQuestion(flat[i].b) || st[i].done;
  const screenReady = (si) => !cfg.gate_questions || flat.every((x, i) => x.si !== si || resolved(i));
  const maxTries = Math.max(1, +cfg.max_tries || 1);

  // ---------- Block HTML ----------
  const md = mdRich((t) => t); // **bold** in text that is already typeset
  const hintHTML = (b, s) => b.hint && cfg.show_hint_after_wrong && s.tries > 0 && !s.done ? `<div class="lb-hint">${icon('brain')} <b>Hint.</b> ${tex(b.hint)}</div>` : '';
  const verdict = (s, okText = 'Correct.') => s.done ? `<div class="lb-verdict ${s.ok ? 'ok' : 'bad'}">${s.ok ? `${sfIcon('correct', 24)} ${s.tries === 1 ? okText : 'Got it.'}` : `${icon('x')} Here's the answer.`}</div>` : '';

  // What kind of question this is, so students know which ones feel like the exam.
  const kindHTML = (b) => b.template ? `<div class="lx-bar"><span class="lx-kind">AP-style question</span>${lookSwitchHTML(lookOn(), 'AP')}</div>` : '<div class="lx-kind">Concept check</div>';

  // The first thing a student sees after a wrong pick: what they chose, the slip in one line, then why.
  function missHTML(b, x, i, why, left) {
    const c = b.choices[i], m = mistakeAt(x, i), rich = (t) => md(tex(String(t || '')));
    return `<div class="lx-miss" role="status">
      <div class="lx-h">${sfIcon('incorrect', 24)} <b>${left ? 'Not quite. Here’s what went wrong' : 'Where your answer went wrong'}</b></div>
      <p class="lx-you"><span>You picked ${L(i)}</span> ${tex(c.text)}</p>
      ${c.short ? `<p class="lx-short">${rich(c.short)}</p>` : ''}${why ? `<p>${rich(why)}</p>` : c.short ? '' : '<p>Take another look.</p>'}
      ${m ? fixHTML(m, (t) => tex(t)) : ''}
      ${left ? `<p class="lx-left">Try again. ${left} ${left === 1 ? 'try' : 'tries'} left.</p>` : ''}</div>`;
  }

  // A button that makes a new question on the same skill, then that question, right under the explanation.
  const similarHTML = (b, s) => (!s.done || !(b.template || b.similar) ? '' : s.sub ? subHTML(s)
    : `<div class="lx-more"><span><b>${s.ok && s.tries === 1 ? 'Want one more?' : 'Try the idea again.'}</b> Same skill, new question. It doesn’t change your score.</span><button type="button" class="btn primary sm" data-act="similar" ${s.loading ? 'disabled' : ''}>${s.loading ? 'Making it…' : 'Try a similar question'}</button>${s.failed ? '<span role="alert">That didn’t load. Check your connection and try again.</span>' : ''}</div>`);
  const subHTML = (s) => `<div class="lx-sub" data-sub tabindex="-1" aria-label="Similar question">${mcqHTML(s.sub.b, s.sub.s, s)}</div>`;

  function mcqHTML(b, s, parent = null) {
    const q = { choices: b.choices.map((c) => c.text), answer: b.answer, choiceExpl: b.choices.map((c) => c.why || '') };
    const notes = choiceNotes(q);
    const last = s.wrong[s.wrong.length - 1];
    const x = mcqExtra(b), rich = (t) => tex(String(t || ''));
    const fold = (title, html, open = false) => (html ? `<details class="lx-fold"${open ? ' open' : ''}><summary>${title}</summary>${html}</details>` : '');
    const right = b.choices[b.answer];
    return `${parent ? `<div class="lx-kind">${b.template === parent.subs[0].template ? 'Similar question' : 'New question from this lesson,'} ${parent.subs.length}</div>` : kindHTML(b)}${stemFigureHTML(x)}<div class="lb-q">${tex(b.q)}</div>
      ${choiceHeadsHTML(x, tex)}<ol class="choices${choiceListClass(x)}">${b.choices.map((c, i) => {
        const cls = s.done && i === b.answer ? 'correct' : s.wrong.includes(i) ? 'wrong' : '';
        return `<li class="${cls}"><button class="choice" data-act="mcq" data-v="${i}" ${s.done || s.wrong.includes(i) ? 'disabled' : ''}><span class="letter">${L(i)}</span><span class="ctext">${choiceBodyHTML(x, i, tex)}</span></button></li>`;
      }).join('')}</ol>
      ${!s.done && last != null ? missHTML(b, x, last, notes[last].why, maxTries - s.tries) : ''}
      ${hintHTML(b, s)}${s.done && s.ok ? verdict(s) : ''}
      ${s.done && !s.ok ? missHTML(b, x, last, notes[last].why, 0) : ''}
      ${s.done ? `<div class="lx-right">${s.ok ? '' : `<div class="lx-h">${sfIcon('correct', 24)} <b>How to get it right</b></div><p class="lx-you ok"><span>The answer is ${L(b.answer)}</span> ${tex(right.text)}</p>`}
        ${right.short || (notes[b.answer].why && notes[b.answer].why !== b.why) ? `<p>${md(rich(right.short || notes[b.answer].why))}</p>` : ''}</div>` : ''}
      ${s.done && b.why ? `<div class="lb-why">${tex(b.why)}</div>` : ''}
      ${s.done && isFull(x) ? `${ideaHTML(x, rich)}${fold('Solve it step by step', stepsXHTML(x, rich), !s.ok)}${seeHTML(x, rich)}` : s.done && x.extra ? `${fold('Solve it step by step', stepsXHTML(x, rich), !s.ok)}${s.ok && s.tries === 1 ? '' : ideaHTML(x, rich)}` : ''}
      ${parent ? (s.done ? `<div class="lx-more"><span><b>${s.ok ? 'Nice work.' : 'Give it another go.'}</b> You can do as many as you like.</span><button type="button" class="btn ghost sm" data-act="similar">Another one</button></div>` : '') : similarHTML(b, s)}
      ${s.done && isFull(x) ? restHTML(x, s.wrong[0], rich) : s.done && x.extra ? `${s.ok && s.tries === 1 ? fold('The big idea', ideaHTML(x, rich)) : ''}${fold('Why each choice is right or wrong', choicesXHTML(x, null, rich).replace(/^<details[^>]*><summary>.*?<\/summary>/, '<div class="choice-why qx-choices">').replace(/<\/details>$/, '</div>'))}${fold('Common mistakes', mistakesHTML(x, rich, mistakeAt(x, s.wrong[0])))}${moreHTML(x, rich)}` : ''}
      ${s.done && !x.extra && cfg.explain_every_choice && notes.some((n) => n.why) ? `<details class="choice-why"><summary>${icon('clipboard')} Why each choice is right or wrong</summary><ol>${b.choices.map((c, i) => `<li class="${i === b.answer ? 'right' : s.wrong.includes(i) ? 'picked' : ''}"><span class="letter">${L(i)}</span><div><div class="cw-choice">${tex(c.text)} ${i === b.answer ? '<span class="tag good">Correct</span>' : s.wrong.includes(i) ? '<span class="tag bad">You picked</span>' : ''}</div><div class="cw-why">${notes[i].why ? tex(notes[i].why) : ''}</div></div></li>`).join('')}</ol></details>` : ''}`;
  }

  // A check block with the richer fields (figure, idea, simple, steps [{ title, text, figure }], mistakes, more,
  // concepts, and short / more / mistake on choices) in the shape js/qextra.js reads. extra is null for plain checks.
  function mcqExtra(b) {
    const rich = b.figure || b.idea || b.simple || b.more || b.mistakes?.length || b.steps?.length || b.choices.some((c) => c.short || c.more || c.mistake);
    return { choices: b.choices.map((c) => c.text), answer: b.answer, choiceExpl: b.choices.map((c) => c.why || ''), steps: b.steps?.map((t) => t.text) || null,
      extra: rich ? { figure: b.figure || null, idea: b.idea || '', simple: b.simple || '', more: b.more || '', concepts: b.concepts || [], mistakes: b.mistakes || [], heads: b.heads || null,
        steps: (b.steps || []).map((t) => ({ title: t.title || '', figure: t.figure || null, why: t.why || '' })), check: b.check || '', see: b.see || null, choices: b.choices.map((c) => ({ short: c.short || '', more: c.more || '', mistake: c.mistake || null, figure: c.figure || null, cells: c.cells || null })) } : null };
  }

  function multiHTML(b, s) {
    const g = s.last;
    return `<div class="lb-q">${tex(b.q)} <span class="muted small">Select all that apply.</span></div>
      <ol class="choices">${b.choices.map((c, i) => {
        const on = s.picked.includes(i);
        const cls = s.done ? (c.correct ? 'correct' : on ? 'wrong' : '') : on ? 'sel' : '';
        return `<li class="${cls}"><button class="choice" data-act="multi" data-v="${i}" ${s.done ? 'disabled' : ''} aria-pressed="${on}"><span class="letter box">${on ? icon('check') : ''}</span><span class="ctext">${tex(c.text)}</span></button></li>`;
      }).join('')}</ol>
      ${!s.done ? `<div class="row gap"><button class="btn primary sm" data-act="check" ${s.picked.length ? '' : 'disabled'}>Check</button></div>` : ''}
      ${!s.done && g && !g.ok ? `<div class="lb-try">${sfIcon('incorrect', 24)} <b>Not yet.</b> ${g.wrong.length ? `${g.wrong.length} of your picks ${g.wrong.length === 1 ? "doesn't" : "don't"} belong. ` : ''}${g.missed.length ? `You're missing ${g.missed.length}.` : ''}
        ${g.wrong.map((i) => b.choices[i].why ? `<div class="small"><b>${L(i)}.</b> ${tex(b.choices[i].why)}</div>` : '').join('')}</div>` : ''}
      ${hintHTML(b, s)}${verdict(s)}
      ${s.done ? `${b.why ? `<div class="lb-why">${tex(b.why)}</div>` : ''}${cfg.explain_every_choice && b.choices.some((c) => c.why) ? `<details class="choice-why"${s.ok ? '' : ' open'}><summary>${icon('clipboard')} Why each choice is in or out</summary><ol>${b.choices.map((c, i) => `<li class="${c.correct ? 'right' : s.picked.includes(i) ? 'picked' : ''}"><span class="letter">${L(i)}</span><div><div class="cw-choice">${tex(c.text)} ${c.correct ? '<span class="tag good">Belongs</span>' : '<span class="tag">Doesn\'t belong</span>'}</div><div class="cw-why">${c.why ? tex(c.why) : ''}</div></div></li>`).join('')}</ol></details>` : ''}` : ''}`;
  }

  function inputHTML(b, s, i) {
    return `${kindHTML(b)}<div class="lb-q">${tex(b.q)}</div>
      <form class="row gap wrap lb-input" data-form="${i}"><input name="v" value="${esc(s.value || '')}" placeholder="${esc(b.placeholder || (b.numeric ? 'Your answer, like 12 or 3/4' : 'Your answer'))}" ${s.done ? 'disabled' : ''} autocomplete="off" inputmode="${b.numeric ? 'decimal' : 'text'}" aria-label="Your answer">
        ${s.done ? '' : '<button class="btn primary sm">Check</button>'}</form>
      ${!s.done && s.tries ? `<div class="lb-try">${sfIcon('incorrect', 24)} <b>Not quite.</b> ${s.why ? tex(s.why) : 'Check your work and try again.'} <span class="muted small">${maxTries - s.tries} ${maxTries - s.tries === 1 ? 'try' : 'tries'} left.</span></div>` : ''}
      ${hintHTML(b, s)}${verdict(s)}
      ${s.done ? `${!s.ok ? `<div class="lx-miss"><div class="lx-h">${sfIcon('incorrect', 24)} <b>Where your answer went wrong</b></div><p class="lx-you"><span>You wrote</span> ${esc(s.value)}</p><p>${s.why ? tex(s.why) : 'That isn’t one of the usual slips. Compare your work with the steps below, one line at a time.'}</p></div>
        <div class="lx-right"><div class="lx-h">${sfIcon('correct', 24)} <b>How to get it right</b></div><p class="lx-you ok"><span>The answer is</span> ${tex(String(b.answers[0]))}</p></div>` : ''}${b.why ? `<div class="lb-why">${tex(b.why)}</div>` : ''}` : ''}${similarHTML(b, s)}`;
  }

  function orderHTML(b, s) {
    const g = s.last;
    return `<div class="lb-q">${tex(b.q)} <span class="muted small">Use the arrows to put them in order.</span></div>
      <ol class="lb-order">${s.order.map((v, k) => `<li class="${s.done || g ? (v === k ? 'ok' : g && !s.done ? 'off' : 'bad') : ''}"><span class="lnum">${k + 1}</span><span class="grow">${tex(b.items[v])}</span>
        ${s.done ? '' : `<span class="row"><button class="btn sm ghost" data-act="up" data-v="${k}" ${k ? '' : 'disabled'} aria-label="Move up">${icon('up')}</button><button class="btn sm ghost" data-act="down" data-v="${k}" ${k < s.order.length - 1 ? '' : 'disabled'} aria-label="Move down">${icon('down')}</button></span>`}</li>`).join('')}</ol>
      ${!s.done ? `<div class="row gap"><button class="btn primary sm" data-act="check">Check order</button></div>` : ''}
      ${!s.done && g ? `<div class="lb-try">${sfIcon('incorrect', 24)} <b>${g.right} of ${b.items.length} are in the right spot.</b> The highlighted ones are placed correctly. <span class="muted small">${maxTries - s.tries} ${maxTries - s.tries === 1 ? 'try' : 'tries'} left.</span></div>` : ''}
      ${hintHTML(b, s)}${verdict(s)}
      ${s.done && !s.ok ? `<div class="lb-try"><b>Correct order:</b><ol>${b.items.map((x) => `<li>${tex(x)}</li>`).join('')}</ol></div>` : ''}
      ${s.done && b.why ? `<div class="lb-why">${tex(b.why)}</div>` : ''}${similarHTML(b, s)}`;
  }

  function matchHTML(b, s, i) {
    const g = s.last;
    return `<div class="lb-q">${tex(b.q)}</div>
      <div class="lb-match">${b.pairs.map((p, k) => {
        const mark = s.done ? (s.pairing[k] === k ? 'ok' : 'bad') : g && s.pairing[k] === k ? 'ok' : g ? 'off' : '';
        return `<div class="lb-pair ${mark}"><span class="lb-left">${tex(p[0])}</span>${icon('right')}
          ${s.done ? `<span class="lb-right">${tex(b.pairs[k][1])}</span>` : `<select data-match="${i}|${k}" aria-label="Match for item ${k + 1}"><option value="-1">Choose…</option>${s.right.map((r) => `<option value="${r}" ${s.pairing[k] === r ? 'selected' : ''}>${esc(String(b.pairs[r][1]).replace(/<[^>]+>/g, '').replace(/\$/g, ''))}</option>`).join('')}</select>`}</div>`;
      }).join('')}</div>
      ${!s.done ? `<div class="row gap"><button class="btn primary sm" data-act="check" ${s.pairing.includes(-1) ? 'disabled' : ''}>Check matches</button></div>` : ''}
      ${!s.done && g ? `<div class="lb-try">${sfIcon('incorrect', 24)} <b>${g.right} of ${b.pairs.length} match.</b> The green ones are right. <span class="muted small">${maxTries - s.tries} ${maxTries - s.tries === 1 ? 'try' : 'tries'} left.</span></div>` : ''}
      ${hintHTML(b, s)}${verdict(s)}${s.done && b.why ? `<div class="lb-why">${tex(b.why)}</div>` : ''}${similarHTML(b, s)}`;
  }

  function blockHTML(b, i) {
    const s = st[i];
    switch (b.type) {
      case 'text': return `<div class="lesson-body lb-text">${tex(b.html || '')}</div>`;
      case 'callout': return `<div class="lb-callout k-${esc(b.kind || 'tip')}">${b.title ? `<b>${tex(b.title)}</b>` : ''}<div>${tex(b.html || '')}</div></div>`;
      case 'mcq': return mcqHTML(b, s);
      case 'multi': return multiHTML(b, s);
      case 'input': return inputHTML(b, s, i);
      case 'order': return orderHTML(b, s);
      case 'match': return matchHTML(b, s, i);
      case 'reveal': return `<div class="lb-reveal"><div>${tex(b.prompt || '')}</div>${s.open ? `<div class="lb-why">${tex(b.html || '')}</div>` : `<button class="btn sm" data-act="reveal">${icon('expand')} ${esc(b.label || 'Show me')}</button>`}</div>`;
      case 'steps': return `<div class="worked lb-steps">${b.title ? `<b>${tex(b.title)}</b>` : ''}<ol>${b.steps.slice(0, s.shown).map(stepParts).map((x) => `<li>${tex(x.html)}${figureHTML(x.figure)}</li>`).join('')}</ol>
        ${s.shown < b.steps.length ? `<button class="btn sm" data-act="step">Next step (${s.shown + 1} of ${b.steps.length})</button>` : ''}</div>`;
      case 'figure': return `<div class="lb-drawn">${figureHTML(b.figure, 'qx-stem-fig')}${b.caption ? `<p class="muted small">${tex(b.caption)}</p>` : ''}</div>`;
      case 'flip': return `<div class="lb-flips">${b.cards.map((c, k) => `<button class="lb-flip${s.flipped.includes(k) ? ' on' : ''}" data-act="flip" data-v="${k}" aria-pressed="${s.flipped.includes(k)}"><span class="lb-face">${tex(s.flipped.includes(k) ? c.back : c.front)}</span><span class="muted small">${s.flipped.includes(k) ? 'Tap to flip back' : 'Tap to flip'}</span></button>`).join('')}</div>`;
      case 'desmos': return `<div class="row between wrap gap"><b>${sfIcon('desmos', 24)} Try it in Desmos</b><button class="btn sm ghost" data-act="calc-reset">Reset</button></div><div class="calc-full lesson-calc" data-calc="${i}"><div class="calc-loading">Loading Desmos…</div></div>`;
      case 'frq': return `<div class="card lb-frq" data-frq="${i}"><p class="muted">Loading the question…</p></div>`;
      case 'sim': return `<div class="lb-simhost" data-sim="${i}"></div>`;
      case 'image': return b.src ? `<figure class="lb-fig"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" loading="lazy">${b.caption ? `<figcaption class="muted small">${tex(b.caption)}</figcaption>` : ''}</figure>` : '';
      case 'video': if (videoSrc(b)) return `<div class="lb-ownvideo" data-video="${i}"></div>`; else { const id = youtubeId(b.url); return id ? `<figure class="lb-fig"><div class="lb-yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(b.caption || 'Video')}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>${b.caption ? `<figcaption class="muted small">${tex(b.caption)}</figcaption>` : ''}</figure>` : ''; }
      default: return '';
    }
  }

  const blockWrap = (i) => `<section class="lb lb-${flat[i].b.type}${isQuestion(flat[i].b) ? ' card lb-question' : ''}" data-b="${i}">${blockHTML(flat[i].b, i)}</section>`;

  // ---------- Screens ----------
  function screenHTML(si) {
    const idx = flat.map((x, i) => (x.si === si ? i : -1)).filter((i) => i >= 0);
    return `${scr[si].title ? `<h2 class="lb-screen-title">${esc(scr[si].title)}</h2>` : ''}${idx.map(blockWrap).join('')}`;
  }
  const qCount = () => flat.filter((x) => isQuestion(x.b)).length;
  const score = () => ({ total: qCount(), first: st.filter((s, i) => isQuestion(flat[i].b) && s.done && s.ok && s.tries === 1).length, right: st.filter((s, i) => isQuestion(flat[i].b) && s.ok).length });

  function navHTML() {
    const ready = screenReady(cur);
    const last = cur === scr.length - 1;
    return `<div class="lp-nav">
      ${cur ? `<button class="btn ghost" data-act="back">${icon('left')} Back</button>` : '<span></span>'}
      <span class="muted small lp-wait">${ready ? '' : 'Answer the question to continue'}</span>
      <button class="btn primary" data-act="next" ${ready ? '' : 'disabled'}>${last ? 'Finish lesson' : 'Continue'} ${icon('right')}</button></div>`;
  }

  /** Every answered question with how it went, for the weak-points list. */
  const answers = () => flat.map(({ b }, i) => ({ b, s: st[i] })).filter(({ b, s }) => isQuestion(b) && s.done).map(({ b, s }) => ({ first: !!(s.ok && s.tries === 1),
    skill: b.skill || '', template: b.template || b.similar || null, mistakes: b.type === 'mcq' ? s.wrong.map((i) => b.choices[i]?.mistake).filter(Boolean) : [] }));

  function finishHTML() {
    const s = score(), left = flat.filter((x, i) => isQuestion(x.b) && !st[i].done).length;
    return `<div class="card center stack lp-done">
      ${cfg.celebrate ? `<div class="lp-burst" aria-hidden="true">${sfIcon('correct', 64)}</div>` : ''}
      <h2>Lesson complete</h2>
      ${must ? `<p class="lp-final"><b>Final check: ${flat.filter((x, i) => inCheck(i) && st[i].ok && st[i].tries === 1).length} of ${opts.check.blocks.filter((b) => b.check5).length}</b> right on the first try</p>` : ''}
      ${s.total ? `<p class="muted">${must ? 'In the whole lesson, ' : ''}${s.first} of ${s.total} questions right on the first try${s.right > s.first ? `, ${s.right - s.first} more after a retry` : ''}.</p>` : ''}
      ${left ? `<p class="muted">You skipped ${left} ${left === 1 ? 'question' : 'questions'}. <button type="button" class="lp-reopen" data-act="reopen">Go back and answer</button></p>` : ''}
      ${opts.review?.(answers()) || ''}${opts.finishHTML || ''}
      <button class="btn ghost sm" data-act="restart">${icon('shuffle')} Replay lesson</button></div>`;
  }

  function draw() {
    calcs.forEach((c) => c?.destroy?.()); calcs.clear();
    sims.forEach((stop) => stop()); sims.clear();
    watch?.disconnect(); watch = null;
    opts.onProgress?.(finished ? scr.length : cur, scr.length, steps);
    if (finished) { host.innerHTML = finishHTML(); return; }
    const dots = scr.length > 1 && steps ? `<div class="lp-dots" role="progressbar" aria-valuemin="1" aria-valuemax="${scr.length}" aria-valuenow="${cur + 1}" aria-label="Lesson progress">${scr.map((_, k) => `<i class="${k < cur ? 'done' : k === cur ? 'on' : ''}"></i>`).join('')}</div>` : '';
    host.innerHTML = switchHTML() + (steps
      ? `${dots}<div class="lp-screen">${screenHTML(cur)}</div>${navHTML()}`
      : `<div class="lp-screen lp-page">${scr.map((_, k) => `<div class="lp-part" data-part="${k}">${screenHTML(k)}</div>`).join('')}</div><div class="lp-nav"><span></span><span class="muted small lp-wait">${leftText()}</span><button class="btn primary" data-act="finish">Finish lesson ${icon('right')}</button></div>`);
    if (!steps && !resume) watchParts();
    mountCalcs();
    mountSims();
    mountFrqs();
    host.querySelectorAll('[data-video]').forEach((el) => { const b = flat[+el.dataset.video].b; el.append(captionedVideo(videoSrc(b), b.caption || 'Video')); });
  }

  // lesson.calculator: a Desmos button, as on the real test (SAT Math lessons). It opens the same floating calculator as practice.
  const calcHTML = () => (opts.lesson?.calculator ? `<button type="button" class="lp-calc" data-act="calc">${sfIcon('desmos', 24)} Desmos</button>` : '');
  const switchHTML = () => (!opts.styleSwitch || scr.length < 2 ? (calcHTML() ? `<div class="lp-style">${calcHTML()}</div>` : '') : `<div class="lp-style">${calcHTML()}<span aria-hidden="true">Study style</span><span class="lp-style-btns" role="group" aria-label="Study style">${[['step', 'Step by step'], ['page', 'One page']].map(([v, t]) => `<button type="button" data-act="style" data-style="${v}" aria-pressed="${steps === (v === 'step')}">${t}</button>`).join('')}</span></div>`);
  const leftText = () => { const n = flat.filter((x, i) => isQuestion(x.b) && !st[i].done).length; return n ? `${n} ${n === 1 ? 'question' : 'questions'} left` : 'All questions answered'; };

  // One-page style: remember which part is at the top of the screen, so leaving or switching styles keeps the place.
  function watchParts() {
    if (!('IntersectionObserver' in window)) return;
    watch = new IntersectionObserver((es) => {
      const on = es.filter((e) => e.isIntersecting).map((e) => +e.target.dataset.part);
      if (!on.length || finished) return;
      const k = Math.min(...on);
      if (k !== cur) { cur = k; remember(); opts.onProgress?.(cur, scr.length, steps); }
    }, { rootMargin: '-30% 0px -60% 0px' });
    host.querySelectorAll('[data-part]').forEach((el) => watch.observe(el));
  }
  // Scroll to a part and keep it in place while fonts and diagrams above it are still loading, until the student scrolls.
  function stay(el) {
    if (!el) return;
    const go = () => el.scrollIntoView({ block: 'start' });
    go();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(go), moves = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const stop = () => { ro.disconnect(); moves.forEach((m) => removeEventListener(m, stop)); };
    ro.observe(host); moves.forEach((m) => addEventListener(m, stop, { passive: true })); setTimeout(stop, 2500);
  }
  function setStyle(v) {
    if ((v === 'step') === steps) return;
    store.data().settings.lessonStyle = v; store.save();
    const at = cur;
    steps = v === 'step';
    draw();
    if (!steps) stay(host.querySelector(`[data-part="${at}"]`)); else if (at) host.scrollIntoView({ block: 'start' });
    host.querySelector(`[data-style="${v}"]`)?.focus({ preventScroll: true });
  }

  // Simulations keep running across answers on the same screen; they're only rebuilt when the screen is.
  function mountSims() {
    host.querySelectorAll('[data-sim]').forEach((el) => {
      const i = +el.dataset.sim;
      if (sims.has(i)) return;
      if (steps || flat[i].si <= cur || !('IntersectionObserver' in window)) { sims.set(i, mountSim(el, flat[i].b)); return; }
      // One page holds every diagram of the lesson, so each one loads when the student gets near it.
      // The ones above their place load right away: growing later would push the page down.
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); sims.set(i, mountSim(el, flat[i].b)); } }, { rootMargin: '600px 0px' });
      el.style.minHeight = '320px';
      sims.set(i, () => io.disconnect()); io.observe(el);
    });
  }

  // Free-response questions load on demand: the text of all of them is only needed here and in AP practice.
  function mountFrqs() {
    host.querySelectorAll('[data-frq]').forEach(async (el) => {
      const i = +el.dataset.frq;
      try {
        const { mountFrq } = await import('../ui/frq.js');
        if (!alive || !el.isConnected) return;
        const stop = await mountFrq(el, flat[i].b.id, { preview: opts.preview });
        if (alive && el.isConnected) sims.set(i, stop); else stop();
      } catch (e) { console.warn(e); el.innerHTML = '<p class="muted">This question didn’t load. Check your connection, then go back and open it again.</p>'; }
    });
  }

  function paint(i) {
    const el = host.querySelector(`[data-b="${i}"]`);
    if (el) el.innerHTML = blockHTML(flat[i].b, i);
    if (flat[i].b.type === 'desmos') mountCalcs();
    const nav = host.querySelector('.lp-nav');
    if (nav && steps) nav.outerHTML = navHTML(); else if (nav) nav.querySelector('.lp-wait').textContent = leftText();
    remember();
  }

  function mountCalcs() {
    host.querySelectorAll('[data-calc]').forEach(async (el) => {
      const i = +el.dataset.calc, b = flat[i].b;
      if (calcs.has(i)) return;
      calcs.set(i, null);
      try {
        const c = await mountCalculator((el.innerHTML = '', el), 'graphing');
        if (!alive || !el.isConnected) return c.destroy?.();
        calcs.set(i, c);
        (b.expressions || []).forEach((e, k) => c.setExpression(typeof e === 'string' ? { id: 'e' + k, latex: e } : { id: 'e' + k, ...e }));
        if (b.bounds) c.setMathBounds(b.bounds);
      } catch (e) { el.innerHTML = `<div class="calc-loading">${esc(e.message)}</div>`; }
    });
  }

  /** What is worth keeping of each block's state: only blocks the student has touched, and only plain values. */
  function packed() {
    const out = {};
    st.forEach((s, i) => {
      const touched = s.done || s.tries || s.open || s.shown > 1 || s.picked?.length;
      if (!touched) return;
      const { sub, subs, last, loading, failed, ...keep } = s;
      out[i] = keep;
    });
    return out;
  }
  function remember() {
    if (opts.preview || !opts.key || finished) return;
    (store.data().lessonState ||= {})[opts.key] = { screen: cur, ts: Date.now(), sig, a: packed(), ...(must ? { seed: opts.check.seed } : {}) };
    store.save();
  }

  // ---------- Answers ----------
  function settle(s, ok) {
    s.tries++;
    if (ok || s.tries >= maxTries) { s.done = true; s.ok = ok; }
  }

  // A new question on the same skill, under the one just answered. It never counts toward the lesson or blocks Continue.
  async function similar(i) {
    const b = flat[i].b, s = st[i];
    if (s.loading) return;
    s.loading = true; s.failed = false;
    if (!s.sub) paint(i);
    let nb = null;
    try { nb = (await import('../content/em/similar.js')).similarBlock(b.template || b.similar, [b, ...(s.subs || [])]); } catch (e) { console.warn(e); }
    s.loading = false;
    if (!alive || st[i] !== s) return;
    if (nb) { (s.subs ||= []).push(nb); s.sub = { b: nb, s: init(nb) }; } else s.failed = true;
    if (!host.querySelector(`[data-b="${i}"]`)) return; // they moved on; it's there when they come back
    paint(i);
    const el = host.querySelector(`[data-b="${i}"] [data-sub]`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }

  function act(t, i) {
    const sub = t.closest('[data-sub]') ? st[i].sub : null;
    const b = sub ? sub.b : flat[i]?.b, s = sub ? sub.s : st[i];
    const a = t.dataset.act, v = +t.dataset.v;
    if (a === 'similar') return similar(i);
    if (a === 'mcq' && !s.done) {
      if (v !== b.answer) { s.wrong.push(v); noteMistake(store.data(), b.choices[v]?.mistake, `lesson:${b.q.slice(0, 40)}`); } else if (!s.wrong.length) noteRight(store.data(), b.choices.filter((c, i) => i !== b.answer).map((c) => c.mistake).filter(Boolean));
      settle(s, v === b.answer);
      if (sub) { host.querySelector(`[data-b="${i}"] [data-sub]`).outerHTML = subHTML(st[i]); return; }
      return paint(i); }
    if (a === 'multi' && !s.done) { s.picked = s.picked.includes(v) ? s.picked.filter((x) => x !== v) : [...s.picked, v]; s.last = null; return paint(i); }
    if (a === 'check') {
      if (b.type === 'multi') { s.last = gradeMulti(b, s.picked); settle(s, s.last.ok); }
      if (b.type === 'order') { s.last = gradeOrder(b, s.order); settle(s, s.last.ok); }
      if (b.type === 'match') { s.last = gradeMatch(b, s.pairing); settle(s, s.last.ok); }
      return paint(i);
    }
    if (a === 'up' || a === 'down') { const j = a === 'up' ? v - 1 : v + 1; [s.order[v], s.order[j]] = [s.order[j], s.order[v]]; s.last = null; return paint(i); }
    if (a === 'reveal') { s.open = true; return paint(i); }
    if (a === 'step') { s.shown++; return paint(i); }
    if (a === 'flip') { s.flipped = s.flipped.includes(v) ? s.flipped.filter((x) => x !== v) : [...s.flipped, v]; return paint(i); }
    if (a === 'calc-reset') { calcs.get(i)?.destroy?.(); calcs.delete(i); host.querySelector(`[data-calc="${i}"]`).innerHTML = ''; return mountCalcs(); }
  }

  // Required questions: "Finish lesson" goes to the first one that was skipped.
  function mustGo() {
    const i = must ? flat.findIndex((x, k) => isQuestion(x.b) && !st[k].done) : -1;
    if (i < 0) return false;
    if (steps && flat[i].si !== cur) { cur = flat[i].si; remember(); draw(); }
    const n = flat.filter((x, k) => isQuestion(x.b) && !st[k].done).length, el = host.querySelector(`[data-b="${i}"]`);
    host.querySelectorAll('.lp-must').forEach((x) => x.remove());
    el.insertAdjacentHTML('afterbegin', `<p class="lp-must" role="status">Answer this one to finish the lesson. ${n === 1 ? 'It’s the last one.' : `${n} questions left.`} It’s fine to get it wrong.</p>`);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return true;
  }

  const onClick = (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || !host.contains(t)) return;
    const a = t.dataset.act;
    if (a === 'look') return toggleLook('AP');
    if (a === 'style') return setStyle(t.dataset.style);
    if (a === 'calc') return toggleCalculator();
    if (a === 'next') {
      if (!screenReady(cur)) return;
      if (cur < scr.length - 1) { cur++; remember(); draw(); host.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (mustGo()) return;
      finished = true; draw(); opts.onFinish?.(score()); return;
    }
    if (a === 'back') { cur = Math.max(0, cur - 1); remember(); draw(); return; }
    if (a === 'finish') { if (mustGo()) return; finished = true; draw(); host.scrollIntoView({ block: 'start' }); opts.onFinish?.(score()); return; }
    if (a === 'reopen') { const i = flat.findIndex((x, k) => isQuestion(x.b) && !st[k].done); cur = flat[i].si; finished = false; remember(); draw(); host.querySelector(`[data-b="${i}"]`)?.scrollIntoView({ block: 'center' }); return; }
    if (a === 'restart' && must && opts.onReplay) return opts.onReplay();
    if (a === 'restart') { st.splice(0, st.length, ...flat.map(({ b }) => init(b))); cur = 0; finished = false; remember(); draw(); return; }
    const blk = t.closest('[data-b]');
    if (blk) act(t, +blk.dataset.b);
  };
  const onSubmit = (e) => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    const i = +f.dataset.form, s = st[i], v = f.v.value.trim();
    if (!v || s.done) return;
    s.value = v;
    const g = gradeInput(flat[i].b, v);
    s.why = g.why;
    settle(s, g.ok);
    paint(i);
    host.querySelector(`[data-form="${i}"] input`)?.focus();
  };
  const onChange = (e) => {
    const m = e.target.closest('[data-match]');
    if (!m) return;
    const [i, k] = m.dataset.match.split('|').map(Number);
    st[i].pairing[k] = +m.value; st[i].last = null;
    const btn = host.querySelector(`[data-b="${i}"] [data-act="check"]`);
    if (btn) btn.disabled = st[i].pairing.includes(-1);
  };
  host.addEventListener('click', onClick);
  host.addEventListener('submit', onSubmit);
  host.addEventListener('change', onChange);
  const stopExplain = watchExplain(host);
  draw();
  // Back in a one-page lesson: go to the part they were on, once the page itself has settled at the top.
  if (resume) setTimeout(() => {
    resume = false;
    if (!alive || steps || finished) return;
    stay(host.querySelector(`[data-part="${cur}"]`));
    watchParts();
  }, 60);
  return () => { alive = false; if (opts.lesson?.calculator) destroyCalculator(); stopExplain(); setLook(null); watch?.disconnect(); calcs.forEach((c) => c?.destroy?.()); sims.forEach((stop) => stop()); host.removeEventListener('click', onClick); host.removeEventListener('submit', onSubmit); host.removeEventListener('change', onChange); };
}
