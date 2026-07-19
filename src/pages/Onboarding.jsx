import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { createPainLog, createCycleLog } from "../api.js";

const SYMPTOM_OPTIONS = ["cramping", "bloating", "fatigue", "nausea", "headache", "mood changes"];

const QUESTIONS = [
  { key: "cycleStart", title: "When did your most recent period start?", type: "date" },
  { key: "intensity", title: "On a typical day, how would you rate your pain?", type: "scale" },
  { key: "location", title: "Where do you usually feel it?", type: "text" },
  { key: "symptoms", title: "Which symptoms usually come with your period?", type: "multiselect" },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ cycleStart: "", intensity: 5, location: "", symptoms: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const q = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  function update(key, value) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function toggleSymptom(s) {
    setAnswers((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(s) ? prev.symptoms.filter((x) => x !== s) : [...prev.symptoms, s],
    }));
  }

  async function finish() {
    setSaving(true);
    setError("");
    try {
      // Seed the first pain + cycle entries from the quiz answers, using
      // the same endpoints the Tracker/Cycle pages already call — no new
      // backend surface here.
      await createPainLog({
        intensity: Number(answers.intensity),
        location: answers.location || undefined,
        notes: "Added from onboarding quiz",
      });
      if (answers.cycleStart) {
        await createCycleLog({
          cycle_start_date: new Date(answers.cycleStart).toISOString(),
          cycle_end_date: null,
          flow_intensity: "medium",
          associated_symptoms: answers.symptoms,
          notes: "Added from onboarding quiz",
        });
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function next() {
    if (isLast) finish();
    else setStep((s) => s + 1);
  }

  return (
    <div className="screen">
      <div className="section-header">
        <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
          <ClipboardCheck size={19} color="var(--primary)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>A few quick questions</h1>
          <p className="subtitle" style={{ margin: 0 }}>
            So your dashboard isn't empty on day one — takes under a minute.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: i <= step ? "var(--primary)" : "var(--line)",
              transition: "background 0.2s",
            }}
          />
        ))}
      </div>

      <div className="card card--form" style={{ marginTop: 18 }}>
        <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 14 }}>{q.title}</div>

        {q.type === "date" && (
          <input type="date" value={answers.cycleStart} onChange={(e) => update("cycleStart", e.target.value)} />
        )}

        {q.type === "scale" && (
          <>
            <label style={{ fontSize: 12, color: "var(--ink-soft)" }}>{answers.intensity}/10</label>
            <input
              type="range"
              min="0"
              max="10"
              value={answers.intensity}
              onChange={(e) => update("intensity", e.target.value)}
            />
          </>
        )}

        {q.type === "text" && (
          <input
            placeholder="e.g. lower abdomen, lower back"
            value={answers.location}
            onChange={(e) => update("location", e.target.value)}
          />
        )}

        {q.type === "multiselect" && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {SYMPTOM_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSymptom(s)}
                className={answers.symptoms.includes(s) ? "tag" : "btn-secondary"}
                style={{ width: "auto", padding: "6px 12px", textTransform: "capitalize" }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {error && <div className="error-text">{error}</div>}

        <button className="btn-primary" style={{ marginTop: 18 }} onClick={next} disabled={saving}>
          {saving ? (
            "Saving…"
          ) : isLast ? (
            <>
              <CheckCircle2 size={16} style={{ marginRight: 6, verticalAlign: -3 }} />
              Finish
            </>
          ) : (
            <>
              Next
              <ArrowRight size={16} style={{ marginLeft: 6, verticalAlign: -3 }} />
            </>
          )}
        </button>
      </div>

      <button
        className="btn-secondary"
        style={{ marginTop: 12 }}
        onClick={() => navigate("/dashboard")}
        disabled={saving}
      >
        Skip for now
      </button>
    </div>
  );
}
