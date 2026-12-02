/* eslint-disable @typescript-eslint/no-explicit-any */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

interface IUser {
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
  phone?: string;
  isPhoneVerified: boolean;
  emailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  avatar?: string; // URL or public_id from Cloudinary
  role: "user" | "admin";
  addresses: {
    _id?: mongoose.Types.ObjectId;
    isDefault: boolean;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode?: string;
    country: string;
    type?: "home" | "work" | "other";
  }[];
  wishlist: {
    item: mongoose.Types.ObjectId;
    addedAt: Date;
  }[]; // allows future: notes, priority, variant
  paymentMethods: {
    cardToken: string; // Monnify Token (e.g., MNFY_6A9DAD...)
    lastFour: string; // For display (e.g., "4242")
    cardType: string; // Visa, Mastercard, etc.
    expMonth: string;
    expYear: string;
    isDefault: boolean;
  }[];
  lastLogin?: Date;
  loginCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(password: string): Promise<boolean>;
}

const addressSubSchema = new mongoose.Schema(
  {
    isDefault: { type: Boolean, default: false },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: String,
    country: { type: String, default: "Nigeria" },
    type: { type: String, enum: ["home", "work", "other"], default: "home" },
  },
  { _id: true, timestamps: false },
);

const wishlistItemSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const paymentMethodSchema = new mongoose.Schema(
  {
    cardToken: { type: String, required: true },
    lastFour: { type: String, required: true },
    cardType: { type: String },
    expMonth: { type: String },
    expYear: { type: String },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }, // Enable ID so we can DELETE or UPDATE specific cards easily
);

const userSchema = new mongoose.Schema<IUser>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: String,
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false }, // hide by default
    phone: { type: String, trim: true },
    isPhoneVerified: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: String,
    emailVerificationExpires: Date,
    avatar: String,

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      index: true,
    },
    addresses: [addressSubSchema],
    wishlist: [wishlistItemSchema],
    paymentMethods: [paymentMethodSchema],
    lastLogin: Date,
    loginCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true, // adds createdAt + updatedAt automatically
  },
);

// Password hashing
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare method
userSchema.methods.comparePassword = async function (
  candidate: string,
): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

// Optional: method to set default address
userSchema.methods.setDefaultAddress = function (
  addressId: mongoose.Types.ObjectId,
) {
  this.addresses.forEach((addr: any) => {
    addr.isDefault = addr._id?.equals(addressId) ?? false;
  });
};

export default mongoose.models.User ||
  mongoose.model<IUser>("User", userSchema);
