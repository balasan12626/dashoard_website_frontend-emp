import { Link } from 'react-router-dom';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import Sparkline from '../charts/Sparkline.jsx';

// trend.good: true = positive change, false = negative change, null = neutral.
export default function KpiCard({ label, value, unit, trend, spark, color, to }) {
  const up = trend.delta > 0;
  const tone = trend.good === true ? 'good' : trend.good === false ? 'bad' : 'neutral';
  const Arrow = up ? ArrowUpOutlined : ArrowDownOutlined;

  return (
    <Link to={to} className="md-card md-kpi" aria-label={`${label}: ${value}${unit ? ` ${unit}` : ''}. ${trend.text}`}>
      <span className="md-kpi-label">{label}</span>
      <span className="md-kpi-row">
        <span className="md-kpi-value">
          {value}
          {unit && <span className="md-kpi-unit">{unit}</span>}
        </span>
        <Sparkline data={spark} color={color} />
      </span>
      <span className={`md-trend md-trend-${tone}`}>
        <Arrow aria-hidden="true" />
        {trend.text}
      </span>
    </Link>
  );
}
