// app/store/adminTicketsStore.ts
/* eslint-disable @typescript-eslint/no-explicit-any */

import { create } from "zustand";
import { Clock, CheckCircle2, XCircle, HelpCircle } from "lucide-react";

export interface AdminTicketsState {
  tickets: any[];
  selectedTicket: any | null;
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  filters: {
    status: string;
    priority: string;
    type: string;
    search: string;
  };

  fetchTickets: () => Promise<void>;
  fetchSingleTicket: (id: string) => Promise<void>;
  replyToTicket: (ticketId: string, message: string) => Promise<boolean>;
  updateTicket: (ticketId: string, updates: any) => Promise<boolean>;
  setFilter: (key: keyof AdminTicketsState["filters"], value: string) => void;
  setPage: (page: number) => void;
  clearSelected: () => void;
}

export const useAdminTickets = create<AdminTicketsState>((set, get) => ({
  tickets: [],
  selectedTicket: null,
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  filters: {
    status: "",
    priority: "",
    type: "",
    search: "",
  },

  async fetchTickets() {
    set({ loading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (get().filters.status) params.set("status", get().filters.status);
      if (get().filters.priority)
        params.set("priority", get().filters.priority);
      if (get().filters.type) params.set("type", get().filters.type);
      if (get().filters.search) params.set("search", get().filters.search);
      params.set("page", get().page.toString());
      params.set("limit", "20");

      const res = await fetch(`/api/admin/tickets?${params}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load tickets");

      set({
        tickets: data.tickets || [],
        totalPages: data.pagination?.pages || 1,
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  async fetchSingleTicket(id: string) {
    set({ loading: true });
    try {
      const res = await fetch(`/api/admin/tickets/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Ticket not found");
      set({ selectedTicket: data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  async replyToTicket(ticketId: string, message: string) {
    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, adminId: "CURRENT_ADMIN_ID" }), // ← replace with real admin ID
      });

      if (!res.ok) throw new Error("Reply failed");
      await get().fetchSingleTicket(ticketId);
      await get().fetchTickets();
      return true;
    } catch (err) {
      set({ error: (err as Error).message });
      return false;
    }
  },

  async updateTicket(ticketId: string, updates: any) {
    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) throw new Error("Update failed");
      await get().fetchSingleTicket(ticketId);
      await get().fetchTickets();
      return true;
    } catch (err) {
      set({ error: (err as Error).message });
      return false;
    }
  },

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      page: 1,
    })),

  setPage: (page) => set({ page }),

  clearSelected: () => set({ selectedTicket: null }),
}));

// ────────────────────────────────────────────────
// Reusable config objects (exported so table & panel can use them)
// ────────────────────────────────────────────────
export const ticketStatusConfig: Record<
  string,
  { icon: any; color: string; bg: string; label: string }
> = {
  open: {
    icon: HelpCircle,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    label: "Open",
  },
  "in-progress": {
    icon: Clock,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-500/10",
    label: "In Progress",
  },
  "waiting-customer": {
    icon: Clock,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-500/10",
    label: "Waiting Customer",
  },
  resolved: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    label: "Resolved",
  },
  closed: {
    icon: XCircle,
    color: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-50 dark:bg-gray-500/10",
    label: "Closed",
  },
};

export const ticketPriorityConfig: Record<
  string,
  { label: string; color: string }
> = {
  low: { label: "Low", color: "text-gray-600 dark:text-gray-400" },
  medium: { label: "Medium", color: "text-blue-600 dark:text-blue-400" },
  high: { label: "High", color: "text-orange-600 dark:text-orange-400" },
  urgent: { label: "Urgent", color: "text-red-600 dark:text-red-400" },
};
