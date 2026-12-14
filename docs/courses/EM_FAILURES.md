# E&M question failure log

Every kind of failure we find in a question, whether a script, the checklist grader or your review finds it, goes
here. Each one becomes an automatic check (`tools/qcheck/checks.mjs`) if a script can catch it. Otherwise it becomes
a grader item (`docs/courses/EM_GRADER.md`) or a review note. Reading real outputs and naming the failures, then
turning each into a check, is the core of the eval loop (see `docs/AI_PLAYBOOK.md`).

## Failure types

| # | Found | How it was found | What went wrong | Now caught by |
|---|---|---|---|---|
| 1 | Dec 2026, Prompt 9 | overlap script | First drafts of all 6 twins reused 43–76% of their reference's wording. | `copying()`: under 15% shared 3-word phrases and 35% shared words, and not the reference's numbers |
| 2 | Prompt 9 | remix report | Every Coulomb remix put the right answer in choice D, so students could learn the position. | Report column "Answer positions"; added the `skip-root` trap so the order varies |
| 3 | Prompt 9 | reading remixes | A reason said "Only the first gives exactly 1", which was wrong once the choices were shuffled. | `explanation()`: no text may point at a choice by its letter or place (unless the choices are `ordered`) |
| 4 | Prompt 9, after feedback | your feedback | Explanations too hard: long sentences, and hard words (hypotenuse, field, potential energy, ratio) never explained. | `clarity()`: big idea, kid version, plain titles and one-liners, 30-word sentences, every hard word has its key idea |
| 5 | Prompt 9, after feedback | your feedback | Too few pictures in the steps, no per-choice "Explain more", too few common mistakes, wrong picks not tied to a mistake. | `explanation()`: a figure on all steps but one, `more` on every choice, 2+ mistakes, a known mistake id on every wrong choice |
| 6 | Prompt 10 | browser check | The grounding question's own picture drew the induced charges on the metal sphere, giving the answer away. | Figure kit draws charges only when the spec asks for them; grader item 6 ("does not give away the answer") |
| 7 | Prompt 10 | browser check | A voltmeter reading was drawn on top of a wire. | Review page (visual only) |
| 8 | Prompt 11 | broken fixtures | A wrong choice's number not matching the trap it claims would have passed the old checker. | `key()`: every wrong choice must equal what its mistake gives, recomputed by the template's `traps()` |
| 9 | Prompt 11 | broken fixtures | A figure label not used in the stem (spheres A and B in the picture, M and I in the text). | `figures()`: every label the figure draws must appear in the stem |
| 10 | Mechanics Unit 5 | copy check | Three first drafts shared 18 to 19% of their phrases with a private question, although the story was new. | `copying()`, now also run against the practice-exam questions |
| 11 | Mechanics Unit 5 | browser check | Labels on top of other parts of a drawing (an angle on a lamp, two weights close together). Worst in remixes, where the numbers move things closer. | Looking at several remixes of every drawing, not only the first version |
| 12 | Mechanics Unit 5 | reading the tests | One new "second way" test checked nothing: it passed for any answer. | Rule: a new test has to read the numbers from the question and fail for a wrong answer |
| 13 | Mechanics Unit 6 | reading the lessons | Steps showed their number twice ("2. 1. Pick a direction"), in Units 4, 5 and 6: the page adds numbers, and so did the text. | Test: no step in a numbered list starts with its own number |
| 14 | Mechanics Unit 6 | `run.mjs` | The figure check did not know that `\omega_0` in a stem and ω₀ in a drawing are the same label. | `norm()` in `checks.mjs` turns one into the other |
| 15 | Mechanics Unit 6 | slow tests | Practicing one mistake rebuilt every question 8 times, about half a second for each click. | `bank.js` works it out once and keeps it |
| 16 | Mechanics Unit 6 | phone check | Labels inside slider diagrams are only about 7 pixels high on a phone, in every unit. | Open: needs a phone layout for the diagrams |
| 17 | Graphs | the owner | The first plan had graphs that no test ever asks for (friction over normal force, torque over angular acceleration). | Rule: before writing, look for the skill in the private sources. No source, no question. The list is in AP_PHYSICS_C_MECH.md. |
| 18 | Graphs | copy check | Two stems shared 18% and 32% of their phrases with private questions, only because both used standard wording ("as a function of time"). | Reworded: "is plotted here against". |

Not failures, but changes to the checker:
- The free-response copy check used to glue all private questions together when a question had no listed model. The longer that list
  got, the more plain physics words counted as "shared". It now compares with each private question alone and reports the closest.
- The label check first missed "A", because the word "A" started a sentence. One-letter labels now count only in
  math or right after a word ("sphere M").
- A meter's circled "V" is a circuit symbol, not a name, so the figure kit marks it with `symbol: true`.

## Proof the checks work

`tools/qcheck/fixtures/broken.mjs` holds one deliberately broken question for each automatic check. `tests/qcheck.test.js`
(part of `npm test`) makes sure every one is caught for the right reason, and that the gold questions pass.

| Broken question | Caught because |
|---|---|
| broken-wrong-key | solve() matches a different choice than the one marked |
| broken-trap-mismatch | the "added as numbers" choice isn't what adding gives |
| broken-leans | a step says "As before" |
| broken-no-figure | the stem says "as shown" but has no figure |
| broken-figure-labels | the figure says A and B, the stem says M and I |
| broken-unclear | math in the big idea, no kid version |
| broken-position | a reason says "Only the first choice" |
| broken-lone-dollar | a stray `$` turns the rest of a sentence into math |
| broken-backslash | a LaTeX command typed with one backslash, so it becomes a control character |
| (copying) | tested with a made-up reference: a copy, and a rewording that keeps the numbers |

## Pass rates

The goal is 95% of questions passing your review. Add a row each time a stage runs.

| Date | Stage | Questions | Passed | Rate | Notes |
|---|---|---|---|---|---|
| 2026-12-10 | Automatic (`run.mjs`) | 6 gold + 240 remixes | 246 | 100% | after the fixes above |
| | Checklist grader | not run yet | | | needs a fresh session (`EM_GRADER.md`) |
| | Your review (`review.html`) | not run yet | | | |
