/**
 * components/admin/MovieForm.jsx
 * Reusable form for creating and editing movies.
 * Handles the dynamic showtimes list.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SeatGrid from "@/components/SeatGrid";

export default function MovieForm({ initialData }) {
  const router = useRouter();
  const isEditing = !!initialData?._id;

  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [posterUrl, setPosterUrl] = useState(initialData?.posterUrl || "");
  const [showtimes, setShowtimes] = useState(initialData?.showtimes || []);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeSeatSelector, setActiveSeatSelector] = useState(null); // index of showtime being edited

  const handleAddShowtime = () => {
    setShowtimes([
      ...showtimes,
      { time: "", totalSeats: 60, availableSeats: 60, price: 1500 }
    ]);
  };

  const handleUpdateShowtime = (index, field, value) => {
    const updated = [...showtimes];
    updated[index] = { ...updated[index], [field]: value };
    
    // If we update blockedSeats, we should also update availableSeats
    if (field === "blockedSeats") {
      const prevBlockedCount = showtimes[index].blockedSeats?.length || 0;
      const newBlockedCount = value.length;
      const diff = newBlockedCount - prevBlockedCount;
      updated[index].availableSeats = Math.max(0, (updated[index].availableSeats || 0) - diff);
    }
    
    setShowtimes(updated);
  };

  const handleRemoveShowtime = (index) => {
    setShowtimes(showtimes.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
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
      if (!st.time || st.totalSeats < 1 || st.availableSeats < 0 || st.price < 0) {
        setError("Please provide valid showtime details (date/time, total seats, price).");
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
    } catch (err) {
      setError(err.message || "An unknown error occurred.");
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
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 100px 100px 120px auto", gap: "1rem", alignItems: "end", background: "var(--color-surface-2)", padding: "1rem", borderRadius: "8px" }}>
              
              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Date & Time</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={st.time ? new Date(st.time).toISOString().slice(0, 16) : ""}
                  onChange={e => handleUpdateShowtime(i, "time", new Date(e.target.value).toISOString())} 
                  required 
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Total Seats</label>
                <input 
                  type="number" 
                  min="1" 
                  className="form-input" 
                  value={st.totalSeats || 60} 
                  onChange={e => {
                    const val = parseInt(e.target.value);
                    const updated = [...showtimes];
                    // If it's a new showtime (or we want to reset), sync available seats too
                    const prevTotal = updated[i].totalSeats || 60;
                    updated[i].totalSeats = val;
                    // Adjust available seats by the difference
                    updated[i].availableSeats = (updated[i].availableSeats || 0) + (val - prevTotal);
                    if (updated[i].availableSeats < 0) updated[i].availableSeats = 0;
                    setShowtimes(updated);
                  }} 
                  required 
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Available</label>
                <input type="number" min="0" className="form-input" value={st.availableSeats} readOnly style={{ opacity: 0.7, cursor: "not-allowed" }} />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: "0.75rem" }}>Price (LKR)</label>
                <input type="number" min="0" step="50" className="form-input" value={st.price} onChange={e => handleUpdateShowtime(i, "price", parseInt(e.target.value))} required />
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="button" onClick={() => setActiveSeatSelector(i)} className="btn btn-ghost btn-sm" style={{ padding: "0.75rem", height: "42px" }}>
                  🪑 Block ({st.blockedSeats?.length || 0})
                </button>
                <button type="button" onClick={() => handleRemoveShowtime(i)} className="btn btn-ghost btn-sm" style={{ padding: "0.75rem", height: "42px", color: "var(--color-error)" }} title="Remove">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Seat Selector Modal */}
      {activeSeatSelector !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
          <div className="card" style={{ maxWidth: "600px", width: "100%", maxHeight: "90vh", overflowY: "auto", position: "relative" }}>
            <div className="card-body">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1.5rem" }}>
                <h3 className="section-title" style={{ marginBottom: 0 }}>Block Seats</h3>
                <p className="text-muted" style={{ fontSize: "0.9rem" }}>{showtimes[activeSeatSelector].time ? new Date(showtimes[activeSeatSelector].time).toLocaleString() : "New Showtime"}</p>
              </div>
              
              <div style={{ marginBottom: "2rem" }}>
                <SeatGrid 
                  totalSeats={showtimes[activeSeatSelector].totalSeats || 60}
                  bookedSeats={[]} // Admin can overrule or see all as selectable
                  selectedSeats={showtimes[activeSeatSelector].blockedSeats || []}
                  onSeatToggle={(seat) => {
                    const current = showtimes[activeSeatSelector].blockedSeats || [];
                    const updatedBlocked = current.includes(seat) 
                      ? current.filter(s => s !== seat)
                      : [...current, seat];
                    handleUpdateShowtime(activeSeatSelector, "blockedSeats", updatedBlocked);
                  }}
                />
              </div>

              <div style={{ textAlign: "right" }}>
                <button type="button" className="btn btn-primary" onClick={() => setActiveSeatSelector(null)}>Done</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: "100%", marginTop: "1rem" }}>
        {loading ? "Saving..." : isEditing ? "Update Movie" : "Create Movie"}
      </button>
    </form>
  );
}
