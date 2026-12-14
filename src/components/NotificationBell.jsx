import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { listNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification } from "../services/notificationApi";

function getEmpNotificationRoute(n) {
  const t = n?.type || "";
  const et = n?.entity_type || "";
  if (t === "form_assigned" || et === "form_assignment") {
    return n.entity_id ? `/my-forms/${n.entity_id}/fill` : "/my-forms";
  }
  if (t.startsWith("ticket") || et === "ticket") {
    return n.entity_id ? `/tickets/${n.entity_id}` : "/tickets";
  }
  if (t.startsWith("task") || et === "task") {
    return "/my-tasks";
  }
  if (t.startsWith("travel") || et === "travel_request") {
    return "/travel-requests";
  }
  return "/my-dashboard";
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const json = await listNotifications({ limit: 15 });
      if (json.data) {
        setNotifications(json.data.notifications || []);
        setUnreadCount(json.data.unreadCount || 0);
      }
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleClick = (n) => {
    if (!n.is_read) {
      markNotificationRead(n.id).then(fetchNotifications).catch(() => {});
    }
    setOpen(false);
    navigate(getEmpNotificationRoute(n));
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    fetchNotifications();
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    fetchNotifications();
  };

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button onClick={() => setOpen(!open)} title="Notifications" aria-label="Notifications" style={{
        width: 38, height: 38, borderRadius: 10,
        background: "var(--bg-card)", border: "1px solid var(--border-color)",
        color: "var(--text-primary)", cursor: "pointer", fontSize: 16,
        position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span style={{
            position: "absolute", top: -4, right: -4,
            background: "#EF4444", color: "#fff", fontSize: 10,
            fontWeight: 700, minWidth: 17, height: 17,
            borderRadius: 9, display: "flex", alignItems: "center",
            justifyContent: "center", padding: "0 4px",
          }}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "100%", right: 0, marginTop: 8,
          width: 360, maxWidth: "90vw", maxHeight: 440, overflowY: "auto",
          background: "var(--bg-card)", border: "1px solid var(--border-color)",
          borderRadius: 12, boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
          zIndex: 300,
        }}>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "12px 16px", borderBottom: "1px solid var(--border-color)",
            position: "sticky", top: 0, background: "var(--bg-card)", zIndex: 1,
          }}>
            <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 14 }}>
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
            </span>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} style={{
                background: "none", border: "none", color: "var(--color-primary)", fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}>Mark all read</button>
            )}
          </div>

          {loading && notifications.length === 0 ? (
            <div style={{ padding: 28, textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>Loading...</div>
          ) : notifications.length === 0 ? (
            <div style={{ padding: 28, textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>No notifications yet</div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} onClick={() => handleClick(n)} style={{
                padding: "12px 16px", borderBottom: "1px solid var(--border-color)",
                background: n.is_read ? "transparent" : "rgba(79,70,229,0.08)",
                borderLeft: `3px solid ${n.is_read ? "transparent" : "var(--color-primary)"}`,
                cursor: "pointer", display: "flex", justifyContent: "space-between", gap: 8,
              }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 13, marginBottom: 2 }}>{n.title || n.type}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: 12, lineHeight: 1.4 }}>{n.message}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4 }}>{timeAgo(n.created_at)}</div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(n.id); }}
                  title="Delete"
                  style={{ background: "none", border: "none", color: "#EF4444", fontSize: 12, cursor: "pointer", alignSelf: "flex-start" }}
                >✕</button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
