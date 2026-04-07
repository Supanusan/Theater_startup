/**
 * app/api/admin/reports/route.ts
 * GET /api/admin/reports
 *
 * Query params:
 *   type=daily&date=2026-04-05       → bookings for that calendar day
 *   type=monthly&year=2026&month=4   → bookings for that month
 *
 * Only returns PAID bookings for revenue calculations.
 * Requires admin session.
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "daily" | "monthly"

    await connectDB();

    let startDate: Date;
    let endDate: Date;
    let label: string;

    if (type === "daily") {
      const dateStr = searchParams.get("date"); // e.g. "2026-04-05"
      if (!dateStr) {
        return NextResponse.json({ message: "date param required for daily report" }, { status: 400 });
      }
      // Parse as UTC midnight
      startDate = new Date(`${dateStr}T00:00:00.000Z`);
      endDate   = new Date(`${dateStr}T23:59:59.999Z`);
      label = new Date(startDate).toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
      });
    } else if (type === "monthly") {
      const year  = parseInt(searchParams.get("year")  ?? "", 10);
      const month = parseInt(searchParams.get("month") ?? "", 10); // 1-based
      if (!year || !month || month < 1 || month > 12) {
        return NextResponse.json({ message: "year and month params required" }, { status: 400 });
      }
      startDate = new Date(Date.UTC(year, month - 1, 1));
      endDate   = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999)); // last day of month
      label = new Date(startDate).toLocaleDateString("en-US", {
        year: "numeric", month: "long", timeZone: "UTC",
      });
    } else {
      return NextResponse.json({ message: "type must be 'daily' or 'monthly'" }, { status: 400 });
    }

    const bookings = await Booking.find({
      paymentStatus: "paid",
      createdAt: { $gte: startDate, $lte: endDate },
    })
      .populate("movieId", "title")
      .sort({ createdAt: -1 })
      .lean();

    const totalTickets = bookings.reduce((sum, b) => sum + b.seats.length, 0);
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

    return NextResponse.json(
      {
        label,
        type,
        startDate,
        endDate,
        summary: {
          totalBookings: bookings.length,
          totalTickets,
          totalRevenue,
        },
        bookings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/admin/reports]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
