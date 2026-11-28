"""Render every Desmos video at 720p and copy it to the site: assets/desmos/<scene>.mp4 plus a poster .jpg.

    .venv/Scripts/python render.py            (all)
    .venv/Scripts/python render.py L03 L05    (some)
"""
import subprocess, sys, shutil
from pathlib import Path
import av
from desmos_videos import ORDER

HERE = Path(__file__).parent
OUT = HERE.parent / "assets" / "desmos"
OUT.mkdir(parents=True, exist_ok=True)
manim = HERE / ".venv" / "Scripts" / "manim"
for name in sys.argv[1:] or ORDER:
    subprocess.run([str(manim), "-qm", "--disable_caching", "-o", name, "desmos_videos.py", name], cwd=HERE, check=True)
    src = HERE / "media" / "videos" / "desmos_videos" / "720p30" / f"{name}.mp4"
    dst = OUT / f"{name.lower()}.mp4"
    shutil.copy(src, dst)
    # Poster: a frame two thirds of the way in, after the graph is drawn.
    with av.open(str(src)) as c:
        frames = list(c.decode(video=0))
    frames[int(len(frames) * 0.66)].to_image().save(OUT / f"{name.lower()}.jpg", quality=82)
    print(dst, round(dst.stat().st_size / 1e6, 2), "MB", round(len(frames) / 30), "s")
