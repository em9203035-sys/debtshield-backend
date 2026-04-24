"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CreateCounterpartyForm } from "@/components/dashboard/CreateCounterpartyForm";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { PaginationControls } from "@/components/ui/PaginationControls";
import type { Counterparty } from "@/lib/types";

export default function CounterpartiesPage() {
  const [items, setItems] = useState<Counterparty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [riskBand, setRiskBand] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [total, setTotal] = useState(0);

  async function loadCounterparties() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("page_size", String(pageSize));
      if (query) params.set("q", query);
      if (riskBand) params.set("risk_band", riskBand);

      const data = await apiFetch<{ items: Counterparty[]; total: number }>(
        `/api/counterparty-search?${params.toString()}`
      );

      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load counterparties");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCounterparties();
  }, [page, query, riskBand]);

  return (
    <ProtectedRoute allowedRoles={["client", "admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Counterparties</h1>
        <CreateCounterpartyForm onCreated={loadCounterparties} />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search counterparties"
          />
          <Select
            value={riskBand}
            onChange={setRiskBand}
            options={[
              { label: "All risk bands", value: "" },
              { label: "Low", value: "low" },
              { label: "Moderate", value: "moderate" },
              { label: "High", value: "high" },
              { label: "Critical", value: "critical" }
            ]}
          />
        </div>

        {loading && <LoadingState label="Loading counterparties..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <>
            <div className="grid gap-4">
              {items.map((item) => (
                <Card key={item.id}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{item.legal_name}</div>
                      <div className="text-sm text-gray-500">
                        {item.email || "No email"} · {item.country || "No country"}
                      </div>
                    </div>
                    <Badge
                      tone={
                        item.risk_band === "critical" || item.risk_band === "high"
                          ? "danger"
                          : item.risk_band === "moderate"
                          ? "warning"
                          : "success"
                      }
                    >
                      {item.risk_band}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>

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
