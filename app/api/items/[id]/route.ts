/**
 * @swagger
 * /api/items/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get item by ID or slug
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product _id or slug
 *     responses:
 *       200:
 *         description: Product found
 *       404:
 *         description: Product not found
 *
 *
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Item from "@/app/models/Item";
import Category from "@/app/models/Category";

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;

    // Check if the id is a MongoDB ObjectId or a slug
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

    let item;
    if (isObjectId) {
      // Search by _id
      item = await Item.findOne({ _id: id, isActive: true })
        .populate("category", "name slug")
        .lean();
    } else {
      // Search by slug
      item = await Item.findOne({ slug: id, isActive: true })
        .populate("category", "name slug")
        .lean();
    }

    if (!item) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(item);
  } catch (error: any) {
    return NextResponse.json(
      { error: `Internal Server Error: ${error.message}` },
      { status: 500 },
    );
  }
}
