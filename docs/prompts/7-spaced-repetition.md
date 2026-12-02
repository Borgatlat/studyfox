# Prompt 7: spaced repetition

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
<goal>Flashcards come back right before they'd be forgotten.</goal>
<why>Cards have no due dates. Mastery is stored by card position, so adding a card can shift progress to the wrong one.</why>
<files>js/views/flashcards.js, js/store.js progress() and merge(), js/cardimport.js, js/views/focus.js.</files>
<steps>
1. Give cards stable ids and move existing mastery over safely, with a test on old data.
2. DOM-free js/srs.js: Again, Hard, Good, Easy; due dates per card; cards combined across devices one by one.
3. Cards due today on Home, in the deck list, in Focus and in the study plan. Card study counts toward the streak.
4. Keep Learn, Test and Match. Cap new cards per day so the pile stays small.
</steps>
<evidence>Tests for intervals, old data, editing a deck mid-way and merging two devices.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
