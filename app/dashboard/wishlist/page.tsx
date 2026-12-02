/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Trash2, Loader as Loader2, ArrowRight, CircleAlert as AlertCircle, Sparkles, Package, TrendingUp, Clock, Eye, Star, Grid3x3, List, ListFilter as Filter, Import as SortAsc } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface WishlistItem {
  _id: string;
  item: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    images?: string[];
    stock?: number;
  };
  addedAt: string;
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<"recent" | "price-low" | "price-high">(
    "recent",
  );

  // Fetch wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/user/wishlist");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load wishlist");
        }

        console.log(data);

        setItems(data || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  // Remove item from wishlist
  const handleRemove = async (itemId: string) => {
    if (!confirm("Remove this item from your wishlist?")) return;

    setRemovingId(itemId);

    try {
      const res = await fetch(`/api/user/wishlist`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });

      if (!res.ok) throw new Error("Failed to remove item");

      // Optimistic update with animation delay
      setTimeout(() => {
        setItems((prev) => prev.filter((i) => i._id !== itemId));
        setRemovingId(null);
      }, 300);
    } catch (err: any) {
      alert(err.message || "Something went wrong");
      setRemovingId(null);
    }
  };

  // Calculate time since added
  const getTimeAgo = (date: string) => {
    const now = new Date();
    const added = new Date(date);
    const days = Math.floor(
      (now.getTime() - added.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (days === 0) return "Added today";
    if (days === 1) return "Added yesterday";
    if (days < 7) return `Added ${days} days ago`;
    if (days < 30) return `Added ${Math.floor(days / 7)} weeks ago`;
    return `Added ${Math.floor(days / 30)} months ago`;
  };

  // Sort items
  const sortedItems = [...items].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return (a.item.price || 0) - (b.item.price || 0);
      case "price-high":
        return (b.item.price || 0) - (a.item.price || 0);
      case "recent":
      default:
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-dark dark:via-dark-surface dark:to-dark relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 dark:bg-primary/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primaryLight/5 dark:bg-primaryLight/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
            x: [0, -50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-r from-primary/5 to-primaryLight/5 dark:from-primary/10 dark:to-primaryLight/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.2, 0.4, 0.2],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 p-4 md:px-8 md:py-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          {/* Enhanced Header */}
          <div className="mb-8 md:mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex items-start gap-4"
              >
                <div className="relative">
                  <motion.div
                    className="p-4 bg-gradient-to-br from-red-500/10 via-rose-500/10 to-pink-500/10 dark:from-red-500/20 dark:via-rose-500/20 dark:to-pink-500/20 rounded-2xl backdrop-blur-sm border border-red-100 dark:border-red-900/30 shadow-lg"
                    whileHover={{ scale: 1.05, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <Heart
                      className="w-6 h-6 md:w-7 md:h-7 text-red-500"
                      fill="currentColor"
                    />
                  </motion.div>
                  {items.length > 0 && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 min-w-[28px] h-7 px-2 bg-gradient-to-br from-primary to-primaryDark rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg ring-2 ring-white dark:ring-dark"
                    >
                      {items.length}
                    </motion.div>
                  )}
                </div>

                <div>
                  <motion.h1
                    className="text-xl md:text-3xl font-bold bg-gradient-to-r from-primary via-primaryDark to-primary bg-clip-text text-transparent mb-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    My Wishlist
                  </motion.h1>
                  <motion.div
                    className="flex items-center gap-3 flex-wrap"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
                      {items.length} {items.length === 1 ? "item" : "items"}{" "}
                      saved for later
                    </p>
                    {items.length > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center gap-1.5 text-xs text-primary dark:text-primaryLight bg-primary/10 dark:bg-primary/20 px-3 py-1.5 rounded-full font-medium"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Curated collection
                      </motion.span>
                    )}
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/"
                  className="group inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-dark-elevated text-primary hover:text-white border-2 border-primary hover:bg-primary rounded-xl transition-all duration-300 shadow-md hover:shadow-xl hover:shadow-primary/20 font-medium"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </div>

            {/* Stats Bar */}
            {!loading && items.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="bg-white dark:bg-dark-elevated rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-xl">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {items.length}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        Total Items
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="bg-white dark:bg-dark-elevated rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-green-500/10 to-green-500/5 dark:from-green-500/20 dark:to-green-500/10 rounded-xl">
                      <TrendingUp className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        ₦
                        {items
                          .reduce(
                            (sum, item) => sum + (item.item.price || 0),
                            0,
                          )
                          .toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        Total Value
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="bg-white dark:bg-dark-elevated rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500/10 to-blue-500/5 dark:from-blue-500/20 dark:to-blue-500/10 rounded-xl">
                      <Clock className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {
                          items.filter(
                            (item) => item.item.stock && item.item.stock > 0,
                          ).length
                        }
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        In Stock
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="bg-white dark:bg-dark-elevated rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-amber-500/10 to-amber-500/5 dark:from-amber-500/20 dark:to-amber-500/10 rounded-xl">
                      <Star
                        className="w-6 h-6 text-amber-500"
                        fill="currentColor"
                      />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        ₦
                        {(
                          items.reduce(
                            (sum, item) => sum + (item.item.price || 0),
                            0,
                          ) / items.length
                        ).toLocaleString(undefined, {
                          maximumFractionDigits: 0,
                        })}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        Avg. Price
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* View Controls & Sorting */}
            {!loading && items.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-dark-elevated rounded-2xl p-4 border border-gray-200 dark:border-gray-800 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    View & Sort
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  {/* View Mode Toggle */}
                  <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-dark rounded-lg">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`p-2 rounded-md transition-all duration-200 ${
                        viewMode === "grid"
                          ? "bg-white dark:bg-dark-elevated text-primary shadow-sm"
                          : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                      }`}
                    >
                      <Grid3x3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={`p-2 rounded-md transition-all duration-200 ${
                        viewMode === "list"
                          ? "bg-white dark:bg-dark-elevated text-primary shadow-sm"
                          : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Sort Dropdown */}
                  <div className="flex items-center gap-2">
                    <SortAsc className="w-4 h-4 text-gray-500" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="px-4 py-2 bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    >
                      <option value="recent">Most Recent</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mb-6 p-5 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-center gap-4 text-red-800 dark:text-red-300 shadow-lg"
              >
                <div className="p-3 bg-red-100 dark:bg-red-900/40 rounded-xl">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                </div>
                <p className="font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24"
            >
              <div className="relative">
                <motion.div
                  className="w-24 h-24 border-4 border-primary/20 border-t-primary rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute inset-0 flex items-center justify-center"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Heart
                    className="w-10 h-10 text-primary"
                    fill="currentColor"
                  />
                </motion.div>
              </div>
              <motion.p
                className="mt-8 text-gray-500 dark:text-gray-400 font-medium text-lg"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Loading your wishlist...
              </motion.p>
            </motion.div>
          )}

          {/* Empty State */}
          {!loading && items.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="text-center py-20 md:py-32 bg-white dark:bg-dark-elevated rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl relative overflow-hidden"
            >
              {/* Decorative Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primaryLight/5 dark:from-primary/10 dark:to-primaryLight/10" />

              {/* Floating Hearts */}
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute"
                  style={{
                    left: `${20 + i * 15}%`,
                    top: `${10 + i * 10}%`,
                  }}
                  animate={{
                    y: [0, -20, 0],
                    opacity: [0.2, 0.5, 0.2],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 3 + i,
                    repeat: Infinity,
                    delay: i * 0.5,
                  }}
                >
                  <Heart className="w-6 h-6 text-primary/20" />
                </motion.div>
              ))}

              <div className="relative z-10 px-4">
                <motion.div
                  className="inline-flex p-6 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-full mb-8 shadow-lg"
                  animate={{
                    scale: [1, 1.05, 1],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Heart className="w-16 h-16 text-gray-400 dark:text-gray-500" />
                </motion.div>

                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                  Your wishlist is empty
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mb-10 max-w-md mx-auto px-4 text-lg">
                  Start adding items you love by clicking the heart icon on any
                  product. Build your perfect collection!
                </p>

                <Link
                  href="/"
                  className="group inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 transform hover:-translate-y-1 font-semibold text-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Browse Products</span>
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          )}

          {/* Wishlist Items - Grid View */}
          {!loading && items.length > 0 && viewMode === "grid" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              <AnimatePresence mode="popLayout">
                {sortedItems.map((wishlistItem, index) => {
                  const product = wishlistItem.item;
                  const isRemoving = removingId === wishlistItem?.item?._id;

                  return (
                    <motion.div
                      key={wishlistItem?.item?._id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{
                        opacity: isRemoving ? 0.5 : 1,
                        y: 0,
                        scale: isRemoving ? 0.95 : 1,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.9,
                        y: -20,
                      }}
                      transition={{
                        delay: index * 0.05,
                        layout: { duration: 0.3 },
                      }}
                      className="group bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-md hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1"
                    >
                      {/* Product Image */}
                      <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 overflow-hidden">
                        {product.images?.[0] ? (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-gray-400">
                            <Package className="w-16 h-16 mb-3" />
                            <span className="text-sm font-medium">
                              No image
                            </span>
                          </div>
                        )}

                        {/* Stock Badge */}
                        {product.stock !== undefined && (
                          <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 + 0.2 }}
                            className="absolute top-3 left-3 z-10"
                          >
                            {product.stock > 0 ? (
                              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/90 backdrop-blur-sm text-white text-xs font-semibold rounded-full shadow-lg">
                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                In Stock
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/90 backdrop-blur-sm text-white text-xs font-semibold rounded-full shadow-lg">
                                <AlertCircle className="w-3 h-3" />
                                Out of Stock
                              </span>
                            )}
                          </motion.div>
                        )}

                        {/* Remove button overlay */}
                        <motion.button
                          onClick={() => handleRemove(wishlistItem?.item?._id)}
                          disabled={isRemoving}
                          className="absolute top-3 right-3 p-2.5 bg-white/95 dark:bg-black/70 backdrop-blur-sm rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-950/80 transition-all opacity-0 group-hover:opacity-100 shadow-lg hover:scale-110 disabled:opacity-50 z-10"
                          title="Remove from wishlist"
                          whileHover={{ scale: 1.1, rotate: 10 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          {isRemoving ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <Trash2 className="w-5 h-5" />
                          )}
                        </motion.button>

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <Link
                          href={`/products/${product.slug}`}
                          className="block group/link mb-3"
                        >
                          <motion.h3
                            className="font-semibold text-lg line-clamp-2 mb-2 text-gray-800 dark:text-gray-100 group-hover/link:text-primary dark:group-hover/link:text-primaryLight transition-colors"
                            whileHover={{ x: 2 }}
                          >
                            {product.name}
                          </motion.h3>
                        </Link>

                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="text-2xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
                              ₦{product.price?.toLocaleString() ?? "—"}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-dark px-2.5 py-1.5 rounded-lg">
                            <Clock className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline font-medium">
                              {getTimeAgo(wishlistItem.addedAt).replace(
                                "Added ",
                                "",
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <Link
                          href={`/products/${product.slug}`}
                          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 font-medium group/btn"
                        >
                          <Eye className="w-4 h-4 transition-transform group-hover/btn:scale-110" />
                          View Item
                          <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                        </Link>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Wishlist Items - List View */}
          {!loading && items.length > 0 && viewMode === "list" && (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {sortedItems.map((wishlistItem, index) => {
                  const product = wishlistItem.item;
                  const isRemoving = removingId === wishlistItem?.item?._id;

                  return (
                    <motion.div
                      key={wishlistItem?.item?._id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{
                        opacity: isRemoving ? 0.5 : 1,
                        x: 0,
                        scale: isRemoving ? 0.98 : 1,
                      }}
                      exit={{
                        opacity: 0,
                        x: -20,
                        scale: 0.95,
                      }}
                      transition={{
                        delay: index * 0.03,
                        layout: { duration: 0.3 },
                      }}
                      className="group bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-md hover:shadow-xl hover:shadow-primary/10 transition-all duration-300"
                    >
                      <div className="flex flex-col sm:flex-row gap-4 p-4 md:p-6">
                        {/* Product Image */}
                        <div className="relative w-full sm:w-40 h-40 sm:h-40 flex-shrink-0 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-xl overflow-hidden">
                          {product.images?.[0] ? (
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                              <Package className="w-12 h-12 mb-2" />
                              <span className="text-xs">No image</span>
                            </div>
                          )}

                          {/* Stock Badge */}
                          {product.stock !== undefined && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.03 + 0.1 }}
                              className="absolute top-2 left-2"
                            >
                              {product.stock > 0 ? (
                                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-500/90 backdrop-blur-sm text-white text-xs font-semibold rounded-full shadow-lg">
                                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                  In Stock
                                </span>
                              ) : (
                                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-red-500/90 backdrop-blur-sm text-white text-xs font-semibold rounded-full shadow-lg">
                                  <AlertCircle className="w-3 h-3" />
                                  Out of Stock
                                </span>
                              )}
                            </motion.div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <Link
                                href={`/products/${product.slug}`}
                                className="group/link flex-1"
                              >
                                <motion.h3
                                  className="font-semibold text-xl line-clamp-2 text-gray-800 dark:text-gray-100 group-hover/link:text-primary dark:group-hover/link:text-primaryLight transition-colors"
                                  whileHover={{ x: 2 }}
                                >
                                  {product.name}
                                </motion.h3>
                              </Link>

                              <motion.button
                                onClick={() =>
                                  handleRemove(wishlistItem?.item?._id)
                                }
                                disabled={isRemoving}
                                className="p-2.5 bg-red-50 dark:bg-red-950/30 rounded-xl text-red-500 hover:bg-red-100 dark:hover:bg-red-950/50 transition-all shadow-sm hover:shadow-md disabled:opacity-50"
                                title="Remove from wishlist"
                                whileHover={{ scale: 1.05, rotate: 5 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                {isRemoving ? (
                                  <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-5 h-5" />
                                )}
                              </motion.button>
                            </div>

                            <div className="flex items-center gap-2 mb-4">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                                {getTimeAgo(wishlistItem.addedAt)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <p className="text-3xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
                              ₦{product.price?.toLocaleString() ?? "—"}
                            </p>

                            <Link
                              href={`/products/${product.slug}`}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 font-medium group/btn"
                            >
                              <Eye className="w-4 h-4 transition-transform group-hover/btn:scale-110" />
                              View Item
                              <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
