/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create order
 *     responses:
 *       201:
 *         description: Order created
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Order from "@/app/models/Order";
import Cart from "@/app/models/Cart";
import { auth } from "@/app/lib/auth";
import { generateTransactionRef } from "@/app/lib/utils";

export const dynamic = 'force-dynamic';

/**
 * GET: Fetch order history for the logged-in user
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const isLight = searchParams.get("type") === "light";

    await connectDB();

    let query = Order.find({ userId: session.user.id }).sort({ createdAt: -1 });

    // If "light", exclude heavy fields like items or addresses
    if (isLight) {
      query = query.select("orderNumber total status createdAt");
    }

    const orders = await query.lean();
    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST: Create a new order (Checkout)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { shippingAddress, paymentMethod } = await req.json();
    await connectDB();

    // 1. Fetch the user's current cart
    const cart = await Cart.findOne({ user: session.user.id });
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // 2. Calculate Totals (Always calculate server-side, never trust frontend totals)
    const subtotal = cart.items.reduce(
      (acc: number, item: any) => acc + item.priceAtAdd * item.quantity,
      0,
    );
    const shippingCost = subtotal > 20000 ? 0 : 2000; // Example logic: Free shipping over 20k
    const total = subtotal + shippingCost;

    // 3. Generate a unique transaction reference for Monnify/Payment Provider
    const transactionRef = generateTransactionRef();

    // 4. Create the Order
    const order = await Order.create({
      userId: session.user.id,
      items: cart.items.map((item: any) => ({
        itemId: item.product,
        name: item.nameAtAdd,
        price: item.priceAtAdd,
        quantity: item.quantity,
        subtotal: item.priceAtAdd * item.quantity,
        variant: item.variant,
        image: item.imageAtAdd,
      })),
      subtotal,
      shippingCost,
      total,
      shippingAddress,
      transactionRef,
      payment: {
        method: paymentMethod,
        status: "pending",
      },
      status: "pending",
      statusHistory: [
        { status: "pending", note: "Order placed, awaiting payment." },
      ],
    });

    // 5. Clear the Cart after order creation
    await Cart.deleteOne({ user: session.user.id });

    return NextResponse.json(
      {
        message: "Order created successfully",
        orderNumber: order.orderNumber,
        transactionRef: order.transactionRef,
        total: order.total,
      },
      { status: 201 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
