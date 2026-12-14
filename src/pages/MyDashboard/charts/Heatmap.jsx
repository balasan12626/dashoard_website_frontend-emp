// Weekly activity heatmap. weeks: [[{ date, count|null } x7] x N], rows = Sun..Sat.
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function level(count) {
  if (count == null) return -1;
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 6) return 3;
  return 4;
}

export default function Heatmap({ weeks, ariaLabel }) {
  const cell = 15;
  const gap = 4;
  const left = 30;
  const top = 18;
  const W = left + weeks.length * (cell + gap);
  const H = top + 7 * (cell + gap);

  return (
    <div className="md-heatmap">
      <svg viewBox={`0 0 ${W} ${H}`} className="md-chart" role="img" aria-label={ariaLabel} style={{ maxWidth: W * 1.6 }}>
        {DAY_LABELS.map((d, i) =>
          i % 2 === 1 ? (
            <text key={d} x={left - 6} y={top + i * (cell + gap) + cell / 2} dy="0.32em" textAnchor="end" className="md-axis md-axis-sm">
              {d}
            </text>
          ) : null,
        )}
        {weeks.map((week, w) => {
          const first = week[0].date;
          const showMonth = w === 0 || first.getDate() <= 7;
          return (
            <g key={first.toISOString()}>
              {showMonth && (
                <text x={left + w * (cell + gap)} y={10} className="md-axis md-axis-sm">
                  {first.toLocaleDateString('en-IN', { month: 'short' })}
                </text>
              )}
              {week.map((day, d) => {
                const lv = level(day.count);
                if (lv < 0) return null;
                return (
                  <rect
                    key={d}
                    x={left + w * (cell + gap)}
                    y={top + d * (cell + gap)}
                    width={cell}
                    height={cell}
                    rx="3.5"
                    className={`md-heat md-heat-${lv}`}
                  >
                    <title>{`${day.date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}: ${day.count} action${day.count === 1 ? '' : 's'}`}</title>
                  </rect>
                );
              })}
            </g>
          );
        })}
      </svg>
      <div className="md-heat-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`md-heat-swatch md-heat-${l}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
