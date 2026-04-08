/**
 * app/api/bookings/route.js
 * POST /api/bookings — Create a booking with atomic seat reservation
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Movie from "@/models/Movie";
import Booking from "@/models/Booking";
import { headers } from "next/headers";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    // Require authenticated user
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { movieId, showtimeId, seats } = body;

    // Basic validation
    if (!movieId || !showtimeId || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json(
        { message: "movieId, showtimeId, and seats[] are required" },
        { status: 400 }
      );
    }
    if (!mongoose.isValidObjectId(movieId) || !mongoose.isValidObjectId(showtimeId)) {
      return NextResponse.json({ message: "Invalid IDs" }, { status: 400 });
    }

    await connectDB();

    // ── Atomic seat reservation ──────────────────────────────────────────────
    const updatedMovie = await Movie.findOneAndUpdate(
      {
        _id: movieId,
        "showtimes._id": showtimeId,
        "showtimes.availableSeats": { $gte: seats.length }, // must have enough seats
      },
      {
        $inc: { "showtimes.$.availableSeats": -seats.length },
      },
      { returnDocument: 'after' }
    );

    if (!updatedMovie) {
      return NextResponse.json(
        { message: "Not enough seats available or showtime not found" },
        { status: 409 }
      );
    }

    // Step 2: Check for seat-number conflicts (prevent same seat booked twice)
    const showtime = updatedMovie.showtimes.find(
      (s) => s._id.toString() === showtimeId
    );

    const conflictingBooking = await Booking.findOne({
      movieId,
      showtimeId,
      paymentStatus: { $in: ["pending", "paid"] },
      seats: { $in: seats },
    });

    if (conflictingBooking) {
      // Roll back the seat decrement
      await Movie.findOneAndUpdate(
        { _id: movieId, "showtimes._id": showtimeId },
        { $inc: { "showtimes.$.availableSeats": seats.length } }
      );
      return NextResponse.json(
        { message: "One or more selected seats are already booked" },
        { status: 409 }
      );
    }

    // ── Create the booking ───────────────────────────────────────────────────
    const pricePerSeat = showtime?.price ?? 0;
    const totalPrice = pricePerSeat * seats.length;

    // Generate a unique order ID for PayHere
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Generate a 12-character verification code for ticket verification
    const verificationCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    const verificationCodeHash = await bcrypt.hash(verificationCode, 10);

    const booking = await Booking.create({
      userId: session.user.id,
      userName: session.user.name,
      userEmail: session.user.email,
      movieId,
      theaterId: updatedMovie.theaterId,
      showtimeId,
      showtimeTime: showtime?.time ?? "",
      seats,
      totalPrice,
      paymentStatus: "pending",
      orderId,
      verificationCode, // Store plain code for display in UI/Email
      verificationCodeHash, // Store hash for secure admin verification
    });

    return NextResponse.json({ booking, orderId, totalPrice }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/bookings]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
