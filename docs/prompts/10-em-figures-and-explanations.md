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
1. Steps stand alone: each step writes out its own math. Never "as before", "see the previous step" or a placeholder.
2. A figure whenever the question needs one, and step figures where a picture explains better.
3. Every choice gets a reason. Wrong choices name what the student was thinking and the exact flaw.
4. A "Common mistake" box with a picture.
5. "Explain more": the deeper reason, a limiting case, a units check.
6. Define every symbol the first time. Recompute every number with a script.
</explanation_standard>
<escape_hatch>
If you are not sure a physics fact, an answer, or the current AP course framework is right, do not guess. Mark it
[CHECK], keep going, and list every [CHECK] at the end for a teacher.
</escape_hatch>
<goal>Questions and lesson checks can show diagrams, step diagrams, a Common mistake box and Explain more.</goal>
<files>js/views/ap.js (rich, stepsHTML, drawQ), js/content/ap-bank.js (apQuestions), js/explain.js, js/content/blocks.js
(validateBlock, mcq), the lesson player, supabase/schema.sql (ap_questions), supabase/interactive_courses.sql.</files>
<steps>
1. DOM-free figure kit in js/content/figures/: figure({ kind, params }) returns SVG with alt text. Kinds: charges on
   shapes, spheres on stands (rod, ground wire, hand), electroscope, field lines, equipotentials, arcs and rings, plates
   with optional slab, V or E vs x graph, force arrows. Lines in currentColor; labels match KaTeX.
2. Question field `extra` = { figure, stepFigures[], more, mistake: { text, figure } }. Write
   supabase/question_extra.sql (add column if not exists extra jsonb) for me to run; don't run it. apQuestions must work
   with or without the column.
3. Render in the practice bank and in lesson mcq blocks: figure above the stem, figures in steps, the mistake box, and
   Explain more as <details>. validateBlock accepts the new fields.
4. Rebuild the 6 gold twins as data with these fields, as the first test fixtures.
</steps>
<evidence>Tests for every figure kind and for old questions without `extra`. Screenshots of a gold twin, phone and desktop.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop, light
and dark: no console errors, no sideways scroll. Show the evidence, list what was not tested and every [CHECK], update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop for my review.
</done_when>
```
