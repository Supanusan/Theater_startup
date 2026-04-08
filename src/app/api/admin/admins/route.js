/**
 * app/api/admin/admins/route.js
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
    const users = await auth.api.listUsers({
      headers: await headers(),
      query: {
        limit: 100,
      },
    });

    // Filter for admins only
    const admins = users.users.filter((user) => user.role === "admin");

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
export async function POST(request) {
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

    return NextResponse.json({ 
      message: "Admin created successfully",
      user: {
        id: user.user.id,
        name: user.user.name,
        email: user.user.email,
        role: user.user.role,
      }
    });

  } catch (error) {
    console.error("[POST /api/admin/admins]", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to create admin";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
