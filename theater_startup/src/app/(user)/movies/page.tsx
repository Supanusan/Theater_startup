/**
 * app/(user)/movies/page.tsx
 * Browse all movies — server component with search by title.
 */

import { connectDB } from "@/lib/db";
import Movie from "@/models/Movie";
import MovieCard from "@/components/MovieCard";

async function getMovies(query?: string) {
  await connectDB();
  const filter = query
    ? { title: { $regex: query, $options: "i" } }
    : {};
  const movies = await Movie.find(filter).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(movies));
}

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const movies = await getMovies(q);

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="section-title">🎬 Now Showing</h1>
        {/* Search form */}
        <form method="GET" id="movie-search-form">
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search movies…"
              className="form-input"
              style={{ maxWidth: "240px" }}
              id="movie-search-input"
            />
            <button type="submit" className="btn btn-ghost btn-sm" id="movie-search-submit">
              Search
            </button>
          </div>
        </form>
      </div>

      {movies.length === 0 ? (
        <p className="text-muted text-center" style={{ padding: "3rem 0" }}>
          {q ? `No movies matching "${q}"` : "No movies available yet."}
        </p>
      ) : (
        <div className="movies-grid">
          {movies.map((movie: Parameters<typeof MovieCard>[0]["movie"]) => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
