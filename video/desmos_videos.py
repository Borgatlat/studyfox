"""StudyFox Desmos course videos (silent; voice-over later). One scene per video:
Basics (how to use Desmos) and one per course lesson, each solving that lesson's first problem.

Render all:   python render.py        (see README.md)
Render one:   manim -qh desmos_videos.py L01
"""
from desmos_kit import *


class Basics(DesmosScene):
    KICKER = "START HERE"
    TITLE = "How to use Desmos"
    WIN = (-8, 8, -6, 10)

    def script(self):
        self.caption("This is Desmos, the same graphing calculator you get on test day.", 3)
        r = self.highlight(self.list_box)
        self.caption("You type on the left, one line per row…", 2.2)
        self.play(FadeOut(r), run_time=0.3)
        r = self.highlight(self.graph_box)
        self.caption("…and Desmos draws it on the right.", 2.2)
        self.play(FadeOut(r), run_time=0.3)

        self.type_line("y = 2x + 1", graph=self.fn(lambda x: 2 * x + 1))
        self.caption("Type an equation and it's graphed right away. No graph button.")
        self.type_line("f(x) = x² − 4", graph=self.fn(lambda x: x * x - 4))
        self.caption("For powers type ^ : x^2 shows up as x². Naming it f saves it for later.")
        pts = VGroup(Dot(self.to(1 - 6 ** .5, 2 * (1 - 6 ** .5) + 1), radius=0.08, color="#8a948e"))
        self.caption("Gray dots mark where graphs cross. Click one to read it.", 1.5)
        p = self.click_point(1 + 6 ** .5, 2 * (1 + 6 ** .5) + 1, "(3.449, 7.899)", side=LEFT)
        self.play(FadeIn(pts), run_time=0.3)
        self.wait(1.5)
        self.type_line("f(5)", result="= 21")
        self.caption("Ask a named function for any value. f(5) puts 5 in for x.")

        b = ValueTracker(1)
        row = self.type_line("y = x + b", colored=True)
        self.caption("A letter Desmos doesn't know yet, like b, becomes a slider.", 2)
        self.slider_row("b", b, -5, 5)
        col = row["col"]
        line = always_redraw(lambda: self.curve(lambda x: x + b.get_value(), col))
        self.play(FadeIn(line), run_time=0.6)
        self.caption("Drag it and watch the graph move.", 0.4)
        self.play(b.animate.set_value(-4), run_time=2)
        self.play(b.animate.set_value(3), run_time=2)
        self.wait(0.5)
        self.caption("Square root: type sqrt.   Fraction: type /.   Solve for letters: use ~ instead of = (Lesson 6).", 4.5)
        self.caption("Each lesson has its own video. Watch it, then try the steps in the real Desmos beside it.", 3.5)


class L01(DesmosScene):
    KICKER = "LESSON 1"
    TITLE = "Type it in"
    WIN = (-10, 100, -20, 300)

    def script(self):
        self.problem_card("The function h is defined by h(x) = √x + 250. What is the value of h(x) when x = 64?")
        self.caption("Name the function. Type sqrt for the square root.", 1)
        self.type_line("h(x) = √x + 250", graph=self.fn(lambda x: x ** .5 + 250 if x >= 0 else None, x_range=(0, 100)))
        self.caption("A curve that starts at height 250. Naming it h saves it.")
        self.caption("Now ask for h(64).", 1)
        self.type_line("h(64)", result="= 258")
        self.click_point(64, 258, "(64, 258)", side=DOWN)
        self.caption("“The value of h(x) when x = 64” means put 64 in for x.")
        self.answer_card("258", "√64 = 8, and 8 + 250 = 258")


class L02(DesmosScene):
    KICKER = "LESSON 2"
    TITLE = "Solve by graphing"
    WIN = (-8, 8, -40, 160)

    def script(self):
        self.problem_card("6x² − 30 = 120. What is the positive solution to the given equation?")
        self.caption("Graph the left side as y = …", 1)
        self.type_line("y = 6x² − 30", graph=self.fn(lambda x: 6 * x * x - 30))
        self.caption("Graph the right side as y = …", 1)
        self.type_line("y = 120", graph=self.fn(lambda x: 120))
        self.caption("Where the two graphs cross, both sides are equal. Click the crossings.", 1)
        self.click_point(-5, 120, "(−5, 120)", side=UL)
        self.click_point(5, 120, "(5, 120)", side=UR)
        self.caption("The x-values are the solutions: −5 and 5. The question wants the positive one.")
        self.answer_card("5")


class L03(DesmosScene):
    KICKER = "LESSON 3"
    TITLE = "Systems of equations"
    WIN = (-10, 160, -20, 140)

    def script(self):
        self.problem_card("x + y = 118 and x + y + y = 150. The solution to the system is (x, y). What is the value of y?")
        self.caption("Type the first equation as it is. No need to solve for y.", 1)
        self.type_line("x + y = 118", graph=self.fn(lambda x: 118 - x))
        self.caption("Type the second exactly as written, with both y's.", 1)
        self.type_line("x + y + y = 150", graph=self.fn(lambda x: (150 - x) / 2))
        self.caption("Click the crossing. That point is (x, y) for the whole system.", 1)
        self.click_point(86, 32, "(86, 32)", side=UR)
        self.caption("x = 86 and y = 32. The question asks for y.")
        self.answer_card("32")


class L04(DesmosScene):
    KICKER = "LESSON 4"
    TITLE = "Vertex, max and min"
    WIN = (-2, 10, -5, 40)

    def script(self):
        self.problem_card("f(x) = 2x² − 16x + 35. What is the minimum value of f(x)?")
        self.caption("Type the function.", 1)
        self.type_line("f(x) = 2x² − 16x + 35", graph=self.fn(lambda x: 2 * x * x - 16 * x + 35))
        self.caption("A parabola opening up, so it has a lowest point. Desmos marks it. Click it.", 1)
        self.click_point(4, 3, "(4, 3)", side=DOWN)
        self.caption("The point is (x, y). The minimum VALUE is the y: 3. It happens at x = 4.")
        self.answer_card("3")


class L05(DesmosScene):
    KICKER = "LESSON 5"
    TITLE = "Sliders for “how many solutions”"
    WIN = (0, 18, -40, 90)

    def script(self):
        self.problem_card("Which quadratic equation has exactly one distinct real solution?  "
                          "(A) (x − 9)² = 0   (B) (x − 9)² = −36   (C) (x − 9)² = 36   (D) (x − 9)² = 81", 5)
        self.caption("Type the left side once.", 1)
        self.type_line("y = (x − 9)²", graph=self.fn(lambda x: (x - 9) ** 2))
        self.caption("Type the right side as a letter, c. Desmos makes it a slider.", 1)
        c = ValueTracker(36)
        row = self.type_line("y = c", colored=True)
        self.slider_row("c", c, -40, 90)
        col = row["col"]
        line = always_redraw(lambda: self.curve(lambda x: c.get_value(), col))
        self.play(FadeIn(line), run_time=0.5)
        self.caption("c = 36: the line crosses twice. Two solutions.", 2)
        self.play(c.animate.set_value(81), run_time=1.5)
        self.caption("c = 81: still twice.", 1.5)
        self.play(c.animate.set_value(-36), run_time=2)
        self.caption("c = −36: it never crosses. No solutions.", 2)
        self.play(c.animate.set_value(0), run_time=1.5)
        self.click_point(9, 0, "(9, 0)", side=DOWN)
        self.caption("c = 0: the line just touches the bottom. Exactly one solution.")
        self.answer_card("(A)", "(x − 9)² = 0")


class L06(DesmosScene):
    KICKER = "LESSON 6"
    TITLE = "Let ~ do the algebra"

    def script(self):
        self.problem_card("If 3(x − 4) + 2 = 2x + 9, what is the value of x?")
        self.caption("Rename x to k. In Desmos, x is the graph's axis, so use another letter.", 3)
        self.caption("Left side in one [list], right side in another, with ~ between them.", 1)
        self.type_line("[3(k − 4) + 2] ~ [2k + 9]", speed=0.06)
        self.params_box(["k = 19", "RMSE = 0"])
        self.caption("Desmos finds the k that makes both sides equal. RMSE = 0 means it's exact.")
        self.answer_card("19", "Check: 3(15) + 2 = 47 and 2(19) + 9 = 47")


class L07(DesmosScene):
    KICKER = "LESSON 7"
    TITLE = "Percent chains"

    def script(self):
        self.problem_card("The number a is 40% less than the number b. The number b is 150% greater than 80. "
                          "What is the value of a?")
        self.caption("“40% less than b” means a is 60% of b.", 2.5)
        self.caption("“150% greater than 80” means b is 250% of 80.", 2.5)
        self.caption("The letters go in one list, what each one equals in the other, ~ between.", 1)
        self.type_line("[a, b] ~ [60% of b, 250% of 80]", speed=0.06)
        self.params_box(["a = 120", "b = 200", "RMSE = 0"])
        self.caption("Desmos solves every letter at once. Type “of” as a word.")
        self.answer_card("120")


class L08(DesmosScene):
    KICKER = "LESSON 8"
    TITLE = "Regression"
    WIN = (-1, 6, -2, 35)

    def script(self):
        self.problem_card("For the linear function g, the table shows x = 1, 2, 3, 4 and g(x) = 27, 24, 21, 18. "
                          "g(x) = mx + b. What is the value of b?")
        self.caption("Make a table: + then table. x goes in x₁, g(x) in y₁.", 1)
        self.table(["x₁", "y₁"], [1, 2, 3, 4], [27, 24, 21, 18])
        self.caption("Four points in a line.", 1.2)
        self.caption("Type the shape of the model with ~ instead of =.", 1)
        self.type_line("y₁ ~ mx₁ + b", graph=self.fn(lambda x: -3 * x + 30))
        self.params_box(["m = −3", "b = 30", "r² = 1"])
        self.caption("Desmos finds m and b. r² = 1 means the line fits every point.")
        self.answer_card("30")


class L09(DesmosScene):
    KICKER = "LESSON 9"
    TITLE = "Mean and median with lists"

    def script(self):
        self.problem_card("A student's quiz scores were 72, 85, 85, 90, 93, 61, and 88. "
                          "How much greater is the median of the scores than the mean?")
        self.caption("Name the list once. Square brackets, commas between.", 1)
        self.type_line("L = [72, 85, 85, 90, 93, 61, 88]", speed=0.05)
        self.caption("Ask for the median. Desmos sorts the list for you.", 1)
        self.type_line("median(L)", result="= 85")
        self.caption("Ask for the mean.", 1)
        self.type_line("mean(L)", result="= 82")
        self.caption("Subtract.", 1)
        self.type_line("85 − 82", result="= 3")
        self.answer_card("3")


class L10(DesmosScene):
    KICKER = "LESSON 10"
    TITLE = "Circles"
    WIN = (-27, 21, -10, 18)

    def script(self):
        self.problem_card("What is the radius of the circle in the xy-plane defined by (x + 3)² + (y − 4)² = 144?")
        self.caption("Type the equation as it is.", 1)
        self.type_line("(x + 3)² + (y − 4)² = 144",
                       graph=self.param(lambda t: -3 + 12 * math.cos(t), lambda t: 4 + 12 * math.sin(t), 0, TAU))
        self.caption("Read the width: the circle runs from x = −15 to x = 9.", 1)
        self.click_point(-15, 4, "(−15, 4)", side=LEFT)
        self.click_point(9, 4, "(9, 4)", side=RIGHT)
        self.caption("That's 24 across, so the radius is 12.")
        self.caption("Check with the rule: the number on the right is r², not r.", 1)
        self.type_line("√144", result="= 12")
        self.answer_card("12")


class L11(DesmosScene):
    KICKER = "LESSON 11"
    TITLE = "Exponential growth"
    WIN = (-1, 5, -500, 12000)

    def script(self):
        self.problem_card("y = 4,200(a)ˣ gives the predicted number of bacteria, y, in a sample x hours after it was "
                          "first measured. What was the number of bacteria first measured?")
        self.caption("Type it. Let a be a slider.", 1)
        a = ValueTracker(1.3)
        row = self.type_line("y = 4200aˣ", colored=True)
        self.slider_row("a", a, 0.5, 2)
        col = row["col"]
        curve = always_redraw(lambda: self.curve(lambda x: 4200 * a.get_value() ** x, col))
        self.play(FadeIn(curve), run_time=0.6)
        self.caption("Drag a and watch where the curve crosses the y-axis.", 0.4)
        self.play(a.animate.set_value(1.7), run_time=2)
        self.play(a.animate.set_value(0.7), run_time=2)
        self.play(a.animate.set_value(1.3), run_time=1.5)
        self.click_point(0, 4200, "(0, 4200)", side=LEFT)
        self.caption("It always crosses at 4,200. “First measured” means x = 0, and a⁰ = 1.")
        self.answer_card("4,200")


ORDER = ["Basics", "L01", "L02", "L03", "L04", "L05", "L06", "L07", "L08", "L09", "L10", "L11"]
