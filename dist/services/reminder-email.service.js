import { db } from "../config/db.js";
import { sendEmail } from "./email.service.js";
import { invoiceReminderEmail } from "../emails/templates.js";
export async function sendReminderEmailForEscalation(escalationId) {
    const { data: escalation, error } = await db
        .from("escalations")
        .select(`
      *,
      invoices!inner(
        *,
        counterparties(*)
      )
    `)
        .eq("id", escalationId)
        .single();
    if (error)
        throw new Error(error.message);
    const recipient = escalation.invoices.counterparties?.email;
    if (!recipient)
        return { sent: false, reason: "No counterparty email" };
    const email = invoiceReminderEmail({
        transactionId: escalation.invoices.protected_transaction_id,
        amount: Number(escalation.invoices.amount),
        currency: escalation.invoices.currency,
        dueDate: escalation.invoices.due_date,
        stage: escalation.stage
    });
    await sendEmail({
        to: recipient,
        subject: email.subject,
        html: email.html
    });
    return { sent: true };
}
