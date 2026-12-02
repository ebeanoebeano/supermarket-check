"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Heart, Award, Users, Leaf, ArrowRight } from "lucide-react";
import Navbar from "@/app/components/Homepage/Navbar";
import Footer from "@/app/components/Homepage/Footer";

const values = [
  {
    icon: Heart,
    title: "Passion for Beauty",
    description:
      "We believe beauty is for everyone. Our curation spans all skin tones, hair types, and personal styles.",
  },
  {
    icon: Award,
    title: "Premium Quality",
    description:
      "Every product in our store is carefully selected from trusted brands known for quality and efficacy.",
  },
  {
    icon: Leaf,
    title: "Clean Formulas",
    description:
      "We prioritize products with clean, skin-friendly ingredients and cruelty-free certifications wherever possible.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "Built by beauty lovers, for beauty lovers. Your satisfaction and confidence drive every decision we make.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white dark:bg-dark">
        {/* Hero */}
        <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1600&q=85"
            alt="JOVIT"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/70 via-primary/50 to-primaryDark/80" />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <Sparkles className="h-8 w-8 text-accent" />
                <span className="text-accent font-semibold tracking-widest uppercase text-sm">
                  Our Story
                </span>
                <Sparkles className="h-8 w-8 text-accent" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                JOVIT
              </h1>
              <p className="text-xl md:text-2xl opacity-90 max-w-2xl mx-auto">
                Quality for Every Home
              </p>
            </motion.div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-16 md:py-24 px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Who We Are
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto">
              JOVIT is Nigeria&apos;s premier online destination for authentic, premium beauty
              products. We bring the world&apos;s best skincare, makeup, haircare and fragrance brands
              directly to your doorstep — with fast delivery, genuine products, and exceptional
              customer care.
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto mt-4">
              Founded with a mission to make luxury beauty accessible, we believe every person
              deserves to feel confident in their skin. From cult-favourite skincare serums to vibrant
              makeup palettes and nourishing hair treatments, our curated selection has something for
              every beauty routine.
            </p>
          </motion.div>

          {/* Values */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {values.map((val, i) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex gap-5 p-6 rounded-2xl bg-secondary dark:bg-dark-surface border border-gray-100 dark:border-dark-elevated"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
                  <val.icon className="h-6 w-6 text-primary dark:text-primaryLight" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">{val.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Image grid */}
          <div className="grid grid-cols-3 gap-4 mb-16">
            {[
              "photo-1570194065650-d99fb4bedf0a?w=600&q=80",
              "photo-1599305445671-ac291c95aaa9?w=600&q=80",
              "photo-1526758097130-bab247274f58?w=600&q=80",
            ].map((id, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative aspect-square rounded-2xl overflow-hidden"
              >
                <Image
                  src={`https://images.unsplash.com/${id}`}
                  alt="JOVIT products"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-500"
                />
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-primary/30 transition-all group"
            >
              Shop Our Collection
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
