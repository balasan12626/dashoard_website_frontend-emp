import { Link } from 'react-router-dom';
import { CustomerServiceOutlined, CarOutlined, FormOutlined, UserOutlined, RightOutlined } from '@ant-design/icons';

const ACTIONS = [
  { to: '/tickets/new', label: 'Raise a ticket', hint: 'IT, HR or facilities help', icon: CustomerServiceOutlined, color: 'indigo' },
  { to: '/travel-requests/new', label: 'New travel request', hint: 'Plan a work trip', icon: CarOutlined, color: 'sky' },
  { to: '/my-forms', label: 'Fill my forms', hint: '3 waiting for you', icon: FormOutlined, color: 'amber' },
  { to: '/profile', label: 'Update profile', hint: 'Contact and bank details', icon: UserOutlined, color: 'emerald' },
];

export default function QuickActions() {
  return (
    <nav className="md-actions" aria-label="Quick actions">
      {ACTIONS.map(({ to, label, hint, icon: Icon, color }) => (
        <Link key={to} to={to} className="md-action">
          <span className={`md-icon-chip md-chip-${color}`} aria-hidden="true">
            <Icon />
          </span>
          <span className="md-action-text">
            <span className="md-action-label">{label}</span>
            <span className="md-action-hint">{hint}</span>
          </span>
          <RightOutlined className="md-action-arrow" aria-hidden="true" />
        </Link>
      ))}
    </nav>
  );
}
