# Ask your fox (the AI tutor)

The student's own fox is their tutor. Full page at `#/ask` (canvas: Tutor), a side panel from any study page
(the corner button), and "Ask your fox about this question" under every question explanation.

## Turning it on

1. Netlify > Site configuration > Environment variables, add `OPENAI_API_KEY` (the OpenAI key). Only the
   server function reads it; it never reaches the browser and must never be committed.
2. Optional: `OPENAI_MODEL` (default `gpt-6.2-sol`, OpenAI's balanced model; `gpt-6.2-astra` is stronger and
   pricier, `gpt-6-luna` cheapest), `FOX_DAILY_LIMIT` (questions per student per day, default 20) and
   `FOX_GLOBAL_LIMIT` (questions per day for the whole site, a budget cap, default 3000).
3. Deploy. Until the key is set, the tutor says "The tutor isn't set up yet." On localhost there is no
   server, so it shows a labeled demo answer to preview the layout.

Pieces: `netlify/functions/fox.mjs` (server: teaching rules, limits, OpenAI call), `js/fox/api.js` (requests,
chats saved on the device), `js/fox/chat.js` (the chat), `js/fox/render.js` (draws answers),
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
- **Accuracy.** It checks math a second way and says when it isn't sure. The page reminds students it can be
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

- The model sees: the chat, the page the student asked from, the question on screen, and their weakest
  skill names. No names, emails or account data. Chats are stored only in the browser.
- It stays on schoolwork, won't help cheat on a live test, doesn't ask for personal info, and points a
  student who seems upset toward a trusted adult or counselor.
- Limits: 20 questions per student per day (by hashed IP + a random browser id, in Netlify Blobs) and a
  site-wide daily cap, so a bug or abuse can't run up the OpenAI bill. Set a monthly budget in the OpenAI
  dashboard too.

## Open items

- [CHECK] A teacher should try it on real questions before launch, especially the physics math.
- [CHECK] Daily limit and model choice depend on the budget.
- Signed-in students could get a higher limit once Supabase is connected.
