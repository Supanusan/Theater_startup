/**
 * app/page.tsx
 * Home / Landing page — hero section + featured movies grid.
 * Server component: fetches movies directly.
 */

import Link from "next/link";
import { connectDB } from "@/lib/db";
import Movie from "@/models/Movie";
import MovieCard from "@/components/MovieCard";

async function getMovies() {
  await connectDB();
  const movies = await Movie.find({}).sort({ createdAt: -1 }).limit(8).lean();
  return JSON.parse(JSON.stringify(movies)); // serialize ObjectIds
}

export default async function HomePage() {
  const movies = await getMovies();

  return (
    <>
      {/* ── Hero Section ─────────────────────────────────────────────── */}
      <section className="hero">
        <h1 className="hero-title">
          Book Your <span className="hero-accent">Cinema</span> Experience
        </h1>
        <p className="hero-subtitle">
          Browse the latest movies, pick your seats, and pay securely in seconds.
        </p>
        <Link href="/movies" className="btn btn-primary btn-lg" id="hero-browse-btn">
          Browse All Movies
        </Link>
      </section>

      {/* ── Featured Movies ───────────────────────────────────────────── */}
      <section className="container">
        <div className="page-header">
          <h2 className="section-title">Now Showing</h2>
          <Link href="/movies" className="btn btn-ghost btn-sm">
            View All →
          </Link>
        </div>

        {movies.length === 0 ? (
          <p className="text-muted text-center" style={{ padding: "3rem 0" }}>
            No movies available yet. Check back soon!
          </p>
        ) : (
          <div className="movies-grid">
            {movies.map((movie: Parameters<typeof MovieCard>[0]["movie"]) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
