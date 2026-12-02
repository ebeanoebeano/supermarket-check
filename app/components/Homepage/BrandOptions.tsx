"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

const brandShowcases = [
  {
    src: "https://images.unsplash.com/photo-1583241475880-083f84372725?w=900&q=85",
    alt: "The Ordinary — Science-Backed Skincare",
    href: "/brand/the-ordinary",
    label: "The Ordinary",
  },
  {
    src: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=900&q=85",
    alt: "Olaplex — Transformative Haircare",
    href: "/brand/olaplex",
    label: "Olaplex",
  },
];

const BrandOptions = () => {
  return (
    <div className="w-full py-8 md:py-12 bg-gradient-to-b from-secondary to-white dark:from-dark-surface dark:to-dark">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop/Tablet Grid — 2 columns */}
        <div className="hidden md:grid md:grid-cols-2 gap-6 lg:gap-10">
          {brandShowcases.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative aspect-[16/9] overflow-hidden rounded-2xl shadow-xl transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] block"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                sizes="(min-width: 768px) 50vw, 100vw"
                quality={85}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="absolute bottom-4 left-4 px-4 py-1.5 bg-white/90 dark:bg-dark-surface/90 text-primary font-semibold rounded-full text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {item.label}
              </span>
            </Link>
          ))}
        </div>

        {/* Mobile — Swiper Carousel */}
        <div className="md:hidden">
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={16}
            slidesPerView={1}
            navigation={true}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            loop={true}
            className="!pb-12"
          >
            {brandShowcases.map((item) => (
              <SwiperSlide key={item.href}>
                <Link
                  href={item.href}
                  className="block relative aspect-[16/9] overflow-hidden rounded-2xl shadow-xl"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    className="object-cover"
                    sizes="100vw"
                    quality={82}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-4 px-4 py-1.5 bg-white/90 text-primary font-semibold rounded-full text-sm">
                    {item.label}
                  </span>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
};

export default BrandOptions;
