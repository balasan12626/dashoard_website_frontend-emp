// Donut chart built from stroked circle arcs. segments: [{ label, value, color }]
export default function DonutChart({ segments, size = 148, thickness = 18, centerValue, centerLabel, ariaLabel }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((s, d) => s + d.value, 0) || 1;
  const gap = segments.length > 1 ? 3 : 0;
  let offset = 0;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
      className="md-donut"
    >
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: "var(--md-track)" }} strokeWidth={thickness} />
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {segments.map((s) => {
          const len = (s.value / total) * c;
          const el = (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              style={{ stroke: `var(--md-${s.color})` }}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
              strokeDashoffset={-offset}
            >
              <title>{`${s.label}: ${s.value}`}</title>
            </circle>
          );
          offset += len;
          return el;
        })}
      </g>
      {centerValue != null && (
        <text x="50%" y="47%" textAnchor="middle" className="md-donut-value">{centerValue}</text>
      )}
      {centerLabel && (
        <text x="50%" y="62%" textAnchor="middle" className="md-donut-label">{centerLabel}</text>
      )}
    </svg>
  );
}

// Single-value progress ring.
export function ProgressRing({ value, max, size = 120, thickness = 12, color = 'indigo', label, ariaLabel }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={ariaLabel} className="md-donut">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: "var(--md-track)" }} strokeWidth={thickness} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        style={{ stroke: `var(--md-${color})` }}
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeDasharray={`${pct * c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="md-ring-arc"
      />
      <text x="50%" y="48%" textAnchor="middle" className="md-donut-value">{`${Math.round(pct * 100)}%`}</text>
      {label && <text x="50%" y="64%" textAnchor="middle" className="md-donut-label">{label}</text>}
    </svg>
  );
}
