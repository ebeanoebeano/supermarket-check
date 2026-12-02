/**
 * @swagger
 * /api/admin/orders/{orderNumber}:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get order details
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order";
import { logger } from "@/app/lib/logger";

export const dynamic = 'force-dynamic';

// Note: In Next.js 15+, params is a Promise
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
) {
  try {
    await connectDB();
    // Await the params Promise
    const { orderNumber } = await context.params;

    // We populate both the user and the specific items if needed
    const order = await Order.findOne({ orderNumber })
      .populate("userId", "firstName lastName email phone avatar")
      .populate("items.itemId", "title images brand")
      .lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(order, { status: 200 });
  } catch (error: any) {
    const params = await context.params;
    logger.error(
      `Admin Single Order Fetch Error (${params.orderNumber}):`,
      error,
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
) {
  try {
    await connectDB();
    // Await the params Promise
    const { orderNumber } = await context.params;
    const { status, note, trackingNumber, carrier } = await req.json();

    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Update fields
    if (status) {
      order.status = status;
      order.statusHistory.push({
        status,
        note: note || `Status updated by admin.`,
        changedAt: new Date(),
      });
    }

    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;

    await order.save();

    return NextResponse.json(
      { message: "Order updated successfully", order },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
