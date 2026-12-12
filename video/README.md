# Desmos course videos (Manim)

"Watch this first" videos for the Desmos course (`#/desmos`): one on how to use Desmos, and one per lesson
that solves the lesson's first problem on a Desmos-style screen, step by step. Silent, with subtitles.

- `desmos_kit.py`: the Desmos-style screen (expression list, graph, sliders, tables, cards).
- `desmos_videos.py`: one scene per video (`Basics`, `L01` … `L11`). The captions are the `say` / `read`
  lines; `step=N` makes a subtitle start with "Step N:".
- `tex2svg.mjs`: turns TeX into SVG with MathJax, so the math looks the way Desmos shows it. Cached in `tex/`.
- `captions/<lang>.json`: translations of every caption, keyed by the English text. `_step` is the
  "Step {n}: " prefix in that language and `_label` is the language's own name.
- `render.py`: renders at 720p and writes `assets/desmos/<scene>.mp4`, a `.jpg` poster, and a
  `<scene>.<lang>.vtt` subtitle file for English and each language in `captions/`.

Words aren't drawn into the video (except the problem card and "Answer"), so a video works in any language
that has a captions file. The site shows the student's language by default (`js/views/desmos-course.js`, `SUBS`).

## Setup (once)

```powershell
cd video
python -m venv .venv
.venv\Scripts\python -m pip install manim
npm install
```

## Render

```powershell
.venv\Scripts\python render.py            # all 12, about 4 minutes
.venv\Scripts\python render.py L03 L05    # just some
.venv\Scripts\python render.py --subs     # only rewrite subtitles (after editing captions/*.json)
.venv\Scripts\manim -pql desmos_videos.py L03   # quick low-quality preview
```

If you change a caption in `desmos_videos.py`, update the same line in every `captions/*.json` too.
`render.py` lists any caption that has no translation yet (it falls back to English).

## Adding a language

Copy `captions/es.json` to `captions/<code>.json`, translate the values (keep the English keys), run
`render.py --subs`, and add the code to `SUBS` in `js/views/desmos-course.js`.

The handoff's `studyfox-video-source.zip` (3 earlier videos) never reached the repo. These scenes replace it.

## AP Physics C: E&M videos

`em_videos.py` has eight scenes for Units 8-10, rendered to `assets/em/` with `render.py --em`. The pictures are computed
from the physics (forces, field lines, motion), and `assert` lines stop a render whose numbers are wrong. Only symbols and
numbers are drawn. Captions are lists in `captions/em/<lang>.json`, in the same order as `captions/em/_en.json`; if you
change a `self.say` line, change that line in every file, then run `render.py --em --subs`.

Lessons use them as `{ type: 'video', src: 'assets/em/<scene>', caption }`. Subtitles show under the video, not over it
(`captionedVideo` in `js/ui/sub-video.js`).
