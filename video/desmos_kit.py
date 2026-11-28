"""Drawing kit for the StudyFox Desmos videos: a Desmos-style screen (expression list on the left, graph on
the right, caption along the bottom) that a scene drives step by step. No LaTeX needed: math is plain text
with Unicode (x², √, ₁)."""
import math
from manim import *

GREEN = "#1f6b47"
INK = "#111613"
MUTED = "#5d6b63"
LINE = "#d9dfdb"
GRID = "#eef1ef"
PAGE = "#f5f5f7"
COLORS = ["#c74440", "#2d70b3", "#388c46", "#6042a6", "#000000", "#fa7e19"]  # Desmos's own line colors
SANS = "Segoe UI"
MONO = "Consolas"

config.background_color = PAGE

# Layout (frame is 14.22 x 8)
LIST_X0, LIST_X1 = -6.95, -2.55
GRAPH_X0, GRAPH_X1 = -2.35, 6.95
TOP, BOTTOM = 2.95, -2.75
ROW_H = 0.7


def T(s, size=24, color=INK, weight=NORMAL, font=SANS):
    return Text(s, font=font, font_size=size, color=color, weight=weight)


def nice_step(span):
    raw = span / 7
    mag = 10 ** math.floor(math.log10(raw))
    for m in (1, 2, 5, 10):
        if raw <= m * mag:
            return m * mag
    return 10 * mag


def fmt(v):
    if abs(v - round(v)) < 1e-9:
        return f"{int(round(v)):,}".replace(",", ",")
    return f"{v:g}"


class DesmosScene(Scene):
    """Subclasses set KICKER/TITLE and write script()."""
    KICKER = "DESMOS COURSE"
    TITLE = ""
    WIN = (-10, 10, -10, 10)

    def construct(self):
        self.rows = []
        self.color_i = 0
        self.caption_m = None
        self.build_chrome()
        self.script()
        self.wait(1.5)

    # ---------- frame ----------
    def build_chrome(self):
        k = T(self.KICKER, 18, GREEN, BOLD)
        t = T(self.TITLE, 30, INK, BOLD)
        head = VGroup(k, t).arrange(RIGHT, buff=0.3, aligned_edge=DOWN).to_corner(UL, buff=0.35)
        brand = T("StudyFox", 22, GREEN, BOLD).to_corner(UR, buff=0.38)
        lst = RoundedRectangle(corner_radius=0.12, width=LIST_X1 - LIST_X0, height=TOP - BOTTOM,
                               stroke_color=LINE, stroke_width=2, fill_color=WHITE, fill_opacity=1)
        lst.move_to([(LIST_X0 + LIST_X1) / 2, (TOP + BOTTOM) / 2, 0])
        gbox = RoundedRectangle(corner_radius=0.12, width=GRAPH_X1 - GRAPH_X0, height=TOP - BOTTOM,
                                stroke_color=LINE, stroke_width=2, fill_color=WHITE, fill_opacity=1)
        gbox.move_to([(GRAPH_X0 + GRAPH_X1) / 2, (TOP + BOTTOM) / 2, 0])
        self.list_box, self.graph_box = lst, gbox
        self.add(head, brand, lst, gbox)
        self.make_axes(self.WIN)

    def make_axes(self, win, animate=False):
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
                g.add(T(fmt(x), 17, MUTED).next_to(to(x, ax_y), DOWN, buff=0.08))
        for y in ys:
            if abs(y) > 1e-9:
                g.add(T(fmt(y), 17, MUTED).next_to(to(ax_x, y), LEFT, buff=0.08))
        if animate:
            self.play(FadeOut(self.grid), FadeIn(g), run_time=0.8)
        else:
            self.add(g)
        self.grid = g

    def caption(self, text, wait=None):
        c = T(text, 24, INK)
        if c.width > 13.2:
            c.scale_to_fit_width(13.2)
        c.move_to([0, -3.45, 0])
        if self.caption_m is None:
            self.play(FadeIn(c, shift=UP * 0.1), run_time=0.4)
        else:
            self.play(FadeOut(self.caption_m, run_time=0.25), FadeIn(c, run_time=0.4))
        self.caption_m = c
        self.wait(wait if wait is not None else max(1.6, len(text) * 0.055))

    # ---------- expression list ----------
    def next_row_y(self):
        y = TOP - 0.05
        for r in self.rows:
            y -= r["h"]
        return y

    def row_frame(self, h, color, n):
        y = self.next_row_y()
        tab = Rectangle(width=0.42, height=h, stroke_width=0, fill_color="#f2f4f3", fill_opacity=1)
        tab.move_to([LIST_X0 + 0.21 + 0.02, y - h / 2, 0])
        num = T(str(n), 13, MUTED).move_to([tab.get_center()[0], y - 0.17, 0])
        sep = Line([LIST_X0 + 0.02, y - h, 0], [LIST_X1 - 0.02, y - h, 0], stroke_color=LINE, stroke_width=1.5)
        parts = VGroup(tab, num, sep)
        if color:
            parts.add(Circle(radius=0.11, stroke_width=0, fill_color=color, fill_opacity=1)
                      .move_to([tab.get_center()[0], y - h / 2 + 0.06, 0]))
        return y, parts

    def type_line(self, text, graph=None, result=None, color=True, speed=0.07, colored=False):
        """Type `text` as a new expression. graph: a callable returning a Mobject to draw in the line's color.
        result: text Desmos shows to the right of the line (like "= 258")."""
        col = COLORS[self.color_i % len(COLORS)] if (color and (graph or colored)) else None
        if col:
            self.color_i += 1
        h = ROW_H
        y, frame = self.row_frame(h, col, len(self.rows) + 1)
        m = T(text, 26, INK)
        if m.width > LIST_X1 - LIST_X0 - 0.75:
            m.scale_to_fit_width(LIST_X1 - LIST_X0 - 0.75)
        m.move_to([LIST_X0 + 0.58, y - h / 2, 0], aligned_edge=LEFT)
        cursor = Line(UP * 0.17, DOWN * 0.17, stroke_color=INK, stroke_width=2).next_to(m[0], LEFT, buff=0.02)
        self.play(FadeIn(frame), FadeIn(cursor), run_time=0.3)
        self.play(AddTextLetterByLetter(m, time_per_char=speed), run_time=max(0.5, len(text) * speed))
        self.remove(cursor)
        row = {"h": h, "m": VGroup(frame, m), "text": m, "col": col}
        self.rows.append(row)
        anims = []
        if graph:
            g = graph(col or COLORS[0])
            row["g"] = g
            self.play(Create(g), run_time=1.4)
        if result:
            self.show_result(row, result)
        return row

    def show_result(self, row, result):
        r = T(result, 22, MUTED)
        r.next_to(row["text"], DOWN, buff=0.06).align_to([LIST_X1 - 0.15, 0, 0], RIGHT)
        row["h"] += 0.32
        sep = row["m"][0][2]
        self.play(sep.animate.shift(DOWN * 0.32), FadeIn(r, shift=UP * 0.05), run_time=0.5)
        row["m"].add(r)
        row["result"] = r

    def slider_row(self, name, vt, lo, hi):
        """The slider Desmos adds under a line with a new letter. Follows the ValueTracker vt."""
        h = ROW_H + 0.3
        y, frame = self.row_frame(h, None, len(self.rows) + 1)
        x_l = LIST_X0 + 0.58
        lab = always_redraw(lambda: T(f"{name} = {vt.get_value():.2f}".rstrip("0").rstrip(".").replace("-", "−"), 24, INK)
                            .move_to([x_l, y - 0.27, 0], aligned_edge=LEFT))
        track = Line([x_l + 0.1, y - 0.72, 0], [LIST_X1 - 0.35, y - 0.72, 0], stroke_color=LINE, stroke_width=4)
        lo_t = T(fmt(lo), 13, MUTED).next_to(track, LEFT, buff=0.06)
        hi_t = T(fmt(hi), 13, MUTED).next_to(track, RIGHT, buff=0.06)
        knob = always_redraw(lambda: Dot(track.point_from_proportion(min(1, max(0, (vt.get_value() - lo) / (hi - lo)))),
                                         radius=0.11, color=GREEN))
        g = VGroup(frame, lab, track, lo_t, hi_t, knob)
        self.play(FadeIn(g), run_time=0.5)
        self.rows.append({"h": h, "m": g})
        return g

    def params_box(self, lines, title="PARAMETERS"):
        """The block Desmos shows under a ~ line."""
        y = self.next_row_y()
        items = VGroup(T(title, 13, MUTED, BOLD), *[T(s, 22, INK) for s in lines]).arrange(DOWN, aligned_edge=LEFT, buff=0.1)
        h = items.height + 0.3
        bg = Rectangle(width=LIST_X1 - LIST_X0 - 0.5, height=h, stroke_width=0, fill_color="#eef6f1", fill_opacity=1)
        bg.move_to([(LIST_X0 + 0.46 + LIST_X1) / 2, y - h / 2, 0])
        items.move_to(bg).align_to(bg, LEFT).shift(RIGHT * 0.15)
        self.play(FadeIn(VGroup(bg, items), shift=DOWN * 0.1), run_time=0.6)
        self.rows.append({"h": h + 0.05, "m": VGroup(bg, items)})
        return VGroup(bg, items)

    def table(self, cols, xs, ys):
        y = self.next_row_y()
        n = len(xs) + 1
        ch = 0.36
        h = n * ch + 0.2
        y, frame = self.row_frame(h, None, len(self.rows) + 1)
        x_l = LIST_X0 + 0.75
        cw = 1.4
        cells = VGroup()
        for c, lab in enumerate(cols):
            hdr = Rectangle(width=cw, height=ch, stroke_color=LINE, stroke_width=1.5, fill_color="#f2f4f3", fill_opacity=1)
            hdr.move_to([x_l + cw / 2 + c * cw, y - 0.1 - ch / 2, 0])
            cells.add(hdr, T(lab, 18, INK).move_to(hdr))
            for i, v in enumerate(xs if c == 0 else ys):
                b = Rectangle(width=cw, height=ch, stroke_color=LINE, stroke_width=1.5).move_to(hdr.get_center() + DOWN * ch * (i + 1))
                cells.add(b, T(fmt(v), 18, INK).move_to(b))
        self.play(FadeIn(frame), run_time=0.3)
        self.play(LaggedStart(*[FadeIn(c) for c in cells], lag_ratio=0.03), run_time=1.6)
        self.rows.append({"h": h, "m": VGroup(frame, cells)})
        dots = VGroup(*[Circle(radius=0.07, stroke_color=INK, stroke_width=2.5, fill_color=WHITE, fill_opacity=1)
                        .move_to(self.to(a, b)) for a, b in zip(xs, ys)])
        self.play(LaggedStart(*[GrowFromCenter(d) for d in dots], lag_ratio=0.15), run_time=1)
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
        p = self.to(x, y)
        gray = Dot(p, radius=0.08, color="#8a948e")
        self.play(FadeIn(gray, scale=0.5), run_time=0.4)
        ring = Circle(radius=0.22, stroke_color=GREEN, stroke_width=3).move_to(p)
        self.play(Create(ring), run_time=0.4)
        lab = T(label, 22, INK, BOLD)
        box = SurroundingRectangle(lab, buff=0.09, corner_radius=0.06, stroke_color=LINE, stroke_width=1.5,
                                   fill_color=WHITE, fill_opacity=1)
        tag = VGroup(box, lab).next_to(p, side, buff=0.12)
        if tag.get_right()[0] > GRAPH_X1 - 0.1:
            tag.next_to(p, UL, buff=0.12)
        dark = Dot(p, radius=0.09, color=INK)
        self.play(FadeOut(ring), FadeIn(dark), FadeIn(tag, shift=UP * 0.05), run_time=0.5)
        return VGroup(gray, dark, tag)

    def highlight(self, mob, color=GREEN):
        r = SurroundingRectangle(mob, buff=0.08, corner_radius=0.08, stroke_color=color, stroke_width=4)
        self.play(Create(r), run_time=0.5)
        return r

    # ---------- cards ----------
    def problem_card(self, text, wait=4.5):
        k = T("THE PROBLEM", 18, GREEN, BOLD)
        p = Paragraph(*wrap(text, 52), font=SANS, font_size=30, color=INK, line_spacing=0.9, alignment="left")
        g = VGroup(k, p).arrange(DOWN, aligned_edge=LEFT, buff=0.3)
        bg = RoundedRectangle(corner_radius=0.2, width=g.width + 1, height=g.height + 0.9, fill_color=WHITE,
                              fill_opacity=1, stroke_color=LINE, stroke_width=2)
        card = VGroup(bg, g).move_to(ORIGIN)
        g.move_to(bg)
        self.play(FadeIn(card, scale=0.97), run_time=0.6)
        self.wait(wait)
        self.play(FadeOut(card, scale=0.97), run_time=0.5)

    def answer_card(self, answer, note=""):
        a = T(f"Answer: {answer}", 40, WHITE, BOLD)
        parts = [a] + ([T(note, 24, WHITE)] if note else [])
        g = VGroup(*parts).arrange(DOWN, buff=0.2)
        bg = RoundedRectangle(corner_radius=0.2, width=max(g.width + 1, 6), height=g.height + 0.8,
                              fill_color=GREEN, fill_opacity=1, stroke_width=0)
        card = VGroup(bg, g).move_to([GRAPH_X0 + (GRAPH_X1 - GRAPH_X0) / 2, 0.2, 0])
        g.move_to(bg)
        self.play(FadeIn(card, shift=UP * 0.2), run_time=0.6)
        self.wait(2.5)


def wrap(text, n):
    words, lines, cur = text.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > n and cur:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur:
        lines.append(cur)
    return lines
