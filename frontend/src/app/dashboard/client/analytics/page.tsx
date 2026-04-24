"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { LineChartCard } from "@/components/charts/LineChartCard";
import { Card } from "@/components/ui/Card";
import { AnalyticsCard } from "@/components/dashboard/AnalyticsCard";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function ClientAnalyticsPage() {
  const [collections, setCollections] = useState<any[]>([]);
  const [riskBands, setRiskBands] = useState<Record<string, number>>({});
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    setLoading(true);
    setError("");

    try {
      const [collectionsData, riskData, summaryData] = await Promise.all([
        apiFetch<any[]>("/api/charts/collections-over-time"),
        apiFetch<Record<string, number>>("/api/charts/risk-band-distribution"),
        apiFetch<any>("/api/analytics/summary")
      ]);

      setCollections(collectionsData);
      setRiskBands(riskData);
      setSummary(summaryData.totals);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const riskBandData = Object.entries(riskBands).map(([name, value]) => ({
    name,
    value
  }));

  return (
    <ProtectedRoute allowedRoles={["client", "admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Analytics</h1>

        {loading && <LoadingState label="Loading analytics..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <AnalyticsCard title="Total invoice value" value={summary?.total_invoice_value ?? 0} />
              <AnalyticsCard title="Collected value" value={summary?.collected_value ?? 0} />
              <AnalyticsCard title="High-risk counterparties" value={summary?.high_risk_counterparties ?? 0} />
              <AnalyticsCard title="Critical counterparties" value={summary?.critical_counterparties ?? 0} />
            </div>

            <LineChartCard
              title="Collections over time"
              data={collections}
              dataKey="total"
              xKey="date"
            />

            <Card>
              <h2 className="mb-4 text-lg font-semibold">Risk band distribution</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {riskBandData.map((item) => (
                  <div key={item.name} className="rounded-xl border p-4">
                    <div className="text-sm text-gray-500 capitalize">{item.name}</div>
                    <div className="text-xl font-semibold">{item.value}</div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
