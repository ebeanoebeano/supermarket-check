// app/api/user/addresses/[id]/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { auth } from "@/app/lib/auth";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const updateData = await req.json();
  const { id: addressId } = await params;

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const user = await User.findById(session.user.id);
  const address = user.addresses.id(addressId);

  if (!address)
    return NextResponse.json({ error: "Address not found" }, { status: 404 });

  // Handle setting as default
  if (updateData.isDefault) {
    user.addresses.forEach((a: any) => (a.isDefault = false));
  }

  address.set(updateData);
  await user.save();
  return NextResponse.json(user.addresses);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const { id: addressId } = await params;

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  await User.findByIdAndUpdate(session.user.id, {
    $pull: { addresses: { _id: addressId } },
  });

  return NextResponse.json({ message: "Address deleted" });
}
