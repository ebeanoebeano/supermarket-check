/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Ticket from "@/app/models/Ticket";
import { auth } from "@/app/lib/auth";

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { content, attachments } = await req.json();

    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 400 },
      );
    }

    await connectDB();
    const { id } = await params;

    const ticket = await Ticket.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    if (ticket.status === "closed") {
      return NextResponse.json(
        { error: "Cannot reply to a closed ticket" },
        { status: 400 },
      );
    }

    ticket.messages.push({
      sender: "user",
      senderId: session.user.id,
      content: content.trim(),
      attachments: attachments || [],
      createdAt: new Date(),
    });

    if (ticket.status === "waiting-customer") {
      ticket.status = "in-progress";
    }

    await ticket.save();

    return NextResponse.json(ticket, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
