import { useState } from 'react';
import useWidth from './useWidth.js';

// Vertical bar chart. data: [{ label, value }]; format(value) -> axis/tooltip string.
export default function BarChart({ data, color = 'sky', height = 220, format = String, ariaLabel }) {
  const [hover, setHover] = useState(null);
  const [wrapRef, width] = useWidth();
  const W = Math.max(240, width);
  const H = height;
  const m = { top: 14, right: 8, bottom: 28, left: 46 };
  const iw = W - m.left - m.right;
  const ih = H - m.top - m.bottom;

  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const rawStep = maxVal / 4;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= rawStep);
  const yMax = step * Math.ceil(maxVal / step);
  const ticks = [];
  for (let v = 0; v <= yMax + 1e-6; v += step) ticks.push(v);

  const slot = iw / data.length;
  const bw = Math.min(28, slot * 0.6);
  const y = (v) => m.top + (1 - v / yMax) * ih;
  const peak = data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0);

  return (
    <div className="md-chart-wrap" ref={wrapRef}>
      <svg viewBox={`0 0 ${W} ${H}`} className="md-chart" role="img" aria-label={ariaLabel}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={W - m.right} y1={y(t)} y2={y(t)} className="md-gridline" />
            <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="md-axis">{format(t)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = m.left + slot * i + slot / 2;
          const h = Math.max(d.value ? 3 : 0, ih - (y(d.value) - m.top));
          const active = hover === i;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <rect x={m.left + slot * i} y={m.top} width={slot} height={ih} fill="transparent" />
              <rect
                x={cx - bw / 2}
                y={m.top + ih - h}
                width={bw}
                height={h}
                rx="5"
                style={{ fill: `var(--md-${color})` }}
                opacity={hover === null ? (i === peak ? 1 : 0.72) : active ? 1 : 0.4}
                className="md-bar"
              />
              {d.value === 0 && (
                <line x1={cx - bw / 2} x2={cx + bw / 2} y1={m.top + ih} y2={m.top + ih} style={{ stroke: "var(--md-axis-color)" }} strokeWidth="2" />
              )}
              {(slot >= 30 || i % 2 === 0) && <text x={cx} y={H - 8} textAnchor="middle" className="md-axis">{d.label}</text>}
              <title>{`${d.label}: ${d.value ? format(d.value) : 'no travel'}`}</title>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div
          className="md-tooltip"
          style={{
            left: `${((m.left + slot * hover + slot / 2) / W) * 100}%`,
            transform: hover > data.length / 2 ? 'translateX(-105%)' : 'translateX(5%)',
          }}
          aria-hidden="true"
        >
          <div className="md-tooltip-title">{data[hover].label}</div>
          <div className="md-tooltip-row">
            <span className="md-dot" style={{ background: `var(--md-${color})` }} />
            {data[hover].value ? format(data[hover].value) : 'No travel'}
          </div>
        </div>
      )}
    </div>
  );
}
