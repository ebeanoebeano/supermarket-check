// app/api/user/addresses/[id]/default/route.ts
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
  try {
    const session = await auth();
    const { id: addressId } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id);
    const address = user.addresses.id(addressId);

    if (!address) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }

    // Set all addresses to non-default, then set this one as default
    user.addresses.forEach((a: any) => (a.isDefault = false));
    address.isDefault = true;

    await user.save();

    return NextResponse.json({
      success: true,
      addresses: user.addresses,
      message: "Default address updated successfully",
    });
  } catch (error) {
    console.error("Error setting default address:", error);
    return NextResponse.json(
      { error: "Failed to set default address" },
      { status: 500 },
    );
  }
}
