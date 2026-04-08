/**
 * app/(user)/booking/[id]/page.jsx
 * Seat selection and checkout page.
 * Renders the SeatGrid, tallies the price, creates the booking, and redirects to PayHere.
 */

"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import SeatGrid from "@/components/SeatGrid";

// Hardcoded for demo; in a real app, this comes from the Theater structure
// const TOTAL_SEATS = 60; // REMOVED: Now using showtime.totalSeats

function BookingContent() {
  const { id: movieId } = useParams();
  const searchParams = useSearchParams();
  const showtimeId = searchParams.get("showtimeId");
  const router = useRouter();

  const [movie, setMovie] = useState(null);
  const [showtime, setShowtime] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [blockedAdminSeats, setBlockedAdminSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!movieId || !showtimeId) {
      router.push("/movies");
      return;
    }

    async function fetchDetails() {
      try {
        // Fetch movie info
        const mRes = await fetch(`/api/movies/${movieId}`);
        if (!mRes.ok) throw new Error("Movie not found");
        const mData = await mRes.json();
        setMovie(mData.movie);

        const st = mData.movie.showtimes.find((s) => s._id === showtimeId);
        if (!st) throw new Error("Showtime not found");
        setShowtime(st);

        // Fetch currently booked seats for this specific showtime
        const seatsRes = await fetch(`/api/movies/${movieId}/seats?showtimeId=${showtimeId}`);
        if (seatsRes.ok) {
          const seatsData = await seatsRes.json();
          setBookedSeats(seatsData.bookedSeats || []);
          setBlockedAdminSeats(seatsData.blockedAdminSeats || []);
        } else {
          setBookedSeats([]);
          setBlockedAdminSeats([]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unknown error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchDetails();
  }, [movieId, showtimeId, router]);

  const handleSeatToggle = (seatNum) => {
    setSelectedSeats((prev) =>
      prev.includes(seatNum) ? prev.filter((s) => s !== seatNum) : [...prev, seatNum]
    );
  };

  const handleCheckout = async () => {
    if (selectedSeats.length === 0) return;
    setProcessing(true);
    setError("");

    try {
      // 1. Create the booking entry (Pending)
      const bookRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieId, showtimeId, seats: selectedSeats }),
      });
      const bookData = await bookRes.json();
      
      if (!bookRes.ok) {
        throw new Error(bookData.message || "Failed to create booking");
      }

      // 2. Compute PayHere hash
      const hashRes = await fetch("/api/payhere/hash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: bookData.orderId,
          amount: bookData.totalPrice,
          currency: "LKR",
        }),
      });
      const hashData = await hashRes.json();
      if (!hashRes.ok) throw new Error("Failed to generate payment hash");

      // 3. Build a hidden form and submit to PayHere
      const form = document.createElement("form");
      form.method = "POST";
      form.action = "https://sandbox.payhere.lk/pay/checkout";

      const inputs = {
        merchant_id: hashData.merchantId,
        return_url: `${window.location.origin}/api/payhere/return?orderId=${bookData.orderId}`,
        cancel_url: window.location.href,
        notify_url: `${window.location.origin}/api/payhere/notify`, // Note: Requires ngrok locally
        order_id: bookData.orderId,
        items: `${movie.title} - Tickets x${selectedSeats.length}`,
        currency: "LKR",
        amount: hashData.formattedAmount,
        first_name: "User",
        last_name: "Customer",
        email: "customer@cinebook.local",
        phone: "0771234567",
        address: "No. 1, Galle Road",
        city: "Colombo",
        country: "Sri Lanka",
        hash: hashData.hash,
      };

      for (const [name, value] of Object.entries(inputs)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = String(value);
        form.appendChild(input);
      }

      document.body.appendChild(form);
      form.submit();
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
      setProcessing(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (error && !movie) return <div className="container"><div className="alert alert-error mt-xl">{error}</div></div>;

  return (
    <div className="container" style={{ maxWidth: "1000px" }}>
      <h1 className="section-title mb-lg">Select Your Seats</h1>
      
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "2rem", alignItems: "start" }}>
        
        {/* Seat selection */}
        <div className="card card-body">
          <SeatGrid
            totalSeats={showtime.totalSeats || 60}
            bookedSeats={bookedSeats}
            blockedAdminSeats={blockedAdminSeats}
            selectedSeats={selectedSeats}
            onSeatToggle={handleSeatToggle}
          />
        </div>

        {/* Summary */}
        <div className="card card-body" style={{ position: "sticky", top: "100px" }}>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1rem" }}>Booking Summary</h3>
          
          <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
            <div style={{ width: "60px", aspectRatio: "2/3", position: "relative", borderRadius: "4px", overflow: "hidden", flexShrink: 0 }}>
              <Image src={movie.posterUrl} alt={movie.title} fill sizes="60px" style={{ objectFit: "cover" }} unoptimized />
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{movie.title}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
                {new Date(showtime.time).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
              </div>
            </div>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid var(--color-border)", margin: "1rem 0" }} />

          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span className="text-muted">Tickets</span>
            <span>{selectedSeats.length}</span>
          </div>
          
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span className="text-muted">Seats</span>
            <span style={{ fontWeight: 500 }}>
              {selectedSeats.length > 0 ? selectedSeats.sort((a,b)=>a-b).join(", ") : "-"}
            </span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1.5rem" }}>
            <span className="text-muted">Price per seat</span>
            <span>LKR {showtime.price.toLocaleString()}</span>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid var(--color-border)", margin: "1rem 0" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "1.5rem" }}>
            <span style={{ fontWeight: 600, fontSize: "1.1rem" }}>Total</span>
            <span className="text-gold" style={{ fontWeight: 800, fontSize: "1.5rem" }}>
              LKR {(selectedSeats.length * showtime.price).toLocaleString()}
            </span>
          </div>

          <button
             className="btn btn-primary"
             style={{ width: "100%", padding: "1rem" }}
             disabled={selectedSeats.length === 0 || processing}
             onClick={handleCheckout}
             id="checkout-button"
          >
            {processing ? "Processing…" : "Pay with PayHere"}
          </button>
          
          <p className="text-center text-muted" style={{ fontSize: "0.75rem", marginTop: "1rem" }}>
            You will be redirected to the secure PayHere checkout to complete your payment.
          </p>
        </div>

      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "4rem 0", textAlign: "center" }}><div className="spinner" /></div>}>
      <BookingContent />
    </Suspense>
  )
}
