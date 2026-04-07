/**
 * components/Navbar.tsx
 * Global navigation bar — shows brand, nav links, and auth actions.
 * Uses BetterAuth client to get session state.
 */

"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();

  // @ts-expect-error role is an additional field
  const isAdmin = session?.user?.role === "admin";

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link href="/" className="navbar-brand" id="navbar-brand">
          🎬 Cine<span>Book</span>
        </Link>

        {/* Navigation links */}
        <ul className="navbar-links">
          <li>
            <Link href="/movies" id="nav-movies">Movies</Link>
          </li>

          {session ? (
            <>
              {isAdmin ? (
                <>
                  <li>
                    <Link href="/admin" id="nav-admin">Admin Panel</Link>
                  </li>
                  <li>
                    <Link href="/admin/reports" id="nav-reports">Reports</Link>
                  </li>
                </>
              ) : (
                <li>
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
              <li>
                <Link href="/login" className="btn btn-ghost btn-sm" id="nav-login">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="btn btn-primary btn-sm" id="nav-register">
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
