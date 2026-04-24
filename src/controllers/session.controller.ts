import type { Request, Response } from "express";
import { z } from "zod";
import { logoutSession, rotateRefreshToken } from "../services/session.service.js";
import { db } from "../config/db.js";
import { ok } from "../lib/api-response.js";
import { UnauthorizedError } from "../lib/app-error.js";

export async function postRefreshToken(req: Request, res: Response) {
  const body = z.object({
    refresh_token: z.string().min(1)
  }).parse(req.body);

  const result = await rotateRefreshToken(body.refresh_token);
  res.json(ok(result, undefined, req.requestId));
}

export async function postLogout(req: Request, res: Response) {
  const body = z.object({
    access_token: z.string().optional(),
    refresh_token: z.string().optional()
  }).parse(req.body);

  const result = await logoutSession(body);
  res.json(ok(result, undefined, req.requestId));
}

export async function postLogoutAll(req: Request, res: Response) {
  if (!req.auth?.userId) {
    throw new UnauthorizedError();
  }

  await db.from("user_sessions").delete().eq("user_id", req.auth.userId);
  await db
    .from("refresh_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("user_id", req.auth.userId)
    .is("revoked_at", null);

  res.json(ok({ ok: true }, undefined, req.requestId));
}
