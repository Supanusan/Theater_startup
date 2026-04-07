/**
 * app/api/admin/bookings/route.ts
 * GET /api/admin/bookings — List all bookings for the admin's movies
 * Admin only.
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import Movie from "@/models/Movie";
import { headers } from "next/headers";

export async function GET(_req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (session.user?.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    // Find all movies owned by this admin
    const adminMovies = await Movie.find({ theaterId: session.user.id }, "_id").lean();
    const movieIds = adminMovies.map((m) => m._id);

    // Fetch all bookings for those movies
    const bookings = await Booking.find({ movieId: { $in: movieIds } })
      .populate("movieId", "title")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ bookings }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/admin/bookings]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
