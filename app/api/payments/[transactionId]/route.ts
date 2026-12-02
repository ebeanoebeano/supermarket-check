/**
 * @swagger
 * /api/payments/{transactionId}:
 *   get:
 *     tags: [Payments]
 *     summary: Verify payment
 *     responses:
 *       200:
 *         description: Payment verified
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order";

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ transactionId: string }> },
) {
  try {
    await connectDB();
    const { transactionId } = await params;

    // Use transactionRef (the one sent to Monnify) to find the order
    const order = await Order.findOne({ transactionRef: transactionId }).select(
      "status payment orderNumber total items",
    );

    if (!order) {
      return NextResponse.json(
        { error: "Order record not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        status: order.status,
        paymentStatus: order.payment.status,
        orderNumber: order.orderNumber,
        total: order.total,
        itemCount: order.items.length,
      },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal Error: ${error.message}` },
      { status: 500 },
    );
  }
}
