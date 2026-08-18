import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  fightName: text("fight_name"),
  profileImageUrl: text("profile_image_url"),
  skillLevel: text("skill_level").default("beginner"),
  subscriptionTier: text("subscription_tier").default("free"),
  subscriptionStatus: text("subscription_status").default("active"),
  subscriptionStartDate: timestamp("subscription_start_date"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  weeklyWorkoutsCount: integer("weekly_workouts_count").default(0),
  weeklyWorkoutsResetDate: timestamp("weekly_workouts_reset_date"),
  memberSince: timestamp("member_since").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  settings: jsonb("settings").$type<WorkoutSettings>(),
  roundsCompleted: integer("rounds_completed").default(0),
  combinations: text("combinations").array(),
  rating: integer("rating"),
  isFavorite: boolean("is_favorite").default(false),
  isSaved: boolean("is_saved").default(false),
  title: text("title"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessionPlaylists = pgTable("session_playlists", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  settings: jsonb("settings").$type<WorkoutSettings>(),
  combinationsUsed: text("combinations_used").array(),
  isPublic: boolean("is_public").default(false),
  usageCount: integer("usage_count").default(0),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("session", {
  sid: varchar("sid").primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire", { precision: 6 }).notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  workouts: many(workouts),
  sessionPlaylists: many(sessionPlaylists),
}));

export const workoutsRelations = relations(workouts, ({ one }) => ({
  user: one(users, { fields: [workouts.userId], references: [users.id] }),
}));

export const sessionPlaylistsRelations = relations(sessionPlaylists, ({ one }) => ({
  user: one(users, { fields: [sessionPlaylists.userId], references: [users.id] }),
}));

export interface WorkoutSettings {
  skillLevel: "beginner" | "intermediate" | "advanced";
  trainingGoal: string[];
  trainingMode: string;
  totalRounds: number;
  roundLength: number;
  restLength: number;
  aiCoachEnabled: boolean;
  coachIntensity: "relaxed" | "moderate" | "aggressive";
}

export const passwordSchema = z.string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const signupSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: passwordSchema,
  confirmPassword: z.string(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true, createdAt: true, updatedAt: true,
  memberSince: true, weeklyWorkoutsCount: true, weeklyWorkoutsResetDate: true,
}).extend({ password: passwordSchema });

export const insertWorkoutSchema = createInsertSchema(workouts).omit({ id: true, createdAt: true });
export const insertSessionPlaylistSchema = createInsertSchema(sessionPlaylists).omit({ id: true, createdAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Workout = typeof workouts.$inferSelect;
export type InsertSessionPlaylist = z.infer<typeof insertSessionPlaylistSchema>;
export type SessionPlaylist = typeof sessionPlaylists.$inferSelect;
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
