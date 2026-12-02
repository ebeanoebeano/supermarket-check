// components/ConfirmationModal.tsx
"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "danger" | "warning";
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const variantStyles = {
    default: {
      icon: <Check className="text-primary" size={24} />,
      bg: "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent",
      confirmBtn:
        "bg-gradient-to-r from-primary to-primaryDark text-white hover:shadow-lg",
    },
    danger: {
      icon: <AlertTriangle className="text-red-600" size={24} />,
      bg: "bg-gradient-to-r from-red-50 to-red-100",
      confirmBtn:
        "bg-gradient-to-r from-red-600 to-red-700 text-white hover:shadow-lg",
    },
    warning: {
      icon: <AlertTriangle className="text-amber-600" size={24} />,
      bg: "bg-gradient-to-r from-amber-50 to-amber-100",
      confirmBtn:
        "bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:shadow-lg",
    },
  };

  const styles = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
      >
        <div className={`p-6 border-b border-gray-200 ${styles.bg}`}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/80 flex items-center justify-center shadow-sm">
              {styles.icon}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-600 mt-1">{message}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <p className="text-gray-700">{message}</p>
        </div>

        <div className="flex justify-end gap-3 p-6 bg-gray-50 border-t border-gray-200">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClose}
            className="px-5 py-2.5 text-gray-700 hover:text-gray-900 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            {cancelText}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-5 py-2.5 rounded-lg font-medium transition-all ${styles.confirmBtn}`}
          >
            {confirmText}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
