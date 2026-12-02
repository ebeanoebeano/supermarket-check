import mongoose from "mongoose";

export interface ICartItem {
  product: mongoose.Types.ObjectId; // ref: "Item"
  variant?: mongoose.Types.ObjectId; // ← changed: _id of the variant sub-document
  quantity: number;
  priceAtAdd: number; // unit price snapshot
  nameAtAdd: string; // product.title snapshot
  variantNameAtAdd?: string; // e.g. "Black - 256GB"
  imageAtAdd?: string; // main or variant image
  skuAtAdd?: string; // for fulfillment / accounting
  // subtotal?: number;                       // optional: quantity * priceAtAdd (can compute)
}

export interface ICart {
  user?: mongoose.Types.ObjectId; // ref: "User" — logged-in only
  sessionId?: string; // guest identifier (UUID)
  items: ICartItem[];
  expiresAt?: Date; // for guest carts — TTL cleanup
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new mongoose.Schema<ICartItem>(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true,
      index: true,
    },
    variant: {
      type: mongoose.Schema.Types.ObjectId, // references variant _id inside Item.variants[]
      sparse: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
    },
    priceAtAdd: {
      type: Number,
      required: true,
      min: 0,
    },
    nameAtAdd: {
      type: String,
      required: true,
      trim: true,
    },
    variantNameAtAdd: String,
    imageAtAdd: String,
    skuAtAdd: String,
  },
  { _id: false }, // no extra _id per item
);

const cartSchema = new mongoose.Schema<ICart>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      sparse: true,
      index: true,
    },
    sessionId: {
      type: String,
      sparse: true,
      index: true,
    },
    items: [cartItemSchema],
    expiresAt: {
      type: Date,
      index: { expires: "expiresAt" }, // TTL index — auto-remove after e.g. 30 days
    },
  },
  { timestamps: true },
);

// Ensure either user or sessionId exists
cartSchema.pre("save", function () {
  if (!this.user && !this.sessionId) {
    return new Error("Cart must have either user or sessionId");
  }
});

// Optional: auto-set expiresAt for guest carts on creation
cartSchema.pre("save", function () {
  if (this.isNew && this.sessionId && !this.expiresAt) {
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    this.expiresAt = new Date(Date.now() + thirtyDays);
  }
});

export default mongoose.models.Cart ||
  mongoose.model<ICart>("Cart", cartSchema);
