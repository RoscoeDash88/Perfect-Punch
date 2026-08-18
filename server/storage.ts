import { eq, desc, and, gte, count } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  workouts,
  sessionPlaylists,
  type User,
  type InsertUser,
  type Workout,
  type InsertWorkout,
  type SessionPlaylist,
  type InsertSessionPlaylist,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(data: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getWorkouts(userId: string): Promise<Workout[]>;
  getWorkout(id: number): Promise<Workout | undefined>;
  createWorkout(data: InsertWorkout): Promise<Workout>;
  updateWorkout(id: number, data: Partial<Workout>): Promise<Workout | undefined>;
  deleteWorkout(id: number): Promise<void>;
  getSessionPlaylists(userId: string): Promise<SessionPlaylist[]>;
  createSessionPlaylist(data: InsertSessionPlaylist): Promise<SessionPlaylist>;
  updateSessionPlaylist(id: number, data: Partial<SessionPlaylist>): Promise<SessionPlaylist | undefined>;
  deleteSessionPlaylist(id: number): Promise<void>;
  getWeeklyWorkoutCount(userId: string): Promise<number>;
  getUserByStripeSubscriptionId(subscriptionId: string): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
    return user;
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values({
      ...data,
      email: data.email.toLowerCase(),
    }).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getWorkouts(userId: string): Promise<Workout[]> {
    return db.select().from(workouts)
      .where(eq(workouts.userId, userId))
      .orderBy(desc(workouts.startTime));
  }

  async getWorkout(id: number): Promise<Workout | undefined> {
    const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
    return workout;
  }

  async createWorkout(data: InsertWorkout): Promise<Workout> {
    const [workout] = await db.insert(workouts).values(data as typeof workouts.$inferInsert).returning();
    return workout;
  }

  async updateWorkout(id: number, data: Partial<Workout>): Promise<Workout | undefined> {
    const [workout] = await db.update(workouts).set(data).where(eq(workouts.id, id)).returning();
    return workout;
  }

  async deleteWorkout(id: number): Promise<void> {
    await db.delete(workouts).where(eq(workouts.id, id));
  }

  async getSessionPlaylists(userId: string): Promise<SessionPlaylist[]> {
    return db.select().from(sessionPlaylists)
      .where(eq(sessionPlaylists.userId, userId))
      .orderBy(desc(sessionPlaylists.createdAt));
  }

  async createSessionPlaylist(data: InsertSessionPlaylist): Promise<SessionPlaylist> {
    const [playlist] = await db.insert(sessionPlaylists).values(data as typeof sessionPlaylists.$inferInsert).returning();
    return playlist;
  }

  async updateSessionPlaylist(id: number, data: Partial<SessionPlaylist>): Promise<SessionPlaylist | undefined> {
    const [playlist] = await db.update(sessionPlaylists)
      .set(data)
      .where(eq(sessionPlaylists.id, id))
      .returning();
    return playlist;
  }

  async deleteSessionPlaylist(id: number): Promise<void> {
    await db.delete(sessionPlaylists).where(eq(sessionPlaylists.id, id));
  }

  async getWeeklyWorkoutCount(userId: string): Promise<number> {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [result] = await db.select({ value: count() })
      .from(workouts)
      .where(and(
        eq(workouts.userId, userId),
        gte(workouts.startTime, oneWeekAgo),
      ));
    return Number(result?.value ?? 0);
  }

  async getUserByStripeSubscriptionId(subscriptionId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users)
      .where(eq(users.stripeSubscriptionId, subscriptionId));
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(workouts).where(eq(workouts.userId, id));
    await db.delete(sessionPlaylists).where(eq(sessionPlaylists.userId, id));
    await db.delete(users).where(eq(users.id, id));
  }
}

export const storage = new DatabaseStorage();
