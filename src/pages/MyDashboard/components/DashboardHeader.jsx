import { CalendarOutlined, ExperimentOutlined } from '@ant-design/icons';

function greeting(date) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardHeader({ name }) {
  const now = new Date();
  const first = (name || '').trim().split(/\s+/)[0] || 'there';
  const pretty = first.charAt(0).toUpperCase() + first.slice(1);
  const dateText = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <header className="md-header">
      <div>
        <h1 className="md-h1">{`${greeting(now)}, ${pretty}`}</h1>
        <p className="md-date">
          <CalendarOutlined aria-hidden="true" />
          <time dateTime={now.toISOString().slice(0, 10)}>{dateText}</time>
        </p>
      </div>
      <span className="md-sample-pill" title="Figures on this page are sample data, not your live records">
        <ExperimentOutlined aria-hidden="true" /> Sample data
      </span>
    </header>
  );
}
