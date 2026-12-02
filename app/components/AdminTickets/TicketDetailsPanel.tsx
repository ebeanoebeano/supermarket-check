/* eslint-disable @typescript-eslint/no-explicit-any */
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Calendar } from "lucide-react";
import { useState } from "react";

interface Props {
  selectedTicket: any | null;
  detailsLoading: boolean;
  replyToTicket: (id: string, msg: string) => Promise<boolean>;
  updateTicket: (id: string, updates: any) => Promise<boolean>;
  clearSelected: () => void;
  statusConfig: any;
  priorityConfig: any;
}

export default function TicketDetailsPanel({
  selectedTicket,
  detailsLoading,
  replyToTicket,
  updateTicket,
  clearSelected,
  statusConfig,
  priorityConfig,
}: Props) {
  const [replyText, setReplyText] = useState("");

  if (!selectedTicket) return null;

  const statusCfg = statusConfig[selectedTicket.status] || {
    label: selectedTicket.status,
    color: "text-gray-500",
    bg: "bg-gray-100",
  };
  const prio = priorityConfig[selectedTicket.priority] || {
    label: selectedTicket.priority,
    color: "text-gray-600",
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    const success = await replyToTicket(selectedTicket._id, replyText.trim());
    if (success) setReplyText("");
  };

  const handleStatusChange = (newStatus: string) => {
    updateTicket(selectedTicket._id, { status: newStatus });
  };

  return (
    <AnimatePresence>
      <motion.div
        key={selectedTicket._id}
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 60 }}
        transition={{ duration: 0.4 }}
        className="lg:col-span-5 h-fit"
      >
        <div className="bg-white dark:bg-dark-elevated rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg sticky top-6 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm opacity-90">
                  Ticket #{selectedTicket.ticketNumber}
                </p>
                <h2 className="text-xl font-bold mt-1 line-clamp-2">
                  {selectedTicket.subject}
                </h2>
              </div>
              <button
                onClick={clearSelected}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${statusCfg.bg} ${statusCfg.color}`}
              >
                <statusCfg.icon size={16} /> {statusCfg.label}
              </span>
              <span
                className={`px-3 py-1.5 rounded-full text-sm font-medium bg-gray-800/30 ${prio.color}`}
              >
                Priority: {prio.label}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2">
              {[
                "open",
                "in-progress",
                "waiting-customer",
                "resolved",
                "closed",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={detailsLoading || selectedTicket.status === s}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    selectedTicket.status === s
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
                  } disabled:opacity-50`}
                >
                  Mark as {s.replace("-", " ")}
                </button>
              ))}
            </div>

            {/* Messages Thread */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Calendar size={16} /> Conversation
              </h3>

              {selectedTicket.messages?.length === 0 ? (
                <p className="text-gray-500 text-sm italic">No messages yet.</p>
              ) : (
                selectedTicket.messages.map((msg: any, i: number) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-xl ${
                        msg.sender === "admin"
                          ? "bg-indigo-600 text-white rounded-br-none"
                          : "bg-gray-100 dark:bg-gray-800 rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        {msg.sender === "admin" ? " • You" : ""}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Reply Box */}
            {selectedTicket.status !== "closed" &&
              selectedTicket.status !== "resolved" && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply here..."
                    rows={3}
                    className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
                  />
                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={handleSendReply}
                      disabled={detailsLoading || !replyText.trim()}
                      className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                    >
                      <Send size={16} /> Send Reply
                    </button>
                  </div>
                </div>
              )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
