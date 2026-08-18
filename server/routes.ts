import express, { type Express, type Request, type Response, type NextFunction } from "express";
import type { Server } from "http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import bcrypt from "bcrypt";
import Stripe from "stripe";
import { storage } from "./storage";
import { pool } from "./db";
import {
  signupSchema,
  loginSchema,
  insertWorkoutSchema,
  insertSessionPlaylistSchema,
  users,
  type User,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { DEMO_EMAIL, ensureDemoUser, hasFullAccess, isBetaMode, presentUser, publicBetaConfig } from "./beta";
import { ensureSchema } from "./ensureSchema";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

const PgStore = connectPgSimple(session);

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" })
  : null;

const FREE_WEEKLY_WORKOUT_LIMIT = 3;
const FREE_MAX_ROUNDS = 3;

const rateBuckets = new Map<string, number[]>();

function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const stamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (stamps.length >= max) {
    rateBuckets.set(key, stamps);
    return false;
  }
  stamps.push(now);
  rateBuckets.set(key, stamps);
  return true;
}

function clientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return req.ip || "unknown";
}

function omitPassword(user: User) {
  return presentUser(user);
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export function registerStripeWebhook(app: Express) {
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req: Request, res: Response) => {
    if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(503).json({ message: "Stripe is not configured" });
    }

    const sig = req.headers["stripe-signature"];
    if (!sig || typeof sig !== "string") {
      return res.status(400).json({ message: "Missing stripe-signature" });
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid signature";
      return res.status(400).json({ message });
    }

    try {
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;
        if (userId) {
          await storage.updateUser(userId, {
            subscriptionTier: plan === "annual" ? "pro_annual" : "pro_monthly",
            subscriptionStatus: "active",
            stripeCustomerId: (session.customer as string) || undefined,
            stripeSubscriptionId: (session.subscription as string) || undefined,
            subscriptionStartDate: new Date(),
          });
        }
      }

      if (event.type === "customer.subscription.deleted") {
        const subscription = event.data.object as Stripe.Subscription;
        const [existing] = await db.select().from(users)
          .where(eq(users.stripeSubscriptionId, subscription.id));
        if (existing) {
          await storage.updateUser(existing.id, {
            subscriptionTier: "free",
            subscriptionStatus: "cancelled",
          });
        }
      }
    } catch (err) {
      console.error("Stripe webhook handler error:", err);
      return res.status(500).json({ message: "Webhook handler failed" });
    }

    res.json({ received: true });
  });
}

export async function registerRoutes(_httpServer: Server, app: Express) {
  if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET must be set in production");
  }

  await ensureSchema();

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ ok: true, betaMode: isBetaMode() });
    } catch {
      res.status(503).json({ ok: false });
    }
  });

  if (isBetaMode()) {
    await ensureDemoUser();
    console.log(`Beta mode on — demo login: ${DEMO_EMAIL}`);
  }

  app.use(session({
    secret: process.env.SESSION_SECRET || "dev-only-secret",
    resave: false,
    saveUninitialized: false,
    store: new PgStore({ pool, tableName: "session", createTableIfMissing: true }),
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
    },
  }));

  app.get("/api/config", (_req, res) => {
    res.json(publicBetaConfig());
  });

  app.post("/api/auth/demo", async (req, res) => {
    if (!isBetaMode()) {
      return res.status(404).json({ message: "Demo login is disabled" });
    }
    const user = await ensureDemoUser();
    req.session.userId = user.id;
    res.json(presentUser(user));
  });

  app.post("/api/auth/simple/signup", async (req, res) => {
    if (!rateLimit(`signup:${clientIp(req)}`, 5, 60_000)) {
      return res.status(429).json({ message: "Too many signup attempts. Try again in a minute." });
    }

    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.errors[0]?.message || "Invalid signup data",
        errors: parsed.error.flatten(),
      });
    }

    const { email, password, firstName, lastName } = parsed.data;
    const existing = await storage.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await storage.createUser({
      email,
      password: hashed,
      firstName,
      lastName,
    });

    req.session.userId = user.id;
    res.status(201).json(omitPassword(user));
  });

  app.post("/api/auth/simple/login", async (req, res) => {
    if (!rateLimit(`login:${clientIp(req)}`, 10, 60_000)) {
      return res.status(429).json({ message: "Too many login attempts. Try again in a minute." });
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.errors[0]?.message || "Invalid login data",
      });
    }

    const user = await storage.getUserByEmail(parsed.data.email);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(parsed.data.password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    req.session.userId = user.id;
    res.json(omitPassword(user));
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to log out" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.get("/api/auth/user", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    res.json(omitPassword(user));
  });

  app.delete("/api/auth/account", requireAuth, async (req, res) => {
    await storage.deleteUser(req.session.userId!);
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.get("/api/workouts", requireAuth, async (req, res) => {
    const list = await storage.getWorkouts(req.session.userId!);
    res.json(list);
  });

  app.post("/api/workouts", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    if (!hasFullAccess(user)) {
      const weekly = await storage.getWeeklyWorkoutCount(user.id);
      if (weekly >= FREE_WEEKLY_WORKOUT_LIMIT) {
        return res.status(403).json({
          message: "Free plan allows 3 workouts per week. Upgrade to Pro for unlimited workouts.",
        });
      }
    }

    const parsed = insertWorkoutSchema.safeParse({
      ...req.body,
      userId: req.session.userId,
      startTime: req.body.startTime ? new Date(req.body.startTime) : new Date(),
      endTime: req.body.endTime ? new Date(req.body.endTime) : null,
    });
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.errors[0]?.message || "Invalid workout" });
    }

    const settings = parsed.data.settings as { totalRounds?: number } | undefined;
    if (!hasFullAccess(user) && (settings?.totalRounds ?? 0) > FREE_MAX_ROUNDS) {
      return res.status(403).json({ message: "Free plan allows a maximum of 3 rounds per session." });
    }

    const workout = await storage.createWorkout(parsed.data);
    res.status(201).json(workout);
  });

  app.patch("/api/workouts/:id", requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const workout = await storage.getWorkout(id);
    if (!workout) return res.status(404).json({ message: "Workout not found" });
    if (workout.userId !== req.session.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const updated = await storage.updateWorkout(id, req.body);
    res.json(updated);
  });

  app.delete("/api/workouts/:id", requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const workout = await storage.getWorkout(id);
    if (!workout) return res.status(404).json({ message: "Workout not found" });
    if (workout.userId !== req.session.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await storage.deleteWorkout(id);
    res.json({ success: true });
  });

  app.get("/api/session-playlists", requireAuth, async (req, res) => {
    const list = await storage.getSessionPlaylists(req.session.userId!);
    res.json(list);
  });

  app.post("/api/session-playlists", requireAuth, async (req, res) => {
    const parsed = insertSessionPlaylistSchema.safeParse({
      ...req.body,
      userId: req.session.userId,
    });
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.errors[0]?.message || "Invalid playlist" });
    }
    const playlist = await storage.createSessionPlaylist(parsed.data);
    res.status(201).json(playlist);
  });

  app.get("/api/subscriptions/status", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const weeklyWorkouts = await storage.getWeeklyWorkoutCount(user.id);
    res.json({
      tier: hasFullAccess(user) ? (isBetaMode() ? "beta" : user.subscriptionTier) : user.subscriptionTier,
      status: user.subscriptionStatus,
      startDate: user.subscriptionStartDate,
      endDate: user.subscriptionEndDate,
      weeklyWorkouts,
      weeklyLimit: hasFullAccess(user) ? null : FREE_WEEKLY_WORKOUT_LIMIT,
      betaMode: isBetaMode(),
    });
  });

  app.post("/api/stripe/create-checkout-session", requireAuth, async (req, res) => {
    if (!stripe) {
      return res.status(503).json({ message: "Stripe is not configured" });
    }
    const { plan } = req.body as { plan?: string };
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const origin = (req.headers.origin as string) || "http://localhost:5000";
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: user.email,
      line_items: [{
        price_data: {
          currency: "usd",
          product_data: { name: "Boxing Coach Pro" },
          unit_amount: plan === "annual" ? 3600 : 399,
          recurring: { interval: plan === "annual" ? "year" : "month" },
        },
        quantity: 1,
      }],
      success_url: `${origin}/dashboard?upgraded=true`,
      cancel_url: `${origin}/profile`,
      metadata: { userId: req.session.userId!, plan: plan === "annual" ? "annual" : "monthly" },
    });

    res.json({ url: session.url });
  });

  app.post("/api/stripe/cancel-subscription", requireAuth, async (req, res) => {
    if (!stripe) {
      return res.status(503).json({ message: "Stripe is not configured" });
    }
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    if (!user.stripeSubscriptionId) {
      return res.status(400).json({ message: "No active subscription" });
    }

    await stripe.subscriptions.cancel(user.stripeSubscriptionId);
    const updated = await storage.updateUser(user.id, {
      subscriptionTier: "free",
      subscriptionStatus: "cancelled",
    });
    res.json(updated ? omitPassword(updated) : { success: true });
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "Not found" });
  });
}
