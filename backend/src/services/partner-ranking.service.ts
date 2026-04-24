import { db } from "../config/db.js";

export async function recomputePartnerScore(partnerId: string) {
  const { data: assignments, error } = await db
    .from("partner_assignments")
    .select("*")
    .eq("partner_id", partnerId);

  if (error) throw new Error(error.message);

  const rows = assignments ?? [];
  const assignmentsTotal = rows.length;
  const acceptedTotal = rows.filter((r) => r.status === "accepted" || r.status === "completed").length;
  const completedTotal = rows.filter((r) => r.status === "completed").length;
  const declinedTotal = rows.filter((r) => r.status === "declined").length;

  let totalAcceptanceHours = 0;
  let acceptanceCount = 0;
  let slaBreachesTotal = 0;

  for (const row of rows) {
    if (row.assigned_at && row.accepted_at) {
      const diff = (new Date(row.accepted_at).getTime() - new Date(row.assigned_at).getTime()) / (1000 * 60 * 60);
      totalAcceptanceHours += diff;
      acceptanceCount += 1;
    }

    if (row.sla_due_at && !row.accepted_at && row.status === "declined") {
      slaBreachesTotal += 1;
    }
  }

  const averageAcceptanceHours =
    acceptanceCount > 0 ? totalAcceptanceHours / acceptanceCount : 0;

  let score = 50;
  score += completedTotal * 2;
  score += acceptedTotal * 1;
  score -= declinedTotal * 2;
  score -= slaBreachesTotal * 4;
  score -= Math.min(averageAcceptanceHours, 48) / 4;

  const boundedScore = Math.max(0, Math.min(100, score));

  const { data, error: upsertError } = await db
    .from("partner_metrics")
    .upsert({
      partner_id: partnerId,
      assignments_total: assignmentsTotal,
      accepted_total: acceptedTotal,
      completed_total: completedTotal,
      declined_total: declinedTotal,
      sla_breaches_total: slaBreachesTotal,
      average_acceptance_hours: Number(averageAcceptanceHours.toFixed(2)),
      score: Number(boundedScore.toFixed(2)),
      updated_at: new Date().toISOString()
    }, { onConflict: "partner_id" })
    .select()
    .single();

  if (upsertError) throw new Error(upsertError.message);
  return data;
}

export async function findBestPartnerByJurisdiction(jurisdiction: string, excludePartnerIds: string[] = []) {
  let query = db
    .from("partners")
    .select(`
      *,
      partner_metrics(*)
    `)
    .eq("approval_status", "approved")
    .contains("jurisdictions", [jurisdiction]);

  if (excludePartnerIds.length > 0) {
    query = query.not("id", "in", `(${excludePartnerIds.join(",")})`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const ranked = (data ?? []).sort((a, b) => {
    const aScore = a.partner_metrics?.score ?? 50;
    const bScore = b.partner_metrics?.score ?? 50;
    return bScore - aScore;
  });

  return ranked[0] ?? null;
}

await db.from("partner_score_history").insert({
  partner_id: partnerId,
  score: Number(boundedScore.toFixed(2)),
  assignments_total: assignmentsTotal,
  accepted_total: acceptedTotal,
  completed_total: completedTotal,
  declined_total: declinedTotal,
  sla_breaches_total: slaBreachesTotal,
  average_acceptance_hours: Number(averageAcceptanceHours.toFixed(2))
});
