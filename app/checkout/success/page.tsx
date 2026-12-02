"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CircleCheck as CheckCircle2, ShoppingBag, Hop as Home, Loader as Loader2, Circle as XCircle } from "lucide-react";
import Link from "next/link";
import Navbar from "@/app/components/Homepage/Navbar";

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const ref = searchParams.get("ref");

  const [status, setStatus] = useState<"loading" | "paid" | "pending" | "failed">("loading");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    if (!ref) {
      router.replace("/");
      return;
    }

    const verify = async () => {
      try {
        const res = await fetch(`/api/payments/${ref}`);
        if (!res.ok) throw new Error("Failed to verify");
        const data = await res.json();
        setOrderNumber(data.orderNumber || null);
        if (data.paymentStatus === "paid") {
          setStatus("paid");
        } else if (data.paymentStatus === "failed") {
          setStatus("failed");
        } else {
          setStatus("pending");
        }
      } catch {
        setStatus("pending");
      }
    };

    verify();
  }, [ref, router]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-secondary via-white to-secondary dark:from-dark dark:via-dark-surface dark:to-dark flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-dark-surface rounded-3xl shadow-2xl border border-gray-100 dark:border-dark-elevated p-8 md:p-12 max-w-lg w-full text-center"
        >
          {status === "loading" && (
            <>
              <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Verifying your payment...
              </h1>
              <p className="text-gray-500 dark:text-gray-400">
                Please wait while we confirm your order.
              </p>
            </>
          )}

          {status === "paid" && (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30"
              >
                <CheckCircle2 className="h-12 w-12 text-white" />
              </motion.div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Order Confirmed!
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Thank you for shopping with JOVIT.
              </p>
              {orderNumber && (
                <p className="text-sm font-semibold text-primary bg-primary/10 px-4 py-2 rounded-xl inline-block mb-6">
                  Order #{orderNumber}
                </p>
              )}
              <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">
                You will receive a confirmation email shortly. Your beauty products are on their way!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/dashboard/orders"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/30 transition-all"
                >
                  <ShoppingBag size={18} />
                  View My Orders
                </Link>
                <Link
                  href="/"
                  className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-200 dark:border-dark-elevated text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:border-primary hover:text-primary transition-all"
                >
                  <Home size={18} />
                  Continue Shopping
                </Link>
              </div>
            </>
          )}

          {status === "pending" && (
            <>
              <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-500/30">
                <ShoppingBag className="h-12 w-12 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Payment Processing
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your payment is being processed. We will send you a confirmation once it clears.
              </p>
              {orderNumber && (
                <p className="text-sm font-semibold text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-xl inline-block mb-6">
                  Order #{orderNumber}
                </p>
              )}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/dashboard/orders"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  <ShoppingBag size={18} />
                  Track My Order
                </Link>
                <Link
                  href="/"
                  className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-200 dark:border-dark-elevated text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:border-primary hover:text-primary transition-all"
                >
                  <Home size={18} />
                  Go Home
                </Link>
              </div>
            </>
          )}

          {status === "failed" && (
            <>
              <div className="w-24 h-24 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-500/30">
                <XCircle className="h-12 w-12 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Payment Failed
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                We could not process your payment. Please try again or contact our support team.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/checkout"
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Try Again
                </Link>
                <Link
                  href="/dashboard/ticket"
                  className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-200 dark:border-dark-elevated text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:border-primary hover:text-primary transition-all"
                >
                  Contact Support
                </Link>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </>
  );
}
