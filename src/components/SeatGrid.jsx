/**
 * components/SeatGrid.jsx
 * Interactive seat selection grid.
 * Renders rows of seats; already-booked seats are disabled.
 * Selected seats are highlighted in gold.
 */

"use client";

const SEATS_PER_ROW = 10;

export default function SeatGrid({
  totalSeats,
  bookedSeats,
  selectedSeats,
  blockedAdminSeats = [],
  onSeatToggle,
}) {
  const rows = [];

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
            const isAdminBlocked = blockedAdminSeats.includes(seatNum);

            let className = "seat";
            if (isBooked) className += " seat-booked";
            else if (isAdminBlocked) className += " seat-admin";
            else if (isSelected) className += " seat-selected";

            const isDisabled = isBooked || isAdminBlocked;

            return (
              <button
                key={seatNum}
                className={className}
                disabled={isDisabled}
                onClick={() => !isDisabled && onSeatToggle(seatNum)}
                title={isBooked ? "Already booked" : isAdminBlocked ? "Reserved by Management" : `Seat ${seatNum}`}
                aria-label={`Seat ${seatNum}${isBooked ? " (booked)" : isAdminBlocked ? " (admin reserved)" : isSelected ? " (selected)" : ""}`}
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
          <div className="legend-box" style={{ background: "#8b5cf6", border: "1px solid #8b5cf6" }} />
          Reserved
        </div>
        <div className="legend-item">
          <div className="legend-box" style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.5)" }} />
          Sold
        </div>
      </div>
    </div>
  );
}
