// app/api/admin/items/bulk/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Item from "@/app/models/Item";
import Category from "@/app/models/Category";
import { generateSku } from "@/app/lib/generateSku";
import * as XLSX from "xlsx";

/**
 * @swagger
 * /api/items/bulk:
 *   post:
 *     tags: [Products]
 *     summary: Create multiple products from Excel/CSV
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               hasHeaders:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Products created successfully
 *       400:
 *         description: Invalid file or data
 *       500:
 *         description: Server error
 */

// Runtime configuration
export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = 'force-dynamic'; // 60 seconds for bulk operations

// Type definitions
interface BulkUploadResult {
  created: number;
  failed: number;
  errors: string[];
  items: any[];
}

interface RowData {
  title?: string;
  slug?: string;
  price?: string | number;
  stockquantity?: string | number;
  category?: string;
  brand?: string;
  description?: string;
  features?: string;
  tags?: string;
  sku?: string;
}

// Constants
const REQUIRED_FIELDS = [
  "title",
  "price",
  "stockquantity",
  "category",
] as const;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
];

// Helper Functions
const normalizeHeader = (header: string): string => {
  return String(header).toLowerCase().replace(/\s+/g, "").trim();
};

const processArrayField = (field: any): string[] => {
  if (!field) return [];

  if (Array.isArray(field)) {
    return field
      .map((item) => String(item).trim())
      .filter((item) => item !== "");
  }

  if (typeof field === "string") {
    // Support both comma and pipe separators
    const separator = field.includes("|") ? "|" : ",";
    return field
      .split(separator)
      .map((item) => item.trim())
      .filter((item) => item !== "");
  }

  return [];
};

const generateSlugFromTitle = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const ensureUniqueSlug = async (baseSlug: string): Promise<string> => {
  let slug = baseSlug;
  let counter = 1;

  while (await Item.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

const findOrCreateCategory = async (categoryInput: string) => {
  const trimmedInput = categoryInput.trim();

  // Try to find category by name or slug (case-insensitive)
  let category = await Category.findOne({
    $or: [
      { name: new RegExp(`^${trimmedInput}$`, "i") },
      { slug: new RegExp(`^${trimmedInput}$`, "i") },
    ],
  });

  // If category not found by name/slug, check if it's an ObjectId
  if (!category && /^[0-9a-fA-F]{24}$/.test(trimmedInput)) {
    category = await Category.findById(trimmedInput);
  }

  // If still not found, create a new category
  if (!category) {
    const slug = generateSlugFromTitle(trimmedInput);
    category = await Category.create({
      name: trimmedInput,
      slug,
      isActive: true,
    });
  }

  return category;
};

const validateRowData = (rowData: RowData, rowNumber: number): void => {
  // Check required fields
  const missingFields = REQUIRED_FIELDS.filter(
    (field) => !rowData[field] || String(rowData[field]).trim() === "",
  );

  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
  }

  // Validate price
  const price = parseFloat(String(rowData.price).replace(/,/g, ""));
  if (isNaN(price) || price <= 0) {
    throw new Error(
      `Invalid price: must be a positive number (got ${rowData.price})`,
    );
  }

  // Validate stock quantity
  const stockQuantity = parseInt(String(rowData.stockquantity));
  if (isNaN(stockQuantity) || stockQuantity < 0) {
    throw new Error(
      `Invalid stock quantity: must be a non-negative number (got ${rowData.stockquantity})`,
    );
  }
};

const processRow = async (
  rowData: RowData,
  rowNumber: number,
): Promise<any> => {
  // Validate the row
  validateRowData(rowData, rowNumber);

  // Find or create category
  const category = await findOrCreateCategory(rowData.category!);
  const categoryId = category._id;

  // Generate or validate slug
  let slug = rowData.slug?.trim() || "";
  if (!slug) {
    const baseSlug = generateSlugFromTitle(rowData.title!);
    slug = await ensureUniqueSlug(baseSlug);
  } else {
    // Ensure provided slug is unique
    slug = await ensureUniqueSlug(slug);
  }

  // Prepare item data
  const itemData = {
    title: String(rowData.title).trim(),
    slug,
    price: parseFloat(String(rowData.price).replace(/,/g, "")),
    stockQuantity: parseInt(String(rowData.stockquantity)),
    category: categoryId,
    brand: rowData.brand?.trim() || undefined,
    sku: rowData.sku?.trim() || generateSku(),
    description: rowData.description?.trim() || "",
    features: processArrayField(rowData.features),
    tags: processArrayField(rowData.tags),
    images: [],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Check if item already exists by title (case-insensitive)
  const existingItem = await Item.findOne({
    title: new RegExp(`^${itemData.title}$`, "i"),
  });

  if (existingItem) {
    throw new Error(`Item with title "${itemData.title}" already exists`);
  }

  // Create the item
  const newItem = await Item.create(itemData);
  return newItem;
};

export async function POST(req: NextRequest) {
  try {
    // Connect to database
    await connectDB();

    // Parse form data
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const hasHeaders = formData.get("hasHeaders") !== "false";

    // Validate file existence
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error:
            "Invalid file type. Please upload an Excel (.xlsx, .xls) or CSV file",
          allowedTypes: ALLOWED_MIME_TYPES,
        },
        { status: 400 },
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB`,
          maxSize: MAX_FILE_SIZE,
        },
        { status: 400 },
      );
    }

    // Read the file
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "buffer" });

    // Get first sheet
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert to array of arrays format for consistent processing
    const rawData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1, // Return array of arrays
      raw: false, // Get strings, not raw numbers
      defval: "", // Default value for empty cells
    }) as any[][];

    // Validate data exists
    if (!rawData || rawData.length === 0) {
      return NextResponse.json(
        { error: "File is empty or contains no data" },
        { status: 400 },
      );
    }

    // Extract headers and rows
    let headers: string[];
    let rows: any[][];

    if (hasHeaders) {
      if (rawData.length < 2) {
        return NextResponse.json(
          {
            error:
              "File must contain at least one data row in addition to headers",
          },
          { status: 400 },
        );
      }
      headers = rawData[0].map(String);
      rows = rawData.slice(1);
    } else {
      // Use default headers if no headers provided
      headers = [
        "title",
        "slug",
        "price",
        "stockQuantity",
        "category",
        "brand",
        "description",
        "features",
        "tags",
        "sku",
      ];
      rows = rawData;
    }

    // Normalize headers (lowercase, remove spaces)
    const normalizedHeaders = headers.map(normalizeHeader);

    // Validate that required columns exist
    const missingColumns = REQUIRED_FIELDS.filter(
      (field) => !normalizedHeaders.includes(field),
    );

    if (missingColumns.length > 0) {
      return NextResponse.json(
        {
          error: `Missing required columns: ${missingColumns.join(", ")}`,
          requiredColumns: [...REQUIRED_FIELDS],
          foundColumns: normalizedHeaders,
        },
        { status: 400 },
      );
    }

    // Process rows
    const results: BulkUploadResult = {
      created: 0,
      failed: 0,
      errors: [],
      items: [],
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = hasHeaders ? i + 2 : i + 1; // Excel is 1-indexed

      try {
        // Skip completely empty rows
        if (
          !row ||
          row.length === 0 ||
          row.every((cell) => !cell || String(cell).trim() === "")
        ) {
          continue;
        }

        // Create row object from headers and values
        const rowData: RowData = {};
        for (let j = 0; j < normalizedHeaders.length; j++) {
          const header = normalizedHeaders[j];
          const value = row[j];

          if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
          ) {
            rowData[header as keyof RowData] = String(value).trim();
          }
        }

        // Process the row
        const newItem = await processRow(rowData, rowNumber);
        results.items.push(newItem);
        results.created++;
      } catch (error: any) {
        const errorMessage = `Row ${rowNumber}: ${error.message || "Unknown error"}`;
        results.errors.push(errorMessage);
        results.failed++;

        // Log detailed error for debugging
        console.error(`Error processing row ${rowNumber}:`, error);
      }
    }

    // Calculate success rate
    const totalProcessed = results.created + results.failed;
    const successRate =
      totalProcessed > 0
        ? ((results.created / totalProcessed) * 100).toFixed(2) + "%"
        : "0%";

    return NextResponse.json(
      {
        success: true,
        message: `Processed ${totalProcessed} rows`,
        summary: {
          total: totalProcessed,
          created: results.created,
          failed: results.failed,
          successRate,
        },
        errors: results.errors,
        // Don't return full items to reduce response size
        itemCount: results.items.length,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Bulk upload error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to process file",
        details: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
