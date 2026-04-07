/**
 * components/admin/MovieForm.tsx
 * Reusable form for creating and editing movies.
 * Handles the dynamic showtimes list.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ShowtimeInput {
  _id?: string;
  time: string;
  availableSeats: number;
  price: number;
}

interface MovieFormProps {
  initialData?: {
    _id?: string;
    title: string;
    description: string;
    posterUrl: string;
    showtimes: ShowtimeInput[];
  };
}

export default function MovieForm({ initialData }: MovieFormProps) {
  const router = useRouter();
  const isEditing = !!initialData?._id;

  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [posterUrl, setPosterUrl] = useState(initialData?.posterUrl || "");
  const [showtimes, setShowtimes] = useState<ShowtimeInput[]>(initialData?.showtimes || []);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddShowtime = () => {
    setShowtimes([
      ...showtimes,
      { time: "", availableSeats: 60, price: 1500 }
    ]);
  };

  const handleUpdateShowtime = (index: number, field: keyof ShowtimeInput, value: string | number) => {
    const updated = [...showtimes];
    updated[index] = { ...updated[index], [field]: value };
    setShowtimes(updated);
  };

  const handleRemoveShowtime = (index: number) => {
    setShowtimes(showtimes.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Basic validation
    if (!title || !description || !posterUrl) {
      setError("Please fill out all movie details.");
      setLoading(false);
      return;
    }
    for (const st of showtimes) {
      if (!st.time || st.availableSeats < 0 || st.price < 0) {
        setError("Please provide valid showtime details (date/time, seats, price).");
        setLoading(false);
        return;
      }
    }

    const payload = { title, description, posterUrl, showtimes };
    const url = isEditing ? `/api/movies/${initialData._id}` : `/api/movies`;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to save movie.");
      }

      router.push("/admin/movies");
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError("An unknown error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card card-body">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label className="form-label">Movie Title</label>
        <input type="text" className="form-input" value={title} onChange={e => setTitle(e.target.value)} required />
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea className="form-textarea" value={description} onChange={e => setDescription(e.target.value)} required />
      </div>

      <div className="form-group">
        <label className="form-label">Poster Image URL</label>
        <input type="url" className="form-input" value={posterUrl} onChange={e => setPosterUrl(e.target.value)} placeholder="https://example.com/poster.jpg" required />
      </div>

      <hr style={{ border: "none", borderTop: "1px solid var(--color-border)", margin: "2rem 0" }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Showtimes</h3>
        <button type="button" onClick={handleAddShowtime} className="btn btn-ghost btn-sm">+ Add Showtime</button>
      </div>

      {showtimes.length === 0 ? (
        <p className="text-muted" style={{ fontSize: "0.9rem", fontStyle: "italic", marginBottom: "1rem" }}>No showtimes added yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
          {showtimes.map((st, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 100px 120px auto", gap: "1rem", alignItems: "end", background: "var(--color-surface-2)", padding: "1rem", borderRadius: "8px" }}>
              
              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Date & Time</label>
                {/* Use datetime-local. Convert incoming ISO string to local format for the input if needed, but for simplicity we rely on standard format YYYY-MM-DDTHH:mm */}
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={st.time ? new Date(st.time).toISOString().slice(0, 16) : ""}
                  onChange={e => handleUpdateShowtime(i, "time", new Date(e.target.value).toISOString())} 
                  required 
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Seats</label>
                <input type="number" min="1" className="form-input" value={st.availableSeats} onChange={e => handleUpdateShowtime(i, "availableSeats", parseInt(e.target.value))} required />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Price (LKR)</label>
                <input type="number" min="0" step="50" className="form-input" value={st.price} onChange={e => handleUpdateShowtime(i, "price", parseInt(e.target.value))} required />
              </div>

              <button type="button" onClick={() => handleRemoveShowtime(i)} className="btn btn-ghost btn-sm" style={{ padding: "0.75rem", height: "42px", color: "var(--color-error)" }} title="Remove">✕</button>
            </div>
          ))}
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: "100%", marginTop: "1rem" }}>
        {loading ? "Saving..." : isEditing ? "Update Movie" : "Create Movie"}
      </button>
    </form>
  );
}
