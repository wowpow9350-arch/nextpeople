import { db } from "./db";
import { users, dailyMatches, matchActions, conversations, messages, posts, postComments, postReactions, interests, notifications, blockedContacts, shopProducts, purchases, bonusTransactions, createUserWithIdSchema, type User, type InsertUser, type UpsertUser, type DailyMatch, type InsertDailyMatch, type MatchAction, type InsertMatchAction, type Conversation, type InsertConversation, type Message, type InsertMessage, type Post, type InsertPost, type PostComment, type InsertPostComment, type PostReaction, type InsertPostReaction, type Interest, type InsertInterest, type Notification, type InsertNotification, type BlockedContact, type InsertBlockedContact, type ShopProduct, type InsertShopProduct, type Purchase, type InsertPurchase, type BonusTransaction, type InsertBonusTransaction, type SenderPreview } from "@shared/schema";
import { eq, and, or, desc, like, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createUserWithId(userId: string, userData: Partial<User>): Promise<User>;
  updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined>;
  
  getPotentialMatches(userId: string, gender: string, limit: number): Promise<User[]>;
  getDailyMatches(userId: string, matchDate: string): Promise<DailyMatch[]>;
  createDailyMatch(match: InsertDailyMatch): Promise<DailyMatch>;
  revealMatch(matchId: string): Promise<DailyMatch | undefined>;
  
  createMatchAction(action: InsertMatchAction): Promise<MatchAction>;
  getMatchAction(userId: string, targetUserId: string): Promise<MatchAction | undefined>;
  getMutualMatches(userId: string): Promise<User[]>;
  getLikedMatches(userId: string): Promise<(MatchAction & { matchedUser: User })[]>;
  
  getOrCreateConversation(user1Id: string, user2Id: string): Promise<Conversation>;
  getConversations(userId: string): Promise<(Conversation & { otherUser: User; lastMessage?: Message })[]>;
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  
  getPosts(category?: string): Promise<(Post & { author: User; commentCount: number })[]>;
  getPost(id: string): Promise<(Post & { author: User }) | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  incrementViewCount(postId: string): Promise<void>;
  searchPosts(query: string): Promise<(Post & { author: User })[]>;
  
  getPostComments(postId: string): Promise<(PostComment & { author: User })[]>;
  createPostComment(comment: InsertPostComment): Promise<PostComment>;
  
  createOrUpdatePostReaction(reaction: InsertPostReaction): Promise<{ reaction: PostReaction | null; toggled: boolean }>;
  getPostReaction(postId: string, userId: string): Promise<PostReaction | undefined>;
  deletePostReaction(postId: string, userId: string): Promise<void>;
  getPostReactionCounts(postId: string): Promise<{ likes: number; dislikes: number }>;
  
  createInterest(interest: InsertInterest): Promise<Interest>;
  getInterest(fromUserId: string, toUserId: string): Promise<Interest | undefined>;
  hasInterest(fromUserId: string, toUserId: string): Promise<boolean>;
  getReceivedInterests(userId: string): Promise<(Interest & { sender: Partial<SenderPreview> })[]>;
  viewInterestCard(interestId: string, userId: string): Promise<Interest | undefined>;
  refundUnviewedInterests(): Promise<void>;
  
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string, type?: string): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  
  changePassword(userId: string, newPassword: string): Promise<void>;
  
  createBlockedContact(blockedContact: InsertBlockedContact): Promise<BlockedContact>;
  getBlockedContacts(userId: string): Promise<BlockedContact[]>;
  deleteBlockedContact(id: string, userId: string): Promise<void>;
  
  getShopProducts(): Promise<ShopProduct[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getUserBonus(userId: string): Promise<number>;
  updateUserBonus(userId: string, amount: number): Promise<void>;
  createBonusTransaction(transaction: InsertBonusTransaction): Promise<BonusTransaction>;
  consumeBonus(userId: string, amount: number, type: string, description: string, relatedId?: string): Promise<boolean>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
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

  async createUserWithId(userId: string, userData: Partial<User>): Promise<User> {
    // Validate and merge with userId
    const validatedData = createUserWithIdSchema.parse({
      id: userId,
      ...userData,
    });
    
    const result = await db.insert(users).values(validatedData).returning();
    return result[0];
  }

  async updateUserProfile(id: string, profile: Partial<User>): Promise<User | undefined> {
    const result = await db.update(users).set(profile).where(eq(users.id, id)).returning();
    return result[0];
  }

  async getPotentialMatches(userId: string, gender: string, limit: number): Promise<User[]> {
    const oppositeGender = gender === "male" ? "female" : "male";
    
    const today = new Date().toISOString().split('T')[0];
    const existingMatches = await db
      .select({ matchedUserId: dailyMatches.matchedUserId })
      .from(dailyMatches)
      .where(and(eq(dailyMatches.userId, userId), eq(dailyMatches.matchDate, today)));
    
    const alreadyMatchedIds = existingMatches.map(m => m.matchedUserId);
    
    const passedUsers = await db
      .select({ targetUserId: matchActions.targetUserId })
      .from(matchActions)
      .where(and(eq(matchActions.userId, userId), eq(matchActions.action, "pass")));
    
    const passedUserIds = passedUsers.map(p => p.targetUserId);
    const excludedIds = [...alreadyMatchedIds, ...passedUserIds, userId];
    
    const result = await db
      .select()
      .from(users)
      .where(and(
        eq(users.gender, oppositeGender),
        eq(users.profileCompleted, true)
      ))
      .limit(limit * 3);
    
    return result.filter(u => !excludedIds.includes(u.id)).slice(0, limit);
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

  async getLikedMatches(userId: string): Promise<(MatchAction & { matchedUser: User })[]> {
    const likedActions = await db
      .select()
      .from(matchActions)
      .where(and(eq(matchActions.userId, userId), eq(matchActions.action, "like")))
      .orderBy(desc(matchActions.createdAt));

    const result = [];
    for (const action of likedActions) {
      const user = await this.getUser(action.targetUserId);
      if (user) {
        result.push({ ...action, matchedUser: user });
      }
    }

    return result;
  }

  async getMutualMatches(userId: string): Promise<User[]> {
    const myLikes = await db
      .select({ targetUserId: matchActions.targetUserId })
      .from(matchActions)
      .where(and(eq(matchActions.userId, userId), eq(matchActions.action, "like")));

    const myLikeIds = myLikes.map(l => l.targetUserId);
    if (myLikeIds.length === 0) return [];

    const theirLikes = await db
      .select({ userId: matchActions.userId })
      .from(matchActions)
      .where(and(eq(matchActions.action, "like")));

    const mutualIds = theirLikes
      .filter(l => l.userId && myLikeIds.includes(l.userId))
      .map(l => l.userId);

    const actualMutualIds: string[] = [];
    for (const targetId of myLikeIds) {
      const theirAction = await this.getMatchAction(targetId, userId);
      if (theirAction?.action === "like") {
        actualMutualIds.push(targetId);
      }
    }

    if (actualMutualIds.length === 0) return [];

    const result = await db
      .select()
      .from(users)
      .where(or(...actualMutualIds.map(id => eq(users.id, id))));

    return result;
  }

  async getOrCreateConversation(user1Id: string, user2Id: string): Promise<Conversation> {
    const [smallerId, largerId] = [user1Id, user2Id].sort();

    const existing = await db
      .select()
      .from(conversations)
      .where(
        or(
          and(eq(conversations.user1Id, smallerId), eq(conversations.user2Id, largerId)),
          and(eq(conversations.user1Id, largerId), eq(conversations.user2Id, smallerId))
        )
      );

    if (existing[0]) {
      return existing[0];
    }

    const result = await db
      .insert(conversations)
      .values({ user1Id: smallerId, user2Id: largerId })
      .returning();

    return result[0];
  }

  async getConversations(userId: string): Promise<(Conversation & { otherUser: User; lastMessage?: Message })[]> {
    const convos = await db
      .select()
      .from(conversations)
      .where(or(eq(conversations.user1Id, userId), eq(conversations.user2Id, userId)))
      .orderBy(desc(conversations.lastMessageAt));

    const result = [];
    for (const convo of convos) {
      const otherUserId = convo.user1Id === userId ? convo.user2Id : convo.user1Id;
      const otherUser = await this.getUser(otherUserId);

      if (!otherUser) continue;

      const lastMessages = await db
        .select()
        .from(messages)
        .where(eq(messages.conversationId, convo.id))
        .orderBy(desc(messages.createdAt))
        .limit(1);

      result.push({
        ...convo,
        otherUser,
        lastMessage: lastMessages[0],
      });
    }

    return result;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    const result = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);

    return result;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(insertMessage).returning();

    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, insertMessage.conversationId));

    return result[0];
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          eq(messages.isRead, false)
        )
      );
  }

  async getPosts(category?: string): Promise<(Post & { author: User; commentCount: number })[]> {
    const postsQuery = category
      ? db.select().from(posts).where(eq(posts.category, category)).orderBy(desc(posts.createdAt))
      : db.select().from(posts).orderBy(desc(posts.createdAt));

    const allPosts = await postsQuery;

    const result = [];
    for (const post of allPosts) {
      const author = await this.getUser(post.userId);
      if (!author) continue;

      const comments = await db
        .select()
        .from(postComments)
        .where(eq(postComments.postId, post.id));

      result.push({
        ...post,
        author,
        commentCount: comments.length,
      });
    }

    return result;
  }

  async getPost(id: string): Promise<(Post & { author: User }) | undefined> {
    const result = await db.select().from(posts).where(eq(posts.id, id));
    const post = result[0];
    
    if (!post) return undefined;

    const author = await this.getUser(post.userId);
    if (!author) return undefined;

    return {
      ...post,
      author,
    };
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const result = await db.insert(posts).values(insertPost).returning();
    return result[0];
  }

  async incrementViewCount(postId: string): Promise<void> {
    await db
      .update(posts)
      .set({ viewCount: sql`${posts.viewCount} + 1` })
      .where(eq(posts.id, postId));
  }

  async searchPosts(query: string): Promise<(Post & { author: User })[]> {
    const searchPattern = `%${query}%`;
    const foundPosts = await db
      .select()
      .from(posts)
      .where(
        or(
          like(posts.title, searchPattern),
          like(posts.content, searchPattern)
        )
      )
      .orderBy(desc(posts.createdAt));

    const result = [];
    for (const post of foundPosts) {
      const author = await this.getUser(post.userId);
      if (!author) continue;

      result.push({
        ...post,
        author,
      });
    }

    return result;
  }

  async getPostComments(postId: string): Promise<(PostComment & { author: User })[]> {
    const comments = await db
      .select()
      .from(postComments)
      .where(eq(postComments.postId, postId))
      .orderBy(postComments.createdAt);

    const result = [];
    for (const comment of comments) {
      const author = await this.getUser(comment.userId);
      if (!author) continue;

      result.push({
        ...comment,
        author,
      });
    }

    return result;
  }

  async createPostComment(insertComment: InsertPostComment): Promise<PostComment> {
    const result = await db.insert(postComments).values(insertComment).returning();
    return result[0];
  }

  async createOrUpdatePostReaction(insertReaction: InsertPostReaction): Promise<{ reaction: PostReaction | null; toggled: boolean }> {
    const existing = await this.getPostReaction(insertReaction.postId, insertReaction.userId);
    
    if (existing) {
      if (existing.reactionType === insertReaction.reactionType) {
        await this.deletePostReaction(insertReaction.postId, insertReaction.userId);
        return { reaction: null, toggled: true };
      } else {
        const result = await db
          .update(postReactions)
          .set({ reactionType: insertReaction.reactionType })
          .where(and(
            eq(postReactions.postId, insertReaction.postId),
            eq(postReactions.userId, insertReaction.userId)
          ))
          .returning();
        return { reaction: result[0], toggled: false };
      }
    } else {
      const result = await db.insert(postReactions).values(insertReaction).returning();
      return { reaction: result[0], toggled: false };
    }
  }

  async getPostReaction(postId: string, userId: string): Promise<PostReaction | undefined> {
    const result = await db
      .select()
      .from(postReactions)
      .where(and(eq(postReactions.postId, postId), eq(postReactions.userId, userId)));
    return result[0];
  }

  async deletePostReaction(postId: string, userId: string): Promise<void> {
    await db
      .delete(postReactions)
      .where(and(eq(postReactions.postId, postId), eq(postReactions.userId, userId)));
  }

  async getPostReactionCounts(postId: string): Promise<{ likes: number; dislikes: number }> {
    const reactions = await db
      .select()
      .from(postReactions)
      .where(eq(postReactions.postId, postId));
    
    const likes = reactions.filter(r => r.reactionType === "like").length;
    const dislikes = reactions.filter(r => r.reactionType === "dislike").length;
    
    return { likes, dislikes };
  }

  async createInterest(insertInterest: InsertInterest): Promise<Interest> {
    const existing = await this.getInterest(insertInterest.fromUserId, insertInterest.toUserId);
    if (existing) {
      return existing;
    }
    
    const result = await db.insert(interests).values(insertInterest).returning();
    return result[0];
  }

  async getInterest(fromUserId: string, toUserId: string): Promise<Interest | undefined> {
    const result = await db
      .select()
      .from(interests)
      .where(and(eq(interests.fromUserId, fromUserId), eq(interests.toUserId, toUserId)));
    return result[0];
  }

  async hasInterest(fromUserId: string, toUserId: string): Promise<boolean> {
    const interest = await this.getInterest(fromUserId, toUserId);
    return !!interest;
  }

  async getReceivedInterests(userId: string): Promise<(Interest & { sender: Partial<SenderPreview> })[]> {
    const result = await db
      .select({
        interest: interests,
        sender: users,
      })
      .from(interests)
      .innerJoin(users, eq(interests.fromUserId, users.id))
      .where(eq(interests.toUserId, userId))
      .orderBy(desc(interests.createdAt));
    
    return result.map(r => {
      const interest = r.interest;
      const sender = r.sender;
      
      if (!interest.viewedAt) {
        return {
          id: interest.id,
          fromUserId: `redacted-${interest.id}`,
          toUserId: interest.toUserId,
          viewedAt: interest.viewedAt,
          viewCost: interest.viewCost,
          refundedAt: interest.refundedAt,
          createdAt: interest.createdAt,
          sender: {
            id: `redacted-${interest.id}`,
            name: '???',
            nickname: '???',
            gender: 'unknown',
            birthDate: '',
            photos: [],
            bio: null,
            height: null,
            job: null,
            education: null,
          } as Partial<SenderPreview>,
        };
      }
      
      const senderPreview: SenderPreview = {
        id: sender.id,
        name: sender.name,
        nickname: sender.nickname,
        gender: sender.gender,
        birthDate: sender.birthDate,
        photos: sender.photos,
        bio: sender.bio,
        height: sender.height,
        job: sender.job,
        education: sender.education,
        dateStyle: sender.dateStyle,
        hobby: sender.hobby,
        interestField: sender.interestField,
        offDayActivity: sender.offDayActivity,
        idealType: sender.idealType,
        interests: sender.interests,
        mbti: sender.mbti,
        religion: sender.religion,
        drinking: sender.drinking,
        smoking: sender.smoking,
      };
      
      return { ...interest, sender: senderPreview };
    });
  }

  async viewInterestCard(interestId: string, userId: string): Promise<Interest | undefined> {
    return await db.transaction(async (tx) => {
      const interest = await tx
        .select()
        .from(interests)
        .where(and(eq(interests.id, interestId), eq(interests.toUserId, userId)))
        .limit(1)
        .for('update');
      
      if (!interest[0]) {
        return undefined;
      }
      
      if (interest[0].viewedAt) {
        return interest[0];
      }
      
      if (interest[0].refundedAt) {
        return undefined;
      }
      
      const viewCost = interest[0].viewCost || 1;
      
      const user = await tx.select().from(users).where(eq(users.id, userId)).limit(1).for('update');
      if (!user[0] || (user[0].bonus || 0) < viewCost) {
        return undefined;
      }
      
      await tx
        .update(users)
        .set({ bonus: sql`${users.bonus} - ${viewCost}` })
        .where(eq(users.id, userId));
      
      await tx.insert(bonusTransactions).values({
        userId,
        amount: -viewCost,
        type: 'interest_view',
        description: '호감 카드 열람',
        relatedId: interestId,
      });
      
      const result = await tx
        .update(interests)
        .set({ viewedAt: new Date() })
        .where(eq(interests.id, interestId))
        .returning();
      
      return result[0];
    });
  }

  async refundUnviewedInterests(): Promise<void> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    await db.transaction(async (tx) => {
      const unviewedInterests = await tx
        .select()
        .from(interests)
        .where(
          and(
            sql`${interests.viewedAt} IS NULL`,
            sql`${interests.refundedAt} IS NULL`,
            sql`${interests.createdAt} < ${twentyFourHoursAgo}`
          )
        )
        .for('update');
      
      if (unviewedInterests.length === 0) {
        return;
      }
      
      for (const interest of unviewedInterests) {
        if (interest.viewedAt || interest.refundedAt) {
          continue;
        }
        
        const viewCost = interest.viewCost || 1;
        
        await tx
          .update(users)
          .set({ bonus: sql`${users.bonus} + ${viewCost}` })
          .where(eq(users.id, interest.fromUserId));
        
        await tx.insert(bonusTransactions).values({
          userId: interest.fromUserId,
          amount: viewCost,
          type: 'refund',
          description: '미열람 호감 카드 환불',
          relatedId: interest.id,
        });
        
        await tx
          .update(interests)
          .set({ refundedAt: new Date() })
          .where(eq(interests.id, interest.id));
      }
    });
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async getNotifications(userId: string, type?: string): Promise<Notification[]> {
    if (type) {
      return await db
        .select()
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.type, type)))
        .orderBy(desc(notifications.createdAt));
    }
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return Number(result[0]?.count || 0);
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async changePassword(userId: string, newPassword: string): Promise<void> {
    await db
      .update(users)
      .set({ password: newPassword })
      .where(eq(users.id, userId));
  }

  async createBlockedContact(blockedContact: InsertBlockedContact): Promise<BlockedContact> {
    const result = await db.insert(blockedContacts).values(blockedContact).returning();
    return result[0];
  }

  async getBlockedContacts(userId: string): Promise<BlockedContact[]> {
    return await db
      .select()
      .from(blockedContacts)
      .where(eq(blockedContacts.userId, userId))
      .orderBy(desc(blockedContacts.createdAt));
  }

  async deleteBlockedContact(id: string, userId: string): Promise<void> {
    await db
      .delete(blockedContacts)
      .where(and(eq(blockedContacts.id, id), eq(blockedContacts.userId, userId)));
  }

  async getShopProducts(): Promise<ShopProduct[]> {
    return await db
      .select()
      .from(shopProducts)
      .where(eq(shopProducts.isActive, true))
      .orderBy(shopProducts.displayOrder);
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const result = await db.insert(purchases).values(purchase).returning();
    return result[0];
  }

  async getUserBonus(userId: string): Promise<number> {
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    return user[0]?.bonus || 0;
  }

  async updateUserBonus(userId: string, amount: number): Promise<void> {
    await db
      .update(users)
      .set({ bonus: sql`${users.bonus} + ${amount}` })
      .where(eq(users.id, userId));
  }

  async createBonusTransaction(transaction: InsertBonusTransaction): Promise<BonusTransaction> {
    const result = await db.insert(bonusTransactions).values(transaction).returning();
    return result[0];
  }

  async consumeBonus(userId: string, amount: number, type: string, description: string, relatedId?: string): Promise<boolean> {
    const currentBonus = await this.getUserBonus(userId);
    
    if (currentBonus < amount) {
      return false;
    }

    await this.updateUserBonus(userId, -amount);
    await this.createBonusTransaction({
      userId,
      amount: -amount,
      type,
      description,
      relatedId: relatedId || null,
    });

    return true;
  }
}

export const storage = new DbStorage();
