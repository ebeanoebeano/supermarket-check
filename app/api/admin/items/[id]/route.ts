/**
 * @swagger
 * /api/admin/items/{id}:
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
 *   patch:
 *     tags: [Products]
 *     summary: Update a product
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product _id (MongoDB ObjectId)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               slug:
 *                 type: string
 *               sku:
 *                 type: string
 *               brand:
 *                 type: string
 *               price:
 *                 type: number
 *               stockQuantity:
 *                 type: integer
 *               lowStockThreshold:
 *                 type: integer
 *               category:
 *                 type: string
 *                 description: Category ObjectId
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *               description:
 *                 type: string
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               isActive:
 *                 type: boolean
 *               warrantyMonths:
 *                 type: integer
 *               weight:
 *                 type: number
 *               metaTitle:
 *                 type: string
 *               metaDescription:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       400:
 *         description: Invalid request body or validation error
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 *
 *   delete:
 *     tags: [Products]
 *     summary: Delete a product and its Cloudinary images
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product _id (MongoDB ObjectId)
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error (including failed image deletion)
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Item from "@/app/models/Item";
import Category from "@/app/models/Category";

import cloudinary from "cloudinary";

export const dynamic = 'force-dynamic';

// Configure Cloudinary (do this once, preferably in a lib/cloudinary.ts)
cloudinary.v2.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;
    const item = await Item.findById(id).populate("category");
    if (!item)
      return NextResponse.json({ error: "Item not found" }, { status: 404 });

    return NextResponse.json(item);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;

    // Only allow valid ObjectId for updates
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    const body = await req.json();

    // Optional: add more validation here if needed
    if (body.price !== undefined && body.price <= 0) {
      return NextResponse.json(
        { error: "Price must be greater than 0" },
        { status: 400 },
      );
    }
    if (body.stockQuantity !== undefined && body.stockQuantity < 0) {
      return NextResponse.json(
        { error: "Stock quantity cannot be negative" },
        { status: 400 },
      );
    }

    const updatedItem = await Item.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true },
    ).populate("category", "name slug");

    if (!updatedItem) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updatedItem);
  } catch (error: any) {
    console.error("PATCH /api/items/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update product" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 },
      );
    }

    const item = await Item.findById(id);

    if (!item) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Step 1: Try to delete images from Cloudinary
    if (item.images && item.images.length > 0) {
      const publicIds: string[] = item.images
        .map((url: string) => {
          // Remove any query string (?...) first
          const cleanUrl = url.split("?")[0];

          // Extract everything after /upload/...vNNNNNN/
          // This captures folder paths too if present
          const match = cleanUrl.match(
            /\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/i,
          );

          return match ? match[1] : null;
        })
        .filter((id: string): id is string => !!id); // remove nulls

      if (publicIds.length > 0) {
        try {
          console.log("Attempting to delete Cloudinary IDs:", publicIds);

          const result = await cloudinary.v2.api.delete_resources(publicIds, {
            resource_type: "image",
            type: "upload", // change to "private" or "authenticated" if needed
          });

          console.log("Cloudinary delete result:", result);

          // Optional: warn about partial failures but continue
          if (result?.failed && Object.keys(result.failed).length > 0) {
            console.warn(
              "Some images failed to delete from Cloudinary:",
              result.failed,
            );
            // You can choose to fail here if you want to be very strict:
            // return NextResponse.json({ error: "Partial image deletion failure" }, { status: 500 });
          }
        } catch (cloudErr: any) {
          console.error("Cloudinary deletion failed:", cloudErr);
          // Critical: do NOT delete the product if images can't be removed
          return NextResponse.json(
            {
              error:
                "Failed to delete images from Cloudinary. Product remains intact.",
            },
            { status: 500 },
          );
        }
      } else {
        console.log("No valid public IDs found in images array");
      }
    }

    // Step 2: All images deleted (or no images) → safe to delete document
    await Item.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Product and associated images deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE /api/items/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete product" },
      { status: 500 },
    );
  }
}
