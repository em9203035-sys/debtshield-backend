import type { Request, Response } from "express";
import { z } from "zod";
import {
  applyPartner,
  approvePartner,
  listPartners,
  rejectPartner
} from "../services/partners.service.js";

const applySchema = z.object({
  full_name: z.string().min(1),
  email: z.string().email(),
  firm_name: z.string().nullable().optional(),
  jurisdictions: z.array(z.string().min(1)).min(1),
  service_types: z.array(z.string().min(1)).min(1)
});

export async function postPartnerApplication(req: Request, res: Response) {
  const body = applySchema.parse(req.body);
  const partner = await applyPartner(body);
  res.status(201).json(partner);
}

export async function getPartners(req: Request, res: Response) {
  const status = req.query.status as "pending" | "approved" | "rejected" | undefined;
  const partners = await listPartners(status);
  res.json(partners);
}

export async function postPartnerApproval(req: Request, res: Response) {
  const body = z.object({
    partner_id: z.string().uuid()
  }).parse(req.body);

  const partner = await approvePartner(body.partner_id);
  res.json(partner);
}

export async function postPartnerRejection(req: Request, res: Response) {
  const body = z.object({
    partner_id: z.string().uuid()
  }).parse(req.body);

  const partner = await rejectPartner(body.partner_id);
  res.json(partner);
}
