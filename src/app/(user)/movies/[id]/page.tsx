/**
 * app/(user)/movies/[id]/page.tsx
 * Movie detail page — shows poster, description, and showtime selection.
 * The user selects a showtime and is taken to the booking/seat selection page.
 */

import { notFound } from "next/navigation";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Movie from "@/models/Movie";
import ShowtimeSelector from "./_ShowtimeSelector";

async function getMovie(id: string) {
  const { default: mongoose } = await import("mongoose");
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const movie = await Movie.findById(id).lean();
  return movie ? JSON.parse(JSON.stringify(movie)) : null;
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = await getMovie(id);
  if (!movie) notFound();

  return (
    <div className="container" style={{ maxWidth: "900px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "220px 1fr",
          gap: "2rem",
          alignItems: "flex-start",
        }}
      >
        {/* Poster */}
        <div style={{ position: "relative", aspectRatio: "2/3", borderRadius: "12px", overflow: "hidden", flexShrink: 0 }}>
          <Image
            src={movie.posterUrl}
            alt={movie.title}
            fill
            sizes="220px"
            style={{ objectFit: "cover" }}
            unoptimized
          />
        </div>

        {/* Details */}
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
            {movie.title}
          </h1>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem", lineHeight: 1.7 }}>
            {movie.description}
          </p>

          {/* Showtime selector — client component for interactivity */}
          <ShowtimeSelector movieId={movie._id} showtimes={movie.showtimes} />
        </div>
      </div>
    </div>
  );
}
