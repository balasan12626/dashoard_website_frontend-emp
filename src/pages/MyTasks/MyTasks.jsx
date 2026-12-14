import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Empty, Popconfirm, Skeleton, Tooltip, message } from 'antd';
import {
  CalendarOutlined, CheckOutlined, ClockCircleOutlined, CloseOutlined, PlayCircleOutlined, ReloadOutlined, WarningOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';
import { getMyTasks, updateMyTaskStatus } from '../../services/taskApi';
import './MyTasks.css';

const GROUPS = [
  { value: 'pending', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Done' },
  { value: 'rejected', label: 'Rejected' },
];

const PRIORITY_LABEL = { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' };
const PRIORITY_RANK = { urgent: 4, high: 3, medium: 2, low: 1 };

// Text/background pairs chosen for >= 4.5:1 contrast in each theme.
const PALETTE = {
  light: {
    priority: {
      urgent: { fg: '#B91C1C', bg: '#FEE2E2', bd: '#FECACA' },
      high: { fg: '#9A3412', bg: '#FFEDD5', bd: '#FED7AA' },
      medium: { fg: '#1D4ED8', bg: '#DBEAFE', bd: '#BFDBFE' },
      low: { fg: '#334155', bg: '#F1F5F9', bd: '#CBD5E1' },
    },
    status: {
      pending: { fg: '#334155', bg: '#F1F5F9', dot: '#64748B' },
      in_progress: { fg: '#4338CA', bg: '#E0E7FF', dot: '#4F46E5' },
      completed: { fg: '#15803D', bg: '#DCFCE7', dot: '#16A34A' },
      rejected: { fg: '#B91C1C', bg: '#FEE2E2', dot: '#DC2626' },
    },
    overdue: '#B91C1C',
  },
  dark: {
    priority: {
      urgent: { fg: '#FCA5A5', bg: 'rgba(239,68,68,0.16)', bd: 'rgba(239,68,68,0.40)' },
      high: { fg: '#FDBA74', bg: 'rgba(249,115,22,0.16)', bd: 'rgba(249,115,22,0.40)' },
      medium: { fg: '#93C5FD', bg: 'rgba(59,130,246,0.16)', bd: 'rgba(59,130,246,0.40)' },
      low: { fg: '#CBD5E1', bg: 'rgba(148,163,184,0.14)', bd: 'rgba(148,163,184,0.35)' },
    },
    status: {
      pending: { fg: '#CBD5E1', bg: 'rgba(148,163,184,0.14)', dot: '#94A3B8' },
      in_progress: { fg: '#A5B4FC', bg: 'rgba(99,102,241,0.18)', dot: '#818CF8' },
      completed: { fg: '#86EFAC', bg: 'rgba(34,197,94,0.16)', dot: '#4ADE80' },
      rejected: { fg: '#FCA5A5', bg: 'rgba(239,68,68,0.16)', dot: '#F87171' },
    },
    overdue: '#FCA5A5',
  },
};

const toTime = (d) => {
  const t = d ? new Date(d).getTime() : NaN;
  return Number.isNaN(t) ? null : t;
};

const isOverdue = (a) => {
  const t = toTime(a?.due_date);
  return t !== null && a.status !== 'completed' && a.status !== 'rejected' && t < Date.now();
};

function formatDate(d) {
  const t = toTime(d);
  if (t === null) return null;
  const x = new Date(t);
  const sameYear = x.getFullYear() === new Date().getFullYear();
  return x.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
}

function errorText(err, fallback = 'Something went wrong') {
  const details = err?.data?.errors;
  if (Array.isArray(details) && details.length) {
    return `${err.message || fallback}: ${details[0].msg || details[0].message || ''}`.trim();
  }
  return err?.message || fallback;
}

const SUCCESS_TEXT = { in_progress: 'Task started', completed: 'Task completed', rejected: 'Task rejected' };

export default function MyTasks() {
  const { isDark } = useTheme();
  const pal = PALETTE[isDark ? 'dark' : 'light'];
  const [msg, contextHolder] = message.useMessage();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState({}); // assignmentId -> true while a request is in flight
  const [filter, setFilter] = useState(null); // null | 'pending' | 'in_progress' | 'completed' | 'overdue'
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const json = await getMyTasks({ limit: 200 });
      setItems(Array.isArray(json?.data) ? json.data : []);
    } catch (err) {
      setLoadError(errorText(err, 'Could not load your tasks'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => {
    const c = { pending: 0, in_progress: 0, completed: 0, rejected: 0, overdue: 0 };
    items.forEach((a) => {
      c[a.status] = (c[a.status] || 0) + 1;
      if (isOverdue(a)) c.overdue += 1;
    });
    return c;
  }, [items]);

  const changeStatus = async (assignment, status) => {
    const previous = itemsRef.current.find((a) => a.id === assignment.id);
    if (!previous || busy[assignment.id]) return;
    setBusy((b) => ({ ...b, [assignment.id]: true }));
    setItems((list) => list.map((a) => (a.id === assignment.id ? { ...a, status } : a)));
    try {
      const json = await updateMyTaskStatus(assignment.id, status);
      // The PATCH response is the bare assignment row; keep title/description/priority from the list row.
      if (json?.data) {
        setItems((list) => list.map((a) => (a.id === assignment.id ? { ...a, ...json.data, title: a.title, description: a.description, priority: a.priority } : a)));
      }
      msg.success(SUCCESS_TEXT[status] || 'Status updated');
    } catch (err) {
      setItems((list) => list.map((a) => (a.id === assignment.id ? previous : a)));
      msg.error(`Could not update the task: ${errorText(err)}`);
    } finally {
      setBusy((b) => {
        const next = { ...b };
        delete next[assignment.id];
        return next;
      });
    }
  };

  const visible = useMemo(() => {
    let list = items;
    if (filter === 'overdue') list = list.filter(isOverdue);
    else if (filter) list = list.filter((a) => a.status === filter);
    return [...list].sort((a, b) => {
      const ao = isOverdue(a) ? 1 : 0;
      const bo = isOverdue(b) ? 1 : 0;
      if (ao !== bo) return bo - ao;
      const ad = toTime(a.due_date) ?? Infinity;
      const bd = toTime(b.due_date) ?? Infinity;
      if (ad !== bd) return ad - bd;
      return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
    });
  }, [items, filter]);

  const chips = [
    { key: 'pending', label: 'To do', value: counts.pending, dot: pal.status.pending.dot },
    { key: 'in_progress', label: 'In progress', value: counts.in_progress, dot: pal.status.in_progress.dot },
    { key: 'completed', label: 'Done', value: counts.completed, dot: pal.status.completed.dot },
    { key: 'overdue', label: 'Overdue', value: counts.overdue, dot: pal.overdue, warn: counts.overdue > 0 },
  ];

  const renderCard = (a) => {
    const overdue = isOverdue(a);
    const pr = pal.priority[a.priority] || pal.priority.medium;
    const isBusy = Boolean(busy[a.id]);
    const open = a.status === 'pending' || a.status === 'in_progress';
    return (
      <article
        key={a.id}
        className={`mt-card${overdue ? ' is-overdue' : ''}${isBusy ? ' is-busy' : ''}`}
        style={{ '--mt-overdue': pal.overdue }}
        aria-busy={isBusy}
      >
        <div className="mt-card-top">
          <h3 className="mt-card-title">{a.title || 'Untitled task'}</h3>
          <span className="mt-tag" style={{ color: pr.fg, background: pr.bg, borderColor: pr.bd }}>
            {PRIORITY_LABEL[a.priority] || 'Medium'}
          </span>
        </div>
        {a.description ? <p className="mt-card-desc">{a.description}</p> : null}
        <div className="mt-meta">
          <span className={`mt-meta-item${overdue ? ' is-overdue' : ''}`}>
            {overdue ? <WarningOutlined aria-hidden="true" /> : <CalendarOutlined aria-hidden="true" />}
            {a.due_date ? `${overdue ? 'Overdue · ' : 'Due '}${formatDate(a.due_date)}` : 'No due date'}
          </span>
          {a.assigned_date ? (
            <span className="mt-meta-item">
              <ClockCircleOutlined aria-hidden="true" />
              Assigned {formatDate(a.assigned_date)}
            </span>
          ) : null}
        </div>
        {open ? (
          <div className="mt-actions">
            {a.status === 'pending' ? (
              <Button size="small" icon={<PlayCircleOutlined />} disabled={isBusy} onClick={() => changeStatus(a, 'in_progress')}>
                Start
              </Button>
            ) : null}
            <Button size="small" type="primary" icon={<CheckOutlined />} disabled={isBusy} onClick={() => changeStatus(a, 'completed')}>
              Complete
            </Button>
            <Popconfirm
              title="Reject this task?"
              description="Your manager will see it as rejected."
              okText="Reject"
              okButtonProps={{ danger: true }}
              onConfirm={() => changeStatus(a, 'rejected')}
              disabled={isBusy}
            >
              <Button size="small" danger icon={<CloseOutlined />} disabled={isBusy}>
                Reject
              </Button>
            </Popconfirm>
          </div>
        ) : null}
      </article>
    );
  };

  const renderBody = () => {
    if (loading && !items.length) {
      return (
        <div className="mt-list" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="mt-card"><Skeleton active paragraph={{ rows: 2 }} /></div>
          ))}
        </div>
      );
    }
    if (loadError && !items.length) {
      return (
        <div className="mt-state">
          <Alert
            type="error"
            showIcon
            title="Your tasks could not be loaded"
            description={loadError}
            action={<Button onClick={load} icon={<ReloadOutlined />}>Retry</Button>}
          />
        </div>
      );
    }
    if (!items.length) {
      return (
        <div className="mt-state">
          <Empty description={<span style={{ color: 'var(--text-secondary)' }}>No tasks assigned to you yet.</span>} />
        </div>
      );
    }
    if (!visible.length) {
      return (
        <div className="mt-state">
          <Empty description={<span style={{ color: 'var(--text-secondary)' }}>Nothing here for this filter.</span>}>
            <Button onClick={() => setFilter(null)}>Show all tasks</Button>
          </Empty>
        </div>
      );
    }
    return GROUPS.map((g) => {
      const list = visible.filter((a) => a.status === g.value);
      if (!list.length) return null;
      return (
        <section key={g.value} className="mt-group" aria-labelledby={`mt-group-${g.value}`}>
          <div className="mt-group-head">
            <span className="mt-dot" style={{ background: pal.status[g.value].dot }} aria-hidden="true" />
            <h2 className="mt-group-title" id={`mt-group-${g.value}`}>{g.label}</h2>
            <span className="mt-group-count">{list.length}</span>
          </div>
          <div className="mt-list">{list.map(renderCard)}</div>
        </section>
      );
    });
  };

  return (
    <div className="mt-page">
      {contextHolder}
      <header className="mt-header">
        <div style={{ minWidth: 0 }}>
          <h1 className="mt-title">My Tasks</h1>
          <p className="mt-subtitle">Tasks assigned to you. Start, complete or reject them here.</p>
        </div>
        <Tooltip title="Reload">
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading && items.length > 0} aria-label="Reload tasks" />
        </Tooltip>
      </header>

      <div className="mt-chips" role="group" aria-label="Filter tasks">
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`mt-chip${filter === c.key ? ' is-active' : ''}`}
            aria-pressed={filter === c.key}
            onClick={() => setFilter((f) => (f === c.key ? null : c.key))}
          >
            <span className="mt-chip-label">
              <span className="mt-dot" style={{ background: c.dot }} aria-hidden="true" />
              {c.label}
            </span>
            <span className="mt-chip-value" style={c.warn ? { color: pal.overdue } : undefined}>{c.value}</span>
          </button>
        ))}
      </div>

      {loadError && items.length ? (
        <Alert
          type="warning"
          showIcon
          title={`Showing the last loaded tasks. ${loadError}`}
          action={<Button size="small" onClick={load}>Retry</Button>}
          style={{ marginBottom: 16 }}
        />
      ) : null}

      {renderBody()}
    </div>
  );
}
