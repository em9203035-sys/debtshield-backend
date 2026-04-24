import { db } from "../config/db.js";
import { stripe } from "../config/stripe.js";
import { env } from "../config/env.js";
import { getInvoiceById, updateInvoicePaymentLink, markInvoicePaid } from "./invoices.service.js";
export async function createCheckoutSession(input) {
    const invoice = await getInvoiceById(input.invoice_id);
    const amountInCents = Math.round(Number(invoice.amount) * 100);
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        success_url: `${env.APP_BASE_URL}/dashboard/payments/success?invoice_id=${invoice.id}`,
        cancel_url: `${env.APP_BASE_URL}/dashboard/payments/cancel?invoice_id=${invoice.id}`,
        line_items: [
            {
                quantity: 1,
                price_data: {
                    currency: invoice.currency.toLowerCase(),
                    unit_amount: amountInCents,
                    product_data: {
                        name: `Protected Invoice ${invoice.protected_transaction_id}`
                    }
                }
            }
        ],
        metadata: {
            invoice_id: invoice.id,
            protected_transaction_id: invoice.protected_transaction_id
        }
    });
    await updateInvoicePaymentLink(invoice.id, session.url ?? "");
    const { error } = await db
        .from("payments")
        .insert({
        invoice_id: invoice.id,
        provider: "stripe",
        provider_reference: session.id,
        amount: Number(invoice.amount),
        status: "pending"
    });
    if (error)
        throw new Error(error.message);
    return {
        checkout_url: session.url,
        session_id: session.id
    };
}
export async function handleCheckoutCompleted(session) {
    const invoiceId = session.metadata?.invoice_id;
    if (!invoiceId)
        throw new Error("Missing invoice_id in session metadata");
    const { data: existingPayment, error: paymentLookupError } = await db
        .from("payments")
        .select("*")
        .eq("provider_reference", session.id)
        .single();
    if (paymentLookupError)
        throw new Error(paymentLookupError.message);
    const { error: paymentUpdateError } = await db
        .from("payments")
        .update({
        status: "paid",
        paid_at: new Date().toISOString()
    })
        .eq("id", existingPayment.id);
    if (paymentUpdateError)
        throw new Error(paymentUpdateError.message);
    await markInvoicePaid(invoiceId);
}
