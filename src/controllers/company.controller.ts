import type { Request, Response } from "express";
import { z } from "zod";
import {
  getMyCompany,
  inviteCompanyMember,
  listCompanyMembers,
  updateMyCompany
} from "../services/company.service.js";

export async function getCompany(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const company = await getMyCompany(req.auth.companyId);
  res.json(company);
}

export async function patchCompany(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const body = z.object({
    name: z.string().min(1).optional(),
    country: z.string().nullable().optional(),
    industry: z.string().nullable().optional()
  }).parse(req.body);

  const company = await updateMyCompany({
    company_id: req.auth.companyId,
    name: body.name,
    country: body.country,
    industry: body.industry,
    actor_user_id: req.auth.userId,
    actor_role: req.auth.role
  });

  res.json(company);
}

export async function getCompanyMembers(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const members = await listCompanyMembers(req.auth.companyId);
  res.json(members);
}

export async function postCompanyMember(req: Request, res: Response) {
  if (!req.auth?.companyId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const body = z.object({
    full_name: z.string().min(1),
    email: z.string().email(),
    member_role: z.enum(["owner", "admin", "member"])
  }).parse(req.body);

  const result = await inviteCompanyMember({
    company_id: req.auth.companyId,
    full_name: body.full_name,
    email: body.email,
    member_role: body.member_role,
    actor_user_id: req.auth.userId,
    actor_role: req.auth.role
  });

  res.status(201).json(result);
}
