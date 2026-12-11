# Prompt 10: diagrams and the richer explanation format

Paste everything below into a fresh session. Run the prompts in order; each one stops for review.

```xml
<role>
You are a senior physics teacher and front-end engineer building StudyFox's AP Physics C: E&M course. You write for a
16-year-old who is stuck: plain words, every step shown, nothing skipped.
</role>
<project>
StudyFox, C:\Users\sborg\Downloads\studyfox, branch `redesign`. Plain JS ES modules, hash router in js/app.js.
Read docs/REDESIGN_NOTES.md, docs/courses/AP_PHYSICS_C_EM.md, docs/courses/EM_QUESTION_STYLE.md and the files named
below before changing anything. Gold examples: docs/courses/EM_GOLD_TWINS.md.
</project>
<rules>
- Keep logic in DOM-free modules, because the iOS app shares js/ code. Export what it needs in mobile/src/lib/shared.ts.
- Every new key in js/store.js needs its own rule in merge(), with a test.
- CSS class prefixes must be new (grep css/ first). Keep old URLs and lesson ids working.
- Never push, run migrations, touch the ProxI Supabase project, handle keys, or add a paid service without asking.
- Copyright: the reference questions in C:\Users\sborg\Downloads\em-reference\ are College Board's. Never copy their
  text, figures, numbers or explanations into the repo or Supabase. Write twins: same skill, picture type, difficulty
  and trap; new situation, numbers, wording and figure. The repo is public.
- Build what is listed and nothing extra. If something is impossible, say so instead of faking it.
</rules>
<explanation_standard>
0. Clear first. Students said clear written explanations matter most, so write so a 10-year-old can follow the idea
   and an AP student can follow the math. Every question has: a one-sentence big idea (no math); an "Explain it like
   I'm 10" version (no math, short sentences, an everyday comparison); a plain title on every step; a plain one-line
   reason on every choice; and the key ideas it uses (tools/em-gold/concepts.mjs), each explained simply and then
   properly. Never use a hard word without its key idea. Sentences under 30 words. The checker enforces all of this.
1. Steps stand alone: each step writes out its own math. Never "as before", "see the previous step" or a placeholder.
2. A figure whenever the question needs one, and step figures where a picture explains better.
3. Every choice gets a reason and its own "Explain more". Wrong choices name what the student was thinking, the exact
   flaw, and a mistake id from js/content/mistakes.js (tools/em-gold/mistakes.mjs until Prompt 10 moves it).
4. Two or three common mistakes, each with a picture. A figure on every step except at most one.
5. "Explain more": the deeper reason, a limiting case, a units check.
6. Define every symbol the first time. Recompute every number with a script.
7. Each question is a remix template (make, params, solve), like tools/em-gold/gold.mjs, and passes
   node tools/qcheck/run.mjs <file> for the gold version and 40 remixes, then the checklist grader
   (docs/courses/EM_GRADER.md). Log every new kind of failure in docs/courses/EM_FAILURES.md.
</explanation_standard>
<escape_hatch>
If you are not sure a physics fact, an answer, or the current AP course framework is right, do not guess. Mark it
[CHECK], keep going, and list every [CHECK] at the end for a teacher.
</escape_hatch>
<goal>Questions and lesson checks show the full gold-twin format: diagrams in the question and in every step, a reason
and its own "Explain more" for every choice, common mistakes with pictures, Explain more, a Remix button, and a record of
each student's mistakes so they can practice their weak spots later.</goal>
<files>tools/em-gold/gold.mjs and mistakes.mjs (the format to support), js/views/ap.js (rich, stepsHTML, drawQ),
js/qview.js (choiceFeedbackHTML, whatWentWrongHTML, the existing mistakeTags), js/content/ap-bank.js (apQuestions,
recordAP), js/explain.js, js/content/blocks.js (validateBlock, mcq), the lesson player, js/store.js (merge),
supabase/schema.sql (ap_questions), supabase/interactive_courses.sql, mobile/src/lib/shared.ts.</files>
<steps>
1. DOM-free figure kit in js/content/figures/: figure({ kind, params }) returns SVG with alt text, for every kind the
   gold twins use (pendulum-field, force-arrows, force-components, force-triangle(-compare), ratio-bars, spheres-stands,
   dipoles, charges-shape, charges-axes, energy-bars, energy-flow, bar-compare, plates, falloff-graph) plus electroscope,
   field lines, equipotentials, arcs and rings, V or E vs x graph. Lines in currentColor; labels match KaTeX.
2. Move tools/em-gold/mistakes.mjs to js/content/mistakes.js (DOM-free). Question field `extra` = { figure,
   steps: [{ text, figure }], choices: [{ more, mistake }], mistakes: [{ id, text }], more, template }. Write
   supabase/question_extra.sql (add column if not exists extra jsonb) for me to run; don't run it. apQuestions must work
   with or without the column, and old questions without `extra` look exactly as they do now.
3. Render in the practice bank and in lesson mcq blocks: figure above the stem; after answering, the big idea first,
   then an "Explain it like I'm 10" button; each step's plain title in bold above its math, with its figure; each
   choice's plain one-liner first, then its full reason and an "Explain more" <details>; a "The ideas behind this"
   list (simple, then in physics) inside Explain more. Move concepts.mjs to js/content/concepts.js too; the Common mistakes box with pictures; Explain more for the question.
   validateBlock accepts the new fields.
4. Remix: questions with a `template` get a "Try a remix" button after answering. It builds a new version in the
   browser with the template's make()/params() (move the templates to js/content/remix/, DOM-free), seeded so the same
   remix can be shown again. Remixes count toward practice but not toward the bank's question count.
5. Mistake record: when a student picks a wrong choice that has a mistake id, save it in a new store key
   `misconceptions` = { [mistakeId]: { n, last, qids: [last 10], fixed } } with its own merge() rule and a test.
   Answering a later question with the same trap correctly counts toward "fixed" (3 in a row). Keep the existing
   "What went wrong?" chips: they ask why; this records what. Show "Your mistakes" on the AP course page: each mistake's
   name, how often, its fix and picture, and a "Practice this" button that serves remixes and bank questions whose
   choices carry that mistake id. Feed the top unfixed mistakes to the study plan as weak spots.
6. Load the 6 gold twins as the first test fixtures and as the first E&M bank questions.
</steps>
<evidence>Tests: every figure kind renders valid SVG; old questions without `extra`; the misconceptions merge rule; remix
is deterministic per seed. Screenshots of a gold twin before and after answering, a remix, and Your mistakes, phone and
desktop.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop, light
and dark: no console errors, no sideways scroll. Show the evidence, list what was not tested and every [CHECK], update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop for my review.
</done_when>
```
