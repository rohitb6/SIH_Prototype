import bcrypt from "bcrypt";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import type { User } from "@shared/schema";
import dotenv from "dotenv";

dotenv.config();

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const isProduction = process.env.NODE_ENV === "production";

  let sessionStore;

  // Use database session store only if DATABASE_URL is available
  if (process.env.DATABASE_URL) {
    try {
      const pgStore = connectPg(session);
      sessionStore = new pgStore({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true, // Auto-create sessions table
        ttl: sessionTtl,
        tableName: "sessions",
      });
      console.log("[SESSION] Using PostgreSQL session store");
    } catch (error) {
      console.warn(
        "[SESSION] Failed to initialize PostgreSQL store, falling back to memory store:",
        error
      );
      sessionStore = undefined; // Fall back to MemoryStore
    }
  } else {
    console.log("[SESSION] DATABASE_URL not available, using memory store");
  }

  return session({
    name: "connect.sid",
    secret: process.env.SESSION_SECRET!,
    store: sessionStore, // undefined = MemoryStore fallback
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app: Express) {
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Passport Local Strategy for username/password authentication
  passport.use(
    new LocalStrategy(
      {
        usernameField: "username",
        passwordField: "password",
      },
      async (username: string, password: string, done) => {
        try {
          // Try to find user by username first, then by email
          console.log(username, "username");
          let user = await storage.getUserByUsername(username);
          console.log(user, "users");
          if (!user) {
            user = await storage.getUserByEmail(username);
          }

          if (!user) {
            return done(null, false, {
              message: "Invalid username or password",
            });
          }

          // const isValidPassword = await bcrypt.compare(password, user.password);
          if (password !== user.password) {
            return done(null, false, {
              message: "Invalid username or password",
            });
          }

          // if (!isValidPassword) {
          //   return done(null, false, { message: 'Invalid username or password' });
          // }

          if (!user.isActive) {
            return done(null, false, { message: "Account is deactivated" });
          }

          // Return user without password
          const { password: _, ...userWithoutPassword } = user;
          return done(null, userWithoutPassword);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      if (user) {
        const { password: _, ...userWithoutPassword } = user;
        done(null, userWithoutPassword);
      } else {
        done(null, false);
      }
    } catch (error) {
      done(error);
    }
  });

  // Authentication routes
  app.post("/api/auth/login", (req, res, next) => {
    console.log(req.body, "body");
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Authentication error" });
      }
      if (!user) {
        return res
          .status(401)
          .json({ message: info?.message || "Invalid credentials" });
      }

      // Regenerate session to prevent session fixation attacks
      req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ message: "Session error" });
        }

        req.logIn(user, (err) => {
          if (err) {
            return res.status(500).json({ message: "Login error" });
          }

          res.json({
            success: true,
            user: req.user,
            message: "Login successful",
          });
        });
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }

      // Destroy session completely
      req.session.destroy((err) => {
        if (err) {
          return res
            .status(500)
            .json({ message: "Session destruction failed" });
        }

        // Clear the session cookie
        res.clearCookie("connect.sid");
        res.json({ success: true, message: "Logout successful" });
      });
    });
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, email, password, firstName, lastName } = req.body;

      // Validate required fields
      if (!username || !email || !password || !firstName || !lastName) {
        return res.status(400).json({
          message: "All fields are required",
        });
      }

      // Check if user exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({
          message: "Username already exists",
        });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({
          message: "Email already exists",
        });
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user with default consumer role (security: prevent privilege escalation)
      const newUser = await storage.createUser({
        username,
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: "consumer", // Fixed to consumer role - only admins can elevate privileges
        isActive: true, // ✅ boolean fits (true/false)
        profileImageUrl: null, // ✅ required field
        organizationId: null, // ✅ required field
      });

      // Remove password from response
      const { password: _, ...userResponse } = newUser;
      res.status(201).json({
        success: true,
        user: userResponse,
        message: "Registration successful",
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });
}

// Middleware to check if user is authenticated
export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Middleware to check if user has required roles
export const requireRoles = (allowedRoles: string[]): RequestHandler => {
  return (req: any, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userRole = req.user?.role;
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: `Access denied. Required roles: ${allowedRoles.join(", ")}`,
      });
    }

    next();
  };
};

// Helper function to hash passwords (for manual user creation)
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}
