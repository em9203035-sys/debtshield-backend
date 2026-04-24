import crypto from "crypto";
import { supabaseAdmin } from "../lib/supabase/admin.js";
import {
  FinalizeUploadInput,
  SignedUploadRequestInput
} from "../validation/document-upload.validation.js";

function sanitizeFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function resolveBucket(ownerType: "recovery_intake" | "partner_application") {
  return ownerType === "recovery_intake"
    ? "recovery-documents"
    : "partner-documents";
}

export async function createSignedUploadTarget(input: SignedUploadRequestInput) {
  const bucket = resolveBucket(input.owner_type);
  const safeName = sanitizeFilename(input.original_filename);
  const randomId = crypto.randomUUID();

  const storagePath =
    `${input.owner_type}/${input.owner_id}/${randomId}-${safeName}`;

  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    throw new Error(`Failed to create signed upload URL: ${error?.message || "unknown error"}`);
  }

  return {
    bucket,
    storage_path: storagePath,
    token: data.token,
    signed_url: data.signedUrl,
    path: data.path
  };
}

export async function finalizeUploadedDocument(input: FinalizeUploadInput) {
  const { data, error } = await supabaseAdmin
    .from("uploaded_documents")
    .insert({
      owner_type: input.owner_type,
      owner_id: input.owner_id,
      document_type: input.document_type,
      original_filename: input.original_filename,
      storage_bucket: input.storage_bucket,
      storage_path: input.storage_path,
      mime_type: input.mime_type ?? null,
      file_size_bytes: input.file_size_bytes ?? null,
      uploaded_by_email: input.uploaded_by_email ?? null
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to finalize uploaded document: ${error.message}`);
  }

  return data;
}

export async function listUploadedDocuments(
  ownerType: "recovery_intake" | "partner_application",
  ownerId: string
) {
  const { data, error } = await supabaseAdmin
    .from("uploaded_documents")
    .select("*")
    .eq("owner_type", ownerType)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list documents: ${error.message}`);
  }

  return data ?? [];
}

export async function createSignedDownloadUrl(
  bucket: string,
  path: string
) {
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 10);

  if (error || !data) {
    throw new Error(`Failed to create signed download URL: ${error?.message || "unknown error"}`);
  }

  return data.signedUrl;
}
