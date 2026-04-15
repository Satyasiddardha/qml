import React from "react";
import ArchitectureFlow from "../shared/ArchitectureFlow.jsx";
import BarChartCard from "../shared/BarChartCard.jsx";
import ProgressRing from "../shared/ProgressRing.jsx";
import ScatterPlotCard from "../shared/ScatterPlotCard.jsx";

function formatPercent(value) {
  return Number.isFinite(Number(value)) ? `${(Number(value) * 100).toFixed(1)}%` : "N/A";
}

function percentValue(value) {
  return Number.isFinite(Number(value)) ? Number(value) * 100 : 0;
}

function bestByFamily(rows, family) {
  return (rows || []).find((item) => item.model_family === family) || null;
}

export default function OverviewView({
  dashboard,
  recommendation,
  benchmark,
  projectBrief,
  flowSteps,
  onJump,
}) {
  const classifiers = benchmark.classifiers || [];
  const detector = benchmark.detectors?.[0] || null;
  const bestClassical = bestByFamily(classifiers, "classical");
  const bestQuantum = bestByFamily(classifiers, "quantum");
  const dependencyStatus = dashboard.dependency_status || [];
  const availableDependencies = dependencyStatus.filter((item) => item.available).length;
  const benchmarkNotes = (benchmark.notes || []).slice(0, 3);
  const executiveSummary = (projectBrief?.executive_summary?.points || []).slice(0, 3);
  const decisionGuidance = (projectBrief?.decision_guidance?.points || []).slice(0, 3);
  const supportedClasses = dashboard.supported_classes || [];
  const scatterItems = classifiers.map((item) => ({
    label: item.name,
    x: item.train_time_seconds,
    y: Number(item.accuracy || 0) * 100,
    family: item.model_family,
  }));

  const commandStats = [
    {
      label: "Recommended Classifier",
      value: recommendation.classifier_name || "Pending benchmark",
      detail: recommendation.classifier_family || "No winning family yet",
    },
    {
      label: "Best Classical",
      value: bestClassical ? formatPercent(bestClassical.accuracy) : "N/A",
      detail: bestClassical?.name || "No classical model ranked",
    },
    {
      label: "Best Quantum",
      value: bestQuantum ? formatPercent(bestQuantum.accuracy) : "N/A",
      detail: bestQuantum?.name || "No quantum model ranked",
    },
    {
      label: "Detector Score",
      value: detector ? formatPercent(detector.accuracy) : "Pending",
      detail: detector?.name || "Detector benchmark unavailable",
    },
  ];

  return (
    <div className="page-grid overview-page">
      <section className="command-hero panel-card">
        <div className="command-hero-copy">
          <p className="eyebrow">Command Center</p>
          <h3>Hybrid QML dashboard for object detection and OCR operations.</h3>
          <p>
            Track model quality, runtime cost, and system readiness from one clean operations view.
          </p>

          <div className="hero-actions">
            <button className="primary-btn" type="button" onClick={() => onJump("benchmarks")}>
              Open Benchmarks
            </button>
            <button className="secondary-btn" type="button" onClick={() => onJump("training")}>
              Manage Training
            </button>
            <button className="secondary-btn" type="button" onClick={() => onJump("inference")}>
              Run Inference
            </button>
          </div>
        </div>

        <div className="command-hero-side">
          <div className="command-side-card">
            <span>Inference Mode</span>
            <strong>{recommendation.mode === "classifier_only" ? "ROI-only pipeline" : "End-to-end pipeline"}</strong>
            <p>{recommendation.ready ? "Inference is unlocked for demo use." : "More artifacts are required before a full demo."}</p>
          </div>
          <div className="command-side-card">
            <span>Benchmark Updated</span>
            <strong>{benchmark.generated_at ? new Date(benchmark.generated_at).toLocaleString() : "Not generated yet"}</strong>
            <p>{benchmark.has_report ? "Charts and rankings are loaded into the dashboard." : "Generate the benchmark pack to activate rankings."}</p>
          </div>
          <div className="command-chip-row">
            {supportedClasses.map((item) => (
              <span className="chip" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-architecture-grid architecture-showcase">
        <article className="panel-card architecture-panel architecture-panel-full">
          <p className="eyebrow">Pipeline Architecture</p>
          <h3>Hybrid object detection, classification, and OCR stack</h3>
          <ArchitectureFlow recommendation={recommendation} supportedClasses={supportedClasses} />
        </article>
      </section>

      <section className="command-stat-grid">
        {commandStats.map((item) => (
          <article className="command-stat-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <p>{item.detail}</p>
          </article>
        ))}
      </section>

      <section className="command-ring-grid">
        <ProgressRing
          label="Classical Lead"
          value={percentValue(bestClassical?.accuracy)}
          tone="classical"
          detail={bestClassical?.name || "Awaiting classical benchmark leader"}
        />
        <ProgressRing
          label="Quantum Lead"
          value={percentValue(bestQuantum?.accuracy)}
          tone="quantum"
          detail={bestQuantum?.name || "Awaiting quantum benchmark leader"}
        />
        <ProgressRing
          label="Detector Readiness"
          value={detector ? percentValue(detector.accuracy) : 0}
          tone={detector ? "neutral" : "classical"}
          detail={detector?.name || "Detector score not available yet"}
        />
        <ProgressRing
          label="Dependency Health"
          value={dependencyStatus.length ? (availableDependencies / dependencyStatus.length) * 100 : 0}
          tone={availableDependencies === dependencyStatus.length && dependencyStatus.length ? "quantum" : "neutral"}
          detail={`${availableDependencies} of ${dependencyStatus.length || 0} dependencies available`}
        />
      </section>

      <section className="signal-grid">
        <BarChartCard
          title="Classifier Accuracy"
          subtitle="Top benchmark performers"
          items={benchmark?.charts?.classifier_accuracy_pct || []}
          suffix="%"
          limit={6}
          emptyText="No classifier benchmark data yet."
        />
        <BarChartCard
          title="Family Average Accuracy"
          subtitle="Classical vs quantum"
          items={benchmark?.charts?.family_avg_accuracy_pct || []}
          suffix="%"
          limit={4}
          emptyText="Family comparison appears after benchmarking."
        />
        <BarChartCard
          title="Training Time"
          subtitle="Model runtime cost"
          items={benchmark?.charts?.classifier_train_time_s || []}
          suffix=" s"
          limit={6}
          emptyText="Training-time telemetry appears after model runs."
        />
      </section>

      <section className="dashboard-grid-two">
        <ScatterPlotCard
          title="Accuracy vs Training Time"
          subtitle="Tradeoff map"
          items={scatterItems}
          emptyText="Train ROI models to populate the comparison scatter."
        />

        <article className="panel-card roadmap-card">
          <p className="eyebrow">Decision Notes</p>
          <h3>Key observations and next actions</h3>
          <div className="roadmap-list">
            {benchmarkNotes.map((item) => (
              <div className="roadmap-item" key={item}>
                <strong>Benchmark Note</strong>
                <p>{item}</p>
              </div>
            ))}
            {decisionGuidance.map((item) => (
              <div className="roadmap-item" key={item}>
                <strong>Decision Guidance</strong>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dashboard-grid-two">
        <article className="panel-card">
          <p className="eyebrow">Executive Framing</p>
          <h3>How to present the current system state</h3>
          <div className="briefing-list">
            {executiveSummary.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </article>

        <article className="panel-card">
          <div className="section-frame-head">
            <div>
              <p className="eyebrow">Workflow Sequence</p>
              <h3>Operating path through the platform</h3>
            </div>
            <button className="ghost-btn" type="button" onClick={() => onJump("workflow")}>
              Open Workflow
            </button>
          </div>
          <div className="story-step-list compact">
            {flowSteps.map((step, index) => (
              <div className="story-step" key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{step.title.replace(/^\d+\.\s*/, "")}</strong>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
