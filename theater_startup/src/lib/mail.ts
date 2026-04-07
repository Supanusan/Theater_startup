import nodemailer from "nodemailer";

/**
 * Configure the transporter using environment variables.
 * If credentials are missing, we log a warning but don't crash.
 */
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

interface SendBookingEmailParams {
  to: string;
  userName: string;
  movieTitle: string;
  showtimeTime: string;
  seats: number[];
  totalPrice: number;
  orderId: string;
  verificationCode: string;
  status: "pending" | "paid";
}

/**
 * Sends a booking confirmation or pending email to the user.
 */
export async function sendBookingEmail({
  to,
  userName,
  movieTitle,
  showtimeTime,
  seats,
  totalPrice,
  orderId,
  verificationCode,
  status,
}: SendBookingEmailParams) {
  const isPaid = status === "paid";
  const subject = isPaid
    ? `Booking Confirmed: ${movieTitle}`
    : `Booking Received: ${movieTitle} (Pending Payment)`;

  const formattedTime = new Date(showtimeTime).toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
      <h2 style="color: ${isPaid ? "#10b981" : "#f59e0b"};">${isPaid ? "Booking Confirmed!" : "Booking Received!"}</h2>
      <p>Hello ${userName},</p>
      <p>${
        isPaid
          ? "Your payment was successful and your booking is now confirmed."
          : "We have received your booking request. Please complete the payment to secure your seats."
      }</p>
      
      <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Order Details</h3>
        <p><strong>Movie:</strong> ${movieTitle}</p>
        <p><strong>Showtime:</strong> ${formattedTime}</p>
        <p><strong>Seats:</strong> ${seats.join(", ")}</p>
        <p><strong>Total Price:</strong> LKR ${totalPrice.toFixed(2)}</p>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p style="font-size: 1.1em; color: #1e40af;"><strong>Verification Code:</strong> <span style="font-family: monospace; background: #dbeafe; padding: 2px 6px; border-radius: 4px;">${verificationCode}</span></p>
      </div>

      ${
        !isPaid
          ? `<p style="font-size: 0.9em; color: #666;">If you have already paid, please ignore this email. Your confirmation will follow shortly.</p>`
          : `<p>Enjoy your movie!</p>`
      }
      
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 0.8em; color: #999;">Theater Startup Team</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Theater Startup" <noreply@theaterstartup.com>',
      to,
      subject,
      html,
    });
    console.log(`[Email] Sent to ${to}: ${info.messageId} (${status})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("[Email] Error sending email:", error);
    return { success: false, error };
  }
}
