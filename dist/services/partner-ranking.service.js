import { supabaseAdmin } from "../lib/supabase/admin.js";
export async function recomputePartnerScore(partnerId) {
    const { data: assignments, error } = await supabaseAdmin
        .from("assignments")
        .select("status")
        .eq("partner_id", partnerId);
    if (error) {
        throw new Error(`Failed to load partner assignments: ${error.message}`);
    }
    const total = assignments?.length ?? 0;
    const completed = assignments?.filter((a) => a.status === "completed").length ?? 0;
    const score = total === 0 ? 0 : (completed / total) * 100;
    const payload = {
        partner_id: partnerId,
        score: Number(score.toFixed(2)),
        assignments_total: total,
        completed_total: completed
    };
    const { data, error: upsertError } = await supabaseAdmin
        .from("partner_scores")
        .upsert(payload, { onConflict: "partner_id" })
        .select("*")
        .single();
    if (upsertError) {
        throw new Error(`Failed to update partner score: ${upsertError.message}`);
    }
    return data;
}
