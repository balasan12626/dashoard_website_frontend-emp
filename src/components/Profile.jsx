import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserOutlined, LockOutlined, DashboardOutlined, LogoutOutlined } from "@ant-design/icons";

function CheckIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><polyline points="20 6 9 17 4 12"/></svg>;
}
function XIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}

export default function Profile() {
  const { currentUser, profile, logout, hasMpin } = useAuth();
  const navigate = useNavigate();
  const [userCode, setUserCode] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('authUser') || '{}');
    setUserCode(stored?.user_code || stored?.employee_code || "");
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = currentUser?.status === 'active';
  const isAdmin = currentUser?.userType === 'admin';

  return (
    <div className="emp-page">
      <div style={{ width: "100%", maxWidth: 680, margin: "0 auto" }}>
        <div className="emp-page-header">
          <div>
            <h1 className="emp-page-title"><span className="emp-title-icon"><UserOutlined /></span>Profile</h1>
            <p className="emp-page-sub">Your account details and security settings</p>
          </div>
        </div>

        <div className="emp-card" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28, minWidth: 0 }}>
            <div aria-hidden="true" style={{
              width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
              background: "var(--color-primary)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 800, color: "#fff"
            }}>
              {(profile?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }} className="emp-break">{profile?.name || "User"}</h2>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "4px 0 0" }} className="emp-break">{profile?.email || ""}</p>
            </div>
          </div>

          <dl className="emp-dl">
            <dt>User ID</dt>
            <dd className="emp-mono">{currentUser?.id}</dd>
            {userCode && (
              <>
                <dt>Code</dt>
                <dd className="emp-mono">{userCode}</dd>
              </>
            )}
            <dt>Email</dt>
            <dd>{currentUser?.email || profile?.email || "-"}</dd>
            <dt>Name</dt>
            <dd>{currentUser?.name || profile?.name || "-"}</dd>
            <dt>Phone</dt>
            <dd>{currentUser?.phone || "-"}</dd>
            <dt>Account type</dt>
            <dd><span className={`emp-badge ${isAdmin ? 'tone-info' : 'tone-neutral'}`}>{(currentUser?.userType || "employee").toUpperCase()}</span></dd>
            <dt>Status</dt>
            <dd><span className={`emp-badge ${isActive ? 'tone-success' : 'tone-warning'}`}>{(currentUser?.status || "pending").toUpperCase()}</span></dd>
            <dt>Email verified</dt>
            <dd style={{ color: currentUser?.is_email_verified ? "var(--tone-success)" : "var(--tone-danger)", fontWeight: 600 }}>
              {currentUser?.is_email_verified ? <><CheckIcon /> Yes</> : <><XIcon /> No</>}
            </dd>
            <dt>MPIN</dt>
            <dd style={{ color: hasMpin ? "var(--tone-success)" : "var(--tone-danger)", fontWeight: 600 }}>
              {hasMpin ? <><CheckIcon /> Active</> : <><XIcon /> Not Set</>}
            </dd>
          </dl>

          <div style={{ display: "flex", gap: 12, marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--border-subtle)", flexWrap: "wrap" }}>
            <Link to="/change-password" className="emp-btn emp-btn-primary"><LockOutlined /> Change Password</Link>
            {!hasMpin && (
              <Link to="/create-mpin" className="emp-btn emp-btn-secondary">Set MPIN</Link>
            )}
            <Link to="/my-dashboard" className="emp-btn emp-btn-secondary"><DashboardOutlined /> Dashboard</Link>
            <button onClick={handleLogout} className="emp-btn emp-btn-danger"><LogoutOutlined /> Sign Out</button>
          </div>
        </div>
      </div>
    </div>
  );
}
