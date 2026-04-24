"use client";

import { Badge } from "@/components/ui/Badge";
import { TableActionButton } from "@/components/ui/TableActionButton";
import { apiPost } from "@/lib/api";
import { useToast } from "@/components/ui/ToastProvider";
import type { Invoice } from "@/lib/types";

function tone(status: Invoice["payment_status"]) {
  if (status === "paid") return "success";
  if (status === "overdue" || status === "escalated") return "danger";
  if (status === "partial") return "warning";
  return "neutral";
}

export function InvoiceTable({
  invoices,
  onRefresh
}: {
  invoices: Invoice[];
  onRefresh?: () => void;
}) {
  const { pushToast } = useToast();

  async function checkout(invoiceId: string) {
    try {
      const data = await apiPost<{ checkout_url: string }>(
        "/api/payments/create-checkout-session",
        { invoice_id: invoiceId }
      );

      pushToast({
        title: "Redirecting to payment",
        description: "Opening Stripe checkout.",
        tone: "success"
      });

      window.location.href = data.checkout_url;
    } catch (err) {
      pushToast({
        title: "Checkout failed",
        description: err instanceof Error ? err.message : "Could not create checkout session",
        tone: "error"
      });
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left">
          <tr>
            <th className="px-4 py-3">Transaction ID</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Due date</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="border-t">
              <td className="px-4 py-3 font-medium">{invoice.protected_transaction_id}</td>
              <td className="px-4 py-3">
                {invoice.currency} {invoice.amount}
              </td>
              <td className="px-4 py-3">{invoice.due_date}</td>
              <td className="px-4 py-3">
                <Badge tone={tone(invoice.payment_status)}>{invoice.payment_status}</Badge>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {invoice.payment_status !== "paid" && (
                    <TableActionButton
                      label="Pay now"
                      tone="success"
                      onClick={() => checkout(invoice.id)}
                    />
                  )}
                  {onRefresh && (
                    <TableActionButton
                      label="Refresh"
                      onClick={onRefresh}
                    />
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
