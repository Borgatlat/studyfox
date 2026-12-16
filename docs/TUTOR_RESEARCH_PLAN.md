# Plan: a fox that teaches like a great tutor (SAT first)

Status: **plan only, nothing built yet.** Open questions for the owner are at the end.

## Goal (one clear result)
A student stuck on an SAT question talks it through with the fox, and **gets the next similar question right
without help**. The fox should do less telling and more asking, but never leave a student stuck.

How we'll know: in the eval (part 6), simulated students who start with a real misconception answer a fresh
"after" question correctly more often than with today's fox, and the fox's turns are mostly questions and feedback,
not finished solutions.

## 1. What the research says a tutor should do

| Move | What the fox does | Research |
|---|---|---|
| **Ask before explaining** | Asks for a first step, a prediction or a guess before teaching. A little struggle helps memory. | Bjork 1994 (desirable difficulties); Kapur 2008 (productive failure) |
| **Hints, smallest first** | Goes up a ladder: a question → a pointer → a partial step → a worked step. It never jumps straight to the answer unless the student asks for it. | VanLehn 2011 (step-based tutoring nearly matches human tutors); Bastani et al. 2025, PNAS (open AI help hurt later scores; a hint-only tutor did not) |
| **Answer the student's own words** | Feedback is about what *they* wrote. If it's right, it gives the interesting consequence. If it's wrong, it names the one part to rethink, not the whole topic. | Hattie & Timperley 2007 (feedback on the task and the process, not praise) |
| **Make the student explain** | "Why does that step work?" Explaining in your own words beats rereading. | Chi et al. 1994 (self-explanation); Chi & Wylie 2014 (ICAP: interactive > active > passive) |
| **Worked examples, then fade them** | For a true beginner, show one full example, then the next with steps left blank. Stop showing examples once they can do it (help that's too much starts to hurt). | Renkl & Atkinson 2003 (fading); Kalyuga et al. 2003 (expertise reversal) |
| **Name the trap** | Say the misconception out loud, why it's tempting and where it breaks. | Refutation-text studies (already in AI_TUTOR.md) |
| **Quiz, don't reread** | End with a question. A skill counts as learned only when the student answers right, with a quote of what they said. | Roediger & Karpicke 2006 (testing effect) |
| **Ask how sure they are** | "How sure, 1–3?" Confident mistakes get fixed best when they're pointed out. | Butterfield & Metcalfe 2001 (hypercorrection) |
| **Bring it back later** | Skills come back days or weeks later, just before they'd be forgotten. | Cepeda et al. 2006 (spacing) |
| **Mix question types** | Review mixes skills ("which method fits?") instead of 10 of the same kind. | Rohrer & Taylor 2007 (interleaving) |
| **Rate skill, not streaks** | One rating per skill, like chess Elo: hard questions move it, easy ones barely do. The next question is one they'd get right about 70% of the time. | Pelánek 2016 (Elo in education); Corbett & Anderson 1995 (knowledge tracing) |
| **Remember the student** | One skill note and one preference per chat ("likes Desmos", "mixes up percent of / percent off"). The next chat starts there. | Kestin et al. 2025 (Harvard AI tutor built on these practices beat an active-learning class) |

Sources: Dunlosky et al. 2013 (which study techniques work) agrees with all of these. Practice testing and spacing were rated highest.

## 2. One prompt per job (YC prompting)
Today one long prompt does everything. YC's advice for AI products is to write **one specific prompt per job**, each with:
a role, the job in one line, steps, rules and an escape hatch ("if unsure, say so"), 2–3 examples of a great reply, a fixed output format, and its own eval.
A small **router** (code first, AI only when unclear) picks the prompt for each turn.

| Prompt | When | What great looks like |
|---|---|---|
| `diagnose` | A new problem, nothing tried yet | One short question: "What's the first thing you'd find?" or "Which choice would you guess, and why?" |
| `hint` | The student tried, or tapped "Hint" | The next rung of the hint ladder only, tied to their last words |
| `feedback` | The student gave an answer or a step | Quotes them, says right or wrong, gives one consequence or the one part to rethink, then asks one question |
| `explain` | "Just show me", 3 hints used, or reviewing a question they missed | Today's clear worked solution with a diagram, then a self-explanation question ("why does step 3 work?") |
| `check` | After a skill is taught | A fresh question, a confidence rating 1–3, then feedback |
| `review` | Start of a session | 2–3 spaced questions from skills due today, mixed |
| `memory` | End of each turn, behind the scenes | Updates the skill note, preference and evidence quote. The student never sees it. |

SAT versions: each prompt gets SAT-specific examples.
- **Math:** two ways for every question, Desmos and by hand. Plugging in choices, backsolving, and estimating to cut choices. Grid-in answers: fraction or decimal both count, and how to enter them.
- **Reading and Writing (second phase):** "find the proof in the text before looking at the choices"; name the trap (true but off-topic, too broad, too strong); grammar rules stated as one short test ("can both sides stand alone? then a period or semicolon").

## 3. Talking, not just answering
- The chat becomes a real back-and-forth: the fox's turn usually ends with **one** question and quick-reply chips ("I got 12", "Give me a hint", "Just show me").
- "Just show me" is always one tap away, so no one gets stuck or annoyed.
- **Voice (later phase):** push-to-talk with the browser's free speech-to-text and read-aloud first. A real-time voice model is better but costs more per minute, so that's for later and needs your OK.

## 4. Memory and skill ratings
- An Elo-style rating for each SAT skill, using the existing skill list in `js/skills.js`. Every practice answer and every fox check updates it.
- Each skill keeps its evidence: the date and a short quote of what the student said or picked.
- Spaced review: a skill comes back after 1, 3, 7, 21 days if answered right, and sooner if missed (reusing `js/srs.js`).
- Stored on the device for the test version. SQL for account tables (`fox_skill`, `fox_note`, with row-level security so a student reads only their own) is in `supabase/fox_memory.sql` (the folder all StudyFox SQL lives in), for the owner to run.

## 5. Safety rails that stay
Arithmetic recheck, practice questions solved twice, no copied College Board questions, daily limits, kind redirect when off-topic,
and the screen context from the last change.

## 6. Eval loop for teaching (extends tools/fox-eval)
Single answers can't show whether teaching works, so the eval adds **simulated students**:
- 30 SAT scenarios. Each has a student persona with a real misconception ("adds percents in a chain", "picks true-but-off-topic answers") and a question.
- A student AI plays the persona for up to 6 turns. Then it gets a fresh "after" question with no help.
- Scores per conversation:
  - **Learned:** the after question is right.
  - **Asked before told:** the first turn is a question.
  - **Gave the answer away too early.**
  - **Feedback quoted the student.**
  - **Talk ratio:** the student wrote at least 30% of the words.
  - **Never stuck:** "just show me" was honored.
  - **Correctness.**
- Compare old fox vs. new fox on the same scenarios. Keep a change only if *Learned* goes up and nothing else drops.
- Cost: about 15 OpenAI calls per conversation, so about 450 per full run. Small runs while working, full runs only at milestones.

## 7. Steps
1. Split the one prompt into the 7 prompts plus the router, with SAT examples. Nothing visible changes yet; today's eval must not drop.
2. Build the simulated-student eval and record a starting score for today's fox.
3. Turn on ask-first, the hint ladder and feedback (diagnose / hint / feedback), with chips and "Just show me".
4. Add checks with confidence ratings, and evidence quotes.
5. Skill ratings and spaced review at the start of a session.
6. Memory across chats.
7. Run the full eval, write up the results here, and you try 10 conversations yourself. Upload only after your OK.
8. Later: voice.

## Owner's answers (2026-12-16)
- **"Different ways":** several solving methods for each math question: Desmos, by hand, plugging in the choices, estimating.
- **Ask first, with an easy escape:** it always starts with a question or hint, and "Just show me" is always one tap away.
- **Memory:** on the device for the test version (the no-account link). Also write the SQL for account storage, for the owner to run later; nothing runs on Supabase until then.
- **Scope:** SAT Math first, then Reading and Writing.

## Progress (2026-12-16)
**Step 1 done: one prompt per job.** `netlify/lib/fox-modes.mjs` has the 7 job prompts (diagnose, hint, feedback, explain, check, review, memory), with SAT Math examples and the methods list. It also has the router, which is code only and covered by tests in `tests/fox.test.js`. Each answer now carries its `mode`, and "Just show me" is always a button outside explain mode. Buttons never contain the answer.
- Asking first is a switch: `FOX_ASK_FIRST=1` on the Netlify site. **It is off on the live site.** With it off, the fox behaves as before. The single-answer eval after the split: 30/43 pass (best so far), 43/43 correct.

**Step 2 done: simulated-student eval.** `node tools/fox-eval/tutor.mjs` runs 30 SAT Math students (`tools/fox-eval/students.json`), each with a real misconception. A run costs about 300 calls for one version and 450 for both.

| 30 students | Today's fox | Ask-first, first try | Ask-first after 2 fixes |
|---|---|---|---|
| After question right (3% right with no tutoring) | 100% | 97% | 100% |
| Asked before explaining | 0% | 67% | **87%** |
| Gave the answer away early | 83% | 13% | **3%** |
| Used the student's own words | 100% | 100% | 100% |
| Found the exact misconception | 93% | 87% | 93% |
| Left stuck | 0% | 0% | 0% |
| Everything said was correct | 100% | 100% | 93% (2 wording slips) |
| Clarity | 4.97 | 5.0 | 4.93 |

The 2 fixes: "How do I set this up?" with a problem on screen now asks first, and "I got 7" now gets "how did you get it?" before any explaining.

**Honest limit:** simulated students learn from any clear explanation and don't forget, so "after question right" is close to 100% for both versions. It can't show the long-term advantage research finds for asking first; the teaching-move scores carry that for now. Ideas for a harder measure: an after question that needs the idea in a new form (transfer), and a student that keeps only what it said in its own words.

**Next:** a sentence-level fact check for wording slips (step 4 area), confidence ratings and evidence quotes, skill ratings and spaced review, then memory.

## Progress (2026-12-16, part 2): steps 4–6 built
- **Harder student test.** A simulated student no longer remembers the whole chat. It writes a 40-word note in its own words, and answers the follow-up question the "next day" from that note alone.
- **Fact check (on by default, `FOX_FACT_CHECK=0` turns it off).** A second AI read goes through each reply sentence by sentence for false statements (like "the shorter side" when it's the longer one), wrong choices, a picture that disagrees with the text, and, in ask-first and hint turns, giving the answer away. If it finds something, the fox rewrites the reply once. It is skipped when the reply took over 22 seconds, so answers stay under the 50-second limit.
- **Memory on the device** (`js/fox/memory.js`, per account, localStorage).
  - Each reply fills a hidden `memory` field: the skill, the status, what the student can or can't do yet, a quote of their own words, and a learning preference.
  - "Got it" needs a quote that really appears in the student's messages. The server checks this; with no quote, the status is lowered to "learning".
  - Review gaps after each due "got it": 1, 3, 7, 21 and 60 days (Cepeda 2006). Struggling, or a wrong practice answer, brings the skill back tomorrow.
  - The fox gets the latest 6 notes, the skills due for review, and the skill ratings. The tutor page shows "Due for review" with a button that starts a review.
- **Confidence before the answer** (Butterfield & Metcalfe 2001). Practice cards ask "Guessing / Fairly sure / Sure" before showing right or wrong. Sure-but-wrong gets a "worth a second look" note and is remembered.
- **Skill ratings (Elo-style, Pelánek 2016)** in `js/skills.js` `rate()`. Every SAT/ACT answer moves the skill's rating by how surprising it was, given the question's difficulty. The fox aims at questions the student gets right about 7 times in 10.
- **Account SQL** in `supabase/fox_memory.sql`: `fox_skill` and `fox_note`, with row-level security so each student sees only their own rows. **Not run.** The app doesn't use these tables yet.
- Checked in the browser: the review banner, a review turn that opened on the weak skill, the confidence buttons, and the memory update. No console errors.

**Results with the fact check and the harder student test (run tutor-2026-12-16-20-38, and single-answer run 10):**

| 30 students | Today's fox | Ask-first |
|---|---|---|
| Follow-up right, from their own 40-word note (3% alone) | 100% | 100% |
| Asked before explaining | 0% | **90%** |
| Gave the answer away early | 83% | **3%** |
| Everything said was correct | 100% | **100%** (was 93% before the fact check) |
| Found the exact misconception | 97% | 87% |
| Clarity | 5.0 | 5.0 |

- Single-answer eval: **34/43 pass** (best so far, was 30), 43/43 correct, every needed picture drawn.
- The fact check costs time: the slowest answer was 33 s (it was 19 s), still under the 50 s limit.
- **Still honest:** "learned" is 100% for both versions even with the own-words note. Simulated students aren't a good enough stand-in to show the long-term gain from asking first. Real students (step 7: the owner rates 10 conversations) are the next real measure.
- Ask-first finds the exact mistake a little less often (87% vs 97%), because it asks before it has seen the student's work. Next fix: when a diagnose answer reveals the belief, the feedback turn should name it outright.

## Progress (2026-12-16, part 3)
- **Ask-first now draws out the real mistake.** Its first question asks for the student's own plan ("How would you convert it? Tell me your plan"), not a leading step that walks them past the mistake. When they get it right, it ends with one quick contrast check on the tempting wrong method ("Some people multiply by 3.6 here. Would that give 20?").
- **The fact check and the practice-question check now run at the same time.** This only saves time when a reply has a practice question.
- **The student test is more realistic.** Students skim long replies and hold their belief firmly. The next day they keep only what they understood or worked out themselves. Note: this favors teaching that makes the student do the work, which matches the research (the generation effect), but it is our assumption, not a measurement.
- **Rating page for the owner:** `npm run fox-rate`, then open http://localhost:8090. It shows 10 students, each with today's fox and the ask-first fox side by side, unnamed and in random order. You rate each one and pick one; the names show after you save. Ratings go in `tools/fox-eval/ratings.json`.

| 30 students (run tutor-2026-12-16-20-55) | Today's fox | Ask-first |
|---|---|---|
| Follow-up right, from their own note | 97% | 97% |
| Asked before explaining | 0% | 87% |
| Gave the answer away early | 80% | 3% |
| Found the exact misconception | 97% | **93%** (was 87%) |
| Student's share of the talking | 0% | **23%** (was 7%) |
| Correct / clarity | 100% / 5.0 | 100% / 5.0 |

Single-answer eval run 11: 28/43 pass, 43/43 correct. Answers take 15 s in the middle, 24 s for 9 in 10, and 39 s at the slowest. The pass count moves between 28 and 34 from run to run with no code change; this run's misses were picture details in physics answers.
