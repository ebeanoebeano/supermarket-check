// app/components/CartDrawer.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface CartItem {
  product: string; // _id
  nameAtAdd: string;
  imageAtAdd: string;
  priceAtAdd: number;
  quantity: number;
  variantNameAtAdd?: string;
  // add more fields if needed
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  loading?: boolean;
  onRemoveItem?: (productId: any, variantId: any) => Promise<void>;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  loading = false,
  onRemoveItem,
}: CartDrawerProps) {
  const [removingItem, setRemovingItem] = useState<any>(null);
  const subtotal = items.reduce(
    (sum, item) => sum + item.priceAtAdd * item.quantity,
    0,
  );

  const handleRemoveItem = async (productId: string, variantId?: string) => {
    if (!onRemoveItem) return;

    console.log("Removing from drawer:", { productId, variantId });

    setRemovingItem(`${productId}-${variantId || ""}`);
    try {
      await onRemoveItem(productId, variantId);
    } catch (error) {
      console.error("Failed to remove item:", error);
      // You could show a toast notification here
    } finally {
      setRemovingItem(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 180 }}
            className="fixed top-0 right-0 bottom-0 w-[93vw] md:w-[28rem] bg-white dark:bg-gray-900 z-50 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Your Cart
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  ({items.length})
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {loading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag className="h-16 w-16 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Your cart is empty
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-6">
                    {`Looks like you haven't added anything yet.`}
                  </p>
                  <button
                    onClick={onClose}
                    className="px-6 py-3 bg-primary text-white rounded-full hover:bg-primary/90 transition"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item: any) => {
                  const itemProductId = item.product?._id || item.product;
                  const itemVariantId = item.variant?._id || item.variant;
                  const itemKey = `${itemProductId}-${itemVariantId || ""}`;
                  const isRemoving = removingItem === itemKey;

                  return (
                    <div
                      key={itemKey}
                      className={`flex gap-4 pb-4 border-b border-gray-100 dark:border-gray-800 last:border-b-0 ${
                        isRemoving ? "opacity-50" : ""
                      }`}
                    >
                      {/* Image */}
                      <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {item.imageAtAdd ? (
                          <Image
                            src={item.imageAtAdd}
                            alt={item.nameAtAdd}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            No image
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 dark:text-white line-clamp-2">
                          {item.nameAtAdd}
                        </h4>
                        {item.variantNameAtAdd && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                            {item.variantNameAtAdd}
                          </p>
                        )}
                        <div className="mt-2 flex items-center justify-between">
                          <p className="font-semibold text-primary">
                            ₦
                            {(item.priceAtAdd * item.quantity).toLocaleString()}
                          </p>
                          <div className="text-sm text-gray-600 dark:text-gray-300">
                            Qty: {item.quantity}
                          </div>
                        </div>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() =>
                          handleRemoveItem(
                            item.product?._id || item.product,
                            item.variant?._id || item.variant,
                          )
                        }
                        disabled={isRemoving}
                        className={`p-2 self-start transition-colors ${
                          isRemoving
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-gray-400 hover:text-red-500"
                        }`}
                        aria-label={`Remove ${item.nameAtAdd} from cart`}
                      >
                        {isRemoving ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-800 p-5">
                <div className="flex justify-between text-lg font-medium mb-4">
                  <span className="text-gray-900 dark:text-white">
                    Subtotal
                  </span>
                  <span className="text-primary">
                    ₦{subtotal.toLocaleString()}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className=" w-full py-4 bg-gradient-to-r from-primary to-primaryDark text-white font-medium text-center rounded-xl hover:shadow-xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </Link>
                <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-3">
                  Shipping & taxes calculated at checkout
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
