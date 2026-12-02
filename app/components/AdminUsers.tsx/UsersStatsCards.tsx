import { motion } from "framer-motion";
import { Users, Crown, UserCheck, Ban } from "lucide-react";

type Stats = {
  total: number;
  admins: number;
  active: number;
  banned: number;
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function UsersStatsCards({ stats }: { stats: Stats }) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
    >
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-dark-surface rounded-2xl p-5 border border-gray-200 dark:border-dark-elevated shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Total Users
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.total}
            </p>
          </div>
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
            <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-dark-surface rounded-2xl p-5 border border-gray-200 dark:border-dark-elevated shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Admins
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.admins}
            </p>
          </div>
          <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
            <Crown className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-dark-surface rounded-2xl p-5 border border-gray-200 dark:border-dark-elevated shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Active
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.active}
            </p>
          </div>
          <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
            <UserCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-dark-surface rounded-2xl p-5 border border-gray-200 dark:border-dark-elevated shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Banned
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.banned}
            </p>
          </div>
          <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl">
            <Ban className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
