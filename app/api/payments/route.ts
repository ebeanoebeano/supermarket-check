/**
 * @swagger
 * /api/payments:
 *   post:
 *     tags: [Payments]
 *     summary: Initialize payment
 *     responses:
 *       200:
 *         description: Payment initialized
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import { logger } from "@/app/lib/logger";
import Order from "@/app/models/Order";

export const dynamic = 'force-dynamic';

const MONNIFY_BASE_URL = process.env.MONNIFY_BASE_URL;
const API_KEY = process.env.MONNIFY_API_KEY;
const SECRET_KEY = process.env.MONNIFY_CLIENT_SECRET;
const CONTRACT_CODE = process.env.MONNIFY_CONTRACT_CODE;

async function getAccessToken() {
  const auth = Buffer.from(`${API_KEY}:${SECRET_KEY}`).toString("base64");
  const res = await fetch(`${MONNIFY_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}` },
    cache: "no-store", // Ensure we don't cache stale tokens
  });
  const data = await res.json();
  return data.responseBody.accessToken;
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    // We expect an orderId to initiate payment for an existing pending order
    const { orderId, customerEmail, customerName } = await req.json();

    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.payment.status === "paid") {
      return NextResponse.json(
        { error: "Order is already paid" },
        { status: 400 },
      );
    }

    const token = await getAccessToken();

    // Initialize Transaction with Monnify
    const monnifyRes = await fetch(
      `${MONNIFY_BASE_URL}/merchant/transactions/init-transaction`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: order.total, // Use the 'total' from your Order model
          customerName: customerName,
          customerEmail: customerEmail,
          paymentReference: order.transactionRef, // Link via your unique transactionRef
          paymentDescription: `Payment for Order ${order.orderNumber}`,
          currencyCode: order.currency || "NGN",
          contractCode: CONTRACT_CODE,
          redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?ref=${order.transactionRef}`,
          metadata: {
            orderId: order._id.toString(),
            orderNumber: order.orderNumber,
          },
        }),
      },
    );

    const monnifyData = await monnifyRes.json();

    if (!monnifyData.requestSuccessful) {
      logger.error("Monnify Initialization Failed", monnifyData);
      throw new Error(monnifyData.responseMessage || "Monnify Init Failed");
    }

    return NextResponse.json(monnifyData.responseBody, { status: 200 });
  } catch (error: any) {
    logger.error("Payment Init Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
