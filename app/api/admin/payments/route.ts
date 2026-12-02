/**
 * @swagger
 * /api/admin/payments:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get payments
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

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status"); // paid, failed, pending
    const search = searchParams.get("search");

    const query: any = {};

    if (status) query["payment.status"] = status;
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { transactionRef: { $regex: search, $options: "i" } },
        { "payment.transactionId": { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [payments, total, stats] = await Promise.all([
      Order.find(query)
        .select("orderNumber transactionRef payment total createdAt userId")
        .populate("userId", "firstName lastName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
      // Aggregate total successful revenue for the current filter
      Order.aggregate([
        { $match: { ...query, "payment.status": "paid" } },
        { $group: { _id: null, totalRevenue: { $sum: "$total" } } },
      ]),
    ]);

    return NextResponse.json({
      payments,
      totalRevenue: stats[0]?.totalRevenue || 0,
      pagination: { total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    logger.error("Admin Payment Logs Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment logs" },
      { status: 500 },
    );
  }
}
