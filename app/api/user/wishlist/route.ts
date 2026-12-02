/**
 * @swagger
 * /api/user/wishlist:
 *   get:
 *     tags: [User]
 *     summary: Get wishlist
 *     responses:
 *       200:
 *         description: OK
 */

import { auth } from "@/app/lib/auth";
import connectDB from "@/app/lib/db";
import Item from "@/app/models/Item";
import User from "@/app/models/User";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const user = await User.findById(session.user.id).populate({
    path: "wishlist.item",
    model: Item,
    select: "title price images slug stockQuantity",
  });

  return NextResponse.json(user.wishlist);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const { itemId } = await req.json();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  // Avoid duplicates: Use $addToSet (Mongoose handles the unique check for us)
  const user = await User.findByIdAndUpdate(
    session?.user.id,
    {
      $addToSet: { wishlist: { item: itemId } },
    },
    { new: true },
  );

  return NextResponse.json(user.wishlist);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("itemId");

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  await User.findByIdAndUpdate(session?.user.id, {
    $pull: { wishlist: { item: itemId } },
  });

  return NextResponse.json({ message: "Removed from wishlist" });
}
