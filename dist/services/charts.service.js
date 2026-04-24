import { db } from "../config/db.js";
export async function getCollectionsOverTime(companyId) {
    const { data, error } = await db
        .from("payments")
        .select(`
      amount,
      paid_at,
      invoices!inner(company_id)
    `)
        .eq("invoices.company_id", companyId)
        .eq("status", "paid")
        .order("paid_at", { ascending: true });
    if (error)
        throw new Error(error.message);
    const buckets = {};
    for (const row of data ?? []) {
        if (!row.paid_at)
            continue;
        const day = row.paid_at.slice(0, 10);
        buckets[day] = (buckets[day] ?? 0) + Number(row.amount);
    }
    return Object.entries(buckets).map(([date, total]) => ({ date, total }));
}
export async function getRiskBandDistribution(companyId) {
    const { data, error } = await db
        .from("counterparties")
        .select("risk_band")
        .eq("company_id", companyId);
    if (error)
        throw new Error(error.message);
    const counts = {
        low: 0,
        moderate: 0,
        high: 0,
        critical: 0
    };
    for (const row of data ?? []) {
        counts[row.risk_band] += 1;
    }
    return counts;
}
export async function getEscalationStageDistribution(companyId) {
    const { data, error } = await db
        .from("escalations")
        .select(`
      stage,
      invoices!inner(company_id)
    `)
        .eq("invoices.company_id", companyId);
    if (error)
        throw new Error(error.message);
    const counts = {};
    for (const row of data ?? []) {
        counts[row.stage] = (counts[row.stage] ?? 0) + 1;
    }
    return counts;
}
