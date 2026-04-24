import { db } from "../config/db.js";
import { notifyCompanyAdmins } from "./notifications.service.js";
export async function progressEscalationReminder(escalationId) {
    const { data: escalation, error } = await db
        .from("escalations")
        .select(`
      *,
      invoices!inner(id, company_id, protected_transaction_id, payment_status)
    `)
        .eq("id", escalationId)
        .single();
    if (error)
        throw new Error(error.message);
    if (escalation.invoices.payment_status === "paid") {
        const { data, error: updateError } = await db
            .from("escalations")
            .update({
            stage: "resolved",
            status: "resolved",
            resolution_notes: "Invoice paid before further escalation"
        })
            .eq("id", escalationId)
            .select()
            .single();
        if (updateError)
            throw new Error(updateError.message);
        return data;
    }
    let nextStage = escalation.stage;
    let reminderCount = escalation.reminder_count ?? 0;
    if (escalation.stage === "reminder_1") {
        nextStage = "reminder_2";
        reminderCount += 1;
    }
    else if (escalation.stage === "reminder_2") {
        nextStage = "final_notice";
        reminderCount += 1;
    }
    else {
        return escalation;
    }
    const { data, error: updateError } = await db
        .from("escalations")
        .update({
        stage: nextStage,
        reminder_count: reminderCount,
        next_action_at: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString()
    })
        .eq("id", escalationId)
        .select()
        .single();
    if (updateError)
        throw new Error(updateError.message);
    await notifyCompanyAdmins(escalation.invoices.company_id, {
        type: "escalation_progressed",
        title: "Escalation stage updated",
        body: `Transaction ${escalation.invoices.protected_transaction_id} moved to ${nextStage}.`
    });
    return data;
}
