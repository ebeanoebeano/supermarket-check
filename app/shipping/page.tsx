"use client";

import { motion } from "framer-motion";
import { Truck, Clock, MapPin, Package, CircleAlert as AlertCircle } from "lucide-react";
import Navbar from "@/app/components/Homepage/Navbar";
import Footer from "@/app/components/Homepage/Footer";

const zones = [
  {
    region: "Lagos Island & Mainland",
    duration: "Same Day / Next Day",
    cost: "₦1,500",
    note: "Orders placed before 12pm qualify for same-day delivery",
  },
  {
    region: "Lagos Suburbs (Lekki, Ajah, Ikorodu)",
    duration: "1 – 2 Business Days",
    cost: "₦2,000",
    note: "",
  },
  {
    region: "South-West (Ogun, Oyo, Osun, Ekiti, Ondo)",
    duration: "2 – 3 Business Days",
    cost: "₦2,500",
    note: "",
  },
  {
    region: "South-South & South-East",
    duration: "3 – 5 Business Days",
    cost: "₦3,000",
    note: "",
  },
  {
    region: "North (Abuja, Kano, Kaduna & others)",
    duration: "4 – 6 Business Days",
    cost: "₦3,500",
    note: "Remote areas may take longer",
  },
];

const steps = [
  { icon: Package, title: "Order Placed", desc: "You complete checkout and receive an order confirmation email." },
  { icon: Clock, title: "Order Processed", desc: "Our team picks, packs, and quality-checks your items within 24 hours." },
  { icon: Truck, title: "Shipped", desc: "Your package is dispatched and you receive a tracking number via email." },
  { icon: MapPin, title: "Delivered", desc: "Your beauty products arrive at your doorstep." },
];

export default function ShippingPage() {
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
            <Truck className="h-14 w-14 mx-auto mb-4 text-accent" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Shipping Information</h1>
            <p className="text-xl opacity-90 max-w-xl mx-auto">
              Fast, reliable delivery of your beauty essentials across Nigeria.
            </p>
          </motion.div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-16 space-y-16">
          {/* How it works */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              How Your Order Gets to You
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {steps.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center p-5 bg-secondary dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-elevated"
                >
                  <div className="w-12 h-12 bg-primary/10 dark:bg-primary/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <step.icon className="h-6 w-6 text-primary dark:text-primaryLight" />
                  </div>
                  <div className="text-xs font-bold text-accent mb-1">Step {i + 1}</div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">{step.title}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Zones table */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
              Delivery Zones & Costs
            </h2>
            <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-dark-elevated shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-primary to-primaryDark text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">Region</th>
                    <th className="px-6 py-4 text-left font-semibold hidden sm:table-cell">Duration</th>
                    <th className="px-6 py-4 text-left font-semibold">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-dark-elevated bg-white dark:bg-dark-surface">
                  {zones.map((zone, i) => (
                    <motion.tr
                      key={zone.region}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-secondary dark:hover:bg-dark-elevated transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 dark:text-white">{zone.region}</div>
                        {zone.note && (
                          <div className="text-xs text-gray-500 mt-0.5">{zone.note}</div>
                        )}
                        <div className="text-xs text-gray-500 sm:hidden mt-1">{zone.duration}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400 hidden sm:table-cell">
                        {zone.duration}
                      </td>
                      <td className="px-6 py-4 font-bold text-primary dark:text-primaryLight">
                        {zone.cost}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Notes */}
          <section className="bg-accent/10 dark:bg-accent/20 rounded-2xl p-6 border border-accent/30">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">Important Notes</h3>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
                  <li>• Free shipping on all orders over ₦20,000.</li>
                  <li>• Delivery times are estimates and may vary during peak periods and public holidays.</li>
                  <li>• We are not responsible for delays caused by incorrect delivery addresses. Please double-check before checkout.</li>
                  <li>• If your order has not arrived within the estimated timeframe, please open a support ticket.</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </>
  );
}
