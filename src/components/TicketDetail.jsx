import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getTicket, updateTicket, addReply, deleteReply, listShares, unshareTicket } from "../services/ticketApi";
import ShareModal from "./ShareModal";
import { ArrowLeftOutlined, EditOutlined, PlayCircleOutlined, ExclamationCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";

function LinkIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
}
function GlobeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
}
function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
function MessageIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}
function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}
function ClipboardIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>;
}
function ZapIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
}
function CheckCircleIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
}
function RefreshIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>;
}

const statusTone = { open: "tone-warning", in_progress: "tone-info", resolved: "tone-success", closed: "tone-neutral", reopened: "tone-danger" };
const priorityTone = { low: "tone-neutral", medium: "tone-warning", high: "tone-orange", urgent: "tone-danger" };
const statusDot = { open: "#F59E0B", in_progress: "#6366F1", resolved: "#10B981", closed: "#94A3B8", reopened: "#EF4444" };

export default function TicketDetail() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [replyInternal, setReplyInternal] = useState(false);
  const [replying, setReplying] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [shares, setShares] = useState([]);
  const [statusRemarks, setStatusRemarks] = useState("");
  const [showRemarksFor, setShowRemarksFor] = useState(null);

  const loadTicket = useCallback(async () => {
    setLoading(true);
    try {
      const json = await getTicket(id);
      setTicket(json.data);
      setShares(json.data.shares || []);
    } catch (err) { setStatusMsg("Error: " + err.message); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { loadTicket(); }, [loadTicket]);
  useEffect(() => { if (!statusMsg) return; const t = setTimeout(() => setStatusMsg(""), 4000); return () => clearTimeout(t); }, [statusMsg]);

  const handleStatusChange = async (newStatus) => {
    try {
      const payload = { status: newStatus };
      if (statusRemarks.trim()) payload.status_remarks = statusRemarks.trim();
      await updateTicket(id, payload);
      setStatusRemarks(""); setShowRemarksFor(null);
      setStatusMsg(`Status changed to ${newStatus}`); loadTicket();
    }
    catch (err) { setStatusMsg("Error: " + err.message); }
  };

  const openRemarksDialog = (status) => {
    setShowRemarksFor(status);
    setStatusRemarks("");
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setReplying(true);
    try {
      await addReply(id, { message: replyText, isInternal: replyInternal });
      setReplyText(""); setReplyInternal(false); setStatusMsg("Reply sent!"); loadTicket();
    } catch (err) { setStatusMsg("Error: " + err.message); }
    finally { setReplying(false); }
  };

  const handleDeleteReply = async (replyId) => {
    if (!window.confirm("Delete this reply?")) return;
    try { await deleteReply(id, replyId); setStatusMsg("Reply deleted."); loadTicket(); }
    catch (err) { setStatusMsg("Error: " + err.message); }
  };

  const handleUnshare = async (userId) => {
    try { await unshareTicket(id, userId); setStatusMsg("Share removed."); loadTicket(); }
    catch (err) { setStatusMsg("Error: " + err.message); }
  };

  if (loading) return <div className="emp-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)" }}>Loading ticket...</div>;
  if (!ticket) return (
    <div className="emp-page">
      <div className="emp-empty" style={{ maxWidth: 520, margin: "40px auto" }}>
        <p className="emp-empty-title">Ticket not found</p>
        <p className="emp-empty-text">It may have been deleted, or you may not have access to it.</p>
        <Link to="/tickets" className="emp-btn emp-btn-secondary"><ArrowLeftOutlined /> Back to Tickets</Link>
      </div>
    </div>
  );

  const st = statusTone[ticket.status] || statusTone.open;
  const pt = priorityTone[ticket.priority] || priorityTone.medium;
  const isStaff = currentUser?.userType === "admin";

  return (
    <div className="emp-page">
      {showShare && <ShareModal ticketId={id} ticketSubject={ticket.subject} onClose={() => setShowShare(false)} onShared={loadTicket} />}
      <div className="emp-page-inner">
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <Link to="/tickets" className="emp-link" style={{ fontSize: 14 }}><ArrowLeftOutlined /> Back to Tickets</Link>
          <button onClick={() => setShowShare(true)} className="emp-btn emp-btn-secondary"><LinkIcon /> Share</button>
        </header>

        {statusMsg && (
          <div className={`emp-alert ${statusMsg.startsWith("Error") ? "emp-alert-error" : "emp-alert-success"}`} role="status">
            {statusMsg.startsWith("Error") ? <ExclamationCircleOutlined /> : <CheckCircleOutlined />}<span>{statusMsg}</span>
          </div>
        )}

        <div className="emp-detail-layout">
          <div className="emp-stack">
            <div className="emp-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
                <span className={`emp-badge ${st}`}>{ticket.status.replace("_", " ").toUpperCase()}</span>
                <span className={`emp-badge ${pt}`}>{ticket.priority.toUpperCase()}</span>
                <span className={`emp-badge ${ticket.visibility === "public" ? "tone-success" : "tone-warning"}`}>{ticket.visibility === "public" ? <><GlobeIcon /> Public</> : <><LockIcon /> Private</>}</span>
                <span style={{ fontSize: 12.5, color: "var(--text-secondary)", textTransform: "capitalize" }}>{ticket.category.replace("_", " ")}</span>
              </div>
              <h1 className="emp-break" style={{ fontSize: 22, fontWeight: 800, margin: "0 0 10px" }}>{ticket.subject}</h1>
              <p className="emp-break" style={{ color: "var(--text-primary)", fontSize: 14.5, lineHeight: 1.6, whiteSpace: "pre-wrap", margin: 0 }}>{ticket.description}</p>
              <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 14 }}>Created by {ticket.created_by_name} · {new Date(ticket.created_at).toLocaleString()}</div>
            </div>

            <div className="emp-card" style={{ padding: 24 }}>
              <h2 className="emp-card-title"><MessageIcon /> Replies ({ticket.replies?.length || 0})</h2>
              {ticket.replies?.length === 0 && <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No replies yet.</p>}
              {ticket.replies?.map(r => (
                <div key={r.id} style={{ padding: "12px 16px", background: r.is_internal ? "var(--tone-warning-bg)" : "var(--bg-subtle)", border: r.is_internal ? "1px solid rgba(245,158,11,0.35)" : "1px solid var(--border-subtle)", borderRadius: 10, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      {r.user_name} {r.user_type === "admin" && <span className="emp-badge tone-danger" style={{ fontSize: 10 }}>ADMIN</span>}
                      {r.is_internal && <span className="emp-badge tone-warning" style={{ fontSize: 10 }}>INTERNAL</span>}
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{new Date(r.created_at).toLocaleString()}</span>
                      {(r.user_id === currentUser?.id || currentUser?.userType === "admin") && (
                        <button onClick={() => handleDeleteReply(r.id)} aria-label="Delete reply" style={{ background: "none", border: "none", color: "var(--tone-danger)", fontSize: 13, cursor: "pointer", padding: 4 }}><CloseIcon /></button>
                      )}
                    </div>
                  </div>
                  <p className="emp-break" style={{ color: "var(--text-primary)", fontSize: 14, margin: 0, whiteSpace: "pre-wrap" }}>{r.message}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleReply} className="emp-card" style={{ padding: 24 }}>
              <h2 className="emp-card-title"><EditOutlined /> Add Reply</h2>
              <textarea className="emp-field" value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Type your reply..." rows={4} style={{ marginBottom: 12 }} aria-label="Reply" />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                {isStaff ? (
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, color: "var(--text-secondary)", cursor: "pointer" }}>
                    <input type="checkbox" checked={replyInternal} onChange={e => setReplyInternal(e.target.checked)} style={{ accentColor: "var(--color-primary)" }} />
                    Internal note (only visible to staff)
                  </label>
                ) : <span />}
                <button type="submit" disabled={replying || !replyText.trim()} className="emp-btn emp-btn-primary">
                  {replying ? "Sending..." : "Send Reply"}
                </button>
              </div>
            </form>
          </div>

          <div className="emp-stack">
            <div className="emp-card">
              <h2 className="emp-card-title" style={{ fontSize: 15 }}><ClipboardIcon /> Details</h2>
              <div style={{ fontSize: 13.5, color: "var(--text-primary)", display: "flex", flexDirection: "column", gap: 8 }}>
                <div><span style={{ color: "var(--text-secondary)" }}>Created:</span> {ticket.created_by_name}</div>
                <div><span style={{ color: "var(--text-secondary)" }}>Assigned:</span> {ticket.assigned_to_name || "All admins"}</div>
                <div><span style={{ color: "var(--text-secondary)" }}>Updated:</span> {new Date(ticket.updated_at).toLocaleDateString()}</div>
                {ticket.resolved_at && <div><span style={{ color: "var(--text-secondary)" }}>Resolved:</span> {new Date(ticket.resolved_at).toLocaleDateString()}</div>}
                {ticket.status_remarks && <div style={{ marginTop: 4, padding: "8px 10px", background: "var(--tone-warning-bg)", borderRadius: 8, border: "1px solid rgba(245,158,11,0.35)" }}><span style={{ color: "var(--tone-warning)", fontSize: 12, fontWeight: 700 }}>Remarks:</span><p className="emp-break" style={{ color: "var(--text-primary)", fontSize: 13, margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{ticket.status_remarks}</p></div>}
              </div>
            </div>

            {ticket.statusHistory && ticket.statusHistory.length > 0 && (
              <div className="emp-card">
                <h2 className="emp-card-title" style={{ fontSize: 15 }}><ClipboardIcon /> Status History</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {ticket.statusHistory.map((h, i) => (
                    <div key={h.id} style={{ display: "flex", gap: 12, paddingBottom: i < ticket.statusHistory.length - 1 ? 12 : 0, borderBottom: i < ticket.statusHistory.length - 1 ? "1px solid var(--border-subtle)" : "none" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusDot[h.new_status] || statusDot.open, marginTop: 6, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span className={`emp-badge ${statusTone[h.new_status] || statusTone.open}`} style={{ fontSize: 10.5 }}>{h.new_status?.replace("_", " ").toUpperCase()}</span>
                          <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>{new Date(h.created_at).toLocaleString()}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>by {h.changed_by_name}</div>
                        {h.old_status && <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>from {h.old_status}</div>}
                        {h.remarks && <div className="emp-break" style={{ fontSize: 12, color: "var(--tone-warning)", marginTop: 2, fontStyle: "italic" }}> "{h.remarks}"</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(ticket.created_by === currentUser?.id || isStaff) && (
              <div className="emp-card">
                <h2 className="emp-card-title" style={{ fontSize: 15 }}><ZapIcon /> Actions</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {ticket.status !== "in_progress" && <button onClick={() => handleStatusChange("in_progress")} className="emp-btn emp-btn-sm tone-info" style={{ borderColor: "rgba(99,102,241,0.35)" }}><PlayCircleOutlined /> Mark In Progress</button>}
                  {ticket.status !== "resolved" && <button onClick={() => openRemarksDialog("resolved")} className="emp-btn emp-btn-sm tone-success" style={{ borderColor: "rgba(16,185,129,0.35)" }}><CheckCircleIcon /> Resolve</button>}
                  {ticket.status !== "closed" && <button onClick={() => openRemarksDialog("closed")} className="emp-btn emp-btn-sm tone-neutral" style={{ borderColor: "rgba(148,163,184,0.45)" }}><LockIcon /> Close</button>}
                  {ticket.status !== "open" && <button onClick={() => handleStatusChange("open")} className="emp-btn emp-btn-sm tone-warning" style={{ borderColor: "rgba(245,158,11,0.35)" }}><RefreshIcon /> Reopen</button>}
                </div>
                {showRemarksFor && (
                  <div style={{ marginTop: 12, padding: 12, background: "var(--bg-subtle)", borderRadius: 8, border: "1px solid var(--border-color)" }}>
                    <label className="emp-label" htmlFor="td-remarks" style={{ fontSize: 12.5 }}>Remarks (optional)</label>
                    <textarea id="td-remarks" className="emp-field" value={statusRemarks} onChange={e => setStatusRemarks(e.target.value)} placeholder="Add notes about this status change..." rows={3} style={{ fontSize: 13, marginBottom: 8 }} />
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button onClick={() => handleStatusChange(showRemarksFor)} className="emp-btn emp-btn-primary emp-btn-sm">Confirm {showRemarksFor === "resolved" ? "Resolve" : "Close"}</button>
                      <button onClick={() => setShowRemarksFor(null)} className="emp-btn emp-btn-secondary emp-btn-sm">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="emp-card">
              <h2 className="emp-card-title" style={{ fontSize: 15 }}><LinkIcon /> Shared With ({shares.length})</h2>
              {shares.length === 0 ? <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Not shared yet.</p> : shares.map(s => (
                <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid var(--border-subtle)" }}>
                  <div style={{ fontSize: 13, minWidth: 0 }}>
                    <div className="emp-break" style={{ fontWeight: 600 }}>{s.shared_with_name}</div>
                    <div style={{ color: "var(--text-secondary)" }}>by {s.shared_by_name}</div>
                  </div>
                  <button onClick={() => handleUnshare(s.shared_with)} aria-label={`Remove share for ${s.shared_with_name}`} style={{ background: "none", border: "none", color: "var(--tone-danger)", fontSize: 13, cursor: "pointer", padding: 4 }}><CloseIcon /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
