/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  User,
  ShoppingCart,
  Menu,
  ChevronDown,
  X,
  Sun,
  Moon,
  Package,
  Heart,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Package2,
  MapPin,
  Phone,
} from "lucide-react";
import logo from "../../../public/images/jovit-logo-mascot.png";
import Image from "next/image";
import Link from "next/link";
import { useThemeStore } from "../../store/useThemeStore";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import useEmblaCarousel from "embla-carousel-react";
import { EmblaOptionsType } from "embla-carousel";
import CartDrawer from "./CartDrawer";
import SearchResultsModal from "./SearchResultsModal"; // ADDED FOR SEARCH

const WHATSAPP_URL = "https://wa.me/2348138137562";

const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoriesSidebarOpen, setIsCategoriesSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const { darkMode, toggleTheme } = useThemeStore();
  const { data: session } = useSession();

  const user = session?.user || null;

  // ADDED FOR SEARCH
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Embla Carousel configuration
  const options: EmblaOptionsType = {
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
    slidesToScroll: 3,
  };

  const [emblaRef, emblaApi] = useEmblaCarousel(options);
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const handleRemoveItem = async (productId: string, variantId?: string) => {
    console.log("Removing item:", { productId, variantId });

    try {
      const response = await fetch("/api/cart", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          variantId,
          quantity: 0, // Set quantity to 0 to remove item
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to remove item");
      }

      // Update local state by removing the item
      setCartItems((prevItems) =>
        prevItems.filter((item) => {
          // Handle both product._id and product (string) cases
          const itemProductId = item.product?._id || item.product;

          // If variantId is provided, match both product and variant
          if (variantId) {
            const itemVariantId = item.variant?._id || item.variant;
            return !(
              itemProductId === productId && itemVariantId === variantId
            );
          }

          // Otherwise, just match the product
          return itemProductId !== productId;
        }),
      );

      // Recalculate cart count
      setCartCount((prevCount) => {
        const removedItem = cartItems.find((item) => {
          const itemProductId = item.product?._id || item.product;
          return itemProductId === productId;
        });
        return prevCount - (removedItem?.quantity || 0);
      });
    } catch (error) {
      console.error("Error removing item:", error);
      throw error; // Re-throw so CartDrawer can handle it
    }
  };

  const userMenuItems = [
    {
      icon: User,
      label: "My Profile",
      href: `${user?.role === "admin" ? "/admin" : "/dashboard"}`,
      requiresAuth: true,
    },
    {
      icon: Package,
      label: "My Orders",
      href: `${user?.role === "admin" ? "/admin/orders" : "/dashboard/orders"}`,
      requiresAuth: true,
    },
    {
      icon: Heart,
      label: "Wishlist",
      href: `${user?.role === "admin" ? "/admin" : "/dashboard/wishlist"}`,
      requiresAuth: true,
    },
    {
      icon: Package2,
      label: "All Products",
      href: "/products",
      requiresAuth: true,
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/dashboard/profile",
      requiresAuth: true,
    },
  ];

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

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const fetchCart = useCallback(async () => {
    try {
      setCartLoading(true);
      const res = await fetch("/api/cart", {
        method: "GET",
        credentials: "include", // important if using cookies/session
        headers: { "Cache-Control": "no-cache" }, // avoid stale data
      });

      if (!res.ok) {
        if (res.status === 401) {
          setCartItems([]);
          setCartCount(0);
          return;
        }
        throw new Error("Failed to fetch cart");
      }

      const data = await res.json();
      const items = Array.isArray(data) ? data : data?.items || [];

      setCartItems(items);
      const totalQty = items.reduce(
        (sum: number, item: any) => sum + (item.quantity || 1),
        0,
      );
      setCartCount(totalQty);
    } catch (err) {
      console.error("Cart fetch error:", err);
      setCartItems([]);
      setCartCount(0);
    } finally {
      setCartLoading(false);
    }
  }, []);

  // Fetch on mount + listen for cart updates
  useEffect(() => {
    fetchCart();

    const handleCartUpdate = () => fetchCart();
    window.addEventListener("cart-updated", handleCartUpdate);

    return () => {
      window.removeEventListener("cart-updated", handleCartUpdate);
    };
  }, [fetchCart]);

  // ADDED FOR SEARCH
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.trim().length > 1) {
        fetchSuggestions(searchQuery);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // ADDED FOR SEARCH
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ADDED FOR SEARCH
  const fetchSuggestions = async (query: string) => {
    try {
      const res = await fetch(
        `/api/items?q=${encodeURIComponent(query)}&limit=5`,
      );
      if (!res.ok) throw new Error("Failed to fetch suggestions");
      const data = await res.json();
      // The API returns { items: [...] }
      setSuggestions(data.items || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    }
  };

  // ADDED FOR SEARCH (accepts an optional override so suggestion clicks search the clicked text)
  const handleSearch = async (queryOverride?: string) => {
    const q = (queryOverride ?? searchQuery).trim();
    if (!q) return;
    setShowSuggestions(false);
    setSearchLoading(true);
    setIsSearchModalOpen(true);
    try {
      const res = await fetch(`/api/items?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error("Failed to fetch search results");
      const data = await res.json();
      setSearchResults(data.items || []);
    } catch (error) {
      console.error("Error fetching search results:", error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // ADDED FOR SEARCH
  const handleSuggestionClick = (suggestion: any) => {
    const text = suggestion.title || suggestion.name || "";
    setSearchQuery(text);
    setShowSuggestions(false);
    handleSearch(text);
  };

  const mobileMenuVariants = {
    hidden: { x: "-100%", opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { type: "spring" as const, stiffness: 300, damping: 30 },
    },
    exit: { x: "-100%", opacity: 0, transition: { duration: 0.2 } },
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" as const },
    },
    exit: { opacity: 0, y: 20, transition: { duration: 0.2 } },
  };

  const scaleIn = {
    hidden: { scale: 0.95, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { type: "spring" as const, stiffness: 400, damping: 25 },
    },
  };

  const sidebarVariants = {
    hidden: { x: "-100%" },
    visible: {
      x: 0,
      transition: { type: "spring" as const, stiffness: 280, damping: 28 },
    },
    exit: {
      x: "-100%",
      transition: { duration: 0.22, ease: "easeIn" as const },
    },
  };

  return (
    <>
      {/* TOP INFO BAR (desktop only, scrolls away with the page) */}
      <div className="hidden bg-primary text-white lg:block">
        <div className="container mx-auto flex items-center justify-between px-4 py-1.5 text-xs lg:px-6">
          <span className="flex items-center gap-2">
            <MapPin size={13} />
            Aba · Umuahia · Port Harcourt
          </span>
          <div className="flex items-center gap-5">
            <Link
              href="/#branches"
              className="font-medium opacity-90 transition-opacity hover:opacity-100"
            >
              Find a Branch
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 font-medium opacity-90 transition-opacity hover:opacity-100"
            >
              <Phone size={13} />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 overflow-x-clip border-b border-gray-200/70 transition-all duration-300 dark:border-gray-800 ${
          scrolled
            ? "bg-white/95 shadow-md backdrop-blur-md dark:bg-dark/95"
            : "bg-white dark:bg-dark"
        }`}
      >
        <div className="container mx-auto px-4 lg:px-6">
          {/* DESKTOP LAYOUT - top row */}
          <div className="hidden lg:flex items-center justify-between py-2">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Link
                href="/"
                className="flex items-center group"
                aria-label="JOVIT home"
              >
                <Image
                  src={logo}
                  alt="JOVIT — Irresistible Experience"
                  className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  priority
                />
              </Link>
            </motion.div>

            {/* Search Bar */}
            <div className="flex-1 max-w-2xl mx-8" ref={searchContainerRef}>
              <motion.div
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                className="relative group"
              >
                <div className="relative flex items-center">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSearch()}
                    className="absolute left-1.5 p-2.5 rounded-full hover:shadow-lg hover:bg-primary transition-shadow duration-200 hover:text-white"
                    aria-label="Search"
                  >
                    <Search size={18} />
                  </motion.button>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="Search for products, brands and more..."
                    className="w-full pl-12 pr-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-full bg-gray-50 dark:bg-dark-elevated focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all duration-200 dark:text-white"
                  />
                </div>

                {/* ADDED FOR SEARCH - Suggestions Dropdown */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-elevated rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden z-50"
                    >
                      <div className="p-2 max-h-96 overflow-y-auto">
                        {suggestions.map((product) => (
                          <button
                            key={product.id}
                            onClick={() => handleSuggestionClick(product)}
                            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                          >
                            <div className="relative w-10 h-10 flex-shrink-0 rounded-md overflow-hidden bg-gray-100 dark:bg-gray-800">
                              {product.images?.[0] ? (
                                <Image
                                  src={product.images[0]}
                                  alt={product.title}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                                  <Package className="w-5 h-5 text-primary/30" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 dark:text-white truncate">
                                {product.title}
                              </p>
                              <p className="text-sm text-primary font-semibold">
                                {product.price?.toFixed(2)}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              <motion.button
                onClick={toggleTheme}
                className="relative p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
                aria-label="Toggle theme"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                <AnimatePresence mode="wait">
                  {darkMode ? (
                    <motion.div
                      key="sun"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Sun className="h-5 w-5 text-yellow-500" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="moon"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Moon className="h-5 w-5 text-indigo-600" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>

              <motion.div
                className="relative"
                onMouseEnter={() => setIsUserMenuOpen(true)}
                onMouseLeave={() => setIsUserMenuOpen(false)}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-gray-50 dark:bg-dark-elevated hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
                >
                  <div className="relative">
                    <User
                      size={20}
                      className="text-gray-600 dark:text-gray-300"
                    />
                    {session && (
                      <div className="absolute -top-1 -right-1 h-2 w-2 bg-green-500 rounded-full ring-2 ring-white dark:ring-dark-surface" />
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {session ? "Account" : "Sign In"}
                  </span>
                  <ChevronDown
                    size={16}
                    className="text-gray-400 group-hover:rotate-180 transition-transform duration-200"
                  />
                </motion.button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      variants={fadeInUp}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-elevated shadow-2xl rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden z-50"
                    >
                      <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-primary/5 to-primaryLight/5">
                        <p className="font-bold text-gray-800 dark:text-white">
                          {session
                            ? `Welcome back, ${session.user?.name || session.user?.email || "User"}!`
                            : "Welcome back!"}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {session
                            ? "Manage your account"
                            : "Sign in for personalized experience"}
                        </p>
                      </div>
                      {session ? (
                        <>
                          <div className="py-2">
                            {userMenuItems.map((item, index) => (
                              <motion.div
                                key={item.label}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                              >
                                <Link
                                  href={item.href}
                                  className="flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors duration-150"
                                >
                                  <item.icon
                                    size={18}
                                    className="mr-3 text-gray-400"
                                  />
                                  {item.label}
                                </Link>
                              </motion.div>
                            ))}
                            <motion.div
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                delay: userMenuItems.length * 0.05,
                              }}
                            >
                              <button
                                onClick={handleSignOut}
                                className="flex items-center w-full px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors duration-150"
                              >
                                <LogOut
                                  size={18}
                                  className="mr-3 text-gray-400"
                                />
                                Sign Out
                              </button>
                            </motion.div>
                          </div>
                        </>
                      ) : (
                        <div className="p-3">
                          <Link
                            href="/auth/login"
                            className="block w-full py-2.5 text-center bg-gradient-to-r from-primary to-primaryDark text-white rounded-lg hover:shadow-lg hover:shadow-primary/25 transition-all duration-200"
                          >
                            Sign In / Register
                          </Link>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative flex items-center space-x-2 px-4 py-2.5 rounded-full bg-gray-50 dark:bg-dark-elevated hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group cursor-pointer"
                >
                  <ShoppingCart
                    size={20}
                    className="text-gray-600 dark:text-gray-300 group-hover:text-primary transition-colors"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Cart
                  </span>
                  {cartCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </button>
              </motion.div>
            </div>
          </div>

          {/* DESKTOP BOTTOM ROW: Categories button + carousel with arrows + Branches link */}
          <div className="hidden lg:flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-1 pb-2 relative">
            {/* Categories Sidebar Trigger */}
            <motion.div
              className="relative z-10"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsCategoriesSidebarOpen(true)}
                className="flex items-center px-6 py-2 rounded-xl hover:shadow-lg hover:bg-primary transition-all duration-200 group hover:text-white"
              >
                <Menu
                  size={18}
                  className="mr-2 group-hover:rotate-12 transition-transform"
                />
                <span className="font-medium">All Categories</span>
                <ChevronDown
                  size={16}
                  className="ml-2 group-hover:rotate-180 transition-transform duration-200"
                />
              </motion.button>
            </motion.div>

            {/* Carousel + arrows */}
            <div className="flex-1 mx-6 relative">
              <div className="embla overflow-hidden" ref={emblaRef}>
                <div className="embla__container flex">
                  {categories.map((cat: any) => (
                    <div
                      key={cat.id}
                      className="embla__slide flex-shrink-0 min-w-0 mr-3"
                    >
                      <Link
                        href={`/category/${cat.slug}`}
                        className="flex items-center px-5 py-2.5 rounded-full text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-colors whitespace-nowrap"
                      >
                        {cat.name}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              {/* Left arrow */}
              <button
                onClick={scrollPrev}
                disabled={prevBtnDisabled}
                aria-label="Scroll categories left"
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-30 p-2 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft
                  size={20}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>

              {/* Right arrow */}
              <button
                onClick={scrollNext}
                disabled={nextBtnDisabled}
                aria-label="Scroll categories right"
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-30 p-2 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight
                  size={20}
                  className="text-gray-700 dark:text-gray-300"
                />
              </button>
            </div>

            {/* Our Branches */}
            <Link
              href="/#branches"
              className="flex shrink-0 items-center gap-2 rounded-xl border border-primary/30 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white dark:text-primaryLight dark:hover:text-white"
            >
              <MapPin size={16} />
              Our Branches
            </Link>
          </div>

          {/* MOBILE LAYOUT */}
          <div className="lg:hidden">
            <div
              className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled
                  ? "bg-white/95 dark:bg-dark-surface/95 backdrop-blur-md shadow-lg"
                  : "bg-white dark:bg-dark-surface shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between px-4 py-2">
                <div className="flex items-center gap-3">
                  <motion.button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Toggle menu"
                    whileTap={{ scale: 0.9 }}
                  >
                    <AnimatePresence mode="wait">
                      {isMobileMenuOpen ? (
                        <motion.div
                          key="close"
                          initial={{ rotate: -90, opacity: 0 }}
                          animate={{ rotate: 0, opacity: 1 }}
                          exit={{ rotate: 90, opacity: 0 }}
                        >
                          <X
                            size={24}
                            className="text-gray-800 dark:text-gray-200"
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="menu"
                          initial={{ rotate: 90, opacity: 0 }}
                          animate={{ rotate: 0, opacity: 1 }}
                          exit={{ rotate: -90, opacity: 0 }}
                        >
                          <Menu
                            size={24}
                            className="text-gray-800 dark:text-gray-200"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  <Link
                    href="/"
                    className="flex items-center"
                    aria-label="JOVIT home"
                  >
                    <Image
                      src={logo}
                      alt="JOVIT — Irresistible Experience"
                      className="h-12 w-auto object-contain"
                      priority
                    />
                  </Link>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Toggle theme"
                  >
                    {darkMode ? (
                      <Sun size={20} className="text-yellow-500" />
                    ) : (
                      <Moon size={20} className="text-indigo-600" />
                    )}
                  </button>

                  <Link
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsCartOpen(true);
                    }}
                    className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Open cart"
                  >
                    <ShoppingCart
                      size={22}
                      className="text-gray-700 dark:text-gray-300"
                    />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </div>
              </div>

              <div className="px-4 pb-2" ref={searchContainerRef}>
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="relative"
                >
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="Search products..."
                    className="w-full py-2 pl-14 pr-6 text-sm border border-gray-200 dark:border-gray-700 rounded-full bg-gray-50 dark:bg-dark-elevated focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent dark:text-white"
                  />
                  <button
                    onClick={() => handleSearch()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-primary text-white"
                    aria-label="Search"
                  >
                    <Search size={16} />
                  </button>
                </motion.div>
              </div>
            </div>
            <div className="h-28" />
          </div>
        </div>
      </header>

      {/* Categories Sidebar (desktop) */}
      <AnimatePresence>
        {isCategoriesSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCategoriesSidebarOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />

            <motion.div
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed top-0 bottom-0 left-0 w-80 sm:w-96 lg:w-[420px] bg-white dark:bg-dark-surface z-50 overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 bg-white dark:bg-dark-surface border-b border-gray-100 dark:border-gray-700 z-10">
                <div className="flex items-center justify-between px-5 sm:px-6 py-4">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Categories
                  </h2>
                  <button
                    onClick={() => setIsCategoriesSidebarOpen(false)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Close categories"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-4">
                <div className="grid gap-3 sm:gap-4">
                  {categories.map((cat: any) => (
                    <motion.div
                      key={cat.id}
                      whileHover={{ x: 6, scale: 1.02 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Link
                        href={`/category/${cat.slug}`}
                        className="group flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-all duration-200"
                        onClick={() => setIsCategoriesSidebarOpen(false)}
                      >
                        <div className="relative flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {cat.image ? (
                            <Image
                              src={cat.image}
                              alt={cat.name}
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-110"
                              sizes="(max-width: 640px) 56px, 64px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                              <span className="text-primary/40 text-xl font-bold">
                                {cat.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors truncate">
                            {cat.name}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                            Explore now →
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Side Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            />

            <motion.div
              variants={mobileMenuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-y-0 left-0 w-80 bg-white dark:bg-dark-surface z-50 lg:hidden overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 z-10 bg-white dark:bg-dark-surface border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between px-5 py-4">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Menu
                  </h2>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={24} className="text-gray-700 dark:text-gray-300" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-r from-primary to-primaryDark flex items-center justify-center">
                    <User size={24} className="text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 dark:text-white">
                      {session
                        ? `Hello, ${session.user?.name || "User"}!`
                        : "Hello, Guest!"}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {session
                        ? "Manage your account"
                        : "Sign in for better experience"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-5 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-white">
                  Shop by Category
                </h3>
                <div className="space-y-1.5">
                  {categories.slice(0, 5).map((cat: any, index) => (
                    <motion.div
                      key={cat.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <Link
                        href={`/category/${cat.slug}`}
                        className="group flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="relative flex-shrink-0 w-10 h-10 rounded-md overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {cat.image ? (
                            <Image
                              src={cat.image}
                              alt={cat.name}
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-110"
                              sizes="40px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5 text-primary/50 text-sm font-semibold">
                              {cat.name.charAt(0)}
                            </div>
                          )}
                        </div>

                        <span className="text-gray-700 dark:text-gray-300 font-medium truncate">
                          {cat.name}
                        </span>

                        <ChevronDown
                          size={16}
                          className="ml-auto text-gray-400 opacity-70"
                        />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="px-6 py-4">
                <div className="space-y-1">
                  {[
                    {
                      label: "All Products",
                      href: "/products",
                      requiresAuth: false,
                    },
                    {
                      label: "New Arrivals",
                      href: "/products",
                      badge: "✨",
                      requiresAuth: false,
                    },
                    {
                      label: "Our Branches",
                      href: "/#branches",
                      requiresAuth: false,
                    },
                    {
                      label: "Contact",
                      href: "/#contact",
                      requiresAuth: false,
                    },
                    {
                      label: "My Orders",
                      href: "/dashboard/orders",
                      requiresAuth: true,
                    },
                    {
                      label: "Wishlist",
                      href: "/dashboard/wishlist",
                      requiresAuth: true,
                    },
                    {
                      label: "Settings",
                      href: "/dashboard/profile",
                      requiresAuth: true,
                    },
                  ]
                    .filter((item) => !item.requiresAuth || session)
                    .map((item, index) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.03 }}
                      >
                        <Link
                          href={item.href}
                          className="flex items-center justify-between py-3 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primaryLight transition-colors"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="text-xs bg-gradient-to-r from-red-500 to-orange-500 text-white px-2 py-1 rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </motion.div>
                    ))}
                  {session && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + 8 * 0.03 }}
                    >
                      <button
                        onClick={handleSignOut}
                        className="flex items-center justify-between w-full py-3 text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-primaryLight transition-colors"
                      >
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>

              {!session && (
                <div className="px-6 py-6">
                  <Link
                    href="/auth/login"
                    className="block w-full py-3.5 text-center bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/25 transition-all duration-200"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign In / Register
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        loading={cartLoading}
        onRemoveItem={handleRemoveItem}
      />

      {/* ADDED FOR SEARCH - Search Results Modal */}
      <SearchResultsModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        query={searchQuery}
        results={searchResults}
        isLoading={searchLoading}
      />
    </>
  );
};

export default Navbar;
