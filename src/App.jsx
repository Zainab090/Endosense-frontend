import { useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { MessageCircle, Activity, Droplet, LineChart, FileText, LogOut, Feather, Settings as SettingsIcon } from "lucide-react";
import Landing from "./pages/Landing.jsx";
import Auth from "./pages/Auth.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import SharedReport from "./pages/SharedReport.jsx";
import Chat from "./pages/Chat.jsx";
import Tracker from "./pages/Tracker.jsx";
import Cycle from "./pages/Cycle.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Report from "./pages/Report.jsx";
import Settings from "./pages/Settings.jsx";
import { isAuthenticated, clearToken } from "./api.js";

const NAV_ITEMS = [
  { path: "/chat", label: "Chat", Icon: MessageCircle },
  { path: "/tracker", label: "Pain", Icon: Activity },
  { path: "/cycle", label: "Cycle", Icon: Droplet },
  { path: "/dashboard", label: "Timeline", Icon: LineChart },
  { path: "/report", label: "Report", Icon: FileText },
  { path: "/settings", label: "Settings", Icon: SettingsIcon },
];

function RequireAuth({ children }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  return children;
}

function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div className="nav-bar">
      <span className="nav-brand">
        <Feather size={16} style={{ verticalAlign: -2, marginRight: 6 }} />
        EndoSense
      </span>
      {NAV_ITEMS.map((item) => {
        const active = location.pathname === item.path;
        return (
          <button
            key={item.path}
            className={`nav-item ${active ? "active" : ""}`}
            onClick={() => navigate(item.path)}
          >
            <item.Icon size={19} strokeWidth={active ? 2.4 : 2} />
            {item.label}
          </button>
        );
      })}
      <button
        className="nav-item"
        onClick={() => {
          clearToken();
          navigate("/login");
        }}
      >
        <LogOut size={19} strokeWidth={2} />
        Log out
      </button>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [emergencyActive, setEmergencyActive] = useState(false);
  const showNav =
    isAuthenticated() &&
    location.pathname !== "/login" &&
    location.pathname !== "/" &&
    location.pathname !== "/onboarding" &&
    !location.pathname.startsWith("/shared/") &&
    !emergencyActive;

  return (
    <div className="app-shell">
      {showNav && <NavBar />}
      <div className="screen-wrap">
        <div className="route-fade" key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={isAuthenticated() ? <Navigate to="/chat" replace /> : <Landing />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />
            <Route
              path="/chat"
              element={
                <RequireAuth>
                  <Chat onEmergencyChange={setEmergencyActive} />
                </RequireAuth>
              }
            />
            <Route path="/tracker" element={<RequireAuth><Tracker /></RequireAuth>} />
            <Route path="/cycle" element={<RequireAuth><Cycle /></RequireAuth>} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/report" element={<RequireAuth><Report /></RequireAuth>} />
            <Route path="/shared/:token" element={<SharedReport />} />
            <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
            <Route path="*" element={<Navigate to={isAuthenticated() ? "/chat" : "/"} replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
