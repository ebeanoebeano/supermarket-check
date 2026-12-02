/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { useCart } from "@/app/hooks/useCart";
import { useWishlist } from "@/app/hooks/useWishlist";

interface Product {
  _id: string;
  title: string;
  price: number;
  discount?: number;
  images: string[];
  category: any;
  stock: number;
  rating?: number;
  variants?: Array<{
    _id: string;
    label?: string;
    price: number;
    stock: number;
  }>;
}

const Featured = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingProducts, setAddingProducts] = useState<Set<string>>(new Set());
  const swiperRef = useRef<any>(null);
  const { toggleWishlist, isInWishlist, isProcessing, isAuthenticated } =
    useWishlist();

  const { addToCart } = useCart();

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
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

      console.log(data);

      // Select 12 random products
      const randomProducts = [...allProducts]
        .sort(() => 0.5 - Math.random())
        .slice(0, 12);

      console.log(randomProducts);

      setFeaturedProducts(randomProducts);
    } catch (err) {
      console.error("Error fetching featured products:", err);
      setError(err instanceof Error ? err.message : "Failed to load products");
      setFeaturedProducts([]);
    } finally {
      setLoading(false);
    }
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
    <section className="pt-12 md:pt-8 pb-0 bg-gray-50 dark:bg-dark featured-section">
      <div className="container mx-auto px-4 lg:px-6 max-w-7xl">
        <div className="mb-8 md:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-2"
          >
            <h2 className="text-[1.3rem] md:text-[1.6rem] font-[400] text-gray-900 dark:text-white">
              Featured Products
            </h2>
          </motion.div>
        </div>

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
              Loading featured products...
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Please wait while we load our featured collection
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
              onClick={fetchFeaturedProducts}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
            >
              Try Again
            </button>
          </motion.div>
        ) : featuredProducts.length > 0 ? (
          <div className="relative featured-swiper-container">
            <Swiper
              ref={swiperRef}
              modules={[Navigation, Autoplay]}
              spaceBetween={20}
              slidesPerView={2}
              slidesPerGroup={2}
              breakpoints={{
                640: {
                  slidesPerView: 2,
                  slidesPerGroup: 1,
                  spaceBetween: 20,
                },
                768: {
                  slidesPerView: 3,
                  slidesPerGroup: 1,
                  spaceBetween: 24,
                },
                1024: {
                  slidesPerView: 4,
                  slidesPerGroup: 2,
                  spaceBetween: 24,
                },
                1280: {
                  slidesPerView: 5,
                  slidesPerGroup: 2,
                  spaceBetween: 24,
                },
              }}
              navigation={{
                nextEl: ".featured-swiper-button-next",
                prevEl: ".featured-swiper-button-prev",
              }}
              autoplay={{
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              speed={600}
              loop={true}
              className="featured-swiper"
            >
              {featuredProducts.map((product) => {
                const discountPrice = product.discount
                  ? product.price * (1 - product.discount / 100)
                  : null;
                const isAdding = addingProducts.has(product._id);
                const categoryName = getCategoryName(product.category);
                const isFavorite = isInWishlist(product._id);
                const isWishlistProcessing = isProcessing === product._id;

                return (
                  <SwiperSlide key={product._id} className="py-2">
                    <motion.div
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ duration: 0.5 }}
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
                        <div className="relative w-full aspect-[16/9] overflow-hidden bg-gradient-to-br from-primaryLight/5 to-primary/5 dark:from-dark-surface dark:to-dark-elevated">
                          {product.discount && product.discount > 0 && (
                            <div className="absolute top-2 left-2 z-10">
                              <span className="inline-flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                                -{product.discount}%
                              </span>
                            </div>
                          )}

                          {product.stock <= 5 && product.stock > 0 && (
                            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10">
                              <span className="inline-flex items-center gap-1 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                                Only {product.stock} left
                              </span>
                            </div>
                          )}

                          {product.stock === 0 && (
                            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10">
                              <span className="inline-flex items-center gap-1 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                                Out of Stock
                              </span>
                            </div>
                          )}

                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();

                              if (!isAuthenticated) {
                                // Optional: Show login prompt or redirect
                                // toast.error("Please login to add to wishlist");
                                // router.push("/auth/login");
                                return;
                              }

                              toggleWishlist(product._id);
                            }}
                            disabled={isWishlistProcessing}
                            className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 dark:bg-dark-surface/70 backdrop-blur-sm hover:bg-white dark:hover:bg-dark-elevated transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label={
                              isFavorite
                                ? "Remove from wishlist"
                                : "Add to wishlist"
                            }
                          >
                            {isWishlistProcessing ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 dark:border-gray-300 border-t-transparent" />
                            ) : (
                              <Heart
                                size={18}
                                className={`transition-colors duration-200 ${
                                  isFavorite
                                    ? "fill-red-500 stroke-red-500"
                                    : "stroke-gray-600 dark:stroke-gray-300 hover:stroke-red-500"
                                }`}
                              />
                            )}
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

                      <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/20 dark:group-hover:border-primary/30 rounded-xl transition-all duration-300 pointer-events-none" />
                    </motion.div>
                  </SwiperSlide>
                );
              })}
            </Swiper>

            {/* Custom Navigation Buttons with better positioning */}
            <button
              className="featured-swiper-button-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white dark:bg-dark-elevated shadow-lg hover:shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-200 -ml-4 md:-ml-6"
              aria-label="Previous slide"
            >
              <svg
                className="w-5 h-5 md:w-6 md:h-6 text-gray-800 dark:text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <button
              className="featured-swiper-button-next absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white dark:bg-dark-elevated shadow-lg hover:shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-200 -mr-4 md:-mr-6"
              aria-label="Next slide"
            >
              <svg
                className="w-5 h-5 md:w-6 md:h-6 text-gray-800 dark:text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>

            {/* Custom Pagination */}
            <div className="featured-swiper-pagination mt-6 flex justify-center gap-1.5" />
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
              No featured products available
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Check back later for new arrivals
            </p>
          </motion.div>
        )}
      </div>

      {/* Scoped CSS for this component only */}
      <style jsx>{`
        /* Navigation buttons for this component only */
        .featured-section .featured-swiper-button-prev,
        .featured-section .featured-swiper-button-next {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 20;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .featured-section .featured-swiper-button-prev.swiper-button-disabled,
        .featured-section .featured-swiper-button-next.swiper-button-disabled {
          opacity: 0.35;
          cursor: not-allowed;
          pointer-events: none;
        }

        /* Pagination for this component only */
        .featured-section .featured-swiper-pagination {
          position: relative;
          width: 100%;
          margin-top: 1.5rem;
        }

        .featured-section
          .featured-swiper-pagination
          .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: rgba(59, 130, 246, 0.3);
          opacity: 0.6;
          transition: all 0.3s ease;
        }

        .featured-section
          .featured-swiper-pagination
          .swiper-pagination-bullet-active {
          background: rgb(59, 130, 246);
          opacity: 1;
          transform: scale(1.2);
        }

        .dark
          .featured-section
          .featured-swiper-pagination
          .swiper-pagination-bullet {
          background: rgba(96, 165, 250, 0.3);
        }

        .dark
          .featured-section
          .featured-swiper-pagination
          .swiper-pagination-bullet-active {
          background: rgb(96, 165, 250);
        }

        /* Swiper container for this component */
        .featured-section .featured-swiper {
          padding: 10px 0 40px 0;
        }

        .featured-section .featured-swiper .swiper-slide {
          height: auto;
        }
      `}</style>
    </section>
  );
};

export default Featured;
