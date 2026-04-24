import { Request, Response } from "express";
import {
  listPartnerApplications,
  updatePartnerApplicationStatus
} from "../services/partner-application-admin.service.js";

export async function getPartnerApplications(req: Request, res: Response) {
  const approval_status = req.query.approval_status as string | undefined;
  const data = await listPartnerApplications({ approval_status });

  res.status(200).json({
    success: true,
    data
  });
}

export async function patchPartnerApplicationStatus(
  req: Request,
  res: Response
) {
  const id = req.params.id;
  const approval_status = req.body.approval_status as string;

  if (!approval_status) {
    return res.status(400).json({
      success: false,
      error: "Missing approval_status"
    });
  }

  const data = await updatePartnerApplicationStatus(id, approval_status);

  res.status(200).json({
    success: true,
    data
  });
}
