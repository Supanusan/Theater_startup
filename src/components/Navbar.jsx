/**
 * components/Navbar.jsx
 * Global navigation bar — shows brand, nav links, and auth actions.
 * Uses BetterAuth client to get session state.
 */

"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const isAdmin = session?.user?.role === "admin";

  const handleSignOut = async () => {
    await signOut();
    setIsMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link href="/" className="navbar-brand" id="navbar-brand">
          🎬 Cine<span>Book</span>
        </Link>

        {/* Navigation links */}
        <ul className={`navbar-links ${isMenuOpen ? "active" : ""}`}>
          <li onClick={closeMenu}>
            <Link href="/movies" id="nav-movies">Movies</Link>
          </li>

          {session ? (
            <>
              {isAdmin ? (
                <>
                  <li onClick={closeMenu}>
                    <Link href="/admin" id="nav-admin">Admin Panel</Link>
                  </li>
                  <li onClick={closeMenu}>
                    <Link href="/admin/reports" id="nav-reports">Reports</Link>
                  </li>
                </>
              ) : (
                <li onClick={closeMenu}>
                  <Link href="/my-bookings" id="nav-my-bookings">My Bookings</Link>
                </li>
              )}
              <li>
                <button
                  id="nav-signout"
                  className="btn btn-ghost btn-sm"
                  onClick={handleSignOut}
                >
                  Sign Out
                </button>
              </li>
            </>
          ) : (
            <>
              <li onClick={closeMenu}>
                <Link href="/login" className="btn btn-ghost btn-sm" id="nav-login">
                  Sign In
                </Link>
              </li>
              <li onClick={closeMenu}>
                <Link href="/register" className="btn btn-primary btn-sm" id="nav-register">
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>

        {/* Mobile Toggle */}
        <button 
          className="navbar-toggle" 
          onClick={toggleMenu}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? "✕" : "☰"}
        </button>
      </div>
    </nav>
  );
}
