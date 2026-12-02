import { motion } from "framer-motion";
import { Search, Filter, ChevronRight, ShoppingBag } from "lucide-react";

interface Props {
  filters: { status: string; search: string };
  setFilter: (key: "status" | "search", value: string) => void;
  ordersCount: number;
}

const statusOptions = [
  { value: "", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "returned", label: "Returned" },
  { value: "refunded", label: "Refunded" },
  { value: "payment_failed", label: "Payment Failed" },
];

export default function OrdersHeaderAndFilters({
  filters,
  setFilter,
  ordersCount,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Title Section – personalized */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-primary to-primaryDark rounded-xl shadow-lg shadow-primary/20">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-primary via-primaryDark to-primary bg-clip-text text-transparent">
                My Orders
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                View and track your recent purchases • {ordersCount} order
                {ordersCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Optional small personal stat – total count only (users like seeing "how many I've placed") */}
        <motion.div
          className="grid grid-cols-1 gap-3 lg:gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="bg-white dark:bg-dark-elevated rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
                <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Your Orders
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {ordersCount}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters – clean, user-focused */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mt-6"
      >
        <div className="bg-white dark:bg-dark-elevated rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search – helpful placeholder for users */}
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search by order number, item name or date..."
                value={filters.search}
                onChange={(e) => setFilter("search", e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            {/* Status filter – "All Orders" default */}
            <div className="relative group lg:w-64">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
              <select
                value={filters.status}
                onChange={(e) => setFilter("status", e.target.value)}
                className="w-full pl-12 pr-10 py-3.5 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-gray-900 dark:text-gray-100 appearance-none cursor-pointer transition-all"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none rotate-90" />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
