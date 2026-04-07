/**
 * models/Booking.ts
 * Mongoose model for ticket Bookings.
 * Created when a user initiates checkout; updated by the PayHere webhook.
 */

import mongoose, { Document, Schema, Model } from "mongoose";

// Payment status enum values
export type PaymentStatus = "pending" | "paid" | "failed";

export interface IBooking extends Document {
  userId: string;               // BetterAuth user ID (string)
  userName: string;
  userEmail: string;
  movieId: mongoose.Types.ObjectId;
  theaterId: mongoose.Types.ObjectId;
  showtimeId: mongoose.Types.ObjectId;  // _id of the chosen Showtime
  showtimeTime: string;         // Denormalized for quick display
  seats: number[];              // Seat numbers selected
  totalPrice: number;
  paymentStatus: PaymentStatus;
  orderId: string;              // Unique order ID passed to PayHere
  verificationCode: string;      // Plain-text code for display
  verificationCodeHash: string; // bcrypt hash of the verification code
  isEmailSent: boolean;         // Prevent duplicate emails
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    theaterId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    showtimeId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    showtimeTime: { type: String, required: true },
    seats: { type: [Number], required: true, validate: (v: number[]) => v.length > 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderId: { type: String, required: true, unique: true },
    verificationCode: { type: String, required: true },
    verificationCodeHash: { type: String, required: true },
    isEmailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
