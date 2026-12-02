/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const Categories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch Categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="py-8 md:py-12 bg-white dark:bg-dark-surface">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Section Header - Minimal like the image */}
        <div className="mb-8 md:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-2"
          >
            <h2 className="text-[1.3rem] md:text-[1.6rem] font-[400] text-gray-900 dark:text-white">
              Categories
            </h2>
          </motion.div>
        </div>

        {/* Categories Grid with Images */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Link href={`/category/${category.slug}`} className="group block">
                <div className="bg-white dark:bg-dark-elevated rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800 overflow-hidden group-hover:border-primary/30 dark:group-hover:border-primary/50">
                  {/* Category Image */}
                  <div className="relative h-32 md:h-36 overflow-hidden">
                    <div className={`absolute inset-0 ${category.bgColor}`} />
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                    {/* Category Title Overlay - Bottom Right */}
                    <div className="absolute bottom-4 right-4">
                      <div className="ml-auto">
                        <h3 className="font-semibold text-white text-base md:text-lg group-hover:text-primary dark:group-hover:text-primaryLight transition-colors text-right">
                          {category.name}
                        </h3>
                      </div>
                    </div>

                    {/* Item Count Badge - Top Right */}
                    <div className="absolute top-4 right-4">
                      <div className="px-3 py-1.5 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full">
                        <span className="text-xs font-semibold text-gray-800 dark:text-white">
                          {category.count}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
