import type { Request, Response } from "express";
import {
  exportCounterpartiesCsv,
  exportInvoicesCsv
} from "../services/export.service.js";

export async function getExportInvoices(req: Request, res: Response) {
  if (!req.auth?.companyId) return res.status(403).json({ error: "Forbidden" });

  const csv = await exportInvoicesCsv(req.auth.companyId);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=invoices.csv");
  res.send(csv);
}

export async function getExportCounterparties(req: Request, res: Response) {
  if (!req.auth?.companyId) return res.status(403).json({ error: "Forbidden" });

  const csv = await exportCounterpartiesCsv(req.auth.companyId);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=counterparties.csv");
  res.send(csv);
}
