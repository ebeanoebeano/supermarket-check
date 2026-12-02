/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ArrowRight,
  Loader2,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";

interface Props {
  payments: any[];
  loading: boolean;
  page: number;
  totalPages: number;
  selectedTxRef?: string;
  onSelectPayment: (txRef: string) => void;
  setPage: (page: number) => void;
  statusConfig: Record<
    string,
    { icon: any; color: string; bg: string; label: string }
  >;
}

export default function PaymentsTable({
  payments,
  loading,
  page,
  totalPages,
  selectedTxRef,
  onSelectPayment,
  setPage,
  statusConfig,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className={`${selectedTxRef ? "lg:col-span-7" : "lg:col-span-12"} transition-all duration-500`}
    >
      <div className="bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-dark-surface dark:to-dark border-b border-gray-200 dark:border-gray-800">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Transaction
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
                          Loading payments...
                        </p>
                      </div>
                    </td>
                  </motion.tr>
                ) : payments.length === 0 ? (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={5} className="text-center py-16">
                      <div className="flex flex-col items-center gap-4">
                        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full">
                          <CreditCard className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-gray-400 font-medium">
                            No payments found
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                            Try adjusting your filters
                          </p>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ) : (
                  payments.map((payment, index) => {
                    const cfg = statusConfig[payment.payment?.status] || {
                      icon: Clock,
                      color: "text-gray-500 dark:text-gray-400",
                      bg: "bg-gray-100 dark:bg-gray-800",
                      label: payment.payment?.status || "Unknown",
                    };
                    const Icon = cfg.icon;
                    const isSelected = selectedTxRef === payment.transactionRef;

                    return (
                      <motion.tr
                        key={payment._id || payment.transactionRef}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        className={`
                          group cursor-pointer transition-all duration-200
                          ${isSelected ? "bg-gray-50 dark:bg-gray-800/30" : "hover:bg-gray-50 dark:hover:bg-dark-surface/50"}
                        `}
                        onClick={() => onSelectPayment(payment.transactionRef)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900 dark:text-white">
                            {payment.transactionRef}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(payment.createdAt).toLocaleString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary to-primaryDark rounded-full flex items-center justify-center text-white text-xs font-semibold">
                              {payment.userId?.firstName?.[0]}
                              {payment.userId?.lastName?.[0]}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {payment.userId?.firstName}{" "}
                                {payment.userId?.lastName}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {payment.userId?.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color} border border-current/20`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="font-bold text-gray-900 dark:text-white text-base">
                            ₦{payment.total.toLocaleString()}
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
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-dark-surface">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-elevated border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-surface"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-dark-elevated border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-40 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-surface"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
