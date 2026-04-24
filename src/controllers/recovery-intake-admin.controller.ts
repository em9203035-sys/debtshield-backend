import { Request, Response } from "express";
import {
  listRecoveryIntakes,
  updateRecoveryIntakeStatus
} from "../services/recovery-intake-admin.service.js";

export async function getRecoveryIntakes(req: Request, res: Response) {
  const status = req.query.status as string | undefined;
  const data = await listRecoveryIntakes({ status });

  res.status(200).json({
    success: true,
    data
  });
}

export async function patchRecoveryIntakeStatus(req: Request, res: Response) {
  const id = req.params.id;
  const status = req.body.status as string;

  if (!status) {
    return res.status(400).json({
      success: false,
      error: "Missing status"
    });
  }

  const data = await updateRecoveryIntakeStatus(id, status);

  res.status(200).json({
    success: true,
    data
  });
}
