"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/Card";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import type { DashboardTotals } from "@/lib/types";

export default function ClientDashboardPage() {
  const [totals, setTotals] = useState<DashboardTotals | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ totals: DashboardTotals }>("/api/analytics/summary")
      .then((data) => setTotals(data.totals))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute allowedRoles={["client", "admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Client Dashboard</h1>

        {loading && <div className="text-sm text-gray-500">Loading dashboard...</div>}
        {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
              <StatCard label="Total invoices" value={totals?.total_invoices ?? 0} />
              <StatCard label="Paid invoices" value={totals?.paid_invoices ?? 0} />
              <StatCard label="Overdue invoices" value={totals?.overdue_invoices ?? 0} />
              <StatCard label="Collected value" value={totals?.collected_value ?? 0} />
              <StatCard label="Active escalations" value={totals?.active_escalations ?? 0} />
            </div>

            <Card>
              <h2 className="mb-2 text-lg font-semibold">Protected transaction flow</h2>
              <p className="text-sm text-gray-600">
                Recover unpaid invoices, then move future transactions into protected contracts,
                tracked invoices, monitoring, and escalation-ready workflows.
              </p>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
