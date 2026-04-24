import type { Request, Response } from "express";
import { z } from "zod";
import { generateContractFromTemplate } from "../services/contract-generation.service.js";

export async function postGenerateContract(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const body = z.object({
    template_id: z.string().uuid(),
    title: z.string().min(1),
    counterparty_id: z.string().uuid().nullable().optional(),
    jurisdiction: z.string().nullable().optional(),
    variables: z.record(z.string())
  }).parse(req.body);

  const result = await generateContractFromTemplate({
    company_id: req.auth.companyId,
    template_id: body.template_id,
    title: body.title,
    counterparty_id: body.counterparty_id ?? null,
    jurisdiction: body.jurisdiction ?? null,
    variables: body.variables,
    actor_user_id: req.auth.userId,
    actor_role: req.auth.role
  });

  res.status(201).json(result);
}
