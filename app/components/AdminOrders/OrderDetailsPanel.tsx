/* eslint-disable @typescript-eslint/no-explicit-any */

import { statusConfig } from "@/app/admin/orders/page";
import { motion, AnimatePresence } from "framer-motion";
import { X, RefreshCw } from "lucide-react";

interface Props {
  selectedOrder: any | null;
  detailsLoading: boolean;
  updateOrderStatus: (
    orderNumber: string,
    status: string,
    note?: string,
  ) => Promise<boolean>;
  clearSelected: () => void;
  canChangeTo: (current: string) => string[];
  statusConfig: typeof statusConfig;
}

export default function OrderDetailsPanel({
  selectedOrder,
  detailsLoading,
  updateOrderStatus,
  clearSelected,
  canChangeTo,
  statusConfig,
}: Props) {
  if (!selectedOrder) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={selectedOrder.orderNumber}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 50 }}
        transition={{ duration: 0.5 }}
        className="lg:col-span-5 h-fit"
      >
        <div className="bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-lg sticky top-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-primaryDark p-6 text-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm opacity-90 mb-1">Order Number</p>
                <h2 className="text-2xl font-bold">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                onClick={clearSelected}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              {(() => {
                const cfg = statusConfig[selectedOrder.status];
                const Icon = cfg.icon;
                return (
                  <>
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold capitalize text-sm">
                      {selectedOrder.status.replace("_", " ")}
                    </span>
                  </>
                );
              })()}
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Quick Actions */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Quick Actions
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "processing",
                  "confirmed",
                  "shipped",
                  "delivered",
                  "cancelled",
                ].map((s) => {
                  const cfg = statusConfig[s];
                  const Icon = cfg.icon;
                  const isDisabled =
                    detailsLoading ||
                    (s === "cancelled"
                      ? false
                      : !canChangeTo(selectedOrder.status).includes(s));

                  return (
                    <motion.button
                      key={s}
                      whileHover={!isDisabled ? { scale: 1.02 } : {}}
                      whileTap={!isDisabled ? { scale: 0.98 } : {}}
                      onClick={() =>
                        updateOrderStatus(
                          selectedOrder.orderNumber,
                          s,
                          `Admin changed to ${s}`,
                        )
                      }
                      disabled={isDisabled}
                      className={`
                        flex items-center gap-2 px-3 py-2.5 text-sm rounded-xl transition-all font-medium
                        ${
                          s === "cancelled"
                            ? "bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/40"
                            : `${cfg.bg} hover:${cfg.bg.replace("/10", "/20")} ${cfg.color} border border-current/20`
                        }
                        disabled:opacity-40 disabled:cursor-not-allowed
                      `}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="capitalize truncate">{s}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* ... rest of the panel (Customer Info, Payment & Total, Shipping Address, Order Items) remains exactly the same ... */}
            {/* You can copy-paste the remaining JSX from the original component here */}
            {/* I've omitted it here for brevity — just move the corresponding <div> blocks */}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
