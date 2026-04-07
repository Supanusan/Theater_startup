/**
 * app/(admin)/admin/page.tsx
 * Admin dashboard landing page.
 */

import { connectDB } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
import Movie from "@/models/Movie";
import Booking from "@/models/Booking";

export default async function AdminDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null; // handled by middleware, but TS needs this

  await connectDB();

  // Basic stats for this admin
  const moviesCount = await Movie.countDocuments({ theaterId: session.user.id });
  
  const myMovies = await Movie.find({ theaterId: session.user.id }, "_id").lean();
  const myMovieIds = myMovies.map(m => m._id);

  const bookingsCount = await Booking.countDocuments({ movieId: { $in: myMovieIds } });
  
  // Aggregate total revenue for paid bookings
  const revenueData = await Booking.aggregate([
    { $match: { movieId: { $in: myMovieIds }, paymentStatus: "paid" } },
    { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
  ]);
  const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>Theater Admin Dashboard</h1>
        <div style={{ display: "flex", gap: "1rem" }}>
          <Link href="/admin/movies/new" className="btn btn-primary">
            + New Movie
          </Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
        <div className="card card-body">
          <h3 className="text-muted" style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>Total Revenue</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--color-gold)", lineHeight: 1 }}>
            LKR {totalRevenue.toLocaleString()}
          </div>
        </div>
        
        <div className="card card-body">
          <h3 className="text-muted" style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>Active Movies</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>
            {moviesCount}
          </div>
          <Link href="/admin/movies" className="text-gold" style={{ fontSize: "0.85rem", marginTop: "1rem", display: "inline-block" }}>Manage movies &rarr;</Link>
        </div>

        <div className="card card-body">
          <h3 className="text-muted" style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>Total Bookings</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>
            {bookingsCount}
          </div>
          <Link href="/admin/bookings" className="text-gold" style={{ fontSize: "0.85rem", marginTop: "1rem", display: "inline-block" }}>View all bookings &rarr;</Link>
        </div>

        <div className="card card-body">
          <h3 className="text-muted" style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>Sales Reports</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>📊</div>
          <Link href="/admin/reports" className="text-gold" style={{ fontSize: "0.85rem", marginTop: "1rem", display: "inline-block" }}>View reports &rarr;</Link>
        </div>

        <div className="card card-body">
          <h3 className="text-muted" style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "0.5rem" }}>Administrators</h3>
          <div style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>👤</div>
          <Link href="/admin/admins" className="text-gold" style={{ fontSize: "0.85rem", marginTop: "1rem", display: "inline-block" }}>Manage admins &rarr;</Link>
        </div>
      </div>
    </div>
  );
}
