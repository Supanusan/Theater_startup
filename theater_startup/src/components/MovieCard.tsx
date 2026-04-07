/**
 * components/MovieCard.tsx
 * Displays a movie poster, title, and price range with a "Book Now" link.
 */

import Link from "next/link";
import Image from "next/image";

interface Showtime {
  _id: string;
  time: string;
  availableSeats: number;
  price: number;
}

interface MovieCardProps {
  movie: {
    _id: string;
    title: string;
    description: string;
    posterUrl: string;
    showtimes: Showtime[];
  };
}

export default function MovieCard({ movie }: MovieCardProps) {
  const minPrice = movie.showtimes.length
    ? Math.min(...movie.showtimes.map((s) => s.price))
    : null;

  return (
    <article className="card" id={`movie-card-${movie._id}`}>
      {/* Poster */}
      <div style={{ position: "relative", aspectRatio: "2/3", overflow: "hidden" }}>
        <Image
          src={movie.posterUrl}
          alt={`${movie.title} poster`}
          fill
          sizes="(max-width: 768px) 50vw, 220px"
          style={{ objectFit: "cover" }}
          unoptimized // allow external URLs without next/image config
        />
      </div>

      {/* Body */}
      <div className="movie-card-body">
        <h3 className="movie-title">{movie.title}</h3>
        <p className="movie-meta">
          {movie.showtimes.length} showtime{movie.showtimes.length !== 1 ? "s" : ""}
          {minPrice !== null && (
            <span style={{ marginLeft: "0.5rem" }}>
              · from <span className="text-gold">LKR {minPrice.toLocaleString()}</span>
            </span>
          )}
        </p>
        <Link
          href={`/movies/${movie._id}`}
          className="btn btn-primary btn-sm"
          style={{ marginTop: "0.75rem", width: "100%" }}
          id={`book-btn-${movie._id}`}
        >
          Book Now
        </Link>
      </div>
    </article>
  );
}
