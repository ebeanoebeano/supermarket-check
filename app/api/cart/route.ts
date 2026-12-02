/**
 * @swagger
 * /api/cart:
 *   get:
 *     tags: [Cart]
 *     summary: Get user cart
 *     responses:
 *       200:
 *         description: Cart retrieved
 *   patch:
 *     tags: [Cart]
 *     summary: Add/update/remove item from cart
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *               variantId:
 *                 type: string
 *               quantity:
 *                 type: number
 *               sessionId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cart updated
 *   delete:
 *     tags: [Cart]
 *     summary: Clear cart
 *     responses:
 *       200:
 *         description: Cart cleared
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Cart, { ICartItem } from "@/app/models/Cart"; // Import types
import Item from "@/app/models/Item";
import { logger } from "@/app/lib/logger";
import { auth } from "@/app/lib/auth";
import mongoose from "mongoose";
import { cookies } from "next/headers";

export const dynamic = 'force-dynamic';

/**
 * Helper to validate session ID from cookies
 */
async function getSessionIdFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("session-id")?.value;
}

/**
 * Helper to check if items match
 */
function itemsMatch(
  item: ICartItem,
  productId: string,
  variantId?: string,
): boolean {
  const productMatches = item.product.toString() === productId;
  const variantMatches = !variantId || item.variant?.toString() === variantId;
  return productMatches && variantMatches;
}

/**
 * GET: Retrieve the cart
 */
export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    // Get session ID from cookies for unauthenticated users
    const cookieSessionId = await getSessionIdFromCookies();

    // For authenticated users
    if (session?.user?.id) {
      const cart = await Cart.findOne({ user: session.user.id });
      return NextResponse.json(cart || { items: [], userId: session.user.id });
    }

    // For unauthenticated users with session cookie
    if (cookieSessionId) {
      const cart = await Cart.findOne({ sessionId: cookieSessionId });
      return NextResponse.json(
        cart || { items: [], sessionId: cookieSessionId },
      );
    }

    // No session at all
    return NextResponse.json({ items: [] });
  } catch (error: any) {
    logger.error("Cart Fetch Error:", error);
    return NextResponse.json(
      { error: `Failed to fetch cart: ${error.message}` },
      { status: 500 },
    );
  }
}

/**
 * PATCH: Add/Update/Remove Item
 * Expects: { productId, variantId?, quantity, sessionId? }
 */
export async function PATCH(req: NextRequest) {
  let mongooseSession: mongoose.ClientSession | null = null;

  try {
    await connectDB();
    mongooseSession = await mongoose.startSession();
    mongooseSession.startTransaction();

    const session = await auth();
    const body = await req.json();
    const { productId, variantId, quantity } = body;

    // Get session ID from cookies for unauthenticated users
    const cookieSessionId = await getSessionIdFromCookies();
    const sessionId = session?.user?.id ? undefined : cookieSessionId;

    // Validation
    if (!productId || typeof productId !== "string") {
      await mongooseSession.abortTransaction();
      return NextResponse.json(
        { error: "Valid productId is required" },
        { status: 400 },
      );
    }

    if (typeof quantity !== "number" || quantity < 0) {
      await mongooseSession.abortTransaction();
      return NextResponse.json(
        { error: "Valid quantity is required" },
        { status: 400 },
      );
    }

    // Security: Require either authenticated user or valid session
    if (!session?.user?.id && !sessionId) {
      await mongooseSession.abortTransaction();
      return NextResponse.json(
        { error: "Authentication or valid session required" },
        { status: 401 },
      );
    }

    // 1. Find or Create Cart
    let cart = await Cart.findOne(
      session?.user?.id ? { user: session.user.id } : { sessionId },
      null,
      { session: mongooseSession },
    ).exec();

    if (!cart) {
      cart = new Cart({
        user: session?.user?.id
          ? new mongoose.Types.ObjectId(session.user.id)
          : undefined,
        sessionId: session?.user?.id ? undefined : sessionId,
        items: [],
      });
    }

    // 2. Handle Item Removal (quantity = 0)
    if (quantity === 0) {
      const initialLength = cart.items.length;
      cart.items = cart.items.filter(
        (item: ICartItem) => !itemsMatch(item, productId, variantId),
      );

      // If item wasn't found and we're trying to remove it
      if (cart.items.length === initialLength) {
        await mongooseSession.abortTransaction();
        return NextResponse.json(
          { error: "Item not found in cart" },
          { status: 404 },
        );
      }
    }
    // 3. Add or Update item (quantity > 0)
    else {
      const itemIndex = cart.items.findIndex((item: ICartItem) =>
        itemsMatch(item, productId, variantId),
      );

      if (itemIndex > -1) {
        // Update existing quantity
        cart.items[itemIndex].quantity = quantity;
      } else {
        // New item: Fetch fresh data
        const itemData =
          await Item.findById(productId).session(mongooseSession);
        if (!itemData) {
          await mongooseSession.abortTransaction();
          return NextResponse.json(
            { error: "Product not found" },
            { status: 404 },
          );
        }

        // Find specific variant details if applicable
        const variantData = variantId
          ? itemData.variants.find((v: any) => v._id.toString() === variantId)
          : null;

        // Check stock availability
        const availableStock = variantData?.stock || itemData.stock;
        if (quantity > availableStock) {
          await mongooseSession.abortTransaction();
          return NextResponse.json(
            { error: `Insufficient stock. Only ${availableStock} available` },
            { status: 400 },
          );
        }

        // Create new cart item
        const newCartItem: ICartItem = {
          product: new mongoose.Types.ObjectId(productId),
          variant: variantId
            ? new mongoose.Types.ObjectId(variantId)
            : undefined,
          quantity,
          priceAtAdd: variantData ? variantData.price : itemData.price,
          nameAtAdd: itemData.title,
          variantNameAtAdd: variantData ? variantData.label : undefined,
          imageAtAdd: variantData?.image || itemData.images[0],
          skuAtAdd: variantData?.sku || itemData.sku,
        };

        cart.items.push(newCartItem);
      }
    }

    // Save cart with transaction
    await cart.save({ session: mongooseSession });
    await mongooseSession.commitTransaction();

    return NextResponse.json(cart);
  } catch (error: any) {
    if (mongooseSession) {
      await mongooseSession.abortTransaction();
    }
    logger.error("Cart Update Error:", error);
    return NextResponse.json(
      { error: `Failed to update cart: ${error.message}` },
      { status: 500 },
    );
  } finally {
    if (mongooseSession) {
      mongooseSession.endSession();
    }
  }
}

/**
 * DELETE: Clear Cart
 */
export async function DELETE() {
  try {
    await connectDB();
    const session = await auth();
    const cookieSessionId = await getSessionIdFromCookies();

    // Build query based on authentication state
    const query: any = {};
    if (session?.user?.id) {
      query.user = session.user.id;
    } else if (cookieSessionId) {
      query.sessionId = cookieSessionId;
    } else {
      return NextResponse.json({ error: "No cart to clear" }, { status: 400 });
    }

    const result = await Cart.findOneAndDelete(query);

    if (!result) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Cart cleared",
      cartId: result._id,
    });
  } catch (error: any) {
    logger.error("Cart Clear Error:", error);
    return NextResponse.json(
      { error: `Clear failed: ${error.message}` },
      { status: 500 },
    );
  }
}
