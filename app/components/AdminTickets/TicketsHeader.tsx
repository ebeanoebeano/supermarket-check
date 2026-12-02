/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion } from "framer-motion";
import { Search, HelpCircle } from "lucide-react";

const ticketTypeOptions = [
  { value: "", label: "All Types" },
  { value: "order", label: "Order" },
  { value: "product", label: "Product" },
  { value: "delivery", label: "Delivery" },
  { value: "refund", label: "Refund" },
  { value: "return", label: "Return" },
  { value: "general", label: "General" },
  { value: "other", label: "Other" },
];

const statusOptions = [
  { value: "", label: "All Statuses" },
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In Progress" },
  { value: "waiting-customer", label: "Waiting Customer" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const priorityOptions = [
  { value: "", label: "All Priorities" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

interface Props {
  filters: any;
  setFilter: (
    key: "status" | "priority" | "type" | "search",
    value: string,
  ) => void;
  ticketsCount: number;
}

export default function TicketsHeader({
  filters,
  setFilter,
  ticketsCount,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg shadow-indigo-500/20">
            <HelpCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Support Tickets
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Manage and resolve customer support requests
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-dark-elevated rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg">
              <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Open Tickets
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {ticketsCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-6"
      >
        <div className="bg-white dark:bg-dark-elevated rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-4">
          <div className="flex flex-col lg:flex-row gap-4 flex-wrap">
            <div className="flex-1 relative group min-w-[240px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 group-focus-within:text-indigo-500 transition-colors" />
              <input
                placeholder="Search ticket # or subject..."
                value={filters.search}
                onChange={(e) => setFilter("search", e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => setFilter("status", e.target.value)}
              className="min-w-[180px] pl-4 pr-10 py-3.5 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={filters.priority}
              onChange={(e) => setFilter("priority", e.target.value)}
              className="min-w-[160px] pl-4 pr-10 py-3.5 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
            >
              {priorityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={filters.type}
              onChange={(e) => setFilter("type", e.target.value)}
              className="min-w-[180px] pl-4 pr-10 py-3.5 bg-gray-50 dark:bg-dark-surface border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
            >
              {ticketTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
