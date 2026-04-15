import React from "react";

const INPUT_HINTS = [
  "Labeled ROI dataset and class folders.",
  "Prepared ROI features and selected model families.",
  "Trained artifacts and recorded benchmark metrics.",
  "Input image and selected inference mode.",
  "Benchmark and inference outputs for stakeholder review.",
];

const OUTPUT_HINTS = [
  "Clean training-ready ROI data.",
  "Model checkpoints for comparison.",
  "Ranked benchmark leaderboard.",
  "Annotated detections and OCR text.",
  "Presentation-ready dashboard narrative.",
];

const STEP_DETAIL_HINTS = [
  {
    focus: "Data is organized into clear ROI class groups.",
    tooling: "Dataset preparation, validation checks, folder structure review.",
    purpose: "This step ensures every later benchmark is built on consistent labeled samples.",
  },
  {
    focus: "The same ROI feature space is pushed through classical and quantum-ready training lanes.",
    tooling: "ROI encoder, QSVM or VQC training, classical baselines, artifact export.",
    purpose: "This is where the project compares learning quality instead of relying on one model family only.",
  },
  {
    focus: "All trained models are ranked using the same evaluation metrics.",
    tooling: "Accuracy, macro F1, training time, benchmark report generation.",
    purpose: "This stage converts raw experiments into a deployable recommendation.",
  },
  {
    focus: "A real image is sent through the chosen runtime path.",
    tooling: "Detection, classification, OCR, annotated output rendering.",
    purpose: "This proves the work is not only experimental but usable in an end-to-end application.",
  },
  {
    focus: "Results are translated into a clear decision story.",
    tooling: "Dashboard, charts, architecture view, presentation outputs.",
    purpose: "This step turns technical results into something reviewers and stakeholders can understand quickly.",
  },
];

export default function WorkflowView({ flowSteps, activeStep, setActiveStep }) {
  const step = flowSteps[activeStep] || flowSteps[0];
  const total = flowSteps.length || 1;
  const progressPct = ((activeStep + 1) / total) * 100;
  const safeIndex = Math.min(Math.max(activeStep, 0), INPUT_HINTS.length - 1);
  const stepTitle = step?.title.replace(/^\d+\.\s*/, "") || "Pipeline Step";
  const activeDetail = STEP_DETAIL_HINTS[safeIndex];

  return (
    <div className="page-grid workflow-layout">
      <section className="workflow-list panel-card">
        <div className="panel-title-row">
          <div>
            <p className="eyebrow">Workflow Navigator</p>
            <h3>Execution sequence</h3>
          </div>
          <span className="chip">{`${activeStep + 1}/${total}`}</span>
        </div>
        <div className="workflow-progress">
          <div className="workflow-progress-bar" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="workflow-step-list">
          {flowSteps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              className={`workflow-step ${activeStep === index ? "active" : ""}`}
              onClick={() => setActiveStep(index)}
            >
              <span className="workflow-index">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{item.title.replace(/^\d+\.\s*/, "")}</strong>
                <p>{item.text}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="workflow-focus panel-card">
        <p className="eyebrow">Step Detail</p>
        <h3>{stepTitle}</h3>
        <p className="workflow-focus-lead">
          This panel explains only the currently selected step and what happens inside it.
        </p>

        <article className="workflow-step-spotlight">
          <span className="workflow-spotlight-index">{String(activeStep + 1).padStart(2, "0")}</span>
          <div>
            <strong>What happens here</strong>
            <p>{activeDetail.focus}</p>
          </div>
        </article>

        <div className="workflow-detail-grid">
          <article className="workflow-detail-card">
            <span>Input</span>
            <p>{INPUT_HINTS[safeIndex]}</p>
          </article>
          <article className="workflow-detail-card">
            <span>Process</span>
            <p>{step?.text}</p>
          </article>
          <article className="workflow-detail-card">
            <span>Output</span>
            <p>{OUTPUT_HINTS[safeIndex]}</p>
          </article>
          <article className="workflow-detail-card emphasis">
            <span>Tooling</span>
            <p>{activeDetail.tooling}</p>
          </article>
          <article className="workflow-detail-card emphasis">
            <span>Why It Matters</span>
            <p>{activeDetail.purpose}</p>
          </article>
        </div>

        <div className="workflow-actions">
          <button
            className="secondary-btn"
            type="button"
            onClick={() => setActiveStep((current) => Math.max(0, current - 1))}
            disabled={activeStep === 0}
          >
            Previous
          </button>
          <button
            className="primary-btn"
            type="button"
            onClick={() => setActiveStep((current) => Math.min(flowSteps.length - 1, current + 1))}
            disabled={activeStep === flowSteps.length - 1}
          >
            Next Step
          </button>
        </div>
      </section>
    </div>
  );
}
