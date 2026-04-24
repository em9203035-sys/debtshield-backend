import { Request, Response } from "express";
import { createAdminNote, listAdminNotes } from "../services/admin-notes.service.js";

export async function getAdminNotes(req: Request, res: Response) {
  const owner_type = req.query.owner_type as "recovery_intake" | "partner_application";
  const owner_id = req.query.owner_id as string;

  if (!owner_type || !owner_id) {
    return res.status(400).json({
      success: false,
      error: "owner_type and owner_id are required"
    });
  }

  const data = await listAdminNotes({ owner_type, owner_id });

  res.status(200).json({
    success: true,
    data
  });
}

export async function postAdminNote(req: Request, res: Response) {
  const { owner_type, owner_id, note } = req.body;

  if (!owner_type || !owner_id || !note) {
    return res.status(400).json({
      success: false,
      error: "owner_type, owner_id, and note are required"
    });
  }

  const auth = (req as any).auth || {};

  const data = await createAdminNote({
    owner_type,
    owner_id,
    note,
    author_user_id: auth.userId ?? null,
    author_email: auth.email ?? null
  });

  res.status(201).json({
    success: true,
    data
  });
}
