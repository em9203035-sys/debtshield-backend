import { db } from "../config/db.js";

export async function storeWebhookEvent(input: {
  provider: string;
  event_id: string;
  event_type: string;
  payload: unknown;
}) {
  const { data, error } = await db
    .from("webhook_events")
    .upsert(
      {
        provider: input.provider,
        event_id: input.event_id,
        event_type: input.event_type,
        payload: input.payload,
        updated_at: new Date().toISOString()
      },
      { onConflict: "provider,event_id" }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function markWebhookProcessed(id: string) {
  const { error } = await db
    .from("webhook_events")
    .update({
      processed: true,
      updated_at: new Date().toISOString(),
      last_error: null
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function markWebhookFailed(input: {
  id: string;
  attempts: number;
  errorMessage: string;
}) {
  const nextRetryAt = new Date(Date.now() + Math.min(2 ** input.attempts, 60) * 60 * 1000).toISOString();

  const { error } = await db
    .from("webhook_events")
    .update({
      processed: false,
      processing_attempts: input.attempts,
      last_error: input.errorMessage,
      next_retry_at: nextRetryAt,
      updated_at: new Date().toISOString()
    })
    .eq("id", input.id);

  if (error) throw new Error(error.message);
}

export async function getRetryableWebhookEvents(limit = 25) {
  const now = new Date().toISOString();

  const { data, error } = await db
    .from("webhook_events")
    .select("*")
    .eq("processed", false)
    .or(`next_retry_at.is.null,next_retry_at.lt.${now}`)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) throw new Error(error.message);
  return data ?? [];
}
