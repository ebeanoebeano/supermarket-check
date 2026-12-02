"use client";

import { motion } from "framer-motion";
import Navbar from "@/app/components/Homepage/Navbar";
import Footer from "@/app/components/Homepage/Footer";

const sections = [
  {
    title: "1. Information We Collect",
    content:
      "We collect information you provide directly to us, such as your name, email address, phone number, delivery address, and payment information when you create an account or place an order. We also collect usage data including browsing behaviour, pages visited, and device information through cookies and similar technologies.",
  },
  {
    title: "2. How We Use Your Information",
    content:
      "We use the information we collect to process and fulfil your orders, send order confirmations and shipping updates, communicate with you about your account, personalise your shopping experience, improve our website and services, comply with legal obligations, and send marketing communications (with your consent).",
  },
  {
    title: "3. Information Sharing",
    content:
      "We do not sell, trade, or rent your personal information to third parties. We may share information with trusted service providers who assist us in operating our website and conducting our business, including payment processors, delivery partners, and email service providers, under strict confidentiality agreements.",
  },
  {
    title: "4. Payment Security",
    content:
      "All payment transactions are processed through Monnify, a PCI DSS compliant payment gateway. We do not store your card details on our servers. Your financial information is encrypted and handled securely in accordance with industry standards.",
  },
  {
    title: "5. Cookies",
    content:
      "We use cookies and similar tracking technologies to improve your browsing experience, remember your preferences, and analyse website traffic. You can control cookie settings through your browser settings. Note that disabling certain cookies may affect the functionality of our website.",
  },
  {
    title: "6. Data Retention",
    content:
      "We retain your personal information for as long as necessary to provide our services, comply with legal obligations, resolve disputes, and enforce our agreements. You may request deletion of your account and associated data at any time.",
  },
  {
    title: "7. Your Rights",
    content:
      "You have the right to access, correct, or delete your personal information. You may also object to or restrict certain processing of your data, and the right to data portability. To exercise these rights, please contact us through our support centre.",
  },
  {
    title: "8. Third-Party Links",
    content:
      "Our website may contain links to third-party websites. We are not responsible for the privacy practices of those websites. We encourage you to review the privacy policies of any third-party sites you visit.",
  },
  {
    title: "9. Children's Privacy",
    content:
      "Our services are not directed to individuals under the age of 13. We do not knowingly collect personal information from children. If you believe we have inadvertently collected information from a child, please contact us immediately.",
  },
  {
    title: "10. Changes to This Policy",
    content:
      "We may update this Privacy Policy from time to time. We will notify you of significant changes by posting a notice on our website or sending you an email. Your continued use of our services after changes take effect constitutes acceptance of the revised policy.",
  },
  {
    title: "11. Contact Us",
    content:
      "If you have any questions, concerns, or requests regarding this Privacy Policy or how we handle your personal information, please contact us through our Help Centre or open a support ticket.",
  },
];

export default function PrivacyPage() {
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
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Privacy Policy</h1>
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
            At JOVIT, we are committed to protecting your privacy and personal information.
            This Privacy Policy explains how we collect, use, and safeguard the information you provide
            when you use our website and services.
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
