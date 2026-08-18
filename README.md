# Boxing Coach Pro

AI-powered boxing training app: real-time round timer, voice coach, 99 combinations, workout history, and a Free/Pro subscription.

## Quick start

```bash
cp .env.example .env   # set DATABASE_URL and SESSION_SECRET
npm install
npx drizzle-kit push:pg
npm run dev            # http://localhost:5000
```

## Scripts

- `npm run dev` — development server with Vite HMR
- `npm run build` — production client + server bundle
- `npm start` — run the production server
- `npx cap sync` — sync the web build into iOS/Android

Stripe keys are optional in development. Checkout returns 503 until `STRIPE_SECRET_KEY` is set.
