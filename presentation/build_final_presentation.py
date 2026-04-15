from __future__ import annotations

from datetime import date
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE
from pptx.util import Inches, Pt

OUT = Path(__file__).resolve().parent / "INTERNSHIP_EVALUATION_FINAL.pptx"

BG = RGBColor(248, 250, 252)
TITLE = RGBColor(18, 52, 86)
ACCENT = RGBColor(0, 128, 96)
TEXT = RGBColor(30, 41, 59)
MUTED = RGBColor(71, 85, 105)
WHITE = RGBColor(255, 255, 255)
BORDER = RGBColor(203, 213, 225)


def set_bg(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG


def add_header(slide, small: str, title: str, subtitle: str = ""):
    small_box = slide.shapes.add_textbox(Inches(0.6), Inches(0.28), Inches(12.0), Inches(0.3))
    p = small_box.text_frame.paragraphs[0]
    r = p.add_run()
    r.text = small.upper()
    r.font.name = "Calibri"
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = ACCENT

    title_box = slide.shapes.add_textbox(Inches(0.6), Inches(0.55), Inches(12.0), Inches(0.8))
    p = title_box.text_frame.paragraphs[0]
    r = p.add_run()
    r.text = title
    r.font.name = "Calibri"
    r.font.size = Pt(30)
    r.font.bold = True
    r.font.color.rgb = TITLE

    if subtitle:
        sub_box = slide.shapes.add_textbox(Inches(0.6), Inches(1.25), Inches(12.0), Inches(0.45))
        p = sub_box.text_frame.paragraphs[0]
        r = p.add_run()
        r.text = subtitle
        r.font.name = "Calibri"
        r.font.size = Pt(13)
        r.font.color.rgb = MUTED


def add_panel(slide, x, y, w, h, heading: str, bullets: list[str]):
    box = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, x, y, w, h)
    box.fill.solid()
    box.fill.fore_color.rgb = WHITE
    box.line.color.rgb = BORDER

    tf = box.text_frame
    tf.clear()
    tf.margin_left = Pt(12)
    tf.margin_right = Pt(10)
    tf.margin_top = Pt(10)
    tf.margin_bottom = Pt(10)

    p0 = tf.paragraphs[0]
    r0 = p0.add_run()
    r0.text = heading
    r0.font.name = "Calibri"
    r0.font.size = Pt(18)
    r0.font.bold = True
    r0.font.color.rgb = TITLE

    for b in bullets:
        p = tf.add_paragraph()
        p.text = b
        p.level = 0
        p.bullet = True
        p.font.name = "Calibri"
        p.font.size = Pt(14)
        p.font.color.rgb = TEXT


def add_slide_num(slide, idx: int, total: int):
    box = slide.shapes.add_textbox(Inches(12.0), Inches(7.0), Inches(1.0), Inches(0.25))
    p = box.text_frame.paragraphs[0]
    p.text = f"{idx}/{total}"
    p.font.name = "Calibri"
    p.font.size = Pt(10)
    p.font.color.rgb = MUTED


def build():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    total = 14

    # 1 Title
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(
        s,
        "Internship Evaluation",
        "Hybrid Quantum-Enhanced Object Detection and OCR",
        f"Mentor + Panel Evaluation | {date.today().strftime('%d %B %Y')}",
    )
    add_panel(
        s,
        Inches(0.7), Inches(2.0), Inches(12.0), Inches(3.9),
        "Project Snapshot",
        [
            "Domain: Computer Vision + OCR + Quantum ML benchmarking",
            "Classes: chip_packet, medicine_box, bottle",
            "Best available stack: YOLO + Classical SVM (RBF) + OCR Ensemble",
            "Research goal: measure where hybrid QML helps and where classical remains stronger",
        ],
    )
    add_slide_num(s, 1, total)

    # 2 Agenda + Intro
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Title + Agenda + Introduction", "Agenda and Internship Context")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(5.9), Inches(4.8),
        "Agenda",
        [
            "Project overview and architecture",
            "Methods, technologies, and QML comparison",
            "Internship goals and objective coverage",
            "Results and recommendation",
            "Future scope",
        ],
    )
    add_panel(
        s,
        Inches(6.8), Inches(1.9), Inches(5.9), Inches(4.8),
        "Introduction",
        [
            "QML means combining classical ML with quantum models",
            "Objective was evidence-based comparison, not assumption",
            "Focus: practical pipeline + innovation track",
            "Evaluation rounds: mentor and independent panel",
        ],
    )
    add_slide_num(s, 2, total)

    # 3 Overview
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Project Presentation", "Project Overview")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "What The System Does",
        [
            "Accepts full image input containing package objects",
            "Detects object region using YOLO",
            "Classifies ROI using classical and quantum-ready model families",
            "Extracts visible text using OCR ensemble (Tesseract + TrOCR)",
            "Returns annotated image + prediction + extracted text",
        ],
    )
    add_slide_num(s, 3, total)

    # 4 Architecture
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Project Presentation", "End-to-End Architecture")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Flow",
        [
            "Input Image -> OpenCV Preprocessing -> YOLO Detection",
            "Detection -> ROI Crop -> Feature Extraction",
            "Feature Vector -> Classical or Hybrid Quantum Classifier",
            "ROI -> OCR -> Final Response JSON + Visual Output",
            "Modes: full pipeline mode and ROI-only mode",
        ],
    )
    add_slide_num(s, 4, total)

    # 5 Workflow UI
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Project Presentation", "Quantum Vision Studio Workflow")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(5.9), Inches(4.8),
        "Control Tabs",
        [
            "OV: Overview",
            "WF: Workflow",
            "TR: Training",
            "BM: Benchmarks",
            "IN: Inference Lab",
            "PB: Project Brief",
        ],
    )
    add_panel(
        s,
        Inches(6.8), Inches(1.9), Inches(5.9), Inches(4.8),
        "What You Can Do",
        [
            "Run dataset readiness checks",
            "Train detector and ROI models",
            "Run comparison suites",
            "Generate benchmark report",
            "Run upload inference and review annotated outputs",
        ],
    )
    add_slide_num(s, 5, total)

    # 6 Dataset
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Project Presentation", "Dataset Summary")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Current Data Snapshot",
        [
            "ROI classifier dataset classes: chip_packet, medicine_box, bottle",
            "ROI counts: chip_packet ~1929, medicine_box ~555, bottle ~1755",
            "Total ROI images: ~4239",
            "Detector dataset uses YOLO train/val with image-label pairing",
            "Readiness checks are integrated in UI before training",
        ],
    )
    add_slide_num(s, 6, total)

    # 7 Methods
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Methods, Skills & Technology Used", "Core Technical Methods")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Methods",
        [
            "Preprocessing: denoising, contrast enhancement, thresholding",
            "Detection: YOLO for full-scene object localization",
            "Classification: ROI feature extraction + model-family comparison",
            "OCR: Tesseract and TrOCR with fallback policy",
            "Benchmarking: unified test split and metrics across models",
        ],
    )
    add_slide_num(s, 7, total)

    # 8 Model families
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Methods, Skills & Technology Used", "Classical vs Hybrid QML vs Pure Quantum")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(5.9), Inches(4.8),
        "Classical",
        [
            "Models: SVM RBF, Logistic Regression, Random Forest, MLP",
            "Pros: mature, stable, faster training, easier deployment",
            "Role: best current production baseline",
        ],
    )
    add_panel(
        s,
        Inches(6.8), Inches(1.9), Inches(5.9), Inches(4.8),
        "Hybrid Quantum / Pure Quantum",
        [
            "Hybrid models: QSVM kernels + VQC variants",
            "Pros: innovation, research value, some competitive results",
            "Cons: slower, higher complexity, inconsistent gains",
            "Pure quantum vision not practical yet for this data scale",
        ],
    )
    add_slide_num(s, 8, total)

    # 9 Skills tech
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Methods, Skills & Technology Used", "Skills and Technologies")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(5.9), Inches(4.8),
        "Technology Stack",
        [
            "Python, OpenCV, PyTorch, Ultralytics YOLO",
            "Qiskit + Qiskit Machine Learning",
            "Flask backend + React frontend",
            "Tesseract OCR + TrOCR",
        ],
    )
    add_panel(
        s,
        Inches(6.8), Inches(1.9), Inches(5.9), Inches(4.8),
        "Skills Gained",
        [
            "Hybrid AI system design",
            "QML model experimentation and interpretation",
            "Benchmark design and reporting",
            "Presentation-focused product communication",
        ],
    )
    add_slide_num(s, 9, total)

    # 10 Goals part 1
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Goals & Objective of Internship", "Objective Coverage I")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Application, Knowledge, Exploration, Identification",
        [
            "Application: delivered a working detection-classification-OCR system",
            "Knowledge: learned QML encodings, kernels, and practical constraints",
            "Exploration: tested multiple classical and quantum model families",
            "Identification: identified production-safe vs research-focused options",
        ],
    )
    add_slide_num(s, 10, total)

    # 11 Goals part 2
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Goals & Objective of Internship", "Objective Coverage II")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Innovation, Engagement, Evaluation, Demonstration",
        [
            "Innovation: hybrid QML benchmark framework inside practical pipeline",
            "Engagement: iterative implementation across CV, OCR, QML, and UI",
            "Evaluation: metric-driven comparison with reproducible workflow",
            "Demonstration: UI-based live demo and explainable recommendation",
            "Process note: aligned with backlog discipline and sprint-style execution",
        ],
    )
    add_slide_num(s, 11, total)

    # 12 Results summary
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Results", "Performance Highlights")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Measured Outcome",
        [
            "Best available stack: YOLO + Classical SVM (RBF) + OCR ensemble",
            "Classical models provided strongest average reliability",
            "At least one quantum kernel model reached competitive top accuracy",
            "Quantum family showed high variance and longer training time",
        ],
    )
    add_slide_num(s, 12, total)

    # 13 Result interpretation
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Results", "Interpretation for Evaluation")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(5.9), Inches(4.8),
        "Production Decision",
        [
            "Deploy classical winner for current reliability and efficiency",
            "Use saved benchmark workflow for repeatable evidence",
            "Keep detector + OCR integration practical and stable",
        ],
    )
    add_panel(
        s,
        Inches(6.8), Inches(1.9), Inches(5.9), Inches(4.8),
        "Research Decision",
        [
            "Continue hybrid QML as innovation track",
            "Focus on cases where QML offers measurable gain",
            "Avoid claiming quantum superiority without benchmark evidence",
        ],
    )
    add_slide_num(s, 13, total)

    # 14 future
    s = prs.slides.add_slide(prs.slide_layouts[6])
    set_bg(s)
    add_header(s, "Future Scope", "Next Steps")
    add_panel(
        s,
        Inches(0.7), Inches(1.9), Inches(12.0), Inches(4.8),
        "Roadmap",
        [
            "Build true end-to-end validation on challenging full-scene test images",
            "Improve OCR robustness for glare, blur, and low-resolution labels",
            "Expand QML experiments with new kernels/encodings and better feature compression",
            "Add stronger project-process tracking artifacts for evaluation governance",
            "Final message: classical for deployment, hybrid quantum for innovation",
        ],
    )
    add_slide_num(s, 14, total)

    prs.save(OUT)
    print(f"Saved: {OUT}")


if __name__ == "__main__":
    build()
