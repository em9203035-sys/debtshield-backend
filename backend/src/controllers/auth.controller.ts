import type { Request, Response } from "express";
import { z } from "zod";
import { bootstrapUserCompany, loginWithEmail } from "../services/auth.service.js";
import { ok } from "../lib/api-response.js";

const bootstrapSchema = z.object({
  full_name: z.string().min(1),
  email: z.string().email(),
  company_name: z.string().min(1),
  country: z.string().nullable().optional(),
  industry: z.string().nullable().optional(),
  role: z.enum(["client", "admin"]).optional()
});

const loginSchema = z.object({
  email: z.string().email()
});

export async function postBootstrap(req: Request, res: Response) {
  const body = bootstrapSchema.parse(req.body);
  const result = await bootstrapUserCompany(body);
  res.status(201).json(ok(result, undefined, req.requestId));
}

export async function postLogin(req: Request, res: Response) {
  const body = loginSchema.parse(req.body);
  const result = await loginWithEmail(body.email);
  res.json(ok(result, undefined, req.requestId));
}
