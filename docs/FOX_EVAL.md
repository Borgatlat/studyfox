# Ask your fox: diagrams, screen context and the eval loop

## What changed
- **Diagrams.** The fox can answer with a `diagram` block. It lists simple parts on a grid (box, ramp, pulley, spring, arrow, angle, arc, dim, charge, field line, wire, battery, resistor, capacitor, bulb, text…). `js/fox/diagram.js` draws them as SVG in StudyFox's style. The fox never writes SVG. The drawing code keeps labels from overlapping, crops empty space, and reports problems (parts outside the picture, crowded labels).
- **Clearer answers.** The rules live in `netlify/lib/fox-prompt.mjs` (`CLEAR_RULES`, `DIAGRAM_RULES`). Each answer starts with the big idea, then gives 3–6 steps that each say why. Every letter is defined, no algebra is skipped, and the answer ends with a sense check. When a student says they tried or asks directly, the fox gives the full solution instead of holding back.
- **Screen context.** When the corner "Ask your fox" button is tapped, `js/fox/screen.js` reads what is on screen: visible text with math as LaTeX, the answer choices, and the student's pick. That goes to the fox as `context.screen`. If an "Ask your fox about this question" button is on screen, its exact details are used too. Hidden text (answers, explanations) is never read. "This problem" now means the one on screen.
- **Money.** `$20` in an answer is shown as money, not math (`js/fox/render.js`).

## The eval loop
```powershell
node tools/fox-eval/run.mjs
```
1. Asks the fox all questions in `tools/fox-eval/questions.json` (43 original questions, 3 of them about a problem on screen).
2. **Automatic checks** (`checks.mjs`): sentence length, steps that say why, a picture when one is needed, diagram problems, labels used in the words, hint length.
3. **Picture:** each answer is drawn with the real StudyFox page code and screenshotted with headless Edge.
4. **Scorer:** a second AI call sees the picture and the answer key. It scores correct (0/1), clarity (1–5) and diagram (1–5), and names the biggest problem with one fix.
5. Writes `tools/fox-eval/out/<run>/report.html` and adds one line to `history.json`.

A question **passes** when the automatic checks pass, it is correct, clarity is 4 or more, and the diagram (if any) is 4 or more.

Options: name some ids (`run.mjs ramp coulomb`) to run only those questions. `--no-judge` skips the scorer. `--rejudge <run>` scores an old run again.
Cost: about 2 OpenAI calls per question, or about 88 for a full run.

**How to improve:** change one thing in `fox-prompt.mjs` or `diagram.js`, run again, and keep the change only if `pass` goes up without breaking anything that passed before. Scores vary by about ±3 between runs, so treat small changes as noise.

## Results so far (history.json)
| Run | Pass | Correct | Clarity | Diagram |
|---|---|---|---|---|
| 1, start | 13/40 | 27/40 | 4.00 | 3.71 |
| 2, full solutions when asked | 16/40 | 36/39 | 4.28 | 3.79 |
| 3, picture rules, arc | 28/40 | 39/39 | 4.31 | 4.06 |
| 5, all screenshots scored | 27/40 | 40/40 | 4.33 | 4.14 |
| 7, screen context, money | 28/43 | 43/43 | 4.47 | 4.13 |

The goal was 90% pass, and it isn't reached yet. Most remaining fails are diagram details the scorer marks 3/5: where an arrow starts, labels on dimension lines, and showing a force component. Desmos graphs don't load in the screenshots, so the scorer grades them from their equations.
