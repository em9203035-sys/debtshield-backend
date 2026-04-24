import type { Request, Response } from "express";
import { z } from "zod";
import {
  getRiskScore,
  recomputeCounterpartyRisk
} from "../services/risk.service.js";

export async function getRisk(req: Request, res: Response) {
  const counterpartyId = z.string().uuid().parse(req.query.counterparty_id);
  const score = await getRiskScore(counterpartyId);
  res.json(score);
}

export async function recomputeRisk(req: Request, res: Response) {
  const body = z.object({
    counterparty_id: z.string().uuid()
  }).parse(req.body);

  const result = await recomputeCounterpartyRisk(body.counterparty_id);
  res.json(result);
}
