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

const TrendingBeauty = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [addingProducts, setAddingProducts] = useState<Set<string>>(new Set());
  const swiperRef = useRef<any>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    fetchTrendingProducts();
  }, []);

  const fetchTrendingProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Try cosmetics-relevant categories in order
      const cosmeticsCategories = [
        "skincare",
        "makeup",
        "haircare",
        "body-care",
        "fragrances",
        "nail-care",
        "mens-grooming",
        "tools-brushes",
      ];

      let fetched: Product[] = [];

      for (const slug of cosmeticsCategories) {
        const res = await fetch(`/api/items?category=${slug}&limit=15`);
        if (res.ok) {
          const data = await res.json();
          const items = data.items || data || [];
          if (items.length > 0) {
            fetched = items;
            break;
          }
        }
      }

      // Fallback: fetch all items sorted by newest
      if (fetched.length === 0) {
        const res = await fetch("/api/items?limit=15&sort=-createdAt");
        if (res.ok) {
          const data = await res.json();
          fetched = data.items || data || [];
        }
      }

      setProducts(fetched);
    } catch (err) {
      console.error("Error fetching trending beauty products:", err);
      setError(err instanceof Error ? err.message : "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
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
        onError: (msg) => console.warn(msg),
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
      return category.name || category.title || "Beauty";
    return "Beauty";
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className="pt-12 pb-2 bg-gray-50 dark:bg-dark trending-beauty-section">
      <div className="container mx-auto px-4 lg:px-6 max-w-7xl">
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-2"
          >
            <h2 className="text-[1.3rem] md:text-[1.6rem] font-[400] text-gray-900 dark:text-white">
              Trending in Beauty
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
              Loading beauty products...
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
              onClick={fetchTrendingProducts}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primaryDark transition-colors text-sm"
            >
              Try Again
            </button>
          </motion.div>
        ) : products.length > 0 ? (
          <div className="relative trending-beauty-swiper-container">
            <Swiper
              ref={swiperRef}
              modules={[Navigation, Autoplay]}
              spaceBetween={20}
              slidesPerView={2}
              slidesPerGroup={1}
              breakpoints={{
                640: { slidesPerView: 2, slidesPerGroup: 1, spaceBetween: 20 },
                768: { slidesPerView: 3, slidesPerGroup: 1, spaceBetween: 24 },
                1024: { slidesPerView: 4, slidesPerGroup: 2, spaceBetween: 24 },
                1280: { slidesPerView: 5, slidesPerGroup: 2, spaceBetween: 24 },
              }}
              navigation={{
                nextEl: ".trending-beauty-swiper-button-next",
                prevEl: ".trending-beauty-swiper-button-prev",
              }}
              autoplay={{
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              speed={600}
              loop={true}
              loopAdditionalSlides={5}
              className="trending-beauty-swiper"
            >
              {products.map((product) => {
                const discountPrice = product.discount
                  ? product.price * (1 - product.discount / 100)
                  : null;
                const isFavorite = favorites.has(product._id);
                const isAdding = addingProducts.has(product._id);
                const categoryName = getCategoryName(product.category);

                return (
                  <SwiperSlide key={product._id} className="py-2">
                    <motion.div
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ duration: 0.5 }}
                      whileHover={{
                        y: -8,
                        transition: { type: "spring", stiffness: 300, damping: 20 },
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
                              toggleFavorite(product._id);
                            }}
                            className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 dark:bg-dark-surface/70 backdrop-blur-sm hover:bg-white dark:hover:bg-dark-elevated transition-all duration-200 hover:scale-110"
                            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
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
                                  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80";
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
                            whileHover={{ scale: product.stock === 0 || isAdding ? 1 : 1.03 }}
                            whileTap={{ scale: product.stock === 0 || isAdding ? 1 : 0.97 }}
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

            <button
              className="trending-beauty-swiper-button-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white dark:bg-dark-elevated shadow-lg hover:shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-200 -ml-4 md:-ml-6"
              aria-label="Previous slide"
            >
              <svg className="w-5 h-5 md:w-6 md:h-6 text-gray-800 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              className="trending-beauty-swiper-button-next absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white dark:bg-dark-elevated shadow-lg hover:shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-200 -mr-4 md:-mr-6"
              aria-label="Next slide"
            >
              <svg className="w-5 h-5 md:w-6 md:h-6 text-gray-800 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div className="trending-beauty-swiper-pagination mt-6 flex justify-center gap-1.5" />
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
              No trending products available
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Check back soon for new arrivals
            </p>
          </motion.div>
        )}
      </div>

      <style jsx>{`
        .trending-beauty-section .trending-beauty-swiper-button-prev,
        .trending-beauty-section .trending-beauty-swiper-button-next {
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
        .trending-beauty-section .trending-beauty-swiper-button-prev.swiper-button-disabled,
        .trending-beauty-section .trending-beauty-swiper-button-next.swiper-button-disabled {
          opacity: 0.35;
          cursor: not-allowed;
          pointer-events: none;
        }
        .trending-beauty-section .trending-beauty-swiper {
          padding: 10px 0 40px 0;
        }
        .trending-beauty-section .trending-beauty-swiper .swiper-slide {
          height: auto;
        }
      `}</style>
    </section>
  );
};

export default TrendingBeauty;
