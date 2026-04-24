import { db } from "../config/db.js";
export async function getDashboardAnalytics(companyId) {
    const [invoicesResult, escalationsResult, counterpartiesResult, riskResult] = await Promise.all([
        db.from("invoices").select("*").eq("company_id", companyId),
        db.from("escalations").select(`
      *,
      invoices!inner(company_id)
    `).eq("invoices.company_id", companyId),
        db.from("counterparties").select("*").eq("company_id", companyId),
        db.from("risk_events").select("*").eq("company_id", companyId)
    ]);
    if (invoicesResult.error)
        throw new Error(invoicesResult.error.message);
    if (escalationsResult.error)
        throw new Error(escalationsResult.error.message);
    if (counterpartiesResult.error)
        throw new Error(counterpartiesResult.error.message);
    if (riskResult.error)
        throw new Error(riskResult.error.message);
    const invoices = invoicesResult.data ?? [];
    const escalations = escalationsResult.data ?? [];
    const counterparties = counterpartiesResult.data ?? [];
    const riskEvents = riskResult.data ?? [];
    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter((i) => i.payment_status === "paid").length;
    const overdueInvoices = invoices.filter((i) => i.payment_status === "overdue" || i.payment_status === "escalated").length;
    const totalInvoiceValue = invoices.reduce((sum, i) => sum + Number(i.amount), 0);
    const collectedValue = invoices
        .filter((i) => i.payment_status === "paid")
        .reduce((sum, i) => sum + Number(i.amount), 0);
    const criticalCounterparties = counterparties.filter((c) => c.risk_band === "critical").length;
    const highRiskCounterparties = counterparties.filter((c) => c.risk_band === "high").length;
    return {
        totals: {
            total_invoices: totalInvoices,
            paid_invoices: paidInvoices,
            overdue_invoices: overdueInvoices,
            total_invoice_value: totalInvoiceValue,
            collected_value: collectedValue,
            active_escalations: escalations.filter((e) => e.status === "open" || e.status === "in_progress").length,
            counterparties: counterparties.length,
            high_risk_counterparties: highRiskCounterparties,
            critical_counterparties: criticalCounterparties,
            risk_events: riskEvents.length
        }
    };
}
export async function getInvoiceStatusBreakdown(companyId) {
    const { data, error } = await db
        .from("invoices")
        .select("payment_status")
        .eq("company_id", companyId);
    if (error)
        throw new Error(error.message);
    const counts = {
        unpaid: 0,
        paid: 0,
        overdue: 0,
        partial: 0,
        escalated: 0
    };
    for (const row of data ?? []) {
        counts[row.payment_status] += 1;
    }
    return counts;
}
