// app/api/user/addresses/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { auth } from "@/app/lib/auth";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

/**
 * @swagger
 * /api/user/addresses:
 *   get:
 *     tags: [User]
 *     summary: Get all addresses for the authenticated user
 *     description: Returns the array of addresses saved by the current user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved user addresses
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   isDefault:
 *                     type: boolean
 *                   fullName:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   addressLine1:
 *                     type: string
 *                   addressLine2:
 *                     type: string
 *                   city:
 *                     type: string
 *                   state:
 *                     type: string
 *                   postalCode:
 *                     type: string
 *                   country:
 *                     type: string
 *                   type:
 *                     type: string
 *                     enum: [home, work, other]
 *       401:
 *         description: Unauthorized - user not authenticated
 *       500:
 *         description: Server error
 */
export async function GET() {
  try {
    // 1. Authenticate user
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized - please sign in" },
        { status: 401 },
      );
    }

    // 2. Connect to database
    await connectDB();

    // 3. Find user and select only the addresses field
    const user = await User.findById(session.user.id)
      .select("addresses")
      .lean(); // lean() = faster, plain JS object

    // 4. If user not found (very rare if session is valid)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 5. Return only the addresses array
    return NextResponse.json(user.addresses || []);
  } catch (error: any) {
    console.error("GET /api/user/addresses error:", error);
    return NextResponse.json(
      { error: "Failed to fetch addresses", details: error.message },
      { status: 500 },
    );
  }
}

// Keep your existing POST handler below
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const newAddress = await req.json();
  await connectDB();
  const user = await User.findById(session.user.id);

  // Logic: If this is the first address, make it default automatically
  if (user.addresses.length === 0) newAddress.isDefault = true;
  // Logic: If user marks this as default, unset others
  if (newAddress.isDefault) {
    user.addresses.forEach((a: any) => (a.isDefault = false));
  }

  user.addresses.push(newAddress);
  await user.save();

  // Return the updated addresses array (consistent with GET)
  return NextResponse.json(user.addresses);
}
