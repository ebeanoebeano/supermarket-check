"use client";

import { brands } from "@/app/data/data";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const Brands = () => {
  return (
    <section className="py-1 md:py-1 bg-white dark:bg-dark-surface">
      <div className="container mx-auto px-3 md:px-1">
        {/* Section Header - Minimal like the image */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-1 md:mb-2"
          >
            <h2 className="text-[1.3rem] md:text-[1.6rem] font-[400] text-gray-900 dark:text-white">
              Shop by Brand
            </h2>
          </motion.div>
        </div>

        {/* Brands Grid with Images */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-x-1 md:gap-y-4">
          {brands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              whileHover={{ y: -4 }}
            >
              <Link href={`/brand/${brand.slug}`} className="group block">
                <div className="bg-white dark:bg-dark-elevated rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800 overflow-hidden group-hover:border-primary/30 md:w-[14rem] dark:group-hover:border-primary/50">
                  {/* brand Image */}
                  <div className="relative h-32 md:h-[9rem] md:w-[14rem] overflow-hidden">
                    <Image
                      src={brand.image}
                      alt={brand.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                    {/* brand Title Overlay - Bottom Right */}
                    <div className="absolute bottom-4 right-4">
                      <div className="px-2 py-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg ml-auto">
                        <h3 className="font-semibold text-gray-900 dark:text-white text-base md:text-lg group-hover:text-primary dark:group-hover:text-primaryLight transition-colors text-right">
                          {brand.name}
                        </h3>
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

export default Brands;
