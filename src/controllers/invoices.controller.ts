import type { Request, Response } from "express";
import { z } from "zod";
import {
  createInvoice,
  deleteInvoice,
  getInvoiceById,
  listInvoices,
  updateInvoice
} from "../services/invoices.service.js";
import { parsePagination } from "../lib/pagination.js";
import { ok } from "../lib/api-response.js";
import { assertCompanyAccess } from "../lib/permissions.js";

const createInvoiceSchema = z.object({
  contract_id: z.string().uuid().nullable().optional(),
  counterparty_id: z.string().uuid().nullable().optional(),
  amount: z.number().positive(),
  currency: z.string().min(3).max(3).optional(),
  due_date: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date")
});

const updateInvoiceSchema = z.object({
  amount: z.number().positive().optional(),
  currency: z.string().min(3).max(3).optional(),
  due_date: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date").optional(),
  payment_status: z.enum(["unpaid", "paid", "overdue", "partial", "escalated"]).optional()
});

export async function postInvoice(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    throw new Error("Forbidden");
  }

  const body = createInvoiceSchema.parse(req.body);

  const invoice = await createInvoice({
    company_id: req.auth.companyId,
    contract_id: body.contract_id ?? null,
    counterparty_id: body.counterparty_id ?? null,
    amount: body.amount,
    currency: body.currency ?? "USD",
    due_date: body.due_date
  });

  res.status(201).json(ok(invoice, undefined, req.requestId));
}

export async function getInvoices(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    throw new Error("Forbidden");
  }

  const { page, page_size } = parsePagination(req.query as Record<string, unknown>);
  const payment_status =
    typeof req.query.payment_status === "string" ? req.query.payment_status : undefined;
  const counterparty_id =
    typeof req.query.counterparty_id === "string" ? req.query.counterparty_id : undefined;

  const invoices = await listInvoices({
    company_id: req.auth.companyId,
    page,
    page_size,
    payment_status,
    counterparty_id
  });

  res.json(ok(invoices.items, { total: invoices.total, page, page_size }, req.requestId));
}

export async function patchInvoice(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);
  const body = updateInvoiceSchema.parse(req.body);

  const existing = await getInvoiceById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const updated = await updateInvoice(id, body);
  res.json(ok(updated, undefined, req.requestId));
}

export async function removeInvoice(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);

  const existing = await getInvoiceById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const deleted = await deleteInvoice(id);
  res.json(ok(deleted, undefined, req.requestId));
}
