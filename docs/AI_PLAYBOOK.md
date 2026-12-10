# How to get great work out of AI (using StudyFox as the example)

This guide covers four skills: giving the AI the right **context**, writing a strong **prompt**, measuring quality with **evals**, and
setting up the **system** around it. Everything below is something this project already does, so you can open the files and
see it in action.

---

## 1. Context: what the AI needs to know

An AI starts every session knowing nothing about your project. Most bad output comes from missing context, not a weak model.
Give it:

| Give it | Example from StudyFox |
|---|---|
| **Where things are** | "Questions load in `js/content/ap-bank.js`; the page is `js/views/ap.js`." |
| **A pattern to copy** | "Write lessons like `js/content/lessons/em-conductors.js`." Pointing at a good example beats describing one. |
| **The rules, with reasons** | "Every new store key needs a merge rule, *because* an old device can overwrite the student's data." Reasons let the AI handle cases your rule didn't mention. |
| **Examples of great output** | The 6 gold twins in `docs/courses/EM_GOLD_TWINS.md`. |
| **What "done" means** | "Tests pass, checked at 375 px, committed, then stop." |

Leave out what it doesn't need. A 40-page dump buries the 5 lines that matter. Point to files instead of pasting them; the AI
can read them itself.

**Try this:** before you send a prompt, ask yourself "could a smart new teammate do this from only what I wrote?" If not, add
the missing piece.

---

## 2. The prompt: a structure that works

This is the structure from Y Combinator's Lightcone video on prompting, where the startup Parahelp showed its real prompt.
Our `docs/prompts/9-…` to `16-…` files use it:

```xml
<role>Who the AI is and who it's writing for.</role>
<project>Where the code is and what to read first.</project>
<rules>Hard limits, each with its reason.</rules>
<goal>One sentence: the result you want.</goal>
<steps>1. 2. 3. The plan, in order.</steps>
<escape_hatch>What to do when unsure: mark [CHECK] and keep going, never guess.</escape_hatch>
<evidence>What proof to show you at the end.</evidence>
<done_when>The finish line, and "then stop".</done_when>
```

Why each part matters:
- **XML tags** keep sections apart, so the AI never confuses a rule with an example.
- **Steps** make it follow your plan instead of inventing one.
- **The escape hatch** is the most underrated line. Without it, the AI fills gaps with confident guesses. With it, you get a
  list of exactly what to double-check.
- **"Then stop"** keeps one session to one task, so you can review before it builds on a mistake.

**Metaprompting:** ask the AI to improve your prompt. "Here's my prompt and an output I didn't like. What in the prompt caused
this, and how would you rewrite it?" It's often better at writing prompts for itself than we are.

---

## 3. Evals: how you know it's actually good

An eval is a test for AI output. Prompts are guesses until you measure them. This is the loop (from Hamel Husain's evals work,
which YC also points to):

1. **Look at real outputs.** Read 20–30 of them yourself. Don't skip this; it's where all the insight comes from.
2. **Name the failures.** Write down every problem in a few words: "skips a step", "wrong choice has no reason",
   "figure label not in the question". Group them. These are your failure types (`docs/courses/EM_FAILURES.md`).
3. **Turn each failure into a check.** Use code when you can: it's free, instant and never changes its mind.
   - Code checks: the answer recomputes, every choice has a reason, no "see above" in steps, word overlap under 25%.
   - An AI grader only for things code can't judge: "is this clear to a 16-year-old?" Give the grader yes/no questions,
     not a 1–10 score, because yes/no is far more consistent.
4. **Rerun after every change** to the prompt, and track the pass rate. If a change fixes one thing and breaks two, you'll see it.
5. **Keep your best and worst examples.** The gold set is the most valuable thing you'll build. It powers your examples,
   your tests and your grader.

The rule of thumb: **trust the AI grader only after you've checked it agrees with you.** Grade 20 questions yourself, compare,
and fix the grader's checklist where it disagrees.

In this project: `tools/qcheck/` (Prompt 11) is the code checks, `docs/courses/EM_GRADER.md` is the AI grader,
`tools/qcheck/review.html` is where you review, and the goal is 95% passing your own review.

---

## 4. Systems: setting up the work

- **One task per session.** Long sessions drift and forget early details. Each prompt file is one session.
- **Plans before code.** Ask for a plan, read it, then approve. Fixing a plan takes a minute; fixing code takes an hour.
- **Save decisions in files,** not just in chat: plans, style guides and failure logs survive when the chat doesn't.
- **Separate writer and grader.** The AI that wrote a question is bad at spotting its own mistakes. A fresh session that
  solves the question without seeing the answer catches far more.
- **Use code for anything exact.** Physics answers get recomputed by a script, never trusted from the AI's head.
- **You stay the final judge.** The AI does the volume; you do the sampling and set the bar.

---

## A 5-minute habit

Every time an AI output disappoints you, ask: was it missing **context**, was the **prompt** unclear, or do I need a **check**
that catches this automatically next time? Fix that one thing. Do this for a month and you'll be better at using AI than almost
anyone.
