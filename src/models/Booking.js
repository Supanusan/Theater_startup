/**
 * models/Booking.js
 * Mongoose model for ticket Bookings.
 * Created when a user initiates checkout; updated by the PayHere webhook.
 */

import mongoose, { Schema } from "mongoose";

const BookingSchema = new Schema(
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
    seats: { type: [Number], required: true, validate: (v) => v.length > 0 },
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

const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

export default Booking;
