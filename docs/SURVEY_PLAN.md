# Survey plan (Dec 2, 2026)

Plan only; nothing here is built yet. Based on 29 responses (Nov 8 to 22; 18 high-school seniors). Small sample,
mostly seniors, and 15 of 29 never opened the site. The ranking question is unreliable: some people seem to have
read 8th as best, so counts below come from the multiple-choice questions.

## What students said

- Biggest challenges: staying focused 17, procrastinating 17, preparing for tests 14, solving practice problems 10,
  understanding concepts 10, knowing what to study next 9, memorizing 7.
- Subjects: math 16, physics 13, English 6, biology 5, chemistry 4.
- Features that would decide it: practice quizzes/mock exams 16, clear lessons 14, study guides 14, practice tailored
  to mistakes 13, AI visuals 10, progress dashboard 10, human-made videos 9, AI tutoring 9, questions with hints 8.
- Complaints about AI tools: inaccurate 12, weak personalization 10, not enough visuals 10, gives answers without
  teaching 8, too much text 8, doesn't understand my class materials 5.
- When stuck: back-and-forth 11, try alone then see the solution 7, hints that get more specific 5, full solution 5.
- Comments: "look less vibecoded", "super AI created", "more polished websites"; "overload you with information a
  little less"; "courses need to be more in depth"; "wont load"; reword "Join them."

## Need by need

| Need | Today (on `redesign`) | Gap |
|---|---|---|
| Focus, procrastination | Focus session | Shortest is 10 min, easy to miss, SAT/ACT questions and cards only (no AP or lessons), no reminder, no friends |
| Mock exams | SAT and ACT practice tests | No mock for a class test or AP |
| Clear lessons | Physics, Desmos, Reading strong | SAT math, AP Calc and most physics topics thin; content coming from owner |
| Study guides | None | Canvas StudyGuide not built |
| Tailored practice | Review set, weakest skills | No study plan; AP misses kept separately |
| What to study next | Home "Today" list | Canvas StudyPlan not built |
| Progress | Pieces on Home | Canvas Progress not built |
| Memorizing | Flashcards with mastery levels | No due dates (no spaced repetition) |
| Hints | Tutor; some lessons | Bank questions have no hints |
| AI accuracy | Prompt tells it to double-check | No real check; never run on the live model |
| My class materials | None in the tutor | No notes, photo or PDF upload |
| Human-made videos | Silent animated videos | No human voice |
| Peer tutoring | None | Ruled out in STUDYFOX_REDESIGN.md and HANDOFF.md; stays out unless the owner reverses it |

## Order of work

0. Before launch (tutor): fix the privacy text (messages do go to our server and OpenAI), add AI to the privacy
   policy, make the per-student limit hard to dodge, test on about 50 real questions with known answers.
1. Focus v2: 5-minute "Just start" button on Home, AP questions and lessons as blocks, what's-next at the end,
   focus with friends later, reminders later.
2. Study plan plus Progress (canvas StudyPlan, PlanSetup, Progress). Both use one "last 10 answers per skill" rule.
3. Spaced repetition in flashcards; due cards feed Home, Focus and the plan.
4. Tutor v2: a hint ladder button (hint 1, 2, 3, then solution), a second check of math answers, shorter answers,
   paste notes first and photos/PDF later.
5. Study guides and class/AP mock exams.
6. Study Party (below).
7. Homepage: fewer things in the first screen, less AI-looking copy, reword "Join them."

Course depth (SAT math, physics, AP Calc) runs alongside as the owner sends content.

## Study Party (replaces Speed rounds)

One page with a mode picker: solo, or 2 to 6 friends with a code.

- **Race** (canvas lobby and race screens): same question, first right answer 3 points, second 2, others 1.
- **Solo modes** kept from Speed rounds: Beat the clock, Survival, Sprint.
- **Deep Dig** (our own take on rarity scoring): open prompts with many right answers. The fox digs deeper the rarer
  your correct answer is. "Name a force that can act as the centripetal force": friction is shallow, the normal force
  on a banked curve is deeper. Wrong or blank digs nothing. Harder prompts can be worth more depth.
  - Physics and facts: a checked list of accepted answers, each with a rarity level we write. Real player counts can
    replace our levels later.
  - Math: prompts with endless answers ("a line through (2, 5)") are checked by code; points for an answer nobody else
    in the party gave.
  - Start: 60 prompts (20 physics, 20 SAT math, 20 AP/vocab), 6 per game.
- **Name and look:** Krillion is an existing game. Don't use Krillion, Krillian, krill, its ocean dive, its tier names
  or its prompts. The canvas name "Krillian" should change too. Fox and burrow theme instead.
- Solo and pass-the-phone can be built now. Parties on separate phones need Supabase Realtime (access pending).

## Questions for the owner

1. Name: Study Party with a mode called Deep Dig?
2. Peer tutoring: keep it out? (15 of 28 showed some interest, 11 unsure, 2 no.)
3. Who can record voice-overs?
