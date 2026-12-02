/* eslint-disable @typescript-eslint/no-explicit-any */

import mongoose from "mongoose";

export interface IDiscount {
  value: number;
  type: "percentage" | "fixed";
  startDate?: Date; // New: for scheduled/flash sales
  endDate?: Date;
}

export interface IVariantOption {
  name: string; // e.g., "Color", "Storage", "RAM"
  values: string[]; // e.g., ["Black", "White", "Blue"]
}

export interface IVariant {
  options: Record<string, string>; // e.g., { "Color": "Black", "Storage": "256GB" }
  name?: string; // Optional display name, e.g., "Black - 256GB"
  sku?: string;
  price: number;
  discount?: IDiscount;
  stockQuantity: number;
  lowStockThreshold?: number; // New: per-variant low stock alert threshold
  images?: string[]; // Variant-specific images
  specifications?: Record<string, any>;
}

export interface IDimensions {
  length: number;
  width: number;
  height: number;
}

export interface IItem {
  title: string;
  slug: string;
  brand?: string;
  sku?: string; // Base/parent SKU, optional

  images?: string[]; // Main/product images

  // Base/fallback values (used when no variants or as defaults)
  price: number;
  discount?: IDiscount;
  stockQuantity: number;
  lowStockThreshold?: number; // New: base low stock threshold

  description?: string;
  features?: string[];
  tags?: string[]; // New: for search, filtering, recommendations

  specifications?: Record<string, any>;
  warrantyMonths?: number;

  // SEO
  metaTitle?: string;
  metaDescription?: string;

  // Reviews (denormalized – updated via hooks/jobs when reviews change)
  averageRating?: number;
  reviewCount?: number;

  // Structured variant support
  availableOptions?: IVariantOption[];
  variants?: IVariant[];

  // Shipping/physical
  weight?: number; // in grams
  dimensions?: IDimensions;
  shippingClass?: string;

  category: mongoose.Types.ObjectId;

  // Audit
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const itemSchema = new mongoose.Schema<IItem>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },

    brand: { type: String, trim: true },
    sku: { type: String, unique: true, sparse: true },

    images: {
      type: [String],
      required: false,
    },

    price: { type: Number, required: true, min: 0 },
    discount: {
      value: { type: Number, min: 0 },
      type: { type: String, enum: ["percentage", "fixed"] },
      startDate: { type: Date },
      endDate: { type: Date },
    },
    stockQuantity: { type: Number, required: true, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },

    description: { type: String },
    features: [{ type: String }],
    tags: [{ type: String, lowercase: true, trim: true }], // ← New

    // SEO fields
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },

    // Reviews
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },

    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
    warrantyMonths: { type: Number, default: 0 },

    availableOptions: [
      {
        name: { type: String, required: true },
        values: [{ type: String, required: true }],
      },
    ],

    variants: [
      {
        options: { type: Map, of: String },
        name: { type: String, trim: true },
        sku: { type: String, unique: true, sparse: true },
        price: { type: Number, required: true, min: 0 },
        discount: {
          value: { type: Number, min: 0 },
          type: { type: String, enum: ["percentage", "fixed"] },
          startDate: { type: Date },
          endDate: { type: Date },
        },
        stockQuantity: { type: Number, required: true, min: 0 },
        lowStockThreshold: { type: Number, default: 5, min: 0 }, // ← New per variant
        images: [String],
        specifications: mongoose.Schema.Types.Mixed,
      },
    ],

    weight: { type: Number, min: 0 },
    dimensions: {
      length: { type: Number, min: 0 },
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 },
    },
    shippingClass: { type: String, trim: true },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

// Virtual: base discounted price (considering time-bound discount)
itemSchema.virtual("discountedPrice").get(function (this: IItem) {
  if (!this.discount || this.discount.value === 0) return this.price;

  const now = new Date();
  const isActive =
    (!this.discount.startDate || now >= this.discount.startDate) &&
    (!this.discount.endDate || now <= this.discount.endDate);

  if (!isActive) return this.price;

  return this.discount.type === "percentage"
    ? this.price * (1 - this.discount.value / 100)
    : this.price - this.discount.value;
});

// Auto-generate variant name if missing
itemSchema.pre("save", function () {
  if (this.variants && this.variants.length > 0) {
    this.variants.forEach((variant) => {
      if (!variant.name && variant.options) {
        variant.name = Object.entries(variant.options)
          .map(([key, value]) => `${key}: ${value}`)
          .join(" - ");
      }
    });
  }
});

// ────────────────────────────────────────────────
//               IMPORTANT INDEXES
// ────────────────────────────────────────────────
itemSchema.index({
  title: "text",
  description: "text",
  brand: "text",
  tags: "text",
}); // Full-text search
itemSchema.index({ price: 1 }); // Price sorting/filtering
itemSchema.index({ averageRating: -1 }); // Sort by popularity
itemSchema.index({ createdAt: -1 }); // Newest first

export default mongoose.models.Item ||
  mongoose.model<IItem>("Item", itemSchema);
