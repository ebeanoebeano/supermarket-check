/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Document, Model, Schema } from "mongoose";

export interface ICategory {
  name: string;
  slug: string;
  parent?: mongoose.Types.ObjectId | null;
  image?: string;
  bannerImage?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryDocument extends ICategory, Document {}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    image: { type: String, required: false },
    bannerImage: String,
    description: String,
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

/**
 * Pre-save hook to prevent circular references
 * Note: Removed 'next' to avoid the "SaveOptions" type collision.
 * Mongoose handles async functions by waiting for the promise to resolve.
 */
categorySchema.pre<ICategoryDocument>("save", async function () {
  // 1. Prevent direct self-reference
  if (this.parent && this.parent.equals(this._id as mongoose.Types.ObjectId)) {
    throw new Error("A category cannot be its own parent.");
  }

  if (!this.parent) return;

  // 2. Prevent deep circular reference
  const CategoryModel = this.constructor as Model<ICategoryDocument>;

  let currentParentId: mongoose.Types.ObjectId | undefined | null = this.parent;

  while (currentParentId) {
    // We only need the parent ID to check for a loop
    const parent: any = await CategoryModel.findById(currentParentId)
      .select("parent _id")
      .lean();

    if (!parent) break;

    if (parent._id.equals(this._id as mongoose.Types.ObjectId)) {
      throw new Error("Circular reference detected in category hierarchy.");
    }

    currentParentId = parent.parent;
  }
});

categorySchema.index({ parent: 1, isActive: 1, sortOrder: 1 });

export default mongoose.models.Category ||
  mongoose.model<ICategory>("Category", categorySchema);
