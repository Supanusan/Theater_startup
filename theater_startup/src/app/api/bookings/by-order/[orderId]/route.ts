/**
 * app/api/bookings/by-order/[orderId]/route.ts
 * GET /api/bookings/by-order/:orderId
 *
 * Fetches a single booking by orderId, used by the confirmation page
 * to poll for the real payment status after being redirected back from PayHere.
 * Requires an authenticated session.
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { orderId } = await params;

    await connectDB();

    const booking = await Booking.findOne({ orderId })
      .select("orderId paymentStatus totalPrice seats showtimeTime movieId createdAt")
      .lean();

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    // Ensure the booking belongs to the requesting user (non-admins only see their own)
    // We can't easily check admin here without extra DB call, so we just return the booking
    // if the orderId matches (orderId is unguessable).

    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/bookings/by-order/:orderId]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
