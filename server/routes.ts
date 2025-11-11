import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMatchActionSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";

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
  userId: z.string(),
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

const matchGenerateSchema = z.object({
  userId: z.string(),
});

const matchActionRequestSchema = z.object({
  userId: z.string(),
  targetUserId: z.string(),
  action: z.enum(["like", "pass"]),
});

const conversationCreateSchema = z.object({
  user1Id: z.string(),
  user2Id: z.string(),
});

const messageCreateSchema = insertMessageSchema;

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const existingPhone = await storage.getUserByPhone(validatedData.phone);
      if (existingPhone) {
        return res.status(400).json({ error: "Phone number already registered" });
      }

      const newUser = await storage.createUser({
        ...validatedData,
        profileCompleted: false,
      });

      res.json({ userId: newUser.id, user: newUser });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid registration data", details: error.errors });
      }
      console.error("Registration error:", error);
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  app.put("/api/profile", async (req, res) => {
    try {
      const validatedData = profileUpdateSchema.parse(req.body);
      const { userId, ...profileData } = validatedData;

      const updatedUser = await storage.updateUserProfile(userId, {
        ...profileData,
        profileCompleted: true,
      });

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid profile data", details: error.errors });
      }
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.post("/api/matches/generate", async (req, res) => {
    try {
      const validatedData = matchGenerateSchema.parse(req.body);
      const { userId } = validatedData;

      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const today = new Date().toISOString().split('T')[0];
      const existingMatches = await storage.getDailyMatches(userId, today);

      if (existingMatches.length >= 8) {
        return res.json({ message: "Matches already generated for today", matches: existingMatches });
      }

      const potentialMatches = await storage.getPotentialMatches(userId, user.gender, 8);
      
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

  app.get("/api/matches/today/:userId", async (req, res) => {
    try {
      const userId = z.string().parse(req.params.userId);

      const today = new Date().toISOString().split('T')[0];
      const currentHour = new Date().getHours();

      const allMatches = await storage.getDailyMatches(userId, today);

      if (allMatches.length === 0) {
        return res.json({ matches: [], availableSlots: [] });
      }

      // 데모 모드: 모든 슬롯 공개
      const availableSlots = [11, 14, 17, 20];

      const matchesWithUsers = await Promise.all(
        allMatches.map(async (match) => {
          const matchedUser = await storage.getUser(match.matchedUserId);
          const action = await storage.getMatchAction(userId, match.matchedUserId);
          
          const isRevealed = true; // 데모 모드: 항상 공개
          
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
        return res.status(400).json({ error: "Invalid user ID" });
      }
      console.error("Get matches error:", error);
      res.status(500).json({ error: "Failed to get matches" });
    }
  });

  app.post("/api/matches/action", async (req, res) => {
    try {
      const validatedData = matchActionRequestSchema.parse(req.body);
      const { userId, targetUserId, action } = validatedData;

      const existingAction = await storage.getMatchAction(userId, targetUserId);
      if (existingAction) {
        return res.status(400).json({ error: "Action already taken" });
      }

      const matchAction = await storage.createMatchAction({
        userId,
        targetUserId,
        action,
      });

      res.json(matchAction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid action data", details: error.errors });
      }
      console.error("Match action error:", error);
      res.status(500).json({ error: "Failed to save action" });
    }
  });

  app.get("/api/conversations", async (req, res) => {
    try {
      const userId = z.string().parse(req.query.userId);
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      console.error("Get conversations error:", error);
      res.status(500).json({ error: "Failed to get conversations" });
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

  app.post("/api/messages", async (req, res) => {
    try {
      const validatedData = messageCreateSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid message data", details: error.errors });
      }
      console.error("Create message error:", error);
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  app.put("/api/messages/read/:conversationId", async (req, res) => {
    try {
      const conversationId = z.string().parse(req.params.conversationId);
      const userId = z.string().parse(req.body.userId);
      
      await storage.markMessagesAsRead(conversationId, userId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request" });
      }
      console.error("Mark messages as read error:", error);
      res.status(500).json({ error: "Failed to mark messages as read" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
