/**
 * app/(admin)/admin/movies/new/page.jsx
 * Admin create new movie page.
 */

import MovieForm from "@/components/admin/MovieForm";

export default function NewMoviePage() {
  return (
    <div className="container" style={{ maxWidth: "800px" }}>
      <div className="page-header">
        <h1 className="section-title" style={{ marginBottom: 0 }}>Add New Movie</h1>
      </div>
      <MovieForm />
    </div>
  );
}
