"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

const PromoAd = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
      className="relative overflow-hidden w-full bg-secondary dark:bg-dark-surface"
    >
      {/* Animated gradient background */}
      <motion.div
        animate={{
          background: [
            "radial-gradient(circle at 30% 50%, rgba(232,118,26,0.12) 0%, transparent 70%)",
            "radial-gradient(circle at 70% 50%, rgba(232,118,26,0.12) 0%, transparent 70%)",
            "radial-gradient(circle at 30% 50%, rgba(232,118,26,0.12) 0%, transparent 70%)",
          ],
        }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute inset-0 bg-gradient-to-br from-accent/5 via-primary/3 to-accentLight/5"
      />

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-accent/20 rounded-full"
          animate={{ opacity: [0, 0.6, 0], y: [0, -80] }}
          transition={{
            duration: 3 + (i % 3),
            repeat: Infinity,
            delay: i * 0.25,
          }}
          style={{ left: `${8 * i}%`, top: `${80 - i * 5}%` }}
        />
      ))}

      {/* Full-width hero image linking to fragrances */}
      <Link href="/category/fragrances" className="group block">
        <div className="relative aspect-video w-full mx-auto overflow-hidden">
          <motion.div
            whileHover={{ scale: 0.97 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative w-full h-full"
          >
            <Image
              src="https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop"
              alt="JOVIT"
              fill
              className="object-cover"
              sizes="100vw"
              priority={false}
              quality={85}
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {/* CTA overlay */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10"
            >
              <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-white font-semibold rounded-full shadow-lg shadow-accent/30 text-sm sm:text-base opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Explore Fragrances →
              </span>
            </motion.div>
          </motion.div>
        </div>
      </Link>

      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-accent/10 to-transparent rounded-br-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-primary/10 to-transparent rounded-tl-full pointer-events-none" />
    </motion.div>
  );
};

export default PromoAd;
