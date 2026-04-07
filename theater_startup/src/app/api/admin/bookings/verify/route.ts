/**
 * app/api/admin/bookings/verify/route.ts
 * POST /api/admin/bookings/verify
 * 
 * Verifies a ticket using its verification code.
 * Payload: { orderId: string, code: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { orderId, code } = await request.json();

    if (!orderId || !code) {
      return NextResponse.json({ message: "orderId and code are required" }, { status: 400 });
    }

    await connectDB();

    const booking = await Booking.findOne({ orderId }).populate("movieId", "title");

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    // Verify the code against the stored hash
    const isValid = await bcrypt.compare(code, booking.verificationCodeHash);

    if (!isValid) {
      return NextResponse.json({ message: "Invalid verification code" }, { status: 400 });
    }

    return NextResponse.json({
      message: "Ticket verified successfully",
      booking: {
        orderId: booking.orderId,
        userName: booking.userName,
        movieTitle: (booking.movieId as any)?.title || "Unknown Movie",
        seats: booking.seats,
        paymentStatus: booking.paymentStatus,
      }
    }, { status: 200 });

  } catch (error) {
    console.error("[POST /api/admin/bookings/verify]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
