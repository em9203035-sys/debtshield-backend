"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { LineChartCard } from "@/components/charts/LineChartCard";
import { AnalyticsCard } from "@/components/dashboard/AnalyticsCard";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function AdminAnalyticsPage() {
  const [collections, setCollections] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<any[]>("/api/charts/collections-over-time"),
      apiFetch<any>("/api/analytics/summary")
    ])
      .then(([collectionsData, summaryData]) => {
        setCollections(collectionsData);
        setSummary(summaryData.totals);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load admin analytics"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Admin Analytics</h1>

        {loading && <LoadingState label="Loading analytics..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <AnalyticsCard title="Invoices" value={summary?.total_invoices ?? 0} />
              <AnalyticsCard title="Collected" value={summary?.collected_value ?? 0} />
              <AnalyticsCard title="Overdue" value={summary?.overdue_invoices ?? 0} />
              <AnalyticsCard title="Active escalations" value={summary?.active_escalations ?? 0} />
            </div>

            <LineChartCard
              title="Collections over time"
              data={collections}
              dataKey="total"
              xKey="date"
            />
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
