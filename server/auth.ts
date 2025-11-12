import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import type { User } from "@shared/schema";

export function setupAuth() {
  passport.use(
    new LocalStrategy(
      {
        usernameField: "phone",
        passwordField: "password",
      },
      async (phone, password, done) => {
        try {
          const user = await storage.getUserByPhone(phone);
          
          if (!user) {
            return done(null, false, { message: "전화번호 또는 비밀번호가 올바르지 않습니다." });
          }

          const isValidPassword = await bcrypt.compare(password, user.password);
          
          if (!isValidPassword) {
            return done(null, false, { message: "전화번호 또는 비밀번호가 올바르지 않습니다." });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user: Express.User, done) => {
    done(null, (user as User).id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

export function isAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: "인증이 필요합니다" });
}
