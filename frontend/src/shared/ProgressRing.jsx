import React from "react";

function toneClass(tone) {
  if (tone === "classical") return "classical";
  if (tone === "quantum") return "quantum";
  return "neutral";
}

export default function ProgressRing({
  label,
  value,
  max = 100,
  suffix = "%",
  tone = "neutral",
  detail,
}) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const safeMax = Math.max(Number(max) || 100, 1);
  const normalized = Math.max(0, Math.min(safeValue / safeMax, 1));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - normalized);

  return (
    <article className={`progress-ring-card ${toneClass(tone)}`}>
      <div className="progress-ring-visual">
        <svg className="progress-ring-svg" viewBox="0 0 120 120" role="img" aria-label={label}>
          <circle className="progress-ring-track" cx="60" cy="60" r={radius} />
          <circle
            className="progress-ring-fill"
            cx="60"
            cy="60"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="progress-ring-center">
          <strong>{`${safeValue.toFixed(suffix === "%" ? 1 : 0)}${suffix}`}</strong>
          <span>{label}</span>
        </div>
      </div>
      <p>{detail}</p>
    </article>
  );
}
