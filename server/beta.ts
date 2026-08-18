import bcrypt from "bcrypt";
import type { User } from "@shared/schema";
import { storage } from "./storage";

export function isBetaMode(): boolean {
  const value = (process.env.BETA_MODE || "").toLowerCase();
  return value === "true" || value === "1" || value === "yes";
}

export const DEMO_EMAIL = (process.env.DEMO_EMAIL || "demo@boxingcoach.pro").toLowerCase();
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "Demo123!";

export function hasFullAccess(user: Pick<User, "subscriptionTier"> | null | undefined): boolean {
  if (isBetaMode()) return true;
  return user?.subscriptionTier === "pro_monthly" || user?.subscriptionTier === "pro_annual";
}

export function presentUser(user: User) {
  const { password: _password, ...safe } = user;
  return {
    ...safe,
    betaUnlocked: isBetaMode(),
  };
}

export async function ensureDemoUser(): Promise<User> {
  const existing = await storage.getUserByEmail(DEMO_EMAIL);
  if (existing) return existing;

  const hashed = await bcrypt.hash(DEMO_PASSWORD, 12);
  return storage.createUser({
    email: DEMO_EMAIL,
    password: hashed,
    firstName: "Beta",
    lastName: "Tester",
    fightName: "The Champ",
    skillLevel: "advanced",
  });
}

export function publicBetaConfig() {
  if (!isBetaMode()) {
    return { betaMode: false as const };
  }
  return {
    betaMode: true as const,
    demo: {
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    },
  };
}
