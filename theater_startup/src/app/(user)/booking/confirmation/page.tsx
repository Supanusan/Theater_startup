/**
 * app/(user)/booking/confirmation/page.tsx
 * Displayed when user returns from PayHere.
 * 
 * Flow:
 * 1. Extract status_code from PayHere's return URL (if present).
 * 2. Call /api/bookings/confirm-return to update DB as a fallback (works on localhost).
 * 3. Poll /api/bookings/by-order/:orderId for the real paymentStatus up to 10 times.
 * 4. Display live status with appropriate UI.
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";

type PaymentStatus = "pending" | "paid" | "failed" | "loading";

export default function ConfirmationPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  // PayHere appends these to the return_url when redirecting back
  const payHereStatusCode = searchParams.get("status_code") ?? searchParams.get("status");
  const { data: session } = useSession();

  const [status, setStatus] = useState<PaymentStatus>("loading");
  const [pollCount, setPollCount] = useState(0);
  const [booking, setBooking] = useState<{ totalPrice?: number; seats?: number[] } | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!orderId) return;
    try {
      const res = await fetch(`/api/bookings/by-order/${orderId}`);
      if (!res.ok) return;
      const data = await res.json();
      setBooking(data.booking);
      setStatus(data.booking.paymentStatus as PaymentStatus);
      return data.booking.paymentStatus as PaymentStatus;
    } catch {
      return undefined;
    }
  }, [orderId]);

  useEffect(() => {
    if (!orderId || !session) return;

    let cancelled = false;

    async function init() {
      // Step 1: If PayHere gave us a status_code on the return URL, trigger the fallback update
      if (payHereStatusCode) {
        try {
          await fetch("/api/bookings/confirm-return", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId, statusCode: payHereStatusCode }),
          });
        } catch {
          // Non-fatal — polling below will still get the current status
        }
      }

      // Step 2: Poll for up to 30 seconds (10 × 3s) until status moves off "pending"
      let attempts = 0;
      const poll = async () => {
        if (cancelled || attempts >= 10) return;
        attempts++;
        setPollCount(attempts);
        const currentStatus = await fetchStatus();
        if (currentStatus && currentStatus !== "pending") return; // Done
        setTimeout(poll, 3000);
      };

      await poll();
    }

    init();
    return () => { cancelled = true; };
  }, [orderId, session, payHereStatusCode, fetchStatus]);

  if (!orderId) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <h2>Invalid Link</h2>
        <p className="text-muted">No order ID provided.</p>
        <Link href="/movies" className="btn btn-primary mt-lg">Browse Movies</Link>
      </div>
    );
  }

  const statusConfig: Record<PaymentStatus, { badge: string; icon: string; title: string; desc: string }> = {
    loading: {
      badge: "badge-pending",
      icon: "⏳",
      title: "Verifying Payment…",
      desc: "Please wait while we confirm your payment with PayHere.",
    },
    pending: {
      badge: "badge-pending",
      icon: "⏳",
      title: "Payment Processing…",
      desc: "Your payment is still being verified. This may take a few moments.",
    },
    paid: {
      badge: "badge-paid",
      icon: "🎫",
      title: "Booking Confirmed!",
      desc: "Your tickets have been successfully reserved. Enjoy the show!",
    },
    failed: {
      badge: "badge-failed",
      icon: "❌",
      title: "Payment Failed",
      desc: "Your payment was not completed. Your seats have been released. Please try again.",
    },
  };

  const cfg = statusConfig[status];

  return (
    <div className="container" style={{ padding: "4rem 0" }}>
      <div className="confirmation-card card card-body">
        <div className="confirmation-icon">{cfg.icon}</div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{cfg.title}</h1>
        <p className="text-muted" style={{ marginBottom: "2rem" }}>{cfg.desc}</p>

        <div className="confirmation-details">
          <div className="detail-row">
            <span className="detail-label">Order ID</span>
            <span style={{ fontWeight: 600, fontFamily: "monospace", fontSize: "0.9rem" }}>{orderId}</span>
          </div>
          {booking?.seats && (
            <div className="detail-row">
              <span className="detail-label">Seats</span>
              <span style={{ fontWeight: 500 }}>{[...booking.seats].sort((a, b) => a - b).join(", ")}</span>
            </div>
          )}
          {booking?.totalPrice !== undefined && (
            <div className="detail-row">
              <span className="detail-label">Amount</span>
              <span style={{ fontWeight: 600 }}>LKR {booking.totalPrice.toLocaleString()}</span>
            </div>
          )}
          <div className="detail-row">
            <span className="detail-label">Status</span>
            <span className={`badge ${cfg.badge}`}>
              {status === "loading" ? "Checking…" : status}
              {(status === "loading" || status === "pending") && pollCount > 0 && (
                <span style={{ fontSize: "0.75rem", marginLeft: "0.5rem", opacity: 0.7 }}>
                  ({pollCount}/10)
                </span>
              )}
            </span>
          </div>
        </div>

        <p className="text-muted" style={{ fontSize: "0.85rem", marginBottom: "2rem" }}>
          {status === "paid"
            ? "A confirmation will appear in your My Bookings section."
            : status === "failed"
            ? "If you were charged, please contact support with your Order ID."
            : "You can also check the status in My Bookings."}
        </p>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/my-bookings" className="btn btn-primary">
            View My Bookings
          </Link>
          {status === "failed" && (
            <Link href="/movies" className="btn btn-ghost">
              Try Again
            </Link>
          )}
          {status === "paid" && (
            <Link href="/movies" className="btn btn-ghost">
              Browse More
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
