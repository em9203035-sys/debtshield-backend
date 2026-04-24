import { db } from "../config/db.js";
import { createAuditLog } from "./audit.service.js";
import { findBestPartnerByJurisdiction } from "./partner-ranking.service.js";
import { findApprovedPartnerByJurisdiction } from "./partners.service.js";
import { assignEscalationToPartner } from "./assignments.service.js";
import { notifyCompanyAdmins, notifyPartnerByEmail } from "./notifications.service.js";
import { slaBreachEmail } from "../emails/templates.js";
import { sendEmail } from "./email.service.js";

export async function reassignBreachedAssignments() {
  const now = new Date().toISOString();

  const { data: breached, error } = await db
    .from("partner_assignments")
    .select(`
      *,
      partners!inner(*),
      escalations!inner(
        *,
        invoices!inner(
          *,
          contracts(*)
        )
      )
    `)
    .eq("status", "assigned")
    .lt("sla_due_at", now);

  if (error) throw new Error(error.message);

  let reassigned = 0;

  for (const assignment of breached ?? []) {
    const jurisdiction = assignment.escalations.invoices.contracts?.jurisdiction;
    if (!jurisdiction) continue;

    const candidate = await findApprovedPartnerByJurisdiction(jurisdiction);
    if (!candidate || candidate.id === assignment.partner_id) {
      continue;
    }

    await db
      .from("partner_assignments")
      .update({ status: "declined", notes: "System reassigned after SLA breach" })
      .eq("id", assignment.id);

    await assignEscalationToPartner({
      escalation_id: assignment.escalation_id,
      partner_id: candidate.id
    });

    await createAuditLog({
      entity_type: "partner_assignment",
      entity_id: assignment.id,
      action: "assignment_reassigned_after_sla_breach",
      metadata: {
        from_partner_id: assignment.partner_id,
        to_partner_id: candidate.id,
        jurisdiction
    const candidate = await findBestPartnerByJurisdiction(jurisdiction, [assignment.partner_id]);
      }
    });

    await notifyCompanyAdmins(assignment.escalations.invoices.company_id, {
      type: "assignment_reassigned",
      title: "Matter reassigned after SLA breach",
      body: `Transaction ${assignment.escalations.invoices.protected_transaction_id} was reassigned after partner SLA breach.`,
      send_email: true
    });

    const email = slaBreachEmail({
      transactionId: assignment.escalations.invoices.protected_transaction_id
    });

    await notifyPartnerByEmail(assignment.partners.email, {
      type: "assignment_removed_after_sla_breach",
      title: email.subject,
      body: `Assignment removed after SLA breach for ${assignment.escalations.invoices.protected_transaction_id}.`,
      send_email: false
    });

    await sendEmail({
      to: assignment.partners.email,
      subject: email.subject,
      html: email.html
    });

    reassigned += 1;
  }

  return { reassigned };
}
