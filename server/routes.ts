import type { Express } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { db } from "./db";
import { conversations } from "@shared/schema";
import { insertMatchActionSchema, insertMessageSchema, insertPostSchema, insertPostCommentSchema, insertPostReactionSchema, insertInterestSchema } from "@shared/schema";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { isAuthenticated as isAuthenticatedLegacy } from "./auth";
import { isAuthenticated as isAuthenticatedReplit } from "./replitAuth";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storageConfig = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage: storageConfig,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("이미지 파일만 업로드 가능합니다 (jpeg, jpg, png, gif, webp)"));
    }
  },
});

const registerSchema = z.object({
  name: z.string(),
  nickname: z.string(),
  gender: z.string(),
  birthDate: z.string(),
  username: z.string(),
  password: z.string(),
  phone: z.string(),
});

const profileUpdateSchema = z.object({
  photos: z.array(z.string()).optional(),
  bio: z.string().optional(),
  height: z.number().optional(),
  job: z.string().optional(),
  education: z.string().optional(),
  dateStyle: z.string().optional(),
  hobby: z.string().optional(),
  interestField: z.string().optional(),
  offDayActivity: z.string().optional(),
  idealType: z.string().optional(),
  interests: z.array(z.string()).optional(),
  mbti: z.string().optional(),
  religion: z.string().optional(),
  drinking: z.string().optional(),
  smoking: z.string().optional(),
});

const profileEditSchema = z.object({
  photos: z.array(z.string()).optional(),
  name: z.string().optional(),
  nickname: z.string().optional(),
  birthDate: z.string().optional(),
  phone: z.string().optional(),
  bio: z.string().optional(),
  height: z.number().optional(),
  job: z.string().optional(),
  education: z.string().optional(),
  dateStyle: z.string().optional(),
  hobby: z.string().optional(),
  interestField: z.string().optional(),
  offDayActivity: z.string().optional(),
  idealType: z.string().optional(),
  interests: z.array(z.string()).optional(),
  mbti: z.string().optional(),
  religion: z.string().optional(),
  drinking: z.string().optional(),
  smoking: z.string().optional(),
});

const matchActionRequestSchema = z.object({
  targetUserId: z.string(),
  action: z.enum(["like", "pass"]),
});

const conversationCreateSchema = z.object({
  user1Id: z.string(),
  user2Id: z.string(),
});

const messageCreateSchema = insertMessageSchema;

// Helper middleware to support both auth methods
const isAuthenticated = (req: any, res: any, next: any) => {
  // First check if user is authenticated
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "인증되지 않은 사용자입니다" });
  }

  // Check if using Replit Auth (has replitAuth flag)
  if (req.user.replitAuth) {
    return isAuthenticatedReplit(req, res, next);
  }
  
  // Legacy auth user - already authenticated via session
  return next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Legacy registration endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ error: "사용자명이 이미 존재합니다" });
      }

      const existingPhone = await storage.getUserByPhone(validatedData.phone);
      if (existingPhone) {
        return res.status(400).json({ error: "이미 등록된 전화번호입니다" });
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      const newUser = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
        profileCompleted: false,
      });

      req.login(newUser, (err) => {
        if (err) {
          return res.status(500).json({ error: "로그인에 실패했습니다" });
        }
        const { password, ...userWithoutPassword } = newUser;
        res.json({ user: userWithoutPassword });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "잘못된 회원가입 정보입니다", details: error.errors });
      }
      console.error("Registration error:", error);
      res.status(500).json({ error: "회원가입에 실패했습니다" });
    }
  });

  // Legacy login endpoint
  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ error: "로그인 중 오류가 발생했습니다" });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || "로그인에 실패했습니다" });
      }
      req.login(user, (loginErr) => {
        if (loginErr) {
          return res.status(500).json({ error: "로그인에 실패했습니다" });
        }
        const { password, ...userWithoutPassword } = user;
        return res.json({ user: userWithoutPassword });
      });
    })(req, res, next);
  });

  // Legacy logout endpoint
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: "로그아웃에 실패했습니다" });
      }
      res.json({ message: "로그아웃 되었습니다" });
    });
  });

  // Auth/me endpoint (supports both auth methods)
  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated() && req.user) {
      const user = req.user as any;
      
      // Return only safe, non-sensitive fields
      // Excludes: phone, birthDate, bonus, OAuth tokens (stored in oauthTokenStore)
      const safeUser = {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        gender: user.gender,
        profileCompleted: user.profileCompleted,
        // Only include non-sensitive profile fields if profile is completed
        ...(user.profileCompleted && {
          height: user.height,
          job: user.job,
          education: user.education,
          religion: user.religion,
          drinking: user.drinking,
          smoking: user.smoking,
          mbti: user.mbti,
          interests: user.interests,
          photos: user.photos,
          bio: user.bio,
          personalValues: user.personalValues,
          relationshipValues: user.relationshipValues,
        }),
      };
      
      res.json({ user: safeUser });
    } else {
      res.status(401).json({ error: "인증되지 않은 사용자입니다" });
    }
  });
  
  // Replit Auth user endpoint
  app.get("/api/auth/user", isAuthenticatedReplit, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/upload", isAuthenticated, upload.single("image"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "이미지 파일을 선택해주세요" });
      }

      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ url: imageUrl });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "이미지 업로드에 실패했습니다" });
    }
  });

  app.put("/api/profile", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const validatedData = profileUpdateSchema.parse(req.body);

      const updatedUser = await storage.updateUserProfile(userId, {
        ...validatedData,
        profileCompleted: true,
      });

      if (!updatedUser) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다" });
      }

      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "잘못된 프로필 데이터입니다", details: error.errors });
      }
      console.error("Profile update error:", error);
      res.status(500).json({ error: "프로필 업데이트에 실패했습니다" });
    }
  });

  app.get("/api/profile", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다" });
      }

      res.json(user);
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({ error: "프로필 조회에 실패했습니다" });
    }
  });

  app.get("/api/profile/:userId", isAuthenticated, async (req, res) => {
    try {
      const targetUserId = z.string().parse(req.params.userId);
      const user = await storage.getUser(targetUserId);

      if (!user) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다" });
      }

      const { password, username, phone, bonus, ...publicProfile } = user;
      res.json(publicProfile);
    } catch (error) {
      console.error("Get user profile error:", error);
      res.status(500).json({ error: "프로필 조회에 실패했습니다" });
    }
  });

  app.post("/api/profile/:targetUserId/view", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const targetUserId = z.string().parse(req.params.targetUserId);

      const viewerAction = await storage.getMatchAction(userId, targetUserId);
      const targetAction = await storage.getMatchAction(targetUserId, userId);

      if (targetAction && targetAction.action === "like" && !viewerAction) {
        const viewer = await storage.getUser(userId);
        if (viewer) {
          await storage.createNotification({
            userId: targetUserId,
            type: "interest_viewed",
            title: "호감 확인🤭",
            message: `내가 보낸 라온지 호감을 상대방이 확인했어요🤭`,
            relatedId: userId,
            isRead: false,
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Profile view tracking error:", error);
      res.status(500).json({ error: "프로필 조회 기록 실패" });
    }
  });

  app.put("/api/profile/edit", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const validatedData = profileEditSchema.parse(req.body);

      const updatedUser = await storage.updateUserProfile(userId, validatedData);

      if (!updatedUser) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다" });
      }

      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "잘못된 프로필 데이터입니다", details: error.errors });
      }
      console.error("Update profile error:", error);
      res.status(500).json({ error: "프로필 업데이트에 실패했습니다" });
    }
  });

  app.post("/api/matches/generate", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const today = new Date().toISOString().split('T')[0];
      const existingMatches = await storage.getDailyMatches(userId, today);

      if (existingMatches.length >= 8) {
        return res.json({ message: "Matches already generated for today", matches: existingMatches });
      }

      const potentialMatches = await storage.getPotentialMatches(userId, user.gender || 'male', 8);
      
      const timeSlots = [11, 14, 17, 20];
      const matches = [];

      for (let i = 0; i < Math.min(8, potentialMatches.length); i++) {
        const timeSlotIndex = Math.floor(i / 2);
        const match = await storage.createDailyMatch({
          userId,
          matchedUserId: potentialMatches[i].id,
          matchDate: today,
          timeSlot: timeSlots[timeSlotIndex],
          revealedAt: null,
        });
        matches.push(match);
      }

      res.json({ matches });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      console.error("Match generation error:", error);
      res.status(500).json({ error: "Failed to generate matches" });
    }
  });

  app.get("/api/matches/today", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;

      const today = new Date().toISOString().split('T')[0];
      const currentHour = new Date().getHours();

      const allMatches = await storage.getDailyMatches(userId, today);

      if (allMatches.length === 0) {
        return res.json({ matches: [], availableSlots: [] });
      }

      const timeSlots = [11, 14, 17, 20];
      const availableSlots = timeSlots.filter(slot => currentHour >= slot);

      const matchesWithUsers = await Promise.all(
        allMatches.map(async (match) => {
          const matchedUser = await storage.getUser(match.matchedUserId);
          const action = await storage.getMatchAction(userId, match.matchedUserId);
          
          const isRevealed = currentHour >= match.timeSlot;
          
          return {
            ...match,
            matchedUser: isRevealed ? matchedUser : null,
            action: action?.action || null,
            isRevealed,
          };
        })
      );

      res.json({ matches: matchesWithUsers, availableSlots });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "잘못된 사용자 ID입니다" });
      }
      console.error("Get matches error:", error);
      res.status(500).json({ error: "매칭 조회에 실패했습니다" });
    }
  });

  app.get("/api/matches/liked", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const likedMatches = await storage.getLikedMatches(userId);
      res.json(likedMatches);
    } catch (error) {
      console.error("Get liked matches error:", error);
      res.status(500).json({ error: "Failed to get liked matches" });
    }
  });

  app.post("/api/matches/action", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { targetUserId, action, rating, interestType } = req.body;

      if (!targetUserId || !action) {
        return res.status(400).json({ error: "필수 데이터가 누락되었습니다" });
      }

      const existingAction = await storage.getMatchAction(userId, targetUserId);
      if (existingAction) {
        return res.status(400).json({ error: "이미 처리한 매칭입니다" });
      }

      if (action === "like") {
        const consumed = await storage.consumeBonus(userId, 4, "like", "좋아요 보내기", targetUserId);
        if (!consumed) {
          return res.status(400).json({ error: "보너스가 부족합니다" });
        }
      }

      const matchAction = await storage.createMatchAction({
        userId,
        targetUserId,
        action,
        rating: rating || null,
        interestType: interestType || null,
      });

      let conversation = null;
      let mutualMatch = false;

      if (action === "like") {
        const reciprocalAction = await storage.getMatchAction(targetUserId, userId);
        
        if (reciprocalAction && reciprocalAction.action === "like") {
          mutualMatch = true;
          conversation = await storage.getOrCreateConversation(userId, targetUserId);
          
          const currentUser = await storage.getUser(userId);
          const targetUser = await storage.getUser(targetUserId);
          
          if (currentUser && targetUser) {
            await storage.createNotification({
              userId: targetUserId,
              type: "match_success",
              title: "매칭 성공💝",
              message: `${currentUser.nickname || currentUser.name}님과 매칭되었어요! 지금 바로 확인해보세요😊`,
              relatedId: conversation.id,
              isRead: false,
            });
            
            await storage.createNotification({
              userId: userId,
              type: "match_success",
              title: "매칭 성공💝",
              message: `${targetUser.nickname || targetUser.name}님과 매칭되었어요! 지금 바로 확인해보세요😊`,
              relatedId: conversation.id,
              isRead: false,
            });
          }
        }
      }

      res.json({ 
        matchAction, 
        mutualMatch, 
        conversation: conversation ? { id: conversation.id } : null 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid action data", details: error.errors });
      }
      console.error("Match action error:", error);
      res.status(500).json({ error: "Failed to save action" });
    }
  });

  app.get("/api/notifications", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const type = req.query.type as string | undefined;
      const notifications = await storage.getNotifications(userId, type);
      res.json(notifications);
    } catch (error) {
      console.error("Get notifications error:", error);
      res.status(500).json({ error: "알림 조회에 실패했습니다" });
    }
  });

  app.get("/api/notifications/unread-count", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Get unread notification count error:", error);
      res.status(500).json({ error: "읽지 않은 알림 수 조회에 실패했습니다" });
    }
  });

  app.put("/api/notifications/:id/read", isAuthenticated, async (req, res) => {
    try {
      const id = z.string().parse(req.params.id);
      await storage.markNotificationAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Mark notification as read error:", error);
      res.status(500).json({ error: "알림 읽음 처리에 실패했습니다" });
    }
  });

  app.put("/api/notifications/read-all", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Mark all notifications as read error:", error);
      res.status(500).json({ error: "모든 알림 읽음 처리에 실패했습니다" });
    }
  });

  app.put("/api/auth/change-password", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { currentPassword, newPassword } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다" });
      }

      if (!user.password) {
        return res.status(400).json({ error: "Replit Auth 사용자는 비밀번호를 변경할 수 없습니다" });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ error: "현재 비밀번호가 일치하지 않습니다" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.changePassword(userId, hashedPassword);
      res.json({ success: true });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "비밀번호 변경에 실패했습니다" });
    }
  });

  app.get("/api/blocked-contacts", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const blockedContacts = await storage.getBlockedContacts(userId);
      res.json(blockedContacts);
    } catch (error) {
      console.error("Get blocked contacts error:", error);
      res.status(500).json({ error: "차단 목록 조회에 실패했습니다" });
    }
  });

  app.post("/api/blocked-contacts", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { phone } = req.body;

      if (!phone) {
        return res.status(400).json({ error: "전화번호를 입력해주세요" });
      }

      const blocked = await storage.createBlockedContact({ userId, phone });
      res.json(blocked);
    } catch (error: any) {
      console.error("Create blocked contact error:", error);
      if (error.code === "23505") {
        return res.status(400).json({ error: "이미 차단된 연락처입니다" });
      }
      res.status(500).json({ error: "연락처 차단에 실패했습니다" });
    }
  });

  app.delete("/api/blocked-contacts/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const id = z.string().parse(req.params.id);
      await storage.deleteBlockedContact(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete blocked contact error:", error);
      res.status(500).json({ error: "차단 해제에 실패했습니다" });
    }
  });

  app.get("/api/shop/products", async (req, res) => {
    try {
      const products = await storage.getShopProducts();
      res.json(products);
    } catch (error) {
      console.error("Get shop products error:", error);
      res.status(500).json({ error: "상품 목록 조회에 실패했습니다" });
    }
  });

  app.post("/api/shop/purchase-demo", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { productId } = req.body;

      const products = await storage.getShopProducts();
      const product = products.find(p => p.id === productId);

      if (!product) {
        return res.status(404).json({ error: "상품을 찾을 수 없습니다" });
      }

      const purchase = await storage.createPurchase({
        userId,
        productId: product.id,
        bonusAmount: product.bonusAmount,
        price: product.price,
        paymentMethod: 'demo',
        status: 'completed',
      });

      await storage.updateUserBonus(userId, product.bonusAmount);
      await storage.createBonusTransaction({
        userId,
        amount: product.bonusAmount,
        type: 'purchase',
        description: `${product.name} 구매`,
        relatedId: purchase.id,
      });

      const newBonus = await storage.getUserBonus(userId);
      res.json({ success: true, newBonus });
    } catch (error) {
      console.error("Purchase demo error:", error);
      res.status(500).json({ error: "구매에 실패했습니다" });
    }
  });

  app.get("/api/user/bonus", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const bonus = await storage.getUserBonus(userId);
      res.json({ bonus });
    } catch (error) {
      console.error("Get user bonus error:", error);
      res.status(500).json({ error: "보너스 조회에 실패했습니다" });
    }
  });

  app.get("/api/conversations", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Get conversations error:", error);
      res.status(500).json({ error: "대화 목록을 불러오는데 실패했습니다" });
    }
  });

  app.post("/api/conversations", async (req, res) => {
    try {
      const validatedData = conversationCreateSchema.parse(req.body);
      const { user1Id, user2Id } = validatedData;

      const conversation = await storage.getOrCreateConversation(user1Id, user2Id);
      res.json(conversation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid conversation data", details: error.errors });
      }
      console.error("Create conversation error:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  app.get("/api/conversations/:conversationId/messages", async (req, res) => {
    try {
      const conversationId = z.string().parse(req.params.conversationId);
      const messages = await storage.getMessages(conversationId);
      res.json(messages);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid conversation ID" });
      }
      console.error("Get messages error:", error);
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  app.post("/api/messages", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { conversationId, content } = req.body;
      
      const consumed = await storage.consumeBonus(userId, 12, "message", "메시지 보내기", conversationId);
      if (!consumed) {
        return res.status(400).json({ error: "보너스가 부족합니다" });
      }

      const validatedData = messageCreateSchema.parse({
        conversationId,
        senderId: userId,
        content,
        isRead: false,
      });
      
      const message = await storage.createMessage(validatedData);
      
      const conversation = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, conversationId))
        .limit(1);
      
      if (conversation.length > 0) {
        const conv = conversation[0];
        const recipientId = conv.user1Id === userId ? conv.user2Id : conv.user1Id;
        const sender = await storage.getUser(userId);
        
        if (sender && recipientId) {
          await storage.createNotification({
            userId: recipientId,
            type: "new_message",
            title: "새 메시지💌",
            message: `${sender.nickname || sender.name}님이 메시지를 보냈어요`,
            relatedId: conversationId,
            isRead: false,
          });
        }
      }
      
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "잘못된 메시지 데이터입니다", details: error.errors });
      }
      console.error("Create message error:", error);
      res.status(500).json({ error: "메시지 전송에 실패했습니다" });
    }
  });

  app.put("/api/messages/read/:conversationId", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const conversationId = z.string().parse(req.params.conversationId);
      
      await storage.markMessagesAsRead(conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "잘못된 요청입니다" });
      }
      console.error("Mark messages as read error:", error);
      res.status(500).json({ error: "메시지를 읽음으로 표시하는데 실패했습니다" });
    }
  });

  app.get("/api/posts", async (req, res) => {
    try {
      const category = req.query.category ? z.string().parse(req.query.category) : undefined;
      const posts = await storage.getPosts(category);
      res.json(posts);
    } catch (error) {
      console.error("Get posts error:", error);
      res.status(500).json({ error: "Failed to get posts" });
    }
  });

  app.get("/api/posts/search", async (req, res) => {
    try {
      const query = z.string().parse(req.query.q);
      const posts = await storage.searchPosts(query);
      res.json(posts);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Search query is required" });
      }
      console.error("Search posts error:", error);
      res.status(500).json({ error: "Failed to search posts" });
    }
  });

  app.get("/api/posts/:postId", async (req, res) => {
    try {
      const postId = z.string().parse(req.params.postId);
      const post = await storage.getPost(postId);
      
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      await storage.incrementViewCount(postId);
      res.json(post);
    } catch (error) {
      console.error("Get post error:", error);
      res.status(500).json({ error: "Failed to get post" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(validatedData);
      res.json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid post data", details: error.errors });
      }
      console.error("Create post error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  app.get("/api/posts/:postId/comments", async (req, res) => {
    try {
      const postId = z.string().parse(req.params.postId);
      const comments = await storage.getPostComments(postId);
      res.json(comments);
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({ error: "Failed to get comments" });
    }
  });

  app.post("/api/posts/:postId/comments", async (req, res) => {
    try {
      const postId = z.string().parse(req.params.postId);
      const validatedData = insertPostCommentSchema.parse(req.body);
      const comment = await storage.createPostComment({ ...validatedData, postId });
      res.json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid comment data", details: error.errors });
      }
      console.error("Create comment error:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.post("/api/posts/:postId/reactions", async (req, res) => {
    try {
      const postId = z.string().parse(req.params.postId);
      const bodySchema = z.object({
        userId: z.string(),
        reactionType: z.enum(["like", "dislike"]),
      });
      const validatedData = bodySchema.parse(req.body);
      const result = await storage.createOrUpdatePostReaction({ ...validatedData, postId });
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reaction data", details: error.errors });
      }
      console.error("Create reaction error:", error);
      res.status(500).json({ error: "Failed to create reaction" });
    }
  });

  app.get("/api/posts/:postId/reactions", async (req, res) => {
    try {
      const postId = z.string().parse(req.params.postId);
      const userId = z.string().parse(req.query.userId);
      
      const counts = await storage.getPostReactionCounts(postId);
      const userReaction = await storage.getPostReaction(postId, userId);
      
      res.json({
        likes: counts.likes,
        dislikes: counts.dislikes,
        userReaction: userReaction?.reactionType || null,
      });
    } catch (error) {
      console.error("Get reactions error:", error);
      res.status(500).json({ error: "Failed to get reactions" });
    }
  });

  app.post("/api/interests", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const validatedData = insertInterestSchema.parse({ ...req.body, fromUserId: userId });
      
      const existing = await storage.getInterest(validatedData.fromUserId, validatedData.toUserId);
      if (existing) {
        return res.status(400).json({ error: "이미 호감을 보냈습니다" });
      }

      const consumed = await storage.consumeBonus(userId, 4, "interest", "호감 보내기", validatedData.toUserId);
      if (!consumed) {
        return res.status(400).json({ error: "보너스가 부족합니다" });
      }

      const interest = await storage.createInterest(validatedData);
      
      const sender = await storage.getUser(userId);
      if (sender) {
        await storage.createNotification({
          userId: validatedData.toUserId,
          type: "interest_received",
          title: "새로운 호감이 도착했어요!",
          message: `${sender.nickname || sender.name}님이 회원님에게 호감을 보냈습니다. 1 bonus로 카드를 열람해보세요!`,
          relatedId: interest.id,
        });
      }
      
      res.json(interest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid interest data", details: error.errors });
      }
      console.error("Create interest error:", error);
      res.status(500).json({ error: "Failed to send interest" });
    }
  });

  app.get("/api/interests/:fromUserId/:toUserId", async (req, res) => {
    try {
      const fromUserId = z.string().parse(req.params.fromUserId);
      const toUserId = z.string().parse(req.params.toUserId);
      
      const hasInterest = await storage.hasInterest(fromUserId, toUserId);
      res.json({ hasInterest });
    } catch (error) {
      console.error("Check interest error:", error);
      res.status(500).json({ error: "Failed to check interest" });
    }
  });

  app.get("/api/interests/received/unread-count", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const receivedInterests = await storage.getReceivedInterests(userId);
      const unreadCount = receivedInterests.filter(interest => !interest.viewedAt && !interest.refundedAt).length;
      res.json({ count: unreadCount });
    } catch (error) {
      console.error("Get unread interests count error:", error);
      res.status(500).json({ error: "Failed to get unread interests count" });
    }
  });

  app.get("/api/interests/received", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const receivedInterests = await storage.getReceivedInterests(userId);
      res.json(receivedInterests);
    } catch (error) {
      console.error("Get received interests error:", error);
      res.status(500).json({ error: "Failed to get received interests" });
    }
  });

  app.post("/api/interests/:interestId/view", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const interestId = z.string().parse(req.params.interestId);
      
      const interest = await storage.viewInterestCard(interestId, userId);
      if (!interest) {
        return res.status(400).json({ error: "호감 카드를 열람할 수 없습니다. bonus가 부족하거나 카드를 찾을 수 없습니다." });
      }
      
      res.json(interest);
    } catch (error) {
      console.error("View interest card error:", error);
      res.status(500).json({ error: "Failed to view interest card" });
    }
  });

  app.post("/api/interests/respond", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { interestId, action } = req.body;
      
      if (!interestId || !action) {
        return res.status(400).json({ error: "interestId and action are required" });
      }

      const receivedInterests = await storage.getReceivedInterests(userId);
      const interest = receivedInterests.find(i => i.id === interestId);
      
      if (!interest) {
        return res.status(404).json({ error: "호감 카드를 찾을 수 없습니다" });
      }

      if (!interest.viewedAt) {
        return res.status(400).json({ error: "먼저 호감 카드를 열람해주세요" });
      }

      if (action === "accept") {
        const conversation = await storage.getOrCreateConversation(interest.fromUserId, userId);
        res.json({ success: true, conversationId: conversation.id });
      } else if (action === "reject") {
        res.json({ success: true });
      } else {
        return res.status(400).json({ error: "Invalid action" });
      }
    } catch (error) {
      console.error("Interest response error:", error);
      res.status(500).json({ error: "Failed to respond to interest" });
    }
  });

  setInterval(async () => {
    try {
      await storage.refundUnviewedInterests();
    } catch (error) {
      console.error("Refund unviewed interests error:", error);
    }
  }, 60 * 60 * 1000);

  const httpServer = createServer(app);

  return httpServer;
}
