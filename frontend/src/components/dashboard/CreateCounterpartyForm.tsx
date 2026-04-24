"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function CreateCounterpartyForm({
  onCreated
}: {
  onCreated?: () => void;
}) {
  const [form, setForm] = useState({
    legal_name: "",
    email: "",
    country: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await apiPost("/api/counterparties", {
        legal_name: form.legal_name,
        email: form.email || null,
        country: form.country || null
      });

      setForm({
        legal_name: "",
        email: "",
        country: ""
      });

      onCreated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create counterparty");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Create counterparty</h2>

      <Input
        placeholder="Legal name"
        value={form.legal_name}
        onChange={(e) => setForm({ ...form, legal_name: e.target.value })}
      />
      <Input
        placeholder="Email"
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <Input
        placeholder="Country"
        value={form.country}
        onChange={(e) => setForm({ ...form, country: e.target.value })}
      />

      {error && <div className="text-sm text-red-600">{error}</div>}

      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create counterparty"}
      </Button>
    </form>
  );
}
