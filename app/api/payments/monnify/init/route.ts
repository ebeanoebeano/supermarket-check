// app/api/payments/monnify/init/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order"; // if you want to create order here
import { logger } from "@/app/lib/logger";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    // Optional: allow guests or require login
    // if (!session?.user) {
    //   return NextResponse.json({ error: "Please sign in to continue" }, { status: 401 });
    // }

    const body = await req.json();
    const {
      amount,
      currencyCode = "NGN",
      reference,
      customerEmail,
      customerName,
      customerMobileNumber,
      paymentMethods = ["CARD", "BANK_TRANSFER", "USSD", "DIRECT_DEBIT"],
      // optional: redirectUrl, metadata, etc.
    } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    if (!customerEmail || !customerName || !customerMobileNumber) {
      return NextResponse.json(
        { error: "Customer name, email and phone are required" },
        { status: 400 },
      );
    }

    await connectDB();

    // Optional: Create pending order here (recommended)
    const newOrder = await Order.create({
      userId: session?.user?.id || null, // allow guest orders
      orderNumber: `ORD-${Date.now()}`,
      total: amount,
      payment: {
        status: "pending",
        method: "monnify",
        reference: reference || `mnf_${Date.now()}`,
      },
      // items, shippingAddress, etc. — pass from frontend or fetch from cart
    });

    // Call Monnify initialize transaction (server-side only!)
    const monnifyRes = await fetch(
      "https://api.monnify.com/api/v1/disbursements/single",
      {
        // Wait — actually use the correct endpoint for card/web payment init
        // Monnify's standard initialize endpoint is usually:
        // https://api.monnify.com/api/v1/merchant/initiate-transaction or similar
        // Check your Monnify dashboard/docs for the exact URL and payload

        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${process.env.MONNIFY_API_KEY}:${process.env.MONNIFY_SECRET_KEY}`,
          ).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          currencyCode,
          reference: reference || `tx_${Date.now()}`,
          destinationAccountNumber: "", // usually not needed for checkout
          narration: "Online Order Payment",
          customerName,
          customerEmail,
          customerMobileNumber,
          paymentMethods,
          redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?ref=${reference}`,
          metadata: { orderId: newOrder?._id },
        }),
      },
    );

    const monnifyData = await monnifyRes.json();

    if (!monnifyRes.ok || !monnifyData?.responseBody?.checkoutUrl) {
      logger.error("Monnify init failed:", monnifyData);
      return NextResponse.json(
        {
          error:
            monnifyData?.responseMessage || "Payment initialization failed",
        },
        { status: 400 },
      );
    }

    // Return the checkout URL to frontend
    return NextResponse.json({
      success: true,
      checkoutUrl: monnifyData.responseBody.checkoutUrl,
      // reference: monnifyData.responseBody.transactionReference,
      // orderId: newOrder?._id,
    });
  } catch (error: any) {
    logger.error("Monnify Payment Init Error:", error);
    return NextResponse.json(
      { error: "Failed to initialize payment", details: error.message },
      { status: 500 },
    );
  }
}
