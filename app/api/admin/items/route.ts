/**
 * @swagger
 * /api/admin/items:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get items
 *     responses:
 *       200:
 *         description: OK
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Item from "@/app/models/Item";
import { generateSku } from "@/app/lib/generateSku";
import Category from "@/app/models/Category";

export const dynamic = 'force-dynamic';

/**
 * GET: Admin Product Management List
 * Supports filtering by stock status, category, and visibility
 */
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

/**
 * POST: Create a new Product
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    // Optional: add some basic validation
    if (!body.title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (!body.category) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 },
      );
    }
    if (body.price <= 0) {
      return NextResponse.json(
        { error: "Price must be positive" },
        { status: 400 },
      );
    }

    // Process comma-separated fields
    const processArrayField = (field: any) => {
      if (!field) return [];

      // If it's already an array, use it
      if (Array.isArray(field)) {
        return field.map((item) => item.trim()).filter((item) => item !== "");
      }

      // If it's a string, try to split it
      if (typeof field === "string") {
        return field
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item !== "");
      }

      return [];
    };

    // Process images - handle both array and comma-separated string
    let processedImages = [];
    if (body.images && body.images.length > 0) {
      if (Array.isArray(body.images)) {
        // If it's an array with a single string that contains commas, split it
        if (
          body.images.length === 1 &&
          typeof body.images[0] === "string" &&
          body.images[0].includes(",")
        ) {
          processedImages = body.images[0]
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item !== "");
        } else {
          processedImages = body.images
            .map((item: any) => item.trim())
            .filter((item: any) => item !== "");
        }
      } else if (typeof body.images === "string") {
        processedImages = body.images
          .split(",")
          .map((item: any) => item.trim())
          .filter((item: any) => item !== "");
      }
    }

    //  Generate SKU server-side
    const sku = generateSku();

    const newItem = await Item.create({
      ...body,
      sku, // override anything coming from frontend
      images:
        processedImages.length > 0 ? processedImages : ["/placeholder.jpg"],
      features: processArrayField(body.features),
      tags: processArrayField(body.tags),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(newItem, { status: 201 });
  } catch (error: any) {
    console.error("Create item error:", error);

    const message =
      error.code === 11000
        ? "Duplicate entry (maybe unique field conflict)"
        : error.message || "Failed to create product";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
