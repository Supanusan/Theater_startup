/**
 * app/(admin)/admin/reports/page.tsx
 * Admin Sales Reports page.
 * Supports Daily and Monthly views, with Print / PDF export.
 */

"use client";

import { useState, useCallback } from "react";

type ReportType = "daily" | "monthly";

interface Summary {
  totalBookings: number;
  totalTickets: number;
  totalRevenue: number;
}

interface BookingRow {
  _id: string;
  orderId: string;
  userName: string;
  userEmail: string;
  movieId?: { title?: string };
  showtimeTime: string;
  seats: number[];
  totalPrice: number;
  createdAt: string;
}

interface ReportData {
  label: string;
  type: ReportType;
  summary: Summary;
  bookings: BookingRow[];
}

export default function ReportsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const currentYear  = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // 1-based

  const [reportType, setReportType] = useState<ReportType>("daily");
  const [date, setDate]     = useState(today);
  const [year, setYear]     = useState(currentYear);
  const [month, setMonth]   = useState(currentMonth);

  const [report, setReport]     = useState<ReportData | null>(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError("");
    setReport(null);
    try {
      const url =
        reportType === "daily"
          ? `/api/admin/reports?type=daily&date=${date}`
          : `/api/admin/reports?type=monthly&year=${year}&month=${month}`;

      const res  = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load report");
      setReport(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [reportType, date, year, month]);

  const MONTHS = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December",
  ];

  return (
    <>
      {/* ────────── Print-only header (hidden on screen) ────────── */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: #fff !important; color: #111 !important; }
          .report-card { box-shadow: none !important; border: 1px solid #ddd !important; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
        .print-only { display: none; }
      `}</style>

      <div className="container" style={{ maxWidth: "1100px" }}>
        {/* ── Page header ── */}
        <div className="page-header no-print">
          <h1 className="section-title" style={{ marginBottom: 0 }}>Sales Reports</h1>
        </div>

        <div className="print-only" style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>
            CineBook — Sales Report
          </h2>
          {report && <p style={{ color: "#555" }}>{report.label}</p>}
          <p style={{ color: "#888", fontSize: "0.85rem" }}>
            Generated: {new Date().toLocaleString()}
          </p>
        </div>

        {/* ── Controls ── */}
        <div className="card card-body no-print" style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
            {/* Type toggle */}
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>
                Report Type
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {(["daily", "monthly"] as ReportType[]).map((t) => (
                  <button
                    key={t}
                    className={`btn ${reportType === t ? "btn-primary" : "btn-ghost"}`}
                    style={{ padding: "0.5rem 1.25rem", textTransform: "capitalize" }}
                    onClick={() => setReportType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Date / Month-Year pickers */}
            {reportType === "daily" ? (
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  max={today}
                  onChange={(e) => setDate(e.target.value)}
                  style={{
                    padding: "0.55rem 0.85rem",
                    borderRadius: "8px",
                    border: "1px solid var(--color-border)",
                    background: "var(--color-surface)",
                    color: "var(--color-text)",
                    fontSize: "0.95rem",
                  }}
                />
              </div>
            ) : (
              <>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>
                    Month
                  </label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    style={{
                      padding: "0.55rem 0.85rem",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      background: "var(--color-surface)",
                      color: "var(--color-text)",
                      fontSize: "0.95rem",
                    }}
                  >
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>
                    Year
                  </label>
                  <input
                    type="number"
                    value={year}
                    min={2020}
                    max={currentYear}
                    onChange={(e) => setYear(Number(e.target.value))}
                    style={{
                      padding: "0.55rem 0.85rem",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      background: "var(--color-surface)",
                      color: "var(--color-text)",
                      width: "100px",
                      fontSize: "0.95rem",
                    }}
                  />
                </div>
              </>
            )}

            <button
              id="generate-report-btn"
              className="btn btn-primary"
              onClick={fetchReport}
              disabled={loading}
              style={{ padding: "0.6rem 1.5rem" }}
            >
              {loading ? "Loading…" : "Generate Report"}
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error no-print" style={{ marginBottom: "1rem" }}>{error}</div>
        )}

        {/* ── Report output ── */}
        {report && (
          <div className="report-card">
            {/* Action buttons */}
            <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginBottom: "1rem" }}>
              <button
                id="print-report-btn"
                className="btn btn-ghost"
                onClick={() => window.print()}
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                🖨️ Print Report
              </button>
              <button
                id="pdf-report-btn"
                className="btn btn-primary"
                onClick={() => {
                  // Modern browsers: print dialog includes "Save as PDF" natively
                  window.print();
                }}
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                📄 Download PDF
              </button>
            </div>

            {/* Report title */}
            <div style={{ marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "0.25rem" }}>
                {report.type === "daily" ? "Daily" : "Monthly"} Sales Report
              </h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem" }}>{report.label}</p>
            </div>

            {/* Summary cards */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "1rem",
              marginBottom: "2rem",
            }}>
              <SummaryCard icon="🎟️" label="Total Bookings"   value={report.summary.totalBookings.toString()}      />
              <SummaryCard icon="💺" label="Tickets Sold"     value={report.summary.totalTickets.toString()}        />
              <SummaryCard icon="💰" label="Total Revenue"    value={`LKR ${report.summary.totalRevenue.toLocaleString()}`} highlight />
            </div>

            {/* Bookings table */}
            <div className="table-wrapper card card-body" style={{ padding: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Movie &amp; Showtime</th>
                    <th>Seats</th>
                    <th>Amount (LKR)</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {report.bookings.map((b) => (
                    <tr key={b._id}>
                      <td style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{b.orderId}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.userName}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>{b.userEmail}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b.movieId?.title ?? "—"}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                          {new Date(b.showtimeTime).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                        </div>
                      </td>
                      <td style={{ letterSpacing: "1px" }}>
                        {[...b.seats].sort((a, b) => a - b).join(", ")}
                      </td>
                      <td style={{ fontWeight: 600 }}>{b.totalPrice.toLocaleString()}</td>
                      <td style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                        {new Date(b.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {report.bookings.length === 0 && (
                <div className="text-center text-muted" style={{ padding: "3rem" }}>
                  No paid bookings found for this period.
                </div>
              )}
            </div>

            {/* Print footer */}
            <div className="print-only" style={{ marginTop: "2rem", borderTop: "1px solid #ddd", paddingTop: "1rem", fontSize: "0.8rem", color: "#666" }}>
              <p>Total Bookings: {report.summary.totalBookings} | Tickets Sold: {report.summary.totalTickets} | Revenue: LKR {report.summary.totalRevenue.toLocaleString()}</p>
              <p>This is a system-generated report from CineBook.</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  highlight,
}: {
  icon: string;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="card card-body"
      style={{ textAlign: "center", border: highlight ? "1.5px solid var(--color-gold)" : undefined }}
    >
      <div style={{ fontSize: "2rem", marginBottom: "0.25rem" }}>{icon}</div>
      <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>{label}</div>
      <div
        style={{
          fontSize: "1.5rem",
          fontWeight: 800,
          color: highlight ? "var(--color-gold)" : "var(--color-text)",
        }}
      >
        {value}
      </div>
    </div>
  );
}
