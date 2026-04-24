import { db } from "../config/db.js";
import { recomputeCounterpartyRisk, logRiskEvent } from "./risk.service.js";
import { escalationsCreatedCounter } from "../observability/metrics.js";
export async function createEscalation(input) {
    const { data: invoice, error: invoiceError } = await db
        .from("invoices")
        .select("*")
        .eq("id", input.invoice_id)
        .single();
    escalationsCreatedCounter.inc();
    if (invoiceError)
        throw new Error(invoiceError.message);
    const { data: existing, error: existingError } = await db
        .from("escalations")
        .select("*")
        .eq("invoice_id", input.invoice_id)
        .in("status", ["open", "in_progress"]);
    if (existingError)
        throw new Error(existingError.message);
    if (existing && existing.length > 0) {
        return existing[0];
    }
    const { data, error } = await db
        .from("escalations")
        .insert({
        invoice_id: input.invoice_id,
        stage: "reminder_1",
        status: "open"
    })
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    await db
        .from("invoices")
        .update({ payment_status: "escalated" })
        .eq("id", input.invoice_id);
    if (invoice.counterparty_id) {
        await logRiskEvent({
            company_id: invoice.company_id,
            counterparty_id: invoice.counterparty_id,
            invoice_id: invoice.id,
            event_type: "escalation_created",
            severity: 80,
            details: `Escalation opened for ${invoice.protected_transaction_id}`
        });
        await recomputeCounterpartyRisk(invoice.counterparty_id);
    }
    return data;
}
export async function listEscalations(companyId) {
    const { data, error } = await db
        .from("escalations")
        .select(`
      *,
      invoices!inner(id, company_id, protected_transaction_id, amount, currency, due_date, payment_status)
    `)
        .eq("invoices.company_id", companyId)
        .order("created_at", { ascending: false });
    if (error)
        throw new Error(error.message);
    return data;
}
