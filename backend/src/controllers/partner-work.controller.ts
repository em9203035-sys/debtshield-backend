import type { Request, Response } from "express";
import { z } from "zod";
import { parsePagination } from "../lib/pagination.js";
import {
  listMyAssignments,
  updateMyAssignment
} from "../services/partner-work.service.js";

export async function getMyAssignments(req: Request, res: Response) {
  if (!req.auth?.email || req.auth.role !== "partner") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { page, page_size } = parsePagination(req.query as Record<string, unknown>);
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  const result = await listMyAssignments({
    partner_email: req.auth.email,
    page,
    page_size,
    status
  });

  res.json(result);
}

export async function patchMyAssignment(req: Request, res: Response) {
  if (!req.auth?.email || req.auth.role !== "partner") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const body = z.object({
    assignment_id: z.string().uuid(),
    status: z.enum(["accepted", "declined", "completed"]),
    notes: z.string().nullable().optional()
  }).parse(req.body);

  const result = await updateMyAssignment({
    partner_email: req.auth.email,
    assignment_id: body.assignment_id,
    status: body.status,
    notes: body.notes ?? null
  });

  res.json(result);
}
