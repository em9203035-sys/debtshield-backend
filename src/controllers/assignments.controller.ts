import { Request, Response } from "express";
import {
  listAssignments,
  createAssignment,
  updateAssignmentStatus
} from "../services/assignments.service.js";

export async function getAssignments(_req: Request, res: Response) {
  const data = await listAssignments();
  res.status(200).json({ success: true, data });
}

export async function postAssignment(req: Request, res: Response) {
  const created = await createAssignment(req.body);
  res.status(201).json({ success: true, data: created });
}

export async function patchAssignmentStatus(req: Request, res: Response) {
  const updated = await updateAssignmentStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: updated });
}
