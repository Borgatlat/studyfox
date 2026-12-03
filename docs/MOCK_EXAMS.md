# Mock exams: plan and cost

Status: **waiting for an OK. Nothing is built yet.** Written December 2, 2026.

A student uploads their own homework or a past test. StudyFox writes a new exam like it, with different numbers and
wording, then scores it and explains every answer.

## Decisions (from the interview)

| Question | Answer |
|---|---|
| Source | The student's own homework and past tests (photos or a PDF) |
| Example questions | The upload sets the style. A few short examples written by us only show the AI the answer format |
| Subjects | Math (Algebra 1 to Calculus) and physics. Others say "coming soon" |
| Question types | Same as the upload: multiple choice stays multiple choice, free response stays free response |
| Font | One simple font, Google Sans Flex, on screen and on paper (the canvas uses a serif for the exam) |
| Length | Same as the upload, up to 25 questions. Up to 5 pages |
| Budget | $25 a month for mock exams. At the limit it pauses until next month |
| Per student | 1 free, then 3 friends must join. After that, 1 a week |
| Uploads | Never saved by us |

### My assumptions, please check
- **Uploads only at first.** The earlier plan also had typed topics and course units, and the canvas offers "pick a class and
  unit" to students who are locked. Those also spend the budget, so they wait for a later version.
- **Free response:** a number or simple expression is checked by code. Anything longer (a proof, an explanation, a graph) shows
  a full solution and a point guide, and the student scores it. The AI doesn't grade photos of handwriting.
- **Sign-in is required**, so limits are per account.

## How it works

1. **Upload.** The browser shrinks photos. Limits: JPG, PNG, HEIC where the browser can open it, or one PDF; 5 pages and about 4 MB
   in total. The student confirms the work is theirs to use and isn't a current or take-home test, and is told to cover
   names and grades.
2. **Read.** One server call sends the pages to OpenAI and gets back a blueprint: class, topics, and for each question its type,
   skill, difficulty and points. It doesn't return the original wording. The pages are then dropped. Unreadable pages, unsupported
   subjects and work that looks like a live test are refused.
3. **Check.** The student fixes the class and topics and picks difficulty, length, timer, and test or practice mode (canvas: MockSettings).
4. **Write and check,** about 5 questions at a time. Each question is solved again without seeing its answer, and its arithmetic is
   recomputed by `netlify/lib/calc.mjs`. Mismatches are replaced, up to two tries, then left out. The student is told if the
   exam came out shorter.
5. **Take it,** then results by topic, every answer worked out, print with a separate answer key, library, and "Report a bad question".

**Why small calls instead of a Netlify background function:** background functions accept only 256 KB, so photos don't fit, and
results would have to be stored somewhere. Small calls also make cancel and recovery simple: finished questions stay on the device
and it continues from there. The catch is that the tab must stay open while the exam is made.

**Storage:** exams are saved in full in their own store on the device, not in the synced progress data. They don't appear on the
student's other devices. `regen()` learns to find these questions, and a missed one is skipped in the Review set on a device that
doesn't have its exam.

## Limits and budget

- The server checks the student's sign-in and asks the existing `my_member()` function how many friends joined. No migration.
- Counters use `netlify/lib/limits.mjs`. A signed ticket ties the write calls to one paid-for exam, so they can't be called freely.
- Each exam reserves its highest likely cost before it starts. The real cost replaces it afterward, from the token counts OpenAI returns.
- If counting fails, the server says no. If making the exam fails, the student gets the try back.
- Also set a spending limit in the OpenAI account. The $25 covers mock exams only; **the AI tutor is separate.**

## Cost per exam (estimate, not measured)

GPT-6.2 Sol list price: $2.00 per million input tokens, $10.00 per million output tokens. Output includes the model's thinking.

| Step | 12 questions, 2 pages | 25 questions, 5 pages |
|---|---|---|
| Read the pages | 7.5k in, 3k out: $0.045 | 16.5k in, 5k out: $0.083 |
| Write | 9k in, 14.4k out: $0.162 | 15k in, 30k out: $0.330 |
| Solve again | 4.8k in, 10.8k out: $0.118 | 10k in, 22.5k out: $0.245 |
| Replace 20% | $0.056 | $0.115 |
| **Total** | **about $0.38** | **about $0.77** |
| **Exams for $25** | **about 65** | **about 32** |

- Assumes 3,000 tokens a page, 1,200 output tokens to write a question and 900 to solve one. The page figure uses the limits OpenAI
  lists for similar models; I didn't find Sol's own. Real use could be double. The first real runs will replace these numbers.
- **Everyone gets one free exam, so $25 covers about 32 to 65 students a month,** before anyone unlocks more.
- GPT-6 Luna is about 20 times cheaper. Test it on the 30-source set for solving, and use it only if it meets the pass marks.

## Quality check before launch

30 sources: 24 math and 6 physics, half multiple choice and half free response, with 5 poor photos among them. Pass marks, set now:

| Check | Pass mark |
|---|---|
| Answer is correct (checked by a person or a script) | At least 98% of questions, and no exam with 2 wrong |
| On the same topic and type as the source | At least 95% |
| Copied from the source | 0 |
| Real cost per exam | At most $1.00 |
| Live-test and wrong-subject samples refused (10 extra) | At least 9 of 10 |

This needs a real key, so I can build the runner and samples, but you run it.

## Privacy

- OpenAI's docs say API data isn't used for training by default, and that safety logs can be kept for up to 30 days. So the
  canvas line "deleted once your exam is ready" is only true for us. The page will say: "We don't keep your photos. They're sent to
  OpenAI, which may keep them for up to 30 days for safety checks."
- OpenAI's Services Agreement says minors need a parent's or guardian's consent. **This applies to the AI tutor too.** Our terms already
  have under-18s confirm that a parent agreed. Whether that's enough is a question for a parent or lawyer.
- OpenAI says not to send personal data of children under 13 without zero data retention. StudyFox doesn't allow under-13 accounts.
- The privacy page gets a new mock exam section, marked [CHECK].

## Needed from you

1. An OK on this plan.
2. `OPENAI_API_KEY` in Netlify (never in chat) and a spending limit in OpenAI. Building can start without them.
3. Before launch: a parent or lawyer reads the privacy text.

## Not confirmed

- I read search summaries of these docs, not the full pages, so I'll check the details again while building.
- Netlify's 60-second limit on this site's plan.
- OpenAI's token cost for PDF pages, and counting a PDF's tokens before paying to read it (needed so a long PDF can't cost a lot).

## Sources

- OpenAI: [pricing](https://developers.openai.com/api/docs/pricing), [GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol),
  [file inputs](https://developers.openai.com/api/docs/guides/file-inputs), [images](https://developers.openai.com/api/docs/guides/images-vision),
  [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [data controls](https://developers.openai.com/api/docs/guides/your-data),
  [under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance),
  [Services Agreement](https://openai.com/policies/services-agreement/)
- Netlify: [function limits](https://docs.netlify.com/build/functions/configuration/)
