/* eslint-disable @typescript-eslint/no-explicit-any */

import { statusConfig } from "@/app/admin/orders/page";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Mail,
  ArrowRight,
  Loader2,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Props {
  orders: any[];
  loading: boolean;
  page: number;
  totalPages: number;
  selectedOrderNumber?: string;
  setPage: (page: number) => void;
  onSelectOrder: (orderNumber: string) => void;
  statusConfig: typeof statusConfig;
}

export default function OrdersTable({
  orders,
  loading,
  page,
  totalPages,
  selectedOrderNumber,
  setPage,
  onSelectOrder,
  statusConfig,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className={`${selectedOrderNumber ? "lg:col-span-7" : "lg:col-span-12"} transition-all duration-500`}
    >
      <div className="bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-dark-surface dark:to-dark border-b border-gray-200 dark:border-gray-800">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Order Details
                </th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">
                  Customer
                </th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-4 py-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.tr
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={5} className="text-center py-16">
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                          <Loader2 className="h-12 w-12 animate-spin text-primary" />
                          <div className="absolute inset-0 h-12 w-12 animate-ping rounded-full bg-primary/20" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Loading orders...
                        </p>
                      </div>
                    </td>
                  </motion.tr>
                ) : orders.length === 0 ? (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={5} className="text-center py-16">
                      <div className="flex flex-col items-center gap-4">
                        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full">
                          <Package className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400 font-medium">
                            No orders found
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                            Try adjusting your filters
                          </p>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  orders.map((order, index) => {
                    const cfg = statusConfig[order.status] || {
                      icon: Package,
                      color: "text-gray-500 dark:text-gray-400",
                      bg: "bg-gray-100 dark:bg-gray-800",
                      gradient: "from-gray-500/20 to-gray-500/0",
                    };
                    const Icon = cfg.icon;
                    const isSelected =
                      selectedOrderNumber === order.orderNumber;

                    return (
                      <motion.tr
                        key={order._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        className={`
                          group cursor-pointer transition-all duration-200
                          ${
                            isSelected
                              ? "bg-gradient-to-r " +
                                cfg.gradient +
                                " dark:bg-primary/5"
                              : "hover:bg-gray-50 dark:hover:bg-dark-surface/50"
                          }
                        `}
                        onClick={() => onSelectOrder(order.orderNumber)}
                      >
                        {/* ... rest of the row exactly as in original ... */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`p-2 ${cfg.bg} rounded-lg transition-transform group-hover:scale-110`}
                            >
                              <Icon className={`w-4 h-4 ${cfg.color}`} />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 dark:text-white">
                                {order.orderNumber}
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <Calendar className="w-3 h-3 text-gray-400" />
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(order.createdAt).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary to-primaryDark rounded-full flex items-center justify-center text-white text-xs font-semibold">
                              {order.userId?.firstName?.[0]}
                              {order.userId?.lastName?.[0]}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white text-sm">
                                {order.userId?.firstName}{" "}
                                {order.userId?.lastName}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                <Mail className="w-3 h-3" />
                                {order.userId?.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color} border border-current/20`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span className="capitalize">
                              {order.status.replace("_", " ")}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="font-bold text-gray-900 dark:text-white text-base">
                            ₦{order.total.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {order.items?.length || 0}{" "}
                            {order.items?.length === 1 ? "item" : "items"}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <ArrowRight
                            className={`w-5 h-5 transition-all ${isSelected ? "text-primary translate-x-1" : "text-gray-400 group-hover:translate-x-1 group-hover:text-primary"}`}
                          />
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-dark-surface"
          >
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-elevated border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-surface transition-all shadow-sm hover:shadow"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Previous</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Page{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {page}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {totalPages}
                </span>
              </span>
            </div>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-elevated border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-surface transition-all shadow-sm hover:shadow"
            >
              <span className="text-sm font-medium">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
