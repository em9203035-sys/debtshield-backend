import { db } from "../config/db.js";
import { calculateRisk } from "../lib/risk-rules.js";
export async function recomputeCounterpartyRisk(counterpartyId) {
    const { data: counterparty, error: cpError } = await db
        .from("counterparties")
        .select("*")
        .eq("id", counterpartyId)
        .single();
    if (cpError)
        throw new Error(cpError.message);
    const { data: invoices, error: invoicesError } = await db
        .from("invoices")
        .select("id, amount, payment_status")
        .eq("counterparty_id", counterpartyId);
    if (invoicesError)
        throw new Error(invoicesError.message);
    const { data: contracts, error: contractsError } = await db
        .from("contracts")
        .select("id, protected_flag, status")
        .eq("counterparty_id", counterpartyId);
    if (contractsError)
        throw new Error(contractsError.message);
    const priorOverdueCount = invoices?.filter((i) => i.payment_status === "overdue" || i.payment_status === "escalated")
        .length ?? 0;
    const disputeCount = contracts?.filter((c) => c.status === "disputed").length ?? 0;
    const latestInvoiceAmount = Number(invoices?.[0]?.amount ?? 0);
    const hasSignedContract = (contracts?.length ?? 0) > 0;
    const isCrossBorder = Boolean(counterparty.country);
    const result = calculateRisk({
        hasSignedContract,
        priorOverdueCount,
        amount: latestInvoiceAmount,
        isCrossBorder,
        disputeCount
    });
    const { error: upsertError } = await db
        .from("risk_scores")
        .upsert({
        counterparty_id: counterpartyId,
        score: result.score,
        risk_band: result.band,
        rationale: result.rationale.join("; "),
        updated_at: new Date().toISOString()
    }, { onConflict: "counterparty_id" });
    if (upsertError)
        throw new Error(upsertError.message);
    const { error: cpUpdateError } = await db
        .from("counterparties")
        .update({ risk_band: result.band })
        .eq("id", counterpartyId);
    if (cpUpdateError)
        throw new Error(cpUpdateError.message);
    return result;
}
export async function logRiskEvent(input) {
    const { data, error } = await db
        .from("risk_events")
        .insert({
        company_id: input.company_id,
        counterparty_id: input.counterparty_id ?? null,
        invoice_id: input.invoice_id ?? null,
        event_type: input.event_type,
        severity: input.severity,
        details: input.details ?? null
    })
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
export async function getRiskScore(counterpartyId) {
    const { data, error } = await db
        .from("risk_scores")
        .select("*")
        .eq("counterparty_id", counterpartyId)
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
