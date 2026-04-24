import type { Request, Response } from "express";
import { z } from "zod";
import {
  archiveContract,
  createContract,
  deleteContract,
  getContractById,
  listContracts,
  updateContract
} from "../services/contracts.service.js";
import { ok } from "../lib/api-response.js";
import { assertCompanyAccess } from "../lib/permissions.js";

const createContractSchema = z.object({
  counterparty_id: z.string().uuid().nullable().optional(),
  title: z.string().min(1),
  jurisdiction: z.string().nullable().optional(),
  file_url: z.string().nullable().optional(),
  protected_flag: z.boolean().optional()
});

const updateContractSchema = z.object({
  title: z.string().min(1).optional(),
  jurisdiction: z.string().nullable().optional(),
  file_url: z.string().nullable().optional()
});

export async function postContract(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    throw new Error("Forbidden");
  }

  const body = createContractSchema.parse(req.body);

  const contract = await createContract({
    company_id: req.auth.companyId,
    counterparty_id: body.counterparty_id ?? null,
    title: body.title,
    jurisdiction: body.jurisdiction ?? null,
    file_url: body.file_url ?? null,
    protected_flag: body.protected_flag ?? false
  });

  res.status(201).json(ok(contract, undefined, req.requestId));
}

export async function getContracts(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    throw new Error("Forbidden");
  }

  const contracts = await listContracts(req.auth.companyId);
  res.json(ok(contracts, undefined, req.requestId));
}

export async function patchContract(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);
  const body = updateContractSchema.parse(req.body);

  const existing = await getContractById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const updated = await updateContract(id, body);
  res.json(ok(updated, undefined, req.requestId));
}

export async function postArchiveContract(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);

  const existing = await getContractById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const archived = await archiveContract(id);
  res.json(ok(archived, undefined, req.requestId));
}

export async function removeContract(req: Request, res: Response) {
  const id = z.string().uuid().parse(req.params.id);

  const existing = await getContractById(id);
  assertCompanyAccess(req.auth?.companyId ?? null, existing.company_id);

  const deleted = await deleteContract(id);
  res.json(ok(deleted, undefined, req.requestId));
}
