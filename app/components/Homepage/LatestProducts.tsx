/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
  createdAt: string;
  variants?: Array<{
    _id: string;
    label?: string;
    price: number;
    stock: number;
  }>;
}

const LatestProducts = () => {
  const [latestProducts, setLatestProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [addingProducts, setAddingProducts] = useState<Set<string>>(new Set());

  const { addToCart } = useCart();

  useEffect(() => {
    fetchLatestProducts();
  }, []);

  const fetchLatestProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all items from the API
      const response = await fetch("/api/items");

      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`);
      }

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

      // Sort by createdAt in descending order (newest first)
      const sortedProducts = [...allProducts].sort((a, b) => {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });

      // Take the first 10 newest products
      const newestProducts = sortedProducts.slice(0, 10);

      setLatestProducts(newestProducts);
    } catch (err) {
      console.error("Error fetching latest products:", err);
      setError(err instanceof Error ? err.message : "Failed to load products");
      setLatestProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
      } else {
        newFavorites.add(productId);
      }
      return newFavorites;
    });
  };

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setAddingProducts((prev) => {
      const newSet = new Set(prev);
      newSet.add(product._id);
      return newSet;
    });

    try {
      const variantId =
        product.variants && product.variants.length > 0
          ? product.variants[0]._id
          : undefined;

      const success = await addToCart({
        productId: product._id,
        variantId,
        quantity: 1,
        onSuccess: () => {
          // Optional: Show success message
          // toast.success(`${product.title} added to cart!`);
        },
        onError: (errorMessage) => {
          console.warn(`Failed to add ${product.title} to cart:`, errorMessage);
        },
      });

      if (success) {
        // Success handled in onSuccess callback
      }
    } finally {
      setAddingProducts((prev) => {
        const newSet = new Set(prev);
        newSet.delete(product._id);
        return newSet;
      });
    }
  };

  // Helper function to extract category name
  const getCategoryName = (category: any): string => {
    if (typeof category === "string") return category;
    if (category && typeof category === "object") {
      return category.name || category.title || "Uncategorized";
    }
    return "Uncategorized";
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className="pt-5 pb-16 bg-white dark:bg-dark-surface">
      <div className="container mx-auto px-4 lg:px-6 max-w-7xl">
        {/* Section Header - Left-aligned like Categories */}
        <div className="mb-8 md:mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-2"
          >
            <h2 className="text-[1.3rem] md:text-[1.6rem] font-[400] text-gray-900 dark:text-white">
              Latest Products
            </h2>
          </motion.div>
        </div>

        {/* Products Grid */}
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
              Loading latest products...
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Please wait while we load our latest collection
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
              onClick={fetchLatestProducts}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
            >
              Try Again
            </button>
          </motion.div>
        ) : latestProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {latestProducts.map((product) => {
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
                  className="group relative bg-white dark:bg-dark-elevated hover:shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 rounded-xl"
                >
                  <Link href={`/products/${product._id}`} className="block">
                    {/* Image container - Reduced height */}
                    <div className="relative w-full aspect-[16/9] overflow-hidden bg-gradient-to-br from-primaryLight/5 to-primary/5 dark:from-dark-surface dark:to-dark-elevated">
                      {/* Discount badge - top left */}
                      {product.discount && product.discount > 0 && (
                        <div className="absolute top-2 left-2 z-10">
                          <span className="inline-flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                            -{product.discount}%
                          </span>
                        </div>
                      )}

                      {/* Stock indicator - top center */}
                      {product.stock <= 5 && product.stock > 0 && (
                        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10">
                          <span className="inline-flex items-center gap-1 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                            Only {product.stock} left
                          </span>
                        </div>
                      )}

                      {/* Out of stock indicator */}
                      {product.stock === 0 && (
                        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10">
                          <span className="inline-flex items-center gap-1 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                            Out of Stock
                          </span>
                        </div>
                      )}

                      {/* Favorite heart - top right */}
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
                          size={18}
                          className={`transition-colors duration-200 ${
                            isFavorite
                              ? "fill-red-500 stroke-red-500"
                              : "stroke-gray-600 dark:stroke-gray-300 hover:stroke-red-500"
                          }`}
                        />
                      </button>

                      {product.images && product.images[0] ? (
                        <Image
                          width={300}
                          height={100}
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
                          <ShoppingCart className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product details - Compact spacing */}
                    <div className="p-3 space-y-2 bg-white dark:bg-dark-elevated">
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
                          {product.discount && product.discount > 0 ? (
                            <>
                              <p className="text-base font-bold text-primary dark:text-primaryLight">
                                ₦{Math.round(discountPrice!).toLocaleString()}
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
                          scale: product.stock === 0 || isAdding ? 1 : 1.03,
                        }}
                        whileTap={{
                          scale: product.stock === 0 || isAdding ? 1 : 0.97,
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
                            <ShoppingCart size={16} />
                            Add to Cart
                          </>
                        )}
                      </motion.button>
                    </div>
                  </Link>

                  {/* Subtle hover border effect */}
                  <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/20 dark:group-hover:border-primary/30 rounded-xl transition-all duration-300 pointer-events-none" />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-dark-elevated mb-4">
              <ShoppingCart className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No latest products available
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Check back later for new arrivals
            </p>
          </motion.div>
        )}
      </div>
      <div className="mt-12 text-center">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-black border-gray-400 border rounded-lg hover:bg-gray-100/90 transition-colors text-sm hover:border-primaryDark"
        >
          View All Products
        </Link>
      </div>
    </section>
  );
};

export default LatestProducts;
