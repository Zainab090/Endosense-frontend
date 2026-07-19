import { useEffect, useState } from "react";
import { Activity, CheckCircle2, ClipboardList, Mic, MicOff } from "lucide-react";
import { createPainLog, listPainLogs } from "../api.js";
import { useSpeechToText } from "../hooks/useSpeechToText.js";

export default function Tracker() {
  const [logs, setLogs] = useState([]);
  const [intensity, setIntensity] = useState(5);
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const { supported: micSupported, listening, toggle: toggleMic } = useSpeechToText((transcript) => {
    setNotes((prev) => (prev ? `${prev} ${transcript}` : transcript));
  });

  async function refresh() {
    try {
      const data = await listPainLogs();
      setLogs(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function handleLog() {
    setError("");
    setSaving(true);
    try {
      await createPainLog({ intensity: Number(intensity), location, notes });
      setLocation("");
      setNotes("");
      await refresh();
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="screen">
      <div className="section-header">
        <span className="icon-badge" style={{ background: "var(--warm-tint)" }}>
          <Activity size={19} color="var(--warm)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>Pain tracker</h1>
          <p className="subtitle" style={{ margin: 0 }}>Log today, review your history</p>
        </div>
      </div>

      <div className="card card--form" style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 12, color: "var(--ink-soft)" }}>
          Intensity: {intensity}/10
        </label>
        <input
          type="range"
          min="0"
          max="10"
          value={intensity}
          onChange={(e) => setIntensity(e.target.value)}
        />
        <input placeholder="Location (e.g. lower abdomen)" value={location} onChange={(e) => setLocation(e.target.value)} />
        <div style={{ position: "relative" }}>
          <textarea placeholder="Notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} style={{ width: "100%", paddingRight: micSupported ? 38 : undefined }} />
          {micSupported && (
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? "Stop voice input" : "Start voice input"}
              className={listening ? "mic-btn mic-btn--active" : "mic-btn"}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
          )}
        </div>
        {error && <div className="error-text">{error}</div>}
        {justSaved && (
          <div className="success-pulse">
            <CheckCircle2 size={16} /> Logged — thanks for keeping track.
          </div>
        )}
        <button className="btn-primary" onClick={handleLog} disabled={saving}>
          {saving ? "Saving…" : "Log today's pain"}
        </button>
      </div>

      <div style={{ marginTop: 20, fontSize: 12, fontWeight: 600, color: "var(--ink-soft)" }}>
        RECENT ENTRIES
      </div>
      {loading && (
        <>
          <div className="skeleton skeleton-line" style={{ width: "70%" }} />
          <div className="skeleton skeleton-line" style={{ width: "45%" }} />
          <div className="skeleton skeleton-line" style={{ width: "60%" }} />
        </>
      )}
      {!loading && logs.length === 0 && (
        <div className="empty-state">
          <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
            <ClipboardList size={20} color="var(--primary)" />
          </span>
          No entries yet — log your first one above.
        </div>
      )}
      {logs.map((log, i) => (
        <div key={log.id} className="list-item-in" style={{ animationDelay: `${Math.min(i, 8) * 40}ms`, borderBottom: "1px solid var(--line)", padding: "10px 0" }}>
          <div style={{ fontSize: 13 }}>
            {log.location || "Unspecified location"} — {log.intensity}/10
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>
            {new Date(log.log_date).toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
