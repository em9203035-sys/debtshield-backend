import { db } from "../config/db.js";
export async function listWebhookEvents(input) {
    const page = input.page ?? 1;
    const pageSize = input.page_size ?? 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    let query = db
        .from("webhook_events")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);
    if (input.provider) {
        query = query.eq("provider", input.provider);
    }
    if (typeof input.processed !== "undefined") {
        query = query.eq("processed", input.processed === "true");
    }
    const { data, error, count } = await query;
    if (error)
        throw new Error(error.message);
    return {
        items: data ?? [],
        total: count ?? 0,
        page,
        page_size: pageSize
    };
}
export async function retryWebhookEvent(webhookId) {
    const { data, error } = await db
        .from("webhook_events")
        .update({
        processed: false,
        next_retry_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    })
        .eq("id", webhookId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
export async function deadLetterWebhookEvent(webhookId) {
    const { data, error } = await db
        .from("webhook_events")
        .update({
        next_retry_at: null,
        processed: false,
        updated_at: new Date().toISOString(),
        last_error: "Marked as dead-letter by admin"
    })
        .eq("id", webhookId)
        .select()
        .single();
    if (error)
        throw new Error(error.message);
    return data;
}
