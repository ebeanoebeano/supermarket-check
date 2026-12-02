"use client";

import { motion } from "framer-motion";
import { MessageSquare, Package, RefreshCw, CreditCard, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Navbar from "@/app/components/Homepage/Navbar";
import Footer from "@/app/components/Homepage/Footer";

const faqs = [
  {
    category: "Orders & Shipping",
    icon: Package,
    items: [
      {
        q: "How long does delivery take?",
        a: "Standard delivery within Lagos takes 1–2 business days. Nationwide delivery takes 3–5 business days. Express same-day delivery is available for select Lagos locations.",
      },
      {
        q: "How do I track my order?",
        a: "Once your order ships, you will receive an email with a tracking number. You can also track your order at any time from the My Orders section of your dashboard.",
      },
      {
        q: "Do you deliver outside Nigeria?",
        a: "Currently, we only deliver within Nigeria. We are working on expanding our delivery reach. Sign up to our newsletter to be notified when international shipping becomes available.",
      },
    ],
  },
  {
    category: "Returns & Refunds",
    icon: RefreshCw,
    items: [
      {
        q: "What is your return policy?",
        a: "We accept returns within 7 days of delivery for unopened, unused products in original packaging. Please contact our support team to initiate a return.",
      },
      {
        q: "How long do refunds take?",
        a: "Approved refunds are processed within 5–7 business days back to your original payment method.",
      },
      {
        q: "Can I return a product I have opened?",
        a: "For hygiene reasons, opened beauty products cannot be returned unless they are defective or you received the wrong item.",
      },
    ],
  },
  {
    category: "Payments",
    icon: CreditCard,
    items: [
      {
        q: "What payment methods do you accept?",
        a: "We accept card payments (Visa, Mastercard), bank transfers, and USSD via our secure Monnify payment gateway.",
      },
      {
        q: "Is my payment information secure?",
        a: "Yes. All payments are processed through Monnify, a PCI DSS compliant payment provider. We never store your card details.",
      },
    ],
  },
  {
    category: "Products",
    icon: MessageSquare,
    items: [
      {
        q: "Are your products authentic?",
        a: "Absolutely. We source all products directly from authorised distributors and brand partners. Every item is 100% genuine.",
      },
      {
        q: "How do I know which product is right for my skin type?",
        a: "Each product listing includes detailed descriptions, ingredients, and skin type recommendations. You can also open a support ticket and our beauty advisors will help guide you.",
      },
    ],
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 dark:border-dark-elevated last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="font-medium text-gray-900 dark:text-white pr-4">{q}</span>
        {open ? (
          <ChevronUp className="h-5 w-5 text-primary flex-shrink-0" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-400 flex-shrink-0" />
        )}
      </button>
      {open && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="text-gray-600 dark:text-gray-400 pb-4 text-sm leading-relaxed"
        >
          {a}
        </motion.p>
      )}
    </div>
  );
}

export default function HelpPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white dark:bg-dark">
        {/* Hero */}
        <div className="bg-gradient-to-r from-primary to-primaryDark py-16 px-4 text-white text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">How Can We Help?</h1>
            <p className="text-xl opacity-90 max-w-xl mx-auto mb-8">
              Find answers to frequently asked questions or get in touch with our team.
            </p>
            <Link
              href="/dashboard/ticket"
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accentDark text-white rounded-xl font-semibold transition-all"
            >
              <MessageSquare size={18} />
              Open a Support Ticket
            </Link>
          </motion.div>
        </div>

        {/* FAQs */}
        <div className="max-w-4xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-10 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-8">
            {faqs.map((section, i) => (
              <motion.div
                key={section.category}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-secondary dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-elevated p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary/10 dark:bg-primary/20 rounded-lg">
                    <section.icon className="h-5 w-5 text-primary dark:text-primaryLight" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                    {section.category}
                  </h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-dark-elevated">
                  {section.items.map((item) => (
                    <FaqItem key={item.q} q={item.q} a={item.a} />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Still need help */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 text-center p-8 bg-gradient-to-br from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20 rounded-2xl border border-primary/20"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
              Still need help?
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Our beauty advisors are available Monday–Saturday, 9am–6pm WAT.
            </p>
            <Link
              href="/dashboard/ticket"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/30 transition-all group"
            >
              Contact Support
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
}
