# Boxing Coach Pro

AI-powered boxing training app: real-time round timer, voice coach, 99 combinations, workout history, and a Free/Pro subscription.

## Share a public beta (testers install nothing)

Testers only need a link. You deploy once; they open the URL, tap **Enter Beta — no signup**, and train.

Shared demo login: `demo@boxingcoach.pro` / `Demo123!`

### Fastest: Railway (about 5 minutes)

1. Create a free account at [railway.app](https://railway.app) and sign in with GitHub.
2. **New Project → Deploy from GitHub repo** → select `Perfect-Punch` (this repo). If the beta branch is not `main` yet, set the service to deploy branch `cursor/boxing-coach-pro-52b6` (or merge the PR first).
3. In that project click **Add service → Database → PostgreSQL**.
4. Open the web service **Variables** and add:
   - `DATABASE_URL` — click **Add reference** and choose the Postgres variable `DATABASE_URL`
   - `SESSION_SECRET` — any long random string
   - `BETA_MODE` — `true`
   - `NODE_ENV` — `production`
5. Open **Settings → Networking → Generate domain**. Copy the `https://….up.railway.app` URL.

Send testers that URL. They do not install Node, Postgres, Xcode, or Android Studio.

### Also easy: Render Blueprint

1. Push this repo to GitHub (already done).
2. Go to [dashboard.render.com](https://dashboard.render.com) → **New → Blueprint**.
3. Select this repo. Render reads `render.yaml`, creates a web service + Postgres, and sets `BETA_MODE=true`.
4. Share the `https://….onrender.com` URL.

Render’s free web service sleeps after idle time, so the first load can take ~30–60 seconds.

### After it is live

- Testers: open the URL → **Enter Beta — no signup** → **New Workout**.
- Allow sound in the browser so the bell and voice coach work.
- When you want real billing, set `BETA_MODE=false` and add Stripe keys.

## Run on your own computer (optional)

Only needed if you want to change code locally.

```bash
cp .env.example .env   # set DATABASE_URL, SESSION_SECRET, BETA_MODE=true
npm install
npx drizzle-kit push:pg
npm run demo           # http://localhost:5000
```

Or with Docker: `docker compose up --build` then open [http://localhost:5000](http://localhost:5000).

## Scripts

- `npm run demo` — local server with Pro unlocked
- `npm run dev` — local server
- `npm run build` / `npm start` — production
- `npx cap sync` — iOS/Android native projects
