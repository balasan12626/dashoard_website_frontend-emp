import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createTicket, searchUsersForShare } from "../services/ticketApi";
import { ArrowLeftOutlined, ExclamationCircleOutlined } from "@ant-design/icons";

function TicketIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="M9 9h.01"/><path d="M15 9h.01"/><path d="M9 15h.01"/><path d="M15 15h.01"/><path d="M9 12h.01"/><path d="M15 12h.01"/></svg>;
}

export default function CreateTicket() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ subject: "", description: "", category: "general", priority: "medium", visibility: "private", assignedTo: "" });
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (userSearch.length < 1) { setUsers([]); return; }
    const timer = setTimeout(async () => {
      try { const json = await searchUsersForShare(userSearch); setUsers(json.data || []); setShowUserDropdown(true); } catch {}
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) { setError("Subject and description are required."); return; }
    setSaving(true); setError("");
    try {
      const data = { ...form };
      if (!data.assignedTo) delete data.assignedTo;
      const json = await createTicket(data);
      navigate(`/tickets/${json.data.id}`);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const selectUser = (u) => {
    setForm(p => ({ ...p, assignedTo: u.id }));
    setUserSearch(u.name || u.email);
    setShowUserDropdown(false);
  };

  return (
    <div className="emp-page">
      <div className="emp-page-inner" style={{ maxWidth: 820 }}>
        <header className="emp-page-header">
          <div>
            <h1 className="emp-page-title"><span className="emp-title-icon"><TicketIcon /></span>Create New Ticket</h1>
            <p className="emp-page-sub">Describe the issue and we will route it to the right team.</p>
          </div>
          <Link to="/tickets" className="emp-btn emp-btn-secondary"><ArrowLeftOutlined /> Back to Tickets</Link>
        </header>

        {error && <div className="emp-alert emp-alert-error" role="alert"><ExclamationCircleOutlined /><span>{error}</span></div>}

        <form onSubmit={handleSubmit} className="emp-card" style={{ padding: 24 }}>
          <h2 className="emp-card-title">Ticket details</h2>
          <div style={{ marginBottom: 18 }}>
            <label className="emp-label" htmlFor="ct-subject">Subject <span style={{ color: "var(--tone-danger)" }}>*</span></label>
            <input id="ct-subject" className="emp-field" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="Brief summary of your issue" />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label className="emp-label" htmlFor="ct-desc">Description <span style={{ color: "var(--tone-danger)" }}>*</span></label>
            <textarea id="ct-desc" className="emp-field" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Detailed description..." rows={6} />
          </div>
          <div className="emp-grid-3" style={{ marginBottom: 18 }}>
            <div>
              <label className="emp-label" htmlFor="ct-cat">Category</label>
              <select id="ct-cat" className="emp-field" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={{ cursor: "pointer" }}>
                <option value="general">General</option><option value="bug">Bug</option><option value="feature_request">Feature Request</option><option value="hr">HR</option><option value="it_support">IT Support</option><option value="finance">Finance</option><option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="emp-label" htmlFor="ct-pri">Priority</label>
              <select id="ct-pri" className="emp-field" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))} style={{ cursor: "pointer" }}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="emp-label" htmlFor="ct-vis">Visibility</label>
              <select id="ct-vis" className="emp-field" value={form.visibility} onChange={e => setForm(p => ({ ...p, visibility: e.target.value }))} style={{ cursor: "pointer" }}>
                <option value="private">Private (Only you + assigned)</option><option value="public">Public (Everyone can see)</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 24, position: "relative" }}>
            <label className="emp-label" htmlFor="ct-assign">Assign to <span style={{ fontWeight: 400, color: "var(--text-secondary)" }}>(optional, leave empty to notify all admins)</span></label>
            <input id="ct-assign" className="emp-field" value={userSearch} onChange={e => { setUserSearch(e.target.value); if (!e.target.value) setForm(p => ({ ...p, assignedTo: "" })); }} placeholder="Search by name or email..." onFocus={() => users.length > 0 && setShowUserDropdown(true)} />
            {showUserDropdown && users.length > 0 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "var(--bg-elevated)", border: "1px solid var(--border-color)", borderRadius: 8, maxHeight: 200, overflowY: "auto", zIndex: 50, marginTop: 4, boxShadow: "var(--card-shadow)" }}>
                {users.map(u => (
                  <div key={u.id} onClick={() => selectUser(u)} style={{ padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid var(--border-subtle)", fontSize: 13 }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--hover-bg)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div style={{ fontWeight: 600 }}>{u.name}</div>
                    <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>{u.email} · {u.role_name}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 18, borderTop: "1px solid var(--border-subtle)" }}>
            <button type="submit" disabled={saving} className="emp-btn emp-btn-primary" style={{ padding: "11px 24px", fontSize: 15 }}>
              {saving ? "Creating..." : "Create Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
