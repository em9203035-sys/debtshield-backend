import type { Request, Response } from "express";
import { z } from "zod";
import { parsePagination } from "../lib/pagination.js";
import {
  findPotentialDuplicates,
  searchCounterparties
} from "../services/counterparty-search.service.js";

export async function getCounterpartySearch(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { page, page_size } = parsePagination(req.query as Record<string, unknown>);
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const country = typeof req.query.country === "string" ? req.query.country : undefined;
  const risk_band = typeof req.query.risk_band === "string" ? req.query.risk_band : undefined;

  const result = await searchCounterparties({
    company_id: req.auth.companyId,
    q,
    country,
    risk_band,
    page,
    page_size
  });

  res.json(result);
}

export async function postCounterpartyDedupe(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const body = z.object({
    legal_name: z.string().min(1),
    email: z.string().email().nullable().optional()
  }).parse(req.body);

  const duplicates = await findPotentialDuplicates({
    company_id: req.auth.companyId,
    legal_name: body.legal_name,
    email: body.email ?? null
  });

  res.json({ duplicates });
}
