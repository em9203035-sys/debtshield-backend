import { db } from "../config/db.js";
export async function getPartnerScoreDashboard(partnerId) {
    const { data: metrics, error: metricsError } = await db
        .from("partner_metrics")
        .select("*")
        .eq("partner_id", partnerId)
        .single();
    if (metricsError)
        throw new Error(metricsError.message);
    const { data: history, error: historyError } = await db
        .from("partner_score_history")
        .select("*")
        .eq("partner_id", partnerId)
        .order("created_at", { ascending: true });
    if (historyError)
        throw new Error(historyError.message);
    const { data: assignments, error: assignmentsError } = await db
        .from("partner_assignments")
        .select("*")
        .eq("partner_id", partnerId)
        .order("assigned_at", { ascending: false })
        .limit(20);
    if (assignmentsError)
        throw new Error(assignmentsError.message);
    return {
        metrics,
        score_history: history ?? [],
        recent_assignments: assignments ?? []
    };
}
