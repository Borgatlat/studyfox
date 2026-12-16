"""StudyFox SAT Math videos (spoken, with subtitles): one "watch this first" video per lesson (docs/SAT_MATH_PLAN.md).

Same caption system as the E&M videos: each self.say line becomes a subtitle in every language in captions/sat/,
and is spoken in English (voice.py; the voice is chosen in .env).
Only numbers and math are drawn, so one video fits every language. The bars are drawn to scale from the numbers,
and assert lines stop a render whose numbers are wrong.

Render:   .venv/Scripts/python render.py --sat                 (all -> assets/sat/<scene>.mp4)
Preview:  .venv/Scripts/manim -ql sat_videos.py Percent
"""
from em_videos import EMScene, P, mt, dashed
from desmos_kit import *

TX = lambda s: r"\text{" + s + "}"  # words inside a problem line

ORDER = ["Percent", "PercentDesmos"]
GOLD, RED, SLATE = "#d9a514", "#c9372c", "#64708a"


def bar(x, value, base, scale, color=GREEN, width=1.2):
    """A bar for a dollar amount, bottom on the base line, height to scale."""
    return Rectangle(width=width, height=value * scale, stroke_width=0, fill_color=color, fill_opacity=1).move_to(P(x, base + value * scale / 2))


class Percent(EMScene):
    # A $100 price goes up 20%, then the new price goes down 20%.
    START, UP, DOWN = 100, 20, 20
    VOICE = True

    def script(self):
        s, up, dn = self.START, self.UP, self.DOWN
        mid = s * (1 + up / 100)
        cut = mid * dn / 100
        end = mid - cut
        assert mid == 120 and cut == 24 and end == 96 and abs((1 + up / 100) * (1 - dn / 100) - 0.96) < 1e-9
        base, k = -2.7, 0.045  # base line and units per dollar
        X = [-5.9, -3.5, -1.1]
        floor = Line(P(-6.7, base), P(-0.3, base), stroke_color=LINE, stroke_width=3)
        b1 = bar(X[0], s, base, k)
        l1 = mt(r"\$100", P(X[0], base - 0.45), 0.6)

        self.say("A game costs $100. Its price goes up 20%.")
        self.play(Create(floor), GrowFromEdge(b1, DOWN), FadeIn(l1))

        self.say("20% of 100 is 20. So the new price is $120.")
        b2 = bar(X[1], s, base, k)
        extra = Rectangle(width=1.2, height=up * k * s / 100, stroke_width=0, fill_color=GOLD, fill_opacity=1)
        extra.move_to(P(X[1], base + s * k + up * k * s / 200))
        tag = mt(r"+20", P(X[1] + 1.05, base + s * k + up * k * s / 200), 0.5, "#9a7306")
        l2 = mt(r"\$120", P(X[1], base - 0.45), 0.6)
        self.play(TransformFromCopy(b1, b2))
        self.play(GrowFromEdge(extra, DOWN), FadeIn(tag), FadeIn(l2))
        e1 = mt(r"100 \times 1.2 = 120", P(1.2, 2.4), 0.6, INK, True)
        self.play(FadeIn(e1, shift=UP * 0.2))

        self.say("Going up 20% means multiplying by 1.2. You keep the whole 100%, and add 20% more.")
        self.play(Indicate(e1, color=GREEN, scale_factor=1.12))

        self.say("Now the new price goes down 20%. Is it back to $100?")
        line100 = dashed(P(-6.6, base + s * k), P(-0.45, base + s * k), SLATE, 3)
        self.play(Create(line100))

        self.say("No. This 20% is taken from $120, not from $100. And 20% of 120 is 24.")
        whole = VGroup(b2.copy(), extra.copy())
        self.play(TransformFromCopy(VGroup(b2, extra), whole.move_to(P(X[2], base + mid * k / 2))))
        top = Rectangle(width=1.2, height=cut * k, stroke_width=0, fill_color=RED, fill_opacity=1).move_to(P(X[2], base + mid * k - cut * k / 2))
        tag2 = mt(r"-24", P(X[2] + 1.05, base + mid * k - cut * k / 2), 0.5, RED)
        self.play(FadeIn(top), FadeIn(tag2))

        self.say("Take the 24 away, and the price is $96. That's 120 times 0.8.")
        b3 = bar(X[2], end, base, k)
        l3 = mt(r"\$96", P(X[2], base - 0.45), 0.6)
        self.play(FadeOut(top, shift=UP * 0.6), FadeOut(tag2), FadeOut(whole), FadeIn(b3), FadeIn(l3), run_time=1.4)
        e2 = mt(r"120 \times 0.8 = 96", P(1.2, 1.2), 0.6, INK, True)
        self.play(FadeIn(e2, shift=UP * 0.2))

        self.say("The second change took away more than the first one added, because it started from a bigger number.")
        gap = Line(P(X[2] + 0.8, base + end * k), P(X[2] + 0.8, base + s * k), stroke_color=RED, stroke_width=5)
        gl = mt(r"-4", P(X[2] + 1.15, base + (end + s) * k / 2), 0.5, RED)
        self.play(Create(gap), FadeIn(gl))

        self.say("Changes in a row multiply. 1.2 times 0.8 is 0.96, so the price ends 4% lower than it started.")
        e3 = mt(r"1.2 \times 0.8 = 0.96", P(1.2, -0.2), 0.66, GREEN, True)
        self.play(FadeIn(e3, shift=UP * 0.2))
        self.play(Circumscribe(e3, color=GREEN))

        self.say("Remember: up p% multiplies by 1 + p/100. Down p% multiplies by 1 − p/100.",
                 "Remember: going up p percent multiplies by one plus p over 100. Going down p percent multiplies by one minus p over 100.")
        r1 = mt(r"\uparrow p\%:\ \times\left(1+\tfrac{p}{100}\right)", P(1.2, -1.6), 0.54, INK, True)
        r2 = mt(r"\downarrow p\%:\ \times\left(1-\tfrac{p}{100}\right)", P(1.2, -2.6), 0.54, INK, True)
        self.play(FadeIn(r1, shift=UP * 0.2))
        self.play(FadeIn(r2, shift=UP * 0.2))


class PercentDesmos(DesmosScene):
    """The same percent up and then down, with only the final price given: Desmos finds the percent."""
    KICKER = "SAT MATH"
    TITLE = "Percentages in Desmos"
    WIN = (-5, 55, 60, 105)
    VOICE = True
    START, END = 100, 96

    def script(self):
        price = lambda x: self.START * (1 + x / 100) * (1 - x / 100)
        assert abs(price(20) - self.END) < 1e-9 and abs(self.START * 1.2 - 120) < 1e-9 and abs(120 * 0.8 - 96) < 1e-9
        self.problem_card([TX("A store raised the price of a ") + r"\$100" + TX(" item by ") + r"p\%.",
                           TX("Then it lowered the new price by ") + r"p\%.",
                           TX("The final price was ") + r"\$96." + TX(" What is ") + "p?"],
                          "The problem: a $100 item goes up p%, then down p%. It ends at $96. What is p?", hold=4.0,
                          spoken="Here's the problem. A 100 dollar item goes up p percent, then down p percent. It ends at 96 dollars. What is p?")
        self.say("Use x for p. Type the price after both changes: 100(1 + x/100)(1 − x/100).", step=1,
                 spoken="Use x for p. Type the price after both changes: 100, times 1 plus x over 100, times 1 minus x over 100.")
        self.type_line(r"y=100\left(1+\frac{x}{100}\right)\left(1-\frac{x}{100}\right)", graph=self.fn(price, x_range=(-5, 55)))
        self.read("This curve is the final price for every percent. At 0% nothing changes, so it starts at 100.")
        self.say("Type the final price from the question: y = 96.", step=2,
                 spoken="Type the final price from the question: y equals 96.")
        self.type_line("y=96", graph=self.fn(lambda x: self.END))
        self.say("Click where the two graphs cross.", step=3)
        self.click_point(20, self.END, r"(20,\,96)", side=UR)
        self.read("x = 20, so p = 20. Check: 100 × 1.2 = 120, and 120 × 0.8 = 96.",
                  spoken="x is 20, so p is 20. Check: 100 times 1.2 is 120, and 120 times 0.8 is 96.")
        self.answer_card("p=20")

