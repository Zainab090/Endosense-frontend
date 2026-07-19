import { useState } from "react";
import { FileText, Link2, Copy, XCircle, CheckCircle2 } from "lucide-react";
import { generateReport, downloadReportPdf, createShareLink, revokeShareLink } from "../api.js";

export default function Report() {
  const [reportId, setReportId] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const [shareLink, setShareLink] = useState(null); // { share_token, expires_at }
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setShareLink(null);
    try {
      const res = await generateReport();
      setReportId(res.id);
      setReport(res.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (!reportId) return;
    setDownloading(true);
    setError("");
    try {
      await downloadReportPdf(reportId);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  async function handleShare() {
    if (!reportId) return;
    setSharing(true);
    setShareError("");
    try {
      const res = await createShareLink(reportId);
      setShareLink(res);
    } catch (err) {
      setShareError(err.message);
    } finally {
      setSharing(false);
    }
  }

  async function handleRevoke() {
    if (!reportId) return;
    setSharing(true);
    setShareError("");
    try {
      await revokeShareLink(reportId);
      setShareLink(null);
    } catch (err) {
      setShareError(err.message);
    } finally {
      setSharing(false);
    }
  }

  function shareUrl() {
    if (!shareLink) return "";
    return `${window.location.origin}/shared/${shareLink.share_token}`;
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareError("Couldn't copy automatically — select and copy the link manually.");
    }
  }

  return (
    <div className="screen">
      <div className="section-header">
        <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
          <FileText size={19} color="var(--primary)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>Doctor report</h1>
          <p className="subtitle" style={{ margin: 0 }}>A discussion aid, not a diagnosis</p>
        </div>
      </div>

      <button className="btn-primary" style={{ marginTop: 16 }} onClick={handleGenerate} disabled={loading}>
        {loading ? "Generating…" : "Generate report"}
      </button>
      {error && <div className="error-text">{error}</div>}

      {loading && <div className="skeleton skeleton-card" style={{ height: 180 }} />}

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

          <button
            className="btn-secondary"
            style={{ marginTop: 14 }}
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? "Preparing PDF…" : "Download as PDF"}
          </button>

          <div style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>
              <Link2 size={15} color="var(--primary)" />
              Share with a clinician
            </div>
            <p style={{ fontSize: 11.5, color: "var(--ink-faint)", margin: "0 0 10px" }}>
              Creates a read-only link — no EndoSense account needed on their end.
              Expires automatically in 14 days, or revoke it any time below.
            </p>

            {!shareLink && (
              <button className="btn-secondary" onClick={handleShare} disabled={sharing}>
                {sharing ? "Creating link…" : "Create share link"}
              </button>
            )}

            {shareLink && (
              <>
                <div
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    background: "var(--canvas)", border: "1px solid var(--line)",
                    borderRadius: 10, padding: "8px 10px", fontSize: 11.5,
                    wordBreak: "break-all",
                  }}
                >
                  <span style={{ flex: 1 }}>{shareUrl()}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", flexShrink: 0 }}
                    aria-label="Copy link"
                  >
                    {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                  </button>
                </div>
                <div style={{ fontSize: 10.5, color: "var(--ink-faint)", marginTop: 6 }}>
                  Expires {new Date(shareLink.expires_at).toLocaleDateString()}
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: 10, color: "#A32D2D", borderColor: "#E3B6BA" }}
                  onClick={handleRevoke}
                  disabled={sharing}
                >
                  <XCircle size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
                  Revoke link
                </button>
              </>
            )}
            {shareError && <div className="error-text">{shareError}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
