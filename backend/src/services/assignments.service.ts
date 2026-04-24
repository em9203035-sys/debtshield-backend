import { db } from "../config/db.js";
import { findApprovedPartnerByJurisdiction } from "./partners.service.js";
import { createNotification } from "./notifications.service.js";
import { setAssignmentSla } from "./sla.service.js";

export async function assignEscalationToPartner(input: {
  await setAssignmentSla(assignment.id);
  escalation_id: string;
  partner_id: string;
}) {
  const { data: escalation, error: escError } = await db
    .from("escalations")
    .select(`
      *,
      invoices!inner(id, company_id, protected_transaction_id)
    `)
    .eq("id", input.escalation_id)
    .single();

  if (escError) throw new Error(escError.message);

  const { data: assignment, error } = await db
    .from("partner_assignments")
    .insert({
      escalation_id: input.escalation_id,
      partner_id: input.partner_id,
      status: "assigned"
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  const { error: escalationUpdateError } = await db
    .from("escalations")
    .update({
      assigned_partner_id: input.partner_id,
      stage: "partner_assigned",
      status: "in_progress"
    })
    .eq("id", input.escalation_id);

  if (escalationUpdateError) throw new Error(escalationUpdateError.message);

  const { data: partner, error: partnerError } = await db
    .from("partners")
    .select("*")
    .eq("id", input.partner_id)
    .single();

  if (partnerError) throw new Error(partnerError.message);

  const { data: partnerUser, error: partnerUserError } = await db
    .from("users")
    .select("*")
    .eq("email", partner.email)
    .single();

  if (!partnerUserError && partnerUser) {
    await createNotification({
      user_id: partnerUser.id,
      type: "assignment_created",
      title: "New escalation assigned",
      body: `A new escalation has been assigned for transaction ${escalation.invoices.protected_transaction_id}.`
    });
  }

  return assignment;
}

export async function autoAssignEscalation(escalationId: string) {
  const { data: escalation, error } = await db
    .from("escalations")
    .select(`
      *,
      invoices!inner(id, company_id, contract_id, protected_transaction_id),
      invoices:invoices!inner(
        id,
        contract_id
      )
    `)
    .eq("id", escalationId)
    .single();

  if (error) throw new Error(error.message);

  const { data: invoice, error: invoiceError } = await db
    .from("invoices")
    .select("*, contracts(*)")
    .eq("id", escalation.invoice_id)
    .single();

  if (invoiceError) throw new Error(invoiceError.message);

  const jurisdiction = invoice.contracts?.jurisdiction;
  if (!jurisdiction) return null;

  const partner = await findApprovedPartnerByJurisdiction(jurisdiction);
  if (!partner) return null;

  return assignEscalationToPartner({
    escalation_id: escalationId,
    partner_id: partner.id
  });
}
