/**
 * app/api/payhere/notify/route.js
 * POST /api/payhere/notify
 *
 * PayHere asynchronous payment notification (webhook).
 */

import { NextResponse } from "next/server";
import md5 from "md5";
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import { sendBookingEmail } from "@/lib/mail";

export async function POST(request) {
  try {
    // PayHere sends data as form-encoded POST body
    const formData = await request.formData();

    const merchantId   = formData.get("merchant_id");
    const orderId      = formData.get("order_id");
    const amount       = formData.get("payhere_amount");
    const currency     = formData.get("payhere_currency");
    const statusCode   = formData.get("status_code");    // "2"=success, "-1"=cancelled, "-2"=failed
    const md5sig       = formData.get("md5sig");

    // ── Signature verification ───────────────────────────────────────────────
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
    const hashedSecret = md5(merchantSecret).toUpperCase();
    const expectedSig = md5(
      `${merchantId}${orderId}${amount}${currency}${statusCode}${hashedSecret}`
    ).toUpperCase();

    if (md5sig !== expectedSig) {
      console.warn("[PayHere notify] Invalid signature for order:", orderId);
      // Return 200 to prevent PayHere from retrying on a bad signature
      return new NextResponse("INVALID_SIGNATURE", { status: 200 });
    }

    await connectDB();

    // ── Update booking based on status code ─────────────────────────────────
    // status_code: 2 = success, 0 = pending, -1 = cancelled, -2 = failed
    let paymentStatus;

    if (statusCode === "2") {
      paymentStatus = "paid";
    } else if (statusCode === "-1" || statusCode === "-2") {
      paymentStatus = "failed";

      // On failure, restore the reserved seats
      const booking = await Booking.findOne({ orderId });
      if (booking) {
        const { movieId, showtimeId, seats } = booking;
        const Movie = (await import("@/models/Movie")).default;
        await Movie.findOneAndUpdate(
          { _id: movieId, "showtimes._id": showtimeId },
          { $inc: { "showtimes.$.availableSeats": seats.length } }
        );
      }
    }

    if (paymentStatus) {
      const updatedBooking = await Booking.findOneAndUpdate(
        { orderId },
        { $set: { paymentStatus } },
        { returnDocument: 'after' }
      ).populate("movieId");

      console.log(`[PayHere notify] Order ${orderId} → ${paymentStatus}`);

      // Send confirmation email if paid and not already sent
      if (paymentStatus === "paid" && updatedBooking && !updatedBooking.isEmailSent) {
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
          // Mark as sent in DB
          await Booking.updateOne({ _id: updatedBooking._id }, { $set: { isEmailSent: true } });
        }).catch((err) => console.error("[PayHere notify] Email error:", err));
      }
    }

    // PayHere expects a plain 200 OK response
    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("[POST /api/payhere/notify]", error);
    // Still return 200 to avoid PayHere retrying
    return new NextResponse("ERROR", { status: 200 });
  }
}
