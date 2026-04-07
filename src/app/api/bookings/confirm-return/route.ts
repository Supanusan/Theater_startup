/**
 * app/api/bookings/confirm-return/route.ts
 * POST /api/bookings/confirm-return
 *
 * CLIENT-SIDE FALLBACK for local development.
 *
 * When running on localhost, PayHere cannot reach /api/payhere/notify.
 * After payment, PayHere redirects to the return_url with status_code in the URL.
 * This endpoint allows the confirmation page to pass that status_code to the server
 * so the booking can be updated without requiring the webhook.
 *
 * Security:
 * - Requires authenticated session
 * - Only transitions pending → paid (status_code "2") or pending → failed
 * - orderId is a cryptographically random, unguessable string
 * - In production, the webhook (/api/payhere/notify) handles this with full MD5 signature verification
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";

export async function POST(request: NextRequest) {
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

    let newStatus: "paid" | "failed" | null = null;

    if (statusCode === "2") {
      newStatus = "paid";
    } else if (statusCode === "-1" || statusCode === "-2" || statusCode === "0") {
      newStatus = "failed";

      // Restore seats if payment failed
      const { movieId, showtimeId, seats } = booking;
      const { default: Movie } = await import("@/models/Movie");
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
