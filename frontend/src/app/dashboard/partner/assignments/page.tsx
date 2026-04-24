"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { AssignmentTable } from "@/components/dashboard/AssignmentTable";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import type { Assignment } from "@/lib/types";

export default function PartnerAssignmentsPage() {
  const [items, setItems] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ items: Assignment[] }>("/api/partner/my-assignments")
      .then((data) => setItems(data.items))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load assignments"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute allowedRoles={["partner"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">My Assignments</h1>

        {loading && <LoadingState label="Loading assignments..." />}
        {error && <ErrorState message={error} />}
        {!loading && !error && <AssignmentTable assignments={items} />}
      </div>
    </ProtectedRoute>
  );
}
