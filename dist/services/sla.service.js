import { db } from "../config/db.js";
import { notifyPartnerByEmail, notifyCompanyAdmins } from "./notifications.service.js";
const ACCEPTANCE_SLA_HOURS = 24;
export async function setAssignmentSla(assignmentId) {
    const slaDueAt = new Date(Date.now() + ACCEPTANCE_SLA_HOURS * 60 * 60 * 1000).toISOString();
    const { data, error } = await db
        .from("partner_assignments")
        .update({ sla_due_at: slaDueAt })
        .eq("id", assignmentId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
export async function processAssignmentSlaBreaches() {
    const now = new Date().toISOString();
    const { data, error } = await db
        .from("partner_assignments")
        .select(`
      *,
      partners!inner(email),
      escalations!inner(
        *,
        invoices!inner(company_id, protected_transaction_id)
      )
    `)
        .eq("status", "assigned")
        .lt("sla_due_at", now);
    if (error)
        throw new Error(error.message);
    for (const assignment of data ?? []) {
        await notifyPartnerByEmail(assignment.partners.email, {
            type: "sla_breach_warning",
            title: "Assignment SLA overdue",
            body: `Your assignment for ${assignment.escalations.invoices.protected_transaction_id} is overdue for acceptance.`,
            send_email: true
        });
        await notifyCompanyAdmins(assignment.escalations.invoices.company_id, {
            type: "partner_sla_breach",
            title: "Partner acceptance delay",
            body: `Assignment for ${assignment.escalations.invoices.protected_transaction_id} has breached acceptance SLA.`,
            send_email: true
        });
    }
    return { processed: (data ?? []).length };
}
