# Prompt 6: Study Party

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
<goal>Replace Speed rounds with Study Party at #/party: solo modes, pass the phone, and later friends on their own phones.</goal>
<why>It should be fun and social. Krillion is someone else's game, so use no Krillion or Krillian name, krill, ocean dive,
tier names, prompts or look. The canvas layout can guide the race, but rename it.</why>
<files>js/views/speed.js (modes, data.speed), its links in js/app.js, js/ui/shell.js, dashboard.js, practice.js,
tools/build-seo.mjs, and the app's /speed screen. Canvas: KrillianLobby, KrillianJoin, KrillianRace.</files>
<steps>
1. #/party with a mode picker. #/speed keeps working. Beat the clock, Survival, Sprint and saved bests stay.
2. Deep Dig: 6 prompts, 30 seconds each, one typed answer. A correct answer digs the fox's burrow deeper the rarer it
   is. Wrong or blank digs nothing. Harder prompts are worth more.
3. 60 starter prompts in js/content/dig-prompts.js: 20 physics, 20 SAT math, 20 AP and vocabulary. Facts: accepted answers,
   spellings and a depth each, labeled as our own ratings. Math: checked by code, rare means nobody else in the party gave it.
4. Accept equivalent spellings and forms. "My answer should count" saves the answer for review. Show good deeper answers after.
5. Pass the phone for 2 to 6 players, with a hidden hand-over screen.
6. Write the design for online parties (Supabase Realtime, answers graded on the server like supabase/qotd_race.sql, private
   codes, no open chat) in docs/PARTY_ONLINE.md. Don't build it until Supabase access and my OK.
</steps>
<evidence>Tests for every prompt's checker, including wrong answers. I approve the 60 prompts before they ship.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
