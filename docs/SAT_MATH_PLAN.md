# SAT Math plan: courses, questions and videos

Status: **Percentages is built as the pattern** (2026-12-16). Waiting for the owner to look at it before the other 18 skills.

**The owner's answers (2026-12-16)**
- Start with Percentages: one full lesson, its questions and its video, as the pattern. The owner looks, then the other 18.
- Lessons are 15 to 20 minutes.
- Practice tests: use them for the same type and content of question, as similar as possible, with new numbers. Keep
  everything in StudyFox's own style so it doesn't look AI-made. (What "as similar as possible" means here: see part 6.)
- A video with each lesson.

## 1. Goal (one clear result)
A student who studies only StudyFox's SAT Math lessons and practice can solve every one of the 19 official SAT Math skills by
at least two methods (by hand, Desmos, plugging in the choices, picking numbers, estimating), and can explain the trap
in each wrong choice. **Done means:** each skill has a full lesson, varied practice at three levels (including hard-module
level), and a short video, and all of it passes the checks in part 7.

## 2. Where we are today (measured 2026-12-16)
| What | Today | Problem |
|---|---|---|
| Lessons | 13 short reading pages in 2 courses, each with **1** check question | Reading isn't learning. No worked example to try, no faded steps, almost no practice inside the lesson. |
| Skills covered | 17 of the 19 official skills | Missing: **Inference from sample statistics and margin of error** and **Evaluating statistical claims: observational studies and experiments**. Systems with a curve (nonlinear systems) aren't covered either. |
| Question variety | 22 generators. Measured on 60 questions per skill per level, counting different question *shapes* (numbers ignored) | Many skills have **one shape** at each level. Every Percentages question, for example, is the same question with new numbers. Students learn the template, not the skill. |
| Hard questions | Level 3 is medium-hard | The SAT's second module (after a strong first module) is harder than anything in the bank. |
| Wrong choices | Generators explain each wrong choice | Good. Keep this. |
| Methods | Desmos is mentioned in some lessons; a separate Desmos course exists | The owner wants every method shown where it fits: by hand, Desmos, plug in the choices, pick numbers, estimate. |
| Videos | None in SAT Math. The Manim pipeline (`video/`) already makes subtitled videos for the Desmos and E&M courses | Ready to reuse. |

## 3. Research we build on, and where it goes
| Finding | Use |
|---|---|
| Worked examples, then faded examples, then practice (Renkl & Atkinson 2003; Sweller) | Every lesson: a full example, a half-done one, then the student finishes one alone. |
| Self-explanation (Chi 1994) | After each worked step, a one-tap question: "Why did we divide here?" |
| Retrieval practice (Roediger & Karpicke 2006) | 6 to 10 questions inside each lesson, not 1. |
| Interleaving (Rohrer & Taylor 2007) | The lesson-end check mixes this skill with earlier ones. |
| Comparing methods (Rittle-Johnson & Star 2007) | "Two ways" boxes: the same problem by hand and in Desmos, and when each is faster. |
| Errors as teaching (contrasting cases; Durkin & Rittle-Johnson 2012) | "Spot the mistake" questions built from the real trap in each skill. |
| Spacing (Cepeda 2006) | Already in the fox's review (`js/fox/memory.js`). Lessons feed it their skill name. |
| Variability of practice (Paas & van Merriënboer 1994) | At least 6 question shapes per skill per level, so students learn the idea, not one template. |

## 4. What gets built
**A. One lesson per official skill: 19 lessons in 4 courses** (Algebra; Advanced Math; Problem-Solving and Data Analysis; Geometry and Trig).
- The 13 current lesson addresses keep working: they point to the new lessons, so no link breaks.
- Each lesson uses the rich lesson format the physics lessons use (`blocks`). Every lesson has:
  - the big idea in one sentence;
  - a short video;
  - one full worked example and one half-done example;
  - a "Two ways" box;
  - 6 to 10 questions, including one "spot the mistake";
  - a mixed check at the end.
- About 15 to 20 minutes each.

**B. Questions.**
- Each skill gets **6 or more shapes per level**. Level 3 becomes hard-module level (no new level 4, so the bank's levels stay 1 to 3).
- Every wrong choice is a real mistake, with its "why".
- New generators for the 2 missing skills and for nonlinear systems.
- A new test fails if any skill drops below 6 shapes at any level.

**C. Videos (Manim, `video/sat_videos.py`).**
- One "watch this first" video per lesson, 60 to 90 seconds. Each solves the lesson's first example step by step, by hand and then in Desmos.
- Silent, with subtitles in the 7 languages like the Desmos videos. Only math is drawn, so one video works in every language.
- `assert` lines stop a video whose numbers are wrong.
- About 0.6 MB each, so about 12 MB for 19.

**D. The fox.** Each lesson question carries its skill name, so the fox's memory, skill ratings and review (built in the tutor plan) work in lessons too.

## 5. Example to copy: what a great lesson part looks like
> **Percentages: changes in a row**
> Big idea: each percent change multiplies by its own factor, so changes in a row multiply.
> *Video (70 s): $100 → up 20% → $120 → down 20% → $96, drawn as bars.*
> **Worked:** a $50 game goes up 10%, then is 10% off. 50 × 1.10 = 55, then 55 × 0.90 = 49.50. *Why not $50? The 10% off is taken from $55, not $50.*
> **Half-done:** a $200 bike goes down 25%, then up 25%. 200 × 0.75 = ___, then ___ × 1.25 = ___.
> **Two ways:** by hand, as above. Or pick $100 and estimate, which works on any "which is true" choice.
> **Spot the mistake:** "Up 30% then down 30% gets back to the start, because 30 − 30 = 0." Where does it break?

## 6. Rules
- **Twins, as close as is safe.** The two SAT practice tests belong to College Board and the repository is public, so no
  question is copied with only its numbers changed. A twin keeps the question type, skill, setup, kind of table or graph,
  answer format and difficulty. It gets a new story, new wording and new numbers. The tests stay in the private
  `../sat-reference` folder, never in the repository, the zip or Supabase.
- **Copy check.** Every lesson question and 450 generated questions per skill are compared with every question in both
  practice tests. Limit: under 15% shared 3-word phrases and 35% shared words.
- Official skills only, so nothing that isn't on the SAT.
- Plain exam-style drawings, short sentences, no new colors.
- Commit after each step. Push nothing. No Supabase changes.
- If unsure, mark it `[CHECK]` and list it for the owner. Never guess.

## 7. Checks
| Check | How |
|---|---|
| Every answer is right | Each generator's answer is solved a second way in `tests/sat-math.test.js` (by brute force where possible) |
| Variety | New test: 6 or more shapes per skill per level |
| Clear enough | `tools/qcheck` limits on sentence length and hard words, and a reason for every step and choice |
| Does the lesson teach? | The simulated-student test (`tools/fox-eval/tutor.mjs`), turned on lessons: a student with the skill's real mistake reads the lesson, then answers a new question |
| Not copied | Copy checker against the private reference |
| Videos | `assert` lines in each scene; watch each one |
| Nothing broke | `npm test`, `npm run build`, and the lessons in the browser at computer and phone size and in dark mode |

## 8. Steps
1. Build the question-variety test. Record today's numbers.
2. **Percentages lesson first**, as the pattern: lesson, questions, video. The owner looks at it.
3. Then the rest of Problem-Solving and Data Analysis, including the 2 missing skills.
4. Then Algebra, Advanced Math, and Geometry and Trig.
5. Videos, in batches of 5, after each batch of lessons.
6. Run all checks, update the docs, and stop for the owner.

## 9. Progress

### Percentages (2026-12-16): the pattern for the other 18
| Part | What was built |
|---|---|
| Questions | `js/gen/percent.js`: 6 kinds of question at each of the 3 levels (was 1 / 1 / 1). Level 3 has the hard-module kinds: a big increase worked backward, chains of changes, a percent of a percent, the same percent up then down, markup then discount, and two groups of different sizes. Every wrong choice is a real mistake with its own reason. Questions that count people or things never offer a decimal. |
| Lesson | `js/content/lessons/sat-percent.js`, 20 minutes, with a **Desmos button** like the real test (`calculator: true` on the lesson). Desmos is taught where it helps: typing $0.75x = 60$ to work backward, and graphing the price to find a hidden percent (a second video, `PercentDesmos`, two live Desmos graphs, and a question to solve in Desmos). Also: video, 2 worked examples, 1 half-done example, "two ways" and "pick 100" tips, 11 questions of 6 kinds (including a "spot the mistake" and a select-all), then a final check of 5 new questions from the generator (`js/content/sat/check.js`): 2 medium and 3 hard, all different kinds. |
| Video | `video/sat_videos.py` scene `Percent` (80 s with the voice, 1.6 MB; the copy here since Dec 23 has no voice, 51 s, until it is rendered again with a key in `.env`): $100 up 20%, then down 20%, drawn to scale as bars. Subtitles in English and 6 more languages (`video/captions/sat/`). Render: `.venv/Scripts/python render.py --sat`. **Spoken in English** (owner's request, 2026-12-16): `video/voice.py` makes one clip per line with OpenAI text-to-speech (about 1 cent a video) and keeps it in `video/media/voice/`; the picture waits for each line to finish. Setting `VOICE=elevenlabs` plus `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` in `.env` switches to ElevenLabs, for example the owner's own cloned voice (not yet tried). |
| Tests | `tests/sat-math.test.js` (in `npm test`): 4 different choices, an answer and no broken text for every SAT Math question at every level; 6+ kinds per rebuilt skill; a reason for every wrong choice; the typed answer matches; and each Percentages answer solved a second way from the question text (500+). |

**Copy check result.** The first run found 3 kinds whose wording was too close to a practice-test question (one word for
word, with new numbers). All 3 were rewritten with new stories. Now: worst 13% shared phrases and 29% shared words,
nothing over the limit.

**Note on saved questions.** Bank question ids are `key|test|level|seed`. Rebuilding a generator keeps the ids but changes
what an id shows: a saved mistake or bookmark now opens a different Percentages question at the same level.

**Variety today** (kinds of question at levels 1 / 2 / 3, from `node tests/sat-math.test.js`): Percentages 6 / 6 / 6.
Still thin: linear equations 2 / 8 / 1, inequalities 4 / 1 / 1, linear equations in 2 variables 1 / 1 / 3, ratios 4 / 1 / 1,
one-variable data 2 / 1 / 1, scatterplots 1 / 1 / 1, area and volume 1 / 1 / 2, angles 1 / 1 / 2.

**Also fixed:** area and volume level 1 sometimes gave only 3 choices (a cylinder with radius 2 and height 4); it now has a 5th wrong choice to fall back on.

**Desmos everywhere (owner's request, 2026-12-16).** Desmos is the most important tool for SAT Math, so:
- Both SAT Math course pages open with "How the SAT Math section works" and "Desmos is built into the test. Use it."
  (`overview` in `js/content/courses-test-prep.js`), with a link to the Desmos for the SAT course.
- Every SAT Math lesson, old and new, has the Desmos button (`calculator: true`). Since 2026-12-17 it sits at the top
  right of the lesson's top bar with a Reference button, as on the real test, so it is always in reach in both study
  styles. Desmos opens docked beside the questions (computer) or in the bottom half (phone), and keeps the student's
  work when closed and opened again.
- The lesson list marks lessons that teach a Desmos way. Each rebuilt skill must show the Desmos way wherever it's a
  real shortcut, with a live Desmos graph and, where it helps, a Desmos video.

