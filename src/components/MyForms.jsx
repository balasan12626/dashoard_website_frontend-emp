import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getMyForms } from "../services/formApi";
import { FormOutlined, ExclamationCircleOutlined, ArrowRightOutlined } from "@ant-design/icons";

function ClipboardIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em', verticalAlign: 'middle' }}><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>;
}

export default function MyForms() {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadForms = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const json = await getMyForms();
      setForms(json.data || []);
    } catch (err) { setLoadError(err.message || "Failed to load forms"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadForms(); }, [loadForms]);

  return (
    <div className="emp-page">
      <div className="emp-page-inner">
        <header className="emp-page-header">
          <div>
            <h1 className="emp-page-title"><span className="emp-title-icon"><FormOutlined /></span>My Forms</h1>
            <p className="emp-page-sub">Forms assigned to you by admin</p>
          </div>
        </header>

        {loadError && (
          <div className="emp-alert emp-alert-error" role="alert"><ExclamationCircleOutlined /><span>{loadError}</span></div>
        )}
        {loading ? (
          <div className="emp-card" style={{ textAlign: "center", padding: 40, color: "var(--text-secondary)" }}>Loading forms...</div>
        ) : forms.length === 0 ? (
          <div className="emp-empty">
            <div className="emp-empty-icon" aria-hidden="true"><ClipboardIcon /></div>
            <p className="emp-empty-title">No forms assigned yet</p>
            <p className="emp-empty-text" style={{ marginBottom: 0 }}>When admin assigns you a form, it will appear here.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))", gap: 16 }}>
            {forms.map(a => (
              <div key={a.id} className="emp-card" style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                  <div style={{ minWidth: 0 }}>
                    <h3 className="emp-break" style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>{a.form_title}</h3>
                    {a.form_description && <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: 0, lineHeight: 1.45 }}>{a.form_description}</p>}
                  </div>
                  <span className="emp-badge tone-warning">PENDING</span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 14, marginTop: "auto", display: "flex", flexWrap: "wrap", gap: "4px 12px" }}>
                  <span>Assigned: {new Date(a.created_at).toLocaleDateString()}</span>
                  {a.expires_at && <span style={{ color: "var(--tone-warning)", fontWeight: 600 }}>Expires: {new Date(a.expires_at).toLocaleDateString()}</span>}
                </div>
                <Link to={`/my-forms/${a.id}/fill`} className="emp-btn emp-btn-primary emp-btn-block">
                  Fill Form <ArrowRightOutlined />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
