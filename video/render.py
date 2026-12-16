"""Render the Desmos (or, with --reading, Reading traps) videos at 720p and copy them to the site:
  assets/desmos/<scene>.mp4        the video (no words drawn in except the problem and answer)
  assets/desmos/<scene>.jpg        a poster frame
  assets/desmos/<scene>.<lang>.vtt subtitles: English plus every language in captions/<lang>.json

    .venv/Scripts/python render.py            (all)
    .venv/Scripts/python render.py L03 L05    (some)
    .venv/Scripts/python render.py --subs     (rewrite subtitles only, from the last render's cues)
    .venv/Scripts/python render.py --reading  (the Reading traps videos -> assets/reading/t1..t7)
    .venv/Scripts/python render.py --em       (the AP Physics C: E&M videos -> assets/em/<scene>)
    .venv/Scripts/python render.py --sat      (the SAT Math videos -> assets/sat/<scene>)
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path
import av
import desmos_videos
import em_videos
import reading_videos
import sat_videos

HERE = Path(__file__).parent
SET = "reading" if "--reading" in sys.argv else "em" if "--em" in sys.argv else "sat" if "--sat" in sys.argv else "desmos"
MODULE = f"{SET}_videos.py"
ORDER = {"reading": reading_videos, "em": em_videos, "sat": sat_videos, "desmos": desmos_videos}[SET].ORDER
OUT = HERE.parent / "assets" / SET
OUT.mkdir(parents=True, exist_ok=True)
manim = HERE / ".venv" / "Scripts" / "manim"
LANGS = {p.stem: json.loads(p.read_text(encoding="utf8")) for p in sorted((HERE / "captions").glob("*.json"))}
# Reading, E&M and SAT captions are lists in the same order as their _en.json.
for d in ("reading", "em", "sat"):
    _en = json.loads((HERE / "captions" / d / "_en.json").read_text(encoding="utf8"))
    for p in (HERE / "captions" / d).glob("[!_]*.json"):
        tr = json.loads(p.read_text(encoding="utf8"))
        assert len(tr) == len(_en), f"{d}/{p.name}: {len(tr)} lines, expected {len(_en)}"
        LANGS[p.stem].update(dict(zip(_en, tr)))


def ts(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"


def write_subs(name):
    cues = json.loads((HERE / "media" / "cues" / f"{name}.json").read_text(encoding="utf8"))
    missing = set()
    for lang, tr in [("en", {"_step": "Step {n}: "})] + list(LANGS.items()):
        lines = ["WEBVTT", ""]
        for i, c in enumerate(cues, 1):
            text = c["text"] if lang == "en" else tr.get(c["text"])
            if text is None:
                missing.add(c["text"])
                text = c["text"]
            if c.get("step"):
                text = tr["_step"].replace("{n}", str(c["step"])) + text
            lines += [str(i), f"{ts(c['start'])} --> {ts(c['end'])}", text, ""]
        (OUT / f"{name.lower()}.{lang}.vtt").write_text("\n".join(lines), encoding="utf8")
    for m in sorted(missing):
        print("  no translation yet:", m)


def copy_video(src, dst):
    """Copy the render to the site. A voice track is made mono at 48 kbps: plenty for speech, and a third of the size."""
    with av.open(str(src)) as c:
        if not c.streams.audio:
            shutil.copy(src, dst)
            return
    with av.open(str(src)) as inp, av.open(str(dst), "w") as out:
        vi, ai = inp.streams.video[0], inp.streams.audio[0]
        vo = out.add_stream_from_template(vi)
        ao = out.add_stream("aac", rate=24000, layout="mono")
        ao.bit_rate = 48000
        for packet in inp.demux(vi, ai):
            if packet.dts is None:
                continue
            if packet.stream is vi:
                packet.stream = vo
                out.mux(packet)
            else:
                for frame in packet.decode():
                    frame.pts = None
                    for q in ao.encode(frame):
                        out.mux(q)
        for q in ao.encode():
            out.mux(q)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    subs_only = "--subs" in sys.argv
    for name in args or ORDER:
        if not subs_only:
            subprocess.run([str(manim), "-qm", "--disable_caching", "-o", name, MODULE, name], cwd=HERE, check=True)
            src = HERE / "media" / "videos" / MODULE[:-3] / "720p30" / f"{name}.mp4"
            dst = OUT / f"{name.lower()}.mp4"
            copy_video(src, dst)
            # Poster: a frame two thirds of the way in, after the graph is drawn.
            with av.open(str(src)) as c:
                frames = list(c.decode(video=0))
            frames[int(len(frames) * 0.66)].to_image().save(OUT / f"{name.lower()}.jpg", quality=82)
            print(dst, round(dst.stat().st_size / 1e6, 2), "MB", round(len(frames) / 30), "s")
        write_subs(name)
    # The site reads which subtitle languages exist from here.
    (OUT / "langs.json").write_text(json.dumps({"en": "English", **{k: v["_label"] for k, v in LANGS.items()}}, ensure_ascii=False), encoding="utf8")


if __name__ == "__main__":
    main()
