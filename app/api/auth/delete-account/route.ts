/**
 * @swagger
 * /api/auth/delete-account:
 *   delete:
 *     tags: [Auth]
 *     summary: Delete user account
 *     responses:
 *       200:
 *         description: Account deleted
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db"; // adjust path if needed
import User from "@/app/models/User"; // adjust path if needed
import { getCurrentUser, unauthorized } from "@/app/lib/auth"; // your auth helper

export const dynamic = 'force-dynamic';

export async function DELETE(req: NextRequest) {
  // 1. Authenticate the user
  const userData = await getCurrentUser(req);

  if (!userData) {
    return unauthorized(); // returns { error: "Unauthorized" }, 401
  }

  // 2. Connect to database
  try {
    await connectDB();
  } catch (err: any) {
    return NextResponse.json({ error: err }, { status: 500 });
  }

  // 3. Delete the user
  try {
    const deletedUser = await User.findByIdAndDelete(userData.id);

    if (!deletedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("Delete account error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to delete account" },
      { status: 500 },
    );
  }
}
