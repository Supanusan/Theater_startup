/**
 * app/api/payhere/hash/route.ts
 * POST /api/payhere/hash
 *
 * Generates the MD5 hash required by PayHere for secure checkout.
 * Formula: MD5(merchant_id + order_id + formatted_amount + currency + MD5(merchant_secret).toUpperCase()).toUpperCase()
 *
 * NEVER compute this on the client — the Merchant Secret must stay server-side.
 */

import { NextRequest, NextResponse } from "next/server";
import md5 from "md5";

export async function POST(request: NextRequest) {
  try {
    const { orderId, amount, currency } = await request.json();

    if (!orderId || amount === undefined || !currency) {
      return NextResponse.json(
        { message: "orderId, amount, and currency are required" },
        { status: 400 }
      );
    }

    const merchantId = process.env.PAYHERE_MERCHANT_ID!;
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET!;

    if (!merchantId || !merchantSecret) {
      return NextResponse.json(
        { message: "PayHere credentials not configured" },
        { status: 500 }
      );
    }

    // Format amount to 2 decimal places as required by PayHere
    const formattedAmount = parseFloat(amount).toFixed(2);

    // Step 1: Hash the merchant secret
    const hashedSecret = md5(merchantSecret).toUpperCase();

    // Step 2: Build and hash the final string
    const hashString = `${merchantId}${orderId}${formattedAmount}${currency}${hashedSecret}`;
    const hash = md5(hashString).toUpperCase();

    return NextResponse.json({ hash, merchantId, formattedAmount }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/payhere/hash]", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
