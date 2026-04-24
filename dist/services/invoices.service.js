import { supabaseAdmin } from "../lib/supabase/admin.js";
export async function listInvoices(input) {
    let query = supabaseAdmin
        .from("invoices")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false });
    if (input?.company_id) {
        query = query.eq("company_id", input.company_id);
    }
    if (input?.payment_status) {
        query = query.eq("payment_status", input.payment_status);
    }
    if (input?.counterparty_id) {
        query = query.eq("counterparty_id", input.counterparty_id);
    }
    const { data, error, count } = await query;
    if (error) {
        throw new Error(`Failed to list invoices: ${error.message}`);
    }
    return {
        items: data ?? [],
        total: count ?? 0
    };
}
export async function getInvoiceById(id) {
    const { data, error } = await supabaseAdmin
        .from("invoices")
        .select("*")
        .eq("id", id)
        .single();
    if (error)
        throw new Error(`Failed to get invoice: ${error.message}`);
    return data;
}
export async function createInvoice(input) {
    const { data, error } = await supabaseAdmin
        .from("invoices")
        .insert(input)
        .select("*")
        .single();
    if (error)
        throw new Error(`Failed to create invoice: ${error.message}`);
    return data;
}
export async function updateInvoice(id, input) {
    const { data, error } = await supabaseAdmin
        .from("invoices")
        .update(input)
        .eq("id", id)
        .select("*")
        .single();
    if (error)
        throw new Error(`Failed to update invoice: ${error.message}`);
    return data;
}
export async function deleteInvoice(id) {
    const { error } = await supabaseAdmin
        .from("invoices")
        .delete()
        .eq("id", id);
    if (error)
        throw new Error(`Failed to delete invoice: ${error.message}`);
    return { id };
}
export async function updateInvoicePaymentLink(id, payment_link) {
    return updateInvoice(id, { payment_link });
}
export async function markInvoicePaid(id) {
    return updateInvoice(id, { payment_status: "paid" });
}
