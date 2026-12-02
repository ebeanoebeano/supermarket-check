// app/products/page.tsx
"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  SlidersHorizontal,
  Grid,
  List,
  Heart,
  ShoppingCart,
  Sparkles,
  X,
  ChevronDown,
  Search,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/app/components/Homepage/Navbar";
import useScrollToTop from "../hooks/useScrollToTop";
import { useCart } from "@/app/hooks/useCart";

interface Product {
  _id: string;
  title: string;
  price: number;
  discount?: number;
  images: string[];
  category: any;
  stock: number;
  rating?: number;
  brand?: string;
  createdAt: string;
  variants?: Array<{
    _id: string;
    label?: string;
    price: number;
    stock: number;
  }>;
}

interface Pagination {
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
}

interface FilterState {
  search: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

const SORT_OPTIONS = [
  { value: "-createdAt", label: "Newest First" },
  { value: "createdAt", label: "Oldest First" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-rating", label: "Top Rated" },
];

export default function ProductsPage() {
  useScrollToTop();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [addingProducts, setAddingProducts] = useState<Set<string>>(new Set());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "",
    brand: "",
    minPrice: "",
    maxPrice: "",
    sort: "-createdAt",
  });

  const [pendingFilters, setPendingFilters] = useState<FilterState>({
    search: "",
    category: "",
    brand: "",
    minPrice: "",
    maxPrice: "",
    sort: "-createdAt",
  });

  const { addToCart } = useCart();

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.search) params.set("q", filters.search);
      if (filters.category) params.set("category", filters.category);
      if (filters.brand) params.set("brand", filters.brand);
      if (filters.minPrice) params.set("minPrice", filters.minPrice);
      if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
      if (filters.sort) params.set("sort", filters.sort);
      params.set("page", String(page));
      params.set("limit", "12");

      const response = await fetch(`/api/items?${params.toString()}`);
      if (!response.ok)
        throw new Error(`Failed to fetch products: ${response.status}`);

      const data = await response.json();

      let allProducts: Product[] = [];
      if (Array.isArray(data)) {
        allProducts = data;
      } else if (data.items && Array.isArray(data.items)) {
        allProducts = data.items;
      } else if (data.products && Array.isArray(data.products)) {
        allProducts = data.products;
      } else if (data.data && Array.isArray(data.data)) {
        allProducts = data.data;
      }

      setProducts(allProducts);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const applyFilters = () => {
    setFilters(pendingFilters);
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const resetFilters = () => {
    const empty: FilterState = {
      search: "",
      category: "",
      brand: "",
      minPrice: "",
      maxPrice: "",
      sort: "-createdAt",
    };
    setPendingFilters(empty);
    setFilters(empty);
    setPage(1);
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setAddingProducts((prev) => new Set(prev).add(product._id));

    try {
      const variantId =
        product.variants && product.variants.length > 0
          ? product.variants[0]._id
          : undefined;

      await addToCart({
        productId: product._id,
        variantId,
        quantity: 1,
        onError: (msg) => console.warn(`Failed to add ${product.title}:`, msg),
      });
    } finally {
      setAddingProducts((prev) => {
        const next = new Set(prev);
        next.delete(product._id);
        return next;
      });
    }
  };

  const getCategoryName = (category: any): string => {
    if (typeof category === "string") return category;
    if (category && typeof category === "object")
      return category.name || category.title || "Uncategorized";
    return "Uncategorized";
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring" as const, stiffness: 120, damping: 18 },
    },
  };

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.brand ||
    filters.minPrice ||
    filters.maxPrice;

  // Filter Panel (shared between sidebar and mobile drawer)
  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          Search
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={pendingFilters.search}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, search: e.target.value }))
            }
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary dark:text-white placeholder-gray-400"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          Sort By
        </label>
        <div className="relative">
          <select
            value={pendingFilters.sort}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, sort: e.target.value }))
            }
            className="w-full appearance-none py-2.5 pl-3 pr-8 text-sm bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary dark:text-white"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          Price Range (₦)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={pendingFilters.minPrice}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, minPrice: e.target.value }))
            }
            className="w-full py-2.5 px-3 text-sm bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary dark:text-white placeholder-gray-400"
          />
          <span className="text-gray-400 text-sm flex-shrink-0">—</span>
          <input
            type="number"
            placeholder="Max"
            value={pendingFilters.maxPrice}
            onChange={(e) =>
              setPendingFilters((p) => ({ ...p, maxPrice: e.target.value }))
            }
            className="w-full py-2.5 px-3 text-sm bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary dark:text-white placeholder-gray-400"
          />
        </div>
      </div>

      {/* Brand */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          Brand
        </label>
        <input
          type="text"
          placeholder="Filter by brand..."
          value={pendingFilters.brand}
          onChange={(e) =>
            setPendingFilters((p) => ({ ...p, brand: e.target.value }))
          }
          className="w-full py-2.5 px-3 text-sm bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary dark:text-white placeholder-gray-400"
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={applyFilters}
          className="w-full py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primaryDark transition-colors"
        >
          Apply Filters
        </motion.button>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="w-full py-2.5 text-gray-600 dark:text-gray-400 rounded-xl text-sm hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors font-medium"
          >
            Clear All
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 dark:from-dark dark:via-dark dark:to-dark">
        {/* Breadcrumb */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-b border-gray-200/80 dark:border-dark-elevated/50 bg-white/80 dark:bg-dark-surface/80 backdrop-blur-xl sticky top-0 z-20 shadow-sm"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <nav className="flex items-center text-sm">
              <Link
                href="/"
                className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-all duration-200"
              >
                Home
              </Link>
              <ChevronRight className="h-4 w-4 mx-2 text-gray-400 dark:text-gray-500" />
              <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                All Products
              </span>
            </nav>
          </div>
        </motion.div>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8"
          >
            <div className="space-y-1">
              <h1 className="text-xl lg:text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
                All Products
              </h1>
              <p className="text-base text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <span>Browse our complete collection</span>
                {pagination && (
                  <>
                    <span className="text-gray-400 dark:text-gray-500">•</span>
                    <span className="font-semibold text-primary">
                      {pagination.total} items
                    </span>
                  </>
                )}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3"
            >
              {/* View mode toggle */}
              <div className="bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-2xl p-1.5 flex shadow-lg shadow-gray-200/50 dark:shadow-dark-elevated/50">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode("grid")}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${
                    viewMode === "grid"
                      ? "bg-gradient-to-br from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated"
                  }`}
                  aria-label="Grid view"
                >
                  <Grid size={18} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode("list")}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${
                    viewMode === "list"
                      ? "bg-gradient-to-br from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated"
                  }`}
                  aria-label="List view"
                >
                  <List size={18} />
                </motion.button>
              </div>

              {/* Mobile filter toggle button - only visible on small screens */}
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary/10 via-primary/15 to-primary/10 hover:from-primary/20 hover:to-primary/20 text-primary rounded-2xl transition-all duration-300 font-semibold shadow-sm border border-primary/20"
              >
                <SlidersHorizontal size={17} />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="bg-primary text-white text-xs rounded-full w-4 h-4 flex items-center justify-center leading-none">
                    !
                  </span>
                )}
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Body: sidebar + content */}
          <div className="flex gap-8">
            {/* Desktop Sidebar Filter */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-24 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <SlidersHorizontal size={16} />
                    Filters
                  </h2>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <FilterPanel />
              </div>
            </aside>

            {/* Products Area */}
            <div className="flex-1 min-w-0">
              {/* Active filter chips */}
              {hasActiveFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="flex flex-wrap gap-2 mb-5"
                >
                  {filters.search && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                      Search: {filters.search}
                      <button
                        onClick={() => {
                          setFilters((p) => ({ ...p, search: "" }));
                          setPendingFilters((p) => ({ ...p, search: "" }));
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.brand && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                      Brand: {filters.brand}
                      <button
                        onClick={() => {
                          setFilters((p) => ({ ...p, brand: "" }));
                          setPendingFilters((p) => ({ ...p, brand: "" }));
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {(filters.minPrice || filters.maxPrice) && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                      Price: ₦{filters.minPrice || "0"} – ₦
                      {filters.maxPrice || "∞"}
                      <button
                        onClick={() => {
                          setFilters((p) => ({
                            ...p,
                            minPrice: "",
                            maxPrice: "",
                          }));
                          setPendingFilters((p) => ({
                            ...p,
                            minPrice: "",
                            maxPrice: "",
                          }));
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                </motion.div>
              )}

              {/* Products */}
              {loading ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-24"
                >
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-dark-elevated mb-6">
                    <ShoppingCart className="h-10 w-10 text-gray-400 animate-pulse" />
                  </div>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Loading products...
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    Please wait while we fetch the collection
                  </p>
                </motion.div>
              ) : error ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
                    <ShoppingCart className="h-8 w-8 text-red-500" />
                  </div>
                  <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Unable to load products
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                    {error}
                  </p>
                  <button
                    onClick={fetchProducts}
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primaryDark transition-colors text-sm"
                  >
                    Try Again
                  </button>
                </motion.div>
              ) : products.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-24"
                >
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-dark-elevated mb-6">
                    <ShoppingCart className="h-10 w-10 text-gray-400" />
                  </div>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    No products found
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                    Try adjusting your filters
                  </p>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primaryDark transition-colors text-sm"
                    >
                      Clear Filters
                    </button>
                  )}
                </motion.div>
              ) : (
                <>
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className={`grid gap-3 md:gap-5 ${
                      viewMode === "grid"
                        ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                        : "grid-cols-1"
                    }`}
                  >
                    <AnimatePresence mode="popLayout">
                      {products.map((product) => {
                        const discountPrice = product.discount
                          ? product.price * (1 - product.discount / 100)
                          : null;
                        const isFavorite = favorites.has(product._id);
                        const isAdding = addingProducts.has(product._id);
                        const categoryName = getCategoryName(product.category);

                        return (
                          <motion.div
                            key={product._id}
                            variants={cardVariants}
                            whileHover={{
                              y: -8,
                              transition: {
                                type: "spring",
                                stiffness: 300,
                                damping: 20,
                              },
                            }}
                            className={`group relative bg-white dark:bg-dark-elevated hover:shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 rounded-xl ${
                              viewMode === "list" ? "flex" : ""
                            }`}
                          >
                            <Link
                              href={`/products/${product._id}`}
                              className={`block ${viewMode === "list" ? "flex flex-1" : ""}`}
                            >
                              {/* Image */}
                              <div
                                className={`relative overflow-hidden bg-gradient-to-br from-primaryLight/5 to-primary/5 dark:from-dark-surface dark:to-dark-elevated ${
                                  viewMode === "list"
                                    ? "w-40 flex-shrink-0 aspect-square"
                                    : "w-full aspect-[16/9]"
                                }`}
                              >
                                {product.discount && product.discount > 0 && (
                                  <div className="absolute top-2 left-2 z-10">
                                    <span className="inline-flex items-center bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
                                      -{product.discount}%
                                    </span>
                                  </div>
                                )}

                                {product.stock <= 5 && product.stock > 0 && (
                                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10">
                                    <span className="inline-flex items-center bg-yellow-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
                                      Only {product.stock} left
                                    </span>
                                  </div>
                                )}

                                {product.stock === 0 && (
                                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10">
                                    <span className="inline-flex items-center bg-gray-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
                                      Out of Stock
                                    </span>
                                  </div>
                                )}

                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleFavorite(product._id);
                                  }}
                                  className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 dark:bg-dark-surface/70 backdrop-blur-sm hover:bg-white dark:hover:bg-dark-elevated transition-all duration-200 hover:scale-110"
                                  aria-label={
                                    isFavorite
                                      ? "Remove from favorites"
                                      : "Add to favorites"
                                  }
                                >
                                  <Heart
                                    size={16}
                                    className={`transition-colors duration-200 ${
                                      isFavorite
                                        ? "fill-red-500 stroke-red-500"
                                        : "stroke-gray-600 dark:stroke-gray-300 hover:stroke-red-500"
                                    }`}
                                  />
                                </button>

                                {product.images && product.images[0] ? (
                                  <Image
                                    width={400}
                                    height={200}
                                    src={product.images[0]}
                                    alt={product.title}
                                    className={`object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out ${
                                      product.stock === 0 ? "opacity-60" : ""
                                    }`}
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src =
                                        "/images/placeholder.jpg";
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                                    <ShoppingCart className="h-10 w-10 text-gray-400" />
                                  </div>
                                )}
                              </div>

                              {/* Product details */}
                              <div
                                className={`p-3 space-y-2 bg-white dark:bg-dark-elevated ${viewMode === "list" ? "flex-1 flex flex-col justify-between" : ""}`}
                              >
                                <div className="space-y-1">
                                  <p className="text-xs font-medium text-primary dark:text-primaryLight uppercase tracking-wide truncate">
                                    {categoryName}
                                  </p>
                                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 h-10">
                                    {product.title}
                                  </h3>
                                </div>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-baseline gap-1.5">
                                    {product.discount &&
                                    product.discount > 0 ? (
                                      <>
                                        <p className="text-base font-bold text-primary dark:text-primaryLight">
                                          ₦
                                          {Math.round(
                                            discountPrice!,
                                          ).toLocaleString()}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 line-through">
                                          ₦{product.price.toLocaleString()}
                                        </p>
                                      </>
                                    ) : (
                                      <p className="text-base font-bold text-gray-900 dark:text-white">
                                        ₦{product.price.toLocaleString()}
                                      </p>
                                    )}
                                  </div>
                                  {product.rating && (
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                      <span>★</span>
                                      <span>{product.rating.toFixed(1)}</span>
                                    </div>
                                  )}
                                </div>

                                <motion.button
                                  whileHover={{
                                    scale:
                                      product.stock === 0 || isAdding
                                        ? 1
                                        : 1.03,
                                  }}
                                  whileTap={{
                                    scale:
                                      product.stock === 0 || isAdding
                                        ? 1
                                        : 0.97,
                                  }}
                                  onClick={(e) => handleAddToCart(product, e)}
                                  disabled={product.stock === 0 || isAdding}
                                  className={`flex items-center justify-center gap-1.5 w-full h-9 rounded-lg font-medium text-white text-sm transition-colors ${
                                    product.stock === 0
                                      ? "bg-gray-400 cursor-not-allowed"
                                      : isAdding
                                        ? "bg-gray-500 cursor-wait"
                                        : "bg-primary dark:bg-primaryDark hover:bg-primaryDark dark:hover:bg-primary"
                                  }`}
                                >
                                  {isAdding ? (
                                    <>
                                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                      Adding...
                                    </>
                                  ) : product.stock === 0 ? (
                                    "Out of Stock"
                                  ) : (
                                    <>
                                      <ShoppingCart size={15} />
                                      Add to Cart
                                    </>
                                  )}
                                </motion.button>
                              </div>
                            </Link>

                            {/* Hover border effect */}
                            <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/20 dark:group-hover:border-primary/30 rounded-xl transition-all duration-300 pointer-events-none" />
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>

                  {/* Pagination */}
                  {pagination && pagination.pages > 1 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="flex items-center justify-center gap-2 mt-10"
                    >
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 rounded-xl border border-gray-200 dark:border-dark-elevated text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>

                      {Array.from(
                        { length: Math.min(pagination.pages, 5) },
                        (_, i) => {
                          const pageNum = i + 1;
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setPage(pageNum)}
                              className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                                page === pageNum
                                  ? "bg-primary text-white shadow-md shadow-primary/30"
                                  : "border border-gray-200 dark:border-dark-elevated text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        },
                      )}

                      <button
                        onClick={() =>
                          setPage((p) => Math.min(pagination.pages, p + 1))
                        }
                        disabled={page === pagination.pages}
                        className="px-4 py-2 rounded-xl border border-gray-200 dark:border-dark-elevated text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                      </button>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white dark:bg-dark-surface shadow-2xl z-50 lg:hidden overflow-y-auto"
            >
              <div className="p-5">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-gray-900 dark:text-white text-lg flex items-center gap-2">
                    <SlidersHorizontal size={18} />
                    Filters
                  </h2>
                  <button
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
                  >
                    <X size={20} className="text-gray-600 dark:text-gray-300" />
                  </button>
                </div>
                <FilterPanel />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
