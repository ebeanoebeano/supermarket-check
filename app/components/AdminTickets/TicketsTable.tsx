/* eslint-disable @typescript-eslint/no-explicit-any */

import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Loader2,
  HelpCircle,
} from "lucide-react";

interface Props {
  tickets: any[];
  loading: boolean;
  page: number;
  totalPages: number;
  selectedTicketId?: string;
  onSelectTicket: (id: string) => void;
  setPage: (page: number) => void;
  statusConfig: any;
  priorityConfig: any;
}

export default function TicketsTable({
  tickets,
  loading,
  page,
  totalPages,
  selectedTicketId,
  onSelectTicket,
  setPage,
  statusConfig,
  priorityConfig,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className={`${selectedTicketId ? "lg:col-span-7" : "lg:col-span-12"} transition-all duration-500`}
    >
      <div className="bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-dark-surface dark:to-dark border-b border-gray-200 dark:border-gray-800">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Ticket
                </th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">
                  Customer
                </th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-4 py-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.tr
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={5} className="text-center py-16">
                      <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mx-auto" />
                      <p className="mt-4 text-gray-500 dark:text-gray-400">
                        Loading tickets...
                      </p>
                    </td>
                  </motion.tr>
                ) : tickets.length === 0 ? (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td
                      colSpan={5}
                      className="text-center py-16 text-gray-500 dark:text-gray-400"
                    >
                      No tickets found. Adjust filters or check later.
                    </td>
                  </motion.tr>
                ) : (
                  tickets.map((ticket, idx) => {
                    const statusCfg = statusConfig[ticket.status] || {
                      icon: HelpCircle,
                      color: "text-gray-500",
                      bg: "bg-gray-100",
                      label: ticket.status,
                    };
                    const prio = priorityConfig[ticket.priority] || {
                      label: ticket.priority,
                      color: "text-gray-600",
                    };
                    const isSelected = selectedTicketId === ticket._id;

                    return (
                      <motion.tr
                        key={ticket._id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ delay: idx * 0.04 }}
                        className={`group cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-indigo-50/50 dark:bg-indigo-950/30"
                            : "hover:bg-gray-50 dark:hover:bg-gray-800/40"
                        }`}
                        onClick={() => onSelectTicket(ticket._id)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 dark:text-gray-100">
                            {ticket.ticketNumber}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-1">
                            {ticket.subject}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <div className="text-sm">
                            {ticket.userId?.firstName} {ticket.userId?.lastName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {ticket.userId?.email}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${statusCfg.bg} ${statusCfg.color}`}
                          >
                            <statusCfg.icon size={14} />
                            {statusCfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`text-sm font-medium ${prio.color}`}>
                            {prio.label}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <ArrowRight
                            className={`w-5 h-5 transition-transform ${isSelected ? "text-indigo-500 translate-x-1" : "text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-1"}`}
                          />
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-dark-surface">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-elevated border border-gray-300 dark:border-gray-700 rounded-lg disabled:opacity-50"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-elevated border border-gray-300 dark:border-gray-700 rounded-lg disabled:opacity-50"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
