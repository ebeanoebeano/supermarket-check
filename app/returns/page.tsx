"use client";

import { motion } from "framer-motion";
import { RefreshCw, CircleCheck as CheckCircle2, Circle as XCircle, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";
import Navbar from "@/app/components/Homepage/Navbar";
import Footer from "@/app/components/Homepage/Footer";

const eligible = [
  "Unopened and unused products in original packaging",
  "Products with manufacturing defects",
  "Wrong items delivered",
  "Damaged items on arrival (must be reported within 24 hours of delivery)",
];

const notEligible = [
  "Opened or used beauty products (for hygiene reasons)",
  "Items returned after 7 days from delivery date",
  "Products not purchased from JOVIT",
  "Items damaged due to misuse or mishandling by the customer",
  "Gift cards and promotional items",
];

const steps = [
  {
    step: "01",
    title: "Contact Support",
    desc: "Open a support ticket within 7 days of delivery. Describe the issue and attach photos if the item is damaged.",
  },
  {
    step: "02",
    title: "Get Approval",
    desc: "Our team will review your request within 1–2 business days and send return instructions if approved.",
  },
  {
    step: "03",
    title: "Ship the Item",
    desc: "Pack the item securely in its original packaging and ship it to the address provided by our support team.",
  },
  {
    step: "04",
    title: "Receive Refund",
    desc: "Once we receive and inspect the item, your refund will be processed within 5–7 business days.",
  },
];

export default function ReturnsPage() {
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
            <RefreshCw className="h-14 w-14 mx-auto mb-4 text-accent" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Returns & Refunds</h1>
            <p className="text-xl opacity-90 max-w-xl mx-auto">
              Your satisfaction is our priority. Here is everything you need to know about our return process.
            </p>
          </motion.div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-16 space-y-16">
          {/* Policy summary */}
          <section className="text-center">
            <div className="inline-block bg-accent/10 dark:bg-accent/20 text-accent font-bold px-6 py-3 rounded-full text-lg mb-4">
              7-Day Return Window
            </div>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              We accept returns within <strong>7 days</strong> of the delivery date for eligible items. Please
              review the conditions below before initiating a return.
            </p>
          </section>

          {/* Eligible / Not eligible */}
          <section className="grid md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-6 border border-green-200 dark:border-green-800"
            >
              <h2 className="font-bold text-lg text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" /> Eligible for Return
              </h2>
              <ul className="space-y-3">
                {eligible.map((item) => (
                  <li key={item} className="text-sm text-green-700 dark:text-green-400 flex items-start gap-2">
                    <span className="text-green-500 font-bold flex-shrink-0">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-6 border border-red-200 dark:border-red-800"
            >
              <h2 className="font-bold text-lg text-red-800 dark:text-red-300 mb-4 flex items-center gap-2">
                <XCircle className="h-5 w-5" /> Not Eligible for Return
              </h2>
              <ul className="space-y-3">
                {notEligible.map((item) => (
                  <li key={item} className="text-sm text-red-700 dark:text-red-400 flex items-start gap-2">
                    <span className="text-red-500 font-bold flex-shrink-0">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </section>

          {/* Process */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              How to Return an Item
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {steps.map((s, i) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4 p-5 bg-secondary dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-elevated"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary to-primaryDark rounded-xl flex items-center justify-center text-white font-bold text-lg">
                    {s.step}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-1">{s.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Refund timeline */}
          <section className="bg-primary/5 dark:bg-primary/10 rounded-2xl p-6 border border-primary/20">
            <div className="flex items-start gap-3">
              <Clock className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">Refund Timeline</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Once your returned item is received and inspected, we will notify you via email. Approved
                  refunds are processed within <strong>5–7 business days</strong> back to your original payment method.
                  Bank transfer refunds may take an additional 2–3 business days to reflect in your account.
                </p>
              </div>
            </div>
          </section>

          {/* CTA */}
          <div className="text-center">
            <Link
              href="/dashboard/ticket"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-primary/30 transition-all group"
            >
              Start a Return Request
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
