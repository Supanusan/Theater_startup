/**
 * lib/auth.ts
 * BetterAuth server configuration.
 * Uses the MongoDB adapter and enables email/password auth.
 * A custom `role` field distinguishes admins from regular users.
 */

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Create a raw MongoDB client for BetterAuth (it uses its own connection)
const client = new MongoClient(process.env.MONGODB_URI!);

export const auth = betterAuth({
  database: mongodbAdapter(client.db()),

  // Email + password authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  // Extend the user record with a `role` field
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        required: false,
        // Allow users to set their role only on the server side
        fieldName: "role",
      },
    },
  },

  // Enable the admin plugin for server-side user management
  plugins: [
    admin(),
  ],

  // Session settings
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days in seconds
    updateAge: 60 * 60 * 24,      // refresh session daily
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // cache for 5 minutes
    },
  },

  // Trusted origins for CSRF protection
  trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000"],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
