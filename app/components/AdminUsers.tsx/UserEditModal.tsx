/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import { Pencil, X, Mail, Trash2, Loader2 } from "lucide-react";
import Image from "next/image";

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
  editUser: any;
  editForm: { role: string; isActive: boolean };
  editLoading: boolean;
  closeEditModal: () => void;
  handleEditChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  handleSaveEdit: () => void;
  openDeleteConfirm: (user: any) => void;
};

export default function UserEditModal({
  editUser,
  editForm,
  editLoading,
  closeEditModal,
  handleEditChange,
  handleSaveEdit,
  openDeleteConfirm,
}: Props) {
  if (!editUser) return null;

  return (
    <AnimatePresence>
      <motion.div
        variants={modalBackdropVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={closeEditModal}
      >
        <motion.div
          variants={modalContentVariants}
          className="bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-elevated w-full max-w-lg shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-gradient-to-r from-primary/10 to-primaryLight/10 dark:from-primary/20 dark:to-primaryDark/20 px-6 py-5 border-b border-gray-200 dark:border-dark-elevated">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary rounded-xl">
                  <Pencil className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Edit User
                </h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={closeEditModal}
                className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-elevated rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-dark-elevated dark:to-dark-surface rounded-xl border border-gray-200 dark:border-dark-elevated">
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="relative w-16 h-16 rounded-full overflow-hidden ring-2 ring-primary/20"
              >
                {editUser.avatar ? (
                  <Image
                    width={64}
                    height={64}
                    src={editUser.avatar}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-primaryDark text-white text-2xl font-bold">
                    {editUser.firstName[0]?.toUpperCase()}
                  </div>
                )}
              </motion.div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                  {editUser.firstName} {editUser.lastName || ""}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 truncate flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {editUser.email}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                User Role
              </label>
              <select
                name="role"
                value={editForm.role}
                onChange={handleEditChange}
                className="w-full bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              >
                <option value="user">👤 User</option>
                <option value="admin">👑 Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Account Status
              </label>
              <select
                name="isActive"
                value={editForm.isActive.toString()}
                onChange={handleEditChange}
                className="w-full bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-elevated rounded-xl px-4 py-3 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              >
                <option value="true">✓ Active</option>
                <option value="false">✕ Banned / Inactive</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-200 dark:border-dark-elevated">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openDeleteConfirm(editUser)}
                className="flex items-center gap-2 px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors font-medium"
              >
                <Trash2 size={18} />
                Delete User
              </motion.button>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={closeEditModal}
                  className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated rounded-xl transition-colors font-medium"
                >
                  Cancel
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSaveEdit}
                  disabled={editLoading}
                  className="bg-gradient-to-r from-primary to-primaryDark hover:from-primaryDark hover:to-primary text-white px-6 py-2.5 rounded-xl font-semibold disabled:opacity-50 flex items-center gap-2 transition-all shadow-lg shadow-primary/25"
                >
                  {editLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
