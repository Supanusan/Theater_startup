/**
 * lib/auth-client.ts
 * BetterAuth client helper for use in React client components.
 * Provides sign-in, sign-up, sign-out, and session hooks.
 */

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

// Destructure commonly used methods for convenience
export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
} = authClient;
