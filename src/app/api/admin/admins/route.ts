/**
 * app/api/admin/admins/route.ts
 * API for administrative user management (listing and creating admins).
 */

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

/**
 * GET /api/admin/admins
 * Lists all users with the "admin" role.
 */
export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // List users using the admin plugin's API
    // Note: BetterAuth admin plugin provides listUsers
    const users = await auth.api.listUsers({
      headers: await headers(),
      query: {
        limit: 100,
      },
    });

    // Filter for admins only
    const admins = users.users.filter((user) => (user as { role?: string }).role === "admin");

    return NextResponse.json({ admins });
  } catch (error) {
    console.error("[GET /api/admin/admins]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/admins
 * Creates a new admin user.
 */
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Create user using the admin plugin's API
    const user = await auth.api.createUser({
      headers: await headers(),
      body: {
        name,
        email,
        password,
        role: "admin",
      },
    });

    // Don't return the full user object if it contains sensitive data
    return NextResponse.json({ 
      message: "Admin created successfully",
      user: {
        id: user.user.id,
        name: user.user.name,
        email: user.user.email,
        role: user.user.role,
      }
    });

  } catch (error: unknown) {
    console.error("[POST /api/admin/admins]", error);
    
    // BetterAuth errors often have a message
    const errorMessage = error instanceof Error ? error.message : "Failed to create admin";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
