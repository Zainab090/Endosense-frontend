import { useNavigate } from "react-router-dom";
import { Feather, Activity, LineChart, FileText, ArrowRight } from "lucide-react";

const PILLARS = [
  {
    Icon: Activity,
    title: "Track",
    body: "Pain, cycle days, and symptoms logged in under a minute.",
  },
  {
    Icon: LineChart,
    title: "Understand",
    body: "A rules-based pattern score — not a guess — plus chat grounded in real guidelines.",
  },
  {
    Icon: FileText,
    title: "Advocate",
    body: "A clinician-ready report you can download or share by link.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-screen">
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <Feather size={16} color="var(--primary)" />
        <span style={{ fontFamily: "var(--display-font)", fontSize: 14.5, fontWeight: 600, color: "var(--primary-dark)" }}>
          EndoSense AI
        </span>
      </div>

      <div className="eyebrow" style={{ marginTop: 28 }}>Endometriosis symptom tracking</div>
      <h1 className="landing-headline">
        The pattern was always there.
        <br />
        <span className="landing-headline-accent">Now it&rsquo;s visible.</span>
      </h1>
      <p className="landing-subhead">
        Log pain and cycle symptoms in seconds. EndoSense turns weeks of
        scattered entries into a clear pattern you can bring to your next
        appointment.
      </p>

      <div className="pattern-hero" aria-hidden="true">
        <span className="pattern-label pattern-label--scatter">scattered symptom logs</span>
        <span className="pattern-label pattern-label--resolved">your pattern</span>

        <svg viewBox="0 0 600 180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ph-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[[28, 68], [52, 112], [74, 46], [98, 98], [122, 58], [146, 124], [170, 42], [194, 104], [218, 66], [240, 90]]
            .map(([cx, cy], i) => (
              <circle
                key={i}
                className="ph-dot"
                cx={cx}
                cy={cy}
                r="3.4"
                fill="var(--ink-faint)"
                style={{ animationDelay: `${i * 0.06}s` }}
              />
            ))}

          <line className="ph-divider" x1="270" y1="18" x2="270" y2="165" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="4,4" />

          <path
            className="ph-curve-fill"
            d="M288,110 C310,60 330,60 352,110 C374,160 394,160 416,110 C438,60 458,60 480,110 C502,160 522,160 544,110 C558,85 566,70 578,58 L578,168 L288,168 Z"
            fill="url(#ph-area)"
          />
          <path
            className="ph-curve-line"
            d="M288,110 C310,60 330,60 352,110 C374,160 394,160 416,110 C438,60 458,60 480,110 C502,160 522,160 544,110 C558,85 566,70 578,58"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {[[330, 63], [458, 63], [578, 58]].map(([cx, cy], i) => (
            <circle
              key={i}
              className="ph-resolved-dot"
              cx={cx}
              cy={cy}
              r="4.5"
              fill="var(--primary-dark)"
              style={{ animationDelay: `${1.5 + i * 0.12}s` }}
            />
          ))}
        </svg>

        <p className="pattern-stat">
          Average time to an endometriosis diagnosis: <strong>7&ndash;10 years</strong>.
          A clear, dated record can shorten that conversation.
        </p>
      </div>

      <div className="landing-pillars">
        {PILLARS.map(({ Icon, title, body }) => (
          <div className="landing-pillar" key={title}>
            <div className="icon-badge" style={{ width: 34, height: 34, background: "var(--primary-tint)" }}>
              <Icon size={17} color="var(--primary)" strokeWidth={2} />
            </div>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </div>

      <div className="landing-cta">
        <button className="btn-primary" onClick={() => navigate("/login?mode=signup")}>
          Get started
          <ArrowRight size={16} style={{ marginLeft: 8, verticalAlign: -3 }} />
        </button>
        <button className="landing-secondary-link" onClick={() => navigate("/login")}>
          Already tracking? Log in
        </button>
        <p className="landing-disclaimer">Educational only &mdash; EndoSense never diagnoses.</p>
      </div>
    </div>
  );
}
