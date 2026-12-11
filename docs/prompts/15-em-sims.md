# Prompt 15: E&M simulations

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
   reason on every choice; and the key ideas it uses (js/content/em/concepts.js), each explained simply and then
   properly. Never use a hard word without its key idea. Sentences under 30 words. The checker enforces all of this.
1. Steps stand alone: each step writes out its own math. Never "as before", "see the previous step" or a placeholder.
2. A figure whenever the question needs one, and step figures where a picture explains better.
3. Every choice gets a reason and its own "Explain more". Wrong choices name what the student was thinking, the exact
   flaw, and a mistake id from js/content/em/mistakes.js.
4. Two or three common mistakes, each with a picture. A figure on every step except at most one.
5. "Explain more": the deeper reason, a limiting case, a units check.
6. Define every symbol the first time. Recompute every number with a script.
7. Each question is a remix template (params, solve, traps, make), like js/content/em/templates.js, and passes
   node tools/qcheck/run.mjs <file> for the gold version and 40 remixes, then the checklist grader
   (docs/courses/EM_GRADER.md). Log every new kind of failure in docs/courses/EM_FAILURES.md.
</explanation_standard>
<escape_hatch>
If you are not sure a physics fact, an answer, or the current AP course framework is right, do not guess. Mark it
[CHECK], keep going, and list every [CHECK] at the end for a teacher.
</escape_hatch>
<goal>Simulations students can play with, in lessons and in the physics lab.</goal>
<files>js/ui/sims/em.js, js/ui/sims/index.js (SIMS, mountSim), js/ui/sims/kit.js, js/views/physics.js.</files>
<steps>
1. Add to SIMS: induction and grounding step by step; charge sharing between identical spheres; field lines and
   equipotentials for 1-4 draggable charges with a test charge; a charge in a uniform field with U and K bars; a
   capacitor with a dielectric, battery connected vs disconnected.
2. Each has a "try this" task, readouts with units, a phone layout, and works with keyboard.
3. Put each one into the matching Unit 8-10 lesson.
</steps>
<evidence>Tests for the physics in each sim's model (numbers vs formulas). Screenshots, phone and desktop.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop, light
and dark: no console errors, no sideways scroll. Show the evidence, list what was not tested and every [CHECK], update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop for my review.
</done_when>
```
