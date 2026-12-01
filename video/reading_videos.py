"""StudyFox Reading traps videos (silent, with subtitles): one per trap, on that trap's example from the
Reading page (reading_traps.json, exported from js/canvas/reading.js). Same caption system as the Desmos
videos: say/read cues become subtitles in every language in captions/.

Render:  .venv/Scripts/python render.py --reading
Preview: .venv/Scripts/manim -ql reading_videos.py T1
"""
import json
from desmos_kit import *

SERIF_R = "Georgia"
DATA = {t["n"]: t for t in json.loads((HERE / "reading_traps.json").read_text(encoding="utf8"))}

# Per trap: the trap's one-line meaning, the sentence to highlight, and what to look for / predict.
SCRIPT = {
    1: dict(short="Says the reverse of what the text or question needs.",
            key="grazing by bison increases the variety of wildflower species",
            ask="Read the question first. It asks for a finding that would support Whitfield's hypothesis, so the answer must point the same way.",
            own="In your own words: more bison grazing should mean more kinds of wildflowers."),
    2: dict(short="Copies words from the text but doesn't answer the question.",
            key="by making it easier to drive downtown, they drew even more cars into city centers",
            ask="Read the question first. It asks for the main idea: what the whole text is about.",
            own="In your own words: Ortiz says the garages made traffic worse, not better."),
    3: dict(short="Always, never, all, must, proves: stronger than the text.",
            key="34 of the tagged turtles returned to nest on the same beach",
            ask="Read the question first. The answer must be supported by the text, and be no stronger than the text.",
            own="In your own words: most of these turtles came back to the same beach."),
    4: dict(short="Might be true, but the text never says it.",
            key="60 percent of people who borrowed a tool had not checked out anything from the library in the previous year",
            ask="Read the question first. It asks what you can conclude from the text alone.",
            own="In your own words: the tools brought in people who hadn't been using the library."),
    5: dict(short="True, but it answers a different question.",
            key="Most people picture glaciers as slow and silent.",
            ask="Read the question first. It asks only about the job of the first sentence.",
            own="In your own words: the first sentence gives a common view, and the next sentence pushes back with “But.”"),
    6: dict(short="One part fits, the other part doesn't.",
            key="cities can support bees better by planting more flowers than by adding more hives",
            ask="Read the question first. It asks for the main idea.",
            own="In your own words: more hives can hurt wild bees, and more flowers would help."),
    7: dict(short="Compares things the text or table never compares.",
            key="adding a small amount of coffee grounds helps basil sprout, but adding a large amount does not",
            ask="Read the question first, then the claim in the text. The data has to support the whole claim.",
            own="In your own words: a little coffee grounds helps and a lot doesn't. You need numbers for both halves."),
}


def wrap_lines(text, n):
    words, lines, cur = text.split(" "), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w.replace("\u0001", "").replace("\u0002", "")) > n:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur:
        lines.append(cur)
    return lines


def esc_markup(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def para(text, width_chars, size, key=None, color=INK, weight=NORMAL, font=SERIF_R, hl="#fbe7a1"):
    """A wrapped paragraph. With key, that phrase gets a highlighter background (same layout as without)."""
    marked = text.replace(key, "\u0001" + key + "\u0002") if key and key in text else text
    out, on = [], False
    for line in wrap_lines(marked, width_chars):
        s = f'<span bgcolor="{hl}">' if on else ""
        for ch in line:
            if ch == "\u0001":
                s += f'<span bgcolor="{hl}">'
                on = True
            elif ch == "\u0002":
                s += "</span>"
                on = False
            else:
                s += esc_markup(ch)
        if on:
            s += "</span>"
        out.append(s)
    lines = VGroup(*[MarkupText(l if l else " ", font=font, font_size=size, color=color, weight=weight) for l in out])
    return lines.arrange(DOWN, aligned_edge=LEFT, buff=0.13)


class TrapScene(Scene):
    N = 1

    def construct(self):
        self.cues = []
        t, sc = DATA[self.N], SCRIPT[self.N]
        self.build(t, sc)
        self.play_steps(t, sc)
        self.wait(1.0)
        DesmosScene.end_cue(self)
        (HERE / "media" / "cues").mkdir(parents=True, exist_ok=True)
        (HERE / "media" / "cues" / f"{type(self).__name__}.json").write_text(json.dumps(self.cues, ensure_ascii=False, indent=1), encoding="utf8")

    # captions: reuse the Desmos scenes' cue logic
    now = DesmosScene.now
    end_cue = DesmosScene.end_cue
    say = DesmosScene.say
    read = DesmosScene.read

    def build(self, t, sc):
        k = T(f"TRAP {t['n']} OF 7", 18, GREEN, BOLD)
        ttl = T(t["name"], 30, INK, BOLD)
        head = VGroup(k, ttl).arrange(RIGHT, buff=0.3, aligned_edge=DOWN).to_corner(UL, buff=0.32)
        self.add(head, T("StudyFox", 22, GREEN, BOLD).to_corner(UR, buff=0.36))
        L0, L1, Y0 = -6.95, -0.35, 3.05
        left = RoundedRectangle(corner_radius=0.14, width=L1 - L0, height=6.6, fill_color=WHITE, fill_opacity=1, stroke_color=LINE, stroke_width=2)
        left.move_to([(L0 + L1) / 2, Y0 - 3.3, 0])
        self.add(left)
        lab = T("THE TEXT", 14, MUTED, BOLD).move_to([L0 + 0.3, Y0 - 0.3, 0], aligned_edge=LEFT)
        self.passage = para(t["passage"], 50, 21)
        self.passage_hl = para(t["passage"], 50, 21, key=sc["key"])
        for p in (self.passage, self.passage_hl):
            if p.width > L1 - L0 - 0.6:
                p.scale_to_fit_width(L1 - L0 - 0.6)
            p.next_to(lab, DOWN, buff=0.16, aligned_edge=LEFT)
        parts = [lab, self.passage]
        bottom = self.passage
        if t["table"]:
            rows = VGroup()
            for i, (a, b) in enumerate(t["table"]):
                w = BOLD if i == 0 else NORMAL
                rows.add(VGroup(T(a, 18, INK, w, font=SERIF_R), T(b, 18, INK, w, font=SERIF_R)))
            colw = max(r[0].width for r in rows) + 0.5
            for i, r in enumerate(rows):
                r[0].move_to([0, -i * 0.4, 0], aligned_edge=LEFT)
                r[1].move_to([colw + r[1].width / 2, -i * 0.4, 0])
            rows.next_to(bottom, DOWN, buff=0.25, aligned_edge=LEFT)
            parts.append(rows)
            bottom = rows
        qlab = T("THE QUESTION", 14, MUTED, BOLD).next_to(bottom, DOWN, buff=0.3, aligned_edge=LEFT)
        self.question = para(t["question"], 46, 21, weight=BOLD)
        if self.question.width > L1 - L0 - 0.6:
            self.question.scale_to_fit_width(L1 - L0 - 0.6)
        self.question.next_to(qlab, DOWN, buff=0.14, aligned_edge=LEFT)
        parts += [qlab, self.question]
        self.add(*parts)

        # Choices on the right
        R0, R1 = -0.1, 6.95
        self.cards = []
        y = Y0
        for c in t["choices"]:
            txt = para(c["text"], 40, 19)
            if txt.width > R1 - R0 - 1.0:
                txt.scale_to_fit_width(R1 - R0 - 1.0)
            h = txt.height + 0.75
            box = RoundedRectangle(corner_radius=0.14, width=R1 - R0, height=h, fill_color=WHITE, fill_opacity=1, stroke_color=LINE, stroke_width=2)
            box.move_to([(R0 + R1) / 2, y - h / 2, 0])
            dot = Circle(radius=0.19, stroke_color="#c9cfcb", stroke_width=2, fill_color=WHITE, fill_opacity=1).move_to([R0 + 0.35, y - 0.66, 0])
            let = T(c["letter"], 15, INK, BOLD).move_to(dot)
            txt.move_to([R0 + 0.7, y - 0.52, 0], aligned_edge=UL)
            self.add(box, dot, let, txt)
            self.cards.append(dict(c=c, box=box, dot=dot, let=let, txt=txt))
            y -= h + 0.16

    def tag(self, card, label, fill, ink):
        t = T(label, 14, ink, BOLD)
        bg = RoundedRectangle(corner_radius=0.14, width=t.width + 0.3, height=t.height + 0.16, fill_color=fill, fill_opacity=1, stroke_width=0)
        g = VGroup(bg, t)
        t.move_to(bg)
        g.move_to(card["box"].get_corner(UR) + LEFT * (g.width / 2 + 0.14) + DOWN * (g.height / 2 + 0.08))
        return g

    def play_steps(self, t, sc):
        cards = self.cards
        feat = next(c for c in cards if c["c"]["tag"].startswith("This lesson"))
        right = next(c for c in cards if c["c"]["tag"] == "Correct")
        self.read(f"Trap {t['n']} of 7: {t['name']}. {sc['short']}")

        r = SurroundingRectangle(self.question, buff=0.1, corner_radius=0.08, stroke_color=GREEN, stroke_width=4)
        self.say(sc["ask"], step=1)
        self.play(Create(r), run_time=0.5)
        self.end_cue_hold()

        self.say(sc["own"], step=2)
        self.play(FadeOut(r), FadeOut(self.passage), FadeIn(self.passage_hl), run_time=0.6)
        self.end_cue_hold()

        self.say(f"Name the trap in each wrong choice. Choice {feat['c']['letter']} is this lesson's trap, {t['name']}: {feat['c']['why']}", step=3)
        anims = []
        for c in cards:
            if c is right:
                continue
            name = c["c"]["tag"].replace("This lesson’s trap: ", "").replace("Trap: ", "")
            is_f = c is feat
            line = VGroup(*[Line(l.get_left(), l.get_right(), stroke_color="#b42318" if not is_f else "#a06a00", stroke_width=2.5) for l in c["txt"]])
            pill = self.tag(c, name, "#f9a825" if is_f else "#fff8ec", INK if is_f else "#6b4a00")
            anims.append(AnimationGroup(c["box"].animate.set_stroke("#f9a825" if is_f else LINE, 4 if is_f else 2),
                                        c["txt"].animate.set_opacity(0.45), Create(line), FadeIn(pill, shift=DOWN * 0.05)))
        self.play(LaggedStart(*anims, lag_ratio=0.5), run_time=2.2)
        self.end_cue_hold()

        self.say(f"Pick what's left: choice {right['c']['letter']}. {right['c']['why']}", step=4)
        pill = self.tag(right, "Correct", "#e6f2eb", GREEN)
        self.play(right["box"].animate.set_stroke(GREEN, 4).set_fill("#f3f7f4"), right["dot"].animate.set_fill(GREEN).set_stroke(GREEN), right["let"].animate.set_color(WHITE), FadeIn(pill), run_time=0.6)

    def end_cue_hold(self):
        """Hold until the current caption has been up long enough to read (without closing it)."""
        c = self.cues[-1]
        need = max(1.5, len(c["text"]) * 0.052) - (self.now() - c["start"])
        if need > 0.05:
            self.wait(need)


class T1(TrapScene): N = 1
class T2(TrapScene): N = 2
class T3(TrapScene): N = 3
class T4(TrapScene): N = 4
class T5(TrapScene): N = 5
class T6(TrapScene): N = 6
class T7(TrapScene): N = 7

ORDER = ["T1", "T2", "T3", "T4", "T5", "T6", "T7"]
