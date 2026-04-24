import { db } from "../config/db.js";
import { createAuditLog } from "./audit.service.js";
import { recomputePartnerScore } from "./partner-ranking.service.js";
import { recomputePartnerScore } from "./partner-ranking.service.js";

export async function listMyAssignments(input: {
  partner_email: string;
  page?: number;
  page_size?: number;
  status?: string;
}) {
  const page = input.page ?? 1;
  const pageSize = input.page_size ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: partner, error: partnerError } = await db
    .from("partners")
    .select("*")
    .eq("email", input.partner_email)
    .single();

  if (partnerError) throw new Error(partnerError.message);

  let query = db
    .from("partner_assignments")
    .select(`
      *,
      escalations!inner(
        *,
        invoices!inner(
          id,
          protected_transaction_id,
          amount,
          currency,
          due_date,
          payment_status,
          company_id
        )
      )
    `, { count: "exact" })
    .eq("partner_id", partner.id)
    .order("assigned_at", { ascending: false })
    .range(from, to);

  await recomputePartnerScore(input.partner_id);

  if (input.status) {
    query = query.eq("status", input.status);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    items: data ?? [],
    total: count ?? 0,
    page,
    page_size: pageSize
  };
}

export async function updateMyAssignment(input: {
  partner_email: string;
  assignment_id: string;
  status: "accepted" | "declined" | "completed";
  notes?: string | null;
}) {
  const patch: Record<string, unknown> = {
  status: input.status,
  notes: input.notes ?? null
};

if (input.status === "accepted") {
  patch.accepted_at = new Date().toISOString();
}

if (input.status === "completed") {
  patch.completed_at = new Date().toISOString();
}

  const { data: assignment, error } = await db
  .from("partner_assignments")
  .update(patch)
  .eq("id", input.assignment_id)
  .eq("partner_id", partner.id)
  .select()
  .single();

  if (partnerError) throw new Error(partnerError.message);

  await recomputePartnerScore(partner.id);

  const { data: assignment, error } = await db
    .from("partner_assignments")
    .update({
      status: input.status,
      notes: input.notes ?? null
    })
    .eq("id", input.assignment_id)
    .eq("partner_id", partner.id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  await createAuditLog({
    entity_type: "partner_assignment",
    entity_id: assignment.id,
    action: "partner_assignment_updated",
    metadata: {
      status: input.status,
      notes: input.notes ?? null
    }
  });

  return assignment;
}
