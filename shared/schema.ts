import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nickname: text("nickname").notNull(),
  gender: varchar("gender", { length: 10 }).notNull(),
  birthDate: date("birth_date").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone").notNull().unique(),
  
  photos: text("photos").array().default(sql`ARRAY[]::text[]`),
  bio: text("bio"),
  height: integer("height"),
  job: text("job"),
  education: text("education"),
  
  dateStyle: text("date_style"),
  hobby: text("hobby"),
  interestField: text("interest_field"),
  offDayActivity: text("off_day_activity"),
  idealType: text("ideal_type"),
  
  interests: text("interests").array().default(sql`ARRAY[]::text[]`),
  mbti: text("mbti"),
  religion: text("religion"),
  drinking: text("drinking"),
  smoking: text("smoking"),
  
  profileCompleted: boolean("profile_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyMatches = pgTable("daily_matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  matchedUserId: varchar("matched_user_id").notNull().references(() => users.id),
  matchDate: date("match_date").notNull(),
  timeSlot: integer("time_slot").notNull(),
  revealedAt: timestamp("revealed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const matchActions = pgTable("match_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  targetUserId: varchar("target_user_id").notNull().references(() => users.id),
  action: varchar("action", { length: 10 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDailyMatchSchema = createInsertSchema(dailyMatches).omit({
  id: true,
  createdAt: true,
});

export const insertMatchActionSchema = createInsertSchema(matchActions).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDailyMatch = z.infer<typeof insertDailyMatchSchema>;
export type DailyMatch = typeof dailyMatches.$inferSelect;
export type InsertMatchAction = z.infer<typeof insertMatchActionSchema>;
export type MatchAction = typeof matchActions.$inferSelect;
