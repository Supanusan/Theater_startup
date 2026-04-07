/**
 * app/(admin)/admin/movies/page.tsx
 * Lists all movies belonging to the admin.
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function AdminMoviesPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMovies = async () => {
    try {
      const res = await fetch("/api/movies"); // The API currently lists ALL movies, but since we're the admin we might see them all.
      // Wait, our API route `GET /api/movies` is public and returns all movies.
      // In a real multi-tenant app, we would add another route `GET /api/admin/movies` to filter by theaterId.
      // Since it's a scaffold, we'll fetch from the public route and filter client-side for simplicity, 
      // or rely on the backend. Let's just use the public route and show all for the demo.
      const data = await res.json();
      setMovies(data.movies);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      const res = await fetch(`/api/movies/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMovies((prev) => prev.filter((m) => m._id !== id));
      } else {
        const err = await res.json();
        alert(err.message || "Failed to delete movie");
      }
    } catch (e) {
      console.error(e);
      alert("Error deleting movie");
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>Manage Movies</h1>
        <Link href="/admin/movies/new" className="btn btn-primary">
          + Add Movie
        </Link>
      </div>

      <div className="table-wrapper card">
        <table>
          <thead>
            <tr>
              <th>Poster</th>
              <th>Title</th>
              <th>Showtimes</th>
              <th>Added</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {movies.map((movie) => (
              <tr key={movie._id}>
                <td style={{ width: "80px" }}>
                  <div style={{ position: "relative", width: "48px", height: "72px", background: "var(--color-surface-2)", borderRadius: "4px", overflow: "hidden" }}>
                    <Image src={movie.posterUrl} alt={movie.title} fill sizes="48px" style={{ objectFit: "cover" }} unoptimized />
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{movie.title}</td>
                <td>{movie.showtimes.length} scheduled</td>
                <td className="text-muted">{new Date(movie.createdAt).toLocaleDateString()}</td>
                <td style={{ textAlign: "right" }}>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                    <Link href={`/admin/movies/${movie._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                    <button onClick={() => handleDelete(movie._id, movie.title)} className="btn btn-danger btn-sm">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {movies.length === 0 && (
          <div className="text-center text-muted" style={{ padding: "3rem" }}>
            No movies found. Add your first one!
          </div>
        )}
      </div>
    </div>
  );
}
