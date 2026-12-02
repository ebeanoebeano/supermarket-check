"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Ticket,
  CreditCard,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  Bell,
  Search,
  Settings,
  HelpCircle,
  ArrowLeftCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "../store/useAuthStore";
import { useSession } from "next-auth/react";
import Image from "next/image";

const sidebarItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Categories", href: "/admin/categories", icon: Package },
  { name: "Products", href: "/admin/products", icon: ShoppingCart },
  { name: "Orders", href: "/admin/orders", icon: Ticket },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Payments", href: "/admin/payments", icon: CreditCard },
  { name: "Support", href: "/admin/tickets", icon: HelpCircle },
  { name: "Home", href: "/", icon: ArrowLeftCircle },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuthStore();
  const router = useRouter();
  const { data: session } = useSession();

  const user = session?.user?.name ?? null;
  const email = session?.user?.email ?? null;
  const userImage = session?.user?.image ?? null;

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleLogout = () => {
    logout(); // clears store + localStorage
    router.push("/auth/admin/login"); // or "/login" — your actual path
    // Optional: router.refresh();                   // forces server components to re-fetch
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-dark dark:via-dark-surface dark:to-dark-elevated text-black dark:text-white">
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-4 lg:px-6 py-4 backdrop-blur-md bg-white/80 dark:bg-dark-surface/80 border-b border-gray-200/50 dark:border-dark-elevated/50 shadow-sm"
      >
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleMobileMenu}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          >
            <Menu size={24} />
          </motion.button>
          <Link href="/admin" className="flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primaryDark flex items-center justify-center"
            >
              <LayoutDashboard size={18} className="text-white" />
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent hidden sm:block">
              Admin Dashboard
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          >
            <Search size={20} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          >
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          >
            <Settings size={20} />
          </motion.button>
          <div className="hidden lg:flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-dark-elevated">
            <div className="text-right">
              <p className="text-sm font-semibold">{user || email}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Administrator
              </p>
            </div>
            <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-primary to-primaryDark flex items-center justify-center text-white font-semibold shadow-sm">
              {userImage ? (
                <Image
                  width={300}
                  height={300}
                  src={userImage}
                  alt="Your profile"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span>{(user?.charAt(0) || "A").toUpperCase()}</span>
              )}
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary to-primaryDark hover:from-primaryDark hover:to-primary transition-all shadow-md hover:shadow-lg"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Logout</span>
          </motion.button>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleMobileMenu}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed top-0 left-0 bottom-0 z-40 w-72 md:hidden bg-white dark:bg-dark-surface shadow-2xl"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-elevated">
                <span className="text-lg font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
                  Menu
                </span>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleMobileMenu}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
                >
                  <X size={24} />
                </motion.button>
              </div>
              <nav className="flex flex-col p-4 gap-2">
                {sidebarItems.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      className={`group flex items-center gap-3 py-3 px-4 rounded-xl transition-all ${
                        pathname === item.href
                          ? "bg-gradient-to-r from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                          : "hover:bg-gray-100 dark:hover:bg-dark-elevated"
                      }`}
                      onClick={toggleMobileMenu}
                    >
                      <item.icon
                        size={20}
                        className={`transition-transform group-hover:scale-110 ${
                          pathname === item.href
                            ? ""
                            : "text-gray-600 dark:text-gray-400"
                        }`}
                      />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-1 pt-20">
        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            width: isSidebarOpen ? 256 : 80,
            transition: { duration: 0.3, ease: "easeInOut" },
          }}
          className="hidden md:block fixed top-20 bottom-0 left-0 z-10 overflow-hidden backdrop-blur-md bg-white/80 dark:bg-dark-surface/80 border-r border-gray-200/50 dark:border-dark-elevated/50 shadow-lg"
        >
          <nav className="flex flex-col h-full p-3 gap-2">
            {sidebarItems.map((item, index) => (
              <motion.div
                key={item.href}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  href={item.href}
                  className={`group flex items-center gap-3 py-3 px-4 rounded-xl transition-all relative overflow-hidden ${
                    pathname === item.href
                      ? "bg-gradient-to-r from-primary to-primaryDark text-white shadow-lg shadow-primary/30"
                      : "hover:bg-gray-100 dark:hover:bg-dark-elevated"
                  }`}
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <item.icon
                      size={20}
                      className={`min-w-[20px] transition-all ${
                        pathname === item.href
                          ? ""
                          : "text-gray-600 dark:text-gray-400 group-hover:text-primary"
                      }`}
                    />
                  </motion.div>
                  <AnimatePresence>
                    {isSidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className="truncate font-medium whitespace-nowrap"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {pathname === item.href && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-primary to-primaryDark rounded-xl -z-10"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </Link>
              </motion.div>
            ))}
            <div className="mt-auto">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleSidebar}
                className="w-full flex justify-center items-center py-3 rounded-xl hover:bg-gradient-to-r hover:from-primaryLight hover:to-primary/20 transition-all group"
              >
                <motion.div
                  animate={{ rotate: isSidebarOpen ? 0 : 180 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronLeft
                    size={20}
                    className="text-gray-600 dark:text-gray-400 group-hover:text-primary transition-colors"
                  />
                </motion.div>
              </motion.button>
            </div>
          </nav>
        </motion.aside>

        {/* Main Content */}
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`
    flex-1 p-4 sm:p-6 lg:p-8 px-6
    transition-all duration-300

    /* Only apply sidebar offset on md+ screens */
    md:pl-[80px] lg:pl-[280px]
    
    /* Optional: make it smoother when sidebar collapses on desktop */
    ${isSidebarOpen ? "lg:pl-[256px]" : "lg:pl-[80px]"}
  `}
        >
          <div className="max-w-7xl mx-auto">{children}</div>
        </motion.main>
      </div>
    </div>
  );
}
