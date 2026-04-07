/**
 * app/api/movies/[id]/seats/route.ts
 * GET /api/movies/:id/seats?showtimeId=...
 *
 * Fetches all booked seats for a specific movie and showtime.
 * Returns an array of seat numbers that are currently "pending" or "paid".
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import mongoose from "mongoose";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const showtimeId = searchParams.get("showtimeId");

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(showtimeId)) {
      return NextResponse.json({ message: "Invalid movie or showtime ID" }, { status: 400 });
    }

    await connectDB();

    // Find all bookings for this movie + showtime that are pending or paid
    const bookings = await Booking.find({
      movieId: id,
      showtimeId,
      paymentStatus: { $in: ["pending", "paid"] },
    })
      .select("seats")
      .lean();

    // Flatten the array of seat arrays into a single array
    const bookedSeats = bookings.flatMap((b) => b.seats);

    return NextResponse.json({ bookedSeats }, { status: 200 });
  } catch (error) {
    console.error(`[GET /api/movies/:id/seats]`, error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
