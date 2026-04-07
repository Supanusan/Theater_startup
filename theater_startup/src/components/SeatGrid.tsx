/**
 * components/SeatGrid.tsx
 * Interactive seat selection grid.
 * Renders rows of seats; already-booked seats are disabled.
 * Selected seats are highlighted in gold.
 */

"use client";

interface SeatGridProps {
  totalSeats: number;           // total seats in the venue
  bookedSeats: number[];        // seat numbers already booked
  selectedSeats: number[];      // currently selected by this user
  onSeatToggle: (seat: number) => void;
}

const SEATS_PER_ROW = 10;

export default function SeatGrid({
  totalSeats,
  bookedSeats,
  selectedSeats,
  onSeatToggle,
}: SeatGridProps) {
  const rows: number[][] = [];

  // Build rows of 10 seats
  for (let i = 1; i <= totalSeats; i += SEATS_PER_ROW) {
    rows.push(Array.from({ length: Math.min(SEATS_PER_ROW, totalSeats - i + 1) }, (_, j) => i + j));
  }

  return (
    <div className="seat-grid-container">
      {/* Screen indicator */}
      <div className="screen-label">SCREEN</div>

      {/* Seat rows */}
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} className="seat-row">
          {row.map((seatNum) => {
            const isBooked = bookedSeats.includes(seatNum);
            const isSelected = selectedSeats.includes(seatNum);

            let className = "seat";
            if (isBooked) className += " seat-booked";
            else if (isSelected) className += " seat-selected";

            return (
              <button
                key={seatNum}
                className={className}
                disabled={isBooked}
                onClick={() => !isBooked && onSeatToggle(seatNum)}
                title={isBooked ? "Already booked" : `Seat ${seatNum}`}
                aria-label={`Seat ${seatNum}${isBooked ? " (booked)" : isSelected ? " (selected)" : ""}`}
                id={`seat-${seatNum}`}
              >
                {seatNum}
              </button>
            );
          })}
        </div>
      ))}

      {/* Legend */}
      <div className="seat-legend">
        <div className="legend-item">
          <div className="legend-box" style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }} />
          Available
        </div>
        <div className="legend-item">
          <div className="legend-box" style={{ background: "var(--color-gold)" }} />
          Selected
        </div>
        <div className="legend-item">
          <div className="legend-box" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", opacity: 0.4 }} />
          Booked
        </div>
      </div>
    </div>
  );
}
