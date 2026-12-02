/**
 * @swagger
 * /api/admin/orders:
 *   get:
 *     tags: [Admin]
 *     summary: Admin - get orders
 *     responses:
 *       200:
 *         description: OK
 *   post:
 *     tags: [Orders]
 *     summary: Create a new order (checkout)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *               - shippingAddress
 *               - payment
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [itemId, name, price, quantity, subtotal]
 *               shippingAddress:
 *                 type: object
 *                 required: [fullName, phone, addressLine1, city, state, postalCode]
 *               billingAddress:
 *                 type: object
 *               payment:
 *                 type: object
 *                 required: [method]
 *               discountCode:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order";
import { logger } from "@/app/lib/logger";
import { auth } from "@/app/lib/auth";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    // Pagination & Search Filters
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search"); // For orderNumber or transactionRef

    const query: any = {};

    // Filter by Status
    if (status) query.status = status;

    // Filter by Date Range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Search by Reference or Order Number
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { transactionRef: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("userId", "firstName lastName email") // Get customer basics
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
    ]);

    return NextResponse.json(
      {
        orders,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit),
        },
      },
      { status: 200 },
    );
  } catch (error: any) {
    logger.error("Admin Order List Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    // 1. Auth check (adjust to your auth system)
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    // For now, assume userId comes from body (temporary – replace with auth)
    const body = await req.json();
    const {
      items,
      shippingAddress,
      billingAddress,
      payment, // { method: "monnify" | "card" | "cod" | ... }
      discountCode,
      notes, // optional
    } = body;

    // 2. Basic validation
    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items array is required and cannot be empty" },
        { status: 400 },
      );
    }
    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.addressLine1
    ) {
      return NextResponse.json(
        { error: "Valid shipping address required" },
        { status: 400 },
      );
    }
    if (!payment?.method) {
      return NextResponse.json(
        { error: "Payment method required" },
        { status: 400 },
      );
    }

    // 3. Validate & snapshot items (prevent price/name drift)
    let subtotal = 0;
    const validatedItems = items.map((item: any) => {
      const {
        itemId,
        name,
        slug,
        image,
        price,
        variant,
        quantity,
        subtotal: itemSubtotal,
      } = item;

      if (!itemId || !name || !price || !quantity || quantity < 1) {
        throw new Error("Invalid item data");
      }

      const calculatedSubtotal = price * quantity;
      if (Math.abs(calculatedSubtotal - (itemSubtotal || 0)) > 0.01) {
        throw new Error(`Subtotal mismatch for item ${name}`);
      }

      subtotal += calculatedSubtotal;

      return {
        itemId,
        name,
        slug: slug || "",
        image: image || "",
        price: Number(price),
        variant: variant || {},
        quantity: Number(quantity),
        subtotal: calculatedSubtotal,
      };
    });

    // 4. Calculate totals (you can expand with real shipping/tax logic)
    const shippingCost = 1500; // ← TODO: calculate based on address/weight
    const tax = 0; // ← TODO: implement tax rules
    let discount = 0; // ← TODO: validate discountCode & apply

    if (discountCode) {
      // Example placeholder – replace with real coupon logic
      discount = 500;
    }

    const total = subtotal + shippingCost + tax - discount;

    // 5. Create order
    const newOrder = await Order.create({
      userId,
      items: validatedItems,
      subtotal: Number(subtotal.toFixed(2)),
      shippingCost: Number(shippingCost.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      discountCode: discountCode || null,
      total: Number(total.toFixed(2)),
      currency: "NGN",
      shippingAddress,
      billingAddress: billingAddress || shippingAddress, // fallback to shipping
      payment: {
        method: payment.method,
        status: "pending",
        // transactionId, paidAt, amountPaid → filled later by webhook
      },
      status: "pending",
      statusHistory: [
        {
          status: "pending",
          changedAt: new Date(),
          note: "Order created via checkout",
        },
      ],
      // orderNumber & transactionRef auto-generated by pre-validate hook
      notes: notes || null,
    });

    // 6. Return success
    return NextResponse.json(
      {
        message: "Order created successfully",
        order: {
          _id: newOrder._id,
          orderNumber: newOrder.orderNumber,
          transactionRef: newOrder.transactionRef,
          total: newOrder.total,
          status: newOrder.status,
          payment: newOrder.payment,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    logger.error("Order creation failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 },
    );
  }
}
