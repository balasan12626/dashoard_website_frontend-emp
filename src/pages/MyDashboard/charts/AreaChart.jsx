import { useId, useState } from 'react';
import useWidth from './useWidth.js';

// Multi-series area/line chart. series: [{ key, label, color }], data: [{ label, [key]: number }]
export default function AreaChart({ data, series, height = 220, ariaLabel }) {
  const gid = useId().replace(/:/g, '');
  const [hover, setHover] = useState(null);
  const [wrapRef, width] = useWidth();
  const W = Math.max(240, width);
  const H = height;
  const m = { top: 14, right: 12, bottom: 28, left: 30 };
  const iw = W - m.left - m.right;
  const ih = H - m.top - m.bottom;

  const maxVal = Math.max(...data.flatMap((d) => series.map((s) => d[s.key])));
  const step = maxVal > 10 ? 5 : 2;
  const yMax = Math.ceil((maxVal + 1) / step) * step;
  const ticks = [];
  for (let v = 0; v <= yMax; v += step) ticks.push(v);

  const x = (i) => m.left + (i / (data.length - 1)) * iw;
  const y = (v) => m.top + (1 - v / yMax) * ih;
  const band = iw / (data.length - 1);

  return (
    <div className="md-chart-wrap" ref={wrapRef}>
      <svg viewBox={`0 0 ${W} ${H}`} className="md-chart" role="img" aria-label={ariaLabel}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`ag${gid}${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: `var(--md-${s.color})` }} stopOpacity="0.24" />
              <stop offset="100%" style={{ stopColor: `var(--md-${s.color})` }} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={W - m.right} y1={y(t)} y2={y(t)} className="md-gridline" />
            <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="md-axis">{t}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <text key={d.label} x={x(i)} y={H - 8} textAnchor="middle" className="md-axis">{d.label}</text>
        ))}

        {series.map((s) => {
          const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[s.key]).toFixed(1)}`).join(' ');
          const area = `${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
          return (
            <g key={s.key}>
              <path d={area} fill={`url(#ag${gid}${s.key})`} />
              <path d={line} fill="none" style={{ stroke: `var(--md-${s.color})` }} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          );
        })}

        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={m.top} y2={m.top + ih} className="md-crosshair" />
        )}
        {series.map((s) =>
          data.map((d, i) => (
            <circle
              key={`${s.key}${i}`}
              cx={x(i)}
              cy={y(d[s.key])}
              r={hover === i ? 5 : 3}
              style={{ fill: "var(--bg-card)", stroke: `var(--md-${s.color})` }}
              strokeWidth="2"
            />
          )),
        )}

        {data.map((d, i) => (
          <rect
            key={`hit${d.label}`}
            x={Math.max(m.left, x(i) - band / 2)}
            width={band}
            y={m.top}
            height={ih}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <title>{`${d.label}: ${series.map((s) => `${s.label} ${d[s.key]}`).join(', ')}`}</title>
          </rect>
        ))}
      </svg>

      {hover !== null && (
        <div
          className="md-tooltip"
          style={{ left: `${(x(hover) / W) * 100}%`, transform: hover > data.length / 2 ? 'translateX(-105%)' : 'translateX(5%)' }}
          aria-hidden="true"
        >
          <div className="md-tooltip-title">{data[hover].label}</div>
          {series.map((s) => (
            <div key={s.key} className="md-tooltip-row">
              <span className="md-dot" style={{ background: `var(--md-${s.color})` }} />
              {s.label}
              <strong>{data[hover][s.key]}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
