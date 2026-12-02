/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Filter,
  ChevronDown,
  CheckCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Dispatch, SetStateAction } from "react";

type BulkAction = "toggleStatus" | "changeRole";

type Props = {
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  roleFilter: "all" | "user" | "admin";
  setRoleFilter: (v: "all" | "user" | "admin") => void;
  statusFilter: "all" | "active" | "banned";
  setStatusFilter: (v: "all" | "active" | "banned") => void;
  selectedIds: Set<string>;
  bulkAction: string;
  setBulkAction: Dispatch<SetStateAction<BulkAction | "">>;
  bulkValue: string | boolean | "";
  setBulkValue: (v: any) => void;
  bulkLoading: boolean;
  handleBulkAction: () => void;
  allSelected: boolean;
  someSelected: boolean;
  toggleSelectAll: () => void;
};

export default function UsersTableControls({
  searchTerm,
  setSearchTerm,
  roleFilter,
  setRoleFilter,
  statusFilter,
  setStatusFilter,
  selectedIds,
  bulkAction,
  setBulkAction,
  bulkValue,
  setBulkValue,
  bulkLoading,
  handleBulkAction,
}: Props) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-dark-surface rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-dark-elevated shadow-sm mb-6"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-elevated rounded-xl pl-11 pr-4 py-3 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-dark-surface rounded-lg transition-colors"
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="appearance-none bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-elevated rounded-xl pl-9 pr-10 py-3 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="user">Users</option>
                <option value="admin">Admins</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="appearance-none bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-elevated rounded-xl pl-9 pr-10 py-3 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="banned">Banned</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ y: -20, opacity: 0, height: 0 }}
            animate={{ y: 0, opacity: 1, height: "auto" }}
            exit={{ y: -20, opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-primary/10 to-primaryLight/10 dark:from-primary/20 dark:to-primaryDark/20 border-2 border-primary/30 dark:border-primary/40 rounded-2xl p-4 sm:p-5 shadow-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="p-2 bg-primary rounded-lg"
                  >
                    <CheckCircle className="h-5 w-5 text-white" />
                  </motion.div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {selectedIds.size} user{selectedIds.size !== 1 ? "s" : ""}{" "}
                      selected
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Apply bulk actions below
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
                  <select
                    value={bulkAction}
                    onChange={(e) => {
                      setBulkAction(e.target.value as any);
                      setBulkValue("");
                    }}
                    className="bg-white dark:bg-dark-surface border border-gray-300 dark:border-dark-elevated rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Choose action...</option>
                    <option value="toggleStatus">Change status</option>
                    <option value="changeRole">Change role</option>
                  </select>

                  {bulkAction === "toggleStatus" && (
                    <motion.select
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      value={bulkValue.toString()}
                      onChange={(e) => setBulkValue(e.target.value === "true")}
                      className="bg-white dark:bg-dark-surface border border-gray-300 dark:border-dark-elevated rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Select status</option>
                      <option value="true">✓ Activate</option>
                      <option value="false">✕ Deactivate</option>
                    </motion.select>
                  )}

                  {bulkAction === "changeRole" && (
                    <motion.select
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      value={bulkValue.toString()}
                      onChange={(e) => setBulkValue(e.target.value as any)}
                      className="bg-white dark:bg-dark-surface border border-gray-300 dark:border-dark-elevated rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Select role</option>
                      <option value="user">👤 User</option>
                      <option value="admin">👑 Admin</option>
                    </motion.select>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBulkAction}
                    disabled={bulkLoading || !bulkAction || !bulkValue}
                    className="bg-primary hover:bg-primaryDark text-white px-6 py-2 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors shadow-lg shadow-primary/25"
                  >
                    {bulkLoading && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <Sparkles className="h-4 w-4" />
                    Apply
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
