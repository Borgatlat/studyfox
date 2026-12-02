# Prompt 1: protect saved progress, fix the tutor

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
<goal>Students never lose progress when they sign in on a new device, and the AI tutor is honest, capped and checked.</goal>
<why>merge() in js/store.js has no rule for `ap`, so a new device's empty copy replaces the cloud's AP history and is
then pushed up. The tutor page also says "Chats stay on this device", but messages go to our server and OpenAI.</why>
<steps>
1. Add tests/store.test.js to npm test. Write failing cases first, then fix merge(): ap (newest ts wins per question),
   focusLog (combine by ts, keep 60), speed.best (sprint keeps the lower time, other modes the higher), and settings (a new
   device's defaults must not replace a saved testDate or target).
2. js/views/speed.js, dashboard.js, practice.js: stop taking one "best" across modes where lower can be better.
3. Tutor wording in js/views/fox.js and docs/AI_TUTOR.md: say plainly that messages, the question on screen, the page,
   weak skill names and the fox's name are sent to OpenAI, and that a copy of chats is kept on the device.
4. js/views/legal.js: add the tutor and OpenAI to what we collect and to service providers. Draft it, show me the exact
   text, and mark it [CHECK] for a parent or lawyer, since users include minors.
5. netlify/functions/fox.mjs: send store:false; cap output length; add an IP limit (100/day) on top of 20 per browser
   so clearing the id can't reset the budget while a whole school still isn't cut off at 20; make counter writes
   conditional (onlyIfMatch); refuse in production if counting fails (today it can allow unlimited use); refund a
   question when OpenAI fails. Per-account limits need Supabase, so propose that, don't build it.
6. Real math check: the model lists its calculations, and a small parser (no eval) recomputes them on the server. For a
   practice question, a second call solves it without seeing the answer; if they disagree, drop the question. Show
   only what was truly checked, for example "Recomputed 3 of 3 calculations".
7. tests/fox.test.js with a fake OpenAI: limits, refund, failed counting, wrong arithmetic caught, bad question dropped.
</steps>
<not_now>Hint ladder, uploads, any redesign of the tutor page.</not_now>
<evidence>Test output before and after the merge fix. Say clearly that no real OpenAI answer was tested, and write a
50-question check list with known answers for when the key is set.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
