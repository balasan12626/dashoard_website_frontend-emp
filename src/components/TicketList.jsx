import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { listTickets, getTicketStats, deleteTicket } from "../services/ticketApi";
import { PlusOutlined, SearchOutlined, GlobalOutlined, ExclamationCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";

function TicketIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M9 9h.01"/><path d="M15 9h.01"/><path d="M9 15h.01"/><path d="M15 15h.01"/><path d="M9 12h.01"/><path d="M15 12h.01"/></svg>;
}
function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}

const statusTone = { open: "tone-warning", in_progress: "tone-info", resolved: "tone-success", closed: "tone-neutral", reopened: "tone-danger" };
const priorityTone = { low: "tone-neutral", medium: "tone-warning", high: "tone-orange", urgent: "tone-danger" };

export default function TicketList() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: "", category: "", priority: "", search: "" });
  const [statusMsg, setStatusMsg] = useState("");
  const [loadError, setLoadError] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const params = { limit: 50, offset: 0 };
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;
      const json = await listTickets(params);
      setTickets(json.data || []);
    } catch (err) { setLoadError(err.message || "Failed to load tickets"); }
    finally { setLoading(false); }
  }, [filters]);

  // /tickets/stats is admin-only; employees would only ever get a 403 here.
  const canSeeStats = currentUser?.userType !== 'employee';
  const loadStats = useCallback(async () => {
    if (!canSeeStats) return;
    try { const json = await getTicketStats(); setStats(json.data); } catch {}
  }, [canSeeStats]);

  useEffect(() => { loadTickets(); }, [loadTickets]);
  useEffect(() => { loadStats(); }, [loadStats]);

  useEffect(() => {
    if (!statusMsg) return;
    const t = setTimeout(() => setStatusMsg(""), 4000);
    return () => clearTimeout(t);
  }, [statusMsg]);

  const handleDelete = async (ticket) => {
    if (!window.confirm(`Delete ticket "${ticket.subject}"?`)) return;
    try {
      await deleteTicket(ticket.id);
      setStatusMsg("Ticket deleted.");
      loadTickets();
      loadStats();
    } catch (err) { setStatusMsg("Error: " + err.message); }
  };

  const isEmployee = currentUser?.userType === 'employee';
  const statCards = stats ? [
    { label: "Total", val: stats.total, accent: "var(--color-primary)" },
    { label: "Open", val: stats.open_count, accent: "#F59E0B" },
    { label: "In Progress", val: stats.in_progress_count, accent: "#6366F1" },
    { label: "Resolved", val: stats.resolved_count, accent: "#10B981" },
    { label: "Closed", val: stats.closed_count, accent: "#94A3B8" },
    { label: "Urgent", val: stats.urgent_count, accent: "#EF4444" },
  ] : [];

  return (
    <div className="emp-page">
      <div className="emp-page-inner">
        <header className="emp-page-header">
          <div>
            <h1 className="emp-page-title"><span className="emp-title-icon"><TicketIcon /></span>{isEmployee ? 'My Tickets' : 'All Tickets'}</h1>
            <p className="emp-page-sub">{isEmployee ? 'Tickets created by you or assigned to you' : 'Raise and track support requests'}</p>
          </div>
          <Link to="/tickets/new" className="emp-btn emp-btn-primary"><PlusOutlined /> New Ticket</Link>
        </header>

        {statusMsg && (
          <div className={`emp-alert ${statusMsg.startsWith("Error") ? "emp-alert-error" : "emp-alert-success"}`} role="status">
            {statusMsg.startsWith("Error") ? <ExclamationCircleOutlined /> : <CheckCircleOutlined />}<span>{statusMsg}</span>
          </div>
        )}

        {stats && (
          <div className="emp-stats">
            {statCards.map((s, i) => (
              <div key={i} className="emp-card" style={{ padding: 14, borderLeft: `4px solid ${s.accent}` }}>
                <div className="emp-stat-label">{s.label}</div>
                <div className="emp-stat-value">{s.val}</div>
              </div>
            ))}
          </div>
        )}

        <div className="emp-filters" role="search">
          <div className="emp-search" style={{ position: "relative" }}>
            <SearchOutlined aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
            <input type="text" aria-label="Search tickets" className="emp-field" value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value }))} placeholder="Search tickets..." style={{ paddingLeft: 34 }} />
          </div>
          <select aria-label="Filter by status" className="emp-field" value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))}>
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
            <option value="reopened">Reopened</option>
          </select>
          <select aria-label="Filter by priority" className="emp-field" value={filters.priority} onChange={e => setFilters(p => ({ ...p, priority: e.target.value }))}>
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <select aria-label="Filter by category" className="emp-field" value={filters.category} onChange={e => setFilters(p => ({ ...p, category: e.target.value }))}>
            <option value="">All Categories</option>
            <option value="general">General</option>
            <option value="bug">Bug</option>
            <option value="feature_request">Feature Request</option>
            <option value="hr">HR</option>
            <option value="it_support">IT Support</option>
            <option value="finance">Finance</option>
            <option value="other">Other</option>
          </select>
        </div>

        {loadError && (
          <div className="emp-alert emp-alert-error" role="alert"><ExclamationCircleOutlined /><span>{loadError}</span></div>
        )}
        {loading ? (
          <div className="emp-card" style={{ textAlign: "center", padding: 40, color: "var(--text-secondary)" }}>Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="emp-empty">
            <div className="emp-empty-icon" aria-hidden="true"><TicketIcon /></div>
            <p className="emp-empty-title">No tickets found</p>
            <p className="emp-empty-text">Need help with IT, HR or facilities? Raise a ticket and track it here.</p>
            <Link to="/tickets/new" className="emp-btn emp-btn-primary"><PlusOutlined /> Create one</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {tickets.map(t => {
              const st = statusTone[t.status] || statusTone.open;
              const pt = priorityTone[t.priority] || priorityTone.medium;
              return (
                <div key={t.id} onClick={() => navigate(`/tickets/${t.id}`)} className="emp-card emp-card-interactive" style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
                        <span className={`emp-badge ${st}`}>{t.status.replace("_", " ").toUpperCase()}</span>
                        <span className={`emp-badge ${pt}`}>{t.priority.toUpperCase()}</span>
                        <span className={`emp-badge ${t.visibility === "public" ? "tone-success" : "tone-warning"}`}>{t.visibility === "public" ? <><GlobalOutlined /> Public</> : <><LockIcon /> Private</>}</span>
                        <span style={{ fontSize: 12, color: "var(--text-secondary)", textTransform: "capitalize" }}>{t.category.replace("_", " ")}</span>
                      </div>
                      <div className="emp-break" style={{ fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{t.subject}</div>
                      <div style={{ fontSize: 13.5, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 640 }}>{t.description}</div>
                      <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 8 }}>
                        by {t.created_by_name || "Unknown"} {t.assigned_to_name && <>· assigned to <span style={{ color: "var(--tone-info)", fontWeight: 600 }}>{t.assigned_to_name}</span></>}
                        {" · "}{t.reply_count || 0} replies
                        {" · "}{new Date(t.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                      {(t.created_by === currentUser?.id || currentUser?.userType === "admin") && (
                        <button onClick={e => { e.stopPropagation(); handleDelete(t); }} className="emp-btn emp-btn-danger emp-btn-sm">Delete</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
