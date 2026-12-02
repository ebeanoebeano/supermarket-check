// app/payment/[amount]/page.tsx
"use client";

import Navbar from "@/app/components/Homepage/Navbar";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  User,
  CreditCard,
  Banknote,
  MessageCircle,
  Copy,
  CheckCheck,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

export default function PaymentPage() {
  const { slug } = useParams<{ slug: string }>();
  console.log(slug);

  const [copiedField, setCopiedField] = useState<string | null>(null);

  const hotelBankDetails = {
    bankName: "Moniepoint MFB",
    accountName: "CHUKSDAVIS COSMETICS",
    accountNumber: "5211831084",
  };

  const whatsappNumber = "2348103958787";
  const message = encodeURIComponent(
    `Hello, I have made a payment. Here is my proof of payment:`,
  );
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${message}`;

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -16 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.15 + i * 0.1,
        duration: 0.5,
        ease: "easeOut" as const,
      },
    }),
  };

  const fields = [
    {
      label: "Bank Name",
      value: hotelBankDetails.bankName,
      icon: Building2,
      key: "bank",
    },
    {
      label: "Account Name",
      value: hotelBankDetails.accountName,
      icon: User,
      key: "name",
    },
    {
      label: "Account Number",
      value: hotelBankDetails.accountNumber,
      icon: CreditCard,
      key: "account",
      copyable: true,
    },
    {
      label: "Amount Due",
      value: `₦${Number(slug).toLocaleString()}`,
      icon: Banknote,
      key: "amount",
      highlight: true,
    },
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-dark p-4 sm:p-6 lg:p-8">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/10 dark:bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-primaryLight/10 dark:bg-primaryLight/5 blur-3xl" />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative w-full max-w-md"
        >
          {/* Card */}
          <div className="bg-white dark:bg-dark-surface rounded-3xl shadow-2xl shadow-black/10 dark:shadow-black/40 overflow-hidden border border-gray-100 dark:border-white/5">
            {/* Card Header */}
            <div className="bg-gradient-to-br from-primary to-primaryDark px-6 py-3 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white translate-x-1/3 -translate-y-1/3" />
                <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white -translate-x-1/3 translate-y-1/3" />
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5, ease: "easeOut" }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/30">
                  <Banknote className="w-7 h-7 text-white" />
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                  Payment Details
                </h1>
                <p className="text-white/70 text-sm mt-1 font-medium">
                  Complete your bank transfer below
                </p>
              </motion.div>
            </div>

            {/* Card Body */}
            <div className="px-6 py-3 space-y-3">
              {fields.map((field, i) => {
                const Icon = field.icon;
                return (
                  <motion.div
                    key={field.key}
                    custom={i}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${
                      field.highlight
                        ? "bg-primary/5 dark:bg-primary/10 border-primary/20 dark:border-primary/30"
                        : "bg-gray-50 dark:bg-dark-elevated border-gray-100 dark:border-white/5"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        field.highlight
                          ? "bg-primary/15 dark:bg-primary/20"
                          : "bg-white dark:bg-dark-surface shadow-sm"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          field.highlight
                            ? "text-primary dark:text-primaryLight"
                            : "text-gray-500 dark:text-gray-400"
                        }`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-0.5">
                        {field.label}
                      </p>
                      <p
                        className={`font-semibold truncate ${
                          field.highlight
                            ? "text-primary dark:text-primaryLight text-lg"
                            : "text-gray-800 dark:text-gray-100"
                        }`}
                      >
                        {field.value}
                      </p>
                    </div>

                    {field.copyable && (
                      <button
                        onClick={() => copyToClipboard(field.value, field.key)}
                        className="flex-shrink-0 w-9 h-9 rounded-xl bg-white dark:bg-dark-surface shadow-sm border border-gray-100 dark:border-white/10 flex items-center justify-center text-gray-400 hover:text-primary dark:hover:text-primaryLight hover:border-primary/30 transition-all duration-200 active:scale-95"
                        title="Copy to clipboard"
                      >
                        <motion.div
                          key={copiedField === field.key ? "check" : "copy"}
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.15 }}
                        >
                          {copiedField === field.key ? (
                            <CheckCheck className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </motion.div>
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Divider */}
            <div className="mx-6 border-t border-gray-100 dark:border-white/5" />

            {/* Footer */}
            <div className="px-6 py-6 space-y-4">
              {/* Security note */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="flex items-center gap-2.5 text-xs text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-dark-elevated rounded-xl px-4 py-3"
              >
                <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span>
                  After payment, send your receipt via WhatsApp for confirmation
                </span>
              </motion.div>

              {/* WhatsApp Button */}
              <motion.a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5, ease: "easeOut" }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center justify-center gap-3 w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-green-500/25 transition-colors duration-200"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Send Proof of Payment</span>
              </motion.a>
            </div>
          </div>

          {/* Bottom label */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="text-center text-xs text-gray-400 dark:text-gray-600 mt-4"
          >
            Need help?{" "}
            <a
              href={whatsappLink}
              className="text-primary dark:text-primaryLight hover:underline font-medium"
            >
              Contact us on WhatsApp
            </a>
          </motion.p>
        </motion.div>
      </div>
    </>
  );
}
