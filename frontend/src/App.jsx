import React, { startTransition, useEffect, useRef, useState } from "react";
import { fetchJson } from "./api.js";
import LandingView from "./views/LandingView.jsx";
import OverviewView from "./views/OverviewView.jsx";
import WorkflowView from "./views/WorkflowView.jsx";
import TrainingView from "./views/TrainingView.jsx";
import BenchmarksView from "./views/BenchmarksView.jsx";
import InferenceView from "./views/InferenceView.jsx";
import FutureLabView from "./views/FutureLabView.jsx";

const NAV_ITEMS = [
  { id: "overview", label: "Command Center", short: "01", description: "Visual KPI board, architecture, and operating pulse" },
  { id: "workflow", label: "Pipeline Map", short: "02", description: "Lifecycle stages from dataset to inference output" },
  { id: "training", label: "Training Ops", short: "03", description: "Detector jobs, ROI experiments, and artifact inventory" },
  { id: "benchmarks", label: "Benchmarks", short: "04", description: "Classical versus quantum comparison workspace" },
  { id: "inference", label: "Inference Lab", short: "05", description: "Upload analysis, OCR review, and runtime traces" },
  { id: "future", label: "Strategy", short: "06", description: "Manager-ready framing, notes, and model narrative" },
];

const FALLBACK_FLOW_STEPS = [
  { title: "1. Prepare ROI Dataset", text: "Curate object crops for the supported packaging classes." },
  { title: "2. Train Comparison Models", text: "Benchmark classical and quantum-ready classifiers on the same ROI feature space." },
  { title: "3. Build Benchmarks", text: "Generate the leaderboard that drives the recommended production stack." },
  { title: "4. Run Inference", text: "Upload one image to validate detection, classification, OCR, and runtime behavior." },
  { title: "5. Present Results", text: "Use charts, architecture, and saved outputs for review or demo." },
];

const FALLBACK_PROJECT_BRIEF = {
  executive_summary: {
    title: "Executive Summary",
    points: [
      "Hybrid quantum machine learning is evaluated alongside strong classical baselines inside one measurable workspace.",
      "The dashboard is designed to surface the best tradeoff between accuracy, interpretability, and runtime cost.",
      "Outputs are structured for demos, benchmark reviews, and presentation-ready reporting.",
    ],
  },
  decision_guidance: {
    title: "Decision Guidance",
    points: [
      "Use the current benchmark leader for deployment decisions.",
      "Use quantum results as an innovation track only when they bring measurable value.",
      "Keep detector and OCR layers stable while classifier experiments continue.",
    ],
  },
};

function createFallbackDashboard() {
  return {
    analysis: null,
    dependency_status: [],
    inventory: {
      detector_weights: [],
      classifier_artifacts: [],
      benchmark_report: null,
    },
    recommendation: {
      ready: false,
      mode: "classifier_only",
      source: "offline_preview",
      detector_backend: null,
      detector_weights: null,
      classifier_artifact: null,
      classifier_name: "Benchmark recommendation pending",
      classifier_family: "unknown",
      ocr_backend: "ensemble",
      notes: [],
    },
    benchmark: {
      overall: [],
      detectors: [],
      classifiers: [],
      ocr: [],
      family_summary: [],
      charts: {
        classifier_accuracy_pct: [],
        classifier_macro_f1_pct: [],
        classifier_train_time_s: [],
        detector_map_pct: [],
        family_avg_accuracy_pct: [],
      },
      notes: [],
      generated_at: "",
      has_report: false,
    },
    dataset_status: {
      detector: { ready: false, message: "Connect the backend to inspect detector data." },
      classifier: { ready: false, message: "Connect the backend to inspect ROI classifier data." },
    },
    supported_classes: ["chip_packet", "medicine_box", "bottle"],
    available_models: [],
    model_catalog: [],
    training_status: {
      training: false,
      job_type: "",
      title: "",
      started_at: 0,
      return_code: null,
      active_item: "",
      progress_current: 0,
      progress_total: 0,
      progress_status: "",
      status_messages: [],
    },
    path_hints: {
      detector_dataset_yaml: "",
      detector_base_model: "yolov8n.pt",
      detector_project: "runs",
      detector_name: "qml_ocr_detector",
      classifier_dataset_dir: "",
      classifier_artifact_path: "artifacts/hybrid_qml_classifier.pkl",
      classifier_summary_path: "artifacts/hybrid_qml_classifier.summary.json",
      classifier_suite_artifacts_dir: "artifacts",
    },
    flow_steps: FALLBACK_FLOW_STEPS,
    project_brief: FALLBACK_PROJECT_BRIEF,
  };
}

function normalizeDashboardPayload(payload) {
  const fallback = createFallbackDashboard();
  const next = payload || {};

  return {
    ...fallback,
    ...next,
    inventory: { ...fallback.inventory, ...(next.inventory || {}) },
    recommendation: { ...fallback.recommendation, ...(next.recommendation || {}) },
    benchmark: {
      ...fallback.benchmark,
      ...(next.benchmark || {}),
      charts: {
        ...fallback.benchmark.charts,
        ...(next.benchmark?.charts || {}),
      },
    },
    dataset_status: {
      detector: { ...fallback.dataset_status.detector, ...(next.dataset_status?.detector || {}) },
      classifier: { ...fallback.dataset_status.classifier, ...(next.dataset_status?.classifier || {}) },
    },
    training_status: { ...fallback.training_status, ...(next.training_status || {}) },
    path_hints: { ...fallback.path_hints, ...(next.path_hints || {}) },
    supported_classes: Array.isArray(next.supported_classes) ? next.supported_classes : fallback.supported_classes,
    available_models: Array.isArray(next.available_models) ? next.available_models : fallback.available_models,
    model_catalog: Array.isArray(next.model_catalog) ? next.model_catalog : fallback.model_catalog,
    dependency_status: Array.isArray(next.dependency_status) ? next.dependency_status : fallback.dependency_status,
    flow_steps: Array.isArray(next.flow_steps) && next.flow_steps.length ? next.flow_steps : fallback.flow_steps,
    project_brief: next.project_brief || fallback.project_brief,
  };
}

export default function App() {
  const [dashboard, setDashboard] = useState(() => createFallbackDashboard());
  const [analysis, setAnalysis] = useState(null);
  const [activeView, setActiveView] = useState("overview");
  const [showLanding, setShowLanding] = useState(true);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("ui-theme");
    return saved === "dark" ? "dark" : "light";
  });
  const [bootState, setBootState] = useState("loading");
  const [activeStep, setActiveStep] = useState(0);
  const [notice, setNotice] = useState(null);
  const [busyAction, setBusyAction] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [detectorForm, setDetectorForm] = useState({
    dataset_yaml: "",
    model: "yolov8n.pt",
    epochs: "50",
    imgsz: "960",
    batch: "8",
    project: "runs",
    name: "qml_ocr_detector",
    device: "cpu",
    summary_path: "artifacts/qml_ocr_detector.summary.json",
    reuse_existing: "true",
  });
  const [classifierForm, setClassifierForm] = useState({
    dataset_dir: "",
    artifact_path: "artifacts/hybrid_qml_classifier.pkl",
    model_type: "qsvc",
    encoding: "angle",
    n_qubits: "6",
    test_size: "0.2",
    device: "cpu",
    summary_path: "artifacts/hybrid_qml_classifier.summary.json",
    reuse_existing: "true",
  });
  const [suiteForm, setSuiteForm] = useState({
    dataset_dir: "",
    artifacts_dir: "artifacts",
    profile: "core",
    test_size: "0.2",
    device: "cpu",
    reuse_existing: "true",
  });
  const [inferenceForm, setInferenceForm] = useState({
    mode: "recommended",
    classifier_artifact: "",
  });

  const previousTraining = useRef(false);

  async function loadDashboard() {
    const data = normalizeDashboardPayload(await fetchJson("/api/dashboard"));
    setDashboard(data);
    setBootState("ready");

    if (data.path_hints) {
      setDetectorForm((current) => ({
        ...current,
        dataset_yaml: current.dataset_yaml || data.path_hints.detector_dataset_yaml,
        model: data.path_hints.detector_base_model || current.model,
        project: data.path_hints.detector_project || current.project,
        name: data.path_hints.detector_name || current.name,
      }));
      setClassifierForm((current) => ({
        ...current,
        dataset_dir: current.dataset_dir || data.path_hints.classifier_dataset_dir,
        artifact_path: data.path_hints.classifier_artifact_path || current.artifact_path,
        summary_path: data.path_hints.classifier_summary_path || current.summary_path,
      }));
      setSuiteForm((current) => ({
        ...current,
        dataset_dir: current.dataset_dir || data.path_hints.classifier_dataset_dir,
        artifacts_dir: data.path_hints.classifier_suite_artifacts_dir || current.artifacts_dir,
      }));
      setInferenceForm((current) => ({
        ...current,
        classifier_artifact:
          current.classifier_artifact ||
          data.recommendation?.classifier_artifact ||
          data.available_models?.[0]?.artifact_path ||
          "",
      }));
    }
  }

  useEffect(() => {
    loadDashboard().catch((error) => {
      setBootState("error");
      setDashboard((current) => normalizeDashboardPayload(current));
      setNotice({
        tone: "error",
        text: `${error.message}. Showing the redesigned interface in offline preview mode until the backend responds.`,
      });
    });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      try {
        const status = await fetchJson("/api/status");
        setDashboard((current) => ({
          ...current,
          training_status: { ...(current.training_status || {}), ...status },
        }));
        if (previousTraining.current && !status.training) {
          loadDashboard().catch(() => {});
        }
        previousTraining.current = Boolean(status.training);
      } catch (error) {
        console.error(error);
      }
    }, 2500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [activeView, showLanding]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", theme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("ui-theme", theme);
    }
  }, [theme]);

  function openWorkspace(nextView = "overview") {
    startTransition(() => {
      setActiveView(nextView);
      setShowLanding(false);
    });
  }

  function openLanding() {
    startTransition(() => {
      setShowLanding(true);
    });
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  async function postJson(url, payload, successTargetView) {
    setBusyAction(successTargetView);
    try {
      const result = await fetchJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setNotice({ tone: "success", text: result.message });
      await loadDashboard();
      return true;
    } catch (error) {
      setNotice({ tone: "error", text: error.message });
      return false;
    } finally {
      setBusyAction("");
    }
  }

  async function runAnalysis() {
    if (!uploadFile) {
      setNotice({ tone: "error", text: "Choose an image first." });
      return;
    }
    setBusyAction("analysis");
    try {
      const formData = new FormData();
      formData.append("image", uploadFile);
      formData.append("inference_mode", inferenceForm.mode);
      formData.append("classifier_artifact", inferenceForm.classifier_artifact || "");
      const result = await fetchJson("/api/analyze", {
        method: "POST",
        body: formData,
      });
      setAnalysis(result.analysis);
      openWorkspace("inference");
      setNotice({ tone: "success", text: "Pipeline analysis completed." });
    } catch (error) {
      setNotice({ tone: "error", text: error.message });
    } finally {
      setBusyAction("");
    }
  }

  if (bootState === "loading") {
    return (
      <div className="app-loading">
        <div className="loading-galaxy">
          <div className="loading-orb" />
          <div className="loading-orb secondary" />
        </div>
        <div className="loading-copy">
          <p className="eyebrow">Quantum Vision Studio</p>
          <h1>Preparing the redesigned workspace</h1>
          <p>Loading benchmarks, saved artifacts, and pipeline telemetry.</p>
        </div>
      </div>
    );
  }

  const trainingStatus = dashboard.training_status || { training: false, status_messages: [] };
  const recommendation = dashboard.recommendation || {};
  const benchmark = dashboard.benchmark || {};
  const activeNav = NAV_ITEMS.find((item) => item.id === activeView) || NAV_ITEMS[0];

  if (showLanding) {
    return (
      <LandingView
        dashboard={dashboard}
        recommendation={recommendation}
        benchmark={benchmark}
        trainingStatus={trainingStatus}
        backendState={bootState}
        theme={theme}
        notice={notice}
        onDismissNotice={() => setNotice(null)}
        onToggleTheme={toggleTheme}
        onRefresh={() =>
          loadDashboard().catch((error) =>
            setNotice({ tone: "error", text: `${error.message}. The preview stays available while the backend reconnects.` }),
          )
        }
        onEnterWorkspace={openWorkspace}
      />
    );
  }

  return (
    <div className="dashboard-shell">
      <header className="dashboard-topbar compact">
        <div className="dashboard-topbar-main compact">
          <div className="dashboard-mini-brand">
            <div className="brand-mark">QV</div>
            <p>{activeNav.label}</p>
          </div>
          <div className="dashboard-actions compact">
            <button className="ghost-btn" type="button" onClick={toggleTheme}>
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
            <button className="ghost-btn" type="button" onClick={openLanding}>
              Landing
            </button>
            <button
              className="ghost-btn"
              type="button"
              onClick={() =>
                loadDashboard().catch((error) =>
                  setNotice({ tone: "error", text: `${error.message}. Unable to refresh right now.` }),
                )
              }
            >
              Refresh
            </button>
            <div className={`status-pill ${bootState === "ready" ? "good" : "warn"}`}>
              {bootState === "ready" ? "Online" : "Preview"}
            </div>
          </div>
        </div>

        <nav className="dashboard-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`dashboard-nav-item ${activeView === item.id ? "active" : ""}`}
              onClick={() => setActiveView(item.id)}
              type="button"
            >
              <span>{item.short}</span>
              <strong>{item.label}</strong>
            </button>
          ))}
        </nav>
      </header>

      <main className="workspace dashboard-workspace">

        {notice ? (
          <div className={`notice ${notice.tone}`}>
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)}>
              Dismiss
            </button>
          </div>
        ) : null}

        {activeView === "overview" ? (
          <OverviewView
            dashboard={dashboard}
            recommendation={recommendation}
            benchmark={benchmark}
            projectBrief={dashboard.project_brief}
            flowSteps={dashboard.flow_steps || []}
            onJump={setActiveView}
          />
        ) : null}

        {activeView === "workflow" ? (
          <WorkflowView
            flowSteps={dashboard.flow_steps || []}
            activeStep={activeStep}
            setActiveStep={setActiveStep}
          />
        ) : null}

        {activeView === "training" ? (
          <TrainingView
            detectorForm={detectorForm}
            setDetectorForm={setDetectorForm}
            classifierForm={classifierForm}
            setClassifierForm={setClassifierForm}
            suiteForm={suiteForm}
            setSuiteForm={setSuiteForm}
            datasetStatus={dashboard.dataset_status}
            trainingStatus={trainingStatus}
            busyAction={busyAction}
            modelCatalog={dashboard.model_catalog}
            availableModels={dashboard.available_models}
            detectorWeights={dashboard.inventory?.detector_weights || []}
            onRunDetector={() => postJson("/api/train/detector", detectorForm, "detector")}
            onRunClassifier={() => postJson("/api/train/classifier", classifierForm, "classifier")}
            onRunSuite={() => postJson("/api/train/classifier-suite", suiteForm, "suite")}
            onRunAllModels={() => postJson("/api/train/classifier-suite", { ...suiteForm, profile: "all_models" }, "suite")}
            onBuildBenchmark={() => postJson("/api/benchmark/generate", {}, "benchmark")}
          />
        ) : null}

        {activeView === "benchmarks" ? (
          <BenchmarksView benchmark={benchmark} recommendation={recommendation} projectBrief={dashboard.project_brief} />
        ) : null}

        {activeView === "inference" ? (
          <InferenceView
            recommendation={recommendation}
            analysis={analysis}
            uploadFile={uploadFile}
            setUploadFile={setUploadFile}
            inferenceForm={inferenceForm}
            setInferenceForm={setInferenceForm}
            availableModels={dashboard.available_models}
            busyAction={busyAction}
            onAnalyze={runAnalysis}
            trainingRunning={trainingStatus.training}
          />
        ) : null}

        {activeView === "future" ? (
          <FutureLabView
            projectBrief={dashboard.project_brief}
            recommendation={recommendation}
            benchmark={benchmark}
            modelCatalog={dashboard.model_catalog}
          />
        ) : null}
      </main>
    </div>
  );
}
