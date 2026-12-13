"""Draws a 1200x630 image for every static page (hubs, courses, lessons, practice units, flashcard decks), for
Google Images, link previews and og:image. Style: marketing/design-system/DESIGN.md. A calm light background with
one soft green glow, a green kicker, one loud Instrument Sans headline with its last words in brand green, a real
app screen in a tilted 3D phone, light grain, and the studyfox.org pill. The phone tilts left or right by page, so
neighbouring images differ.

Reads assets/cards/cards.json (written by `npm run seo`) and writes assets/cards/<file>.jpg.
Run: npm run seo   (runs this too)
"""
import importlib.util
import json
import math
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("r", ROOT / "tools/render-appstore-v2.py")
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)
v = r.v
OUT = ROOT / "assets/cards"
W, H = 1200, 630
INK2 = (51, 70, 58)
GRAIN = Image.fromarray(np.dstack([np.random.default_rng(1).integers(0, 256, (H, W), dtype=np.uint8)] * 3 + [np.full((H, W), 6, np.uint8)]))


def glow(side):
    sw, sh = 96, int(96 * H / W)
    im = Image.new("RGB", (sw, sh), v.BG)
    gx = sw * (.78 if side > 0 else .22)
    ImageDraw.Draw(im).ellipse([gx - sw * .36, sh * .05, gx + sw * .36, sh * 1.25], fill=(208, 231, 217))
    return im.filter(ImageFilter.GaussianBlur(sw * .12)).resize((W, H), Image.BICUBIC).convert("RGBA")


_phones = {}


def phone(screen, side):
    """A tilted phone with a real app screen on a transparent layer, drawn once per screen and side."""
    key = (screen, side)
    if key not in _phones:
        lay = Image.new("RGBA", (W, H))
        sc = 250 / r.phone_face(screen).width
        rot = (math.radians(3), math.radians(-14 * side), 0.)
        r.draw_phone(lay, screen, rot, W * (.79 if side > 0 else .21), H * .62, sc, .3)
        _phones[key] = lay
    return _phones[key]


def wrap(words, f, width):
    lines, cur = [], []
    for w in words:
        if cur and f.getlength(" ".join(x for x, _ in cur + [w])) > width:
            lines.append(cur)
            cur = []
        cur.append(w)
    return lines + ([cur] if cur else [])


def render(c):
    side = 1 if zlib.crc32(c["file"].encode()) % 2 else -1
    im = glow(side)
    im.alpha_composite(phone(c.get("screen", "01-today"), side))
    x0 = 70 if side > 0 else 470
    tw = 640

    k, kw, pad = v.text_layer(c["kicker"].upper(), v.F(v.BOLD, 24), v.GREEN, track=3.4)
    v.comp(im, k, x0 - pad, 70 - pad)

    words = c["title"].split()
    n_green = 1 if len(words) <= 3 else 2
    tagged = [(w, v.GREEN if i >= len(words) - n_green else v.INK) for i, w in enumerate(words)]
    size = 78
    while True:
        f = v.F(v.BOLD, size)
        lines = wrap(tagged, f, tw)
        if len(lines) <= 3 or size <= 40:
            break
        size -= 4
    y, sp = 116, f.getlength(" ")
    for ln in lines[:3]:
        x = x0
        for w, col in ln:
            t, ww, pad = v.text_layer(w, f, col, track=-size * .035)
            v.comp(im, t, x - pad, y - pad)
            x += ww + sp * .8
        y += size * 1.04

    sf = v.F(v.REG, 28)
    for ln in wrap([(w, INK2) for w in c["sub"].split()], sf, tw)[:2]:
        t, _, pad = v.text_layer(" ".join(w for w, _ in ln), sf, INK2)
        v.comp(im, t, x0 - pad, y + 18 - pad)
        y += 38

    d = ImageDraw.Draw(im)
    pf = v.F(v.BOLD, 26)
    pw = pf.getlength("studyfox.org") + 52
    d.rounded_rectangle([x0, 520, x0 + pw, 576], 28, fill=v.GREEN)
    d.text((x0 + 26, 548), "studyfox.org", font=pf, fill=(255, 255, 255), anchor="lm")

    im.alpha_composite(GRAIN)
    return im.convert("RGB")


def main():
    cards = json.loads((OUT / "cards.json").read_text())
    keep = set()
    for c in cards:
        render(c).save(OUT / f"{c['file']}.jpg", quality=78, optimize=True, progressive=True, subsampling=2)
        keep.add(f"{c['file']}.jpg")
    for f in OUT.glob("*"):
        if f.suffix in (".png", ".jpg") and f.name not in keep:
            f.unlink()
    print(f"wrote {len(cards)} images to assets/cards/")


if __name__ == "__main__":
    main()
