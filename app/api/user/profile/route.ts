/**
 * @swagger
 * /api/user/profile:
 *   get:
 *     tags: [User]
 *     summary: Get user profile
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse, NextRequest } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { auth } from "@/app/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  // Exclude sensitive fields and sub-arrays to keep it light
  const user = await User.findById(session.user.id).select("-password");
  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  // Senior Tip: Whitelist allowed fields to prevent "mass assignment" vulnerabilities
  const allowedUpdates = ["firstName", "lastName", "phone", "avatar"];
  const updates: any = {};

  allowedUpdates.forEach((field) => {
    if (body[field] !== undefined) updates[field] = body[field];
  });

  await connectDB();
  const user = await User.findByIdAndUpdate(
    session.user.id,
    { $set: updates },
    { new: true, runValidators: true },
  ).select("-password");

  return NextResponse.json(user);
}
