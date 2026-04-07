/**
 * app/(user)/my-bookings/page.tsx
 * Lists all bookings for the currently authenticated user.
 */

import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import Booking from "@/models/Booking";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

async function getUserBookings(userId: string) {
  await connectDB();
  const bookings = await Booking.find({ userId })
    .populate("movieId", "title posterUrl")
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(bookings));
}

export default async function MyBookingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const bookings = await getUserBookings(session.user.id);

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>🎟️ My Bookings</h1>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center" style={{ padding: "4rem 0" }}>
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🍿</div>
          <h2 style={{ marginBottom: "0.5rem" }}>No bookings yet</h2>
          <p className="text-muted" style={{ marginBottom: "2rem" }}>
            You haven&apos;t booked any tickets. Go find a movie to watch!
          </p>
          <Link href="/movies" className="btn btn-primary">Browse Movies</Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {bookings.map((booking: any) => (
            <div key={booking._id} className="card card-body" style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: "250px" }}>
                <div className="text-muted" style={{ fontSize: "0.8rem", marginBottom: "0.25rem", letterSpacing: "1px", textTransform: "uppercase" }}>
                  Order {booking.orderId}
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.25rem" }}>
                  {booking.movieId.title}
                </h3>
                <div style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginBottom: "0.5rem" }}>
                  {new Date(booking.showtimeTime).toLocaleString([], { dateStyle: "long", timeStyle: "short" })}
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span className={`badge badge-${booking.paymentStatus}`}>
                    {booking.paymentStatus === "paid" ? "Paid" : booking.paymentStatus === "pending" ? "Pending" : "Failed"}
                  </span>
                  <span style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                    LKR {booking.totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
              
              <div style={{ textAlign: "right", padding: "1rem", background: "var(--color-surface-2)", borderRadius: "8px", minWidth: "150px" }}>
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                  Seats ({booking.seats.length})
                </div>
                <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--color-gold)", letterSpacing: "2px" }}>
                  {booking.seats.sort((a: number, b: number) => a - b).join(", ")}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
