import type { Request, Response } from "express";
import {
  getCollectionsOverTime,
  getEscalationStageDistribution,
  getRiskBandDistribution
} from "../services/charts.service.js";

export async function getCollectionsChart(req: Request, res: Response) {
  if (!req.auth?.companyId) return res.status(403).json({ error: "Forbidden" });
  const result = await getCollectionsOverTime(req.auth.companyId);
  res.json(result);
}

export async function getRiskBandChart(req: Request, res: Response) {
  if (!req.auth?.companyId) return res.status(403).json({ error: "Forbidden" });
  const result = await getRiskBandDistribution(req.auth.companyId);
  res.json(result);
}

export async function getEscalationStageChart(req: Request, res: Response) {
  if (!req.auth?.companyId) return res.status(403).json({ error: "Forbidden" });
  const result = await getEscalationStageDistribution(req.auth.companyId);
  res.json(result);
}
