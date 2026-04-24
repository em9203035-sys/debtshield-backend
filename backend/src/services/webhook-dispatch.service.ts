import Stripe from "stripe";
import { handleCheckoutCompleted } from "./payments.service.js";

export async function dispatchWebhookEvent(input: {
  provider: string;
  event_type: string;
  payload: any;
}) {
  if (input.provider === "stripe") {
    const event = input.payload as Stripe.Event;

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutCompleted({
        id: session.id,
        metadata: (session.metadata ?? {}) as Record<string, string>
      });
      return;
    }
  }

  if (input.provider === "external_callback") {
    return;
  }

  throw new Error(`Unhandled webhook event: ${input.provider}:${input.event_type}`);
}
