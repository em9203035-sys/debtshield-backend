"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export function ESignRequestForm({
  contractId
}: {
  contractId: string;
}) {
  const { pushToast } = useToast();

  const [form, setForm] = useState({
    signer_name: "",
    signer_email: "",
    signer_role: ""
  });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await apiPost("/api/esign/requests", {
        contract_id: contractId,
        signer_name: form.signer_name,
        signer_email: form.signer_email,
        signer_role: form.signer_role || null
      });

      pushToast({
        title: "Signature request sent",
        description: "The signer has been emailed a signing link.",
        tone: "success"
      });

      setForm({
        signer_name: "",
        signer_email: "",
        signer_role: ""
      });
    } catch (err) {
      pushToast({
        title: "Failed to send request",
        description: err instanceof Error ? err.message : "Unknown error",
        tone: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl border bg-gray-50 p-4">
      <div className="text-sm font-medium">Send e-sign request</div>
      <Input
        placeholder="Signer name"
        value={form.signer_name}
        onChange={(e) => setForm({ ...form, signer_name: e.target.value })}
      />
      <Input
        placeholder="Signer email"
        type="email"
        value={form.signer_email}
        onChange={(e) => setForm({ ...form, signer_email: e.target.value })}
      />
      <Input
        placeholder="Signer role"
        value={form.signer_role}
        onChange={(e) => setForm({ ...form, signer_role: e.target.value })}
      />
      <Button type="submit" disabled={loading}>
        {loading ? "Sending..." : "Send signature request"}
      </Button>
    </form>
  );
}
