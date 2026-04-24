import { stripe } from "../config/stripe.js";
import { env } from "../config/env.js";
import { dispatchWebhookEvent } from "../services/webhook-dispatch.service.js";
import { storeWebhookEvent, markWebhookProcessed, markWebhookFailed } from "../services/webhook-events.service.js";
export async function stripeWebhook(req, res) {
    const signature = req.headers["stripe-signature"];
    if (!signature) {
        return res.status(400).send("Missing stripe-signature header");
    }
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, signature, env.STRIPE_WEBHOOK_SECRET);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Webhook signature verification failed";
        return res.status(400).send(message);
    }
    const stored = await storeWebhookEvent({
        provider: "stripe",
        event_id: event.id,
        event_type: event.type,
        payload: event
    });
    try {
        await dispatchWebhookEvent({
            provider: "stripe",
            event_type: event.type,
            payload: event
        });
        await markWebhookProcessed(stored.id);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Webhook processing failed";
        await markWebhookFailed({
            id: stored.id,
            attempts: (stored.processing_attempts ?? 0) + 1,
            errorMessage: message
        });
    }
    return res.json({ received: true });
}
export async function externalCallbackWebhook(req, res) {
    const eventId = req.header("X-Event-Id");
    const eventType = req.header("X-Event-Type") ?? "external.callback";
    if (!eventId) {
        return res.status(400).json({ error: "Missing X-Event-Id header" });
    }
    const stored = await storeWebhookEvent({
        provider: "external_callback",
        event_id: eventId,
        event_type: eventType,
        payload: req.body
    });
    try {
        await dispatchWebhookEvent({
            provider: "external_callback",
            event_type: eventType,
            payload: req.body
        });
        await markWebhookProcessed(stored.id);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "External callback processing failed";
        await markWebhookFailed({
            id: stored.id,
            attempts: (stored.processing_attempts ?? 0) + 1,
            errorMessage: message
        });
    }
    return res.json({ received: true });
}
