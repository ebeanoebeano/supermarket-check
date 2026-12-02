// components/home/FeaturedProductSpotlight.tsx
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

// Optional: type safety (you can improve this based on your real product shape)
type Product = {
  _id: string;
  title: string;
  price: number;
  currency?: string;
  description?: string;
  shortDescription?: string;
  images: string[];
  discount?: number;
  stockQuantity?: number;
  features?: string[];
  category: string;
  slug?: string;
  // add more fields you actually have (resolution, features, etc.)
  specs?: string[];
};

export default function FeaturedProductSpotlight() {
  const [featuredProduct, setFeaturedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProduct = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/items", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        // Take the first product from the API response
        if (data.items && data.items.length > 0) {
          setFeaturedProduct(data.items[2]);
        }
      } catch (error) {
        console.error("Error fetching featured product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProduct();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 rounded-xl mt-5 dark:bg-dark bg-gray-100">
        <div className="bg-gray-100 dark:bg-gray-900 overflow-hidden rounded-xl">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Skeleton loader for image */}
            <div className="relative aspect-[4/3] md:aspect-auto min-h-[380px] md:min-h-[440px] bg-gray-300 dark:bg-gray-700 animate-pulse rounded-l-xl" />

            {/* Skeleton loader for details */}
            <div className="p-6 md:p-10 lg:p-12 flex flex-col justify-center">
              <div className="space-y-6">
                <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded animate-pulse w-3/4" />
                <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded animate-pulse w-1/2" />
                <div className="space-y-2.5">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-4 bg-gray-300 dark:bg-gray-700 rounded animate-pulse"
                    />
                  ))}
                </div>
                <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded-xl animate-pulse w-40" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!featuredProduct) {
    return null; // or a skeleton loader
  }

  // Format price nicely (you can use a better formatter later)
  const formattedPrice = `₦${featuredProduct.price.toLocaleString()}`;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 rounded-xl mt-5 dark:bg-dark bg-gray-100">
      <div className="bg-gray-100 dark:bg-gray-900 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Left: Big Image + overlay text */}
          <div className="relative aspect-[4/3] md:aspect-auto min-h-[380px] md:min-h-[440px]">
            <Image
              src={featuredProduct.images[0]}
              alt={featuredProduct.title}
              fill
              className="object-cover rounded-xl"
              priority
            />

            {/* Gradient overlay + big label */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 text-white z-10">
              <div className="inline-block px-5 py-2 bg-white/20 backdrop-blur-md rounded-full text-sm font-medium mb-4">
                Flagship Highlight
              </div>
              <h2 className="text-2xl md:text-3xl font-bold leading-tight mb-3">
                {featuredProduct.title}
              </h2>
              <p className="text-lg md:text-xl opacity-90 max-w-xl">
                {featuredProduct.shortDescription ||
                  featuredProduct.description?.substring(0, 120) + "..."}
              </p>
            </div>
          </div>

          {/* Right: Details panel */}
          <div className="p-6 md:p-10 lg:p-12 flex flex-col justify-center">
            <div className="space-y-6">
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {featuredProduct.title}
              </h3>

              <div className="text-3xl md:text-4xl font-extrabold text-primary">
                {formattedPrice}
              </div>

              {/* Specs / features list */}
              {featuredProduct.specs && featuredProduct.specs.length > 0 ? (
                <ul className="space-y-2.5 text-gray-700 dark:text-gray-300">
                  {featuredProduct.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="mr-3 mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      {spec}
                    </li>
                  ))}
                </ul>
              ) : featuredProduct.features &&
                featuredProduct.features.length > 0 ? (
                <ul className="space-y-2.5 text-gray-700 dark:text-gray-300">
                  {featuredProduct.features.slice(0, 3).map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="mr-3 mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {featuredProduct.description ||
                    "Premium quality with cutting-edge features."}
                </p>
              )}

              <div className="pt-4">
                <Link
                  href={`/products/${featuredProduct._id}`}
                  className="inline-flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-primary to-primaryDark text-white font-semibold rounded-xl hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 group text-base"
                >
                  View Product Details
                  <svg
                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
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
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
