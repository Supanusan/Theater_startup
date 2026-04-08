/**
 * app/api/payhere/return/route.js
 * GET /api/payhere/return
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import { sendBookingEmail } from "@/lib/mail";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  // PayHere appends its own order_id param; we also pass orderId as a fallback
  const orderId    = searchParams.get("order_id") || searchParams.get("orderId");
  const statusCode = searchParams.get("status_code");

  // Always redirect to the confirmation page — even if we can't update
  const confirmUrl = `/booking/confirmation?orderId=${orderId || ""}`;

  if (!orderId) {
    return NextResponse.redirect(new URL(confirmUrl, request.url));
  }

  try {
    await connectDB();

    // Only update if still pending (webhook may have already fired in production)
    const booking = await Booking.findOne({ orderId, paymentStatus: "pending" });

    if (booking) {
      let newStatus = "paid"; // assume paid if we got here (cancels go to cancel_url)

      if (statusCode === "-1" || statusCode === "-2") {
        newStatus = "failed";

        // Restore seats on failure
        const { movieId, showtimeId, seats } = booking;
        const Movie = (await import("@/models/Movie")).default;
        await Movie.findOneAndUpdate(
          { _id: movieId, "showtimes._id": showtimeId },
          { $inc: { "showtimes.$.availableSeats": seats.length } }
        );
      }

      const updatedBooking = await Booking.findOneAndUpdate(
        { orderId },
        { $set: { paymentStatus: newStatus } },
        { returnDocument: 'after' }
      ).populate("movieId");

      console.log(`[payhere/return] Order ${orderId} → ${newStatus} (status_code=${statusCode || "none"})`);

      // Fallback email trigger (if webhook hasn't fired yet)
      if (newStatus === "paid" && updatedBooking && !updatedBooking.isEmailSent) {
        const movie = updatedBooking.movieId;
        sendBookingEmail({
          to: updatedBooking.userEmail,
          userName: updatedBooking.userName,
          movieTitle: movie?.title || "Movie",
          showtimeTime: updatedBooking.showtimeTime,
          seats: updatedBooking.seats,
          totalPrice: updatedBooking.totalPrice,
          orderId: updatedBooking.orderId,
          verificationCode: updatedBooking.verificationCode,
          status: "paid",
        }).then(async () => {
          await Booking.updateOne({ _id: updatedBooking._id }, { $set: { isEmailSent: true } });
        }).catch((err) => console.error("[payhere/return] Email error:", err));
      }
    }
  } catch (err) {
    // Non-fatal — user will still reach the confirmation page and polling will handle it
    console.error("[payhere/return] DB update error:", err);
  }

  // Redirect to confirmation page — status will be visible there
  return NextResponse.redirect(new URL(confirmUrl, request.url));
}

// PayHere may also POST to the return_url in some configurations
export async function POST(request) {
  const { searchParams } = new URL(request.url);
  let orderId    = searchParams.get("order_id");
  let statusCode = searchParams.get("status_code");

  // Try reading from form body if not in query string
  try {
    const formData = await request.formData();
    if (!orderId)    orderId    = formData.get("order_id");
    if (!statusCode) statusCode = formData.get("status_code");
  } catch {
    // formData may fail if body is not form-encoded — ignore
  }

  const confirmUrl = `/booking/confirmation?orderId=${orderId || ""}`;

  if (!orderId) {
    return NextResponse.redirect(new URL(confirmUrl, request.url));
  }

  try {
    await connectDB();

    const booking = await Booking.findOne({ orderId, paymentStatus: "pending" });

    if (booking && statusCode) {
      let newStatus = null;

      if (statusCode === "2") {
        newStatus = "paid";
      } else if (statusCode === "-1" || statusCode === "-2") {
        newStatus = "failed";

        const { movieId, showtimeId, seats } = booking;
        const Movie = (await import("@/models/Movie")).default;
        await Movie.findOneAndUpdate(
          { _id: movieId, "showtimes._id": showtimeId },
          { $inc: { "showtimes.$.availableSeats": seats.length } }
        );
      }

      if (newStatus) {
        const updatedBooking = await Booking.findOneAndUpdate(
          { orderId },
          { $set: { paymentStatus: newStatus } },
          { returnDocument: 'after' }
        ).populate("movieId");

        console.log(`[payhere/return POST] Order ${orderId} → ${newStatus}`);

        // Fallback email trigger
        if (newStatus === "paid" && updatedBooking && !updatedBooking.isEmailSent) {
          const movie = updatedBooking.movieId;
          sendBookingEmail({
            to: updatedBooking.userEmail,
            userName: updatedBooking.userName,
            movieTitle: movie?.title || "Movie",
            showtimeTime: updatedBooking.showtimeTime,
            seats: updatedBooking.seats,
            totalPrice: updatedBooking.totalPrice,
            orderId: updatedBooking.orderId,
            verificationCode: updatedBooking.verificationCode,
            status: "paid",
          }).then(async () => {
            await Booking.updateOne({ _id: updatedBooking._id }, { $set: { isEmailSent: true } });
          }).catch((err) => console.error("[payhere/return POST] Email error:", err));
        }
      }
    }
  } catch (err) {
    console.error("[payhere/return POST] DB update error:", err);
  }

  return NextResponse.redirect(new URL(confirmUrl, request.url));
}
