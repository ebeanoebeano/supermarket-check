// app/api/admin/categories/[id]/route.ts
/**
 * @swagger
 * /api/categories/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get category by ID
 *     responses:
 *       200:
 *         description: OK
 *   delete:
 *     tags: [Categories]
 *     summary: Delete a category and its associated Cloudinary images (image + bannerImage)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category MongoDB _id
 *     responses:
 *       200:
 *         description: Category and images deleted successfully
 *       404:
 *         description: Category not found
 *       400:
 *         description: Invalid category ID
 *       500:
 *         description: Server error or failed to delete one or more images
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db"; // adjust path if needed
import Category from "@/app/models/Category"; // adjust path if needed

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(category);
  } catch (error: any) {
    console.error("GET category error:", error);
    return NextResponse.json(
      { error: "Server error", details: error.message },
      { status: 500 },
    );
  }
}
