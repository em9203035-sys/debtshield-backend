import type { Request, Response } from "express";
import { z } from "zod";
import {
  assignEscalationToPartner,
  autoAssignEscalation
} from "../services/assignments.service.js";

export async function postAssignEscalation(req: Request, res: Response) {
  const body = z.object({
    escalation_id: z.string().uuid(),
    partner_id: z.string().uuid()
  }).parse(req.body);

  const result = await assignEscalationToPartner(body);
  res.status(201).json(result);
}

export async function postAutoAssignEscalation(req: Request, res: Response) {
  const body = z.object({
    escalation_id: z.string().uuid()
  }).parse(req.body);

  const result = await autoAssignEscalation(body.escalation_id);
  res.json({ assigned: Boolean(result), result });
}
