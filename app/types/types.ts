/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Discount {
  value: number;
  type: "percentage" | "fixed";
  startDate?: string;
  endDate?: string;
}

export interface Variant {
  options: Record<string, string>;
  name?: string;
  sku?: string;
  price: number;
  discount?: Discount;
  stockQuantity: number;
  lowStockThreshold?: number;
  images?: string[];
  specifications?: Record<string, any>;
}

export interface Item {
  _id: string;
  title: string;
  slug: string;
  brand?: string;
  sku?: string;
  images: string[];
  price: number;
  discount?: Discount;
  stockQuantity: number;
  lowStockThreshold?: number;
  description?: string;
  features?: string[];
  tags?: string[];
  specifications?: Record<string, any>;
  warrantyMonths?: number;
  metaTitle?: string;
  metaDescription?: string;
  averageRating: number;
  reviewCount: number;
  variants?: Variant[];
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  shippingClass?: string;
  category: string | { _id: string; name: string; slug: string };
  createdBy?: string;
  updatedBy?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewItemForm {
  title: string;
  slug: string;
  brand?: string;
  sku?: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  description?: string;
  images: string[];
  features: string[];
  tags: string[];
  warrantyMonths?: number;
  metaTitle?: string;
  metaDescription?: string;
  category: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  shippingClass?: string;
  isActive: boolean;
  discount?: {
    value: number;
    type: "percentage" | "fixed";
    startDate?: string;
    endDate?: string;
  };
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
}

export interface PaginationData {
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
}
