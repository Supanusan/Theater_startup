"use client";

/**
 * app/(admin)/admin/admins/page.tsx
 * Admin management page for listing and creating multiple admins.
 */

import { useState, useEffect } from "react";
import Link from "next/link";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/admins");
      if (!res.ok) throw new Error("Failed to fetch admins");
      const data = await res.json();
      setAdmins(data.admins || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create admin");

      setSuccess("Admin created successfully!");
      setName("");
      setEmail("");
      setPassword("");
      fetchAdmins(); // Refresh the list
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <Link href="/admin" className="text-gold" style={{ fontSize: "0.9rem", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
            &larr; Back to Dashboard
          </Link>
          <h1 className="section-title" style={{ marginBottom: 0 }}>Manage Administrators</h1>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem", alignItems: "start" }}>
        
        {/* Create Admin Form */}
        <div className="card card-body">
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.5rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem" }}>
            Add New Admin
          </h2>
          
          <form onSubmit={handleCreateAdmin}>
            <div style={{ marginBottom: "1rem" }}>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="John Doe"
              />
            </div>
            
            <div style={{ marginBottom: "1rem" }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="john@example.com"
              />
            </div>
            
            <div style={{ marginBottom: "1.5rem" }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                placeholder="Min 8 characters"
              />
            </div>

            {error && (
              <div style={{ padding: "0.75rem", background: "rgba(220, 53, 69, 0.1)", border: "1px solid #dc3545", color: "#dc3545", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
                {error}
              </div>
            )}

            {success && (
              <div style={{ padding: "0.75rem", background: "rgba(40, 167, 69, 0.1)", border: "1px solid #28a745", color: "#28a745", borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem" }}>
                {success}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
              {submitting ? "Creating..." : "Create Admin Account"}
            </button>
          </form>
        </div>

        {/* Admins List */}
        <div className="card card-body">
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.5rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem" }}>
            Current Administrators
          </h2>
          
          {loading ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>Loading admins...</div>
          ) : admins.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem", color: "var(--color-muted)" }}>No admins found.</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "var(--color-muted)", borderBottom: "1px solid var(--color-border)" }}>
                    <th style={{ padding: "0.75rem" }}>Name</th>
                    <th style={{ padding: "0.75rem" }}>Email</th>
                    <th style={{ padding: "0.75rem" }}>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <td style={{ padding: "1rem 0.75rem", fontWeight: 600 }}>{admin.name}</td>
                      <td style={{ padding: "1rem 0.75rem", color: "var(--color-muted)" }}>{admin.email}</td>
                      <td style={{ padding: "1rem 0.75rem" }}>
                        <span style={{ 
                          padding: "0.25rem 0.6rem", 
                          background: "var(--color-gold)", 
                          color: "#000", 
                          borderRadius: "4px", 
                          fontSize: "0.7rem", 
                          fontWeight: 700,
                          textTransform: "uppercase" 
                        }}>
                          {admin.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
