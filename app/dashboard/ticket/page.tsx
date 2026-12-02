// app/user/tickets/page.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Plus,
  Search,
  X,
  Send,
  Paperclip,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Shield,
  HelpCircle,
  ShoppingBag,
  Truck,
  RefreshCw,
  DollarSign,
  Package,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface TicketMessage {
  sender: "user" | "admin" | "system";
  senderId?: string;
  content: string;
  attachments?: string[];
  createdAt: string;
}

interface Ticket {
  _id: string;
  ticketNumber: string;
  subject: string;
  priority: "low" | "medium" | "high" | "urgent";
  type:
    | "order"
    | "product"
    | "delivery"
    | "refund"
    | "return"
    | "general"
    | "other";
  status: "open" | "in-progress" | "waiting-customer" | "resolved" | "closed";
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
}

interface NewTicketForm {
  subject: string;
  content: string;
  type:
    | "order"
    | "product"
    | "delivery"
    | "refund"
    | "return"
    | "general"
    | "other";
  priority: "low" | "medium" | "high" | "urgent";
  orderId?: string;
  productId?: string;
  attachments?: string[];
}

const TICKETS_PER_PAGE = 10;

export default function UserTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [showTicketDetails, setShowTicketDetails] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [creatingTicket, setCreatingTicket] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Search and filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // New ticket form
  const [newTicketForm, setNewTicketForm] = useState<NewTicketForm>({
    subject: "",
    content: "",
    type: "general",
    priority: "medium",
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch tickets on mount and when filters change
  useEffect(() => {
    fetchTickets();
  }, [currentPage, statusFilter, priorityFilter, typeFilter]);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    if (selectedTicket && showTicketDetails) {
      scrollToBottom();
    }
  }, [selectedTicket?.messages?.length, showTicketDetails, selectedTicket]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: TICKETS_PER_PAGE.toString(),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(priorityFilter !== "all" && { priority: priorityFilter }),
        ...(typeFilter !== "all" && { type: typeFilter }),
        ...(searchQuery && { search: searchQuery }),
      });

      const res = await fetch(`/api/user/tickets?${params}`);

      if (!res.ok) {
        throw new Error("Failed to fetch tickets");
      }

      const data = await res.json();
      setTickets(data.tickets || data);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!newTicketForm.subject.trim() || !newTicketForm.content.trim()) {
      alert("Subject and content are required");
      return;
    }

    try {
      setCreatingTicket(true);
      const res = await fetch("/api/user/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newTicketForm),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create ticket");
      }

      const data = await res.json();

      // Reset form and close modal
      setNewTicketForm({
        subject: "",
        content: "",
        type: "general",
        priority: "medium",
      });
      setShowNewTicketModal(false);

      // Refresh tickets list
      fetchTickets();

      // Show success message
      alert(`Ticket created successfully! Ticket number: ${data.ticketNumber}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to create ticket");
    } finally {
      setCreatingTicket(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedTicket) return;

    try {
      setSendingMessage(true);

      // In a real app, you would have an endpoint like /api/user/tickets/:id/messages
      // For now, we'll simulate or update locally and refresh
      const res = await fetch(
        `/api/user/tickets/${selectedTicket._id}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content: newMessage }),
        },
      );

      if (!res.ok) {
        throw new Error("Failed to send message");
      }

      // Clear input and refresh ticket
      setNewMessage("");
      await fetchSelectedTicket(selectedTicket._id);
    } catch (err: any) {
      alert(`Failed to send message: ${err}`);
    } finally {
      setSendingMessage(false);
    }
  };

  const fetchSelectedTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/user/tickets/${ticketId}`);
      if (!res.ok) throw new Error("Failed to fetch ticket details");
      const ticket = await res.json();
      setSelectedTicket(ticket);
    } catch (err) {
      console.error("Error fetching ticket:", err);
    }
  };

  const handleTicketClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setShowTicketDetails(true);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "urgent":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <AlertCircle className="text-red-500" size={16} />;
      case "in-progress":
        return <Clock className="text-blue-500" size={16} />;
      case "waiting-customer":
        return <User className="text-yellow-500" size={16} />;
      case "resolved":
        return <CheckCircle className="text-green-500" size={16} />;
      case "closed":
        return <CheckCircle className="text-gray-500" size={16} />;
      default:
        return <HelpCircle className="text-gray-500" size={16} />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "order":
        return <ShoppingBag size={16} />;
      case "product":
        return <Package size={16} />;
      case "delivery":
        return <Truck size={16} />;
      case "refund":
        return <DollarSign size={16} />;
      case "return":
        return <RefreshCw size={16} />;
      case "general":
        return <HelpCircle size={16} />;
      default:
        return <MessageSquare size={16} />;
    }
  };

  // Filter tickets based on search query
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.messages.some((msg) =>
        msg.content.toLowerCase().includes(searchQuery.toLowerCase()),
      );

    const matchesStatus =
      statusFilter === "all" || ticket.status === statusFilter;
    const matchesPriority =
      priorityFilter === "all" || ticket.priority === priorityFilter;
    const matchesType = typeFilter === "all" || ticket.type === typeFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  if (loading && tickets.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <MessageSquare className="text-primary" size={32} />
                Support Tickets
              </h1>
              <p className="text-gray-600 mt-2">
                View and manage your support requests
              </p>
            </div>

            <button
              onClick={() => setShowNewTicketModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-xl hover:shadow-lg transition-all font-medium"
            >
              <Plus size={20} />
              New Ticket
            </button>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="waiting-customer">Waiting</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="order">Order</option>
              <option value="product">Product</option>
              <option value="delivery">Delivery</option>
              <option value="refund">Refund</option>
              <option value="return">Return</option>
              <option value="general">General</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Tickets List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tickets Column */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">
                    Your Tickets ({filteredTickets.length})
                  </h2>
                  <button
                    onClick={fetchTickets}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Refresh"
                  >
                    <RefreshCw size={20} className="text-gray-600" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {filteredTickets.length === 0 ? (
                  <div className="p-12 text-center">
                    <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No tickets found
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {searchQuery ||
                      statusFilter !== "all" ||
                      priorityFilter !== "all" ||
                      typeFilter !== "all"
                        ? "Try changing your filters"
                        : "Create your first support ticket"}
                    </p>
                    {!searchQuery &&
                      statusFilter === "all" &&
                      priorityFilter === "all" &&
                      typeFilter === "all" && (
                        <button
                          onClick={() => setShowNewTicketModal(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primaryDark transition-colors"
                        >
                          <Plus size={16} />
                          Create Ticket
                        </button>
                      )}
                  </div>
                ) : (
                  filteredTickets.map((ticket) => (
                    <motion.div
                      key={ticket._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => handleTicketClick(ticket)}
                      className={`p-6 cursor-pointer transition-all hover:bg-gray-50 ${
                        selectedTicket?._id === ticket._id
                          ? "bg-primary/5 border-l-4 border-primary"
                          : ""
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="font-bold text-gray-900">
                              {ticket.ticketNumber}
                            </span>
                            <span className="text-sm text-gray-500">•</span>
                            <span className="text-sm text-gray-600">
                              {formatDistanceToNow(new Date(ticket.createdAt), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>

                          <h3 className="font-semibold text-gray-900 mb-2 truncate">
                            {ticket.subject}
                          </h3>

                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1">
                              {getStatusIcon(ticket.status)}
                              <span className="text-sm font-medium capitalize">
                                {ticket.status.replace("-", " ")}
                              </span>
                            </div>

                            <span className="text-gray-300">•</span>

                            <div className="flex items-center gap-1">
                              {getTypeIcon(ticket.type)}
                              <span className="text-sm text-gray-600 capitalize">
                                {ticket.type}
                              </span>
                            </div>

                            <span className="text-gray-300">•</span>

                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getPriorityColor(ticket.priority)}`}
                            >
                              {ticket.priority}
                            </span>
                          </div>

                          <div className="mt-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <MessageSquare size={14} />
                              <span>
                                {ticket.messages.length} message
                                {ticket.messages.length !== 1 ? "s" : ""}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <ChevronRight className="text-gray-400" size={20} />
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-6 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                      className="px-4 py-2 text-gray-700 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>

                    <div className="flex items-center gap-2">
                      {Array.from(
                        { length: Math.min(5, totalPages) },
                        (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }

                          return (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-10 h-10 rounded-lg ${
                                currentPage === pageNum
                                  ? "bg-primary text-white"
                                  : "text-gray-700 hover:bg-gray-100"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        },
                      )}
                    </div>

                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 text-gray-700 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ticket Details Sidebar */}
          <AnimatePresence>
            {showTicketDetails && selectedTicket && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="lg:col-span-1"
              >
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden h-[calc(100vh-12rem)] flex flex-col">
                  {/* Header */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setShowTicketDetails(false)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
                        >
                          <X size={20} />
                        </button>
                        <h3 className="text-lg font-bold text-gray-900">
                          Ticket Details
                        </h3>
                      </div>
                      <button
                        onClick={() => setShowTicketDetails(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors hidden lg:block"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="font-bold text-gray-900">
                          {selectedTicket.subject}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {selectedTicket.ticketNumber}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getPriorityColor(selectedTicket.priority)}`}
                        >
                          {selectedTicket.priority}
                        </span>
                        <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium capitalize">
                          {selectedTicket.type}
                        </span>
                        <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium capitalize">
                          {selectedTicket.status.replace("-", " ")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {selectedTicket.messages.map((message, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`flex gap-3 ${message.sender === "user" ? "flex-row-reverse" : ""}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.sender === "user"
                              ? "bg-primary text-white"
                              : message.sender === "admin"
                                ? "bg-purple-500 text-white"
                                : "bg-gray-500 text-white"
                          }`}
                        >
                          {message.sender === "user" ? (
                            <User size={16} />
                          ) : message.sender === "admin" ? (
                            <Shield size={16} />
                          ) : (
                            <MessageSquare size={16} />
                          )}
                        </div>

                        <div
                          className={`flex-1 ${message.sender === "user" ? "text-right" : ""}`}
                        >
                          <div
                            className={`inline-block rounded-2xl px-4 py-2 max-w-[80%] ${
                              message.sender === "user"
                                ? "bg-primary text-white"
                                : "bg-gray-100 text-gray-900"
                            }`}
                          >
                            <p className="whitespace-pre-wrap">
                              {message.content}
                            </p>
                            {message.attachments &&
                              message.attachments.length > 0 && (
                                <div className="mt-2 space-y-1">
                                  {message.attachments.map((url, i) => (
                                    <a
                                      key={i}
                                      href={url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-1 text-sm underline hover:opacity-80"
                                    >
                                      <Paperclip size={12} />
                                      Attachment {i + 1}
                                    </a>
                                  ))}
                                </div>
                              )}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDistanceToNow(new Date(message.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  {selectedTicket.status !== "closed" &&
                    selectedTicket.status !== "resolved" && (
                      <div className="p-6 border-t border-gray-200">
                        <div className="relative">
                          <textarea
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type your reply..."
                            className="w-full px-4 py-3 pr-12 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                            rows={3}
                            disabled={sendingMessage}
                          />
                          <button
                            onClick={handleSendMessage}
                            disabled={!newMessage.trim() || sendingMessage}
                            className="absolute right-3 bottom-3 p-2 bg-primary text-white rounded-lg hover:bg-primaryDark disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {sendingMessage ? (
                              <Loader2 size={20} className="animate-spin" />
                            ) : (
                              <Send size={20} />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Press Enter to send, Shift+Enter for new line
                        </p>
                      </div>
                    )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* New Ticket Modal */}
      <AnimatePresence>
        {showNewTicketModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowNewTicketModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="text-primary" size={24} />
                    <h3 className="text-xl font-bold text-gray-900">
                      Create New Ticket
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowNewTicketModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <form onSubmit={handleCreateTicket} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    value={newTicketForm.subject}
                    onChange={(e) =>
                      setNewTicketForm({
                        ...newTicketForm,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Briefly describe your issue"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type *
                    </label>
                    <select
                      value={newTicketForm.type}
                      onChange={(e) =>
                        setNewTicketForm({
                          ...newTicketForm,
                          type: e.target.value as any,
                        })
                      }
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="general">General</option>
                      <option value="order">Order Issue</option>
                      <option value="product">Product Issue</option>
                      <option value="delivery">Delivery Issue</option>
                      <option value="refund">Refund Request</option>
                      <option value="return">Return Request</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority *
                    </label>
                    <select
                      value={newTicketForm.priority}
                      onChange={(e) =>
                        setNewTicketForm({
                          ...newTicketForm,
                          priority: e.target.value as any,
                        })
                      }
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={newTicketForm.content}
                    onChange={(e) =>
                      setNewTicketForm({
                        ...newTicketForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="Please provide detailed information about your issue..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent min-h-[150px] resize-y"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Order ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={newTicketForm.orderId || ""}
                      onChange={(e) =>
                        setNewTicketForm({
                          ...newTicketForm,
                          orderId: e.target.value,
                        })
                      }
                      placeholder="ORD-123456"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={newTicketForm.productId || ""}
                      onChange={(e) =>
                        setNewTicketForm({
                          ...newTicketForm,
                          productId: e.target.value,
                        })
                      }
                      placeholder="PROD-789012"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowNewTicketModal(false)}
                    className="px-6 py-3 text-gray-700 hover:text-gray-900 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingTicket}
                    className="px-6 py-3 bg-gradient-to-r from-primary to-primaryDark text-white rounded-lg hover:shadow-lg disabled:opacity-50 font-medium"
                  >
                    {creatingTicket ? (
                      <span className="flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        Creating...
                      </span>
                    ) : (
                      "Create Ticket"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
