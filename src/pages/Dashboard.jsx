import { useEffect, useMemo, useState } from "react";
import { LineChart, CalendarDays, ChevronLeft, ChevronRight, Info, ChevronDown, ShieldQuestion } from "lucide-react";
import { getRiskAssessment, getRiskMethodology, listPainLogs, listCycleLogs } from "../api.js";

const BAND_META = {
  low: { color: "var(--secondary)", hex: "#7C9A82", angle: 0.2, label: "Low" },
  moderate: { color: "var(--warm)", hex: "#C97B84", angle: 0.55, label: "Moderate" },
  notable: { color: "var(--primary)", hex: "#5B4B8A", angle: 0.88, label: "Notable" },
};

/* --- Radial gauge for the pattern-likelihood band --------------------
   A semicircular arc, three tick zones for low/moderate/notable, and a
   needle-free filled arc that animates in on mount. --- */
function RiskGauge({ band }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const meta = BAND_META[band] || BAND_META.moderate;
  const r = 68;
  const cx = 90;
  const cy = 92;
  const circumference = Math.PI * r; // half circle
  const targetOffset = circumference * (1 - meta.angle);

  const arcPath = (startFrac, endFrac) => {
    const a0 = Math.PI * (1 - startFrac);
    const a1 = Math.PI * (1 - endFrac);
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy - r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy - r * Math.sin(a1);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  return (
    <div style={{ position: "relative", width: 180, height: 108, margin: "0 auto" }}>
      <svg viewBox="0 0 180 108" width="180" height="108">
        <path d={arcPath(0, 1)} stroke="var(--line)" strokeWidth="14" fill="none" strokeLinecap="round" />
        {/* band zone hints */}
        <path d={arcPath(0, 0.34)} stroke="var(--secondary)" strokeOpacity="0.22" strokeWidth="14" fill="none" />
        <path d={arcPath(0.34, 0.67)} stroke="var(--warm)" strokeOpacity="0.22" strokeWidth="14" fill="none" />
        <path d={arcPath(0.67, 1)} stroke="var(--primary)" strokeOpacity="0.22" strokeWidth="14" fill="none" />
        <path
          d={arcPath(0, 1)}
          stroke={meta.color}
          strokeWidth="14"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animated ? targetOffset : circumference}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, top: 34, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: meta.color, textTransform: "capitalize" }}>
          {meta.label}
        </div>
        <div style={{ fontSize: 10.5, color: "var(--ink-faint)", letterSpacing: 0.3 }}>PATTERN BAND</div>
      </div>
    </div>
  );
}

function MethodologyPanel() {
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState(null);
  const [error, setError] = useState("");

  function handleToggle() {
    setOpen((prev) => !prev);
    if (!card && !error) {
      getRiskMethodology()
        .then(setCard)
        .catch((err) => setError(err.message));
    }
  }

  return (
    <div style={{ marginTop: 14 }}>
      <button
        type="button"
        onClick={handleToggle}
        style={{
          display: "flex", alignItems: "center", gap: 6, width: "100%",
          background: "none", border: "none", cursor: "pointer",
          fontSize: 12, fontWeight: 600, color: "var(--ink-soft)", padding: "6px 0",
        }}
      >
        <Info size={14} />
        How is this calculated?
        <ChevronDown size={14} style={{ marginLeft: "auto", transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "none" }} />
      </button>

      {open && (
        <div className="methodology-panel">
          {error && <div className="error-text">{error}</div>}
          {!card && !error && (
            <>
              <div className="skeleton skeleton-line" style={{ width: "90%" }} />
              <div className="skeleton skeleton-line" style={{ width: "70%" }} />
            </>
          )}
          {card && (
            <>
              <p style={{ fontSize: 12, color: "var(--ink-soft)", margin: "0 0 12px" }}>{card.summary}</p>

              <div className="methodology-label">WHAT FEEDS THE SCORE</div>
              {card.factors.map((f, i) => (
                <div key={i} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>
                    {f.name} <span style={{ color: "var(--ink-faint)", fontWeight: 400 }}>· up to {f.max_weight}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>{f.description}</div>
                </div>
              ))}

              <div className="methodology-label" style={{ marginTop: 10 }}>WHAT IT DOESN'T ACCOUNT FOR</div>
              <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                {card.not_accounted_for.map((item, i) => (
                  <li key={i} style={{ fontSize: 11.5, color: "var(--ink-soft)", marginBottom: 3 }}>{item}</li>
                ))}
              </ul>

              <div className="methodology-validation">
                <ShieldQuestion size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                {card.validation_status}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function PainTimeline({ painLogs, cycleLogs }) {
  const [tooltip, setTooltip] = useState(null);

  if (painLogs.length === 0) {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <div className="section-header" style={{ marginBottom: 10 }}>
          <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
            <LineChart size={18} color="var(--primary)" />
          </span>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Pain over time</div>
        </div>
        <div className="empty-state" style={{ padding: "12px 0" }}>
          Log some pain entries to see your timeline here.
        </div>
      </div>
    );
  }

  const sorted = [...painLogs].sort((a, b) => new Date(a.log_date) - new Date(b.log_date));

  const width = 320;
  const height = 150;
  const padX = 14;
  const padY = 16;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const times = sorted.map((p) => new Date(p.log_date).getTime());
  const minT = Math.min(...times);
  const maxT = Math.max(...times);
  const span = maxT - minT || 1;

  const xFor = (t) => padX + ((t - minT) / span) * plotW;
  const yFor = (intensity) => padY + plotH - (intensity / 10) * plotH;

  const points = sorted.map((p) => ({
    x: xFor(new Date(p.log_date).getTime()),
    y: yFor(p.intensity),
    intensity: p.intensity,
    date: p.log_date,
  }));

  // Smooth the line with a Catmull-Rom -> cubic Bezier conversion instead
  // of straight segments, so the curve reads as a trend rather than a
  // connect-the-dots debug line.
  function smoothPath(pts) {
    if (pts.length < 2) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  const pathD = smoothPath(points);
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`;

  const cycleMarks = (cycleLogs || [])
    .map((c) => new Date(c.cycle_start_date).getTime())
    .filter((t) => t >= minT && t <= maxT)
    .map((t) => xFor(t));

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="section-header" style={{ marginBottom: 2 }}>
        <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
          <LineChart size={18} color="var(--primary)" />
        </span>
        <div style={{ fontSize: 13, fontWeight: 600 }}>Pain over time</div>
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-faint)", marginBottom: 8, marginLeft: 48 }}>
        Flags mark logged cycle starts
      </div>
      <div style={{ position: "relative" }}>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <linearGradient id="painFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 5, 10].map((tick) => (
            <g key={tick}>
              <line x1={padX} x2={width - padX} y1={yFor(tick)} y2={yFor(tick)} stroke="var(--line)" strokeWidth="1" />
              <text x={width - padX} y={yFor(tick) - 3} textAnchor="end" fontSize="8.5" fill="var(--ink-faint)">
                {tick}
              </text>
            </g>
          ))}
          {cycleMarks.map((x, i) => (
            <g key={i}>
              <line x1={x} x2={x} y1={padY} y2={padY + plotH} stroke="var(--warm)" strokeWidth="1" strokeDasharray="2,3" opacity="0.7" />
              <path d={`M ${x} ${padY - 2} l 8 0 l 0 6 l -8 5 z`} fill="var(--warm)" />
            </g>
          ))}
          <path d={areaD} fill="url(#painFill)" stroke="none" />
          <path d={pathD} fill="none" stroke="var(--primary)" strokeWidth="2.25" strokeLinecap="round" />
          {points.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r={tooltip === i ? 4.5 : 3}
              fill="var(--primary-dark)"
              stroke="var(--surface)"
              strokeWidth="1.5"
              style={{ cursor: "pointer", transition: "r 0.15s" }}
              onMouseEnter={() => setTooltip(i)}
              onMouseLeave={() => setTooltip(null)}
              onClick={() => setTooltip(tooltip === i ? null : i)}
            />
          ))}
        </svg>
        {tooltip !== null && (
          <div
            className="chart-tooltip"
            style={{
              left: `${(points[tooltip].x / width) * 100}%`,
              top: `${(points[tooltip].y / height) * 100}%`,
            }}
          >
            {new Date(points[tooltip].date).toLocaleDateString()} — {points[tooltip].intensity}/10
          </div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--ink-faint)", marginTop: 4 }}>
        <span>{new Date(minT).toLocaleDateString()}</span>
        <span>{new Date(maxT).toLocaleDateString()}</span>
      </div>
    </div>
  );
}

function CalendarHeatmap({ painLogs, cycleLogs }) {
  const [cursor, setCursor] = useState(() => {
    if (painLogs.length > 0) {
      const latest = [...painLogs].sort((a, b) => new Date(b.log_date) - new Date(a.log_date))[0];
      const d = new Date(latest.log_date);
      return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

  // Max intensity per calendar day (a day can have more than one log).
  const intensityByDay = useMemo(() => {
    const map = new Map();
    for (const p of painLogs) {
      const d = new Date(p.log_date);
      const key = dayKey(d);
      map.set(key, Math.max(map.get(key) ?? -1, p.intensity));
    }
    return map;
  }, [painLogs]);

  // Every date that falls inside a logged cycle (start through end,
  // or just the start day if no end was logged).
  const cycleDays = useMemo(() => {
    const set = new Set();
    for (const c of cycleLogs || []) {
      const start = new Date(c.cycle_start_date);
      const end = c.cycle_end_date ? new Date(c.cycle_end_date) : start;
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      let guard = 0;
      while (cur <= last && guard < 60) {
        set.add(dayKey(cur));
        cur.setDate(cur.getDate() + 1);
        guard += 1;
      }
    }
    return set;
  }, [cycleLogs]);

  function intensityColor(intensity) {
    if (intensity < 0) return "var(--canvas)";
    // 0 -> light sage tint, 10 -> full warm/plum blend
    const t = intensity / 10;
    const r = Math.round(237 + (201 - 237) * t);
    const g = Math.round(240 + (123 - 240) * t);
    const b = Math.round(234 + (132 - 234) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const today = new Date();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="section-header" style={{ marginBottom: 10, justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="icon-badge" style={{ background: "var(--warm-tint)" }}>
            <CalendarDays size={18} color="var(--warm)" />
          </span>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Symptom calendar</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <button
          type="button"
          className="btn-secondary"
          style={{ width: "auto", padding: "5px 10px" }}
          onClick={() => setCursor(new Date(year, month - 1, 1))}
        >
          <ChevronLeft size={14} />
        </button>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{monthLabel}</div>
        <button
          type="button"
          className="btn-secondary"
          style={{ width: "auto", padding: "5px 10px" }}
          onClick={() => setCursor(new Date(year, month + 1, 1))}
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="heatmap-grid">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="heatmap-dow">{d}</div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={i} />;
          const key = dayKey(date);
          const intensity = intensityByDay.has(key) ? intensityByDay.get(key) : -1;
          const isCycleDay = cycleDays.has(key);
          const isToday = dayKey(today) === key;
          return (
            <div
              key={i}
              className={`heatmap-cell ${isCycleDay ? "heatmap-cell--cycle" : ""} ${isToday ? "heatmap-cell--today" : ""}`}
              style={{ background: intensityColor(intensity) }}
              title={
                intensity >= 0
                  ? `${date.toLocaleDateString()} — ${intensity}/10${isCycleDay ? " · cycle day" : ""}`
                  : `${date.toLocaleDateString()}${isCycleDay ? " · cycle day" : ""}`
              }
            >
              <span className="heatmap-daynum">{date.getDate()}</span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12, fontSize: 10.5, color: "var(--ink-faint)" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--primary-tint)", display: "inline-block" }} />
          Lower pain
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--warm)", display: "inline-block" }} />
          Higher pain
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span className="heatmap-cell--cycle" style={{ width: 10, height: 10, borderRadius: 3, display: "inline-block", background: "var(--surface)" }} />
          Cycle day
        </span>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="skeleton skeleton-card" />
      <div className="skeleton skeleton-card" style={{ height: 220 }} />
      <div className="skeleton skeleton-card" style={{ height: 140 }} />
    </>
  );
}

export default function Dashboard() {
  const [risk, setRisk] = useState(null);
  const [painLogs, setPainLogs] = useState([]);
  const [cycleLogs, setCycleLogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getRiskAssessment(), listPainLogs(), listCycleLogs()])
      .then(([riskRes, painRes, cycleRes]) => {
        setRisk(riskRes);
        setPainLogs(painRes);
        setCycleLogs(cycleRes);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="screen">
      <h1 className="display" style={{ fontSize: 22 }}>Your pattern</h1>
      <p className="subtitle">Based on everything you've logged so far</p>

      {loading && <DashboardSkeleton />}
      {error && <div className="error-text">{error}</div>}

      {risk && !loading && (
        <div className="card card--risk" style={{ marginTop: 16 }}>
          <RiskGauge band={risk.pattern_band} />
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)", textAlign: "center", marginTop: 4 }}>
            {risk.disclaimer}
          </div>

          <div style={{ marginTop: 16, fontSize: 12, fontWeight: 600, color: "var(--ink-soft)" }}>
            WHY
          </div>
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
            {risk.contributing_factors.map((f, i) => (
              <li key={i} style={{ fontSize: 12.5, marginBottom: 4 }}>{f}</li>
            ))}
          </ul>

          <MethodologyPanel />
        </div>
      )}

      {!loading && <CalendarHeatmap painLogs={painLogs} cycleLogs={cycleLogs} />}

      {!loading && <PainTimeline painLogs={painLogs} cycleLogs={cycleLogs} />}
    </div>
  );
}
