/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     responses:
 *       201:
 *         description: User created
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { sendVerificationEmail } from "@/app/lib/resend";
import { logger } from "@/app/lib/logger";

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { firstName, lastName, email, password } = await req.json();

    // 1. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 },
      );
    }

    // 2. Generate Verification Metadata (matching your IUser interface)
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 Hours from now

    // 3. Create User
    // The password hashing will be handled by your userSchema.pre("save") hook
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: tokenExpires,
      // explicitly setting these to match your model's intent
      emailVerified: false,
      isPhoneVerified: false,
      isActive: true,
      loginCount: 0,
    });

    // 4. Send Email via Resend
    try {
      await sendVerificationEmail(email, firstName, verificationToken);
    } catch (emailErr: any) {
      logger.error("Resend Email Failure:", emailErr);
      // We continue because the user record is already safely in the DB
    }

    // 5. Return the User (matching your IUser interface, minus secrets)
    const userResponse = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };

    return NextResponse.json(
      {
        message: "Registration successful. Please verify your email.",
        user: userResponse,
      },
      { status: 201 },
    );
  } catch (error: any) {
    logger.error("Registration Route Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
