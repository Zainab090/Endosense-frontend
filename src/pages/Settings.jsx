import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Settings as SettingsIcon, Download, Trash2, AlertTriangle } from "lucide-react";
import { exportDataJson, exportDataCsv, deleteAccount, clearToken } from "../api.js";

export default function Settings() {
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(null); // "json" | "csv" | null
  const [exportError, setExportError] = useState("");
  const [exportDone, setExportDone] = useState(false);

  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleExport(format) {
    setExporting(format);
    setExportError("");
    setExportDone(false);
    try {
      if (format === "json") await exportDataJson();
      else await exportDataCsv();
      setExportDone(true);
      setTimeout(() => setExportDone(false), 2500);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExporting(null);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteAccount(password, confirmText);
      clearToken();
      navigate("/");
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="screen">
      <div className="section-header">
        <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
          <SettingsIcon size={19} color="var(--primary)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>Your data</h1>
          <p className="subtitle" style={{ margin: 0 }}>Everything you've logged belongs to you</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
          <Download size={16} color="var(--primary)" />
          Export everything
        </div>
        <p style={{ fontSize: 11.5, color: "var(--ink-faint)", margin: "0 0 12px" }}>
          Downloads pain logs, cycle logs, symptoms, doctor reports, and chat
          history. CSV covers the core logged tables; JSON includes all of it.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn-secondary" style={{ width: "auto", padding: "8px 14px" }} onClick={() => handleExport("json")} disabled={exporting !== null}>
            {exporting === "json" ? "Preparing…" : "Export as JSON"}
          </button>
          <button className="btn-secondary" style={{ width: "auto", padding: "8px 14px" }} onClick={() => handleExport("csv")} disabled={exporting !== null}>
            {exporting === "csv" ? "Preparing…" : "Export as CSV"}
          </button>
        </div>
        {exportDone && (
          <div className="success-pulse" style={{ marginTop: 10 }}>Download started.</div>
        )}
        {exportError && <div className="error-text">{exportError}</div>}
      </div>

      <div className="card card--emergency" style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, marginBottom: 6, color: "#8A4650" }}>
          <Trash2 size={16} />
          Delete account
        </div>
        <p style={{ fontSize: 11.5, color: "#8A4650", margin: "0 0 12px" }}>
          Permanently deletes your account and everything logged under it —
          pain logs, cycle logs, symptoms, reports, and chat history. This
          can't be undone. Export your data first if you want to keep it.
        </p>

        {!confirming && (
          <button
            className="btn-secondary"
            style={{ borderColor: "#E3B6BA", color: "#8A4650" }}
            onClick={() => setConfirming(true)}
          >
            Delete my account
          </button>
        )}

        {confirming && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#8A4650" }}>
              <AlertTriangle size={14} />
              This is permanent. Confirm your password and type DELETE below.
            </div>
            <input
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              placeholder='Type "DELETE" to confirm'
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
            />
            {deleteError && <div className="error-text">{deleteError}</div>}
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn-secondary"
                style={{ width: "auto", padding: "8px 14px", background: "#8A4650", color: "#fff", borderColor: "#8A4650" }}
                onClick={handleDelete}
                disabled={deleting || confirmText !== "DELETE" || !password}
              >
                {deleting ? "Deleting…" : "Permanently delete"}
              </button>
              <button
                className="btn-secondary"
                style={{ width: "auto", padding: "8px 14px" }}
                onClick={() => {
                  setConfirming(false);
                  setPassword("");
                  setConfirmText("");
                  setDeleteError("");
                }}
                disabled={deleting}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
