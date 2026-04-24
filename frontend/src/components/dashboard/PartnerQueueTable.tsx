"use client";

import { TableActionButton } from "@/components/ui/TableActionButton";

export function PartnerQueueTable({
  items,
  onApprove,
  onReject,
  busyId
}: {
  items: any[];
  onApprove: (partnerId: string) => void;
  onReject: (partnerId: string) => void;
  busyId?: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Firm</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((partner) => (
            <tr key={partner.id} className="border-t">
              <td className="px-4 py-3 font-medium">{partner.full_name}</td>
              <td className="px-4 py-3 text-gray-600">{partner.email}</td>
              <td className="px-4 py-3 text-gray-600">{partner.firm_name || "-"}</td>
              <td className="px-4 py-3 capitalize">{partner.approval_status}</td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <TableActionButton
                    label="Approve"
                    tone="success"
                    disabled={busyId === partner.id}
                    onClick={() => onApprove(partner.id)}
                  />
                  <TableActionButton
                    label="Reject"
                    tone="danger"
                    disabled={busyId === partner.id}
                    onClick={() => onReject(partner.id)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
