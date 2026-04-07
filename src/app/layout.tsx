/**
 * Root layout — applies global styles, fonts, and the Navbar to every page.
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CineBook — Theater Ticket Booking",
  description: "Book movie tickets online for your favorite theater. Browse showtimes, pick your seats, and pay securely.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Navbar />
        <main className="main-content">{children}</main>
        <footer className="footer">
          <p>© 2026 CineBook — All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
