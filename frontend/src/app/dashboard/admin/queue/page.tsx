"use client";

import { useEffect, useState } from "react";
import { apiFetch, apiPost } from "@/lib/api";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableActionButton } from "@/components/ui/TableActionButton";

export default function AdminQueuePage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadQueue() {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch<any[]>("/api/escalations");
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load queue");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueue();
  }, []);

  async function autoAssign(escalationId: string) {
    setBusyId(escalationId);
    try {
      await apiPost("/api/admin/assignments/auto", { escalation_id: escalationId });
      await loadQueue();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Admin Queue</h1>

        {loading && <LoadingState label="Loading admin queue..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3">Escalation ID</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Triggered</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id} className="border-t">
                    <td className="px-4 py-3 font-medium">{row.id}</td>
                    <td className="px-4 py-3 capitalize">{row.stage}</td>
                    <td className="px-4 py-3 capitalize">{row.status}</td>
                    <td className="px-4 py-3">{row.triggered_at}</td>
                    <td className="px-4 py-3">
                      <TableActionButton
                        label="Auto assign"
                        tone="success"
                        disabled={busyId === row.id}
                        onClick={() => autoAssign(row.id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
