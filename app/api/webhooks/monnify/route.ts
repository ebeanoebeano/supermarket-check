/**
 * @swagger
 * /api/webhooks/monnify:
 *   post:
 *     tags: [Webhooks]
 *     summary: Monnify webhook
 *     responses:
 *       200:
 *         description: Webhook received
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { logger } from "@/app/lib/logger";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order";
import User from "@/app/models/User";
import { sendOrderConfirmationEmail } from "@/app/lib/resend";

export const dynamic = 'force-dynamic';

const MONNIFY_SECRET = process.env.MONNIFY_CLIENT_SECRET!;
const MONNIFY_WEBHOOK_IP = "35.242.133.146";

export async function POST(req: NextRequest) {
  try {
    // 1. IP Whitelisting (Security Layer)
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      (req as any).ip ||
      "unknown";

    if (
      process.env.NODE_ENV === "production" &&
      clientIp !== MONNIFY_WEBHOOK_IP
    ) {
      logger.warn(`Unauthorized IP attempt: ${clientIp}`);
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Validate Signature (HMAC SHA512)
    const rawBody = await req.text();
    const signature = req.headers.get("monnify-signature");
    const computedHash = crypto
      .createHmac("sha512", MONNIFY_SECRET)
      .update(rawBody)
      .digest("hex");

    if (computedHash !== signature) {
      logger.error("Invalid Monnify signature mismatch");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // 3. Parse Payload & Identify Event
    const payload = JSON.parse(rawBody);
    const { eventType, eventData } = payload;

    // Fast-exit if it's not a success event
    if (
      eventType !== "SUCCESSFUL_TRANSACTION" &&
      eventType !== "SUCCESSFUL_COLLECTION"
    ) {
      return NextResponse.json({ message: "Event ignored" }, { status: 200 });
    }

    /**
     * 4. Processing logic
     * NOTE: In Monnify, 'paymentReference' matches the custom ID we sent them.
     */
    const ourRef = eventData.paymentReference;
    const gatewayRef = eventData.transactionReference;

    // We await the processing here for financial integrity
    await connectDB();

    // Find our order using the reference we generated
    const order = await Order.findOne({ transactionRef: ourRef });

    if (!order) {
      logger.error(`CRITICAL: Order not found for reference: ${ourRef}`);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Deduplication: If order is already paid, acknowledge and stop
    if (order.payment.status === "paid") {
      return NextResponse.json(
        { message: "Already processed" },
        { status: 200 },
      );
    }

    // 5. Update Order Status
    order.payment.status = "paid";
    order.payment.paidAt = new Date(eventData.paidOn);
    order.payment.amountPaid = eventData.amountPaid;
    order.payment.transactionId = gatewayRef; // Store Monnify's internal ID
    order.status = "processing"; // Move from 'pending' to 'processing'

    // Record the status change in history
    order.statusHistory.push({
      status: "processing",
      note: `Payment successful via ${eventData.paymentMethod}. Monnify Ref: ${gatewayRef}`,
    });

    await order.save();

    // 6. User Tokenization (Save Card for future use)
    const card = eventData.cardDetails;
    if (card && card.reusable === true) {
      try {
        await User.findByIdAndUpdate(order.userId, {
          $addToSet: {
            paymentMethods: {
              cardToken: card.cardToken,
              lastFour: card.last4,
              cardType: card.cardType,
              expMonth: card.expMonth,
              expYear: card.expYear,
              isDefault: false,
            },
          },
        });
        logger.info(`Saved reusable card token for User: ${order.userId}`);
      } catch (userErr: any) {
        logger.error("Failed to save payment method to user profile", userErr);
        // We don't fail the whole webhook if card saving fails
      }
    }

    logger.info(`Successfully processed Order: ${order.orderNumber}`);

    // 6b. Send order confirmation email to the customer
    try {
      const user = await User.findById(order.userId).select("email firstName");
      if (user) {
        await sendOrderConfirmationEmail(user.email, user.firstName || "there", {
          orderNumber: order.orderNumber,
          total: order.total,
          currency: order.currency,
          items: order.items.map((it: any) => ({
            name: it.name,
            quantity: it.quantity,
            subtotal: it.subtotal,
            image: it.image,
          })),
          shippingAddress: order.shippingAddress
            ? {
                fullName: order.shippingAddress.fullName,
                addressLine1: order.shippingAddress.addressLine1,
                city: order.shippingAddress.city,
                state: order.shippingAddress.state,
                country: order.shippingAddress.country,
              }
            : undefined,
        });
        logger.info(`Order confirmation email sent to ${user.email}`);
      }
    } catch (emailErr: any) {
      logger.error("Failed to send order confirmation email", emailErr);
      // Don't fail the webhook if email fails
    }

    // 7. Acknowledge Receipt
    return NextResponse.json(
      { message: "Processed Successfully" },
      { status: 200 },
    );
  } catch (error: any) {
    logger.error("Webhook Route Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
