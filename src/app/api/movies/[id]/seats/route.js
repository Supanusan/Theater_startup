/**
 * app/api/movies/[id]/seats/route.js
 * GET /api/movies/:id/seats?showtimeId=...
 *
 * Fetches all booked seats for a specific movie and showtime.
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import mongoose from "mongoose";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const showtimeId = searchParams.get("showtimeId");

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(showtimeId)) {
      return NextResponse.json({ message: "Invalid movie or showtime ID" }, { status: 400 });
    }

    await connectDB();

    // 1. Find all bookings for this movie + showtime that are pending or paid
    const bookings = await Booking.find({
      movieId: id,
      showtimeId,
      paymentStatus: { $in: ["pending", "paid"] },
    })
      .select("seats")
      .lean();

    const bookedSeats = bookings.flatMap((b) => b.seats);

    // 2. Find admin-blocked seats from the Movie document
    const Movie = (await import("@/models/Movie")).default;
    const movie = await Movie.findById(id).select("showtimes").lean();
    const showtime = movie?.showtimes.find(st => st._id.toString() === showtimeId);
    const blockedAdminSeats = showtime?.blockedSeats || [];

    return NextResponse.json({ bookedSeats, blockedAdminSeats }, { status: 200 });
  } catch (error) {
    console.error(`[GET /api/movies/:id/seats]`, error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
