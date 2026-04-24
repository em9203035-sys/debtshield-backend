import { db } from "../config/db.js";
import { markInvoiceOverdue } from "../services/invoices.service.js";
import { createEscalation } from "../services/escalations.service.js";
import { progressEscalationReminder } from "../services/reminders.service.js";
import { autoAssignEscalation } from "../services/assignments.service.js";

export async function processOverdueInvoices() {
  const today = new Date().toISOString().slice(0, 10);

  const { data: overdueInvoices, error } = await db
    .from("invoices")
    .select("*")
    .lt("due_date", today)
    .in("payment_status", ["unpaid", "partial"]);

  if (error) throw new Error(error.message);

  let processed = 0;

  for (const invoice of overdueInvoices ?? []) {
    const updated = await markInvoiceOverdue(invoice.id);
    const escalation = await createEscalation({ invoice_id: updated.id });
    await progressEscalationReminder(escalation.id);
    await autoAssignEscalation(escalation.id);
    processed += 1;
  }

  return { processed };
}
