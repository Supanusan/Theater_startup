/**
 * app/(user)/movies/[id]/_ShowtimeSelector.tsx
 * Client component to handle showtime tab selection and "Continue to Booking" state.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Showtime {
  _id: string;
  time: string;
  availableSeats: number;
  price: number;
}

export default function ShowtimeSelector({
  movieId,
  showtimes,
}: {
  movieId: string;
  showtimes: Showtime[];
}) {
  const router = useRouter();
  const [selectedShowtimeId, setSelectedShowtimeId] = useState<string | null>(null);

  if (!showtimes || showtimes.length === 0) {
    return <div className="alert alert-info">No showtimes currently scheduled for this movie.</div>;
  }

  const handleContinue = () => {
    if (selectedShowtimeId) {
      router.push(`/booking/${movieId}?showtimeId=${selectedShowtimeId}`);
    }
  };

  return (
    <div style={{ marginTop: "2rem" }}>
      <h3 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: "1rem" }}>Select a Showtime</h3>
      
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        {showtimes.map((st) => {
          const date = new Date(st.time);
          const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const dateString = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
          const isSelected = selectedShowtimeId === st._id;
          
          return (
            <button
              key={st._id}
              onClick={() => setSelectedShowtimeId(st._id)}
              className={`btn ${isSelected ? "btn-primary" : "btn-ghost"}`}
              style={{ padding: "0.75rem 1rem", minWidth: "120px", display: "flex", flexDirection: "column", gap: "0.25rem", alignItems: "flex-start" }}
              disabled={st.availableSeats === 0}
            >
              <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>{timeString}</div>
              <div style={{ fontSize: "0.8rem", opacity: isSelected ? 0.8 : 0.6 }}>{dateString}</div>
              <div style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
                {st.availableSeats > 0 ? (
                  <span className={isSelected ? "" : "text-gold"}>LKR {st.price} • {st.availableSeats} left</span>
                ) : (
                  <span className="text-error">Sold out</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <button
        className="btn btn-primary btn-lg"
        disabled={!selectedShowtimeId}
        onClick={handleContinue}
        id="continue-to-booking"
      >
        Continue to Booking
      </button>
    </div>
  );
}
