/**
 * app/(admin)/admin/bookings/page.tsx
 * Admin view to list all bookings across all their movies.
 */

"use client";

import { useEffect, useState } from "react";

export default function AdminBookingsPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const res = await fetch("/api/admin/bookings");
        const data = await res.json();
        if (res.ok) {
          setBookings(data.bookings);
        } else {
          console.error(data.message);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
  }, []);

  if (loading) return <div className="spinner" />;

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>All Bookings</h1>
      </div>

      <div className="table-wrapper card card-body">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Movie & Showtime</th>
              <th>Seats</th>
              <th>Total (LKR)</th>
              <th>Status</th>
              <th>Date Booked</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td style={{ fontSize: "0.85rem", fontFamily: "monospace" }}>{booking.orderId}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{booking.userName}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>{booking.userEmail}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{booking.movieId?.title || "Unknown Movie"}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    {new Date(booking.showtimeTime).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                  </div>
                </td>
                <td style={{ fontWeight: 500, letterSpacing: "1px" }}>
                  {booking.seats.sort((a: number, b: number) => a - b).join(", ")}
                </td>
                <td>{booking.totalPrice.toLocaleString()}</td>
                <td>
                  <span className={`badge badge-${booking.paymentStatus}`}>
                    {booking.paymentStatus}
                  </span>
                </td>
                <td style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                  {new Date(booking.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length === 0 && (
          <div className="text-center text-muted" style={{ padding: "3rem" }}>
            No bookings found.
          </div>
        )}
      </div>
    </div>
  );
}
