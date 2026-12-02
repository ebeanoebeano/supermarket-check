/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Loader2 } from "lucide-react";

const modalBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalContentVariants = {
  hidden: { scale: 0.95, opacity: 0, y: 20 },
  visible: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, damping: 25, stiffness: 300 },
  },
  exit: { scale: 0.95, opacity: 0, y: 20 },
};

type Props = {
  deleteUser: any;
  deleteLoading: boolean;
  closeDeleteConfirm: () => void;
  handleConfirmDelete: () => void;
};

export default function UserDeleteConfirmModal({
  deleteUser,
  deleteLoading,
  closeDeleteConfirm,
  handleConfirmDelete,
}: Props) {
  if (!deleteUser) return null;

  return (
    <AnimatePresence>
      <motion.div
        variants={modalBackdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
        onClick={closeDeleteConfirm}
      >
        <motion.div
          variants={modalContentVariants}
          className="bg-white dark:bg-dark-surface rounded-2xl border-2 border-red-200 dark:border-red-900/40 w-full max-w-md shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 sm:p-8">
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 15 }}
                className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-red-100 to-red-200 dark:from-red-950/40 dark:to-red-900/40 flex items-center justify-center mb-5 ring-4 ring-red-100 dark:ring-red-900/40"
              >
                <AlertTriangle className="h-10 w-10 text-red-600 dark:text-red-400" />
              </motion.div>

              <h3 className="text-2xl font-bold text-red-700 dark:text-red-300 mb-3">
                Delete User?
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-2">
                This will permanently remove
              </p>
              <p className="font-semibold text-gray-900 dark:text-white mb-1">
                {deleteUser.firstName} {deleteUser.lastName || ""}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                ({deleteUser.email})
              </p>
              <p className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/30 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/40">
                ⚠️ This action cannot be undone
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={closeDeleteConfirm}
                className="w-full sm:w-auto px-8 py-3 bg-gray-100 dark:bg-dark-elevated hover:bg-gray-200 dark:hover:bg-dark-surface text-gray-800 dark:text-gray-200 rounded-xl transition-colors font-semibold"
              >
                Cancel
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirmDelete}
                disabled={deleteLoading}
                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-500/25"
              >
                {deleteLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Yes, Delete Forever
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
