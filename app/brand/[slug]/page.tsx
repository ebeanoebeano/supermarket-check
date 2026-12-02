// app/brand/[slug]/page.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useParams } from "next/navigation";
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
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/app/components/Homepage/Navbar";
import useScrollToTop from "@/app/hooks/useScrollToTop";

interface Product {
  _id: string;
  title: string;
  price: number;
  discount?: number;
  images: string[];
  brand?: string;
  [key: string]: any;
}

interface ApiResponse {
  items: Product[];
  pagination: {
    total: number;
    page: number;
    pages: number;
    hasMore: boolean;
  };
}

export default function BrandPage() {
  useScrollToTop();
  const { slug } = useParams<{ slug: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const fetchBrandProducts = async (brandSlug: string) => {
    try {
      setLoading(true);
      setError(null);

      // Fetch products for this brand
      const productsRes = await fetch(`/api/items?brand=${brandSlug}`, {
        cache: "no-store",
      });

      if (!productsRes.ok) {
        if (productsRes.status === 404) {
          // No products for this brand yet, but that's okay
          setProducts([]);
          return;
        }
        throw new Error(`Failed to fetch products: ${productsRes.status}`);
      }

      const productsData: ApiResponse = await productsRes.json();
      console.log(productsData);

      setProducts(productsData.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
      console.error("Error fetching brand products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!slug) return;
    fetchBrandProducts(slug);
  }, [slug]);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  // Format brand name from slug (convert "brand-name" to "Brand Name")
  const formatBrandName = (slug: string | undefined) => {
    if (!slug) return "Brand";
    return slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const brandName = formatBrandName(slug);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 50,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
        duration: 0.6,
      },
    },
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 dark:from-dark dark:via-dark dark:to-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">
                Loading {brandName} products...
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 dark:from-dark dark:via-dark dark:to-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gray-100 dark:bg-dark-elevated mb-6">
                <ShoppingCart className="h-12 w-12 text-gray-400" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                {error}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {`We couldn't load products for ${brandName}`}.
              </p>
              <Link
                href="/"
                className="inline-block bg-primary text-white px-6 py-3 rounded-full hover:bg-primary/90 transition-colors"
              >
                Go Back Home
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 dark:from-dark dark:via-dark dark:to-dark">
        {/* Enhanced Breadcrumb */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-b border-gray-200/80 dark:border-dark-elevated/50 bg-white/80 dark:bg-dark-surface/80 backdrop-blur-xl sticky top-0 z-20 shadow-sm"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <nav className="flex items-center text-sm">
              <Link
                href="/"
                className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-all duration-200 hover:translate-x-0.5"
              >
                Home
              </Link>
              <ChevronRight className="h-4 w-4 mx-2 text-gray-400 dark:text-gray-500" />
              <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                {brandName}
              </span>
            </nav>
          </div>
        </motion.div>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Enhanced Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12"
          >
            <div className="space-y-3">
              <h1 className="text-xl lg:text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
                {brandName}
              </h1>

              <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <span>
                  Discover our best {brandName.toLowerCase()} products
                </span>
                <span className="text-gray-400 dark:text-gray-500">•</span>
                <span className="font-semibold text-primary">
                  {products.length} items
                </span>
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3"
            >
              <div className="bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated rounded-2xl p-1.5 flex shadow-lg shadow-gray-200/50 dark:shadow-dark-elevated/50">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode("grid")}
                  className={`p-3 rounded-xl transition-all duration-300 ${
                    viewMode === "grid"
                      ? "bg-gradient-to-br from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated"
                  }`}
                  aria-label="Grid view"
                >
                  <Grid size={20} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setViewMode("list")}
                  className={`p-3 rounded-xl transition-all duration-300 ${
                    viewMode === "list"
                      ? "bg-gradient-to-br from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated"
                  }`}
                  aria-label="List view"
                >
                  <List size={20} />
                </motion.button>
              </div>

              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-primary/10 via-primary/15 to-primary/10 hover:from-primary/20 hover:via-primary/25 hover:to-primary/20 text-primary dark:bg-gradient-to-r dark:from-primary/20 dark:via-primary/30 dark:to-primary/20 dark:hover:from-primary/30 dark:hover:via-primary/40 dark:hover:to-primary/30 rounded-2xl transition-all duration-300 font-semibold shadow-lg shadow-primary/10 border border-primary/20"
              >
                <SlidersHorizontal size={18} />
                <span>Filters</span>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Products Grid/List */}
          {products.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-32"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gray-100 dark:bg-dark-elevated mb-6">
                <ShoppingCart className="h-12 w-12 text-gray-400" />
              </div>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                No products found for {brandName}
              </p>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Check back soon for new {brandName} products
              </p>
              <Link
                href="/"
                className="inline-block bg-primary text-white px-6 py-3 rounded-full hover:bg-primary/90 transition-colors"
              >
                Browse All Products
              </Link>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className={`grid gap-2 md:gap-8 ${
                viewMode === "grid"
                  ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                  : "grid-cols-1"
              }`}
            >
              <AnimatePresence mode="popLayout">
                {products.map((product) => {
                  const discountPrice = product.discount
                    ? product.price * (1 - product.discount / 100)
                    : null;
                  const isFavorite = favorites.has(product._id);

                  return (
                    <motion.div
                      key={product._id}
                      variants={cardVariants}
                      whileHover={{
                        y: -12,
                        transition: {
                          type: "spring",
                          stiffness: 300,
                          damping: 20,
                        },
                      }}
                      className="group relative bg-white dark:bg-dark-elevated hover:shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden transition-all duration-500 rounded-lg"
                    >
                      {/* Image container with Link */}
                      <Link href={`/products/${product._id}`}>
                        <div className="relative w-full aspect-[16/9] md:aspect-[16/9] overflow-hidden bg-gray-100">
                          {/* Discount badge - top left */}
                          {product.discount && product.discount > 0 && (
                            <div className="absolute top-3 left-3 z-10">
                              <span className="inline-flex items-center gap-1 bg-red-500 text-white text-xs md:text-sm font-bold px-2.5 py-1 rounded-full shadow-md">
                                -{product.discount}%
                              </span>
                            </div>
                          )}

                          <Image
                            width={400}
                            height={100}
                            src={
                              product?.images?.[0] || "/placeholder-image.jpg"
                            }
                            alt={product?.title}
                            className="object-cover w-full h-full group-hover:scale-110 transition-all duration-700 ease-out"
                          />
                        </div>
                      </Link>

                      {/* Favorite heart - top right - OUTSIDE LINK */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(product._id);
                        }}
                        className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/80 dark:bg-gray-900/70 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800 transition-colors"
                        aria-label={
                          isFavorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                      >
                        <Heart
                          size={20}
                          className={`
                            transition-colors duration-300
                            ${
                              isFavorite
                                ? "fill-red-500 stroke-red-500"
                                : "stroke-gray-600 dark:stroke-gray-300 hover:stroke-red-500"
                            }
                          `}
                        />
                      </button>

                      {/* Product details */}
                      <div className="p-4 space-y-3 bg-white dark:bg-dark-elevated">
                        <Link href={`/products/${product._id}`}>
                          <h3 className="text-base font-semibold text-gray-900 dark:text-white line-clamp-2 hover:text-primary transition-colors">
                            {product?.title}
                          </h3>
                        </Link>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-baseline gap-2.5">
                            {product.discount && product.discount > 0 ? (
                              <>
                                <p className="text-lg md:text-xl font-bold text-red-600 dark:text-red-400">
                                  ₦{Math.round(discountPrice!).toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 line-through">
                                  ₦{product.price.toLocaleString()}
                                </p>
                              </>
                            ) : (
                              <p className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                                ₦{product.price.toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            // Add your cart logic here
                          }}
                          className="flex items-center justify-center w-full h-9 md:h-10 rounded-full border border-black dark:text-white dark:border-gray-300 hover:bg-black hover:text-white dark:hover:bg-primary transition-colors font-medium"
                        >
                          Add to Cart
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </main>
      </div>
    </>
  );
}
