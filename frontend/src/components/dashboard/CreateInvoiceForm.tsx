"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function CreateInvoiceForm({
  onCreated
}: {
  onCreated?: () => void;
}) {
  const [form, setForm] = useState({
    contract_id: "",
    counterparty_id: "",
    amount: "",
    currency: "USD",
    due_date: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await apiPost("/api/invoices", {
        contract_id: form.contract_id || null,
        counterparty_id: form.counterparty_id || null,
        amount: Number(form.amount),
        currency: form.currency,
        due_date: new Date(form.due_date).toISOString()
      });
      setForm({
        contract_id: "",
        counterparty_id: "",
        amount: "",
        currency: "USD",
        due_date: ""
      });
      onCreated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create invoice");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Create invoice</h2>

      <Input
        placeholder="Contract ID"
        value={form.contract_id}
        onChange={(e) => setForm({ ...form, contract_id: e.target.value })}
      />
      <Input
        placeholder="Counterparty ID"
        value={form.counterparty_id}
        onChange={(e) => setForm({ ...form, counterparty_id: e.target.value })}
      />
      <Input
        placeholder="Amount"
        type="number"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />
      <Input
        placeholder="Currency"
        value={form.currency}
        onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
      />
      <Input
        type="date"
        value={form.due_date}
        onChange={(e) => setForm({ ...form, due_date: e.target.value })}
      />

      {error && <div className="text-sm text-red-600">{error}</div>}

      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create invoice"}
      </Button>
    </form>
  );
}
