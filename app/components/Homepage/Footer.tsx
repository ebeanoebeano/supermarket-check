"use client";

import { motion } from "framer-motion";
import {
  Instagram,
  Facebook,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  ChevronRight,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { branches } from "../../data/branches";

// TODO: put the client's real contact email here (the line is hidden while this is empty)
const CONTACT_EMAIL = "";
const WHATSAPP_URL = "https://wa.me/2348138137562";
const WHATSAPP_DISPLAY = "0813 813 7562";

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/jovitmall/",
    icon: Instagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/p/Jovit-Mall-Aba-61577295038235/",
    icon: Facebook,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@jovit.mall.aba",
    icon: Sparkles,
  },
  { label: "WhatsApp", href: WHATSAPP_URL, icon: MessageCircle },
];

interface FooterCategory {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
}

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [categories, setCategories] = useState<FooterCategory[]>([]);

  // Categories come from the same API the navbar uses, so they always match the store
  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setCategories(data.slice(0, 6));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const columns: {
    title: string;
    links: { name: string; href: string }[];
  }[] = [
    {
      title: "Shop",
      links: [
        { name: "New Arrivals", href: "/products" },
        { name: "Best Sellers", href: "/products" },
        { name: "On Sale", href: "/products" },
        { name: "All Products", href: "/products" },
      ],
    },
    {
      title: "Categories",
      links: categories.length
        ? categories.map((cat) => ({
            name: cat.name,
            href: `/category/${cat.slug}`,
          }))
        : [{ name: "All Products", href: "/products" }],
    },
    {
      title: "Support",
      links: [
        { name: "Help Center", href: "/help" },
        { name: "Order Tracking", href: "/dashboard/orders" },
        { name: "Returns & Exchanges", href: "/returns" },
        { name: "Shipping Info", href: "/shipping" },
      ],
    },
    {
      title: "Company",
      links: [
        { name: "About Us", href: "/about" },
        { name: "Our Branches", href: "/#branches" },
        { name: "Privacy Policy", href: "/privacy" },
        { name: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-gradient-to-b pt-10 from-gray-50 to-white dark:from-dark dark:via-dark-surface dark:to-dark border-t border-gray-100 dark:border-gray-800"
    >
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 dark:bg-primaryLight/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/5 dark:bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Main Footer Content */}
      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16">
          {/* Brand Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-4"
          >
            <div className="space-y-6">
              {/* Logo */}
              <div>
                <Link href="/" className="inline-flex" aria-label="JOVIT home">
                  <Image
                    src="/images/jovit-logo-mascot.png"
                    alt="JOVIT — Irresistible Experience"
                    width={180}
                    height={126}
                    className="h-16 w-auto object-contain"
                  />
                </Link>
                <p className="mt-2 text-sm font-semibold text-primary dark:text-primaryLight">
                  Irresistible Experience
                </p>
              </div>

              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Fresh groceries, everyday essentials and quality products at
                affordable prices, with supermarkets, restaurants, a mall and
                hotels across Abia and Rivers States.
              </p>

              {/* Newsletter */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Mail className="h-4 w-4 text-accent" />
                  Stay in the Loop
                </h3>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-dark-elevated/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-accent to-accentDark hover:from-accentDark hover:to-accent text-white font-semibold flex items-center gap-2"
                  >
                    Join
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Get exclusive offers, new arrivals and branch news
                </p>
              </div>
            </div>
          </motion.div>

          {/* Links Columns */}
          {columns.map((column, columnIndex) => (
            <motion.div
              key={column.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + columnIndex * 0.1 }}
              className="lg:col-span-2"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 pb-2 border-b border-gray-200 dark:border-gray-800">
                {column.title}
              </h3>
              <ul className="space-y-3">
                {column.links.map((link, linkIndex) => (
                  <motion.li
                    key={`${link.name}-${linkIndex}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.3 + columnIndex * 0.1 + linkIndex * 0.05,
                    }}
                    whileHover={{ x: 5 }}
                  >
                    <Link
                      href={link.href}
                      className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors group"
                    >
                      <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span>{link.name}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Contact, Branches & Social */}
        <div className="grid grid-cols-1 gap-10 py-12 border-t border-gray-200 dark:border-gray-800 lg:grid-cols-[1fr_1.5fr_1fr]">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Get In Touch
            </h3>
            <div className="space-y-4">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
              >
                <Phone className="h-5 w-5 text-accent flex-shrink-0" />
                <span>{WHATSAPP_DISPLAY} (WhatsApp)</span>
              </a>
              {CONTACT_EMAIL && (
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-center gap-3 text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
                >
                  <Mail className="h-5 w-5 text-accent flex-shrink-0" />
                  <span>{CONTACT_EMAIL}</span>
                </a>
              )}
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                <MapPin className="h-5 w-5 text-accent flex-shrink-0" />
                <span>Aba · Umuahia · Port Harcourt</span>
              </div>
            </div>
          </motion.div>

          {/* Branches */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Our Branches
            </h3>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {branches.map((branch) => (
                <li key={branch.slug}>
                  <Link
                    href={`/branches/${branch.slug}`}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
                  >
                    {branch.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Social */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Follow Us
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Tag us <span className="text-accent font-semibold">#JOVIT</span>{" "}
              to be featured on our page.
            </p>
            <div className="flex flex-wrap gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.1, y: -3 }}
                  className="p-3 rounded-xl bg-white dark:bg-dark-elevated border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:text-accent dark:hover:text-accent hover:border-accent/30 transition-all"
                >
                  <Icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="py-8 border-t border-gray-200 dark:border-gray-800"
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              © {currentYear} JOVIT Group. All rights reserved.
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <Link
                href="/privacy"
                className="text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/returns"
                className="text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
              >
                Returns Policy
              </Link>
              <Link
                href="/shipping"
                className="text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primaryLight transition-colors"
              >
                Shipping
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Secure SSL Encryption
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
