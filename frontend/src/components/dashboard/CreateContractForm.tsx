"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";
import { uploadContractFile } from "@/lib/storage";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export function CreateContractForm({
  onCreated
}: {
  onCreated?: () => void;
}) {
  const { pushToast } = useToast();

  const [form, setForm] = useState({
    title: "",
    counterparty_id: "",
    jurisdiction: "",
    protected_flag: true
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let filePath: string | null = null;

      if (file) {
        const uploaded = await uploadContractFile(file);
        filePath = uploaded.file_path;
      }

      await apiPost("/api/contracts", {
        title: form.title,
        counterparty_id: form.counterparty_id || null,
        jurisdiction: form.jurisdiction || null,
        file_url: filePath,
        protected_flag: form.protected_flag
      });

      setForm({
        title: "",
        counterparty_id: "",
        jurisdiction: "",
        protected_flag: true
      });
      setFile(null);

      pushToast({
        title: "Contract created",
        description: "The contract was added successfully.",
        tone: "success"
      });

      onCreated?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create contract";
      setError(message);
      pushToast({
        title: "Contract creation failed",
        description: message,
        tone: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Create contract</h2>

      <Input
        placeholder="Title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <Input
        placeholder="Counterparty ID"
        value={form.counterparty_id}
        onChange={(e) => setForm({ ...form, counterparty_id: e.target.value })}
      />
      <Input
        placeholder="Jurisdiction"
        value={form.jurisdiction}
        onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
      />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="block w-full rounded-xl border bg-white px-3 py-2 text-sm"
      />

      {error && <div className="text-sm text-red-600">{error}</div>}

      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create contract"}
      </Button>
    </form>
  );
}
