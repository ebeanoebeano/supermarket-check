"use client";

import React, { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperType } from "swiper";
import { Autoplay, Navigation, Pagination, EffectFade } from "swiper/modules";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const WelcomeSlider = () => {
  const mainSwiperRef = useRef<SwiperType | null>(null);

  const mainSlides = [
    {
      id: 1,
      title: "Glow From Within",
      subtitle: "Up to 40% OFF Skincare",
      description: "Premium serums, moisturisers & treatments for radiant skin",
      image:
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&q=85",
      cta: "Shop Skincare",
      href: "/category/skincare",
    },
    {
      id: 2,
      title: "Luxe Makeup Collection",
      subtitle: "New Arrivals — SS 2025",
      description: "Bold lips, flawless foundations & eye-catching palettes",
      image:
        "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&q=85",
      cta: "Explore Makeup",
      href: "/category/makeup",
    },
    {
      id: 3,
      title: "Hair That Turns Heads",
      subtitle: "Best Sellers in Haircare",
      description: "Restore shine, strength & vitality with salon-grade products",
      image:
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&q=85",
      cta: "Discover Haircare",
      href: "/category/haircare",
    },
  ];

  return (
    <section className="pb-5 pt-5 md:pb-5 bg-white dark:bg-dark">
      <div className="container mx-auto mt-3 mb-5">
        <div className="relative overflow-hidden rounded-2xl mx-2 md:mx-auto w-[95vw] md:w-[95vw] shadow-2xl group">
          <Swiper
            modules={[Autoplay, Navigation, Pagination, EffectFade]}
            spaceBetween={0}
            slidesPerView={1}
            loop={true}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            pagination={{
              clickable: true,
              dynamicBullets: true,
              renderBullet: (_index, className) =>
                `<span class="${className} bg-white/80 hover:bg-white !w-2.5 !h-2.5 !mx-1"></span>`,
            }}
            navigation={{
              nextEl: ".swiper-button-next-main",
              prevEl: ".swiper-button-prev-main",
            }}
            onSwiper={(swiper) => (mainSwiperRef.current = swiper)}
            className="h-[490px] md:h-[400px] xl:h-[500px] rounded-2xl w-[100vw]"
          >
            {mainSlides.map((slide) => (
              <SwiperSlide key={slide.id}>
                <div className="relative h-full w-[100vw]">
                  <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/40 to-transparent z-10" />
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 100vw"
                      priority={slide.id === 1}
                    />
                  </div>

                  <div className="relative z-20 h-full flex items-center px-5 sm:px-8 md:px-10 lg:px-12 xl:px-16">
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6 }}
                      className="max-w-lg w-full"
                    >
                      <span className="inline-block px-4 py-1.5 bg-accent/80 backdrop-blur-sm rounded-full text-white text-sm font-medium mb-4">
                        {slide.subtitle}
                      </span>
                      <h2 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                        {slide.title}
                      </h2>
                      <p className="text-gray-200 text-base sm:text-lg mb-6 md:mb-8 lg:mb-10 max-w-md">
                        {slide.description}
                      </p>
                      <motion.a
                        href={slide.href}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="group inline-flex items-center gap-2 px-7 py-3 sm:px-8 sm:py-3.5 bg-gradient-to-r from-accent to-accentLight text-white font-semibold rounded-full hover:shadow-xl hover:shadow-accent/30 transition-all duration-300 text-sm sm:text-base"
                      >
                        {slide.cta}
                        <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                      </motion.a>
                    </motion.div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            className="swiper-button-prev-main absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white/20"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            className="swiper-button-next-main absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white/20"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-48 h-1 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-accent to-accentLight"
              animate={{ width: ["0%", "100%"] }}
              transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default WelcomeSlider;
