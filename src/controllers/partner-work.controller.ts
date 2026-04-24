import { Request, Response } from "express";
import {
  listPartnerAssignments,
  acceptAssignment,
  completeAssignment
} from "../services/partner-work.service.js";

export async function getMyAssignments(req: Request, res: Response) {
  const data = await listPartnerAssignments({
    partner_email: (req as any).auth?.email,
    status: req.query.status as string | undefined
  });

  res.status(200).json({ success: true, data });
}

export async function patchMyAssignment(req: Request, res: Response) {
  const { assignment_id, status, partner_id } = req.body;

  const data =
    status === "completed"
      ? await completeAssignment({ assignment_id, partner_id })
      : await acceptAssignment({ assignment_id, partner_id });

  res.status(200).json({ success: true, data });
}
