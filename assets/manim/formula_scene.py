"""Manim scene for math / formula segments, styled to match the HTML + Remotion
design system (same palette, 1920x1080, 30fps, dark ground).

Run (renders MP4 to media/videos/formula_scene/1080p30/):
    manim -pqh --resolution 1920,1080 --fps 30 formula_scene.py FormulaDerivation

Requires: manim (pip install manim) + a LaTeX distribution (MiKTeX / TeX Live).
"""
from manim import *

# --- shared design tokens (keep in sync with theme.ts / film.js) ---
config.background_color = "#06121A"
config.pixel_width = 1920
config.pixel_height = 1080
config.frame_rate = 30

CYAN = "#00E5FF"
INK = "#BFE9F2"
ORANGE = "#FF6A00"
DIM = "#5b7d8a"


class FormulaDerivation(Scene):
    def construct(self):
        title = Text("SOFTMAX · 从 logits 到概率", font="Microsoft YaHei", color=INK, font_size=40)
        title.to_edge(UP, buff=0.7)
        self.play(FadeIn(title, shift=DOWN * 0.2), run_time=0.6)

        # 1) the definition
        eq = MathTex(
            r"z_i = \frac{e^{x_i}}{\sum_{j} e^{x_j}}",
            color=CYAN,
        ).scale(1.6)
        self.play(Write(eq), run_time=1.2)
        self.wait(0.4)

        # 2) highlight the normaliser, explain
        summ = eq.get_part_by_tex(r"\sum_{j} e^{x_j}")
        note = Text("归一化：分母保证概率和为 1", font="Microsoft YaHei", color=DIM, font_size=30)
        note.next_to(eq, DOWN, buff=0.9)
        self.play(Circumscribe(summ, color=ORANGE), FadeIn(note, shift=DOWN * 0.2), run_time=0.8)
        self.wait(0.6)

        # 3) transform to the log form (stable computation)
        log_eq = MathTex(
            r"\log z_i = x_i - \log \sum_{j} e^{x_j}",
            color=CYAN,
        ).scale(1.5)
        log_eq.move_to(eq)
        self.play(TransformMatchingTex(eq, log_eq), FadeOut(note), run_time=1.1)
        self.wait(0.4)

        # 4) boxed conclusion
        box = SurroundingRectangle(log_eq, color=ORANGE, buff=0.3, corner_radius=0.1)
        tag = Text("log-sum-exp（数值稳定）", font="Microsoft YaHei", color=ORANGE, font_size=30)
        tag.next_to(box, DOWN, buff=0.6)
        self.play(Create(box), FadeIn(tag, shift=UP * 0.2), run_time=0.8)
        self.wait(1.0)

        self.play(FadeOut(title), FadeOut(log_eq), FadeOut(box), FadeOut(tag), run_time=0.6)
