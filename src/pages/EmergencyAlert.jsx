import { AlertTriangle, PhoneCall, MapPin } from "lucide-react";

function openNearestER() {
  const fallbackUrl = "https://www.google.com/maps/search/?api=1&query=emergency+room+near+me";
  if (!navigator.geolocation) {
    window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const url = `https://www.google.com/maps/search/?api=1&query=emergency+room&center=${latitude},${longitude}`;
      window.open(url, "_blank", "noopener,noreferrer");
    },
    () => window.open(fallbackUrl, "_blank", "noopener,noreferrer"),
    { timeout: 4000 }
  );
}

export default function EmergencyAlert({ onDismiss }) {
  return (
    <div
      className="screen"
      style={{
        background: "var(--warm-tint)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        minHeight: "100vh",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 56, height: 56, borderRadius: "50%",
          background: "#8A4650", margin: "0 auto 14px",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <AlertTriangle size={28} color="#fff" strokeWidth={2.2} />
      </div>
      <h1 className="display" style={{ color: "#8A4650" }}>
        Please seek urgent care now
      </h1>
      <p className="subtitle" style={{ color: "#8A4650" }}>
        What you described may need immediate, in-person medical attention.
        This app can't help with an active emergency.
      </p>

      <div className="card card--emergency" style={{ marginTop: 20, textAlign: "left" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, marginBottom: 10, color: "#8A4650" }}>
          <PhoneCall size={16} /> RIGHT NOW
        </div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
          <li>Call your local emergency number, or</li>
          <li>Go to your nearest emergency room, or</li>
          <li>Have someone with you take you in, if you can</li>
        </ul>
      </div>

      <button
        className="btn-primary"
        style={{ marginTop: 20, background: "#8A4650" }}
        onClick={openNearestER}
      >
        <MapPin size={16} style={{ marginRight: 6, verticalAlign: -3 }} />
        Find nearest ER
      </button>
      <button className="btn-secondary" style={{ marginTop: 10 }} onClick={onDismiss}>
        I've contacted emergency services
      </button>
    </div>
  );
}
