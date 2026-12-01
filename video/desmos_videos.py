"""StudyFox Desmos course videos (silent, with subtitles). One scene per video:
Basics (how to use Desmos) and one per course lesson, each solving that lesson's first problem.
Captions are said with self.say/self.read; step=N makes the subtitle start "Step N:".

Render all:   .venv/Scripts/python render.py        (see README.md)
Render one:   .venv/Scripts/manim -ql desmos_videos.py L01
"""
from desmos_kit import *

TX = lambda s: r"\text{" + s + "}"  # words inside a problem line


class Basics(DesmosScene):
    KICKER = "START HERE"
    TITLE = "How to use Desmos"
    WIN = (-8, 8, -6, 10)

    def script(self):
        r = self.highlight(self.list_box)
        self.read("This is Desmos, the same graphing calculator you get on test day. You type on the left, one line per row.")
        self.play(FadeOut(r), run_time=0.2)
        r = self.highlight(self.graph_box)
        self.read("Desmos draws each line on the right.")
        self.play(FadeOut(r), run_time=0.2)

        self.say("Type an equation. It's graphed right away. There's no graph button.", step=1)
        self.type_line("y=2x+1", graph=self.fn(lambda x: 2 * x + 1))
        self.say("For a power, type ^ : x^2 shows up as x². Naming it f(x) saves it for later.", step=2)
        self.type_line("f(x)=x^2-4", graph=self.fn(lambda x: x * x - 4))
        self.say("Gray dots mark where graphs cross. Click one to read its coordinates.", step=3)
        self.play(FadeIn(Dot(self.to(1 - 6 ** .5, 2 * (1 - 6 ** .5) + 1), radius=0.08, color="#8a948e")), run_time=0.2)
        self.click_point(1 + 6 ** .5, 2 * (1 + 6 ** .5) + 1, "(3.449,\\,7.899)", side=LEFT)
        self.wait(1.2)
        self.say("Ask a named function for any value: f(5) puts 5 in for x.", step=4)
        self.type_line("f(5)", result="=21")
        self.wait(0.8)

        b = ValueTracker(1)
        self.say("A letter Desmos doesn't know yet, like b, becomes a slider. Drag it and watch the graph move.", step=5)
        row = self.type_line("y=x+b", colored=True)
        self.slider_row("b", b, -5, 5)
        line = always_redraw(lambda: self.curve(lambda x: x + b.get_value(), row["col"]))
        self.play(FadeIn(line), run_time=0.4)
        self.play(b.animate.set_value(-4), run_time=1.8)
        self.play(b.animate.set_value(3), run_time=1.8)
        self.read("More keys: sqrt for a square root, / for a fraction, and ~ instead of = to make Desmos solve for a letter (Lesson 6).")
        self.read("Each lesson has its own video. Watch it, then try the steps in the real Desmos beside it.")


class L01(DesmosScene):
    KICKER = "LESSON 1"
    TITLE = "Type it in"
    WIN = (-10, 110, -20, 220)

    def script(self):
        self.problem_card([TX("The function ") + "h" + TX(" is defined by ") + r"h(x)=\sqrt{x}+175.", TX("What is the value of ") + "h(81)?"],
                          "The problem: h(x) = √x + 175. What is h(81)?")
        self.say("Name the function. Type sqrt for the square root: h(x)=sqrt(x)+175", step=1)
        self.type_line(r"h(x)=\sqrt{x}+175", graph=self.fn(lambda x: x ** .5 + 175 if x >= 0 else None, x_range=(0, 110)))
        self.read("Desmos draws a curve that starts at a height of 175. Naming it h saves it.")
        self.say("Ask for h(81). Desmos puts 81 in for x and shows the answer under the line.", step=2)
        self.type_line("h(81)", result="=184")
        self.click_point(81, 184, "(81,\\,184)", side=DOWN)
        self.read("h(81) = 184. Check by hand: √81 = 9, and 9 + 175 = 184.")
        self.answer_card("184")


class L02(DesmosScene):
    KICKER = "LESSON 2"
    TITLE = "Solve by graphing"
    WIN = (-9, 9, -40, 220)

    def script(self):
        self.problem_card(["5x^2-20=160", TX("What is the positive solution?")], "The problem: 5x² − 20 = 160. What is the positive solution?")
        self.say("Graph the left side of the equation as y = 5x^2-20.", step=1)
        self.type_line("y=5x^2-20", graph=self.fn(lambda x: 5 * x * x - 20))
        self.say("Graph the right side as y = 160.", step=2)
        self.type_line("y=160", graph=self.fn(lambda x: 160))
        self.say("Where the graphs cross, both sides are equal. Click the crossings.", step=3)
        self.click_point(-6, 160, "(-6,\\,160)", side=UL)
        self.click_point(6, 160, "(6,\\,160)", side=UR)
        self.read("The x-values are the solutions: −6 and 6. The question wants the positive one.")
        self.answer_card("6")


class L03(DesmosScene):
    KICKER = "LESSON 3"
    TITLE = "Systems of equations"
    WIN = (-10, 140, -20, 110)

    def script(self):
        self.problem_card(["x+y=96", "x+y+y=131", TX("The solution is ") + "(x,y)." + TX(" What is ") + "y?"],
                          "The problem: x + y = 96 and x + y + y = 131. What is y?")
        self.say("Type the first equation exactly as it is. No need to solve for y.", step=1)
        self.type_line("x+y=96", graph=self.fn(lambda x: 96 - x))
        self.say("Type the second equation as written, with both y's.", step=2)
        self.type_line("x+y+y=131", graph=self.fn(lambda x: (131 - x) / 2))
        self.say("Click where the lines cross. That point is (x, y) for both equations.", step=3)
        self.click_point(61, 35, "(61,\\,35)", side=UR)
        self.read("x = 61 and y = 35. The question asks for y.")
        self.answer_card("35")


class L04(DesmosScene):
    KICKER = "LESSON 4"
    TITLE = "Vertex, max and min"
    WIN = (-2, 8, -5, 40)

    def script(self):
        self.problem_card(["f(x)=3x^2-18x+31", TX("What is the minimum value of ") + "f(x)?"], "The problem: f(x) = 3x² − 18x + 31. What is the minimum value of f(x)?")
        self.say("Type the function.", step=1)
        self.type_line("f(x)=3x^2-18x+31", graph=self.fn(lambda x: 3 * x * x - 18 * x + 31))
        self.say("It's a parabola that opens up, so it has a lowest point. Desmos marks it. Click it.", step=2)
        self.click_point(3, 4, "(3,\\,4)", side=DOWN)
        self.read("The point is (x, y). The minimum value is the y: 4. It happens at x = 3.")
        self.answer_card("4")


class L05(DesmosScene):
    KICKER = "LESSON 5"
    TITLE = "Sliders for “how many solutions”"
    WIN = (-14, 6, -25, 60)

    def script(self):
        self.problem_card([TX("Which equation has exactly one real solution?"), TX("(A) ") + "(x+4)^2=25" + r"\quad" + TX("(B) ") + "(x+4)^2=0",
                           TX("(C) ") + "(x+4)^2=-16" + r"\quad" + TX("(D) ") + "(x+4)^2=49"],
                          "The problem: which equation has exactly one real solution? (A) (x + 4)² = 25, (B) (x + 4)² = 0, (C) (x + 4)² = −16, (D) (x + 4)² = 49", hold=4.5)
        self.say("Type the left side once, as y = (x+4)^2.", step=1)
        self.type_line("y=(x+4)^2", graph=self.fn(lambda x: (x + 4) ** 2))
        self.say("Type the right side as a letter, c. Desmos makes c a slider.", step=2)
        c = ValueTracker(25)
        row = self.type_line("y=c", colored=True)
        self.slider_row("c", c, -25, 60)
        line = always_redraw(lambda: self.curve(lambda x: c.get_value(), row["col"]))
        self.play(FadeIn(line), run_time=0.4)
        self.read("Drag c to each choice and count the crossings. c = 25: two crossings, so two solutions.", step=3)
        self.play(c.animate.set_value(49), run_time=1.3)
        self.read("c = 49: still two.")
        self.play(c.animate.set_value(-16), run_time=1.6)
        self.read("c = −16: the line never touches the parabola. No solutions.")
        self.play(c.animate.set_value(0), run_time=1.3)
        self.click_point(-4, 0, "(-4,\\,0)", side=DOWN)
        self.read("c = 0: the line just touches the bottom. Exactly one solution.")
        self.answer_card(r"\text{(B)}", "(x+4)^2=0")


class L06(DesmosScene):
    KICKER = "LESSON 6"
    TITLE = "Let ~ do the algebra"

    def script(self):
        self.problem_card([TX("If ") + "4(x-3)+5=3x+8," + TX(" what is ") + "x?"], "The problem: if 4(x − 3) + 5 = 3x + 8, what is x?")
        self.say("Rename x to k. In Desmos, x is the graph's axis, so the unknown needs another letter.", step=1)
        self.note_card("THE MOVE", [r"\left[\text{left side}\right]\sim\left[\text{right side}\right]", r"\text{Unknown: any letter except }x\text{ or }y"])
        self.say("Put the left side in one [list] and the right side in another, with ~ between them.", step=2)
        self.type_line(r"\left[4\left(k-3\right)+5\right]\sim\left[3k+8\right]")
        self.params_box(["k=15", r"\mathrm{RMSE}=0"])
        self.read("Desmos finds the k that makes both sides equal: k = 15. RMSE = 0 means it's exact.")
        self.answer_card("15")


class L07(DesmosScene):
    KICKER = "LESSON 7"
    TITLE = "Percent chains"

    def script(self):
        self.problem_card([TX("The number ") + "a" + TX(" is ") + r"30\%" + TX(" less than the number ") + "b.",
                           TX("The number ") + "b" + TX(" is ") + r"150\%" + TX(" greater than ") + "40.", TX("What is ") + "a?"],
                          "The problem: a is 30% less than b. b is 150% greater than 40. What is a?", hold=4)
        self.say("The trick: “p% greater than” means (100 + p)% of. “p% less than” means (100 − p)% of.")
        self.note_card("THE TRICK", [r"p\%\ \text{greater than}\ X\ \to\ (100+p)\%\ \text{of}\ X", r"p\%\ \text{less than}\ X\ \to\ (100-p)\%\ \text{of}\ X"])
        self.say("Start with the sentence that has a real number. “150% greater than 40” is 100% + 150% = 250% of 40.", step=1)
        row = self.type_line(r"\left[b\right]\sim\left[250\%\operatorname{of}40\right]")
        box = self.params_box(["b=100"])
        self.read("b = 100.")
        self.say("Add the next sentence to the end of both lists. “30% less than b” is 100% − 30% = 70% of b.", step=2)
        self.retype(row, r"\left[b,a\right]\sim\left[250\%\operatorname{of}40,70\%\operatorname{of}b\right]")
        self.update_params(box, ["b=100", "a=70", r"\mathrm{RMSE}=0"])
        self.read("Desmos solves both letters at once: a = 70. Type “of” as a word.")
        self.answer_card("70")


class L08(DesmosScene):
    KICKER = "LESSON 8"
    TITLE = "Regression"
    WIN = (-1, 6, -2, 32)

    def script(self):
        self.problem_card([TX("A linear function ") + "g(x)=mx+b" + TX(" has these values:"), r"x:\ 1,\ 2,\ 3,\ 4\qquad g(x):\ 14,\ 18,\ 22,\ 26", TX("What is ") + "b?"],
                          "The problem: g(x) = mx + b. The table has x = 1, 2, 3, 4 and g(x) = 14, 18, 22, 26. What is b?")
        self.say("Make a table: click +, then table. Put x in x₁ and g(x) in y₁.", step=1)
        self.table(["x_1", "y_1"], [1, 2, 3, 4], [14, 18, 22, 26])
        self.say("Type the shape of the model with ~ instead of =: y₁ ~ mx₁ + b.", step=2)
        self.type_line(r"y_{1}\sim mx_{1}+b", graph=self.fn(lambda x: 4 * x + 10))
        self.params_box(["m=4", "b=10", "r^{2}=1"])
        self.read("Desmos finds m = 4 and b = 10. r² = 1 means the line goes through every point.")
        self.answer_card("10")


class L09(DesmosScene):
    KICKER = "LESSON 9"
    TITLE = "Mean and median with lists"

    def script(self):
        self.problem_card([TX("Quiz scores: ") + "72,\\ 85,\\ 85,\\ 90,\\ 93,\\ 61,\\ 88", TX("How much greater is the median than the mean?")],
                          "The problem: the quiz scores are 72, 85, 85, 90, 93, 61 and 88. How much greater is the median than the mean?")
        self.say("Name the list once: square brackets, commas between, and both 85s.", step=1)
        self.type_line(r"L=\left[72,85,85,90,93,61,88\right]")
        self.say("Ask for the median. Desmos sorts the list for you.", step=2)
        self.type_line(r"\operatorname{median}\left(L\right)", result="=85")
        self.say("Ask for the mean.", step=3)
        self.type_line(r"\operatorname{mean}\left(L\right)", result="=82")
        self.say("Subtract: the median minus the mean.", step=4)
        self.type_line("85-82", result="=3")
        self.answer_card("3")


class L10(DesmosScene):
    KICKER = "LESSON 10"
    TITLE = "Circles"
    WIN = (-14, 24, -13, 9)

    def script(self):
        self.problem_card([TX("What is the radius of the circle"), "(x-5)^2+(y+2)^2=81\\,?"], "The problem: what is the radius of the circle (x − 5)² + (y + 2)² = 81?")
        self.say("Type the equation exactly as it is.", step=1)
        self.type_line("(x-5)^2+(y+2)^2=81", graph=self.param(lambda t: 5 + 9 * math.cos(t), lambda t: -2 + 9 * math.sin(t), 0, TAU))
        self.say("Read the width: click the left and right edges.", step=2)
        self.click_point(-4, -2, "(-4,\\,-2)", side=LEFT)
        self.click_point(14, -2, "(14,\\,-2)", side=RIGHT)
        self.read("It's 18 across, so the radius is half of that: 9.")
        self.say("Check with the rule: the number on the right is r², not r. Take the square root.", step=3)
        self.type_line(r"\sqrt{81}", result="=9")
        self.answer_card("9")


class L11(DesmosScene):
    KICKER = "LESSON 11"
    TITLE = "Exponential growth"
    WIN = (-1, 5, -500, 10000)

    def script(self):
        self.problem_card(["y=3600(a)^{x}", TX("predicts the number of fish ") + "x" + TX(" years after they were first counted."), TX("How many fish were first counted?")],
                          "The problem: y = 3,600(a)ˣ predicts the number of fish x years after they were first counted. How many fish were first counted?", hold=4)
        self.say("Type it, and let a be a slider.", step=1)
        a = ValueTracker(1.3)
        row = self.type_line("y=3600a^{x}", colored=True)
        self.slider_row("a", a, 0.5, 2)
        curve = always_redraw(lambda: self.curve(lambda x: 3600 * a.get_value() ** x, row["col"]))
        self.play(FadeIn(curve), run_time=0.4)
        self.say("Drag a and watch where the curve crosses the y-axis.", step=2)
        self.play(a.animate.set_value(1.7), run_time=1.8)
        self.play(a.animate.set_value(0.7), run_time=1.8)
        self.play(a.animate.set_value(1.3), run_time=1.3)
        self.click_point(0, 3600, "(0,\\,3600)", side=LEFT)
        self.read("It always crosses at 3,600. “First counted” means x = 0, and any number to the 0 power is 1.")
        self.answer_card("3{,}600")


ORDER = ["Basics", "L01", "L02", "L03", "L04", "L05", "L06", "L07", "L08", "L09", "L10", "L11"]
