import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FileText, Feather } from "lucide-react";
import { getSharedReport, downloadSharedReportPdf } from "../api.js";

export default function SharedReport() {
  const { token } = useParams();
  const [report, setReport] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSharedReport(token)
      .then((res) => {
        setReport(res.summary);
        setExpiresAt(res.expires_at);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleDownload() {
    setDownloading(true);
    setError("");
    try {
      await downloadSharedReportPdf(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="screen" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--ink-faint)", fontSize: 12, marginBottom: 18 }}>
        <Feather size={14} /> Shared via EndoSense AI — read-only, no account required
      </div>

      <div className="section-header">
        <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
          <FileText size={19} color="var(--primary)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>Doctor report</h1>
          <p className="subtitle" style={{ margin: 0 }}>A discussion aid, not a diagnosis</p>
        </div>
      </div>

      {loading && <div className="skeleton skeleton-card" style={{ height: 220, marginTop: 16 }} />}

      {error && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="error-text" style={{ marginTop: 0 }}>
            {error === "Not Found" || error.includes("404") || error.includes("expired")
              ? "This link is invalid or has expired. Ask the patient to send a new one."
              : error}
          </div>
        </div>
      )}

      {report && (
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{report.patient_summary}</div>

          {report.average_pain_intensity != null && (
            <div style={{ fontSize: 12.5, marginBottom: 6 }}>
              Average pain intensity: <strong>{report.average_pain_intensity.toFixed(1)}/10</strong>
            </div>
          )}
          <div style={{ fontSize: 12.5, marginBottom: 10 }}>
            Pattern band: <strong style={{ textTransform: "capitalize" }}>{report.pattern_band}</strong>
          </div>

          <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ink-soft)", marginBottom: 6 }}>
            QUESTIONS TO ASK
          </div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {report.discussion_points.map((q, i) => (
              <li key={i} style={{ fontSize: 12.5, marginBottom: 4 }}>{q}</li>
            ))}
          </ul>

          <div style={{ fontSize: 10.5, color: "var(--ink-faint)", marginTop: 12 }}>
            {report.disclaimer}
          </div>
          {expiresAt && (
            <div style={{ fontSize: 10, color: "var(--ink-faint)", marginTop: 4 }}>
              This link expires {new Date(expiresAt).toLocaleDateString()}.
            </div>
          )}

          <button
            className="btn-secondary"
            style={{ marginTop: 14 }}
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? "Preparing PDF…" : "Download as PDF"}
          </button>
        </div>
      )}
    </div>
  );
}
