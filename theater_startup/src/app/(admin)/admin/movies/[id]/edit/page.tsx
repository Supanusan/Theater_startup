/**
 * app/(admin)/admin/movies/[id]/edit/page.tsx
 * Admin edit movie page.
 */

import MovieForm from "@/components/admin/MovieForm";
import { connectDB } from "@/lib/db";
import Movie from "@/models/Movie";
import { notFound } from "next/navigation";
import mongoose from "mongoose";

async function getMovie(id: string) {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const movie = await Movie.findById(id).lean();
  return movie ? JSON.parse(JSON.stringify(movie)) : null;
}

export default async function EditMoviePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const movie = await getMovie(id);

  if (!movie) {
    notFound();
  }

  return (
    <div className="container" style={{ maxWidth: "800px" }}>
      <div className="page-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>Edit Movie: {movie.title}</h1>
      </div>
      <MovieForm initialData={movie} />
    </div>
  );
}
