import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import { storage } from "./storage";
import { oauthTokenStore } from "./oauthTokenStore";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

async function upsertReplitUser(claims: any) {
  // Create or update user in app database
  const userId = claims["sub"];
  
  // Check if user exists
  let user = await storage.getUser(userId);
  
  if (!user) {
    // Create new user for Replit Auth via storage layer with validated data
    user = await storage.createUserWithId(userId, {
      username: claims["email"]?.split("@")[0] || `user_${userId.substring(0, 8)}`,
      phone: "", // Not required for Replit Auth users
      password: "", // No password for OAuth users
      gender: "male", // Will be set during profile setup
      birthDate: new Date().toISOString().split("T")[0],
      name: `${claims["first_name"] || ""} ${claims["last_name"] || ""}`.trim() || "사용자",
      height: 170,
      job: "",
      education: "",
      religion: "",
      drinking: "",
      smoking: "",
      mbti: "",
      interests: [],
      photos: claims["profile_image_url"] ? [claims["profile_image_url"]] : [],
      bio: "",
      email: claims["email"],
      firstName: claims["first_name"],
      lastName: claims["last_name"],
      profileImageUrl: claims["profile_image_url"],
      profileCompleted: false,
      bonus: 10, // Initial bonus for new users
      personalValues: [],
      relationshipValues: [],
    });
  }
  
  // Ensure user exists after creation
  if (!user) {
    throw new Error("Failed to create user");
  }
  
  // Update existing user's OAuth info
  await storage.upsertUser({
    id: userId,
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });
  
  // Refresh and return user data
  const finalUser = await storage.getUser(userId);
  if (!finalUser) {
    throw new Error("Failed to retrieve user after update");
  }
  
  return finalUser;
}

export async function setupAuth(app: Express) {
  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    try {
      const claims = tokens.claims();
      // Create/update user in app database and get full user object
      const user = await upsertReplitUser(claims);
      
      // Store OAuth tokens in server memory (not in session)
      oauthTokenStore.set(user.id, {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: claims?.exp,
      });
      
      // Add only a flag to user object (tokens stay server-side)
      (user as any).replitAuth = true;
      
      verified(null, user);
    } catch (error) {
      console.error("Replit Auth verify error:", error);
      verified(error as Error);
    }
  };

  // Keep track of registered strategies
  const registeredStrategies = new Set<string>();

  // Helper function to ensure strategy exists for a domain
  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;
    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify,
      );
      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  // Note: We don't set up serializeUser/deserializeUser here
  // They are already configured in server/auth.ts for the legacy system
  // Both auth systems will use the same serialization

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/matching",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    const user = req.user as any;
    
    // Clean up OAuth tokens from server-side store
    if (user?.id) {
      oauthTokenStore.delete(user.id);
    }
    
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Check if this is a Replit Auth user
  if (!user.replitAuth) {
    // Not a Replit Auth user, let it pass (legacy auth will handle)
    return next();
  }

  // Get OAuth tokens from server-side store
  const tokens = oauthTokenStore.get(user.id);
  if (!tokens) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (tokens.expires_at && now <= tokens.expires_at) {
    return next();
  }

  // Token expired, try to refresh
  if (!tokens.refresh_token) {
    oauthTokenStore.delete(user.id);
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, tokens.refresh_token);
    const claims = tokenResponse.claims();
    
    // Update tokens in server-side store
    oauthTokenStore.set(user.id, {
      access_token: tokenResponse.access_token,
      refresh_token: tokenResponse.refresh_token,
      expires_at: claims?.exp,
    });
    
    return next();
  } catch (error) {
    oauthTokenStore.delete(user.id);
    return res.status(401).json({ message: "Unauthorized" });
  }
};
