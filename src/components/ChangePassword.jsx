import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePasswordApi } from "../services/authApi";
import { LockOutlined, ArrowLeftOutlined, ExclamationCircleOutlined, CheckCircleOutlined } from "@ant-design/icons";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill out all fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await changePasswordApi(currentPassword, newPassword);
      setMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => navigate("/tickets"), 2000);
    } catch (err) {
      setError(err.message || "Failed to change password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="emp-page">
      <div style={{ width: "100%", maxWidth: 460, margin: "0 auto" }}>
        <button type="button" onClick={() => navigate(-1)} className="emp-link" style={{ background: "none", border: "none", padding: 0, marginBottom: 20, fontSize: 14, cursor: "pointer" }}>
          <ArrowLeftOutlined /> Back
        </button>

        <div className="emp-card" style={{ padding: 28 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 className="emp-page-title"><span className="emp-title-icon"><LockOutlined /></span>Change Password</h1>
            <p className="emp-page-sub">Enter your current password, then choose a new one of at least 8 characters.</p>
          </div>

          {error && (
            <div className="emp-alert emp-alert-error" role="alert">
              <ExclamationCircleOutlined /><span>{error}</span>
            </div>
          )}
          {message && (
            <div className="emp-alert emp-alert-success" role="status">
              <CheckCircleOutlined /><span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label className="emp-label" htmlFor="cp-current">Current password</label>
              <input
                id="cp-current" className="emp-field" type="password" value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Your current password" autoComplete="current-password"
              />
            </div>
            <div>
              <label className="emp-label" htmlFor="cp-new">New password</label>
              <input
                id="cp-new" className="emp-field" type="password" value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters" autoComplete="new-password"
              />
            </div>
            <div>
              <label className="emp-label" htmlFor="cp-confirm">Confirm new password</label>
              <input
                id="cp-confirm" className="emp-field" type="password" value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat the new password" autoComplete="new-password"
              />
            </div>
            <button type="submit" disabled={loading} className="emp-btn emp-btn-primary emp-btn-block" style={{ marginTop: 6, padding: "11px 18px" }}>
              {loading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
