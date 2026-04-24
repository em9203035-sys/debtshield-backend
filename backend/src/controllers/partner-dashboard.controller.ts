import type { Request, Response } from "express";
import { db } from "../config/db.js";
import { getPartnerScoreDashboard } from "../services/partner-dashboard.service.js";

export async function getMyPartnerDashboard(req: Request, res: Response) {
  if (req.auth?.role !== "partner") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { data: partner, error } = await db
    .from("partners")
    .select("*")
    .eq("email", req.auth.email)
    .single();

  if (error) {
    return res.status(404).json({ error: "Partner profile not found" });
  }

  const result = await getPartnerScoreDashboard(partner.id);
  res.json(result);
}
