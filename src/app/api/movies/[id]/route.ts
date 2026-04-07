/**
 * app/api/movies/[id]/route.ts
 * GET    /api/movies/:id  — Get single movie (public)
 * PUT    /api/movies/:id  — Update movie (admin only)
 * DELETE /api/movies/:id  — Delete movie (admin only)
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Movie from "@/models/Movie";
import { headers } from "next/headers";
import mongoose from "mongoose";

type Params = { params: Promise<{ id: string }> };

// ── GET /api/movies/:id ──────────────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Invalid movie ID" }, { status: 400 });
    }

    await connectDB();
    const movie = await Movie.findById(id).lean();

    if (!movie) {
      return NextResponse.json({ message: "Movie not found" }, { status: 404 });
    }
    return NextResponse.json({ movie }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/movies/:id]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// ── PUT /api/movies/:id ──────────────────────────────────────────────────────
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (session.user?.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Invalid movie ID" }, { status: 400 });
    }

    const body = await request.json();
    await connectDB();

    // Only allow updating movies owned by this admin
    const movie = await Movie.findOneAndUpdate(
      { _id: id, theaterId: session.user.id },
      { $set: body },
      { returnDocument: 'after', runValidators: true }
    );

    if (!movie) {
      return NextResponse.json(
        { message: "Movie not found or access denied" },
        { status: 404 }
      );
    }
    return NextResponse.json({ movie }, { status: 200 });
  } catch (error) {
    console.error("[PUT /api/movies/:id]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// ── DELETE /api/movies/:id ───────────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (session.user?.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Invalid movie ID" }, { status: 400 });
    }

    await connectDB();
    const movie = await Movie.findOneAndDelete({ _id: id, theaterId: session.user.id });

    if (!movie) {
      return NextResponse.json(
        { message: "Movie not found or access denied" },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: "Movie deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("[DELETE /api/movies/:id]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
