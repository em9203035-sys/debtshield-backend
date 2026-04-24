import type { Request, Response } from "express";
import {
  getDashboardAnalytics,
  getInvoiceStatusBreakdown
} from "../services/analytics.service.js";

export async function getDashboardSummary(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const result = await getDashboardAnalytics(req.auth.companyId);
  res.json(result);
}

export async function getDashboardInvoiceBreakdown(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const result = await getInvoiceStatusBreakdown(req.auth.companyId);
  res.json(result);
}
