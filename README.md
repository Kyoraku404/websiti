# NEON SHELL

NEON SHELL is a production-oriented, project-first online programming academy built with Next.js, TypeScript, Tailwind CSS, Firebase Authentication, Cloud Firestore, Storage, and Cloud Functions.

## Architecture

- **Web:** Next.js App Router deployed on Vercel.
- **Identity:** Firebase Authentication (email/password).
- **Source of truth:** Cloud Firestore. Projects, users, progression, submissions, notifications, ranks, and settings are never sourced from browser-local mock data.
- **Realtime:** Firestore `onSnapshot` listeners power projects, dashboards, submissions, notifications, profiles, leaderboards, and admin views.
- **Privileged logic:** Firebase callable functions transactionally review submissions, award XP exactly once, recalculate levels, unlock projects, update ranks, notify users, and write audit logs.
- **Files:** Firebase Storage with owner/admin rules and file-size/content-type controls.

## Local setup

1. Install dependencies:
   ```bash
   npm install
   npm --prefix functions install
   ```
2. Create a Firebase project, enable Email/Password Authentication, Firestore, Storage, and Functions.
3. Copy `.env.example` to `.env.local` and fill in the Firebase web and Admin SDK values.
4. Replace `YOUR_FIREBASE_PROJECT_ID` in `.firebaserc`.
5. Seed Firestore and provision the requested administrator:
   ```bash
   npm run seed
   ADMIN_EMAIL=admin@platform.com ADMIN_PASSWORD='Admin12345!' npm run seed:admin
   ```
   Change the bootstrap password immediately after first login. Credentials are consumed only by the provisioning script and are never included in client code.
6. Deploy backend infrastructure:
   ```bash
   npm --prefix functions run build
   firebase deploy --only firestore:rules,firestore:indexes,storage,functions
   ```
7. Run the web app:
   ```bash
   npm run dev
   ```

## Production deployment

Import the repository in Vercel, add all `NEXT_PUBLIC_FIREBASE_*` variables, and deploy. Vercel hosts the globally distributed Next.js frontend; Firebase independently hosts the managed global backend, so no personal computer, same network, or VPS is required.

Before launch:

- Select the appropriate Firestore multi-region and Storage location.
- Add the Vercel domain under Firebase Authentication → Authorized domains.
- Configure Firebase budget alerts, App Check, password policy, email templates, and retention requirements.
- Rotate the bootstrap admin password and keep Admin SDK credentials only in CI/Vercel protected secrets.
- Run the emulator-based acceptance flow, then validate registration/login from two physical devices.

## Verification

```bash
npm test
npm run typecheck
npm run build
npm --prefix functions run build
```

The complete online acceptance flow requires real Firebase project credentials. The repository cannot deploy into or mutate an external Firebase/Vercel account without those owner-provided credentials, but all deployment artifacts and commands are included.

## Acceptance checklist

With a configured Firebase project, validate: registration creates a profile and welcome notification; the seed produces exactly ten Firestore projects; project status computes correctly when progress is absent; a student submission appears in the admin queue; pass awards XP once and recalculates level/rank/unlocks; fail or needs-changes adds no XP and exposes feedback; retry increments attempts; notification read state syncs; and a second device receives every update without refresh.
