import { db } from "./db";
import { users, dailyMatches, matchActions, type User, type InsertUser, type DailyMatch, type InsertDailyMatch, type MatchAction, type InsertMatchAction } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined>;
  
  getPotentialMatches(userId: string, gender: string, limit: number): Promise<User[]>;
  getDailyMatches(userId: string, matchDate: string): Promise<DailyMatch[]>;
  createDailyMatch(match: InsertDailyMatch): Promise<DailyMatch>;
  revealMatch(matchId: string): Promise<DailyMatch | undefined>;
  
  createMatchAction(action: InsertMatchAction): Promise<MatchAction>;
  getMatchAction(userId: string, targetUserId: string): Promise<MatchAction | undefined>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.phone, phone));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users).set(profile).where(eq(users.id, id)).returning();
    return result[0];
  }

  async getPotentialMatches(userId: string, gender: string, limit: number): Promise<User[]> {
    const oppositeGender = gender === "male" ? "female" : "male";
    const result = await db
      .select()
      .from(users)
      .where(and(eq(users.gender, oppositeGender), eq(users.profileCompleted, true)))
      .limit(limit);
    return result.filter(u => u.id !== userId);
  }

  async getDailyMatches(userId: string, matchDate: string): Promise<DailyMatch[]> {
    const result = await db
      .select()
      .from(dailyMatches)
      .where(and(eq(dailyMatches.userId, userId), eq(dailyMatches.matchDate, matchDate)));
    return result;
  }

  async createDailyMatch(match: InsertDailyMatch): Promise<DailyMatch> {
    const result = await db.insert(dailyMatches).values(match).returning();
    return result[0];
  }

  async revealMatch(matchId: string): Promise<DailyMatch | undefined> {
    const result = await db
      .update(dailyMatches)
      .set({ revealedAt: new Date() })
      .where(eq(dailyMatches.id, matchId))
      .returning();
    return result[0];
  }

  async createMatchAction(action: InsertMatchAction): Promise<MatchAction> {
    const result = await db.insert(matchActions).values(action).returning();
    return result[0];
  }

  async getMatchAction(userId: string, targetUserId: string): Promise<MatchAction | undefined> {
    const result = await db
      .select()
      .from(matchActions)
      .where(and(eq(matchActions.userId, userId), eq(matchActions.targetUserId, targetUserId)));
    return result[0];
  }
}

export const storage = new DbStorage();
