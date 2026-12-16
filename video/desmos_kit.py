"""Drawing kit for the StudyFox Desmos videos: a Desmos-style screen (expression list on the left, graph on
the right) that a scene drives step by step.

Math is typeset by MathJax (tex2svg.mjs), so lines look the way Desmos shows them. Captions are not drawn
into the video: each scene records timed cues ("Step 1: ..."), and render.py turns them into subtitle files
in every language in captions/, which the site shows under the video."""
import hashlib
import json
import math
import re
import subprocess
from pathlib import Path
from manim import *

HERE = Path(__file__).parent
GREEN = "#1f6b47"
INK = "#111613"
MUTED = "#5d6b63"
LINE = "#d9dfdb"
GRID = "#eef1ef"
PAGE = "#f5f5f7"
COLORS = ["#c74440", "#2d70b3", "#388c46", "#6042a6", "#000000", "#fa7e19"]  # Desmos's own line colors
SANS = "Segoe UI"
SERIF = "Times New Roman"
EM = 0.40  # Manim units per em for math in the expression list

config.background_color = PAGE

# Layout (frame is 14.22 x 8)
LIST_X0, LIST_X1 = -6.95, -2.35
GRAPH_X0, GRAPH_X1 = -2.15, 6.95
TOP, BOTTOM = 3.05, -3.55
ROW_H = 0.74


def T(s, size=24, color=INK, weight=NORMAL, font=SANS, slant=NORMAL):
    return Text(s, font=font, font_size=size, color=color, weight=weight, slant=slant)


def M(tex, em=EM, color=INK):
    """TeX -> a Manim group of glyphs, typeset by MathJax (cached in tex/)."""
    out = HERE / "tex" / (hashlib.sha1(tex.encode()).hexdigest()[:16] + ".svg")
    if not out.exists():
        out.parent.mkdir(exist_ok=True)
        subprocess.run(["node", str(HERE / "tex2svg.mjs"), str(out), tex], check=True, cwd=HERE)
    vb = re.search(r'viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"', out.read_text()).groups()
    m = SVGMobject(str(out), stroke_width=0, fill_color=color, fill_opacity=1)
    m.set(height=float(vb[3]) / 1000 * em)
    return m


def nice_step(span):
    raw = span / 7
    mag = 10 ** math.floor(math.log10(raw))
    for k in (1, 2, 5, 10):
        if raw <= k * mag:
            return k * mag
    return 10 * mag


def fmt(v):
    if abs(v - round(v)) < 1e-9:
        return f"{int(round(v)):,}"
    return f"{v:g}"


class DesmosScene(Scene):
    """Subclasses set KICKER/TITLE and write script()."""
    KICKER = "DESMOS COURSE"
    TITLE = ""
    WIN = (-10, 10, -10, 10)

    def construct(self):
        self.rows = []
        self.color_i = 0
        self.cues = []
        self.build_chrome()
        self.script()
        self.wait(1.2)
        self.end_cue()
        (HERE / "media" / "cues").mkdir(parents=True, exist_ok=True)
        (HERE / "media" / "cues" / f"{type(self).__name__}.json").write_text(json.dumps(self.cues, ensure_ascii=False, indent=1), encoding="utf8")

    # ---------- captions (subtitle cues, not drawn) ----------
    def now(self):
        return self.renderer.time

    def end_cue(self):
        """Close the open caption, first holding the picture until it has been up long enough to read."""
        if self.cues and self.cues[-1]["end"] is None:
            c = self.cues[-1]
            # Long enough to read, and, in a video with a voice, long enough for the line to be spoken.
            need = max(1.5, len(c["text"]) * 0.052, c.pop("voice", 0) + 0.4) - (self.now() - c["start"])
            if need > 0.05:
                self.wait(need)
            c["end"] = round(self.now(), 2)

    VOICE = False  # True: each caption is also spoken (voice.py)

    def say(self, text, step=None, wait=None, spoken=None):
        """Start a caption. It stays up until the next one. `wait` holds the video so it can be read;
        by default it waits a little and lets the next animation play under it. `spoken`: how to read it aloud."""
        self.end_cue()
        cue = {"start": round(self.now(), 2), "end": None, "text": text, "step": step}
        if self.VOICE:
            import voice
            words = spoken or text
            path, secs = voice.line(f"Step {step}. {words}" if step else words)
            cue["voice"] = secs
            self.add_sound(str(path))
            # A held caption is held until it has been spoken too.
            if wait is not None:
                wait = max(wait, secs + 0.3)
        self.cues.append(cue)
        self.wait(wait if wait is not None else 0.4)

    def read(self, text, step=None, spoken=None):
        """A caption the viewer needs time to read before anything else happens."""
        self.say(text, step, wait=max(1.6, len(text) * 0.05), spoken=spoken)

    # ---------- frame ----------
    def build_chrome(self):
        k = T(self.KICKER, 18, GREEN, BOLD)
        t = T(self.TITLE, 30, INK, BOLD)
        head = VGroup(k, t).arrange(RIGHT, buff=0.3, aligned_edge=DOWN).to_corner(UL, buff=0.32)
        brand = T("StudyFox", 22, GREEN, BOLD).to_corner(UR, buff=0.36)
        lst = RoundedRectangle(corner_radius=0.12, width=LIST_X1 - LIST_X0, height=TOP - BOTTOM,
                               stroke_color=LINE, stroke_width=2, fill_color=WHITE, fill_opacity=1)
        lst.move_to([(LIST_X0 + LIST_X1) / 2, (TOP + BOTTOM) / 2, 0])
        gbox = RoundedRectangle(corner_radius=0.12, width=GRAPH_X1 - GRAPH_X0, height=TOP - BOTTOM,
                                stroke_color=LINE, stroke_width=2, fill_color=WHITE, fill_opacity=1)
        gbox.move_to([(GRAPH_X0 + GRAPH_X1) / 2, (TOP + BOTTOM) / 2, 0])
        self.list_box, self.graph_box = lst, gbox
        self.add(head, brand, lst, gbox)
        self.make_axes(self.WIN)

    def make_axes(self, win):
        x0, x1, y0, y1 = win
        self.win = win
        pad = 0.25
        W = GRAPH_X1 - GRAPH_X0 - 2 * pad
        H = TOP - BOTTOM - 2 * pad
        sx, sy = nice_step(x1 - x0), nice_step(y1 - y0)
        ox, oy = GRAPH_X0 + pad, BOTTOM + pad

        def to(x, y):
            return np.array([ox + (x - x0) / (x1 - x0) * W, oy + (y - y0) / (y1 - y0) * H, 0])
        self.to = to
        g = VGroup()
        xs = [i * sx for i in range(math.ceil(x0 / sx), math.floor(x1 / sx) + 1)]
        ys = [i * sy for i in range(math.ceil(y0 / sy), math.floor(y1 / sy) + 1)]
        for x in xs:
            g.add(Line(to(x, y0), to(x, y1), stroke_color=GRID, stroke_width=1.5))
        for y in ys:
            g.add(Line(to(x0, y), to(x1, y), stroke_color=GRID, stroke_width=1.5))
        ax_y = min(max(0, y0), y1)
        ax_x = min(max(0, x0), x1)
        g.add(Line(to(x0, ax_y), to(x1, ax_y), stroke_color="#8a948e", stroke_width=2.5))
        g.add(Line(to(ax_x, y0), to(ax_x, y1), stroke_color="#8a948e", stroke_width=2.5))
        for x in xs:
            if abs(x) > 1e-9:
                g.add(T(fmt(x).replace("-", "−"), 17, MUTED).next_to(to(x, ax_y), DOWN, buff=0.08))
        for y in ys:
            if abs(y) > 1e-9:
                g.add(T(fmt(y).replace("-", "−"), 17, MUTED).next_to(to(ax_x, y), LEFT, buff=0.08))
        self.add(g)
        self.grid = g

    # ---------- expression list ----------
    def next_row_y(self):
        y = TOP - 0.05
        for r in self.rows:
            y -= r["h"]
        return y

    def row_frame(self, h, color, n):
        y = self.next_row_y()
        tab = Rectangle(width=0.44, height=h, stroke_width=0, fill_color="#f2f4f3", fill_opacity=1)
        tab.move_to([LIST_X0 + 0.24, y - h / 2, 0])
        num = T(str(n), 13, MUTED).move_to([tab.get_center()[0], y - 0.16, 0])
        sep = Line([LIST_X0 + 0.02, y - h, 0], [LIST_X1 - 0.02, y - h, 0], stroke_color=LINE, stroke_width=1.5)
        parts = VGroup(tab, num, sep)
        if color:
            parts.add(Circle(radius=0.12, stroke_width=0, fill_color=color, fill_opacity=1)
                      .move_to([tab.get_center()[0], y - h / 2 + 0.05, 0]))
        return y, parts

    def type_math(self, m, speed=0.05):
        """Reveal glyphs left to right, like typing."""
        glyphs = sorted(m.submobjects, key=lambda g: g.get_left()[0])
        self.play(LaggedStart(*[FadeIn(g, run_time=0.12) for g in glyphs], lag_ratio=1.0),
                  run_time=max(0.4, len(glyphs) * speed))

    def type_line(self, tex, graph=None, result=None, colored=False, replace=None):
        """Type a line of math as a new expression (or over row `replace`). graph: a callable returning a
        Mobject to draw in the line's color. result: TeX Desmos shows under the line, like "=184"."""
        if replace is not None:
            return self.retype(replace, tex, result)
        col = COLORS[self.color_i % len(COLORS)] if (graph or colored) else None
        if col:
            self.color_i += 1
        h = ROW_H
        y, frame = self.row_frame(h, col, len(self.rows) + 1)
        m = M(tex)
        room = LIST_X1 - LIST_X0 - 0.8
        if m.width > room:
            m.scale_to_fit_width(room)
        m.move_to([LIST_X0 + 0.62, y - h / 2, 0], aligned_edge=LEFT)
        self.play(FadeIn(frame), run_time=0.2)
        self.type_math(m)
        row = {"h": h, "m": VGroup(frame, m), "text": m, "col": col, "y": y}
        self.rows.append(row)
        if graph:
            g = graph(col or COLORS[0])
            row["g"] = g
            self.play(Create(g), run_time=1.2)
        if result:
            self.show_result(row, result)
        return row

    def retype(self, row, tex, result=None):
        """Replace a row's line with a longer one (a list growing one sentence at a time)."""
        m = M(tex)
        room = LIST_X1 - LIST_X0 - 0.8
        if m.width > room:
            m.scale_to_fit_width(room)
        m.move_to(row["text"].get_left(), aligned_edge=LEFT)
        old = row["text"]
        self.play(FadeOut(old, run_time=0.2))
        row["m"].remove(old)
        self.type_math(m)
        row["text"] = m
        row["m"].add(m)
        if result:
            self.show_result(row, result)
        return row

    def show_result(self, row, tex):
        r = M(tex, em=0.36, color=MUTED)
        r.next_to(row["text"], DOWN, buff=0.1).align_to([LIST_X1 - 0.15, 0, 0], RIGHT)
        grow = r.height + 0.14
        row["h"] += grow
        sep = row["m"][0][2]
        self.play(sep.animate.shift(DOWN * grow), FadeIn(r, shift=UP * 0.05), run_time=0.4)
        row["m"].add(r)
        row["result"] = r

    def slider_row(self, name, vt, lo, hi):
        """The slider Desmos adds under a line with a new letter. Follows the ValueTracker vt."""
        h = ROW_H + 0.3
        y, frame = self.row_frame(h, None, len(self.rows) + 1)
        x_l = LIST_X0 + 0.62

        def label():
            v = f"{vt.get_value():.2f}".rstrip("0").rstrip(".").replace("-", "−")
            return VGroup(T(name, 26, INK, font=SERIF, slant=ITALIC), T(f"= {v}", 26, INK, font=SERIF)).arrange(RIGHT, buff=0.12).move_to([x_l, y - 0.28, 0], aligned_edge=LEFT)
        lab = always_redraw(label)
        track = Line([x_l + 0.1, y - 0.74, 0], [LIST_X1 - 0.4, y - 0.74, 0], stroke_color=LINE, stroke_width=4)
        lo_t = T(fmt(lo).replace("-", "−"), 13, MUTED).next_to(track, LEFT, buff=0.06)
        hi_t = T(fmt(hi), 13, MUTED).next_to(track, RIGHT, buff=0.06)
        knob = always_redraw(lambda: Dot(track.point_from_proportion(min(1, max(0, (vt.get_value() - lo) / (hi - lo)))), radius=0.11, color=GREEN))
        g = VGroup(frame, lab, track, lo_t, hi_t, knob)
        self.play(FadeIn(g), run_time=0.4)
        self.rows.append({"h": h, "m": g})
        return g

    def params_box(self, lines, title="PARAMETERS"):
        """The block Desmos shows under a ~ line. lines are TeX."""
        y = self.next_row_y()
        items = VGroup(T(title, 13, MUTED, BOLD), *[M(s, em=0.38) for s in lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.14)
        h = items.height + 0.3
        bg = Rectangle(width=LIST_X1 - LIST_X0 - 0.5, height=h, stroke_width=0, fill_color="#eef6f1", fill_opacity=1)
        bg.move_to([(LIST_X0 + 0.48 + LIST_X1) / 2, y - h / 2, 0])
        items.move_to(bg).align_to(bg, LEFT).shift(RIGHT * 0.15)
        self.play(FadeIn(VGroup(bg, items), shift=DOWN * 0.1), run_time=0.5)
        self.rows.append({"h": h + 0.05, "m": VGroup(bg, items)})
        return VGroup(bg, items)

    def update_params(self, box, lines):
        bg, items = box
        new = VGroup(T("PARAMETERS", 13, MUTED, BOLD), *[M(s, em=0.38) for s in lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.14)
        new.move_to(items, aligned_edge=UL)
        dh = new.height - items.height
        self.play(bg.animate.stretch_to_fit_height(bg.height + dh).shift(DOWN * dh / 2), FadeOut(items), FadeIn(new), run_time=0.5)
        box.remove(items)
        box.add(new)
        for r in self.rows:
            if r["m"] is box:
                r["h"] += dh

    def table(self, cols, xs, ys):
        n = len(xs) + 1
        ch = 0.38
        h = n * ch + 0.2
        y, frame = self.row_frame(h, None, len(self.rows) + 1)
        x_l = LIST_X0 + 0.78
        cw = 1.4
        cells = VGroup()
        for c, lab in enumerate(cols):
            hdr = Rectangle(width=cw, height=ch, stroke_color=LINE, stroke_width=1.5, fill_color="#f2f4f3", fill_opacity=1)
            hdr.move_to([x_l + cw / 2 + c * cw, y - 0.1 - ch / 2, 0])
            cells.add(hdr, M(lab, em=0.34).move_to(hdr))
            for i, v in enumerate(xs if c == 0 else ys):
                b = Rectangle(width=cw, height=ch, stroke_color=LINE, stroke_width=1.5).move_to(hdr.get_center() + DOWN * ch * (i + 1))
                cells.add(b, T(fmt(v).replace("-", "−"), 18, INK, font=SERIF).move_to(b))
        self.play(FadeIn(frame), run_time=0.2)
        self.play(LaggedStart(*[FadeIn(c) for c in cells], lag_ratio=0.03), run_time=1.2)
        self.rows.append({"h": h, "m": VGroup(frame, cells)})
        dots = VGroup(*[Circle(radius=0.07, stroke_color=INK, stroke_width=2.5, fill_color=WHITE, fill_opacity=1)
                        .move_to(self.to(a, b)) for a, b in zip(xs, ys)])
        self.play(LaggedStart(*[GrowFromCenter(d) for d in dots], lag_ratio=0.15), run_time=0.8)
        return dots

    # ---------- graph ----------
    def curve(self, f, color, x_range=None, width=4):
        x0, x1, y0, y1 = self.win
        a, b = x_range or (x0, x1)
        lo, hi = y0 - (y1 - y0) * 0.02, y1 + (y1 - y0) * 0.02
        pieces, cur = VGroup(), []
        N = 400
        for i in range(N + 1):
            x = a + (b - a) * i / N
            try:
                y = f(x)
                ok = y is not None and math.isfinite(y) and lo <= y <= hi
            except (ValueError, ZeroDivisionError, OverflowError):
                ok = False
            if ok:
                cur.append(self.to(x, y))
            elif cur:
                if len(cur) > 1:
                    pieces.add(VMobject(stroke_color=color, stroke_width=width).set_points_as_corners(cur))
                cur = []
        if len(cur) > 1:
            pieces.add(VMobject(stroke_color=color, stroke_width=width).set_points_as_corners(cur))
        return pieces

    def fn(self, f, **kw):
        return lambda col: self.curve(f, col, **kw)

    def vline(self, x):
        return lambda col: Line(self.to(x, self.win[2]), self.to(x, self.win[3]), stroke_color=col, stroke_width=4)

    def param(self, fx, fy, t0, t1):
        return lambda col: ParametricFunction(lambda t: self.to(fx(t), fy(t)), t_range=[t0, t1], stroke_color=col, stroke_width=4)

    def click_point(self, x, y, label, side=UR):
        """label is TeX, like (5,90)."""
        p = self.to(x, y)
        gray = Dot(p, radius=0.08, color="#8a948e")
        self.play(FadeIn(gray, scale=0.5), run_time=0.3)
        ring = Circle(radius=0.22, stroke_color=GREEN, stroke_width=3).move_to(p)
        self.play(Create(ring), run_time=0.3)
        lab = M(label, em=0.4)
        box = SurroundingRectangle(lab, buff=0.1, corner_radius=0.06, stroke_color=LINE, stroke_width=1.5, fill_color=WHITE, fill_opacity=1)
        tag = VGroup(box, lab).next_to(p, side, buff=0.12)
        if tag.get_right()[0] > GRAPH_X1 - 0.1:
            tag.next_to(p, UL, buff=0.12)
        if tag.get_left()[0] < GRAPH_X0 + 0.1:
            tag.next_to(p, UR, buff=0.12)
        dark = Dot(p, radius=0.09, color=INK)
        self.play(FadeOut(ring), FadeIn(dark), FadeIn(tag, shift=UP * 0.05), run_time=0.4)
        return VGroup(gray, dark, tag)

    def highlight(self, mob, color=GREEN):
        r = SurroundingRectangle(mob, buff=0.08, corner_radius=0.08, stroke_color=color, stroke_width=4)
        self.play(Create(r), run_time=0.4)
        return r

    # ---------- cards ----------
    def problem_card(self, tex_lines, caption, hold=3.2, spoken=None):
        """The problem, in math, on screen from the very first frame (no empty lead-in)."""
        k = T("THE PROBLEM", 18, GREEN, BOLD)
        body = VGroup(*[M(t, em=0.5) for t in tex_lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.22)
        g = VGroup(k, body).arrange(DOWN, aligned_edge=LEFT, buff=0.3)
        bg = RoundedRectangle(corner_radius=0.2, width=max(g.width + 1, 6), height=g.height + 0.9, fill_color=WHITE,
                              fill_opacity=1, stroke_color=LINE, stroke_width=2)
        card = VGroup(bg, g).move_to([0, 0.1, 0])
        g.move_to(bg)
        self.add(card)
        self.say(caption, wait=hold, spoken=spoken)
        self.play(FadeOut(card, scale=0.97), run_time=0.35)

    def note_card(self, title, tex_lines):
        """A card in the graph area (when the graph isn't used): a rule or trick, in math. Stays up."""
        k = T(title, 18, GREEN, BOLD)
        body = VGroup(*[M(t, em=0.5) for t in tex_lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.32)
        g = VGroup(k, body).arrange(DOWN, aligned_edge=LEFT, buff=0.3)
        bg = RoundedRectangle(corner_radius=0.2, width=g.width + 0.9, height=g.height + 0.8, fill_color="#fbf4e6",
                              fill_opacity=1, stroke_color="#efe2c4", stroke_width=2)
        card = VGroup(bg, g)
        g.move_to(bg)
        if card.width > GRAPH_X1 - GRAPH_X0 - 0.5:
            card.scale_to_fit_width(GRAPH_X1 - GRAPH_X0 - 0.5)
        card.move_to([(GRAPH_X0 + GRAPH_X1) / 2, 1.3, 0])
        self.play(FadeIn(card, shift=UP * 0.15), run_time=0.4)
        return card

    def answer_card(self, tex, note_tex=None):
        a = VGroup(T("Answer:", 36, WHITE, BOLD), M(tex, em=0.8, color=WHITE)).arrange(RIGHT, buff=0.25)
        parts = [a] + ([M(note_tex, em=0.45, color=WHITE)] if note_tex else [])
        g = VGroup(*parts).arrange(DOWN, buff=0.25)
        bg = RoundedRectangle(corner_radius=0.2, width=max(g.width + 1, 5), height=g.height + 0.8,
                              fill_color=GREEN, fill_opacity=1, stroke_width=0)
        card = VGroup(bg, g).move_to([GRAPH_X0 + (GRAPH_X1 - GRAPH_X0) / 2, -1.7, 0])
        g.move_to(bg)
        self.play(FadeIn(card, shift=UP * 0.2), run_time=0.5)
        self.wait(2.2)
