# drlab — KnockMedic Doctor & Lab Web Portal

React + Vite frontend for the **existing** KnockMedic backend (`../backend`). This is
Phase 0: project scaffold + Firebase auth shell only. No dashboards/forms yet.

## Stack

- React 18 + Vite 6 (JavaScript, matching the rest of the repo)
- Tailwind CSS v4 via `@tailwindcss/vite` (tokens in `src/index.css` `@theme`)
- `react-router-dom` with `React.lazy` + `Suspense` route-based code splitting
- Firebase Web SDK (scoped `firebase/app` + `firebase/auth` imports only)
- Axios API client mirroring the mobile app's backend-JWT auth pattern

## Run

```bash
cd drlab
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

## How auth works (matches the mobile app)

1. User signs in with Firebase (Google popup or phone OTP).
2. `AuthContext` gets the Firebase **ID token** and calls `POST /api/v1/auth/firebase`
   with `{ idToken }`.
3. Backend verifies the token, upserts the `User`, and returns a **backend JWT pair**
   (`accessToken` 15m, `refreshToken` 30d) plus the user record (`role`,
   `verificationStatus`, ...).
4. All later API calls send the backend **access token** as `Bearer` (not the Firebase
   token). 401s trigger a silent refresh via `POST /api/v1/auth/refresh`.

### Routing (from live backend state every login — no local flags)

`src/lib/routing.js` → `computeRoute(backendUser)`:

| Backend state | Destination |
| --- | --- |
| not signed in | `/login` |
| `role: doctor`, `verificationStatus: not_submitted` | `/onboarding` |
| `role: doctor`, verified/pending | `/dashboard` |
| `role: patient` (fresh account = prospective doctor) | `/onboarding` |
| `role: lab`, `verificationStatus: not_submitted` | `/lab-onboarding` |
| `role: lab`, verified/pending | `/lab-dashboard` |
| any other role | `/not-authorized` |

> A brand-new sign-in is created backend-side as `role: patient`; it only becomes
> `doctor`/`lab` after Phase 1's `POST /auth/signup/doctor|lab`. So a first-time doctor
> is routed to `/onboarding` from the `patient` branch.

## Security notes

- Backend access/refresh tokens live **in memory only** (`src/lib/tokenStore.js`) — never
  localStorage/sessionStorage. On reload, the Firebase SDK restores the session and we
  re-mint backend tokens.
- No `dangerouslySetInnerHTML` anywhere.
- `.env` is gitignored; `.env.example` holds placeholders only.
- `apiClient` warns if `VITE_API_BASE_URL` is not `https://` in a production build.
- `vercel.json` provides CSP + security headers as a deployment template.

## Manual steps (cannot be done in code)

1. **Firebase Console → Authentication → Sign-in method → Google → Authorized domains:**
   add `localhost` (dev) and your deployed domain, or sign-in fails with
   `auth/unauthorized-domain`.
2. **Enable the Phone sign-in provider** in the same screen (and add test numbers if
   desired) for phone OTP to work.
3. **Restrict the Firebase Auth domain allow-list** to this app's real deployed domain(s).
4. **Deployment headers/CSP:** deploy the `vercel.json` (or Netlify `_headers` equivalent),
   replacing `REPLACE_WITH_BACKEND_HTTPS_URL` with the real backend origin.

## Backend work needed before later phases (flagged, NOT done here)

- **`GET /api/v1/doctors/me`** and **`GET /api/v1/labs/me`** ("my profile" / "my lab")
  endpoints do not exist yet. Phase 0 routing works without them (the `/auth/firebase`
  response carries `role` + `verificationStatus`), but the real dashboards/onboarding
  will need them. These belong in `../backend`, following its module structure.
