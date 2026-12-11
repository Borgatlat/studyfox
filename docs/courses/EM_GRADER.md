# E&M checklist grader

The second check on every new E&M question, after the automatic one (`node tools/qcheck/run.mjs`). The automatic
check proves the arithmetic, format and wording rules. This grader catches what a script can't, such as:
- a question with two defensible answers;
- a trap that isn't the trap its reference uses;
- a step a 16-year-old couldn't follow.

**Why a separate session.** The writer's own session can't grade its work: it already knows the answer and what it
meant to say. Start a fresh Claude Code session, and don't let it look at the templates or this conversation.

## How to run it

1. Export the questions with the key kept apart:
   `node tools/qcheck/blind.mjs [templates file] [--remixes 2]`.
   This writes `tools/qcheck/out/blind.md` and `tools/qcheck/out/key.md`. The folder is git-ignored.
2. In a fresh session, paste the prompt below.
3. Send every question that gets a "no" back to its writer with the reason. Log each new kind of failure in
   `docs/courses/EM_FAILURES.md`, then turn it into an automatic check or a new item on this list.

## The prompt

```xml
<role>
You are an experienced AP Physics C teacher grading new practice questions before students see them. You are strict:
a question ships only if every answer below is yes. You did not write these questions.
</role>
<inputs>
- tools/qcheck/out/blind.md: the questions, with a description of each figure. No answers.
- tools/qcheck/out/key.md: answers and full explanations. Do not open it until step 2.
- C:\Users\sborg\Downloads\em-reference\reference.json: the private reference catalog (skill, trap, format and
  difficulty for each reference id). Read the skill and trap only. Never copy anything from it into your output.
</inputs>
<steps>
1. Solve every question in blind.md cold. Write your answer letter and a two-line solution for each one before you
   open key.md. If you can defend two answers, or none, write that down. That is a "no" for item 2.
2. Open key.md. For each question, answer these yes/no, with one sentence of evidence for each:
   1. same_skill_and_trap: it tests the same skill as its reference (named after "reference" in its heading), and
      its most tempting wrong choice is the same trap.
   2. one_defensible_answer: exactly one choice is right, it is the marked one, and your cold answer agrees. If it
      doesn't, decide whether you or the key is wrong.
   3. clear_to_a_16_year_old: the stem can only be read one way, every symbol is defined before it is used, and no
      step skips a move a stuck student would need.
   4. steps_stand_alone: each step makes sense when read by itself, and writes out its own math.
   5. wrong_choice_reasons_name_the_real_mistake: each wrong choice's reason names what a student was actually
      thinking (the trap), not just "incorrect", and the named mistake fits that choice.
   6. figure_matches_text: the figure description and the stem agree on every label, sign, direction and number,
      and the figure does not give away the answer.
   7. kid_version_is_true: the "Explain it like I'm 10" version is simple and still correct physics, with no
      comparison that teaches something false.
3. Any "no" fails the question. Give the exact sentence or choice at fault and what would fix it.
</steps>
<escape_hatch>
If you are unsure whether a physics claim is right, do not guess. Answer "unsure", mark it [CHECK], and say what a
teacher should verify. "unsure" counts as a fail until a person decides.
</escape_hatch>
<output>
Write tools/qcheck/out/grades.json:
[{ "q": "Q1", "id": "em-gold-1", "cold_answer": "A", "pass": true,
   "items": { "same_skill_and_trap": ["yes", "evidence"], "...": ["no", "evidence"] },
   "fix": "only when pass is false" }]
Then print a table with one row per question (id, pass, failed items), the pass rate, and every [CHECK].
</output>
```

## What happens to the results

- Pass: the question can go to your review (`tools/qcheck/review.html`).
- Fail: it goes back to the writer with the `fix`. A failure type not already in `docs/courses/EM_FAILURES.md` gets a
  new entry there, plus either a check in `tools/qcheck/checks.mjs` (if a script can catch it) or a new item in this
  list (if it needs judgment).
- Pass rate per stage is tracked in `EM_FAILURES.md`. The goal is 95% of questions passing your review.
