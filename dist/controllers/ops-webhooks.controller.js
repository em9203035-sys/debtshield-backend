import { z } from "zod";
import { parsePagination } from "../lib/pagination.js";
import { ok } from "../lib/api-response.js";
import { deadLetterWebhookEvent, listWebhookEvents, retryWebhookEvent } from "../services/ops-webhooks.service.js";
export async function getWebhookEvents(req, res) {
    const { page, page_size } = parsePagination(req.query);
    const provider = typeof req.query.provider === "string" ? req.query.provider : undefined;
    const processed = typeof req.query.processed === "string" ? req.query.processed : undefined;
    const result = await listWebhookEvents({ provider, processed: processed, page, page_size });
    res.json(ok(result.items, { total: result.total, page, page_size }, req.requestId));
}
export async function postRetryWebhook(req, res) {
    const body = z.object({
        webhook_id: z.string().uuid()
    }).parse(req.body);
    const result = await retryWebhookEvent(body.webhook_id);
    res.json(ok(result, undefined, req.requestId));
}
export async function postDeadLetterWebhook(req, res) {
    const body = z.object({
        webhook_id: z.string().uuid()
    }).parse(req.body);
    const result = await deadLetterWebhookEvent(body.webhook_id);
    res.json(ok(result, undefined, req.requestId));
}
