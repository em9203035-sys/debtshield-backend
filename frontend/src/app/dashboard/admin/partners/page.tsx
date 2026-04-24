"use client";

import { useEffect, useState } from "react";
import { apiFetch, apiPost } from "@/lib/api";
import { PartnerQueueTable } from "@/components/dashboard/PartnerQueueTable";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function AdminPartnersPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadPartners() {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch<any[]>("/api/partners?status=pending");
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load partners");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPartners();
  }, []);

  async function approve(partnerId: string) {
    setBusyId(partnerId);
    try {
      await apiPost("/api/partners/approve", { partner_id: partnerId });
      await loadPartners();
    } finally {
      setBusyId(null);
    }
  }

  async function reject(partnerId: string) {
    setBusyId(partnerId);
    try {
      await apiPost("/api/partners/reject", { partner_id: partnerId });
      await loadPartners();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Partner Approvals</h1>

        {loading && <LoadingState label="Loading partner applications..." />}
        {error && <ErrorState message={error} />}

        {!loading && !error && (
          <PartnerQueueTable
            items={items}
            onApprove={approve}
            onReject={reject}
            busyId={busyId}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
