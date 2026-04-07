/**
 * models/Movie.ts
 * Mongoose model for Movies.
 * Each movie belongs to a theater (admin user) and has multiple showtimes.
 */

import mongoose, { Document, Schema, Model } from "mongoose";

// ── Showtime sub-document ───────────────────────────────────────────────────
export interface IShowtime {
  _id: mongoose.Types.ObjectId;
  time: string;           // e.g. "2024-12-25T18:30:00.000Z"
  availableSeats: number; // total seats for this showtime
  price: number;          // ticket price in default currency (LKR)
}

const ShowtimeSchema = new Schema<IShowtime>(
  {
    time: { type: String, required: true },
    availableSeats: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

// ── Movie document ──────────────────────────────────────────────────────────
export interface IMovie extends Document {
  title: string;
  description: string;
  posterUrl: string;
  showtimes: IShowtime[];
  theaterId: mongoose.Types.ObjectId; // references BetterAuth user _id
  createdAt: Date;
  updatedAt: Date;
}

const MovieSchema = new Schema<IMovie>(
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
const Movie: Model<IMovie> =
  mongoose.models.Movie || mongoose.model<IMovie>("Movie", MovieSchema);

export default Movie;
