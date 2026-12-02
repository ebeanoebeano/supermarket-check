/**
 * @swagger
 * /api/admin/payments/{transactionId}:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get payment details
 *     responses:
 *       200:
 *         description: OK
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

    // We search by our internal transactionRef
    const { transactionId } = await params;
    const order = await Order.findOne({ transactionRef: transactionId })
      .populate("userId", "firstName lastName email")
      .lean();

    if (!order) {
      return NextResponse.json(
        { error: "Payment record not found" },
        { status: 404 },
      );
    }

    // Returning the payment sub-object and the status history for the audit trail
    return NextResponse.json({
      orderNumber: order.orderNumber,
      transactionRef: order.transactionRef,
      payment: order.payment,
      status: order.status,
      statusHistory: order.statusHistory,
      customer: order.userId,
      amount: order.total,
      date: order.createdAt,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal Server Error: ${error.message}` },
      { status: 500 },
    );
  }
}
