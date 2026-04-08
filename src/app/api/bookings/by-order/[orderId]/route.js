/**
 * app/api/bookings/by-order/[orderId]/route.js
 * GET /api/bookings/by-order/:orderId
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";

export async function GET(_request, { params }) {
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

    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/bookings/by-order/:orderId]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
