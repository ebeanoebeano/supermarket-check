/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import {
  Heart,
  ShoppingCart,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Navbar from "@/app/components/Homepage/Navbar";

// Swiper imports
import { Swiper, SwiperClass, SwiperSlide } from "swiper/react";
import { Thumbs, FreeMode, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { useCart } from "@/app/hooks/useCart";
import { toast } from "sonner";
import useScrollToTop from "@/app/hooks/useScrollToTop";

export default function ProductPage() {
  useScrollToTop();
  const { slug } = useParams<{ slug: string }>();
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperClass | null>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToCart, isAdding } = useCart();
  const [selectedVariant, setSelectedVariant] = useState("");

  const handleAddToCart = async () => {
    const success = await addToCart({
      productId: product._id,
      variantId: selectedVariant,
      quantity,
      onSuccess: () => {
        toast.success("Added to cart!", {
          description: `${quantity} × ${product.title}`,
          // icon: <ShoppingCart className="h-5 w-5" />,     // optional
          duration: 4000,
        });
      },
      onError: (msg) => {
        alert(msg); // ← replace with error toast
      },
    });

    // You can also do more things here if needed
    if (!success) {
      console.log("Add to cart failed");
    }
  };
  useEffect(() => {
    if (!slug) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/items/${slug}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Product not found");
          }
          throw new Error(`Failed to fetch product: ${response.status}`);
        }

        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load product");
        console.error("Error fetching product:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading product...
            </p>
          </div>
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {error || "Product Not Found"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {"We couldn't find the product you're looking for."}
            </p>
            <Link
              href="/"
              className="inline-block bg-primary text-white px-6 py-2 rounded-full hover:bg-primary/90 transition-colors"
            >
              Go Back Home
            </Link>
          </div>
        </div>
      </>
    );
  }

  const discountPrice = product.discount
    ? Math.round(product.price * (1 - product.discount / 100))
    : product.price;

  const isInStock = product.stockQuantity && product.stockQuantity > 0;

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 dark:from-dark dark:via-dark dark:to-dark pt-4 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="py-6">
            <ol className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <ChevronRight className="h-4 w-4" />
              </li>
              <li>
                <Link
                  href={`/category/${product.category.name}`}
                  className="hover:text-primary transition-colors"
                >
                  {product.category.name.charAt(0).toUpperCase() +
                    product.category.name.slice(1)}
                </Link>
              </li>
              <li>
                <ChevronRight className="h-4 w-4" />
              </li>
              <li className="font-medium text-gray-900 dark:text-white truncate max-w-[180px]">
                {product.title}
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
            {/* Image Gallery with Swiper */}
            <div className="space-y-4">
              {/* Main Swiper */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative aspect-square rounded-2xl overflow-hidden bg-white dark:bg-dark-elevated border border-gray-200 dark:border-gray-700 shadow-xl"
              >
                <Swiper
                  modules={[Thumbs, Navigation]}
                  thumbs={{ swiper: thumbsSwiper }}
                  navigation={{
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                  }}
                  className="h-full"
                >
                  {product.images.map((img: any, idx: any) => (
                    <SwiperSlide key={idx}>
                      <div className="relative w-full h-full">
                        <Image
                          src={img}
                          alt={`${product.title} - ${idx + 1}`}
                          fill
                          className="object-cover"
                          priority={idx === 0}
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>

                {/* Favorite Button */}
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className="absolute top-4 right-4 z-20 p-3 rounded-full bg-white/80 dark:bg-dark-surface/80 backdrop-blur-md hover:bg-white dark:hover:bg-dark-surface transition-all shadow-lg"
                  aria-label={
                    isFavorite ? "Remove from favorites" : "Add to favorites"
                  }
                >
                  <Heart
                    className={`transition-colors ${
                      isFavorite
                        ? "fill-red-500 stroke-red-500"
                        : "stroke-gray-700 dark:stroke-gray-300"
                    }`}
                    size={24}
                  />
                </button>

                {/* Discount Badge */}
                {product.discount && product.discount > 0 && (
                  <div className="absolute top-4 left-4 z-20">
                    <span className="inline-block bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg">
                      -{product.discount}%
                    </span>
                  </div>
                )}

                {/* Navigation Arrows */}
                <div className="swiper-button-prev !text-white !opacity-70 hover:!opacity-100 transition-opacity" />
                <div className="swiper-button-next !text-white !opacity-70 hover:!opacity-100 transition-opacity" />
              </motion.div>

              {/* Thumbnails Swiper */}
              <Swiper
                onSwiper={setThumbsSwiper}
                modules={[Thumbs, FreeMode]}
                slidesPerView={4}
                spaceBetween={12}
                freeMode
                watchSlidesProgress
                className="thumbs-swiper"
              >
                {product.images.map((img: any, idx: any) => (
                  <SwiperSlide key={idx}>
                    <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 transition-all cursor-pointer hover:border-primary">
                      <Image
                        src={img}
                        alt={`${product.title} - thumbnail ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 25vw, 10vw"
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            {/* Product Info */}
            <div className="space-y-6 lg:pt-4">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {product.title}
                </h1>

                <div className="mt-2 flex items-center gap-4 flex-wrap">
                  {/* Stock Status */}
                  <span
                    className={`font-medium ${
                      isInStock ? "text-primary" : "text-red-500"
                    }`}
                  >
                    • {isInStock ? "In Stock" : "Out of Stock"}
                  </span>

                  {/* Stock Quantity Display (optional) */}
                  {product.stockQuantity && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      ({product.stockQuantity} units available)
                    </span>
                  )}
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-4">
                <span className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                  ₦{discountPrice.toLocaleString()}
                </span>
                {product.discount && product.discount > 0 && (
                  <span className="text-2xl text-gray-500 dark:text-gray-400 line-through">
                    ₦{product.price.toLocaleString()}
                  </span>
                )}
                {product.discount && product.discount > 0 && (
                  <span className="text-sm font-semibold text-red-500">
                    Save ₦{(product.price - discountPrice).toLocaleString()}
                  </span>
                )}
              </div>

              {/* Quantity & Add to Cart */}
              <div className="flex flex-col sm:flex-row gap-4 pt-3">
                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-full overflow-hidden bg-white dark:bg-dark-surface">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-12 h-12 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <span className="w-16 text-center font-medium text-lg">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-12 h-12 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={
                      product.stockQuantity
                        ? quantity >= product.stockQuantity
                        : false
                    }
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isAdding || !isInStock}
                  className="flex-1 bg-gradient-to-r from-primary via-primaryDark to-primary text-white font-medium py-3 px-8 rounded-full shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all flex items-center justify-center gap-3 text-base md:text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={20} />
                  {isInStock ? "Add to Cart" : "Out of Stock"}
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 py-6 border-y border-gray-200 dark:border-gray-700 mt-6">
                <div className="text-center">
                  <Truck className="mx-auto text-primary mb-2" size={28} />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Free Delivery
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Orders over ₦100,000
                  </p>
                </div>
                <div className="text-center">
                  <ShieldCheck
                    className="mx-auto text-primary mb-2"
                    size={28}
                  />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    1 Year Warranty
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Official warranty
                  </p>
                </div>
                <div className="text-center">
                  <RotateCcw className="mx-auto text-primary mb-2" size={28} />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    30 Days Return
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Easy returns
                  </p>
                </div>
              </div>

              {/* Description & Features */}
              <div className="space-y-6 pt-4">
                {product.description && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      Description
                    </h2>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                )}

                {product.features && product.features.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                      Key Features
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {product.features.flatMap((featureString: string) =>
                        featureString
                          .split(",")
                          .map((feature: string, i: number) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-gray-700 dark:text-gray-300"
                            >
                              <div className="mt-1.5 flex-shrink-0 w-2 h-2 rounded-full bg-primary" />
                              <span>{feature.trim()}</span>
                            </li>
                          )),
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
