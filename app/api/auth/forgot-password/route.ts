/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request password reset
 *     responses:
 *       200:
 *         description: Reset email sent
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";
import { logger } from "@/app/lib/logger";
import { sendPasswordResetEmail } from "@/app/lib/resend"; // Use your lib

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email } = await req.json();

    const user = await User.findOne({ email });

    // Standard Security: Don't confirm if email exists or not
    if (!user) {
      return NextResponse.json({
        message: "If an account exists, a reset link has been sent.",
      });
    }

    // Generate token and expiry
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.emailVerificationToken = resetToken;
    user.emailVerificationExpires = new Date(Date.now() + 3600000); // 1 hour
    await user.save();

    // Trigger email via Lib
    try {
      await sendPasswordResetEmail(email, resetToken);
    } catch (emailErr: any) {
      // Log it, but don't break the response.
      // User can always retry if they don't get the mail.
      logger.error("Failed to send reset email:", emailErr);
    }

    return NextResponse.json({
      message: "If an account exists, a reset link has been sent.",
    });
  } catch (error: any) {
    logger.error("Forgot Password Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
