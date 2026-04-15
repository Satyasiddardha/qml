import React from "react";

const PILLARS = [
  {
    title: "Quantum Kernels",
    text: "Use quantum feature maps to project visual patterns into richer decision spaces.",
  },
  {
    title: "Hybrid Training",
    text: "Combine proven ML workflows with quantum-ready models in one practical pipeline.",
  },
  {
    title: "Fast Iteration",
    text: "Move from research idea to deployable experiment with a cleaner operating flow.",
  },
];

const FLOW = [
  {
    title: "Encode",
    text: "Convert visual inputs into compact representations designed for classical and quantum learners.",
  },
  {
    title: "Optimize",
    text: "Train and tune hybrid models with repeatable experiments and clear operational controls.",
  },
  {
    title: "Deploy",
    text: "Run inference, review outputs, and present results in a production-friendly dashboard.",
  },
];

const NOTES = [
  "Quantum machine learning is used here as an acceleration layer for difficult visual classification decisions.",
  "The platform is built for real-world workflows, not only theory demos.",
  "The dashboard is the execution surface, while this landing page is the product story.",
];

const ORBIT_PARTICLES = Array.from({ length: 14 }, (_, index) => ({
  key: `particle-${index}`,
  style: {
    "--particle-angle": `${index * 25.714}deg`,
    "--particle-delay": `${index * -0.45}s`,
  },
}));

export default function LandingView({
  backendState,
  trainingStatus,
  theme,
  notice,
  onDismissNotice,
  onToggleTheme,
  onRefresh,
  onEnterWorkspace,
}) {
  return (
    <div className="landing-shell landing-clean">
      <header className="landing-topbar landing-clean-topbar">
        <div className="landing-brand">
          <div className="brand-mark">QV</div>
          <div>
            <p className="eyebrow">Quantum Vision Studio</p>
            <h1>Hybrid QML Platform</h1>
          </div>
        </div>

        <div className="landing-topbar-actions">
          <button className="ghost-btn" type="button" onClick={onToggleTheme}>
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <div className={`status-pill ${backendState === "ready" ? "good" : "warn"}`}>
            {backendState === "ready" ? "Backend Online" : "Preview Mode"}
          </div>
          <div className={`status-pill ${trainingStatus.training ? "warn" : "good"}`}>
            {trainingStatus.training ? "Training Running" : "System Idle"}
          </div>
          <button className="ghost-btn" type="button" onClick={onRefresh}>
            Refresh
          </button>
          <button className="primary-btn" type="button" onClick={() => onEnterWorkspace("overview")}>
            Open Dashboard
          </button>
        </div>
      </header>

      {notice ? (
        <div className={`notice ${notice.tone}`}>
          <span>{notice.text}</span>
          <button type="button" onClick={onDismissNotice}>
            Dismiss
          </button>
        </div>
      ) : null}

      <section className="landing-hero landing-clean-hero">
        <div className="landing-copy">
          <p className="eyebrow">Quantum Machine Learning</p>
          <h2>Build visual intelligence with quantum-native thinking.</h2>
          <p className="landing-lead">
            A cleaner landing experience focused on QML vision innovation, designed like a modern product story.
          </p>

          <div className="landing-action-row">
            <button className="primary-btn" type="button" onClick={() => onEnterWorkspace("overview")}>
              Enter Dashboard
            </button>
            <button className="secondary-btn" type="button" onClick={() => onEnterWorkspace("workflow")}>
              View Pipeline
            </button>
          </div>
        </div>

        <div className="quantum-stage clean-stage">
          <div className="quantum-grid" />
          <div className="quantum-ring quantum-ring-one" />
          <div className="quantum-ring quantum-ring-two" />
          <div className="quantum-core-dot" />
          {ORBIT_PARTICLES.map((particle) => (
            <span key={particle.key} className="orbit-particle" style={particle.style} />
          ))}
        </div>
      </section>

      <section className="landing-pillar-grid">
        {PILLARS.map((item) => (
          <article className="feature-panel" key={item.title}>
            <p className="eyebrow">QML Pillar</p>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="landing-story-grid">
        <article className="panel-card">
          <p className="eyebrow">Platform Flow</p>
          <h3>From signal encoding to operational inference</h3>
          <div className="landing-flow-list">
            {FLOW.map((item, index) => (
              <div className="landing-flow-item" key={item.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel-card">
          <p className="eyebrow">Why This Product</p>
          <h3>QML built for real execution</h3>
          <div className="landing-note-list">
            {NOTES.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        </article>
      </section>

      <section className="panel-card landing-cta-panel">
        <p className="eyebrow">Next Step</p>
        <h3>Move into the dashboard and run the pipeline.</h3>
        <button className="primary-btn" type="button" onClick={() => onEnterWorkspace("overview")}>
          Launch Workspace
        </button>
      </section>
    </div>
  );
}
