# Desmos course videos (Manim)

Silent "watch this first" videos for the Desmos course (`#/desmos`): one on how to use Desmos, and one per
lesson that solves the lesson's first problem on a Desmos-style screen. Voice-over can come later.

- `desmos_kit.py`: the Desmos-style screen (expression list, graph, sliders, tables, captions, cards).
- `desmos_videos.py`: one scene per video (`Basics`, `L01` … `L11`). Edit the script text here.
- `render.py`: renders at 720p and copies each video and a poster to `assets/desmos/<scene>.mp4/.jpg`.

No LaTeX needed: math is plain text with Unicode.

## Setup (once)

```powershell
cd video
python -m venv .venv
.venv\Scripts\python -m pip install manim
```

## Render

```powershell
.venv\Scripts\python render.py            # all 12, about 3 minutes
.venv\Scripts\python render.py L03 L05    # just some
.venv\Scripts\manim -pql desmos_videos.py L03   # quick low-quality preview
```

The handoff's `studyfox-video-source.zip` (3 earlier videos: graph both sides, sliders, tilde regression)
never reached the repo. These scenes replace it; if the zip turns up, its scenes can live here too.
