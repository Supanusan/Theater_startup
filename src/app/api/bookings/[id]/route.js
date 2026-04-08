/**
 * app/api/bookings/[id]/route.js
 * GET /api/bookings/:id — Fetch a specific booking
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";
import mongoose from "mongoose";

export async function GET(_req, { params }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Invalid booking ID" }, { status: 400 });
    }

    await connectDB();
    const booking = await Booking.findById(id).populate("movieId", "title posterUrl").lean();

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    // Only the booking owner or an admin can view it
    const isAdmin = session.user?.role === "admin";
    if (booking.userId !== session.user.id && !isAdmin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/bookings/:id]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
