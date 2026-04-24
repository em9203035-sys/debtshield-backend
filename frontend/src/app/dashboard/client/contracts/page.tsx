"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CreateContractForm } from "@/components/dashboard/CreateContractForm";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { PaginationControls } from "@/components/ui/PaginationControls";
import { ESignRequestForm } from "@/components/dashboard/ESignRequestForm";

export default function ContractsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [total, setTotal] = useState(0);

  async function loadContracts() {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch<any[]>("/api/contracts");
      const filtered = query
        ? data.filter((contract) =>
            contract.title.toLowerCase().includes(query.toLowerCase())
          )
        : data;

      setItems(filtered.slice((page - 1) * pageSize, page * pageSize));
      setTotal(filtered.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contracts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContracts();
  }, [query, page]);

  return (
    <ProtectedRoute allowedRoles={["client", "admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Contracts</h1>
        <CreateContractForm onCreated={loadContracts} />

        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search contracts by title"
        />

        {loading && <LoadingState label="Loading contracts..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <>
            <div className="grid gap-4">
              {items.map((contract) => (
                <Card key={contract.id}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">{contract.title}</div>
                      <div className="text-sm text-gray-500">
                        {contract.jurisdiction || "No jurisdiction"} · {contract.status}
                      </div>
                    </div>
                    <button
                      className="rounded-lg bg-gray-100 px-3 py-2 text-sm hover:bg-gray-200"
                      onClick={() =>
                        setExpandedId((prev) => (prev === contract.id ? null : contract.id))
                      }
                    >
                      {expandedId === contract.id ? "Hide actions" : "Show actions"}
                    </button>
                  </div>

                  {expandedId === contract.id && <ESignRequestForm contractId={contract.id} />}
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
