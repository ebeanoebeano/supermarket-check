/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const { firstName, lastName, email, password, secretKey } =
      await req.json();

    console.log(secretKey);
    console.log(process.env.ADMIN_REGISTRATION_SECRET);

    if (secretKey !== process.env.ADMIN_REGISTRATION_SECRET) {
      return NextResponse.json(
        { error: "Invalid registration secret" },
        { status: 403 },
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 },
      );
    }

    const newAdmin = await User.create({
      firstName,
      lastName,
      email,
      password, // Hashed by userSchema.pre("save")
      role: "admin",
      isActive: true,
      emailVerified: true,
    });

    return NextResponse.json(
      {
        message: "Admin account created",
        id: newAdmin._id,
      },
      { status: 201 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
