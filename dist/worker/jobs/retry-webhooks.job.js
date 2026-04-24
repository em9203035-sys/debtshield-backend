import { getRetryableWebhookEvents, markWebhookProcessed, markWebhookFailed } from "../../services/webhook-events.service.js";
import { dispatchWebhookEvent } from "../../services/webhook-dispatch.service.js";
import { webhookRetriesCounter } from "../../observability/metrics.js";
export async function runRetryWebhooksJob() {
    const jobs = await getRetryableWebhookEvents();
    for (const job of jobs) {
        try {
            webhookRetriesCounter.inc({
                provider: job.provider,
                event_type: job.event_type
            });
            await dispatchWebhookEvent({
                provider: job.provider,
                event_type: job.event_type,
                payload: job.payload
            });
            await markWebhookProcessed(job.id);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : "Webhook retry failed";
            await markWebhookFailed({
                id: job.id,
                attempts: (job.processing_attempts ?? 0) + 1,
                errorMessage: message
            });
        }
    }
    return { processed: jobs.length };
}
