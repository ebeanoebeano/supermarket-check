/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login user
 *     responses:
 *       200:
 *         description: Login successful
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, password } = await req.json();

    // 1. Fetch only what's needed for the session
    // We select "+password" to check it, but we exclude addresses/wishlist by default
    const user = await User.findOne({ email }).select(
      "+password -addresses -wishlist",
    );

    if (!user || !(await user.comparePassword(password))) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Account deactivated" },
        { status: 403 },
      );
    }

    // 2. Update Audit Trail
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save();

    // 3. Thin Response (Identity Only)
    return NextResponse.json(
      {
        message: "Login successful",
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          emailVerified: user.emailVerified,
        },
      },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal Server Error ${error.message}` },
      { status: 500 },
    );
  }
}
