/**
 * @swagger
 * /api/user/tickets:
 *   get:
 *     tags: [User]
 *     summary: Get user tickets
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Ticket from "@/app/models/Ticket";
import { logger } from "@/app/lib/logger";
import { auth } from "@/app/lib/auth";

export const dynamic = 'force-dynamic';

/**
 * GET: Fetch the current user's support history
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Fetch user's tickets, sorted newest first.
    // We lean() for performance and select() to avoid sending all messages in the list view.
    const tickets = await Ticket.find({ userId: session.user.id })
      .select("-messages")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(tickets);
  } catch (error: any) {
    logger.error("Fetch Tickets Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}

/**
 * POST: Create a new support ticket
 * Expects: { subject, content, type, priority?, orderId?, productId?, attachments? }
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      subject,
      content,
      type,
      priority,
      orderId,
      productId,
      attachments,
    } = body;

    // Validation
    if (!subject || !content || !type) {
      return NextResponse.json(
        { error: "Subject, content, and type are required" },
        { status: 400 },
      );
    }

    await connectDB();

    // Create the ticket.
    // The ticketNumber is generated automatically by our pre-save hook.
    const ticket = await Ticket.create({
      userId: session.user.id,
      subject,
      type,
      priority: priority || "medium",
      orderId: orderId || undefined,
      productId: productId || undefined,
      messages: [
        {
          sender: "user",
          senderId: session.user.id,
          content,
          attachments: attachments || [],
        },
      ],
      status: "open",
    });

    return NextResponse.json(
      {
        message: "Ticket created successfully",
        ticketNumber: ticket.ticketNumber,
        id: ticket._id,
      },
      { status: 201 },
    );
  } catch (error: any) {
    logger.error("Ticket Creation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
