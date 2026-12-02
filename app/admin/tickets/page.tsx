"use client";

import { useEffect, useState } from "react";
import { AlertCircle, XCircle } from "lucide-react";

// ─── Import components ───────────────────────────────────────
import TicketsHeader from "@/app/components/AdminTickets/TicketsHeader";
import TicketsTable from "@/app/components/AdminTickets/TicketsTable";
import TicketDetailsPanel from "@/app/components/AdminTickets/TicketDetailsPanel";
import {
  ticketPriorityConfig,
  ticketStatusConfig,
  useAdminTickets,
} from "@/app/store/useAdminTicketStore";

export default function AdminTicketsPage() {
  const {
    tickets,
    selectedTicket,
    loading,
    error,
    page,
    totalPages,
    filters,
    fetchTickets,
    fetchSingleTicket,
    replyToTicket,
    updateTicket,
    setFilter,
    setPage,
    clearSelected,
  } = useAdminTickets();

  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, [
    filters.status,
    filters.priority,
    filters.type,
    filters.search,
    page,
    fetchTickets,
  ]);

  const handleSelectTicket = async (id: string) => {
    if (selectedTicket?._id === id) {
      clearSelected();
      return;
    }
    setDetailsLoading(true);
    await fetchSingleTicket(id);
    setDetailsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark dark:to-dark-surface text-gray-900 dark:text-gray-100">
      <div className="max-w-[1800px] mx-auto p-4 md:p-6 lg:p-8">
        <TicketsHeader
          filters={filters}
          setFilter={setFilter}
          ticketsCount={tickets.length}
        />

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 text-red-800 dark:text-red-300 px-5 py-4 rounded-xl flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium">Error</p>
              <p className="text-sm mt-1 opacity-90">{error}</p>
            </div>
            <button
              onClick={() => useAdminTickets.setState({ error: null })}
              className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          <TicketsTable
            tickets={tickets}
            loading={loading}
            page={page}
            totalPages={totalPages}
            selectedTicketId={selectedTicket?._id}
            onSelectTicket={handleSelectTicket}
            setPage={setPage}
            statusConfig={ticketStatusConfig}
            priorityConfig={ticketPriorityConfig}
          />

          <TicketDetailsPanel
            selectedTicket={selectedTicket}
            detailsLoading={detailsLoading}
            replyToTicket={replyToTicket}
            updateTicket={updateTicket}
            clearSelected={clearSelected}
            statusConfig={ticketStatusConfig}
            priorityConfig={ticketPriorityConfig}
          />
        </div>
      </div>
    </div>
  );
}
