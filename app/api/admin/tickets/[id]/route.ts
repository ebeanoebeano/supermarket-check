/**
 * @swagger
 * /api/admin/tickets/{id}:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get ticket by ID
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Ticket from "@/app/models/Ticket";
import { logger } from "@/app/lib/logger";

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;
    const ticket = await Ticket.findById(id)
      .populate("userId", "firstName lastName email phone")
      .populate("orderId", "orderNumber status total")
      .populate("assignedTo", "firstName lastName")
      .populate("messages.senderId", "firstName lastName avatar");

    if (!ticket)
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    return NextResponse.json(ticket);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * PATCH: Reply to ticket, Assign agent, or Change Status
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;
    const { message, status, priority, assignedTo, adminId } = await req.json();

    const ticket = await Ticket.findById(id);
    if (!ticket)
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    // 1. Add Message if provided
    if (message) {
      ticket.messages.push({
        sender: "admin",
        senderId: adminId,
        content: message,
        createdAt: new Date(),
      });

      // If admin replies, auto-set status to 'waiting-customer' unless closing
      if (!status) ticket.status = "waiting-customer";
    }

    // 2. Handle Status Transitions
    if (status) {
      ticket.status = status;
      if (status === "resolved") ticket.resolvedAt = new Date();
      if (status === "closed") ticket.closedAt = new Date();
    }

    // 3. Re-assignment or Priority change
    if (assignedTo) ticket.assignedTo = assignedTo;
    if (priority) ticket.priority = priority;

    await ticket.save();

    return NextResponse.json({ message: "Ticket updated", ticket });
  } catch (error: any) {
    logger.error(`Ticket Update Error:`, error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
