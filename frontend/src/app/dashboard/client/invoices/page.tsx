"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { InvoiceTable } from "@/components/dashboard/InvoiceTable";
import { CreateInvoiceForm } from "@/components/dashboard/CreateInvoiceForm";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { Invoice } from "@/lib/types";

export default function ClientInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [total, setTotal] = useState(0);

  async function loadInvoices() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("page_size", String(pageSize));
      if (statusFilter) params.set("payment_status", statusFilter);

      const data = await apiFetch<{ items: Invoice[]; total: number }>(
        `/api/invoices?${params.toString()}`
      );

      const filtered = query
        ? data.items.filter((i) =>
            i.protected_transaction_id.toLowerCase().includes(query.toLowerCase())
          )
        : data.items;

      setInvoices(filtered);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
  }, [page, statusFilter]);

  useEffect(() => {
    loadInvoices();
  }, [query]);

  return (
    <ProtectedRoute allowedRoles={["client", "admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <CreateInvoiceForm onCreated={loadInvoices} />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by transaction ID"
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All statuses", value: "" },
              { label: "Unpaid", value: "unpaid" },
              { label: "Paid", value: "paid" },
              { label: "Overdue", value: "overdue" },
              { label: "Partial", value: "partial" },
              { label: "Escalated", value: "escalated" }
            ]}
          />
        </div>

        {loading && <LoadingState label="Loading invoices..." />}
        {error && <ErrorState message={error} />}
        {!loading && !error && (
          <>
            <InvoiceTable invoices={invoices} onRefresh={loadInvoices} />
            <PaginationControls
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
