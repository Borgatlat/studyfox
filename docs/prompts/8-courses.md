# Prompt 8: courses (when you send content; one unit per run)

Paste everything below into a fresh session.

```xml
<project>
StudyFox, C:\Users\sborg\Downloads\studyfox, branch `redesign`. Plain JS ES modules, hash router in js/app.js.
Read docs/REDESIGN_NOTES.md and the files named below before changing anything.
</project>
<rules>
- Match the canvas https://claude.ai/artifact/6YL4xJvF9fF8fGkHBBaikB. Read the named pages first. Canvas text is
  sample data: show real student data, never invented scores or streaks.
- Keep logic in DOM-free modules, because the iOS app shares js/ code. Export what it needs in mobile/src/lib/shared.ts.
- Every new key in js/store.js needs its own rule in merge(), with a test. Without one, a device with an older or empty
  copy can overwrite the student's data.
- Keep the shapes of progress.stats and progress.ap: class leaderboards in Supabase read them.
- CSS class prefixes must be new (grep css/ first); fx- and fs- are taken. Keep old URLs working.
- Never push, run migrations, touch the ProxI Supabase project, handle keys, or add a paid service without asking.
- No peer tutoring. No copied College Board, ACT or other publishers' questions.
- Build what is listed and nothing extra. If something is impossible, say so instead of faking it.
</rules>
<goal>Deep, interactive lessons for SAT math, then AP Calculus AB/BC, then physics.</goal>
<inputs>The content I attach, one unit at a time. Use it as the source. List gaps and mistakes before writing.</inputs>
<files>js/content/blocks.js for block types, js/ui/sims/index.js, js/views/physics.js, the Desmos course as the quality bar.</files>
<steps>
1. First run: propose the lesson list and one finished sample lesson per subject. Wait for my OK.
2. Each lesson: the idea in plain words, why it works, a worked example step by step, a right-versus-wrong comparison, a
   simulation or graph when it helps, hints that build up, 4 to 6 checks with a reason for every choice, then a recap.
3. Define every theorem where it's used. Recompute every answer with a script.
4. Use the existing player so progress, Focus, the plan and the tutor work with it. Explain how lessons reach the live site,
   where courses load from Supabase.
</steps>
<evidence>The answer-check output and the list of facts a teacher should confirm.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
