"use client";

import { motion } from "framer-motion";
import Navbar from "@/app/components/Homepage/Navbar";
import Footer from "@/app/components/Homepage/Footer";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing and using the JOVIT website and services, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.",
  },
  {
    title: "2. Use of the Website",
    content:
      "You agree to use our website only for lawful purposes and in a manner that does not infringe the rights of others or restrict their use and enjoyment of the website. You must not misuse our website by introducing viruses, trojans, or other harmful material.",
  },
  {
    title: "3. Account Registration",
    content:
      "To make a purchase, you may need to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorised use.",
  },
  {
    title: "4. Product Information",
    content:
      "We strive to ensure that all product descriptions and information on our website are accurate. However, we do not warrant that product descriptions or other content is entirely accurate, complete, or current. Products are subject to availability.",
  },
  {
    title: "5. Pricing and Payment",
    content:
      "All prices are listed in Nigerian Naira (₦) and are inclusive of applicable taxes unless stated otherwise. We reserve the right to change prices at any time without notice. Payment must be made in full before order dispatch.",
  },
  {
    title: "6. Delivery",
    content:
      "Delivery times are estimates and may vary. JOVIT is not responsible for delays caused by third-party couriers or circumstances beyond our control. Please review our full Shipping Policy for details.",
  },
  {
    title: "7. Returns and Refunds",
    content:
      "Our return and refund policy allows returns within 7 days of delivery for eligible unopened products. Please review our Returns Policy for full details on eligibility and the return process.",
  },
  {
    title: "8. Intellectual Property",
    content:
      "All content on this website, including text, images, logos, and graphics, is the property of JOVIT or its content suppliers and is protected by applicable intellectual property laws. You may not reproduce or distribute any content without our written permission.",
  },
  {
    title: "9. Limitation of Liability",
    content:
      "To the fullest extent permitted by law, JOVIT shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our website or products. Our total liability to you shall not exceed the amount you paid for the relevant purchase.",
  },
  {
    title: "10. Governing Law",
    content:
      "These Terms of Service are governed by the laws of the Federal Republic of Nigeria. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the Nigerian courts.",
  },
  {
    title: "11. Changes to Terms",
    content:
      "We reserve the right to modify these Terms of Service at any time. Changes will be effective immediately upon posting to the website. Your continued use of our website after changes constitutes your acceptance of the revised terms.",
  },
  {
    title: "12. Contact",
    content:
      "If you have any questions about these Terms of Service, please contact us through our Help Centre or open a support ticket.",
  },
];

export default function TermsPage() {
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
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Terms of Service</h1>
            <p className="text-white/80 max-w-xl mx-auto">
              Last updated: {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </motion.div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-16 space-y-8">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-gray-600 dark:text-gray-400 leading-relaxed"
          >
            Welcome to JOVIT. Please read these Terms of Service carefully before using
            our website or placing an order. These terms apply to all users of the site.
          </motion.p>

          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-secondary dark:bg-dark-surface rounded-2xl p-6 border border-gray-100 dark:border-dark-elevated"
            >
              <h2 className="font-bold text-gray-900 dark:text-white mb-3">{section.title}</h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
