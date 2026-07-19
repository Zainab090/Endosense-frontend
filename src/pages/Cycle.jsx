import { useEffect, useState } from "react";
import { Droplet, CheckCircle2, CalendarHeart, Mic, MicOff } from "lucide-react";
import { createCycleLog, listCycleLogs } from "../api.js";
import { useSpeechToText } from "../hooks/useSpeechToText.js";

const FLOW_OPTIONS = ["spotting", "light", "medium", "heavy"];
const SYMPTOM_OPTIONS = ["cramping", "bloating", "fatigue", "nausea", "headache", "mood changes"];

export default function Cycle() {
  const [logs, setLogs] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [flow, setFlow] = useState("medium");
  const [symptoms, setSymptoms] = useState([]);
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
      const data = await listCycleLogs();
      setLogs(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  function toggleSymptom(s) {
    setSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  async function handleLog() {
    if (!startDate) {
      setError("Cycle start date is required");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await createCycleLog({
        cycle_start_date: new Date(startDate).toISOString(),
        cycle_end_date: endDate ? new Date(endDate).toISOString() : null,
        flow_intensity: flow,
        associated_symptoms: symptoms,
        notes,
      });
      setStartDate("");
      setEndDate("");
      setFlow("medium");
      setSymptoms([]);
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
        <span className="icon-badge" style={{ background: "var(--secondary-tint)" }}>
          <Droplet size={19} color="var(--secondary)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>Cycle tracker</h1>
          <p className="subtitle" style={{ margin: 0 }}>Log your cycles to help spot patterns over time</p>
        </div>
      </div>

      <div className="card card--form" style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 12, color: "var(--ink-soft)" }}>Start date</label>
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />

        <label style={{ fontSize: 12, color: "var(--ink-soft)" }}>End date (optional)</label>
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />

        <label style={{ fontSize: 12, color: "var(--ink-soft)" }}>Flow intensity</label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {FLOW_OPTIONS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFlow(f)}
              className={flow === f ? "tag" : "btn-secondary"}
              style={{ width: "auto", padding: "6px 12px", textTransform: "capitalize" }}
            >
              {f}
            </button>
          ))}
        </div>

        <label style={{ fontSize: 12, color: "var(--ink-soft)" }}>Associated symptoms</label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {SYMPTOM_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleSymptom(s)}
              className={symptoms.includes(s) ? "tag" : "btn-secondary"}
              style={{ width: "auto", padding: "6px 12px", textTransform: "capitalize" }}
            >
              {s}
            </button>
          ))}
        </div>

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
            <CheckCircle2 size={16} /> Cycle logged.
          </div>
        )}
        <button className="btn-primary" onClick={handleLog} disabled={saving}>
          {saving ? "Saving…" : "Log this cycle"}
        </button>
      </div>

      <div style={{ marginTop: 20, fontSize: 12, fontWeight: 600, color: "var(--ink-soft)" }}>
        RECENT CYCLES
      </div>
      {loading && (
        <>
          <div className="skeleton skeleton-line" style={{ width: "65%" }} />
          <div className="skeleton skeleton-line" style={{ width: "40%" }} />
        </>
      )}
      {!loading && logs.length === 0 && (
        <div className="empty-state">
          <span className="icon-badge" style={{ background: "var(--secondary-tint)" }}>
            <CalendarHeart size={20} color="var(--secondary)" />
          </span>
          No cycles logged yet — add your first one above.
        </div>
      )}
      {logs.map((log, i) => (
        <div key={log.id} className="list-item-in" style={{ animationDelay: `${Math.min(i, 8) * 40}ms`, borderBottom: "1px solid var(--line)", padding: "10px 0" }}>
          <div style={{ fontSize: 13 }}>
            {new Date(log.cycle_start_date).toLocaleDateString()}
            {log.cycle_end_date ? ` – ${new Date(log.cycle_end_date).toLocaleDateString()}` : ""}
            {log.flow_intensity ? ` · ${log.flow_intensity} flow` : ""}
          </div>
          {log.associated_symptoms && log.associated_symptoms.length > 0 && (
            <div style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 2 }}>
              {log.associated_symptoms.join(", ")}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
