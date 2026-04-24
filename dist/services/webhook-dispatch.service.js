import { handleCheckoutCompleted } from "./payments.service.js";
export async function dispatchWebhookEvent(input) {
    if (input.provider === "stripe") {
        const event = input.payload;
        if (event.type === "checkout.session.completed") {
            const session = event.data.object;
            await handleCheckoutCompleted({
                id: session.id,
                metadata: (session.metadata ?? {})
            });
            return;
        }
    }
    if (input.provider === "external_callback") {
        return;
    }
    throw new Error(`Unhandled webhook event: ${input.provider}:${input.event_type}`);
}
