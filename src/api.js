const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function getToken() {
  return localStorage.getItem("endosense_token");
}

export function setToken(token) {
  localStorage.setItem("endosense_token", token);
}

export function clearToken() {
  localStorage.removeItem("endosense_token");
}

export function isAuthenticated() {
  const token = getToken();
  if (!token) return false;
  try {
    // Decode the JWT payload client-side just to read `exp` — this is
    // NOT signature verification (the server still does that on every
    // request); it only prevents the UI from treating a long-expired
    // token as "logged in" and permanently skipping the landing screen.
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      clearToken();
      return false;
    }
  } catch {
    // Unexpected token format — fall through and treat presence as auth
    // rather than failing closed.
  }
  return true;
}

async function request(path, { method = "GET", body, auth = true, form = false } = {}) {
  const headers = {};
  if (!form) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: form ? body : body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    if (response.status === 401 && auth) {
      // Token is missing/expired/invalid — there's no refresh flow yet, so
      // drop it and send the user back to login rather than looping on
      // repeated 401s.
      clearToken();
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }
    throw new Error(detail.detail || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

// ---- Auth ----
export function signup({ email, password, consent_version }) {
  return request("/auth/signup", {
    method: "POST",
    body: { email, password, consent_version },
    auth: false,
  });
}

export async function login({ email, password }) {
  const form = new URLSearchParams();
  form.set("username", email);
  form.set("password", password);
  const data = await request("/auth/login", { method: "POST", body: form, auth: false, form: true });
  setToken(data.access_token);
  return data;
}

// ---- Symptoms ----
export const listSymptoms = () => request("/symptoms");
export const createSymptom = (payload) => request("/symptoms", { method: "POST", body: payload });

// ---- Pain tracker ----
export const listPainLogs = () => request("/pain");
export const createPainLog = (payload) => request("/pain", { method: "POST", body: payload });

// ---- Cycle tracker ----
export const listCycleLogs = () => request("/cycle");
export const createCycleLog = (payload) => request("/cycle", { method: "POST", body: payload });

// ---- Chat ----
export const sendChatMessage = (payload) => request("/chat", { method: "POST", body: payload });

// ---- Risk ----
export const getRiskAssessment = () => request("/risk");
export const getRiskMethodology = () => request("/risk/methodology");

// ---- Reports ----
export const generateReport = () => request("/reports/generate", { method: "POST" });

export const createShareLink = (reportId) => request(`/reports/${reportId}/share`, { method: "POST" });
export const revokeShareLink = (reportId) => request(`/reports/${reportId}/share`, { method: "DELETE" });

// Unauthenticated — resolved by token, not a JWT, so a clinician can open
// it without an EndoSense account.
export const getSharedReport = (token) => request(`/reports/shared/${token}`, { auth: false });

export async function downloadSharedReportPdf(token) {
  const response = await fetch(`${BASE_URL}/reports/shared/${token}/pdf`);
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || `Request failed (${response.status})`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "endosense-report.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadReportPdf(reportId) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/reports/${reportId}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || `Request failed (${response.status})`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `endosense-report-${reportId}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// ---- Data control panel (NEW) ----

async function downloadAuthed(path, fallbackFilename) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.detail || `Request failed (${response.status})`);
  }
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="?([^"]+)"?/);
  const filename = match ? match[1] : fallbackFilename;
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const exportDataJson = () => downloadAuthed("/settings/export.json", "endosense-export.json");
export const exportDataCsv = () => downloadAuthed("/settings/export.csv", "endosense-export.zip");

export const deleteAccount = (password, confirm) =>
  request("/settings/account", { method: "DELETE", body: { password, confirm } });
