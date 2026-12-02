/* eslint-disable @typescript-eslint/no-explicit-any */

import { statusConfig } from "@/app/admin/orders/page"; // ← you can move this to shared folder later
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Package,
  Truck,
  CreditCard,
  MapPin,
  Calendar,
  RotateCcw,
  Download,
  HelpCircle,
  Clock,
} from "lucide-react";

interface Props {
  selectedOrder: any | null;
  detailsLoading: boolean;
  clearSelected: () => void;
  statusConfig: typeof statusConfig;
}

export default function OrderDetailsPanel({
  selectedOrder,
  clearSelected,
  statusConfig,
}: Props) {
  if (!selectedOrder) return null;

  const status = selectedOrder.status;
  const cfg = statusConfig[status] || {
    icon: Clock,
    color: "text-gray-600",
    bg: "bg-gray-100",
  };
  const StatusIcon = cfg.icon;

  // Example — you can compute this from order data if available
  const estimatedDelivery = selectedOrder.estimatedDelivery
    ? new Date(selectedOrder.estimatedDelivery).toLocaleDateString("en-NG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Not available";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={selectedOrder.orderNumber}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 50 }}
        transition={{ duration: 0.4 }}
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
              <StatusIcon className="w-5 h-5" />
              <span className="font-semibold capitalize text-sm">
                {status.replace("_", " ")}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-8">
            {/* Order Status Summary – user friendly */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" />
                Order Status
              </h3>

              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700">
                <div className={`p-3 rounded-full ${cfg.bg} ${cfg.color}`}>
                  <StatusIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium capitalize">
                    {status.replace("_", " ")}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {status === "delivered"
                      ? "Delivered"
                      : status === "shipped"
                        ? "On its way"
                        : status === "processing" || status === "confirmed"
                          ? "Being prepared"
                          : "Awaiting confirmation"}
                  </p>
                </div>
              </div>

              {status !== "delivered" && status !== "cancelled" && (
                <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Estimated delivery:{" "}
                  <span className="font-medium">{estimatedDelivery}</span>
                </div>
              )}
            </div>

            {/* Order Items */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Items ({selectedOrder.items?.length || 0})
              </h3>

              <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                {selectedOrder.items?.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex gap-4 p-3 rounded-xl bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700"
                  >
                    {/* Product image placeholder */}
                    <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0" />

                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {item.name || item.product?.name}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Qty: {item.quantity} × ₦{item.price?.toLocaleString()}
                      </p>
                    </div>
                    <p className="font-medium text-right">
                      ₦{(item.quantity * item.price)?.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping & Payment */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Shipping Address
                </h3>
                <div className="text-sm space-y-1">
                  <p>{selectedOrder.shippingAddress?.fullName}</p>
                  <p>{selectedOrder.shippingAddress?.street}</p>
                  <p>
                    {selectedOrder.shippingAddress?.city},{" "}
                    {selectedOrder.shippingAddress?.state}
                  </p>
                  <p>{selectedOrder.shippingAddress?.phone}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Payment
                </h3>
                <div className="text-sm space-y-1">
                  <p>
                    <span className="font-medium">Total:</span> ₦
                    {selectedOrder.total?.toLocaleString()}
                  </p>
                  <p>
                    Paid via{" "}
                    <span className="capitalize">
                      {selectedOrder.payment?.method || "Monnify"}
                    </span>
                  </p>
                  <p
                    className={
                      selectedOrder.payment?.status === "paid"
                        ? "text-green-600"
                        : "text-amber-600"
                    }
                  >
                    {selectedOrder.payment?.status === "paid"
                      ? "Payment Successful"
                      : "Payment Pending"}
                  </p>
                </div>
              </div>
            </div>

            {/* User Actions */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-medium transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reorder
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Invoice
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-medium transition-colors sm:col-span-1 col-span-2"
                >
                  <HelpCircle className="w-4 h-4" />
                  Need Help?
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
