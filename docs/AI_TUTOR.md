# Ask your fox (the AI tutor)

The student's own fox is their tutor. Full page at `#/ask` (canvas: Tutor), a side panel from any study page
(the corner button), and "Ask your fox about this question" under every question explanation.

## Turning it on

1. Netlify > Site configuration > Environment variables, add `OPENAI_API_KEY` (the OpenAI key). Only the
   server function reads it; it never reaches the browser and must never be committed.
2. Optional: `OPENAI_MODEL` (default `gpt-6.2-sol`, OpenAI's balanced model; `gpt-6.2-astra` is stronger and
   pricier, `gpt-6-luna` cheapest), `FOX_DAILY_LIMIT` (questions per browser per day, default 20), `FOX_IP_LIMIT`
   (per internet address, default 100) and `FOX_GLOBAL_LIMIT` (questions per day for the whole site, a budget cap, default 3000).
3. Deploy. Until the key is set, the tutor says "The tutor isn't set up yet." On localhost there is no
   server, so it shows a labeled demo answer to preview the layout.

Pieces: `netlify/functions/fox.mjs` (server: teaching rules, limits, OpenAI call), `js/fox/api.js` (requests,
chats saved on the device), `js/fox/chat.js` (the chat), `js/fox/render.js` (draws answers), `js/fox/write.js` (writes them out word by word, and shortens chat titles),
`js/views/fox.js` (page), `js/ui/fox-panel.js` (panel and corner button), `css/tutor.css`.

## What an answer can contain

The model must answer in a fixed JSON format (OpenAI structured outputs, strict), so the page can draw:
text with math, a hint, numbered steps, any of the 15 StudyFox **simulations** (by name, with settings), a
live **Desmos graph** the student can drag and click, a **free-body diagram**, and a **practice question**
the page checks right away, with why each wrong choice is tempting. Follow-up chips come with every answer.

## How it teaches, and why

The rules are in `SYSTEM` in `netlify/functions/fox.mjs`. They follow the research:

- **Make students think; hints before answers.** A Harvard physics RCT found a carefully designed AI tutor
  produced more than double the learning gains of an active-learning class, but the tutor was built on
  teaching best practices, not a plain chatbot (Kestin et al., 2025, *Scientific Reports*). A high-school
  math study found unrestricted AI help raised practice scores but lowered later scores without AI, while a
  version that guided with hints mostly avoided that harm (Bastani et al.). So the fox asks what the
  student tried, gives the smallest hint first, and gives full solutions only after they've tried.
- **Contrastive explanations.** Explain why the right answer is right *and* why the tempting one is wrong.
  Comparing correct and incorrect worked examples improves conceptual understanding, especially for
  students with less background, and refutation texts reduce misconceptions.
- **Name the misconception.** When a student is wrong, the fox says what the slip is, why it seems right,
  and where it breaks.
- **Define every term.** If it uses "parallel-axis theorem", it says what it is and why it applies.
- **Retrieval practice.** Most answers end with a quick check or a new practice problem (new numbers,
  never copied from real tests).
- **Accuracy.** Arithmetic is recomputed by code (see below), and it's told to say when it isn't sure. The page reminds students it can be
  wrong.

Sources:
- [Kestin et al., AI tutoring outperforms in-class active learning (Scientific Reports, 2025)](https://www.nature.com/articles/s41598-025-97652-6.pdf)
- [Review of the Kestin study](https://etcjournal.com/2025/11/10/review-of-kestin-et-al-s-june-2025-harvard-study-on-ai-tutoring/)
- [Experimental evidence on the learning impact of generative AI (survey of RCTs)](https://arxiv.org/pdf/2607.08849)
- [Refutation texts and misconceptions](https://link.springer.com/article/10.1007/s11251-021-09535-8)
- [Refuting misconceptions in medical physiology](https://pmc.ncbi.nlm.nih.gov/articles/PMC7409498)

"Fine-tuning" here means these instructions plus the student's context (the question on screen, their pick,
StudyFox's explanation, their weakest skills), not training a custom model. That's how the published tutors
that worked were built, and it keeps the content current without retraining.

## Privacy and safety

- Sent to OpenAI with each question: the recent chat, the page, the question on screen with the student's pick and our
  explanation, their weakest skill names, and the fox's name. We don't add names, emails or account ids, but a student
  could type them. `store: false` asks OpenAI not to store it; OpenAI may still keep some data for a limited time.
- A copy of the chats is saved in the browser, not in our database.
- It stays on schoolwork, won't help cheat on a live test, and points a student who seems upset toward a trusted adult.
- Limits per day, counted in Netlify Blobs before any money is spent: 20 per browser, 100 per internet address, 3000 for
  the site. If counting fails, the tutor says no. Failed answers are given back. Also set a monthly budget at OpenAI.

## How math is checked

- The model lists its arithmetic, and `netlify/lib/calc.mjs` recomputes it. A mismatch gets one fix. If it's still wrong,
  the answer isn't shown and isn't charged. Arithmetic it can't read isn't counted as checked.
- A practice question is solved again without its answer and dropped if the two disagree. That's one extra OpenAI call.
- This doesn't catch a wrong method, a wrong concept, or arithmetic the model didn't list. Students still see "can be wrong".

## Open items

- [CHECK] The tutor text in the privacy policy needs a parent or lawyer to read it: users include minors.
- [CHECK] Run `docs/TUTOR_CHECKLIST.md` on the live site. No real OpenAI answer has been tested.
- [CHECK] An answer can take up to 50 seconds at worst. Confirm the Netlify plan allows a function to run that long.
- Proposal, needs your OK: count by StudyFox account instead of browser. It means checking the student's Supabase sign-in on
  the server. It's the only limit clearing the browser can't reset.
- Old daily counters (scrambled, no names) aren't deleted yet.

## Finals plans

On `#/finals`, "My fox (AI)" sends `{ finals: { classes, sessions } }` to the same `/api/fox` (`netlify/lib/finals.mjs`). `js/finals.js` has already worked out the days, minutes and the score needed; the AI only writes what to do in each session. Grades are never sent. A plan counts as one question, and one that fails isn't counted. If the fox can't answer, the page keeps StudyFox's own plan and says so.
