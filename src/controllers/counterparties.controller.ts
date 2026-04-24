import type { Request, Response } from "express";
import { z } from "zod";
import {
  createCounterparty,
  deleteCounterparty,
  getCounterpartyById,
  listCounterparties,
  updateCounterparty
} from "../services/counterparties.service.js";
import { ok } from "../lib/api-response.js";
import { assertCompanyAccess } from "../lib/permissions.js";

const createCounterpartySchema = z.object({
  legal_name: z.string().min(1),
  email: z.string().email().nullable().optional(),
  country: z.string().nullable().optional()
});

const updateCounterpartySchema = z.object({
  legal_name: z.string().min(1).optional(),
  email: z.string().email().nullable().optional(),
  country: z.string().nullable().optional()
});

export async function postCounterparty(req: Request, res: Response) {
  const body = createCounterpartySchema.parse(req.body);

  if (!req.auth?.companyId) {
    throw new Error("Forbidden");
  }

  const counterparty = await createCounterparty({
    company_id: req.auth.companyId,
    legal_name: body.legal_name,
    email: body.email ?? null,
    country: body.country ?? null
  });

  res.status(201).json(ok(counterparty, undefined, req.requestId));
}

export async function getCounterparties(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    throw new Error("Forbidden");
  }

  const counterparties = await listCounterparties(req.auth.companyId);
  res.json(ok(counterparties, undefined, req.requestId));
}

export async function patchCounterparty(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);
  const body = updateCounterpartySchema.parse(req.body);

  const existing = await getCounterpartyById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const updated = await updateCounterparty(id, body);
  res.json(ok(updated, undefined, req.requestId));
}

export async function removeCounterparty(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);

  const existing = await getCounterpartyById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const deleted = await deleteCounterparty(id);
  res.json(ok(deleted, undefined, req.requestId));
}
