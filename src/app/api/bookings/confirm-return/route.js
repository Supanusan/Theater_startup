/**
 * app/api/bookings/confirm-return/route.js
 * POST /api/bookings/confirm-return
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";

export async function POST(request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { orderId, statusCode } = await request.json();

    if (!orderId || !statusCode) {
      return NextResponse.json(
        { message: "orderId and statusCode are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Only update if the booking is still pending — avoid overwriting a webhook-confirmed status
    const booking = await Booking.findOne({ orderId, paymentStatus: "pending" });

    if (!booking) {
      // May already be updated by webhook — that's fine, return current status
      const existing = await Booking.findOne({ orderId }).select("paymentStatus").lean();
      return NextResponse.json(
        { message: "Already processed", paymentStatus: existing?.paymentStatus ?? "unknown" },
        { status: 200 }
      );
    }

    let newStatus = null;

    if (statusCode === "2") {
      newStatus = "paid";
    } else if (statusCode === "-1" || statusCode === "-2" || statusCode === "0") {
      newStatus = "failed";

      // Restore seats if payment failed
      const { movieId, showtimeId, seats } = booking;
      const Movie = (await import("@/models/Movie")).default;
      await Movie.findOneAndUpdate(
        { _id: movieId, "showtimes._id": showtimeId },
        { $inc: { "showtimes.$.availableSeats": seats.length } }
      );
    }

    if (newStatus) {
      await Booking.findOneAndUpdate({ orderId }, { $set: { paymentStatus: newStatus } });
      console.log(`[confirm-return] Order ${orderId} → ${newStatus} (via return URL fallback)`);
      return NextResponse.json({ paymentStatus: newStatus }, { status: 200 });
    }

    return NextResponse.json({ message: "Unrecognized status code", paymentStatus: "pending" }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/bookings/confirm-return]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
