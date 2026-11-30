# NEET Mastery – secure version: setup

Assumes a Vite + React + TypeScript + Tailwind project (same as before).

## 1. Install
```bash
npm i firebase
```
Copy the contents of `src/` into your project's `src/` (it replaces `App.tsx`; your existing
`components/OMRSheet`, `ResultAnalytics`, `NcertReferenceView`, `MistakesNotebook`, `JsonExportModal`,
`data/instantQuizEngine`, `types/neet` stay untouched). `utils/soundEffects` is no longer imported.

## 2. Firebase project
1. https://console.firebase.google.com → create project → add a **Web app** → copy the config.
2. Copy `.env.example` → `.env.local` and fill the 4 values. Restart `npm run dev`.
3. **Authentication → Sign-in method**: enable **Google** and **Email/Password** (turn on **Email link (passwordless)**).
4. **Authentication → Settings → Authorized domains**: add your production domain (localhost is there by default).
5. **Firestore Database** → create (production mode) → **Rules** tab → paste `firestore.rules` → Publish.

## 3. Make yourself the owner/admin
1. Run the app and sign in once with your own account.
2. Firestore → `users` → copy your document ID (this is your UID).
3. Firestore → **Start collection** `admins` → Document ID = your UID → add any field, e.g. `role: "owner"`.
4. Reload. The Administrator bar appears. No PIN, no email list in the code. Admin rights are enforced by the Firestore rules, not by the browser.

## 4. Housekeeping
- Old `localStorage` keys (`neet_student_session`, `neet_real_telemetry`, …) are no longer used; users can ignore them.
- The old Master PIN and owner emails were public in the previous build. Don't reuse that PIN anywhere else.
- Email-link sign-in uses Firebase's email sender, which has sending quotas. Google sign-in is the smoother default.
- Quiz answers still ship inside the JS bundle (client-side quiz engine). Scores are therefore self-reported
  practice data, not tamper-proof exam results. A server-side grader would be needed for that.
