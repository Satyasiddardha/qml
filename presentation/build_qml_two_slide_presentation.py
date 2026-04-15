from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt


ROOT = Path(__file__).resolve().parents[1]
REPORT_PATH = ROOT / "artifacts" / "benchmark_report.json"
OUT_PATH = Path(__file__).resolve().parent / "QML_OBJECT_DETECTION_OCR_2_SLIDE_OVERVIEW.pptx"
RESULT_OUT_PATH = Path(__file__).resolve().parent / "QML_OBJECT_DETECTION_OCR_2_SLIDE_WITH_RESULTS.pptx"

NAVY = RGBColor(9, 25, 47)
MIDNIGHT = RGBColor(13, 38, 65)
TEAL = RGBColor(0, 148, 132)
CYAN = RGBColor(79, 209, 197)
AMBER = RGBColor(245, 158, 11)
SLATE = RGBColor(71, 85, 105)
TEXT = RGBColor(30, 41, 59)
MUTED = RGBColor(100, 116, 139)
WHITE = RGBColor(255, 255, 255)
SOFT = RGBColor(241, 245, 249)
LINE = RGBColor(203, 213, 225)
PALE_TEAL = RGBColor(224, 242, 241)
PALE_AMBER = RGBColor(255, 247, 237)
PALE_BLUE = RGBColor(226, 232, 240)


def load_report() -> dict[str, Any]:
    if not REPORT_PATH.exists():
        return {}
    return json.loads(REPORT_PATH.read_text(encoding="utf-8"))


def fmt_pct(value: Any) -> str:
    try:
        return f"{float(value) * 100:.1f}%"
    except (TypeError, ValueError):
        return "n/a"


def get_metric_text(report: dict[str, Any]) -> dict[str, str]:
    detector = (report.get("detector_benchmarks") or [{}])[0]
    classifiers = report.get("classifier_benchmarks") or []
    top_classical = next((m for m in classifiers if m.get("name") == "Classical SVM (RBF)"), {})
    qsvc_amp = next((m for m in classifiers if m.get("name") == "QSVM ZZ Kernel Linear (amplitude)"), {})
    recommended = report.get("recommended_pipeline") or {}
    leaderboard = (report.get("leaderboard") or [{}])[0]
    return {
        "detector": (
            f"Detector: YOLO achieved mAP50 {fmt_pct(detector.get('mAP50'))}, "
            f"mAP50-95 {fmt_pct(detector.get('mAP50_95'))}, precision {fmt_pct(detector.get('precision'))}, "
            f"recall {fmt_pct(detector.get('recall'))}."
        ),
        "classical": (
            f"Best classical ROI model: SVM (RBF) reached {fmt_pct(top_classical.get('accuracy'))} "
            f"accuracy and {fmt_pct(top_classical.get('macro_f1'))} macro F1."
        ),
        "quantum": (
            f"Best QML ROI model: QSVM ZZ Kernel with amplitude encoding reached "
            f"{fmt_pct(qsvc_amp.get('accuracy'))} accuracy and {fmt_pct(qsvc_amp.get('macro_f1'))} macro F1."
        ),
        "recommended": (
            f"Recommended full stack: YOLO + {recommended.get('classifier_name', 'best classifier')} + OCR ensemble "
            f"with composite proxy score {fmt_pct(leaderboard.get('accuracy'))}."
        ),
    }


def set_background(slide, main: RGBColor = SOFT) -> None:
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = main


def add_accent_background(slide) -> None:
    band = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.RECTANGLE,
        Inches(0),
        Inches(0),
        Inches(13.333),
        Inches(1.34),
    )
    band.fill.solid()
    band.fill.fore_color.rgb = NAVY
    band.line.fill.background()

    orb = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.OVAL,
        Inches(10.6),
        Inches(-0.72),
        Inches(3.6),
        Inches(3.6),
    )
    orb.fill.solid()
    orb.fill.fore_color.rgb = MIDNIGHT
    orb.line.fill.background()

    small = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.OVAL,
        Inches(9.68),
        Inches(0.38),
        Inches(1.2),
        Inches(1.2),
    )
    small.fill.solid()
    small.fill.fore_color.rgb = TEAL
    small.line.fill.background()


def add_textbox(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    text: str,
    size: int,
    color: RGBColor = TEXT,
    bold: bool = False,
    font: str = "Aptos",
    align: PP_ALIGN | None = None,
) -> None:
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.margin_left = Pt(0)
    tf.margin_right = Pt(0)
    tf.margin_top = Pt(0)
    tf.margin_bottom = Pt(0)
    p = tf.paragraphs[0]
    if align is not None:
        p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color


def add_header(slide, kicker: str, title: str, subtitle: str) -> None:
    add_textbox(slide, 0.62, 0.25, 5.2, 0.25, kicker.upper(), 10, CYAN, True)
    add_textbox(slide, 0.62, 0.52, 9.2, 0.52, title, 24, WHITE, True, "Aptos Display")
    add_textbox(slide, 0.62, 1.02, 9.6, 0.26, subtitle, 10, RGBColor(203, 213, 225))


def add_panel(
    slide,
    x: float,
    y: float,
    w: float,
    h: float,
    title: str,
    bullets: list[str],
    fill: RGBColor = WHITE,
    title_color: RGBColor = NAVY,
    accent: RGBColor = TEAL,
) -> None:
    box = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE,
        Inches(x),
        Inches(y),
        Inches(w),
        Inches(h),
    )
    box.fill.solid()
    box.fill.fore_color.rgb = fill
    box.line.color.rgb = LINE
    box.line.width = Pt(0.8)

    stripe = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE,
        Inches(x + 0.13),
        Inches(y + 0.17),
        Inches(0.08),
        Inches(h - 0.34),
    )
    stripe.fill.solid()
    stripe.fill.fore_color.rgb = accent
    stripe.line.fill.background()

    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = Pt(20)
    tf.margin_right = Pt(12)
    tf.margin_top = Pt(11)
    tf.margin_bottom = Pt(8)

    p0 = tf.paragraphs[0]
    r0 = p0.add_run()
    r0.text = title
    r0.font.name = "Aptos Display"
    r0.font.size = Pt(13.5)
    r0.font.bold = True
    r0.font.color.rgb = title_color

    for bullet in bullets:
        p = tf.add_paragraph()
        p.text = bullet
        p.level = 0
        p.font.name = "Aptos"
        p.font.size = Pt(9.7)
        p.font.color.rgb = TEXT
        p.space_before = Pt(2)


def add_metric_card(slide, x: float, y: float, w: float, label: str, value: str, accent: RGBColor) -> None:
    card = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE,
        Inches(x),
        Inches(y),
        Inches(w),
        Inches(0.72),
    )
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = LINE

    dot = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.OVAL,
        Inches(x + 0.17),
        Inches(y + 0.24),
        Inches(0.22),
        Inches(0.22),
    )
    dot.fill.solid()
    dot.fill.fore_color.rgb = accent
    dot.line.fill.background()
    add_textbox(slide, x + 0.5, y + 0.13, w - 0.6, 0.18, label.upper(), 7.5, MUTED, True)
    add_textbox(slide, x + 0.5, y + 0.34, w - 0.6, 0.25, value, 9.4, NAVY, True)


def add_arrow(slide, x1: float, y1: float, x2: float, y2: float) -> None:
    connector = slide.shapes.add_connector(
        MSO_CONNECTOR.STRAIGHT,
        Inches(x1),
        Inches(y1),
        Inches(x2),
        Inches(y2),
    )
    connector.line.color.rgb = TEAL
    connector.line.width = Pt(1.8)
    connector.line.end_arrowhead = True


def add_pipeline_step(slide, x: float, y: float, label: str, sublabel: str, fill: RGBColor) -> None:
    shape = slide.shapes.add_shape(
        MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE,
        Inches(x),
        Inches(y),
        Inches(1.55),
        Inches(0.72),
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill
    shape.line.color.rgb = LINE
    tf = shape.text_frame
    tf.clear()
    tf.margin_left = Pt(5)
    tf.margin_right = Pt(5)
    tf.margin_top = Pt(6)
    tf.margin_bottom = Pt(4)
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = label
    r.font.name = "Aptos Display"
    r.font.size = Pt(10.5)
    r.font.bold = True
    r.font.color.rgb = NAVY
    p2 = tf.add_paragraph()
    p2.alignment = PP_ALIGN.CENTER
    r2 = p2.add_run()
    r2.text = sublabel
    r2.font.name = "Aptos"
    r2.font.size = Pt(7.4)
    r2.font.color.rgb = SLATE


def add_footer(slide, index: int, statement: str) -> None:
    add_textbox(slide, 0.65, 7.06, 10.8, 0.22, statement, 8.4, MUTED)
    add_textbox(slide, 12.25, 7.05, 0.55, 0.2, f"{index}/2", 8.4, MUTED, True, align=PP_ALIGN.RIGHT)


def build_slide_one(prs: Presentation) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_background(slide)
    add_accent_background(slide)
    add_header(
        slide,
        "Slide 1",
        "Why Quantum and Why QML for Object Detection + OCR?",
        "Problem framing, QML motivation, and where quantum can realistically help.",
    )

    add_panel(
        slide,
        0.62,
        1.68,
        3.95,
        2.03,
        "Problem Statement",
        [
            "Images contain glare, clutter, scale changes, occlusion, and low contrast text.",
            "The system must detect the object, classify its ROI, and extract readable label text.",
            "Target classes: chip packet, medicine box, and bottle, with unknown objects flagged safely.",
        ],
        fill=WHITE,
        accent=AMBER,
    )

    add_panel(
        slide,
        4.75,
        1.68,
        3.9,
        2.03,
        "Why Quantum?",
        [
            "Quantum states can represent high-dimensional feature interactions through superposition.",
            "Entanglement lets circuits model correlations between compressed visual features.",
            "Quantum kernels test whether a quantum feature space gives cleaner class separation.",
        ],
        fill=PALE_TEAL,
        accent=TEAL,
    )

    add_panel(
        slide,
        8.83,
        1.68,
        3.9,
        2.03,
        "Why QML?",
        [
            "Raw images are too large for near-term pure quantum processing.",
            "Hybrid QML keeps OpenCV, YOLO, and OCR practical while testing quantum classifiers.",
            "It gives evidence-based comparison against strong classical baselines.",
        ],
        fill=WHITE,
        accent=CYAN,
    )

    add_panel(
        slide,
        0.62,
        4.0,
        5.95,
        2.15,
        "Where Quantum Can Outperform Classical Models",
        [
            "Small or medium datasets where kernel choice matters more than massive training data.",
            "Decision boundaries driven by nonlinear feature interactions that are hard for simple models.",
            "Problems where the quantum feature map is difficult to simulate classically at useful scale.",
            "Future hardware scenarios where quantum kernel evaluation or sampling becomes faster.",
        ],
        fill=WHITE,
        accent=TEAL,
    )

    add_panel(
        slide,
        6.78,
        4.0,
        5.95,
        2.15,
        "Important Reality Check",
        [
            "For full high-resolution images, classical CNNs and detectors remain the practical leader today.",
            "The right question is not 'quantum always wins', but 'where does hybrid QML add measurable value?'",
            "This project is designed as a fair benchmark platform to answer that question.",
        ],
        fill=PALE_AMBER,
        accent=AMBER,
    )

    add_footer(
        slide,
        1,
        "Positioning: classical vision handles image scale; QML investigates whether quantum feature spaces improve ROI classification.",
    )


def build_slide_two(prs: Presentation, metrics: dict[str, str]) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_background(slide)
    add_accent_background(slide)
    add_header(
        slide,
        "Slide 2",
        "Approach, Uses, and Results",
        "A hybrid computer-vision pipeline with quantum-ready ROI classification and measured benchmark outcomes.",
    )

    y = 1.63
    steps = [
        ("Input", "image"),
        ("Preprocess", "OpenCV"),
        ("Detect", "YOLO / R-CNN"),
        ("ROI", "crop object"),
        ("Features", "CNN + HOG"),
        ("QML", "QSVC / VQC"),
        ("OCR", "text output"),
    ]
    x0 = 0.62
    gap = 1.76
    for i, (label, sublabel) in enumerate(steps):
        add_pipeline_step(slide, x0 + i * gap, y, label, sublabel, PALE_BLUE if i % 2 == 0 else WHITE)
        if i < len(steps) - 1:
            add_arrow(slide, x0 + i * gap + 1.55, y + 0.36, x0 + (i + 1) * gap - 0.06, y + 0.36)

    add_panel(
        slide,
        0.62,
        2.67,
        4.05,
        2.0,
        "Project Approach",
        [
            "Preprocess images using denoising, contrast enhancement, and binarization.",
            "Detect objects with YOLO or Faster R-CNN, then crop each ROI.",
            "Extract ResNet18, HOG, LBP, and color histogram features.",
            "Compress features using scaling, selection, and PCA before quantum encoding.",
        ],
        fill=WHITE,
        accent=TEAL,
    )

    add_panel(
        slide,
        4.88,
        2.67,
        3.78,
        2.0,
        "QML Branch",
        [
            "Angle encoding maps compressed features to qubit rotations.",
            "Amplitude encoding maps normalized features to quantum state amplitudes.",
            "QSVC uses ZZFeatureMap or PauliFeatureMap fidelity kernels.",
            "VQC tests trainable circuits using RealAmplitudes and EfficientSU2 ansatzes.",
        ],
        fill=PALE_TEAL,
        accent=CYAN,
    )

    add_panel(
        slide,
        8.87,
        2.67,
        3.86,
        2.0,
        "Practical Uses",
        [
            "Retail and inventory package recognition.",
            "Medicine box identification and label reading.",
            "Bottle/product OCR for visible labels.",
            "Research benchmark for classical vs hybrid quantum ML.",
        ],
        fill=WHITE,
        accent=AMBER,
    )

    add_panel(
        slide,
        0.62,
        4.95,
        12.11,
        1.54,
        "Benchmark Results",
        [
            metrics["detector"],
            metrics["classical"],
            metrics["quantum"],
            metrics["recommended"],
        ],
        fill=PALE_AMBER,
        accent=AMBER,
    )

    add_textbox(
        slide,
        0.82,
        6.67,
        11.55,
        0.22,
        "Result interpretation: QML is valuable as the research layer and matched the best ROI accuracy in the amplitude-QSVM run; the measured production recommendation still selects the strongest full-pipeline stack.",
        8.2,
        MUTED,
    )

    add_footer(
        slide,
        2,
        "Final message: deploy the best measured stack today, keep the QML branch for controlled experiments and future quantum advantage.",
    )


def build() -> Path:
    report = load_report()
    metrics = get_metric_text(report)

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    build_slide_one(prs)
    build_slide_two(prs, metrics)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    try:
        prs.save(OUT_PATH)
        return OUT_PATH
    except PermissionError:
        prs.save(RESULT_OUT_PATH)
        return RESULT_OUT_PATH


if __name__ == "__main__":
    print(build())
