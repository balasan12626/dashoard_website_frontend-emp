import { Link } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';

// Shared card shell: titled section with optional subtitle and "view all" link.
export default function Card({ title, subtitle, action, actionTo, actionLabel, className = '', children, id }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section className={`md-card ${className}`} aria-labelledby={headingId}>
      {(title || action || actionTo) && (
        <header className="md-card-head">
          <div>
            {title && <h2 id={headingId} className="md-card-title">{title}</h2>}
            {subtitle && <p className="md-card-sub">{subtitle}</p>}
          </div>
          {action}
          {actionTo && (
            <Link to={actionTo} className="md-link" aria-label={actionLabel ? undefined : `View all: ${title}`}>
              {actionLabel || 'View all'} <ArrowRightOutlined aria-hidden="true" />
            </Link>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

export function Legend({ items }) {
  return (
    <ul className="md-legend">
      {items.map((it) => (
        <li key={it.label}>
          <span className="md-dot" style={{ background: `var(--md-${it.color})` }} aria-hidden="true" />
          {it.label}
          {it.value != null && <strong>{it.value}</strong>}
        </li>
      ))}
    </ul>
  );
}

const TAG_TONE = {
  Approved: 'emerald',
  'Due soon': 'amber',
  'Not started': 'neutral',
  'Pending approval': 'sky',
  Overdue: 'red',
  Holiday: 'indigo',
  Policy: 'sky',
  Wellness: 'emerald',
};

export function StatusTag({ children }) {
  return <span className={`md-tag md-tag-${TAG_TONE[children] || 'neutral'}`}>{children}</span>;
}
