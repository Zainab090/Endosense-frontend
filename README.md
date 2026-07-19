# EndoSense AI — frontend

Vite + React frontend wired to the EndoSense backend API (see
`endosense-backend/`). Reuses the visual language from the clickable
mockup, but every screen here makes real network calls.

## Run it

```bash
cp .env.example .env
npm install
npm run dev
```

Requires the backend running at the URL in `.env` (defaults to
`http://localhost:8000`).

## Pages

- `pages/Auth.jsx` — signup/login, stores JWT in localStorage
- `pages/Chat.jsx` — calls `POST /chat`, renders citations under each AI reply
- `pages/Tracker.jsx` — calls `GET/POST /pain`
- `pages/Cycle.jsx` — calls `GET/POST /cycle`; log cycle start/end, flow intensity, and associated symptoms
- `pages/Dashboard.jsx` — calls `GET /risk`, `/pain`, and `/cycle`; shows the pattern-likelihood band with its
  contributing factors plus an SVG pain-over-time timeline with cycle-start markers overlaid
- `pages/Report.jsx` — calls `POST /reports/generate`, with a link to download the generated PDF from
  `GET /reports/{id}/pdf`

## Not yet implemented

- True token refresh flow — `api.js` now clears the token and redirects to `/login` on a 401 instead of
  looping on an expired session, but there's still no silent refresh, so users are logged out when the
  JWT expires (`ACCESS_TOKEN_EXPIRE_MINUTES`)
- Offline/optimistic UI for logging while disconnected

## Emergency alert flow

`pages/EmergencyAlert.jsx` is a full-screen takeover, wired in `pages/Chat.jsx`:
when a chat response comes back with `emergency_flag: true`, it never renders
as a normal bubble — it short-circuits straight to the takeover screen. The
bottom nav is also hidden for the duration (state is lifted to `App.jsx` via
`onEmergencyChange`), so there's no way to tab away into a normal screen
mid-emergency. Dismissing the alert ("I've contacted emergency services")
returns to a fresh chat view.
