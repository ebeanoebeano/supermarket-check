import mongoose, { Schema } from "mongoose";

// --- Sub-Schemas ---

const orderItemSchema = new Schema(
  {
    itemId: {
      type: Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    name: { type: String, required: true }, // Snapshot: price/name can change in "Item" model later
    slug: { type: String },
    image: { type: String },
    price: { type: Number, required: true },
    variant: {
      type: Map,
      of: String,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    subtotal: { type: Number, required: true }, // unit price × quantity
  },
  { _id: false },
);

const addressSchema = new Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: "Nigeria" },
  },
  { _id: false },
);

// --- Main Order Schema ---

const orderSchema = new Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    // CRITICAL: The internal reference we send to Monnify (paymentReference)
    // We use this to find the order in the webhook.
    transactionRef: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: [orderItemSchema],

    subtotal: { type: Number, required: true },
    shippingCost: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    discountCode: String,
    total: { type: Number, required: true },

    currency: { type: String, default: "NGN" },

    shippingAddress: { type: addressSchema, required: true },
    billingAddress: addressSchema,

    payment: {
      method: {
        type: String,
        enum: [
          "card",
          "bank_transfer",
          "wallet",
          "cod",
          "paystack",
          "flutterwave",
          "monnify", // Added to support your current integration
        ],
        required: true,
      },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
      },
      // This will store Monnify's internal transactionReference (MNFY|...)
      transactionId: String,
      paidAt: Date,
      amountPaid: Number,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "payment_failed",
        "processing",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled",
        "returned",
        "refunded",
      ],
      default: "pending",
      index: true,
    },

    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        note: String,
      },
    ],

    trackingNumber: String,
    carrier: String,
    estimatedDeliveryDate: Date,
    deliveredAt: Date,

    cancellationReason: String,
    refundReason: String,
  },
  {
    timestamps: true,
  },
);

// --- Middleware & Hooks ---

/**
 * Pre-validate hook to ensure orderNumber and transactionRef are set
 * before the document is saved.
 */
orderSchema.pre("validate", async function () {
  if (this.isNew) {
    // 1. Generate human-readable Order Number if not provided
    if (!this.orderNumber) {
      const count = await mongoose.models.Order.countDocuments();
      const year = new Date().getFullYear().toString().slice(-2);
      const sequence = (count + 1).toString().padStart(6, "0");
      this.orderNumber = `ORD-${year}${sequence}`;
    }

    // 2. Ensure transactionRef exists (Safety net if not set in Route)
    if (!this.transactionRef) {
      this.transactionRef = `TXN-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    }
  }
});

// Create and export the model
const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
