# Boxing Coach Pro

AI-powered boxing training app: real-time round timer, voice coach, 99 combinations, workout history, and a Free/Pro subscription.

## Run it locally (this is how you test)

1. Install Node 20+ and PostgreSQL.
2. Create a database, then copy env vars:

```bash
cp .env.example .env
```

Set at least:

```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/boxingcoach
SESSION_SECRET=any-long-random-string
BETA_MODE=true
```

3. Install, push the schema, start the app:

```bash
npm install
npx drizzle-kit push:pg
npm run demo
```

4. Open [http://localhost:5000](http://localhost:5000).

`npm run demo` is the same as `npm run dev` with **beta mode on**. You do not need Stripe keys to train.

### Frictionless beta testing

With `BETA_MODE=true`:

- The landing page shows **Enter Beta — no signup**
- A shared demo user is created automatically: `demo@boxingcoach.pro` / `Demo123!`
- Every logged-in user (demo or their own account) gets **full Pro access**: all 99 combos, 12 rounds, 1–5 minute rounds, unlimited workouts
- Stripe checkout is not required

Share the local URL only on your network, or deploy the app with `BETA_MODE=true` and send testers the link. They tap **Enter Beta** and start a workout.

When you are ready for real billing, set `BETA_MODE=false` (or remove it) and add Stripe keys.

## Scripts

- `npm run demo` — development server with Pro unlocked for testers
- `npm run dev` — development server (respects `.env`, including `BETA_MODE`)
- `npm run build` — production client + server bundle
- `npm start` — run the production server
- `npx cap sync` — sync the web build into iOS/Android
