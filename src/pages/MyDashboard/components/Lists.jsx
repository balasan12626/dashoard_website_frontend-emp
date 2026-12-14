import { Link } from 'react-router-dom';
import {
  CarOutlined,
  FormOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  FileDoneOutlined,
  SafetyCertificateOutlined,
  NotificationOutlined,
} from '@ant-design/icons';
import Card, { StatusTag } from './Card.jsx';
import { formatShortDate, relativeDays, timeAgo } from '../data/sampleData.js';

export function UpcomingCard({ items }) {
  return (
    <Card id="md-upcoming" title="Upcoming" subtitle="Trips and form deadlines" actionTo="/my-forms" actionLabel="All forms">
      <ul className="md-list">
        {items.map((it) => {
          const Icon = it.type === 'trip' ? CarOutlined : FormOutlined;
          return (
            <li key={it.id}>
              <Link to={it.to} className="md-list-item">
                <span className="md-date-chip" aria-hidden="true">
                  <span className="md-date-chip-m">{it.date.toLocaleDateString('en-IN', { month: 'short' })}</span>
                  <span className="md-date-chip-d">{it.date.getDate()}</span>
                </span>
                <span className="md-list-body">
                  <span className="md-list-title">
                    <Icon aria-hidden="true" className="md-list-icon" />
                    {it.title}
                  </span>
                  <span className="md-list-meta">
                    {it.meta} <span aria-hidden="true">&middot;</span>{' '}
                    <span className="md-sr-only">{it.type === 'trip' ? 'Travel date' : 'Due'} {formatShortDate(it.date)},</span>
                    {relativeDays(it.date)}
                  </span>
                </span>
                <StatusTag>{it.status}</StatusTag>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const ACTIVITY_ICON = {
  reply: { icon: MessageOutlined, color: 'indigo' },
  approved: { icon: SafetyCertificateOutlined, color: 'emerald' },
  resolved: { icon: CheckCircleOutlined, color: 'sky' },
  form: { icon: FileDoneOutlined, color: 'amber' },
};

export function ActivityCard({ items }) {
  return (
    <Card id="md-activity" title="Recent activity" subtitle="Replies, approvals and updates" actionTo="/tickets" actionLabel="My tickets">
      <ol className="md-timeline">
        {items.map((it) => {
          const { icon: Icon, color } = ACTIVITY_ICON[it.kind];
          return (
            <li key={it.id} className="md-timeline-item">
              <span className={`md-icon-chip md-icon-chip-sm md-chip-${color}`} aria-hidden="true">
                <Icon />
              </span>
              <div className="md-timeline-body">
                <Link to={it.to} className="md-timeline-title">{it.title}</Link>
                <p className="md-timeline-detail">{it.detail}</p>
                <time className="md-timeline-time" dateTime={it.at.toISOString()}>{timeAgo(it.at)}</time>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function AnnouncementsCard({ items }) {
  return (
    <Card
      id="md-news"
      title="Announcements"
      subtitle="From HR and administration"
      action={<NotificationOutlined className="md-card-head-icon" aria-hidden="true" />}
    >
      <ul className="md-news">
        {items.map((n) => (
          <li key={n.id} className="md-news-item">
            <div className="md-news-top">
              <StatusTag>{n.tag}</StatusTag>
              <time dateTime={n.date.toISOString().slice(0, 10)} className="md-list-meta">{formatShortDate(n.date)}</time>
            </div>
            <h3 className="md-news-title">{n.title}</h3>
            <p className="md-news-body">{n.body}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
