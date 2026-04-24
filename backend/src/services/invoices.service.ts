import { db } from "../config/db.js";
import { generateProtectedTransactionId } from "../lib/protected-transaction-id.js";
import { logRiskEvent, recomputeCounterpartyRisk } from "./risk.service.js";

export async function createInvoice(input: {
  company_id: string;
  contract_id?: string | null;
  counterparty_id?: string | null;
  amount: number;
  currency?: string;
  due_date: string;
}) {
  const protectedTransactionId = generateProtectedTransactionId();

  const { data, error } = await db
    .from("invoices")
    .insert({
      company_id: input.company_id,
      contract_id: input.contract_id ?? null,
      counterparty_id: input.counterparty_id ?? null,
      protected_transaction_id: protectedTransactionId,
      amount: input.amount,
      currency: input.currency ?? "USD",
      due_date: input.due_date,
      payment_status: "unpaid"
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (input.counterparty_id) {
    await logRiskEvent({
      company_id: input.company_id,
      counterparty_id: input.counterparty_id,
      invoice_id: data.id,
      event_type: "invoice_created",
      severity: 10,
      details: `Invoice ${protectedTransactionId} created`
    });

    await recomputeCounterpartyRisk(input.counterparty_id);
  }

  return data;
}

export async function listInvoices(companyId: string) {
  const { data, error } = await db
    .from("invoices")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getInvoiceById(id: string) {
  const { data, error } = await db
    .from("invoices")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateInvoicePaymentLink(invoiceId: string, paymentLink: string) {
  const { data, error } = await db
    .from("invoices")
    .update({ payment_link: paymentLink })
    .eq("id", invoiceId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function markInvoicePaid(invoiceId: string) {
  const { data, error } = await db
    .from("invoices")
    .update({ payment_status: "paid" })
    .eq("id", invoiceId)
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (data.counterparty_id) {
    await recomputeCounterpartyRisk(data.counterparty_id);
  }

  return data;
}

export async function markInvoiceOverdue(invoiceId: string) {
  const { data, error } = await db
    .from("invoices")
    .update({ payment_status: "overdue" })
    .eq("id", invoiceId)
    .neq("payment_status", "paid")
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (data.counterparty_id) {
    await logRiskEvent({
      company_id: data.company_id,
      counterparty_id: data.counterparty_id,
      invoice_id: data.id,
      event_type: "invoice_overdue",
      severity: 60,
      details: `Invoice ${data.protected_transaction_id} became overdue`
    });

    await recomputeCounterpartyRisk(data.counterparty_id);
  }

  return data;
}

export async function listInvoices(input: {
  companyId: string;
  page?: number;
  page_size?: number;
  payment_status?: string;
  counterparty_id?: string;
}) {
  const page = input.page ?? 1;
  const pageSize = input.page_size ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = db
    .from("invoices")
    .select("*", { count: "exact" })
    .eq("company_id", input.companyId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (input.payment_status) {
    query = query.eq("payment_status", input.payment_status);
  }

  if (input.counterparty_id) {
    query = query.eq("counterparty_id", input.counterparty_id);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  return {
    items: data ?? [],
    total: count ?? 0,
    page,
    page_size: pageSize
  };
}

import { NotFoundError } from "../lib/app-error.js";

export async function updateInvoice(
  id: string,
  input: {
    amount?: number;
    currency?: string;
    due_date?: string;
    payment_status?: "unpaid" | "paid" | "overdue" | "partial" | "escalated";
  }
) {
  const { data, error } = await db
    .from("invoices")
    .update({
      ...(typeof input.amount !== "undefined" ? { amount: input.amount } : {}),
      ...(typeof input.currency !== "undefined" ? { currency: input.currency } : {}),
      ...(typeof input.due_date !== "undefined" ? { due_date: input.due_date } : {}),
      ...(typeof input.payment_status !== "undefined"
        ? { payment_status: input.payment_status }
        : {})
    })
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Invoice not found");
  return data;
}

export async function deleteInvoice(id: string) {
  const { data, error } = await db
    .from("invoices")
    .delete()
    .eq("id", id)
    .select()
    .single();

  if (error || !data) throw new NotFoundError("Invoice not found");
  return data;
}
