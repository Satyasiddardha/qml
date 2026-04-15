import React from "react";

function familyTone(family) {
  if (family === "classical") return "classical";
  if (family === "quantum") return "quantum";
  return "neutral";
}

export default function ArchitectureFlow({
  recommendation,
  supportedClasses,
  variant = "full",
}) {
  const classes = (supportedClasses || []).slice(0, 3);
  const modeLabel =
    recommendation.mode === "classifier_only" ? "ROI-only upload path" : "Full-scene detection path";
  const detectorLabel = recommendation.detector_backend
    ? `${String(recommendation.detector_backend).toUpperCase()} detector`
    : "Detector optional";
  const family = familyTone(recommendation.classifier_family);
  const selectedModel = recommendation.classifier_name || "Awaiting classifier";
  const selectedFamily = recommendation.classifier_family || "Benchmark pending";
  const ocrLabel = recommendation.ocr_backend || "OCR ensemble";

  return (
    <div className={`architecture-flow ${variant}`}>
      <section className="architecture-overview-band">
        <article className="architecture-overview-card">
          <span className="architecture-node-label">Input Channel</span>
          <strong>Product image or ROI crop enters the pipeline</strong>
          <p>{modeLabel}</p>
        </article>
        <article className="architecture-overview-card">
          <span className="architecture-node-label">Detection Layer</span>
          <strong>{detectorLabel}</strong>
          <p>
            {recommendation.mode === "classifier_only"
              ? "This stage is bypassed when cropped regions are uploaded directly."
              : "Objects are localized first so only the useful visual regions move into classification and OCR."}
          </p>
        </article>
        <article className="architecture-overview-card">
          <span className="architecture-node-label">Feature Space</span>
          <strong>ROI embeddings prepared for model comparison</strong>
          <p>{classes.length ? `Classes in focus: ${classes.join(", ")}.` : "Compressed ROI features are prepared for the benchmark stack."}</p>
        </article>
      </section>

      <section className="architecture-core-diagram">
        <div className="architecture-core-column">
          <article className="architecture-node architecture-node-wide">
            <span className="architecture-node-label">Stage 01</span>
            <strong>Image intake and preprocessing</strong>
            <p>Input images are normalized and routed either into the detector or directly into ROI analysis.</p>
          </article>
          <article className="architecture-node architecture-node-wide">
            <span className="architecture-node-label">Stage 02</span>
            <strong>Object localization and ROI extraction</strong>
            <p>Detected regions become the working units for downstream classification and text reading.</p>
          </article>
          <article className="architecture-node architecture-node-wide">
            <span className="architecture-node-label">Stage 03</span>
            <strong>Feature encoding and classifier selection</strong>
            <p>Classical and quantum-ready models are evaluated on the same ROI representation for fair comparison.</p>
          </article>
        </div>

        <div className="architecture-decision-core">
          <div className="architecture-decision-glow" />
          <article className={`architecture-node architecture-node-highlight ${family}`}>
            <span className="architecture-node-label">Selected Classifier Path</span>
            <strong>{selectedModel}</strong>
            <p>{selectedFamily}</p>
          </article>
          <div className="architecture-branch-grid">
            <article className={`architecture-branch-card classical ${family === "classical" ? "active" : ""}`}>
              <span className="architecture-node-label">Classical Models</span>
              <strong>SVM, Logistic Regression, MLP, Random Forest</strong>
              <p>Fast and production-oriented baselines on the engineered ROI feature space.</p>
            </article>
            <article className={`architecture-branch-card quantum ${family === "quantum" ? "active" : ""}`}>
              <span className="architecture-node-label">Quantum Models</span>
              <strong>QSVM and VQC benchmark lane</strong>
              <p>Quantum kernels and variational circuits tested under the same evaluation workflow.</p>
            </article>
          </div>
        </div>

        <div className="architecture-core-column">
          <article className="architecture-node architecture-node-wide">
            <span className="architecture-node-label">Stage 04</span>
            <strong>OCR extraction and text validation</strong>
            <p>{ocrLabel} reads packaging text from the detected regions and prepares structured label evidence.</p>
          </article>
          <article className="architecture-node architecture-node-wide">
            <span className="architecture-node-label">Stage 05</span>
            <strong>Benchmarking and runtime measurement</strong>
            <p>Accuracy, macro F1, and training cost are logged so the selected stack is evidence-driven.</p>
          </article>
          <article className="architecture-node architecture-node-wide">
            <span className="architecture-node-label">Stage 06</span>
            <strong>Annotated result and decision output</strong>
            <p>The final board combines detections, labels, OCR text, and model comparison for demo and review.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
