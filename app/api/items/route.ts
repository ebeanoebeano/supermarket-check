/**
 * @swagger
 * /api/items:
 *   get:
 *     tags: [Products]
 *     summary: Get all items
 *     responses:
 *       200:
 *         description: OK
 *
 *   post:
 *     tags: [Products]
 *     summary: Create a new product
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - price
 *               - stockQuantity
 *               - category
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
 *               category:
 *                 type: string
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
 *     responses:
 *       201:
 *         description: Product created
 *       400:
 *         description: Invalid input
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Item from "@/app/models/Item";
import Category from "@/app/models/Category";

export const dynamic = 'force-dynamic';

// app/api/items/route.ts
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    // Get query parameters
    const search = searchParams.get("q");
    const categorySlug = searchParams.get("category");
    const brand = searchParams.get("brand");
    const minPrice = Number(searchParams.get("minPrice")) || 0;
    const maxPrice = Number(searchParams.get("maxPrice")) || Infinity;
    const sort = searchParams.get("sort") || "-createdAt";

    // DEBUG: Log the brand parameter
    console.log("Brand filter parameter:", brand);
    console.log("Brand filter type:", typeof brand);

    // Pagination
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.max(
      1,
      Math.min(50, Number(searchParams.get("limit")) || 12),
    );
    const skip = (page - 1) * limit;

    // Build the filter
    const filter: any = { isActive: true };

    if (search) {
      filter.$text = { $search: search };
    }

    if (brand) {
      filter.brand = { $regex: new RegExp(`^${brand}$`, "i") };
    }
    // Handle category filtering by slug
    if (categorySlug) {
      // First find the category by slug
      const category = await Category.findOne({ slug: categorySlug });
      if (category) {
        filter.category = category._id; // Use the ObjectId reference
      } else {
        // If category not found, return empty results
        return NextResponse.json({
          items: [],
          pagination: {
            total: 0,
            page,
            pages: 0,
            hasMore: false,
          },
        });
      }
    }

    // Price filtering
    filter.price = { $gte: minPrice, $lte: maxPrice };

    // Execute query
    const itemsQuery = Item.find(filter)
      .sort(
        sort === "relevance" && search
          ? { score: { $meta: "textScore" } }
          : sort,
      )
      .skip(skip)
      .limit(limit)
      .populate("category", "name slug") // Populate category details
      .lean();

    const [items, totalCount] = await Promise.all([
      itemsQuery,
      Item.countDocuments(filter),
    ]);

    return NextResponse.json({
      items,
      pagination: {
        total: totalCount,
        page,
        pages: Math.ceil(totalCount / limit),
        hasMore: page * limit < totalCount,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: `Failed to fetch items: ${error.message}` },
      { status: 500 },
    );
  }
}
