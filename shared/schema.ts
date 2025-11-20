import { sql } from "drizzle-orm";
import { pgTable, text, varchar, date, integer, timestamp, boolean, unique, pgEnum, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const reactionTypeEnum = pgEnum("reaction_type_enum", ["like", "dislike"]);

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Replit Auth fields (for new users)
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // Legacy auth fields (for existing users, now optional)
  username: text("username").unique(),
  password: text("password"),
  phone: text("phone").unique(),
  
  // Profile fields (some required for dating app)
  name: text("name"),
  nickname: text("nickname"),
  gender: varchar("gender", { length: 10 }),
  birthDate: date("birth_date"),
  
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
  
  personalValues: text("personal_values").array().default(sql`ARRAY[]::text[]`),
  relationshipValues: text("relationship_values").array().default(sql`ARRAY[]::text[]`),
  
  bonus: integer("bonus").default(100),
  profileCompleted: boolean("profile_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  rating: integer("rating"),
  interestType: varchar("interest_type", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user1Id: varchar("user1_id").notNull().references(() => users.id),
  user2Id: varchar("user2_id").notNull().references(() => users.id),
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  category: varchar("category", { length: 20 }).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  photos: text("photos").array().default(sql`ARRAY[]::text[]`),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const postComments = pgTable("post_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const postReactions = pgTable("post_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  reactionType: reactionTypeEnum("reaction_type").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserPost: unique().on(table.postId, table.userId),
}));

export const interests = pgTable("interests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUserId: varchar("from_user_id").notNull().references(() => users.id),
  toUserId: varchar("to_user_id").notNull().references(() => users.id),
  viewedAt: timestamp("viewed_at"),
  viewCost: integer("view_cost").default(1),
  refundedAt: timestamp("refunded_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueFromTo: unique().on(table.fromUserId, table.toUserId),
}));

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type", { length: 50 }).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  relatedId: varchar("related_id"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const blockedContacts = pgTable("blocked_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  phone: text("phone").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserPhone: unique().on(table.userId, table.phone),
}));

export const shopProducts = pgTable("shop_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  bonusAmount: integer("bonus_amount").notNull(),
  price: integer("price").notNull(),
  displayOrder: integer("display_order").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  productId: varchar("product_id").notNull().references(() => shopProducts.id),
  bonusAmount: integer("bonus_amount").notNull(),
  price: integer("price").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }),
  status: varchar("status", { length: 20 }).notNull().default('completed'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bonusTransactions = pgTable("bonus_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: integer("amount").notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  description: text("description").notNull(),
  relatedId: varchar("related_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema for creating user with custom ID (Replit Auth)
export const createUserWithIdSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
}).extend({
  id: z.string(),
});

// Replit Auth upsert schema
export const upsertUserSchema = z.object({
  id: z.string(),
  email: z.string().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
});

export const insertDailyMatchSchema = createInsertSchema(dailyMatches).omit({
  id: true,
  createdAt: true,
});

export const insertMatchActionSchema = createInsertSchema(matchActions).omit({
  id: true,
  createdAt: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  lastMessageAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  viewCount: true,
});

export const insertPostCommentSchema = createInsertSchema(postComments).omit({
  id: true,
  createdAt: true,
});

export const insertPostReactionSchema = createInsertSchema(postReactions).omit({
  id: true,
  createdAt: true,
});

export const insertInterestSchema = createInsertSchema(interests).omit({
  id: true,
  createdAt: true,
  viewedAt: true,
  viewCost: true,
  refundedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertBlockedContactSchema = createInsertSchema(blockedContacts).omit({
  id: true,
  createdAt: true,
});

export const insertShopProductSchema = createInsertSchema(shopProducts).omit({
  id: true,
  createdAt: true,
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  createdAt: true,
});

export const insertBonusTransactionSchema = createInsertSchema(bonusTransactions).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDailyMatch = z.infer<typeof insertDailyMatchSchema>;
export type DailyMatch = typeof dailyMatches.$inferSelect;
export type InsertMatchAction = z.infer<typeof insertMatchActionSchema>;
export type MatchAction = typeof matchActions.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;
export type PostComment = typeof postComments.$inferSelect;
export type InsertPostReaction = z.infer<typeof insertPostReactionSchema>;
export type PostReaction = typeof postReactions.$inferSelect;
export type InsertInterest = z.infer<typeof insertInterestSchema>;
export type Interest = typeof interests.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertBlockedContact = z.infer<typeof insertBlockedContactSchema>;
export type BlockedContact = typeof blockedContacts.$inferSelect;
export type InsertShopProduct = z.infer<typeof insertShopProductSchema>;
export type ShopProduct = typeof shopProducts.$inferSelect;
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type Purchase = typeof purchases.$inferSelect;
export type InsertBonusTransaction = z.infer<typeof insertBonusTransactionSchema>;
export type BonusTransaction = typeof bonusTransactions.$inferSelect;

export type SenderPreview = Pick<User, 
  | 'id' 
  | 'name' 
  | 'nickname' 
  | 'gender' 
  | 'birthDate' 
  | 'photos' 
  | 'bio' 
  | 'height' 
  | 'job' 
  | 'education' 
  | 'dateStyle' 
  | 'hobby' 
  | 'interestField' 
  | 'offDayActivity' 
  | 'idealType' 
  | 'interests' 
  | 'mbti' 
  | 'religion' 
  | 'drinking' 
  | 'smoking'
>;
