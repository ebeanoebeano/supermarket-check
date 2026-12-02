/**
 * @swagger
 * /api/orders/{orderNumber}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order by order number
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order";
import { auth } from "@/app/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    const { orderNumber } = await params;

    // Query by orderNumber AND userId to prevent unauthorized access
    const order = await Order.findOne({
      orderNumber: orderNumber,
      userId: session.user.id,
    }).lean();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal Server Error: ${error.message}` },
      { status: 500 },
    );
  }
}
