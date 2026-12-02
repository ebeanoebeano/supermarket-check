/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import {
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Ban,
  RefreshCw,
  X,
} from "lucide-react";
import OrdersHeaderAndFilters from "@/app/components/UserOrders/OrdersHeaderAndFilters";
import OrdersTable from "@/app/components/UserOrders/OrdersTable";
import OrderDetailsPanel from "@/app/components/UserOrders/OrderDetailsPanel";

// ────────────────────────────────────────────────
// Zustand Store – USER version
// ────────────────────────────────────────────────
interface UserOrdersState {
  orders: any[];
  selectedOrder: any | null;
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  filters: {
    status: string;
    search: string;
  };

  fetchOrders: () => Promise<void>;
  fetchSingleOrder: (orderNumber: string) => Promise<void>;
  setFilter: (key: "status" | "search", value: string) => void;
  setPage: (page: number) => void;
  clearSelected: () => void;
}

const useUserOrders = create<UserOrdersState>((set, get) => ({
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  filters: {
    status: "",
    search: "",
  },

  async fetchOrders() {
    set({ loading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (get().filters.status) params.set("status", get().filters.status);
      if (get().filters.search) params.set("search", get().filters.search);
      params.set("page", get().page.toString());
      params.set("limit", "10"); // smaller page size for users

      const res = await fetch(`/api/orders?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load your orders");

      set({
        orders: data.orders || [],
        totalPages: data.pagination?.pages || 1,
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  async fetchSingleOrder(orderNumber: string) {
    set({ loading: true });
    try {
      const res = await fetch(`/api/orders/${orderNumber}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found");
      set({ selectedOrder: data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      page: 1,
    })),

  setPage: (page) => set({ page }),

  clearSelected: () => set({ selectedOrder: null }),
}));

// Reuse the same status config (visuals stay consistent)
export const statusConfig: Record<
  string,
  { icon: any; color: string; bg: string; gradient: string }
> = {
  pending: {
    icon: Clock,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    gradient: "from-amber-500/20 to-amber-500/0",
  },
  payment_failed: {
    icon: XCircle,
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-500/10",
    gradient: "from-red-500/20 to-red-500/0",
  },
  processing: {
    icon: RefreshCw,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-500/10",
    gradient: "from-blue-500/20 to-blue-500/0",
  },
  confirmed: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    gradient: "from-emerald-500/20 to-emerald-500/0",
  },
  shipped: {
    icon: Truck,
    color: "text-indigo-600 dark:text-indigo-400",
    bg: "bg-indigo-50 dark:bg-indigo-500/10",
    gradient: "from-indigo-500/20 to-indigo-500/0",
  },
  delivered: {
    icon: Package,
    color: "text-green-600 dark:text-green-400",
    bg: "bg-green-50 dark:bg-green-500/10",
    gradient: "from-green-500/20 to-green-500/0",
  },
  cancelled: {
    icon: Ban,
    color: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-50 dark:bg-gray-500/10",
    gradient: "from-gray-500/20 to-gray-500/0",
  },
  // Add returned / refunded if your API supports them
};

export default function MyOrdersPage() {
  const {
    orders,
    selectedOrder,
    loading,
    error,
    page,
    totalPages,
    filters,
    fetchOrders,
    fetchSingleOrder,
    setFilter,
    setPage,
    clearSelected,
  } = useUserOrders();

  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [filters.status, filters.search, page, fetchOrders]);

  const handleSelectOrder = async (orderNumber: string) => {
    if (selectedOrder?.orderNumber === orderNumber) {
      clearSelected();
      return;
    }
    setDetailsLoading(true);
    await fetchSingleOrder(orderNumber);
    setDetailsLoading(false);
  };

  // User-friendly actions (no admin updates)
  const handleReorder = (order: any) => {
    // TODO: implement reorder logic (add items to cart via API)
    console.log("Reorder items from order:", order.orderNumber);
    // Example: redirect to cart or call /api/cart add endpoints
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark dark:to-dark-surface text-gray-900 dark:text-gray-100">
      <div className="max-w-[1400px] mx-auto p-4 md:p-6 lg:px-8 lg:py-4">
        <OrdersHeaderAndFilters
          filters={filters}
          setFilter={setFilter}
          ordersCount={orders.length}
          // You can customize this component to remove admin-only filters if needed
        />

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 text-red-800 dark:text-red-300 px-5 py-4 rounded-xl flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">Oops...</p>
              <p className="text-sm mt-1 opacity-90">{error}</p>
            </div>
            <button
              onClick={() => useUserOrders.setState({ error: null })}
              className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          <OrdersTable
            orders={orders}
            loading={loading}
            page={page}
            totalPages={totalPages}
            selectedOrderNumber={selectedOrder?.orderNumber}
            setPage={setPage}
            onSelectOrder={handleSelectOrder}
            statusConfig={statusConfig}
            onReorder={handleReorder} // new prop – add button in table
            // Pass any extra user-specific props (e.g. show reorder button)
          />

          <OrderDetailsPanel
            selectedOrder={selectedOrder}
            detailsLoading={detailsLoading}
            clearSelected={clearSelected}
            statusConfig={statusConfig}
            // Removed updateOrderStatus & canChangeTo
            // Add user actions like "Download Invoice", "Contact Support", "Reorder"
          />
        </div>
      </div>
    </div>
  );
}
