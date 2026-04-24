import { Router } from "express";
import crypto from "crypto";
import { supabaseAdmin } from "../lib/supabase/admin.js";

const router = Router();

function bucketFor(ownerType: string) {
  return ownerType === "partner_application" ? "partner-documents" : "recovery-documents";
}

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

router.post("/signed-url", async (req, res) => {
  const { owner_type, owner_id, document_type, original_filename } = req.body || {};
  if (!owner_type || !owner_id || !document_type || !original_filename) {
    return res.status(400).json({ success: false, error: "Missing upload fields" });
  }

  const bucket = bucketFor(owner_type);
  const storagePath = `${owner_type}/${owner_id}/${crypto.randomUUID()}-${safeName(original_filename)}`;

  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    return res.status(500).json({ success: false, error: error?.message || "Failed to create signed URL" });
  }

  res.status(200).json({
    success: true,
    data: {
      bucket,
      storage_path: storagePath,
      token: data.token,
      signed_url: data.signedUrl,
      path: data.path
    }
  });
});

router.post("/finalize", async (req, res) => {
  const {
    owner_type,
    owner_id,
    document_type,
    original_filename,
    storage_bucket,
    storage_path,
    mime_type,
    file_size_bytes,
    uploaded_by_email
  } = req.body || {};

  const { data, error } = await supabaseAdmin
    .from("uploaded_documents")
    .insert({
      owner_type,
      owner_id,
      document_type,
      original_filename,
      storage_bucket,
      storage_path,
      mime_type: mime_type || null,
      file_size_bytes: file_size_bytes || null,
      uploaded_by_email: uploaded_by_email || null
    })
    .select("*")
    .single();

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  res.status(201).json({ success: true, data });
});

router.get("/", async (req, res) => {
  const owner_type = req.query.owner_type as string;
  const owner_id = req.query.owner_id as string;

  const { data, error } = await supabaseAdmin
    .from("uploaded_documents")
    .select("*")
    .eq("owner_type", owner_type)
    .eq("owner_id", owner_id)
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(500).json({ success: false, error: error.message });
  }

  res.status(200).json({ success: true, data: data || [] });
});

router.get("/:id/download-url", async (req, res) => {
  const { data: doc, error: docError } = await supabaseAdmin
    .from("uploaded_documents")
    .select("*")
    .eq("id", req.params.id)
    .single();

  if (docError || !doc) {
    return res.status(404).json({ success: false, error: "Document not found" });
  }

  const { data, error } = await supabaseAdmin.storage
    .from(doc.storage_bucket)
    .createSignedUrl(doc.storage_path, 600);

  if (error || !data) {
    return res.status(500).json({ success: false, error: error?.message || "Failed to create download URL" });
  }

  res.status(200).json({ success: true, data: { url: data.signedUrl } });
});

export default router;
