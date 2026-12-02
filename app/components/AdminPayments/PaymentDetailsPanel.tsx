/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Mail, Clock } from "lucide-react";

interface Props {
  selectedPayment: any | null;
  detailsLoading: boolean;
  clearSelected: () => void;
  statusConfig: Record<
    string,
    { icon: any; color: string; bg: string; label: string }
  >;
}

export default function PaymentDetailsPanel({
  selectedPayment,
  clearSelected,
  statusConfig,
}: Props) {
  if (!selectedPayment) return null;

  const cfg = statusConfig[selectedPayment.payment?.status] || {
    icon: Clock,
    color: "text-gray-500",
    bg: "bg-gray-100",
    label: "Unknown",
  };
  const Icon = cfg.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 50 }}
        className="lg:col-span-5 h-fit"
      >
        <div className="bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg sticky top-6 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-primaryDark p-6 text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm opacity-90">Transaction Ref</p>
                <h2 className="text-2xl font-bold mt-1">
                  {selectedPayment.transactionRef}
                </h2>
              </div>
              <button
                onClick={clearSelected}
                className="p-2 hover:bg-white/20 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <Icon className="w-5 h-5" />
              <span className="font-semibold">{cfg.label}</span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-dark-surface p-4 rounded-xl">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Amount
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₦{selectedPayment.amount.toLocaleString()}
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-dark-surface p-4 rounded-xl">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Order #
                </div>
                <div className="text-lg font-medium text-gray-900 dark:text-white">
                  {selectedPayment.orderNumber}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Transaction Info
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Date:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(selectedPayment.date).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Method:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {selectedPayment.payment?.method || "—"}
                  </span>
                </div>
                {selectedPayment.payment?.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Gateway ID:
                    </span>
                    <span className="text-gray-900 dark:text-white font-mono text-xs">
                      {selectedPayment.payment.transactionId}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <Mail className="w-4 h-4" /> Customer
              </h3>
              <div className="bg-gray-50 dark:bg-dark-surface p-4 rounded-xl">
                <p className="font-medium">
                  {selectedPayment.customer?.firstName}{" "}
                  {selectedPayment.customer?.lastName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedPayment.customer?.email}
                </p>
              </div>
            </div>

            {/* Add refund button / capture button / timeline later */}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
