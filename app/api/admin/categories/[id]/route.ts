/**
 * @swagger
 * /api/admin/categories/{id}:
 *   patch:
 *     tags: [Admin]
 *     summary: Admin - update category
 *     responses:
 *       200:
 *         description: Updated
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Category from "@/app/models/Category";
import cloudinary from "cloudinary";

export const dynamic = 'force-dynamic';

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
    const { id } = await params; // Await the params
    const category = await Category.findById(id).populate("parent", "name");

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(category);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params; // Await the params
    const body = await req.json();

    // Find the category
    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );
    }

    // Update fields manually to trigger the 'save' middleware for circular ref check
    Object.keys(body).forEach((key) => {
      (category as any)[key] = body[key];
    });

    await category.save();

    return NextResponse.json(category);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;

    // Validate ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        { error: "Invalid category ID" },
        { status: 400 },
      );
    }

    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );
    }

    // ────────────────────────────────────────────────
    // Mirror item deletion logic — but only for category.image
    // ────────────────────────────────────────────────

    // Step 1: Try to delete category.image from Cloudinary (mirror item logic)
    // Step 1: Try to delete category.image from Cloudinary (mirror item logic)
    if (category.image && typeof category.image === "string") {
      const cleanUrl = category.image.split("?")[0];

      const match = cleanUrl.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/i);

      const publicId = match ? match[1] : null;

      if (publicId) {
        try {
          console.log("Attempting to delete category image:", publicId);

          const result = await cloudinary.v2.api.delete_resources([publicId], {
            resource_type: "image",
            type: "upload",
          });

          console.log("Cloudinary delete result:", result);

          if (result?.failed && Object.keys(result.failed).length > 0) {
            return NextResponse.json(
              {
                error:
                  "Failed to delete category image from Cloudinary. Category remains intact.",
              },
              { status: 500 },
            );
          }
        } catch (cloudErr: any) {
          console.error("Cloudinary deletion failed:", cloudErr);
          return NextResponse.json(
            {
              error:
                "Failed to delete category image from Cloudinary. Category not deleted for safety.",
            },
            { status: 500 },
          );
        }
      } else {
        console.log("No valid public ID found for category.image");
      }
    }

    // ────────────────────────────────────────────────
    // If we reached here → image deletion succeeded (or no image existed)
    // ────────────────────────────────────────────────
    await Category.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Category and associated image deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE /api/categories/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete category" },
      { status: 500 },
    );
  }
}
