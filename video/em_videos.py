"""StudyFox AP Physics C: E&M videos (silent, with subtitles): the eight ideas behind Units 8-10.

Same caption system as the Desmos videos: each self.say line becomes a subtitle in every language in
captions/em/. Nothing is written into the picture except symbols and numbers, so one video fits every language.
The pictures are computed from the physics (forces, field lines, motion), not drawn by eye.

Render:   .venv/Scripts/python render.py --em                 (all -> assets/em/<scene>.mp4)
Preview:  .venv/Scripts/manim -ql em_videos.py Superposition
"""
import json
from functools import lru_cache
import numpy as np
from desmos_kit import *

RED, BLUE, PURPLE, ORANGE, SLATE, TAN = "#c9372c", "#3f68d6", "#7238e0", "#d9730d", "#64708a", "#ead3ab"
ORDER = ["Superposition", "Gauss", "ArcField", "Slopes", "Energy", "Induction", "Dielectric", "Battery"]
K = 8.99e9


@lru_cache(None)
def _txt(s, size, color, weight):
    return T(s, size, color, weight)


def txt(s, size=36, color=INK, weight=BOLD, at=None):
    """Text, cached so numbers can change on every frame."""
    m = _txt(s, size, color, weight).copy()
    return m.move_to(at) if at is not None else m


def mt(tex, at=None, em=0.66, color=INK, left=False):
    m = M(tex, em, color)
    if at is not None:
        m.move_to(at, aligned_edge=LEFT if left else ORIGIN)
    return m


def P(x, y):
    return np.array([float(x), float(y), 0.0])


def charge(sign, at, r=0.34, color=None):
    c = Circle(radius=r, stroke_width=0, fill_color=color or (RED if sign == "+" else BLUE), fill_opacity=1)
    bar = lambda a: Line(LEFT * r * 0.5, RIGHT * r * 0.5, stroke_color=WHITE, stroke_width=max(2.5, 14 * r)).rotate(a)
    g = VGroup(c, bar(0))
    if sign == "+":
        g.add(bar(PI / 2))
    return g.move_to(at)


def vec(a, b, color=PURPLE, w=7, tip=0.3):
    """An arrow from a to b that stays readable when it's short."""
    a, b = np.array(a, float), np.array(b, float)
    L = np.linalg.norm(b - a)
    if L < 0.04:
        return VGroup()
    u, t = (b - a) / L, min(tip, L * 0.6)
    n = np.array([-u[1], u[0], 0]) * t * 0.45
    return VGroup(Line(a, b - u * t * 0.8, stroke_color=color, stroke_width=w),
                  Polygon(b, b - u * t + n, b - u * t - n, stroke_width=0, fill_color=color, fill_opacity=1))


def dashed(a, b, color=SLATE, w=3):
    return DashedLine(a, b, dash_length=0.12, stroke_color=color, stroke_width=w)


class EMScene(Scene):
    def construct(self):
        self.cues = []
        self.add(RoundedRectangle(corner_radius=0.2, width=13.9, height=7.68, stroke_color=LINE, stroke_width=2, fill_color=WHITE, fill_opacity=1))
        self.add(T("StudyFox", 18, "#9aa69f", BOLD).move_to(P(6.2, -3.58)))
        self.script()
        self.wait(1.5)
        self.end_cue()
        (HERE / "media" / "cues").mkdir(parents=True, exist_ok=True)
        (HERE / "media" / "cues" / f"{type(self).__name__}.json").write_text(json.dumps(self.cues, ensure_ascii=False, indent=1), encoding="utf8")

    now = DesmosScene.now

    def end_cue(self):
        """Hold the picture until the open caption has been up long enough to read it and look at the picture."""
        if self.cues and self.cues[-1]["end"] is None:
            c = self.cues[-1]
            # Long enough to read, and, in a video with a voice, long enough for the line to be spoken.
            need = max(2.6, 1.6 + len(c["text"]) * 0.06, c.pop("voice", 0) + 0.4) - (self.now() - c["start"])
            if need > 0.05:
                self.wait(need)
            c["end"] = round(self.now(), 2)

    VOICE = False  # True: each line is also spoken (voice.py)

    def say(self, text, spoken=None):
        """A subtitle line. `spoken` is how to read it aloud when the text has symbols, like "p/100"."""
        self.end_cue()
        cue = {"start": round(self.now(), 2), "end": None, "text": text, "step": None}
        if self.VOICE:
            import voice
            path, cue["voice"] = voice.line(spoken or text)
            self.add_sound(str(path))
        self.cues.append(cue)
        self.wait(0.5)


# ---------------------------------------------------------------- Unit 8
class Superposition(EMScene):
    # q = +2.0 uC in the middle; +1.5 uC to the left and +2.0 uC below, each 0.30 m away.
    F1 = K * 2.0e-6 * 1.5e-6 / 0.30 ** 2
    F2 = K * 2.0e-6 * 2.0e-6 / 0.30 ** 2

    def script(self):
        f1, f2 = self.F1, self.F2
        assert round(f1, 2) == 0.30 and round(f2, 2) == 0.40 and round(math.hypot(f1, f2), 2) == 0.50
        S = 5.4  # units per newton
        O, A, B = P(-1.9, 0), P(-5.3, 0), P(-1.9, -3.0)
        q, a, b = charge("+", O, 0.4), charge("+", A, 0.4), charge("+", B, 0.4)
        d1, d2 = dashed(A, O), dashed(B, O)
        q.set_z_index(5)
        val = lambda n, v, at: mt(n + "=" + v + r"\,\mu\text{C}", at, 0.5)
        la, lb, lq = val("q_1", "+1.5", A + P(-0.05, 0.8)), val("q_2", "+2.0", B + LEFT * 2.1), val("q", "+2.0", O + P(1.7, -0.6))
        r1, r2 = mt(r"0.30\,\text{m}", P(-3.6, -0.4), 0.5, SLATE), mt(r"0.30\,\text{m}", P(-1.1, -1.6), 0.5, SLATE)
        self.say("Two charges push on the middle charge at the same time. What's the total force on it?")
        self.play(FadeIn(d1, d2, r1, r2), *[GrowFromCenter(x) for x in (q, a, b)], FadeIn(la, lb, lq))
        self.say("Take one charge at a time. Pretend the other one isn't there.")
        self.play(*[x.animate.set_opacity(0.12) for x in (b, lb, d2, r2)])
        self.say("Both of these are positive, and like charges repel. So the left charge pushes right.")
        v1 = vec(O, O + RIGHT * f1 * S, RED)
        self.play(FadeIn(v1, shift=RIGHT * 0.3))
        self.say("Coulomb's law gives the size of the push: 0.30 newtons.")
        e1 = mt(r"F_1=\frac{kq_1q}{r^2}=0.30\,\text{N}", P(1.5, 2.6), 0.58, RED, True)
        self.play(FadeIn(e1, shift=UP * 0.2))
        self.say("Now the bottom charge, alone. It pushes up with 0.40 newtons. The other charge doesn't change that.")
        self.play(*[x.animate.set_opacity(0.12) for x in (a, la, d1, r1, v1)], *[x.animate.set_opacity(1) for x in (b, lb, r2)], d2.animate.set_stroke(opacity=1))
        v2 = vec(O, O + UP * f2 * S, BLUE)
        e2 = mt(r"F_2=\frac{kq_2q}{r^2}=0.40\,\text{N}", P(1.5, 1.2), 0.58, BLUE, True)
        self.play(FadeIn(v2, shift=UP * 0.3), FadeIn(e2, shift=UP * 0.2))
        self.say("Add the arrows, not the numbers. Slide the second arrow so it starts where the first one ends.")
        self.play(*[x.animate.set_opacity(1) for x in (a, la, r1, v1)], d1.animate.set_stroke(opacity=1))
        self.play(v2.animate.shift(RIGHT * f1 * S), run_time=1.6)
        self.say("The total runs from the start to the end. It's the long side of a right triangle: 0.50 newtons, not 0.70.")
        net = vec(O, O + P(f1 * S, f2 * S), PURPLE, 10, 0.38)
        e3 = mt(r"F=\sqrt{0.30^2+0.40^2}", P(1.5, -0.3), 0.58, PURPLE, True)
        e4 = mt(r"F=0.50\,\text{N}", P(1.5, -1.5), 0.75, PURPLE, True)
        self.play(FadeIn(net), FadeIn(e3))
        self.play(FadeIn(e4))
        self.say("Make the left charge negative. Now it pulls, so its arrow flips. The total has the same size but leans left.")
        a2, la2 = charge("-", A, 0.4), val("q_1", "-1.5", A + P(-0.05, 0.8))
        self.play(FadeOut(a, la), FadeIn(a2, la2))
        self.play(Transform(v1, vec(O, O + LEFT * f1 * S, RED)), v2.animate.shift(LEFT * 2 * f1 * S),
                  Transform(net, vec(O, O + P(-f1 * S, f2 * S), PURPLE, 10, 0.38)), run_time=1.6)
        self.say("Find each force alone. Then add the arrows. That's called superposition.")
        self.play(Indicate(e4, color=PURPLE, scale_factor=1.12))


def e_field(cs, p):
    """Field of point charges [(q, x, y)] (3D point-charge field, seen in the plane that holds the charges)."""
    ex = ey = 0
    for q, x, y in cs:
        dx, dy = p[0] - x, p[1] - y
        r3 = max(1e-6, (dx * dx + dy * dy) ** 1.5)
        ex, ey = ex + q * dx / r3, ey + q * dy / r3
    return np.array([ex, ey])


def trace(cs, x, y, box, stop=0.3, h0=0.02, n=3000):
    pts = [np.array([x, y], float)]
    for _ in range(n):
        p = pts[-1]
        h = h0 * (1 + np.linalg.norm(p - pts[0]) / 2)  # bigger steps far away
        u = e_field(cs, p)
        u /= np.linalg.norm(u)
        v = e_field(cs, p + u * h / 2)
        pts.append(p + h * v / np.linalg.norm(v))
        p = pts[-1]
        if not (box[0] < p[0] < box[1] and box[2] < p[1] < box[3]) or any(q < 0 and math.hypot(p[0] - a, p[1] - b) < stop for q, a, b in cs):
            break
    return np.array(pts)


class Gauss(EMScene):
    BOX = (-6.7, 2.5, -3.6, 3.6)

    def ray(self, x, y, t, r0=0.36):
        c, s = math.cos(t), math.sin(t)
        lim = [((self.BOX[1] if c > 0 else self.BOX[0]) - x) / c if abs(c) > 1e-9 else 99, ((self.BOX[3] if s > 0 else self.BOX[2]) - y) / s if abs(s) > 1e-9 else 99]
        return np.array([[x + r * c, y + r * s] for r in np.linspace(r0, max(r0 + 0.1, min(lim)), 160)])

    def rad(self, t):
        """The bubble's edge at angle t: a circle that morphs into a lumpy shape."""
        s = self.shape.get_value()
        return self.size.get_value() * (1 + s * (0.20 * math.cos(2 * t + 0.5) + 0.13 * math.cos(3 * t) + 0.05 * math.sin(5 * t)))

    def crossings(self, line):
        """Where a field line goes out of (+) or into (-) the bubble."""
        cx, cy = self.c
        ins = [math.hypot(x - cx, y - cy) < self.rad(math.atan2(y - cy, x - cx)) for x, y in line]
        return [(line[i], 1 if ins[i - 1] else -1) for i in range(1, len(line)) if ins[i] != ins[i - 1]]

    def draw(self):
        g = VGroup()
        cx, cy = self.c
        pts = [P(cx + self.rad(t) * math.cos(t), cy + self.rad(t) * math.sin(t)) for t in np.linspace(0, TAU, 90)]
        g.add(Polygon(*pts[:-1], stroke_color=GREEN, stroke_width=5, fill_color=GREEN, fill_opacity=0.10))
        dots, out, inn = VGroup(), 0, 0
        for line in self.lines():
            g.add(VMobject(stroke_color=SLATE, stroke_width=3).set_points_as_corners([P(*p) for p in line[::4]]))
            m = min(len(line) - 2, 30)
            g.add(vec(P(*line[m]), P(*(line[m] + (line[m + 1] - line[m]) / np.linalg.norm(line[m + 1] - line[m]) * 0.26)), SLATE, 3, 0.26))
            for p, d in self.crossings(line):
                dots.add(Dot(P(*p), radius=0.12, color=GREEN if d > 0 else ORANGE))
                out, inn = out + (d > 0), inn + (d < 0)
        self.count = (out, inn)
        y = 2.3
        g.add(dots, Dot(P(3.0, y), radius=0.15, color=GREEN), txt(str(out), 44, GREEN, at=P(3.62, y)), txt("−", 44, at=P(4.42, y)),
              Dot(P(4.95, y), radius=0.15, color=ORANGE), txt(str(inn), 44, ORANGE, at=P(5.45, y)), txt("=", 44, at=P(4.0, y - 1)), txt(str(out - inn), 60, at=P(4.95, y - 1)))
        return g

    def script(self):
        self.c = (-2.1, 0)
        self.size, self.shape, self.x = ValueTracker(1.1), ValueTracker(0), ValueTracker(-2.1)
        self.lines = lambda: [self.ray(self.x.get_value(), 0, i * PI / 6) for i in range(12)]
        pic = always_redraw(self.draw)
        q = always_redraw(lambda: charge("+", P(self.x.get_value(), 0), 0.36))
        self.say("Draw an imaginary bubble around a positive charge. Count the field lines that go out: 12.")
        self.play(FadeIn(pic), FadeIn(q))
        assert self.count == (12, 0)
        self.say("Make the bubble bigger. The field is weaker out there, but the bubble has more area. Still 12 lines.")
        self.play(self.size.animate.set_value(2.6), run_time=2.4)
        assert self.count == (12, 0)
        self.say("Change its shape. Every line still has to get out somewhere. Still 12.")
        self.play(self.shape.animate.set_value(1), run_time=2.4)
        assert self.count == (12, 0)
        self.say("Now move the charge outside. Every line that goes into the bubble also comes out, so the net count is zero.")
        self.play(self.shape.animate.set_value(0), self.size.animate.set_value(1.8), run_time=1)
        self.play(self.x.animate.set_value(-5.0), run_time=2.4)
        assert self.count[0] == self.count[1] > 0
        self.say("The field at the bubble isn't zero. Lines pass right through it. Only the net count is zero.")
        ring = Circle(radius=1.8, stroke_color=GREEN, stroke_width=6).move_to(P(-2.1, 0))
        self.play(Indicate(ring, color=GREEN, scale_factor=1.06))
        self.remove(ring)
        # Equal and opposite charges inside
        self.say("Put a positive and an equal negative charge inside. Lines that get out bend around and come back in. Net: zero.")
        cs = [(1, -2.8, 0), (-1, -1.4, 0)]
        dip = [trace(cs, -2.8 + 0.36 * math.cos(t), 0.36 * math.sin(t), (-9999, 9999, -9999, 9999), stop=0.36, n=9000) for t in [(i + 0.5) * PI / 6 for i in range(12)]]
        self.play(FadeOut(pic, q), run_time=0.5)
        self.size.set_value(1.9)
        keep = []
        for l in dip:  # cut what is outside the stage, but count crossings on the whole line first
            inside = [self.BOX[0] < x < self.BOX[1] and self.BOX[2] < y < self.BOX[3] for x, y in l]
            run = []
            for p, k in zip(l, inside):
                if k:
                    run.append(p)
                elif len(run) > 8:
                    keep.append(np.array(run))
                    run = []
                else:
                    run = []
            if len(run) > 8:
                keep.append(np.array(run))
        self.lines = lambda: keep
        pic2 = self.draw()
        assert self.count[0] == self.count[1] > 0, self.count
        qs = VGroup(charge("+", P(-2.8, 0), 0.36), charge("-", P(-1.4, 0), 0.36))
        self.play(FadeIn(pic2, qs))
        self.say("This is Gauss's law. The net flux out of a closed surface depends only on the net charge inside.")
        law = mt(r"\Phi=\frac{Q_{enc}}{\varepsilon_0}", P(4.6, -1.0), 0.95, GREEN)
        self.play(FadeIn(law, shift=UP * 0.2))
        self.say("So twice the charge inside gives twice the flux: 24 lines instead of 12.")
        self.play(FadeOut(pic2, qs), run_time=0.5)
        self.lines = lambda: [self.ray(-2.1, 0, (i + 0.5) * PI / 12) for i in range(24)]
        pic3 = self.draw()
        assert self.count == (24, 0)
        self.play(FadeIn(pic3, charge("+", P(-2.1, 0), 0.42)), FadeIn(mt("Q_{enc}=+2q", P(4.6, -2.5), 0.75, RED)))


class ArcField(EMScene):
    def script(self):
        O, R = P(-2.9, -0.8), 3.5
        at = lambda t: O + R * P(math.cos(t), math.sin(t))
        arc = Arc_(R, O, RED)
        dot, lab = Dot(O, radius=0.11, color=INK), mt("P", O + LEFT * 0.5 + DOWN * 0.05)
        signs = VGroup(*[txt("+", 34, RED, at=O + (R + 0.38) * P(math.cos(t), math.sin(t))) for t in np.linspace(0.12, PI - 0.12, 9)])
        self.say("Charge is spread evenly along a half circle. Which way does the field point at its center, P?")
        self.play(Create(arc), FadeIn(signs), FadeIn(dot, lab))
        L = 2.3
        t1 = 40 * DEGREES
        piece = lambda t, c=ORANGE: Arc(radius=R, start_angle=t - 0.06, angle=0.12, arc_center=O, stroke_color=c, stroke_width=24)
        fld = lambda t, l=L, c=ORANGE: vec(O, O - l * P(math.cos(t), math.sin(t)), c)
        p1, p2 = piece(t1), piece(PI - t1, PURPLE)
        s1, s2 = dashed(at(t1), O, ORANGE), dashed(at(PI - t1), O, PURPLE)
        a1, a2 = fld(t1), fld(PI - t1, c=PURPLE)
        self.say("Take one tiny piece. It's positive, so its field at P points straight away from it.")
        self.play(FadeIn(p1), Create(s1))
        self.play(FadeIn(a1))
        self.say("Now the matching piece on the other side. It's the same distance away, so its field is the same size.")
        self.play(FadeIn(p2), Create(s2), lab.animate.move_to(O + UP * 0.55))
        self.play(FadeIn(a2))
        self.say("Split each arrow into two parts. The sideways parts are equal and opposite, so they cancel.")
        c, s = L * math.cos(t1), L * math.sin(t1)
        h1, h2 = vec(O, O + LEFT * c, ORANGE, 5), vec(O, O + RIGHT * c, PURPLE, 5)
        g1, g2 = dashed(O + LEFT * c, O + P(-c, -s), ORANGE), dashed(O + RIGHT * c, O + P(c, -s), PURPLE)
        self.play(a1.animate.set_opacity(0.3), a2.animate.set_opacity(0.3), FadeIn(h1, h2, g1, g2))
        self.wait(1.8)
        self.play(FadeOut(h1, h2, g1, g2), run_time=1.2)
        self.say("The downward parts point the same way, so they add.")
        v1 = vec(O, O + DOWN * s, ORANGE, 8)
        X, top = 4.6, 2.9
        axis = dashed(P(X, top), P(X, top - 2 * s), LINE)
        w1, w2 = vec(P(X, top), P(X, top - s), ORANGE, 8), vec(P(X, top - s), P(X, top - 2 * s), PURPLE, 8)
        self.play(FadeIn(v1))
        self.play(FadeIn(axis), FadeIn(w1), FadeIn(w2))
        self.say("Do this for every pair around the arc. Placed end to end, the arrows zigzag, but only the downward part is left.")
        self.play(FadeOut(p1, p2, s1, s2, a1, a2, v1, axis, w1, w2), run_time=0.5)
        N, l = 8, 0.36
        cur = P(X, top)
        chain, prev = VGroup(), None
        for i in range(N):
            t = (i + 0.5) * (PI / 2) / N
            q1, q2 = piece(t), piece(PI - t, PURPLE)
            f1, f2 = fld(t), fld(PI - t, c=PURPLE)
            m = cur - l * P(math.cos(t), math.sin(t))
            e = m - l * P(-math.cos(t), math.sin(t))
            z = VGroup(vec(cur, m, ORANGE, 5, 0.18), vec(m, e, PURPLE, 5, 0.18))
            cur = e
            chain.add(z)
            now = VGroup(q1, q2, f1, f2)
            self.play(FadeIn(now), FadeIn(z), *([FadeOut(prev)] if prev else []), run_time=0.6)
            prev = now
        assert abs(cur[0] - X) < 1e-9
        big = mt("E", P(X + 1.3, (top + cur[1]) / 2), 0.75, GREEN)
        total = vec(P(X + 0.75, top), P(X + 0.75, cur[1]), GREEN, 11, 0.4)
        self.play(FadeOut(prev), FadeIn(total), FadeIn(big))
        self.say("Pieces near the top point almost straight down, so they count the most. Pieces near the ends hardly count.")
        hi, lo = VGroup(piece(84 * DEGREES), fld(84 * DEGREES)), VGroup(piece(8 * DEGREES, PURPLE), fld(8 * DEGREES, c=PURPLE))
        self.play(FadeIn(hi))
        self.wait(1)
        self.play(FadeIn(lo))
        self.say("Adding every piece gives this. λ is the charge on each meter of the arc, and R is the radius.")
        net = vec(O, O + DOWN * 2.3, GREEN, 11, 0.4)
        f = mt(r"E=\frac{2k\lambda}{R}", P(X, -2.0), 0.95, GREEN)
        self.play(FadeOut(hi, lo), FadeIn(net), FadeIn(f))
        self.say("If the arc is negative, every arrow flips. The field at P then points up, toward the arc.")
        signs2 = VGroup(*[txt("−", 34, BLUE, at=m.get_center()) for m in signs])
        self.play(FadeOut(signs, chain, total, big), FadeIn(signs2), arc.animate.set_color(BLUE), lab.animate.move_to(O + LEFT * 0.5),
                  Transform(net, vec(O, O + UP * 2.3, GREEN, 11, 0.4)), run_time=1.4)


def Arc_(r, c, color):
    return Arc(radius=r, start_angle=0, angle=PI, arc_center=c, stroke_color=color, stroke_width=12)


# ---------------------------------------------------------------- Unit 9
class Slopes(EMScene):
    A = 100 / PI  # volts. V = A(1 + cos 2π(x - 0.5)), so the steepest slope is exactly 200 V/m.
    V = staticmethod(lambda x: Slopes.A * (1 + math.cos(TAU * (x - 0.5))))
    E = staticmethod(lambda x: Slopes.A * TAU * math.sin(TAU * (x - 0.5)))

    def script(self):
        X0, W = -5.9, 8.3
        px = lambda x: X0 + W * x
        vy = lambda v: 0.55 + v / 64 * 2.4
        ey = lambda e: -2.0 + e / 200 * 1.25
        ax1 = VGroup(vec(P(X0, 0.55), P(X0 + W + 0.5, 0.55), INK, 3, 0.22), vec(P(X0, 0.55), P(X0, 3.5), INK, 3, 0.22), mt("V", P(X0 - 0.5, 3.2), 0.7, GREEN), mt("x", P(X0 + W + 0.75, 0.5), 0.6))
        ax2 = VGroup(vec(P(X0, -2.0), P(X0 + W + 0.5, -2.0), INK, 3, 0.22), vec(P(X0, -3.6), P(X0, -0.3), INK, 3, 0.22), mt("E", P(X0 - 0.5, -0.6), 0.7, PURPLE), mt("x", P(X0 + W + 0.75, -2.05), 0.6))
        curve = lambda f, y, col, a=0, b=1: VMobject(stroke_color=col, stroke_width=7).set_points_smoothly([P(px(x), y(f(x))) for x in np.linspace(a, max(b, a + 1e-3), 60)])
        hill = curve(self.V, vy, GREEN)
        self.say("This graph shows the electric potential V at each place along a line. Where is the field strong?")
        self.play(FadeIn(ax1), Create(hill), run_time=1.6)
        self.say("The field is the steepness of this graph, with the sign flipped. Let's walk along it.")
        x = ValueTracker(0.02)
        rule = mt(r"E=-\frac{dV}{dx}", P(5.0, 2.3), 0.72)

        def tangent():
            t = x.get_value()
            m = (vy(1) - vy(0)) * -self.E(t) / W  # slope on screen
            u = P(1, m) / math.hypot(1, m)
            c = P(px(t), vy(self.V(t)))
            e = self.E(t)
            g = VGroup(Line(c - u * 1.05, c + u * 1.05, stroke_color=ORANGE, stroke_width=6), Dot(c, radius=0.13, color=ORANGE))
            g.add(vec(P(px(t), 0.15), P(px(t) + e / 200 * 1.2, 0.15), PURPLE, 8, 0.32))
            n = int(round(e / 10) * 10)
            g.add(txt(("+" if n > 0 else "−" if n < 0 else "") + f"{abs(n)} V/m", 40, PURPLE, at=P(5.1, 0.6)))
            return g
        tan = always_redraw(tangent)
        trail = always_redraw(lambda: curve(self.E, ey, PURPLE, 0, x.get_value()))
        self.play(FadeIn(rule), FadeIn(ax2), FadeIn(tan), FadeIn(trail))
        self.say("Going uphill, the slope is positive, so the field is negative. It points left, back down the hill.")
        self.play(x.animate.set_value(0.25), run_time=3, rate_func=linear)
        assert round(self.E(0.25)) == -200
        self.say("At the very top, the graph is flat. V is at its highest, but the field is zero.")
        self.play(x.animate.set_value(0.5), run_time=3, rate_func=linear)
        self.say("Going downhill, the slope is negative, so the field is positive. It points right.")
        self.play(x.animate.set_value(0.75), run_time=3, rate_func=linear)
        self.say("This is the steepest spot. V falls 20 volts in 0.10 meters. So the field is 20 ÷ 0.10 = 200 volts per meter.")
        c = P(px(0.75), vy(self.V(0.75)))
        a, b = P(px(0.70), vy(self.V(0.75) + 10)), P(px(0.80), vy(self.V(0.75) - 10))
        k = P(b[0], a[1])
        tri = VGroup(Line(a, k, stroke_color=INK, stroke_width=4), Line(k, b, stroke_color=INK, stroke_width=4))
        l1, l2 = mt(r"0.10\,\text{m}", k + UP * 0.35, 0.5), mt(r"20\,\text{V}", (k + b) / 2 + RIGHT * 0.65, 0.5)
        calc = mt(r"\frac{20\,\text{V}}{0.10\,\text{m}}=200\,\frac{\text{V}}{\text{m}}", P(5.0, -0.75), 0.52, PURPLE)
        self.play(Create(tri), FadeIn(l1, l2))
        self.play(FadeIn(calc))
        self.say("Now the whole field is drawn. Steep means strong. Flat means zero.")
        self.play(FadeOut(tri, l1, l2))
        self.play(x.animate.set_value(0.985), run_time=3, rate_func=linear)
        self.say("A high V doesn't mean a strong field. Look at the slope, not the height.")
        trail.clear_updaters()
        self.play(x.animate.set_value(0.5), run_time=2.5)


def radial_motion(sign, r0, r1, n=4000):
    """A bead let go at r0 (meters) near a fixed charge with U = sign*0.06/r joules. Returns r at evenly spaced times.
    Time comes from adding dt = dr / v, with v from energy conservation (mass 1)."""
    s = np.linspace(0, 1, n) ** 2  # small steps near the start, where v is small
    r = r0 + (r1 - r0) * s
    mid = (r[1:] + r[:-1]) / 2
    v = np.sqrt(np.maximum(2 * sign * 0.06 * (1 / r0 - 1 / mid), 1e-15))
    t = np.concatenate([[0], np.cumsum(np.abs(np.diff(r)) / v)])
    return lambda f: float(np.interp(f * t[-1], t, r)), t[-1]


class Energy(EMScene):
    def script(self):
        X0, D = -6.0, 2.05  # the fixed charge, and screen units for each 0.10 m
        sx = lambda r: X0 + r / 0.1 * D
        Y = 0.9
        r, sign, start = ValueTracker(0.1), [1], [0.1]
        U = lambda x: sign[0] * 0.06 / x
        tot = lambda: U(start[0])

        def bars():
            S, z = 4.2, 0.0
            u = U(r.get_value())
            g = VGroup(Line(P(3.0, z), P(6.75, z), stroke_color=INK, stroke_width=3))
            for i, (v, col, name) in enumerate([(u, PURPLE, "U"), (tot() - u, GREEN, "K"), (tot(), SLATE, "U+K")]):
                x = 3.6 + i * 1.25
                h = v * S
                g.add(Rectangle(width=0.8, height=max(abs(h), 0.02), stroke_width=0, fill_color=col, fill_opacity=1).move_to(P(x, z + h / 2)))
                g.add(txt(f"{v:.2f}".replace("-", "−"), 30, col, at=P(x, z + h + (0.3 if v > -0.001 else -0.3))))
                g.add(mt(name, P(x, z - 0.35 if v > -0.001 else z + 0.35), 0.5, col))
            g.add(mt(r"\text{J}", P(3.0, 3.3), 0.6, SLATE))
            return g
        bar = always_redraw(bars)
        ruler = VGroup(Line(P(X0, Y - 1.2), P(2.4, Y - 1.2), stroke_color=SLATE, stroke_width=3))
        for i in range(0, 5):
            ruler.add(Line(P(X0 + i * D, Y - 1.35), P(X0 + i * D, Y - 1.05), stroke_color=SLATE, stroke_width=3), txt(f"{i * 0.1:.2f}" if i else "0", 26, SLATE, at=P(X0 + i * D, Y - 1.7)))
        ruler.add(mt(r"r\;(\text{m})", P(-1.9, Y - 2.4), 0.55, SLATE))
        Q = charge("+", P(X0, Y), 0.5)
        bead = always_redraw(lambda: charge("+" if sign[0] > 0 else "-", P(sx(r.get_value()), Y), 0.3))

        def run(path, f0, f1, time):
            f = ValueTracker(f0)
            r.add_updater(lambda m: m.set_value(path(f.get_value())))
            self.add(r)
            self.play(f.animate.set_value(f1), run_time=time, rate_func=linear)
            r.clear_updaters()
            self.remove(r)
        path, _ = radial_motion(1, 0.1, 0.4)
        frac = lambda x: next(f for f in np.linspace(0, 1, 20001) if path(f) >= x - 1e-6)
        self.say("A positive charge is fixed in place. A positive bead is held close to it, ready to be let go.")
        self.play(FadeIn(Q, ruler), FadeIn(bead), FadeIn(mt("Q", P(X0, Y + 0.85), 0.6, RED)))
        self.say("The bead isn't moving yet. All the energy is stored: U is 0.60 joules.")
        self.play(FadeIn(bar))
        self.say("Let go. The bead is pushed away. Stored energy U shrinks, and energy of motion K grows by the same amount.")
        T_ = 9.0
        run(path, 0, frac(0.2), T_ * frac(0.2))
        r.set_value(0.2)
        self.say("At twice the distance, U is half as big: 0.30 joules. The other 0.30 joules is now motion.")
        assert abs(U(0.2) - 0.3) < 1e-9
        self.say("At three times the distance, U is 0.20 and K is 0.40. The total is still 0.60.")
        run(path, frac(0.2), frac(0.3), T_ * (frac(0.3) - frac(0.2)))
        r.set_value(0.3)
        self.say("The push gets weaker as the bead moves away. So the acceleration changes, and the constant-acceleration equations don't work. Energy does.")
        F = lambda x: vec(P(sx(x), Y + 0.62), P(sx(x) + 0.018 / x ** 2, Y + 0.62), ORANGE, 8, 0.32)
        arrows = VGroup(F(0.1), F(0.2), F(0.3))
        ghosts = VGroup(*[charge("+", P(sx(x), Y), 0.3).set_opacity(0.3) for x in (0.1, 0.2)])
        self.play(FadeIn(ghosts), LaggedStart(*[FadeIn(a) for a in arrows], lag_ratio=0.5))
        self.say("Opposite charges: now the bead is negative. Let go, and it's pulled in. U starts below zero.")
        self.play(FadeOut(ghosts, arrows, bar, bead), run_time=0.6)
        sign[0], start[0] = -1, 0.3
        r.set_value(0.3)
        bar.update()
        bead.update()
        self.play(FadeIn(bar, bead), run_time=0.6)
        self.say("U drops even further below zero, and K grows. Add them, and the total never changes.")
        pin, _ = radial_motion(-1, 0.3, 0.1)
        run(pin, 0, 1, 4)
        assert abs(U(r.get_value()) + 0.6) < 0.01
        self.say("Either way, the bead moves toward lower U, and what it loses in U it gains in K.")
        self.play(Indicate(Q, color=RED, scale_factor=1.08))


# ---------------------------------------------------------------- Unit 10
class Induction(EMScene):
    C, R = P(-0.6, 0.7), 1.95

    def spot(self, i, inner=True):
        a = i * PI / 4
        return self.C + (0.95 if inner else 1.5) * P(math.cos(a), math.sin(a))

    def script(self):
        C, R = self.C, self.R
        ball = Circle(radius=R, stroke_color=INK, stroke_width=5, fill_color="#dfe3e8", fill_opacity=1).move_to(C)
        stand = Rectangle(width=0.26, height=2.0, stroke_width=0, fill_color="#9fb0cc", fill_opacity=1).move_to(P(C[0], C[1] - R - 1.0))
        floor = Line(P(-3.6, -3.25), P(5.0, -3.25), stroke_color=INK, stroke_width=4)
        plus = VGroup(*[charge("+", self.spot(i, False), 0.23) for i in range(8)])
        el = [charge("-", self.spot(i), 0.23) for i in range(8)]
        earth = VGroup(*[Line(P(3.6 - w, -3.25 - 0.14 * i), P(3.6 + w, -3.25 - 0.14 * i), stroke_color=INK, stroke_width=5) for i, w in enumerate((0.5, 0.32, 0.14))])
        self.say("Can you charge a metal sphere without touching it? This one is neutral: every plus has an electron to match.")
        self.play(FadeIn(floor, earth, stand, ball), FadeIn(plus), *[FadeIn(e) for e in el])
        qlab = mt("Q=0", P(5.0, 2.7), 0.85)
        self.play(FadeIn(qlab))
        rod = VGroup(RoundedRectangle(corner_radius=0.2, width=3.2, height=0.7, stroke_width=0, fill_color=BLUE, fill_opacity=1), *[txt("−", 40, WHITE, at=P(x, 0)) for x in (-1.2, -0.6, 0, 0.6, 1.2)])
        away, near = P(-9.2, C[1]), P(-4.75, C[1])
        rod.move_to(away)
        # Near the rod, the pluses at 135°, 180° and 225° lose their electrons; three extra crowd the far side.
        extra = [self.C + 0.45 * P(math.cos(a), math.sin(a)) for a in (-0.9, 0, 0.9)]
        self.say("Bring a negative rod near. It pushes electrons to the far side. The sphere is still neutral overall.")
        self.play(rod.animate.move_to(near), run_time=1.4)
        shift = lambda: [el[j].animate.move_to(p) for j, p in zip((3, 4, 5), (extra[2], extra[1], extra[0]))]
        self.play(*shift(), run_time=1.4)
        wire_pts = [C + P(R * math.cos(-0.35), R * math.sin(-0.35)), P(3.0, 0.0), P(3.6, -1.2), P(3.6, -3.25)]
        wire = VMobject(stroke_color=ORANGE, stroke_width=7).set_points_as_corners(wire_pts)
        self.say("Connect a wire to the ground. Now some electrons can get even farther from the rod, so they leave.")
        self.play(FadeIn(wire))
        self.bring_to_front(*el)

        def down(e):
            path = VMobject().set_points_as_corners([e.get_center()] + wire_pts)
            return MoveAlongPath(e, path, rate_func=smooth)
        q3 = mt("Q=+3e", P(5.0, 2.7), 0.85, RED)
        self.play(LaggedStart(*[down(el[j]) for j in (4, 3, 5)], lag_ratio=0.35), run_time=3)
        self.play(*[FadeOut(el[j]) for j in (3, 4, 5)], FadeOut(qlab), FadeIn(q3), run_time=0.6)
        self.say("The sphere lost three electrons. It's grounded, but it isn't neutral. It's positive.")
        self.play(*[Indicate(plus[j], color=RED, scale_factor=1.5) for j in (3, 4, 5)])
        self.say("Remove the wire first, while the rod is still there. The electrons that left can't come back.")
        self.play(FadeOut(wire), run_time=1)
        self.say("Then take the rod away. The positive charge spreads out evenly. The sphere stays charged.")
        self.play(rod.animate.move_to(away), run_time=1.4)
        # Bare pluses end up spread around: 0°, 135°, 225°.
        self.play(el[0].animate.move_to(self.spot(4)), run_time=1.4)
        self.say("What if you use the wrong order? Go back to the rod near and the wire on.")
        self.play(el[0].animate.move_to(self.spot(0)), rod.animate.move_to(near), FadeIn(wire), run_time=1.4)
        self.bring_to_front(*el[:3], *el[6:])
        self.say("Take the rod away first. Nothing pushes the electrons away now, so they come back up the wire. Neutral again.")
        self.play(rod.animate.move_to(away), run_time=1.2)
        for j in (3, 4, 5):
            el[j].move_to(wire_pts[-1])
        up = lambda e, j: MoveAlongPath(e, VMobject().set_points_as_corners(wire_pts[::-1] + [self.spot(j)]), rate_func=smooth)
        q0 = mt("Q=0", P(5.0, 2.7), 0.85)
        self.play(LaggedStart(*[up(el[j], j) for j in (4, 3, 5)], lag_ratio=0.35), run_time=3)
        self.play(FadeOut(q3), FadeIn(q0), run_time=0.6)
        self.say("So the order is: rod near, wire on, wire off, rod away. The charge is the opposite sign to the rod's.")
        self.play(FadeOut(wire), run_time=0.4)
        self.play(rod.animate.move_to(near), *shift(), run_time=1.3)
        self.play(FadeIn(wire), run_time=0.6)
        self.bring_to_front(*el)
        self.play(*[down(el[j]) for j in (4, 3, 5)], run_time=1.6)
        self.play(*[FadeOut(el[j]) for j in (3, 4, 5)], FadeOut(q0), FadeIn(q3), run_time=0.5)
        self.play(FadeOut(wire), run_time=0.8)
        self.play(rod.animate.move_to(away), el[0].animate.move_to(self.spot(4)), run_time=1.4)


def plates(x0, x1, yt, yb, t=0.24):
    bar = lambda y, c: Rectangle(width=x1 - x0, height=t, stroke_width=0, fill_color=c, fill_opacity=1).move_to(P((x0 + x1) / 2, y))
    return bar(yt, RED), bar(yb, BLUE)


class Dielectric(EMScene):
    def script(self):
        x0, x1, yt, yb = -6.2, 1.8, 2.6, -2.6
        top, bot = plates(x0, x1, yt, yb)
        xs = [x0 + (i + 0.5) * (x1 - x0) / 8 for i in range(8)]
        pl = VGroup(*[txt("+", 36, RED, at=P(x, yt + 0.42)) for x in xs])
        mi = VGroup(*[txt("−", 36, BLUE, at=P(x, yb - 0.42)) for x in xs])
        line = lambda x: vec(P(x, yt - 0.14), P(x, yb + 0.14), PURPLE, 5, 0.32)
        E = [line(x) for x in xs]
        rows = [1.7, -0.1, -1.9]
        E0, V0, C0 = mt("E_0", P(4.6, 2.6), 0.85, PURPLE), mt(r"V_0=12\,\text{V}", P(4.6, 0.7), 0.75), mt("C_0", P(4.6, -1.2), 0.85, GREEN)
        self.say("Two charged plates, with the battery already removed. The field points from the positive plate to the negative one.")
        self.play(FadeIn(top, bot, pl, mi))
        self.play(LaggedStart(*[FadeIn(e) for e in E], lag_ratio=0.1), FadeIn(E0, V0, C0))
        slab = Rectangle(width=x1 - x0, height=yt - yb - 0.5, stroke_color="#c9a877", stroke_width=3, fill_color=TAN, fill_opacity=0.85).move_to(P((x0 + x1) / 2, 0))
        sep = ValueTracker(0)
        mols = []
        for i in range(4):
            for j in range(3):
                c = P(x0 + (i + 0.5) * 2.0, (j - 1) * 1.45)

                def mol(c=c):
                    s = sep.get_value()
                    return VGroup(Ellipse(width=0.72, height=0.8 + 0.5 * s, stroke_color="#8a6d3b", stroke_width=3, fill_color=WHITE, fill_opacity=0.9).move_to(c),
                                  charge("+", c + DOWN * 0.3 * s + RIGHT * 0.15 * (1 - s), 0.17), charge("-", c + UP * 0.3 * s + LEFT * 0.15 * (1 - s), 0.17))
                mols.append(always_redraw(mol))
        self.say("Slide in a slab of plastic. It's an insulator, so its electrons can't leave their molecules.")
        slab.shift(LEFT * 9)
        self.play(*[e.animate.set_opacity(0.25) for e in E], slab.animate.shift(RIGHT * 9), run_time=1.8)
        self.play(*[FadeIn(m) for m in mols])
        self.say("But each molecule stretches. Its negative side is pulled toward the positive plate, and its positive side the other way.")
        self.play(sep.animate.set_value(1), run_time=2)
        self.say("Inside the slab, the pluses and minuses sit next to each other and cancel. Only the two faces are left with charge.")
        ys = (yt - yb - 0.5) / 2
        fxs = [x0 + (i + 0.5) * 2.0 for i in range(4)]
        ft = VGroup(*[charge("-", P(x, ys - 0.25), 0.22) for x in fxs])
        fb = VGroup(*[charge("+", P(x, -ys + 0.25), 0.22) for x in fxs])
        for m in mols:
            m.clear_updaters()
        self.play(*[m.animate.set_opacity(0.12) for m in mols], FadeIn(ft, fb), run_time=1.4)
        self.say("That face charge makes a smaller field of its own. It points up, against the field from the plates.")
        bf = VGroup(*[vec(P(x, -ys + 0.55), P(x, ys - 0.55), ORANGE, 6, 0.32) for x in fxs])
        self.play(*[FadeOut(m) for m in mols], FadeIn(bf, shift=UP * 0.3))
        self.say("So the total field is weaker. The number κ tells you how many times weaker. For this slab, κ is 2.")
        E1 = mt(r"E=\frac{E_0}{\kappa}", P(4.6, 2.5), 0.85, PURPLE)
        self.play(FadeOut(bf), *[FadeOut(E[i]) for i in (1, 3, 5, 7)], *[E[i].animate.set_opacity(1) for i in (0, 2, 4, 6)], FadeOut(E0), FadeIn(E1), run_time=1.6)
        self.bring_to_front(*[E[i] for i in (0, 2, 4, 6)])
        self.say("A weaker field across the same gap means less voltage. 12 volts becomes 6.")
        V1 = mt(r"V=\frac{V_0}{\kappa}=6\,\text{V}", P(4.6, 0.6), 0.64)
        self.play(FadeOut(V0), FadeIn(V1))
        self.say("The charge on the plates didn't change. It had nowhere to go.")
        self.play(Indicate(pl, color=RED, scale_factor=1.15), Indicate(mi, color=BLUE, scale_factor=1.15))
        self.say("Same charge, half the voltage. So the capacitor now holds twice as much charge for each volt. That's twice the capacitance.")
        C1 = mt(r"C=\kappa C_0", P(4.6, -1.3), 0.95, GREEN)
        self.play(FadeOut(C0), FadeIn(C1))


class Battery(EMScene):
    def script(self):
        self.add(Line(P(0, 3.5), P(0, -3.3), stroke_color=LINE, stroke_width=3))
        gap = ValueTracker(1.0)
        Y, SIDE = 1.35, [(-4.5, -0.4), (2.4, 6.3)]

        def cap(x0, x1):
            h = gap.get_value() / 2
            a, b = plates(x0, x1, Y + h, Y - h, 0.2)
            return VGroup(a, b)
        caps = [always_redraw(lambda s=s: cap(*s)) for s in SIDE]
        cx = [s[0] + (i + 0.5) * (s[1] - s[0]) / 8 for s in SIDE for i in range(8)]
        signs = [always_redraw(lambda x=x: VGroup(txt("+", 28, RED, at=P(x, Y + gap.get_value() / 2 + 0.3)), txt("−", 28, BLUE, at=P(x, Y - gap.get_value() / 2 - 0.3)))) for x in cx]
        fx = [s[0] + (i + 0.5) * (s[1] - s[0]) / 4 for s in SIDE for i in range(4)]
        field = [always_redraw(lambda x=x: vec(P(x, Y + gap.get_value() / 2 - 0.1), P(x, Y - gap.get_value() / 2 + 0.1), PURPLE, 5, 0.26)) for x in fx]

        def wires(s, closed):
            h, m, x = gap.get_value() / 2, s[0] - 0.35, s[0] - 1.8 if closed and s[0] < 0 else s[0] - 1.35
            line = lambda *p: VMobject(stroke_color=INK, stroke_width=5).set_points_as_corners(list(p))
            if closed:
                return VGroup(line(P(s[0], Y + h), P(m, Y + h), P(m, 3.3), P(x, 3.3), P(x, Y + 0.18)), line(P(x, Y - 0.18), P(x, -0.65), P(m, -0.65), P(m, Y - h), P(s[0], Y - h)),
                              Line(P(x - 0.42, Y + 0.18), P(x + 0.42, Y + 0.18), stroke_color=INK, stroke_width=6), Line(P(x - 0.22, Y - 0.18), P(x + 0.22, Y - 0.18), stroke_color=INK, stroke_width=11))
            return VGroup(line(P(s[0], Y + h), P(m, Y + h), P(m, 3.3), P(x + 0.5, 3.3)), line(P(x + 0.5, -0.65), P(m, -0.65), P(m, Y - h), P(s[0], Y - h)))
        w = always_redraw(lambda: wires(SIDE[0], True))
        w2 = wires(SIDE[1], True)
        self.say("Two matching capacitors, both charged to 12 volts. The left one keeps its battery. The right one's battery is removed.")
        self.play(FadeIn(w, w2, *caps), *[FadeIn(x) for x in signs + field], FadeIn(txt("12 V", 24, at=P(-5.38, Y))))
        w3 = always_redraw(lambda: wires(SIDE[1], False))
        self.wait(0.8)
        self.play(FadeOut(w2), FadeIn(w3))
        cols = lambda k: [(-6.1 if k == 0 else 1.0) + i * 1.27 for i in range(5)]
        names = ["C", "V", "Q", "E", "U"]
        colors = [INK, INK, RED, PURPLE, GREEN]
        head = [[mt(n, P(x, -1.55), 0.72, c) for n, x, c in zip(names, cols(k), colors)] for k in (0, 1)]
        cell = lambda k, i, s: txt("=", 44, colors[i], at=P(cols(k)[i], -2.5)) if s == SAME else mt(s, P(cols(k)[i], -2.5), 0.66, colors[i])
        SAME, HALF, TWO = r"=", r"\times\frac{1}{2}", r"\times 2"
        self.play(*[FadeIn(m) for h in head for m in h])
        self.say("First ask what can't change. With a battery, the voltage V is held fixed. Without one, the charge Q is stuck.")
        v, q = cell(0, 1, SAME), cell(1, 2, SAME)
        self.play(FadeIn(v), Indicate(head[0][1], color=INK, scale_factor=1.5))
        self.play(FadeIn(q), Indicate(head[1][2], color=RED, scale_factor=1.5))
        self.say("Now make the gap twice as wide on both. The capacitance C drops to half.")
        # C = e0 A / d; left V fixed; right Q fixed.
        left = dict(C=0.5, V=1); left["Q"] = left["C"] * left["V"]; left["E"] = left["V"] / 2; left["U"] = left["C"] * left["V"] ** 2
        right = dict(C=0.5, Q=1); right["V"] = right["Q"] / right["C"]; right["E"] = right["V"] / 2; right["U"] = right["Q"] ** 2 / right["C"]
        assert left == dict(C=0.5, V=1, Q=0.5, E=0.5, U=0.5) and right == dict(C=0.5, Q=1, V=2, E=1, U=2)
        # The left side loses half its charge and field as the gap opens, so those fade while it moves.
        self.play(gap.animate.set_value(2.0), run_time=2.4)
        self.play(FadeIn(cell(0, 0, HALF), cell(1, 0, HALF)))
        self.say("Left: the same voltage, but half the capacitance. So half of the charge flows back to the battery.")
        for i in (1, 3, 5, 7):
            signs[i].clear_updaters()
        self.play(*[signs[i].animate.shift(LEFT * 1.2).set_opacity(0) for i in (1, 3, 5, 7)], FadeIn(cell(0, 2, HALF)), run_time=1.6)
        self.remove(*[signs[i] for i in (1, 3, 5, 7)])
        self.say("Right: the same charge, but half the capacitance. So the voltage doubles, to 24 volts.")
        self.play(FadeIn(cell(1, 1, TWO)))
        self.say("The field is the voltage divided by the gap. Left: half as strong. Right: no change.")
        for i in (1, 3):
            field[i].clear_updaters()
        self.play(*[FadeOut(field[i]) for i in (1, 3)], FadeIn(cell(0, 3, HALF)), FadeIn(cell(1, 3, SAME)))
        self.say("The stored energy U drops to half on the left, and doubles on the right.")
        self.play(FadeIn(cell(0, 4, HALF)), FadeIn(cell(1, 4, TWO)))
        self.say("On the right, the extra energy came from you. The plates attract, so pulling them apart takes work.")
        g = gap.get_value() / 2
        pull = VGroup(vec(P(6.65, Y + 0.3), P(6.65, Y + 1.5), ORANGE, 8, 0.34), vec(P(6.65, Y - 0.3), P(6.65, Y - 1.5), ORANGE, 8, 0.34))
        self.play(FadeIn(pull))
        self.say("The same change gave different answers. So always check the battery first.")
        self.play(FadeOut(pull), Indicate(head[0][1], color=INK, scale_factor=1.4), Indicate(head[1][2], color=RED, scale_factor=1.4))
