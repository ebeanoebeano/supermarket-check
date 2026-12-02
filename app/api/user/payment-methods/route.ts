/**
 * @swagger
 * /api/user/payment-methods:
 *   get:
 *     tags: [User]
 *     summary: Get user payment methods
 *     responses:
 *       200:
 *         description: OK
 */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { auth } from "@/app/lib/auth";

export const dynamic = 'force-dynamic';

/**
 * GET: List all saved payment methods for the user
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const user = await User.findById(session.user.id).select("paymentMethods");

  // Never return the full token to the frontend if you don't have to;
  // Just return the display info and a local ID.
  return NextResponse.json(user.paymentMethods);
}

/**
 * DELETE: Remove a saved card
 */
export async function DELETE(req: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  const methodId = searchParams.get("id");

  if (!session?.user?.id)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  await User.findByIdAndUpdate(session.user.id, {
    $pull: { paymentMethods: { _id: methodId } },
  });

  return NextResponse.json({ message: "Payment method removed" });
}
