/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import PaymentsHeader from "@/app/components/AdminPayments/PaymentsHeader";
import PaymentsTable from "@/app/components/AdminPayments/PaymentsTable";
import PaymentDetailsPanel from "@/app/components/AdminPayments/PaymentDetailsPanel";

// ────────────────────────────────────────────────
// Zustand Store – matches your API shape
// ────────────────────────────────────────────────
interface AdminPaymentsState {
  payments: any[]; // actually orders with payment info
  selectedPayment: any | null;
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  totalRevenue: number;
  filters: {
    status: string; // paid, failed, pending, etc.
    search: string;
  };

  fetchPayments: () => Promise<void>;
  fetchSinglePayment: (transactionRef: string) => Promise<void>;
  setFilter: (key: "status" | "search", value: string) => void;
  setPage: (page: number) => void;
  clearSelected: () => void;
}

const useAdminPayments = create<AdminPaymentsState>((set, get) => ({
  payments: [],
  selectedPayment: null,
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  totalRevenue: 0,
  filters: {
    status: "",
    search: "",
  },

  async fetchPayments() {
    set({ loading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (get().filters.status) params.set("status", get().filters.status);
      if (get().filters.search) params.set("search", get().filters.search);
      params.set("page", get().page.toString());
      params.set("limit", "20");

      const res = await fetch(`/api/admin/payments?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load payments");

      set({
        payments: data.payments || [],
        totalRevenue: data.totalRevenue || 0,
        totalPages: data.pagination?.pages || 1,
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  async fetchSinglePayment(transactionRef: string) {
    set({ loading: true });
    try {
      const res = await fetch(`/api/admin/payments/${transactionRef}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment not found");
      set({ selectedPayment: data, loading: false });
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

  clearSelected: () => set({ selectedPayment: null }),
}));

// ────────────────────────────────────────────────
// Payment Status Config (based on what your backend likely sends)
// ────────────────────────────────────────────────
export const paymentStatusConfig: Record<
  string,
  { icon: any; color: string; bg: string; label: string }
> = {
  paid: {
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    label: "Paid",
  },
  pending: {
    icon: Clock,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    label: "Pending",
  },
  failed: {
    icon: XCircle,
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-500/10",
    label: "Failed",
  },
  // Add more if your payment.status has other values
};

export default function AdminPaymentsPage() {
  const {
    payments,
    selectedPayment,
    loading,
    error,
    page,
    totalPages,
    totalRevenue,
    filters,
    fetchPayments,
    fetchSinglePayment,
    setFilter,
    setPage,
    clearSelected,
  } = useAdminPayments();

  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, [filters.status, filters.search, page, fetchPayments]);

  const handleSelectPayment = async (transactionRef: string) => {
    if (selectedPayment?.transactionRef === transactionRef) {
      clearSelected();
      return;
    }
    setDetailsLoading(true);
    await fetchSinglePayment(transactionRef);
    setDetailsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark dark:to-dark-surface text-gray-900 dark:text-gray-100">
      <div className="max-w-[1800px] mx-auto p-4 md:p-6 lg:p-8">
        <PaymentsHeader
          filters={filters}
          setFilter={setFilter}
          paymentsCount={payments.length}
          totalRevenue={totalRevenue}
        />

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 text-red-800 dark:text-red-300 px-5 py-4 rounded-xl flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">Error</p>
              <p className="text-sm mt-1 opacity-90">{error}</p>
            </div>
            <button
              onClick={() => useAdminPayments.setState({ error: null })}
              className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          <PaymentsTable
            payments={payments}
            loading={loading}
            page={page}
            totalPages={totalPages}
            selectedTxRef={selectedPayment?.transactionRef}
            onSelectPayment={handleSelectPayment}
            setPage={setPage}
            statusConfig={paymentStatusConfig}
          />

          <PaymentDetailsPanel
            selectedPayment={selectedPayment}
            detailsLoading={detailsLoading}
            clearSelected={clearSelected}
            statusConfig={paymentStatusConfig}
          />
        </div>
      </div>
    </div>
  );
}
