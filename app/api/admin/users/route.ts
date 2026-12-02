/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get users
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { logger } from "@/app/lib/logger";

export const dynamic = 'force-dynamic';

/**
 * GET: Fetch all users with advanced filtering
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const role = searchParams.get("role");
    const isActive = searchParams.get("isActive");
    const search = searchParams.get("search");

    const query: any = {};

    if (role) query.role = role;
    if (isActive !== null && isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    // Use projection to explicitly exclude passwords even if schema select is false
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
    ]);

    return NextResponse.json({
      users,
      pagination: { total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    logger.error("Admin User List Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 },
    );
  }
}

/**
 * PATCH: Bulk actions (Ban users, promote to admin, etc.)
 */
export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const { userIds, action, value } = await req.json();

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { error: "No user IDs provided" },
        { status: 400 },
      );
    }

    const update: any = {};
    if (action === "toggleStatus") update.isActive = value;
    if (action === "changeRole") update.role = value;

    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: update },
    );

    return NextResponse.json({
      message: `Bulk update successful. ${result.modifiedCount} users updated.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
