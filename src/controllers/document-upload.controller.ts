import { Request, Response } from "express";
import {
  finalizeUploadSchema,
  listDocumentsSchema,
  signedUploadRequestSchema
} from "../validation/document-upload.validation.js";
import {
  createSignedDownloadUrl,
  createSignedUploadTarget,
  finalizeUploadedDocument,
  listUploadedDocuments
} from "../services/document-upload.service.js";
import { supabaseAdmin } from "../lib/supabase/admin.js";

export async function createSignedUpload(req: Request, res: Response) {
  const parsed = signedUploadRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Invalid signed upload request",
      details: parsed.error.flatten()
    });
  }

  const result = await createSignedUploadTarget(parsed.data);

  return res.status(200).json({
    success: true,
    data: result
  });
}

export async function finalizeUpload(req: Request, res: Response) {
  const parsed = finalizeUploadSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Invalid finalize upload payload",
      details: parsed.error.flatten()
    });
  }

  const created = await finalizeUploadedDocument(parsed.data);

  return res.status(201).json({
    success: true,
    data: created
  });
}

export async function getDocuments(req: Request, res: Response) {
  const parsed = listDocumentsSchema.safeParse({
    owner_type: req.query.owner_type,
    owner_id: req.query.owner_id
  });

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Invalid document list query",
      details: parsed.error.flatten()
    });
  }

  const docs = await listUploadedDocuments(
    parsed.data.owner_type,
    parsed.data.owner_id
  );

  return res.status(200).json({
    success: true,
    data: docs
  });
}

export async function getDocumentDownloadUrl(req: Request, res: Response) {
  const id = req.params.id;

  const { data, error } = await supabaseAdmin
    .from("uploaded_documents")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return res.status(404).json({
      success: false,
      error: "Document not found"
    });
  }

  const url = await createSignedDownloadUrl(data.storage_bucket, data.storage_path);

  return res.status(200).json({
    success: true,
    data: { url }
  });
}
