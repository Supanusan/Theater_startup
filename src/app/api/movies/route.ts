/**
 * app/api/movies/route.ts
 * GET  /api/movies  — List all movies (public)
 * POST /api/movies  — Create a new movie (admin only)
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Movie from "@/models/Movie";
import { headers } from "next/headers";

// ── GET /api/movies ─────────────────────────────────────────────────────────
export async function GET() {
  try {
    await connectDB();
    const movies = await Movie.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ movies }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/movies]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// ── POST /api/movies ────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // Verify admin session
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (session.user?.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, posterUrl, showtimes } = body;

    if (!title || !description || !posterUrl) {
      return NextResponse.json(
        { message: "title, description, and posterUrl are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const movie = await Movie.create({
      title,
      description,
      posterUrl,
      showtimes: showtimes || [],
      theaterId: session.user.id,
    });

    return NextResponse.json({ movie }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/movies]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
