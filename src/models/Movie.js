/**
 * models/Movie.js
 * Mongoose model for Movies.
 * Each movie belongs to a theater (admin user) and has multiple showtimes.
 */

import mongoose, { Schema } from "mongoose";

// ── Showtime sub-document ───────────────────────────────────────────────────
const ShowtimeSchema = new Schema(
  {
    time: { type: String, required: true },
    availableSeats: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, default: 60 },
    blockedSeats: { type: [Number], default: [] },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

// ── Movie document ──────────────────────────────────────────────────────────
const MovieSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    posterUrl: { type: String, required: true },
    showtimes: { type: [ShowtimeSchema], default: [] },
    theaterId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Prevent model re-compilation during hot-reload in Next.js dev
const Movie = mongoose.models.Movie || mongoose.model("Movie", MovieSchema);

export default Movie;
