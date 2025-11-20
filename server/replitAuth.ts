import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import { storage } from "./storage";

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
    // Create new user for Replit Auth via storage layer
    user = await storage.createUserWithId(userId, {
      username: claims["email"]?.split("@")[0] || `user_${userId.substring(0, 8)}`,
      phone: "", // Not required for Replit Auth users
      password: "", // No password for OAuth users
      gender: "male", // Will be set during profile setup
      birthDate: new Date().toISOString().split("T")[0],
      name: `${claims["first_name"] || ""} ${claims["last_name"] || ""}`.trim() || "사용자",
      height: 170,
      location: "서울",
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
    } as any);
  } else {
    // Update existing user's OAuth info
    await storage.upsertUser({
      id: userId,
      email: claims["email"],
      firstName: claims["first_name"],
      lastName: claims["last_name"],
      profileImageUrl: claims["profile_image_url"],
    });
    // Refresh user data
    user = await storage.getUser(userId);
  }
  
  return user;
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
      
      // Add OAuth-specific fields to user object
      (user as any).replitAuth = true;
      (user as any).access_token = tokens.access_token;
      (user as any).refresh_token = tokens.refresh_token;
      (user as any).expires_at = claims?.exp;
      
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
  if (!user.replitAuth || !user.expires_at) {
    // Not a Replit Auth user, let it pass (legacy auth will handle)
    return next();
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  // Token expired, try to refresh
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    user.access_token = tokenResponse.access_token;
    user.refresh_token = tokenResponse.refresh_token;
    user.expires_at = tokenResponse.claims()?.exp;
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
