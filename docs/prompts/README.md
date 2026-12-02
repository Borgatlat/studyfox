# StudyFox: one prompt per feature

## Context

The survey (29 responses, `docs/SURVEY_PLAN.md`) shows focus, knowing what to study next, practice tests and progress as the big gaps. You asked for a detailed prompt per feature, built on reliable prompt guidelines, done one at a time.

**On approval:** I save each prompt below as its own file in `docs/prompts/`, then run **Prompt 1 only** and stop so you can check it. Each later prompt starts when you say so, ideally after `/compact` or in a fresh session.

**Your decisions already built in:** Study Party (with Deep Dig), calendar reminders first, mock exams from photos/PDFs, typed topics and course units, lessons wait for your content, the new homepage stays as it is, no peer tutoring (your design docs rule it out).

## Where the prompt rules come from

- [Claude Code best practices](https://code.claude.com/docs/en/best-practices): name the files, point to a pattern to copy, give a pass/fail check, ask for evidence, one task per session.
- [Claude prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices): be explicit, explain why, separate parts with XML tags, limit scope, confirm risky actions.
- [OpenAI prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering) (for the exam generator): order the prompt as identity, instructions, examples, context; keep rules apart from student text; use a schema; test prompts with evaluations. I only had a summary of this page, so it gets re-read in Prompt 5.

## Order

| # | Prompt | Needs from you |
|---|---|---|
| 1 | Protect saved progress, fix the tutor | Nothing |
| 2 | Focus v2 | Nothing |
| 3 | Skill history and Progress page | Nothing |
| 4 | Study plan | Nothing |
| 5 | Mock exam generator | Your exam info, an OpenAI key in Netlify, a monthly budget |
| 6 | Study Party | Supabase access for friends on separate phones |
| 7 | Spaced repetition | Nothing |
| 8 | Courses: SAT math, AP Calc, physics | Your lesson content |

On hold, as you asked: tutor hint ladder, study guides, other polish.
