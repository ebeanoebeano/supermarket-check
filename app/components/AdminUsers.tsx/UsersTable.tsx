import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  XCircle,
  Users,
  CheckCircle,
  MoreVertical,
  Mail,
  Calendar,
  Crown,
  User,
  Ban,
} from "lucide-react";
import Image from "next/image";

interface User {
  _id: string;
  firstName: string;
  lastName?: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
  createdAt: string;
  avatar?: string;
}

type Props = {
  loading: boolean;
  error: string | null;
  filteredUsers: User[];
  selectedIds: Set<string>;
  toggleSelect: (id: string) => void;
  openEditModal: (user: User) => void;
};

export default function UsersTable({
  loading,
  error,
  filteredUsers,
  selectedIds,
  toggleSelect,
  openEditModal,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-elevated shadow-lg overflow-hidden"
    >
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-x-scroll md:overflow-x-auto max-w-80 md:max-w-[73vw] md:block">
        <table className="w-full min-w-[900px]">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-dark-elevated dark:to-dark-surface border-b border-gray-200 dark:border-dark-elevated">
            <tr>
              <th className="px-4 sm:px-6 py-4 text-left w-10">
                <div className="h-5 w-5" />{" "}
                {/* placeholder – select all moved to controls */}
              </th>
              <th className="px-4 sm:px-6 py-4 text-left font-semibold text-sm text-gray-700 dark:text-gray-300">
                User
              </th>
              <th className="px-4 sm:px-6 py-4 text-left font-semibold text-sm text-gray-700 dark:text-gray-300 hidden lg:table-cell">
                Email
              </th>
              <th className="px-4 sm:px-6 py-4 text-left font-semibold text-sm text-gray-700 dark:text-gray-300">
                Role
              </th>
              <th className="px-4 sm:px-6 py-4 text-left font-semibold text-sm text-gray-700 dark:text-gray-300">
                Status
              </th>
              <th className="px-4 sm:px-6 py-4 text-left font-semibold text-sm text-gray-700 dark:text-gray-300 hidden md:table-cell">
                Joined
              </th>
              <th className="px-4 sm:px-6 py-4 w-10"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-dark-elevated">
            <AnimatePresence mode="popLayout">
              {loading ? (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td
                    colSpan={7}
                    className="text-center py-16 text-gray-500 dark:text-gray-500"
                  >
                    <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-primary" />
                    <p className="text-sm font-medium">Loading users...</p>
                  </td>
                </motion.tr>
              ) : error ? (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-full">
                        <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                      </div>
                      <p className="text-red-600 dark:text-red-400 font-medium">
                        {error}
                      </p>
                    </div>
                  </td>
                </motion.tr>
              ) : filteredUsers.length === 0 ? (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-4 bg-gray-100 dark:bg-dark-elevated rounded-full">
                        <Users className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 font-medium">
                        No users found
                      </p>
                    </div>
                  </td>
                </motion.tr>
              ) : (
                filteredUsers.map((user, index) => {
                  const isSelected = selectedIds.has(user._id);
                  const joined = new Date(user.createdAt).toLocaleDateString(
                    "en-GB",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    },
                  );

                  return (
                    <motion.tr
                      key={user._id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.03 }}
                      className={`group hover:bg-gray-50 dark:hover:bg-dark-elevated/50 transition-all duration-200 ${
                        isSelected
                          ? "bg-primary/5 dark:bg-primary/10 border-l-4 border-primary"
                          : ""
                      }`}
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <motion.input
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(user._id)}
                          className="rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-dark text-primary focus:ring-2 focus:ring-primary/30 transition-all cursor-pointer h-5 w-5"
                        />
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <div className="flex items-center gap-3">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-gray-200 dark:ring-dark-elevated"
                          >
                            {user.avatar ? (
                              <Image
                                width={48}
                                height={48}
                                src={user.avatar}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-primaryDark text-white text-base sm:text-lg font-bold">
                                {user.firstName[0]?.toUpperCase()}
                              </div>
                            )}
                          </motion.div>
                          <div className="min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                              {user.firstName} {user.lastName || ""}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-500 lg:hidden truncate">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4 hidden lg:table-cell">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <Mail className="h-4 w-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                            user.role === "admin"
                              ? "bg-gradient-to-r from-purple-100 to-purple-200 dark:from-purple-900/40 dark:to-purple-800/40 text-purple-700 dark:text-purple-300 ring-1 ring-purple-300 dark:ring-purple-700"
                              : "bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-700 dark:text-gray-300 ring-1 ring-gray-300 dark:ring-gray-600"
                          }`}
                        >
                          {user.role === "admin" ? (
                            <Crown className="h-3.5 w-3.5" />
                          ) : (
                            <User className="h-3.5 w-3.5" />
                          )}
                          {user.role.charAt(0).toUpperCase() +
                            user.role.slice(1)}
                        </motion.span>
                      </td>

                      <td className="px-4 sm:px-6 py-4">
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                            user.isActive
                              ? "bg-gradient-to-r from-green-100 to-green-200 dark:from-green-900/40 dark:to-green-800/40 text-green-700 dark:text-green-300 ring-1 ring-green-300 dark:ring-green-700"
                              : "bg-gradient-to-r from-red-100 to-red-200 dark:from-red-900/40 dark:to-red-800/40 text-red-700 dark:text-red-300 ring-1 ring-red-300 dark:ring-red-700"
                          }`}
                        >
                          {user.isActive ? (
                            <CheckCircle className="h-3.5 w-3.5" />
                          ) : (
                            <Ban className="h-3.5 w-3.5" />
                          )}
                          {user.isActive ? "Active" : "Banned"}
                        </motion.span>
                      </td>

                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 dark:text-gray-400 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                          {joined}
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4 text-right">
                        <motion.button
                          whileHover={{ scale: 1.1, rotate: 90 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => openEditModal(user)}
                          className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                        >
                          <MoreVertical size={18} />
                        </motion.button>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
