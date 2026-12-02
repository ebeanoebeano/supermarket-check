/**
 * @swagger
 * /api/admin/categories:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get categories
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Category from "@/app/models/Category";
import { logger } from "@/app/lib/logger";

export const dynamic = 'force-dynamic';

/**
 * GET: Fetch all categories for admin
 * Supports optional "tree" structure via query param
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    // Fetch all categories sorted by sortOrder
    const categories = await Category.find({})
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    const { searchParams } = new URL(req.url);
    const buildTree = searchParams.get("tree") === "true";

    if (buildTree) {
      const categoryMap = new Map();
      const tree: any[] = [];

      categories.forEach((cat) => {
        categoryMap.set(cat._id.toString(), { ...cat, children: [] });
      });

      categories.forEach((cat) => {
        const catWithChildren = categoryMap.get(cat._id.toString());
        if (cat.parent) {
          const parent = categoryMap.get(cat.parent.toString());
          if (parent) {
            parent.children.push(catWithChildren);
          } else {
            tree.push(catWithChildren);
          }
        } else {
          tree.push(catWithChildren);
        }
      });
      return NextResponse.json(tree);
    }

    return NextResponse.json(categories);
  } catch (error: any) {
    logger.error("Admin Category List Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 },
    );
  }
}

/**
 * POST: Create a new category
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    // Ensure slug is unique/exists (fallback if not sent by frontend)
    if (!body.slug) {
      body.slug = body.name
        .toLowerCase()
        .replace(/ /g, "-")
        .replace(/[^\w-]+/g, "");
    }

    const newCategory = await Category.create(body);

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Slug or Name already exists" },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
