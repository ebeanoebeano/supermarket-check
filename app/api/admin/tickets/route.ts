/**
 * @swagger
 * /api/admin/tickets:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get tickets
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

/**
 * GET: Admin Support Overview
 * Filters by status, priority, and type.
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const type = searchParams.get("type");
    const search = searchParams.get("search");

    const query: any = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (type) query.type = type;

    if (search) {
      query.$or = [
        { ticketNumber: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .populate("userId", "firstName lastName email")
        .populate("assignedTo", "firstName lastName")
        .sort({ priority: -1, createdAt: -1 }) // Urgent tickets first
        .skip(skip)
        .limit(limit)
        .lean(),
      Ticket.countDocuments(query),
    ]);

    return NextResponse.json({
      tickets,
      pagination: { total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    logger.error("Admin Ticket List Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 },
    );
  }
}

/**
 * POST: Create a ticket on behalf of a user (Admin only)
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    // Body should include userId, subject, content, etc.
    // We wrap the initial message into the array format the schema expects
    const ticketData = {
      ...body,
      messages: [
        {
          sender: "admin",
          senderId: body.adminId, // The ID of the admin creating it
          content: body.content,
        },
      ],
    };

    const newTicket = await Ticket.create(ticketData);
    return NextResponse.json(newTicket, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
