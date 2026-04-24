import { z } from "zod";

export const signedUploadRequestSchema = z.object({
  owner_type: z.enum(["recovery_intake", "partner_application"]),
  owner_id: z.string().uuid(),
  document_type: z.string().min(2).max(100),
  original_filename: z.string().min(1).max(255),
  mime_type: z.string().min(1).max(255),
  file_size_bytes: z.number().int().positive().max(25 * 1024 * 1024) // 25 MB
});

export const finalizeUploadSchema = z.object({
  owner_type: z.enum(["recovery_intake", "partner_application"]),
  owner_id: z.string().uuid(),
  document_type: z.string().min(2).max(100),
  original_filename: z.string().min(1).max(255),
  storage_bucket: z.string().min(1).max(100),
  storage_path: z.string().min(1).max(500),
  mime_type: z.string().optional().nullable(),
  file_size_bytes: z.number().int().positive().optional().nullable(),
  uploaded_by_email: z.string().email().optional().nullable()
});

export const listDocumentsSchema = z.object({
  owner_type: z.enum(["recovery_intake", "partner_application"]),
  owner_id: z.string().uuid()
});

export type SignedUploadRequestInput = z.infer<typeof signedUploadRequestSchema>;
export type FinalizeUploadInput = z.infer<typeof finalizeUploadSchema>;
export type ListDocumentsInput = z.infer<typeof listDocumentsSchema>;
